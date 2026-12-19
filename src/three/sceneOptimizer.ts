import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const DYNAMIC_FLAG = '__kyivDynamic';

/** Marks one or more objects (and their entire subtrees) as dynamic so batching and culling skip them. */
export function markDynamic(...objs: (THREE.Object3D | null | undefined)[]): void {
  for (let i = 0; i < objs.length; i++) {
    const obj = objs[i];
    if (obj) {
      obj.userData[DYNAMIC_FLAG] = true;
    }
  }
}

function hasDynamicAncestor(obj: THREE.Object3D): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (cur.userData[DYNAMIC_FLAG]) return true;
    cur = cur.parent;
  }
  return false;
}

interface CullingEntry {
  mesh: THREE.Mesh;
  cx: number;
  cy: number;
  cz: number;
  showDistSq: number;
  hideDistSq: number;
  visible: boolean;
}

export interface SceneOptimizerHandle {
  mergedSourceCount: number;
  batchedMeshCount: number;
  culledCandidateCount: number;
  update: (cameraPos: THREE.Vector3) => void;
  dispose: () => void;
}

export interface OptimizeSceneOptions {
  /** Root object names whose static opaque meshes may be safely merged into spatial tiles. */
  batchRootNames: string[];
  /** Root object names whose remaining small static meshes may be distance-culled. */
  cullRootNames?: string[];
  /** Spatial tile size (meters) for merged static chunks so frustum culling stays tight. */
  tileSize?: number;
  /** Disable castShadow on meshes whose largest world bounding dimension is below this size. */
  minShadowCastSize?: number;
  /** Disable receiveShadow on tiny meshes below this size. */
  minShadowReceiveSize?: number;
}

interface BucketEntry {
  material: THREE.Material;
  castShadow: boolean;
  receiveShadow: boolean;
  meshes: THREE.Mesh[];
}

function normalizeForMerge(mesh: THREE.Mesh): THREE.BufferGeometry | null {
  const src = mesh.geometry;
  if (!src || !src.attributes.position) return null;

  let geo = src.clone();
  if (geo.index) {
    const nonIndexed = geo.toNonIndexed();
    geo.dispose();
    geo = nonIndexed;
  }
  geo.applyMatrix4(mesh.matrixWorld);

  if (!geo.attributes.normal) {
    geo.computeVertexNormals();
  }
  // Ensure consistent attribute set across merged geometries: keep position, normal, uv (add zero uv if missing)
  const posCount = geo.attributes.position.count;
  if (!geo.attributes.uv) {
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(posCount * 2), 2));
  }
  const keep = new Set(['position', 'normal', 'uv']);
  for (const name of Object.keys(geo.attributes)) {
    if (!keep.has(name)) {
      geo.deleteAttribute(name);
    }
  }
  // Drop morph attributes / groups that can prevent merging
  geo.clearGroups();
  return geo;
}

function canBatchMesh(mesh: THREE.Mesh, maxSizeForTile: number, box: THREE.Box3, sizeVec: THREE.Vector3): boolean {
  if (!mesh.visible) return false;
  if (
    (mesh as THREE.InstancedMesh).isInstancedMesh ||
    (mesh as THREE.SkinnedMesh).isSkinnedMesh
  ) {
    return false;
  }
  if (Array.isArray(mesh.material)) return false;
  const mat = mesh.material;
  if (!mat) return false;
  if (mat.transparent) return false;
  if ((mat as THREE.Material & { fog?: boolean }).fog === false) return false;
  // Skip custom shaders or clip-dependent / animated materials safely
  if ((mat as THREE.ShaderMaterial).isShaderMaterial) return false;
  if (hasDynamicAncestor(mesh)) return false;
  // Skip meshes with non-trivial geometry attributes missing position
  if (!mesh.geometry || !mesh.geometry.attributes.position) return false;

  box.setFromObject(mesh);
  if (box.isEmpty()) return false;
  box.getSize(sizeVec);
  const maxDim = Math.max(sizeVec.x, sizeVec.y, sizeVec.z);
  if (!Number.isFinite(maxDim) || maxDim <= 0 || maxDim > maxSizeForTile) return false;
  return true;
}

export function optimizeKyivScene(
  scene: THREE.Scene,
  options: OptimizeSceneOptions,
): SceneOptimizerHandle {
  const tileSize = options.tileSize ?? 160;
  const minShadowCastSize = options.minShadowCastSize ?? 0.8;
  const minShadowReceiveSize = options.minShadowReceiveSize ?? 0.55;
  const maxSizeForTile = tileSize * 1.15;

  scene.updateMatrixWorld(true);

  const box = new THREE.Box3();
  const sizeVec = new THREE.Vector3();
  const centerVec = new THREE.Vector3();

  // 1. Global safe shadow pruning & transparent glass depthWrite optimization
  scene.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    if ((obj as THREE.InstancedMesh).isInstancedMesh) return;
    const mesh = obj as THREE.Mesh;
    const mat = Array.isArray(mesh.material) ? null : mesh.material;

    if (mat && mat.transparent && mat.opacity <= 0.45 && !(mat as THREE.SpriteMaterial).isSpriteMaterial) {
      mat.depthWrite = false;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      return;
    }
    if (mat && (mat as THREE.MeshBasicMaterial).isMeshBasicMaterial) {
      mesh.receiveShadow = false;
    }

    if (mesh.castShadow || mesh.receiveShadow) {
      if (!mesh.geometry?.attributes.position) return;
      box.setFromObject(mesh);
      if (box.isEmpty()) return;
      box.getSize(sizeVec);
      const maxDim = Math.max(sizeVec.x, sizeVec.y, sizeVec.z);
      if (mesh.castShadow && maxDim < minShadowCastSize) {
        mesh.castShadow = false;
      }
      if (mesh.receiveShadow && maxDim < minShadowReceiveSize) {
        mesh.receiveShadow = false;
      }
    }
  });

  // 2. Spatial static chunk batching on approved static roots
  const batchGroup = new THREE.Group();
  batchGroup.name = 'StaticBatchedWorld';
  const createdGeometries: THREE.BufferGeometry[] = [];
  const buckets = new Map<string, BucketEntry>();
  let mergedSourceCount = 0;
  let batchedMeshCount = 0;

  for (const rootName of options.batchRootNames) {
    const rootObj = scene.getObjectByName(rootName);
    if (!rootObj) continue;

    rootObj.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      if (!canBatchMesh(mesh, maxSizeForTile, box, sizeVec)) return;

      box.getCenter(centerVec);
      const tx = Math.floor(centerVec.x / tileSize);
      const tz = Math.floor(centerVec.z / tileSize);
      const mat = mesh.material as THREE.Material;
      const key = `${mat.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}|${tx}|${tz}`;
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = {
          material: mat,
          castShadow: mesh.castShadow,
          receiveShadow: mesh.receiveShadow,
          meshes: [],
        };
        buckets.set(key, bucket);
      }
      bucket.meshes.push(mesh);
    });
  }

  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) continue;

    const geos: THREE.BufferGeometry[] = [];
    const mergedOriginals: THREE.Mesh[] = [];
    for (let i = 0; i < bucket.meshes.length; i++) {
      const m = bucket.meshes[i];
      const g = normalizeForMerge(m);
      if (!g) continue;
      geos.push(g);
      mergedOriginals.push(m);
    }

    if (geos.length < 2) {
      for (const g of geos) g.dispose();
      continue;
    }

    const merged = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!merged) continue;

    merged.computeBoundingSphere();
    createdGeometries.push(merged);

    const batchedMesh = new THREE.Mesh(merged, bucket.material);
    batchedMesh.castShadow = bucket.castShadow;
    batchedMesh.receiveShadow = bucket.receiveShadow;
    batchedMesh.matrixAutoUpdate = false;
    batchedMesh.updateMatrix();
    batchGroup.add(batchedMesh);

    for (let i = 0; i < mergedOriginals.length; i++) {
      const orig = mergedOriginals[i];
      if (orig.parent) {
        orig.parent.remove(orig);
      }
    }
    mergedSourceCount += mergedOriginals.length;
    batchedMeshCount += 1;
  }

  if (batchedMeshCount > 0) {
    scene.add(batchGroup);
  }

  // 3. Size-based distance culling for remaining small static meshes
  const cullingEntries: CullingEntry[] = [];
  const cullRootNames = options.cullRootNames ?? options.batchRootNames;
  for (const rootName of cullRootNames) {
    const rootObj = scene.getObjectByName(rootName);
    if (!rootObj) continue;

    rootObj.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      if (!mesh.visible) return;
      if (
        (mesh as THREE.InstancedMesh).isInstancedMesh ||
        (mesh as THREE.SkinnedMesh).isSkinnedMesh
      ) {
        return;
      }
      if (hasDynamicAncestor(mesh)) return;
      if (!mesh.geometry?.attributes.position) return;

      box.setFromObject(mesh);
      if (box.isEmpty()) return;
      box.getSize(sizeVec);
      const maxDim = Math.max(sizeVec.x, sizeVec.y, sizeVec.z);
      if (maxDim > 2.6 || maxDim <= 0) return;

      box.getCenter(centerVec);
      const showDist = maxDim < 0.65 ? 95 : maxDim < 1.35 ? 155 : 240;
      const hideDist = showDist + 16;
      cullingEntries.push({
        mesh,
        cx: centerVec.x,
        cy: centerVec.y,
        cz: centerVec.z,
        showDistSq: showDist * showDist,
        hideDistSq: hideDist * hideDist,
        visible: true,
      });
    });
  }

  let lastCullX = Infinity;
  let lastCullY = Infinity;
  let lastCullZ = Infinity;

  const update = (cameraPos: THREE.Vector3) => {
    if (cullingEntries.length === 0) return;
    const mdx = cameraPos.x - lastCullX;
    const mdy = cameraPos.y - lastCullY;
    const mdz = cameraPos.z - lastCullZ;
    if (mdx * mdx + mdy * mdy + mdz * mdz < 36) return; // re-evaluate only when camera moves >= 6m
    lastCullX = cameraPos.x;
    lastCullY = cameraPos.y;
    lastCullZ = cameraPos.z;

    const px = cameraPos.x;
    const py = cameraPos.y;
    const pz = cameraPos.z;
    for (let i = 0; i < cullingEntries.length; i++) {
      const e = cullingEntries[i];
      const dx = e.cx - px;
      const dy = e.cy - py;
      const dz = e.cz - pz;
      const distSq = dx * dx + dy * dy + dz * dz;
      if (e.visible && distSq > e.hideDistSq) {
        e.visible = false;
        e.mesh.visible = false;
      } else if (!e.visible && distSq < e.showDistSq) {
        e.visible = true;
        e.mesh.visible = true;
      }
    }
  };

  const dispose = () => {
    if (batchGroup.parent) {
      batchGroup.parent.remove(batchGroup);
    }
    for (let i = 0; i < createdGeometries.length; i++) {
      createdGeometries[i].dispose();
    }
    createdGeometries.length = 0;
  };

  return {
    mergedSourceCount,
    batchedMeshCount,
    culledCandidateCount: cullingEntries.length,
    update,
    dispose,
  };
}
