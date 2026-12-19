import * as THREE from 'three';

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function configureDataTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface KyivTextureLibrary {
  snowGround: THREE.CanvasTexture;
  cobblestoneSnow: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  asphaltSnow: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  graniteWall: THREE.CanvasTexture;
  facadeCream: THREE.CanvasTexture;
  facadeOchre: THREE.CanvasTexture;
  facadeSage: THREE.CanvasTexture;
  facadeBrick: THREE.CanvasTexture;
  facadeBankGlass: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  marbleFloor: THREE.CanvasTexture;
  mallFloorTile: THREE.CanvasTexture;
  mallStorefrontA: THREE.CanvasTexture;
  mallStorefrontB: THREE.CanvasTexture;
  mallFoodSign: THREE.CanvasTexture;
  mallWallPanel: THREE.CanvasTexture;
  hotelCarpet: THREE.CanvasTexture;
  hotelWallWood: THREE.CanvasTexture;
  sophiaFacade: THREE.CanvasTexture;
  sophiaBellFacade: THREE.CanvasTexture;
  riverIce: THREE.CanvasTexture;
  metroSign: THREE.CanvasTexture;
  kontraktovaMetroSign: THREE.CanvasTexture;
  maidanMetroSign: THREE.CanvasTexture;
  maidanSign: THREE.CanvasTexture;
  heroesAlleySign: THREE.CanvasTexture;
  andriivskyiSign: THREE.CanvasTexture;
  stAndrewSign: THREE.CanvasTexture;
  giftShopSign: THREE.CanvasTexture;
  conservatorySign: THREE.CanvasTexture;
  planetariumSign: THREE.CanvasTexture;
  glavposhtamtSign: THREE.CanvasTexture;
  hotelUkraineSign: THREE.CanvasTexture;
  globusSign: THREE.CanvasTexture;
  sofiaSign: THREE.CanvasTexture;
  goldenGateSign: THREE.CanvasTexture;
  richardCastleSign: THREE.CanvasTexture;
  stMichaelSign: THREE.CanvasTexture;
  foundersSign: THREE.CanvasTexture;
  tramStopSign: THREE.CanvasTexture;
  perepichkaSign: THREE.CanvasTexture;
  bessarabkaSign: THREE.CanvasTexture;
  bessarabkaStallSign: THREE.CanvasTexture;
  olimpiyskiySign: THREE.CanvasTexture;
  lavraSign: THREE.CanvasTexture;
  motherlandSign: THREE.CanvasTexture;
  knuSign: THREE.CanvasTexture;
  hydroparkSign: THREE.CanvasTexture;
  hydroparkMetroSign: THREE.CanvasTexture;
  hydroparkBistroSign: THREE.CanvasTexture;
  metroBridgeSign: THREE.CanvasTexture;
  motherlandLiftSign: THREE.CanvasTexture;
  motherlandInsideSign: THREE.CanvasTexture;
  mariinskyiSign: THREE.CanvasTexture;
  peizazhnaSign: THREE.CanvasTexture;
  peizazhnaCafeSign: THREE.CanvasTexture;
  dniproMetroSign: THREE.CanvasTexture;
  arsenalnaMetroSign: THREE.CanvasTexture;
  khreshchatykMetroSign: THREE.CanvasTexture;
  olimpiyskaMetroSign: THREE.CanvasTexture;
  universytetMetroSign: THREE.CanvasTexture;
  vdngSign: THREE.CanvasTexture;
  vdngMetroSign: THREE.CanvasTexture;
  vokzalSign: THREE.CanvasTexture;
  vokzalMetroSign: THREE.CanvasTexture;
  zooSign: THREE.CanvasTexture;
  zooMetroSign: THREE.CanvasTexture;
  helipadSign: THREE.CanvasTexture;
  transferMetroSign: THREE.CanvasTexture;
  winterParkTurf: THREE.CanvasTexture;
  iceTrackSign: THREE.CanvasTexture;
  tuningGarageSign: THREE.CanvasTexture;
  eliteJkSign: THREE.CanvasTexture;
  facadeCrimson: THREE.CanvasTexture;
  facadeEliteTower: THREE.CanvasTexture;
  photoBoothSign: THREE.CanvasTexture;
  mangalSign: THREE.CanvasTexture;
  huskySign: THREE.CanvasTexture;
  concertStageSign: THREE.CanvasTexture;
  skiJumpSign: THREE.CanvasTexture;
  hockeySign: THREE.CanvasTexture;
  busStopSign: THREE.CanvasTexture;
  busSign: THREE.CanvasTexture;
  tramSign: THREE.CanvasTexture;
  funicularSign: THREE.CanvasTexture;
  streetSign: THREE.CanvasTexture;
  andriivskaSign: THREE.CanvasTexture;
  ukrsibSign: THREE.CanvasTexture;
  rooftopSign: THREE.CanvasTexture;
  museumSign: THREE.CanvasTexture;
  cinemaSign: THREE.CanvasTexture;
  iceRinkSign: THREE.CanvasTexture;
  trukhanivSign: THREE.CanvasTexture;
  bridgeSign: THREE.CanvasTexture;
  riverPortSign: THREE.CanvasTexture;
  xmasFairSign: THREE.CanvasTexture;
  autoSalonSign: THREE.CanvasTexture;
  archSign: THREE.CanvasTexture;
  raceSign: THREE.CanvasTexture;
  cinemaFrames: THREE.CanvasTexture[];
  cafeSign: THREE.CanvasTexture;
  marketSign: THREE.CanvasTexture;
  bakerySign: THREE.CanvasTexture;
  gasStationSign: THREE.CanvasTexture;
  lampHalo: THREE.CanvasTexture;
  snowflake: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  baroqueBluePlaster: THREE.CanvasTexture;
  baroqueTurquoisePlaster: THREE.CanvasTexture;
  brushedTitanium: THREE.CanvasTexture;
  roofSlate: THREE.CanvasTexture;
  terracottaBrick: THREE.CanvasTexture;
  woodTimber: THREE.CanvasTexture;
  ballastGravel: THREE.CanvasTexture;
  savannaSand: THREE.CanvasTexture;
  sovietPanelBeige: THREE.CanvasTexture;
  sovietPanelGrey: THREE.CanvasTexture;
  sovietPanelWarm: THREE.CanvasTexture;
  sovietPanelBump: THREE.CanvasTexture;
  concretePanel: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  asphaltClean: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  steelTruss: THREE.CanvasTexture;
  copperPatina: THREE.CanvasTexture;
  thatchRoof: THREE.CanvasTexture;
  birchBark: THREE.CanvasTexture;
  zenGravel: THREE.CanvasTexture;
  stuccoWhite: THREE.CanvasTexture;
  sportTurf: THREE.CanvasTexture;
  mallRoofTar: THREE.CanvasTexture;
  rockStone: THREE.CanvasTexture;
  darkWoodPlank: THREE.CanvasTexture;
  carpetVelvet: THREE.CanvasTexture;
  billiardFelt: THREE.CanvasTexture;
  sailFabric: THREE.CanvasTexture;
  tropicalLeaf: THREE.CanvasTexture;
  koiIceWater: THREE.CanvasTexture;
  dispose: () => void;
}

export function createKyivTextures(maxAnisotropy: number): KyivTextureLibrary {
  const allTextures: THREE.CanvasTexture[] = [];
  const track = (tex: THREE.CanvasTexture) => {
    allTextures.push(tex);
    return tex;
  };

  // 1. Fresh snow texture with subtle wind-blown drift grain
  const snowGround = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#e8eff7';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 1 + Math.random() * 3.5;
      const shade = 222 + Math.floor(Math.random() * 33);
      ctx.fillStyle = `rgba(${shade}, ${Math.min(255, shade + 4)}, 255, 0.36)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return configureColorTexture(c, maxAnisotropy, 16, 16);
  })());

  // 2. Snowy Kyiv cobblestone plaza + matching bump heightmap
  const [cobblestoneSnow, cobbleBump] = (() => {
    const [c, ctx] = createCanvas(512, 512);
    const [bc, bctx] = createCanvas(512, 512);
    ctx.fillStyle = '#8b95a3';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#404040';
    bctx.fillRect(0, 0, 512, 512);

    const rows = 16;
    const cols = 12;
    const cellH = 512 / rows;
    const cellW = 512 / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cellW * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * cellW + offset;
        const y = r * cellH;
        const tone = 105 + Math.floor(Math.random() * 45);
        ctx.fillStyle = `rgb(${tone}, ${tone + 6}, ${tone + 14})`;
        ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

        const bTone = 155 + Math.floor(Math.random() * 55);
        bctx.fillStyle = `rgb(${bTone}, ${bTone}, ${bTone})`;
        bctx.fillRect(x + 3, y + 3, cellW - 6, cellH - 6);

        if (Math.random() > 0.35) {
          ctx.fillStyle = 'rgba(235, 243, 252, 0.65)';
          ctx.fillRect(x + 1, y + 1, cellW - 2, 5);
        }
      }
    }
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const rad = 14 + Math.random() * 35;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      g.addColorStop(0, 'rgba(238, 245, 252, 0.72)');
      g.addColorStop(1, 'rgba(238, 245, 252, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    return [
      track(configureColorTexture(c, maxAnisotropy, 14, 14)),
      track(configureDataTexture(bc, maxAnisotropy, 14, 14)),
    ];
  })();

  // 3. Winter street asphalt with icy reflections in tire tracks
  const [asphaltSnow, asphaltRoughness] = (() => {
    const [c, ctx] = createCanvas(512, 512);
    const [rc, rctx] = createCanvas(512, 512);
    ctx.fillStyle = '#293240';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#c8c8c8';
    rctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 36 + Math.floor(Math.random() * 30);
      ctx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 10}, 0.55)`;
      ctx.fillRect(x, y, 2, 2);
    }
    // Snowy curb slush bands
    ctx.fillStyle = 'rgba(225, 236, 247, 0.58)';
    ctx.fillRect(0, 0, 44, 512);
    ctx.fillRect(468, 0, 44, 512);
    rctx.fillStyle = '#ededed';
    rctx.fillRect(0, 0, 44, 512);
    rctx.fillRect(468, 0, 44, 512);

    // Polished dark wet/icy tire tracks (lower roughness = glossy lamp reflections!)
    ctx.fillStyle = 'rgba(16, 22, 30, 0.45)';
    ctx.fillRect(108, 0, 62, 512);
    ctx.fillRect(342, 0, 62, 512);
    rctx.fillStyle = '#484848';
    rctx.fillRect(108, 0, 62, 512);
    rctx.fillRect(342, 0, 62, 512);

    // Dashed winter lane marking
    ctx.fillStyle = 'rgba(240, 244, 248, 0.82)';
    for (let y = 16; y < 512; y += 96) {
      ctx.fillRect(252, y, 8, 50);
    }
    return [
      track(configureColorTexture(c, maxAnisotropy, 1, 10)),
      track(configureDataTexture(rc, maxAnisotropy, 1, 10)),
    ];
  })();

  // 4. Granite embankment blocks
  const graniteWall = track((() => {
    const [c, ctx] = createCanvas(512, 256);
    ctx.fillStyle = '#6f6664';
    ctx.fillRect(0, 0, 512, 256);
    const rows = 4;
    const cols = 6;
    const w = 512 / cols;
    const h = 256 / rows;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (w * 0.5);
      for (let col = -1; col <= cols; col++) {
        const tone = 95 + Math.floor(Math.random() * 35);
        ctx.fillStyle = `rgb(${tone + 10}, ${tone}, ${tone - 2})`;
        ctx.fillRect(col * w + shift + 2, r * h + 2, w - 4, h - 4);
      }
    }
    const frost = ctx.createLinearGradient(0, 0, 0, 45);
    frost.addColorStop(0, 'rgba(235, 243, 252, 0.78)');
    frost.addColorStop(1, 'rgba(235, 243, 252, 0)');
    ctx.fillStyle = frost;
    ctx.fillRect(0, 0, 512, 45);
    return configureColorTexture(c, maxAnisotropy, 12, 1);
  })());

  // 5. Historic Kyiv Podil building facades (richer windows, shutters & relief)
  const makeFacade = (baseHex: string, trimHex: string, isBrick = false) => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    if (isBrick) {
      for (let r = 0; r < 32; r++) {
        const y = r * 16;
        const off = (r % 2) * 16;
        for (let x = -16; x < 512; x += 32) {
          const shade = Math.floor(Math.random() * 24) - 12;
          ctx.fillStyle = `rgba(${150 + shade}, ${82 + shade}, ${66 + shade}, 0.55)`;
          ctx.fillRect(x + off + 1, y + 1, 29, 13);
        }
      }
    } else {
      for (let i = 0; i < 2200; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.03)';
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 4);
      }
    }

    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 0, 512, 18);
    ctx.fillRect(0, 170, 512, 10);
    ctx.fillRect(0, 340, 512, 12);

    const cols = 4;
    const rows = 3;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const wx = 34 + col * 120;
        const wy = 38 + r * 164;
        const ww = 66;
        const wh = 104;

        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(wx - 4, wy - 4, ww + 12, wh + 16);

        ctx.fillStyle = trimHex;
        ctx.fillRect(wx - 6, wy - 6, ww + 12, wh + 14);

        const isLit = ((r * 7 + col * 13 + baseHex.charCodeAt(1)) % 5) !== 0;
        if (isLit) {
          const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          grad.addColorStop(0, '#ffe09e');
          grad.addColorStop(0.65, '#f5b041');
          grad.addColorStop(1, '#d97706');
          ctx.fillStyle = grad;
        } else {
          const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          grad.addColorStop(0, '#33475e');
          grad.addColorStop(1, '#1d2b3a');
          ctx.fillStyle = grad;
        }
        ctx.fillRect(wx, wy, ww, wh);

        ctx.fillStyle = trimHex;
        ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
        ctx.fillRect(wx, wy + wh * 0.42, ww, 4);

        // Festive New Year window decorations (twinkling curtain lights, Christmas wreaths & paper snowflakes!)
        if (isLit) {
          // Warm fairy-light garland along upper window arch
          const lightCols = ['#fef08a', '#fb7185', '#34d399', '#fde047'];
          for (let lx = 6; lx < ww - 4; lx += 11) {
            const sag = Math.sin((lx / ww) * Math.PI) * 10;
            ctx.fillStyle = lightCols[(lx + r + col) % lightCols.length];
            ctx.beginPath();
            ctx.arc(wx + lx, wy + 8 + sag, 2.8, 0, Math.PI * 2);
            ctx.fill();
          }

          // Evergreen Christmas wreath with red ribbon on alternating windows
          if ((r + col) % 2 === 0) {
            const wcx = wx + ww * 0.5;
            const wcy = wy + wh * 0.68;
            ctx.strokeStyle = '#14532d';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(wcx, wcy, 12, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#e11d48';
            ctx.beginPath();
            ctx.arc(wcx, wcy + 11, 3.6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Crisp white paper snowflake star in window pane
            const sx = wx + ww * 0.28;
            const sy = wy + wh * 0.65;
            ctx.strokeStyle = 'rgba(255,255,255,0.88)';
            ctx.lineWidth = 2;
            for (let a = 0; a < 3; a++) {
              const ang = (a * Math.PI) / 3;
              ctx.beginPath();
              ctx.moveTo(sx - Math.cos(ang) * 7, sy - Math.sin(ang) * 7);
              ctx.lineTo(sx + Math.cos(ang) * 7, sy + Math.sin(ang) * 7);
              ctx.stroke();
            }
          }
        }

        ctx.fillStyle = '#edf4fc';
        ctx.fillRect(wx - 8, wy + wh + 2, ww + 16, 7);
      }
    }
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  };

  const facadeCream = track(makeFacade('#d8cdb8', '#f2ece1'));
  const facadeOchre = track(makeFacade('#cfa36b', '#f3ead9'));
  const facadeSage = track(makeFacade('#8da69a', '#eef2ed'));
  const facadeBrick = track(makeFacade('#9b5344', '#ebd9c8', true));

  // Modern Business Center Glass Curtain Wall for UKRSIBBANK (Andriivska 2/12) with New Year fairy lights
  const facadeBankGlass = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#1b2b3e';
    ctx.fillRect(0, 0, 512, 512);

    const cols = 6;
    const rows = 5;
    const cw = 512 / cols;
    const ch = 512 / rows;

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        const y = r * ch;
        const lit = ((r * 5 + col * 3) % 3) !== 0;
        if (lit) {
          const g = ctx.createLinearGradient(x, y, x, y + ch);
          g.addColorStop(0, '#a5d8ff');
          g.addColorStop(0.55, '#fde68a');
          g.addColorStop(1, '#93c5fd');
          ctx.fillStyle = g;
        } else {
          const g = ctx.createLinearGradient(x, y, x, y + ch);
          g.addColorStop(0, '#2a415c');
          g.addColorStop(1, '#1a2a3f');
          ctx.fillStyle = g;
        }
        ctx.fillRect(x + 4, y + 4, cw - 8, ch - 10);

        if (lit && (r + col) % 2 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('❄', x + cw * 0.5, y + ch * 0.58);
        }

        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(x, y, cw, 5);
        ctx.fillRect(x, y, 4, ch);
      }
    }
    ctx.fillStyle = '#d4dde8';
    for (let r = 0; r <= rows; r++) {
      ctx.fillRect(0, r * ch - 4, 512, 8);
    }
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // Interior Warm Hardwood Plank Floor (for Cafe & Gallery)
  const woodFloor = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#7c4a2d';
    ctx.fillRect(0, 0, 512, 512);
    const planks = 8;
    const pw = 512 / planks;
    for (let i = 0; i < planks; i++) {
      const shade = (i % 3) * 10 - 10;
      ctx.fillStyle = `rgb(${124 + shade}, ${74 + shade}, ${45 + shade})`;
      ctx.fillRect(i * pw + 2, 0, pw - 4, 512);
      ctx.fillStyle = 'rgba(40, 20, 10, 0.25)';
      ctx.fillRect(i * pw, 0, 2, 512);
      for (let s = 0; s < 512; s += 128) {
        const y = s + ((i * 53) % 128);
        ctx.fillRect(i * pw, y, pw, 2);
      }
    }
    return configureColorTexture(c, maxAnisotropy, 3, 3);
  })());

  // Interior Polished Granite/Marble Floor (for Ukrsibbank & Metro Vestibule)
  const marbleFloor = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#d6dce5';
    ctx.fillRect(0, 0, 512, 512);
    const tile = 128;
    for (let y = 0; y < 512; y += tile) {
      for (let x = 0; x < 512; x += tile) {
        const v = 212 + Math.floor(Math.random() * 18);
        ctx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 10})`;
        ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + 24);
        ctx.lineTo(x + tile - 16, y + tile - 20);
        ctx.stroke();
      }
    }
    return configureColorTexture(c, maxAnisotropy, 3, 3);
  })());

  // 6. Frozen Dnieper River ice & dark water
  const riverIce = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#1b3148';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 75; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const w = 30 + Math.random() * 90;
      const h = 12 + Math.random() * 40;
      ctx.fillStyle = `rgba(202, 224, 242, ${0.2 + Math.random() * 0.36})`;
      ctx.fillRect(x, y, w, h);
    }
    return configureColorTexture(c, maxAnisotropy, 6, 10);
  })());

  // 7. Metro Sign
  const metroSign = track((() => {
    const [c, ctx] = createCanvas(512, 160);
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 148);
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 82px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('М', 64, 82);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ПОШТОВА ПЛОЩА', 120, 68);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('СТАНЦІЯ МЕТРО · КИЇВ', 120, 108);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const kontraktovaMetroSign = track((() => {
    const [c, ctx] = createCanvas(512, 160);
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 148);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 82px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('М', 64, 82);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('КОНТРАКТОВА ПЛ.', 118, 68);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('СТАНЦІЯ МЕТРО · ПОДІЛ', 118, 108);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const maidanMetroSign = track((() => {
    const [c, ctx] = createCanvas(512, 160);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 148);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 82px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('М', 64, 82);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('МАЙДАН НЕЗАЛЕЖНОСТІ', 114, 68);
    ctx.fillStyle = '#fde047';
    ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ЦЕНТР КИЄВА · СИНЯ ГІЛКА', 114, 108);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 8. Funicular Sign
  const funicularSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 54px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ФУНІКУЛЕР', 256, 56);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПОШТОВА ПЛОЩА — МИХАЙЛІВСЬКА ГОРА', 256, 98);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 9. Street Signs
  const makeStreetSign = (title: string) => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 64);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  };

  const streetSign = track(makeStreetSign('вул. П. Сагайдачного'));
  const andriivskaSign = track(makeStreetSign('вул. Андріївська, 2/12'));

  // 10. UKRSIBBANK Sign
  const ukrsibSign = track((() => {
    const [c, ctx] = createCanvas(640, 160);
    ctx.fillStyle = '#052e16';
    ctx.fillRect(0, 0, 640, 160);
    ctx.fillStyle = '#00915a';
    ctx.fillRect(0, 0, 640, 18);
    ctx.fillRect(0, 142, 640, 18);
    ctx.fillStyle = '#00915a';
    ctx.fillRect(28, 36, 84, 88);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 70, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 46px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('UKRSIBBANK', 136, 68);
    ctx.fillStyle = '#86efac';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BNP PARIBAS GROUP · АНДРІЇВСЬКА, 2/12', 136, 112);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 11. Podil Kava Cafe Sign
  const cafeSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#2c1810';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 42px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ПОДОЛ КАВА', 256, 52);
    ctx.fillStyle = '#fcd34d';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ВХІД ВІДКРИТО · КАВ’ЯРНЯ', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const marketSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#0f291e';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#ecfdf5';
    ctx.font = '700 40px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ПОДІЛ МАРКЕТ', 256, 52);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПРОДУКТИ · НАПОЇ · 24/7', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const bakerySign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#3b1f14';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#ffedd5';
    ctx.font = '700 40px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ХЛІБ І СІЛЬ', 256, 52);
    ctx.fillStyle = '#fdba74';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПЕКАРНЯ · ГАРЯЧА ВИПІЧКА', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const gasStationSign = track((() => {
    const [c, ctx] = createCanvas(512, 144);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 144);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 502, 134);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('АЗС · СТО ПОДІЛ', 256, 52);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПАЛЬНЕ · ФАРБУВАННЯ АВТО', 256, 100);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const rooftopSign = track((() => {
    const [c, ctx] = createCanvas(640, 144);
    ctx.fillStyle = '#052e16';
    ctx.fillRect(0, 0, 640, 144);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 628, 132);
    ctx.fillStyle = '#ecfdf5';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ОГЛЯДОВА ТЕРАСА · 6 ПОВЕРХ', 320, 54);
    ctx.fillStyle = '#fda4af';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('UKRSIBBANK · ПАНОРАМА ПОДІЛ · З НОВИМ РОКОМ!', 320, 102);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const museumSign = track((() => {
    const [c, ctx] = createCanvas(640, 144);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 0, 640, 144);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 628, 132);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('МУЗЕЙ КИЄВА ТА ПОДОЛУ', 320, 52);
    ctx.fillStyle = '#fcd34d';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ВХІД ВІДКРИТО · ЕКСПОЗИЦІЯ ТА АРТЕФАКТИ', 320, 102);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const cinemaSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('КІНОТЕАТР «ЖОВТЕНЬ»', 256, 52);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('НОВОГІДНІ ПРЕМ’ЄРИ · ПОДІЛ', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const iceRinkSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#f0f9ff';
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ЗИМОВА КОВЗАНКА 2026', 256, 52);
    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ЛЬОДОВА АРЕНА · ПОДІЛ', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const trukhanivSign = track((() => {
    const [c, ctx] = createCanvas(640, 144);
    ctx.fillStyle = '#143326';
    ctx.fillRect(0, 0, 640, 144);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, 628, 132);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ТРУХАНІВ ПАВІЛЬЙОН', 320, 52);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ГАРЯЧА КАВА · ПРОКАТ · ВЕЛОДОРІЖКА', 320, 100);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const bridgeSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#0f2744';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#f0f9ff';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ПІШОХІДНИЙ МІСТ ЧЕРЕЗ ДНІПРО', 320, 48);
    ctx.fillStyle = '#fde047';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПОШТОВА ПЛОЩА ⇄ ТРУХАНІВ ОСТРІВ', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const riverPortSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('РІЧКОВИЙ ВОКЗАЛ · ТЕПЛОХОД «КАШТАН»', 320, 48);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ВХІД ВІДКРИТО · ВИХІД НА ПРИЧАЛ ДНІПРА', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const xmasFairSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#4c0519';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('РІЗДВЯНИЙ ЯРМАРОК · ПОШТОВА', 320, 48);
    ctx.fillStyle = '#fda4af';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ТЮБІНГ-ГІРКА · СНІЖНИЙ ТИР · ГЛІНТВЕЙН', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const autoSalonSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('АВТОСАЛОН · ПОДІЛ МОТОРС', 320, 48);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('СПОРТ КУПЕ · 4x4 ДЖИП · СЕДАН', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const archSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('СКЛЯНИЙ МІСТ → АРКА СВОБОДИ', 320, 48);
    ctx.fillStyle = '#fde047';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПАНОРАМА КИЄВА ТА ДНІПРА · 26 М', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const raceSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#facc15';
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('СТАРТ · СПРИНТ НАБЕРЕЖНОЮ', 320, 48);
    ctx.fillStyle = '#4ade80';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ЧЕКПОІНТИ ВЗДОВЖ ДНІПРА · ПРИЗ +300 ₴', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 4 Cinema movie frames shown on the screen inside Zhovten Cinema
  const cinemaFrames = [
    { bg1: '#1e1b4b', bg2: '#312e81', title: 'ЗИМОВА КАЗКА НА ПОДОЛІ', sub: 'Київ · Новорічна прем’єра', accent: '#fde047', motif: 'domes' },
    { bg1: '#0c4a6e', bg2: '#1e3a8a', title: 'ВОГНІ НАД ДНІПРОМ', sub: 'Романтика зимового Києва', accent: '#38bdf8', motif: 'bridge' },
    { bg1: '#4c0519', bg2: '#881337', title: 'РАДОЩІ НОВОГО РОКУ', sub: 'Сніг, кава та прогулянка удвох', accent: '#fb7185', motif: 'tree' },
    { bg1: '#052e16', bg2: '#14532d', title: 'З НОВИМ РОКОМ 2026!', sub: 'Кінотеатр «Жовтень» · Поділ', accent: '#facc15', motif: 'fireworks' },
  ].map((fr) =>
    track((() => {
      const [c, ctx] = createCanvas(512, 256);
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, fr.bg1);
      grad.addColorStop(1, fr.bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);

      // Cinematic snowy horizon & stars
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 36; i++) {
        ctx.beginPath();
        ctx.arc((i * 73) % 512, 18 + ((i * 41) % 130), (i % 2) + 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 205, 512, 51);

      if (fr.motif === 'domes') {
        ctx.fillStyle = '#fbbf24';
        [150, 256, 362].forEach((cx, idx) => {
          ctx.fillRect(cx - 22, 130, 44, 75);
          ctx.beginPath();
          ctx.arc(cx, 128, idx === 1 ? 26 : 18, Math.PI, 0);
          ctx.fill();
        });
      } else if (fr.motif === 'bridge') {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(40, 205);
        ctx.quadraticCurveTo(256, 75, 472, 205);
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(150, 95, 10, 110);
        ctx.fillRect(352, 95, 10, 110);
      } else if (fr.motif === 'tree') {
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.moveTo(256, 58);
        ctx.lineTo(196, 205);
        ctx.lineTo(316, 205);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(256, 54, 10, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        [130, 382].forEach((fx) => {
          for (let a = 0; a < 8; a++) {
            const ang = (a / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(fx, 86);
            ctx.lineTo(fx + Math.cos(ang) * 34, 86 + Math.sin(ang) * 34);
            ctx.stroke();
          }
        });
      }

      ctx.fillStyle = 'rgba(10, 15, 28, 0.72)';
      ctx.fillRect(32, 154, 448, 76);
      ctx.fillStyle = fr.accent;
      ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fr.title, 256, 188);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(fr.sub, 256, 216);
      return configureColorTexture(c, maxAnisotropy, 1, 1);
    })()),
  );

  // 12. Warm radial streetlamp glow halo
  const lampHalo = track((() => {
    const [c, ctx] = createCanvas(128, 128);
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(255, 224, 150, 0.85)');
    g.addColorStop(0.35, 'rgba(255, 185, 80, 0.35)');
    g.addColorStop(1, 'rgba(255, 160, 40, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 13. Soft radial snowflake sprite
  const snowflake = track((() => {
    const [c, ctx] = createCanvas(64, 64);
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.4, 'rgba(235, 245, 255, 0.85)');
    g.addColorStop(1, 'rgba(235, 245, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 14. Soft radial contact shadow
  const contactShadow = track((() => {
    const [c, ctx] = createCanvas(128, 128);
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, 'rgba(10, 18, 30, 0.65)');
    g.addColorStop(1, 'rgba(10, 18, 30, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const maidanSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#0f2342';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fde047';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('МАЙДАН НЕЗАЛЕЖНОСТІ', 320, 48);
    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('МОНУМЕНТ · ЛЯДСЬКІ ВОРОТА · ГОЛОВНА ЯЛИНКА', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const heroesAlleySign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('АЛЕЯ ГЕРОЇВ НЕБЕСНОЇ СОТНІ', 320, 48);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('МЕМОРІАЛ · КАПЛИЦЯ · ДЗВІН ПАМ’ЯТІ', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const andriivskyiSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#2d1a10';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('АНДРІЇВСЬКИЙ УЗВІЗ', 320, 48);
    ctx.fillStyle = '#fed7aa';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('СУВЕНІРИ · ВЕРНІСАЖ · ВГОРУ ДО ЦЕРКВИ', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const stAndrewSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#0c4a52';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fef9c3';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('АНДРІЇВСЬКА ЦЕРКВА · XVIII СТ.', 320, 48);
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ОГЛЯДОВА ТЕРАСА НАД ПОДОЛОМ', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const giftShopSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#4c0519';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#ffe4e6';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('КИЇВСЬКІ СУВЕНІРИ & КВІТИ', 256, 48);
    ctx.fillStyle = '#fda4af';
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ТРОЯНДИ · ВЕДМЕДИК · ЗИМОВИЙ ШАРФ', 256, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const busStopSign = track((() => {
    const [c, ctx] = createCanvas(256, 128);
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 246, 118);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 40px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A · 62', 128, 46);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ЗУПИНКА АВТОБУСА', 128, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const busSign = track((() => {
    const [c, ctx] = createCanvas(512, 96);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 96);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('62  МАЙДАН ⇄ КОНТРАКТОВА', 256, 48);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const tramSign = track((() => {
    const [c, ctx] = createCanvas(512, 96);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 88);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('№ 14  НОВОРІЧНИЙ ТРАМВАЙ', 256, 48);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const conservatorySign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#ecfdf5';
    ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ЗИМОВА ОРАНЖЕРЕЯ', 256, 50);
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('КИЇВСЬКИЙ САД · ЧАЙ ТА КВІТИ', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const planetariumSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#818cf8';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#e0e7ff';
    ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('КИЇВСЬКИЙ ПЛАНЕТАРІЙ', 256, 50);
    ctx.fillStyle = '#fcd34d';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ЗОРЯНИЙ КУПОЛ · ВХІД ВІДКРИТО', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const makeBannerSign = (
    bgHex: string,
    strokeHex: string,
    title: string,
    titleColor: string,
    sub: string,
    subColor: string,
  ) =>
    track((() => {
      const [c, ctx] = createCanvas(512, 128);
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = strokeHex;
      ctx.lineWidth = 5;
      ctx.strokeRect(5, 5, 502, 118);
      ctx.fillStyle = titleColor;
      ctx.font = 'bold 31px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 256, 48);
      ctx.fillStyle = subColor;
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sub, 256, 94);
      return configureColorTexture(c, maxAnisotropy, 1, 1);
    })());

  const glavposhtamtSign = makeBannerSign('#1e293b', '#facc15', 'ГОЛОВПОШТАМТ', '#fef08a', 'КИЇВ · ЛИСТІВКИ ТА ПОШТА', '#e2e8f0');
  const hotelUkraineSign = makeBannerSign('#0f172a', '#fbbf24', 'ГОТЕЛЬ «УКРАЇНА»', '#fde68a', 'ПАНОРАМА · ЛІФТ НА БАЛКОН', '#bae6fd');
  const globusSign = makeBannerSign('#172554', '#38bdf8', 'ТЦ «ГЛОБУС»', '#f0f9ff', 'БУТІК ОДЯГУ · ФУДКОРТ', '#fde047');
  const sofiaSign = makeBannerSign('#064e3b', '#fcd34d', 'СОФІЙСЬКА ПЛОЩА', '#fef3c7', 'СВЯТА СОФІЯ · ВЕРХНІЙ КИЇВ', '#a7f3d0');
  const goldenGateSign = makeBannerSign('#451a03', '#f59e0b', 'ЗОЛОТІ ВОРОТА', '#fef3c7', 'МУЗЕЙ · ОГЛЯДОВИЙ ВАЛ', '#fde68a');
  const photoBoothSign = makeBannerSign('#701a75', '#f472b6', 'ФОТОБУДКА «МАЙДАН»', '#fdf4ff', 'МИТТЄВЕ ФОТО НА ПАМʼЯТЬ', '#fbcfe8');
  const mangalSign = makeBannerSign('#7c2d12', '#fb923c', 'МАНГАЛ · BBQ АЛЬТАНКА', '#ffedd5', 'ШАШЛИК · ГЛІНТВЕЙН · ТРУХАНІВ', '#fde047');
  const huskySign = makeBannerSign('#0c4a6e', '#7dd3fc', 'ХАСКІ-ПАРК · САНЧАТА', '#f0f9ff', 'ТРУХАНІВ ОСТРІВ · КАТАННЯ', '#bae6fd');
  const concertStageSign = makeBannerSign('#312e81', '#f43f5e', 'СЦЕНА МАЙДАНУ LIVE', '#ffe4e6', 'ЗИМОВИЙ КОНЦЕРТ · ТАНЦІ', '#fde047');
  const skiJumpSign = makeBannerSign('#0f172a', '#22d3ee', 'ЛИЖНИЙ ТРАМПЛІН', '#ecfeff', 'СКЛОН 7.5 М · ТРУХАНІВ', '#7dd3fc');
  const hockeySign = makeBannerSign('#1e3a8a', '#f8fafc', 'ДНІПРО ХОКЕЙ-АРЕНА', '#ffffff', 'КИДОК ПО ВОРОТАХ · +80 ₴', '#fde047');
  const richardCastleSign = makeBannerSign('#450a0a', '#f59e0b', 'ЗАМОК РІЧАРДА', '#fef3c7', 'АНДРІЇВСЬКИЙ УЗВІЗ · ВЕЖІ XIX СТ.', '#fca5a5');
  const stMichaelSign = makeBannerSign('#0c4a6e', '#fde047', 'МИХАЙЛІВСЬКИЙ СОБОР', '#fef9c3', 'ЗОЛОТІ КУПОЛИ · ВЕРХНІЙ КИЇВ', '#bae6fd');
  const foundersSign = makeBannerSign('#0f2744', '#fbbf24', 'ЗАСНОВНИКИ КИЄВА', '#fef08a', 'КИЙ · ЩЕК · ХОРИВ · ЛИБІДЬ', '#bae6fd');
  const perepichkaSign = makeBannerSign('#7c2d12', '#facc15', 'КИЇВСЬКА ПЕРЕПІЧКА', '#fef08a', 'ГАРЯЧА СОСИСКА В ТІСТІ · ГЛІНТВЕЙН', '#fed7aa');
  const bessarabkaSign = makeBannerSign('#451a03', '#fbbf24', 'БЕССАРАБСЬКИЙ РИНОК', '#fef3c7', 'КРИТИЙ ЗАЛ 1912 · МЕД · ФРУКТИ · СИР', '#fde68a');
  const olimpiyskiySign = makeBannerSign('#0f172a', '#38bdf8', 'НСК «ОЛІМПІЙСЬКИЙ»', '#f8fafc', 'ГОЛОВНА АРЕНА · ПРОБИЙ ПЕНАЛЬТІ', '#fde047');
  const lavraSign = makeBannerSign('#1e3a8a', '#facc15', 'КИЄВО-ПЕЧЕРСЬКА ЛАВРА', '#fef08a', 'ВЕЛИКА ДЗВІНИЦЯ · СХИЛИ ДНІПРА', '#bae6fd');
  const motherlandSign = makeBannerSign('#18181b', '#fbbf24', 'БАТЬКІВЩИНА-МАТИ', '#fef3c7', 'ПАРК СЛАВИ · ОГЛЯДОВИЙ МАЙДАНЧИК', '#93c5fd');
  const knuSign = makeBannerSign('#7f1d1d', '#fde047', 'КНУ ім. ТАРАСА ШЕВЧЕНКА', '#fef9c3', 'ЧЕРВОНИЙ КОРПУС · ПАРК ШЕВЧЕНКА', '#fecaca');
  const hydroparkSign = makeBannerSign('#064e3b', '#34d399', 'ГІДРОПАРК · СПОРТМАЙДАНЧИК', '#ecfdf5', 'ТРЕНУВАННЯ НА ДНІПРІ · МІСТ', '#a7f3d0');
  const hydroparkMetroSign = makeBannerSign('#065f46', '#fde047', 'МЕТРО «ГІДРОПАРК»', '#ffffff', 'ЕСТАКАДА МІСТ МЕТРО · 4.5 М', '#fde047');
  const hydroparkBistroSign = makeBannerSign('#451a03', '#fb923c', 'ГІДРОПАРК БІСТРО · КАФЕ', '#fef3c7', 'ГЛІНТВЕЙН · БОРЩ · МАНГАЛ · ДНІПРО', '#fed7aa');
  const metroBridgeSign = makeBannerSign('#1e293b', '#38bdf8', 'МІСТ МЕТРО ЧЕРЕЗ ДНІПРО', '#f8fafc', 'НАБЕРЕЖНА ⇄ МЕТРО «ГІДРОПАРК»', '#fde047');
  const motherlandLiftSign = makeBannerSign('#0f172a', '#fbbf24', 'ПІДЙОМ ВСЕРЕДИНІ НА ЩИТ · 49 М', '#fef08a', 'БАТЬКІВЩИНА-МАТИ · ВНУТРІШНІ СХОДИ', '#7dd3fc');
  const motherlandInsideSign = makeBannerSign('#18181b', '#f59e0b', 'МУЗЕЙ · ВХІД У МОНУМЕНТ', '#fef3c7', 'ПІДЙОМ ВСЕРЕДИНІ НА ЩИТ (48.8 М)', '#93c5fd');
  const mariinskyiSign = makeBannerSign('#0f766e', '#fde047', 'МАРІЇНСЬКИЙ ПАЛАЦ', '#ecfeff', 'ПАЛАЦОВИЙ ПАРК · ОГЛЯДОВИЙ СХИЛ', '#fef08a');
  const peizazhnaSign = makeBannerSign('#312e81', '#f472b6', 'ПЕЙЗАЖНА АЛЕЯ', '#fdf4ff', 'КІТ-СТОНОГА · МАЛЕНЬКИЙ ПРИНЦ · ПОДІЛ', '#7dd3fc');
  const peizazhnaCafeSign = makeBannerSign('#4c1d95', '#fbbf24', 'КАВ’ЯРНЯ «ПЕЙЗАЖКА»', '#fef3c7', 'КАКАО · ІМБИРНЕ ПЕЧИВО · ГЛІНТВЕЙН', '#ddd6fe');
  const dniproMetroSign = makeBannerSign('#991b1b', '#f8fafc', 'МЕТРО «ДНІПРО» (M1)', '#ffffff', 'ЧЕРВОНА ГІЛКА · НАБЕРЕЖНА ⇄ МІСТ МЕТРО', '#fde047');
  const arsenalnaMetroSign = makeBannerSign('#7f1d1d', '#fde047', 'МЕТРО «АРСЕНАЛЬНА» (M1)', '#fef2f2', 'ЧЕРВОНА ГІЛКА · ЛАВРА · МАРІЇНСЬКИЙ ПАЛАЦ', '#fecaca');
  const khreshchatykMetroSign = makeBannerSign('#991b1b', '#f8fafc', 'МЕТРО «ХРЕЩАТИК» (M1)', '#ffffff', 'ЧЕРВОНА ГІЛКА · ПЕРЕХІД ⇄ МАЙДАН (M2)', '#fde047');
  const olimpiyskaMetroSign = makeBannerSign('#1e3a8a', '#38bdf8', 'МЕТРО «ОЛІМПІЙСЬКА» (M2)', '#eff6ff', 'СИНЯ ГІЛКА · НСК «ОЛІМПІЙСЬКИЙ»', '#bae6fd');
  const universytetMetroSign = makeBannerSign('#7f1d1d', '#facc15', 'МЕТРО «УНІВЕРСИТЕТ» (M1)', '#fef2f2', 'ЧЕРВОНА ГІЛКА · КНУ · ПАРК ШЕВЧЕНКА', '#fecaca');
  const vdngSign = makeBannerSign('#0f172a', '#f59e0b', 'ВДНГ · ЗИМОВА КРАЇНА', '#fef3c7', 'СВЯТКОВИЙ ПАВІЛЬЙОН · ЯЛИНКА ТА КАВʼЯРНЯ', '#fde68a');
  const vdngMetroSign = makeBannerSign('#1e3a8a', '#60a5fa', 'МЕТРО «ВИСТАВКОВИЙ ЦЕНТР» (M2)', '#eff6ff', 'СИНЯ ГІЛКА · ВДНГ · ЗИМОВА КРАЇНА', '#bfdbfe');
  const vokzalSign = makeBannerSign('#1e293b', '#38bdf8', 'КИЇВ-ПАСАЖИРСЬКИЙ', '#f8fafc', 'ЦЕНТРАЛЬНИЙ ЗАЛІЗНИЧНИЙ ВОКЗАЛ · ІНТЕРСІТІ+', '#7dd3fc');
  const vokzalMetroSign = makeBannerSign('#7f1d1d', '#facc15', 'МЕТРО «ВОКЗАЛЬНА» (M1)', '#fef2f2', 'ЧЕРВОНА ГІЛКА · ЗАЛІЗНИЧНИЙ ВОКЗАЛ', '#fecaca');
  const zooSign = makeBannerSign('#064e3b', '#34d399', 'КИЇВСЬКИЙ ЗООПАРК · КИЇВЗОО', '#ecfdf5', 'ЗИМОВІ ВОЛЬЄРИ · КАФЕ ТА ВЕДМЕЖА ГАЛЯВИНА', '#a7f3d0');
  const zooMetroSign = makeBannerSign('#7f1d1d', '#facc15', 'МЕТРО «ПОЛІТЕХНІЧНА» (M1)', '#fef2f2', 'ЧЕРВОНА ГІЛКА · КИЇВСЬКИЙ ЗООПАРК', '#fecaca');
  const helipadSign = makeBannerSign('#0c4a6e', '#facc15', 'ВЕРТОДРОМ «КИЇВ SKY»', '#f0f9ff', 'ОГЛЯДОВІ ПОЛЬОТИ НАД ЗИМОВИМ КИЄВОМ', '#fde047');
  const transferMetroSign = makeBannerSign('#1e293b', '#f59e0b', 'ПЕРЕХІД ⇄ ХРЕЩАТИК (M1)', '#fef3c7', 'ЧЕРВОНА ГІЛКА · ДНІПРО · ГІДРОПАРК', '#fca5a5');
  const winterParkTurf = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#d3e1ec';
    ctx.fillRect(0, 0, 512, 512);
    // Frosted winter pine-grass meadow patches blended cleanly with snow cover
    for (let i = 0; i < 65; i++) {
      const gx = ((i * 73) % 512);
      const gy = ((i * 119) % 512);
      const rad = 22 + ((i * 17) % 44);
      const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, rad);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(65, 102, 76, 0.42)' : 'rgba(84, 120, 94, 0.34)');
      g.addColorStop(1, 'rgba(211, 225, 236, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    // Crisp winter grass blades & frosted snow flecks
    for (let i = 0; i < 3200; i++) {
      const x = (i * 97) % 512;
      const y = (i * 151) % 512;
      if (i % 3 === 0) {
        ctx.fillStyle = 'rgba(244, 249, 255, 0.62)';
        ctx.fillRect(x, y, 3, 2);
      } else {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(48, 86, 62, 0.48)' : 'rgba(130, 158, 140, 0.36)';
        ctx.fillRect(x, y, 2, 4);
      }
    }
    return configureColorTexture(c, maxAnisotropy, 6, 6);
  })());
  const iceTrackSign = makeBannerSign('#0c4a6e', '#ef4444', 'ЛЬОДОВИЙ ТРЕК ДНІПРО', '#f8fafc', 'ДРІФТ НА ЧАС · КОЛО НА ЛЬОДУ', '#fde047');
  const tuningGarageSign = makeBannerSign('#111827', '#22d3ee', 'ПОДІЛ КАСТОМ · ТЮНІНГ', '#cffafe', 'АПГРЕЙД АВТО · НЕОН · ФАРБУВАННЯ', '#f472b6');
  const eliteJkSign = makeBannerSign('#0f172a', '#d4af37', 'ЖК «ПОДІЛ SKY RESIDENCE»', '#fde68a', 'ПРЕМІУМ КВАРТАЛ · ПЕНТХАУС · ОХОРОНА', '#e2e8f0');

  const bessarabkaStallSign = track((() => {
    const [c, ctx] = createCanvas(512, 256);
    ctx.fillStyle = '#3b1e0c';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(10, 10, 492, 46);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ФЕРМЕРСЬКІ РЯДИ · МЕД ТА СИРИ', 256, 42);
    const crates = ['#f59e0b', '#dc2626', '#16a34a', '#eab308'];
    for (let i = 0; i < 4; i++) {
      const bx = 20 + i * 120;
      ctx.fillStyle = '#92400e';
      ctx.fillRect(bx, 80, 108, 150);
      ctx.fillStyle = crates[i];
      for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.arc(bx + 22 + k * 30, 112 + r * 36, 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const facadeCrimson = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#8b1e24';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 24);
    ctx.fillRect(0, 246, 512, 16);
    ctx.fillRect(0, 474, 512, 38);
    for (let row = 0; row < 2; row++) {
      const wy = row === 0 ? 54 : 292;
      for (let col = 0; col < 4; col++) {
        const wx = 32 + col * 122;
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(wx - 6, wy - 6, 72, 148);
        const g = ctx.createLinearGradient(wx, wy, wx, wy + 136);
        g.addColorStop(0, '#fde68a');
        g.addColorStop(1, '#92400e');
        ctx.fillStyle = g;
        ctx.fillRect(wx, wy, 60, 136);
      }
    }
    return configureColorTexture(c, maxAnisotropy, 3, 1);
  })());

  const facadeEliteTower = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#e5dccb';
    for (let x = 0; x < 512; x += 128) {
      ctx.fillRect(x, 0, 18, 512);
    }
    for (let y = 0; y < 512; y += 64) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, y, 512, 8);
      for (let x = 22; x < 512; x += 128) {
        const lit = (x + y) % 192 !== 0;
        ctx.fillStyle = lit ? '#fef3c7' : '#334155';
        ctx.fillRect(x, y + 12, 98, 46);
      }
    }
    return configureColorTexture(c, maxAnisotropy, 2, 4);
  })());

  // Tram Stop Sign
  const tramStopSign = track((() => {
    const [c, ctx] = createCanvas(256, 128);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 246, 118);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 38px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('T · № 14', 128, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ЗУПИНКА ТРАМВАЯ', 128, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // Gleaming geometric terrazzo/marble tile floor for ТЦ «Глобус»
  const mallFloorTile = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#e7e2d9';
    ctx.fillRect(0, 0, 512, 512);
    const tile = 128;
    for (let y = 0; y < 512; y += tile) {
      for (let x = 0; x < 512; x += tile) {
        const checker = ((x / tile) + (y / tile)) % 2 === 0;
        ctx.fillStyle = checker ? '#f3efe6' : '#ddd4c3';
        ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
        ctx.strokeStyle = '#c5a467';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 6, y + 6, tile - 12, tile - 12);
        // subtle terrazzo flecks
        ctx.fillStyle = 'rgba(148, 128, 98, 0.25)';
        for (let k = 0; k < 14; k++) {
          ctx.fillRect(x + 12 + ((k * 37) % 100), y + 14 + ((k * 53) % 98), 3, 3);
        }
      }
    }
    return configureColorTexture(c, maxAnisotropy, 6, 7);
  })());

  // Architectural cream-and-brass fluted mall wall panels + illuminated directory strips
  const mallWallPanel = track((() => {
    const [c, ctx] = createCanvas(512, 256);
    ctx.fillStyle = '#dfd7c8';
    ctx.fillRect(0, 0, 512, 256);
    for (let x = 0; x < 512; x += 32) {
      ctx.fillStyle = x % 64 === 0 ? '#ede6d8' : '#d2c7b4';
      ctx.fillRect(x + 2, 0, 28, 256);
    }
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 28);
    ctx.fillRect(0, 224, 512, 32);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 28, 512, 6);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 218, 512, 6);
    ctx.fillStyle = '#0ea5e9';
    ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ТЦ «ГЛОБУС» · ГАЛЕРЕЯ МАЙДАНУ', 256, 20);
    return configureColorTexture(c, maxAnisotropy, 3, 1);
  })());

  // Boutique Vitrine Storefront A (Fashion & Coats)
  const mallStorefrontA = track((() => {
    const [c, ctx] = createCanvas(512, 256);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 512, 256);
    // Bright neon marquee top
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10, 10, 492, 48);
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 48);
    ctx.fillStyle = '#fdf2f8';
    ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KYIV WINTER COUTURE · БУТІК', 256, 42);
    // 3 illuminated showcase bays
    const colors = ['#fef3c7', '#e0f2fe', '#fce7f3'];
    for (let i = 0; i < 3; i++) {
      const vx = 24 + i * 160;
      const g = ctx.createLinearGradient(vx, 72, vx, 236);
      g.addColorStop(0, colors[i]);
      g.addColorStop(1, '#94a3b8');
      ctx.fillStyle = g;
      ctx.fillRect(vx, 72, 144, 166);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.strokeRect(vx, 72, 144, 166);
      // Stylish winter coat silhouette mannequin
      ctx.fillStyle = i === 0 ? '#be123c' : i === 1 ? '#047857' : '#d97706';
      ctx.beginPath();
      ctx.moveTo(vx + 72, 108);
      ctx.lineTo(vx + 46, 212);
      ctx.lineTo(vx + 98, 212);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(vx + 72, 96, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // Boutique Vitrine Storefront B (Souvenirs, Books & Tech)
  const mallStorefrontB = track((() => {
    const [c, ctx] = createCanvas(512, 256);
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(10, 10, 492, 48);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('СУВЕНІРИ · КНИГАРНЯ · ТЕХНО', 256, 42);
    for (let col = 0; col < 4; col++) {
      const sx = 20 + col * 120;
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(sx, 74, 108, 162);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx, 74, 108, 162);
      // Display shelves & colorful books / gift boxes
      for (let r = 0; r < 3; r++) {
        const sy = 112 + r * 44;
        ctx.fillStyle = '#78350f';
        ctx.fillRect(sx + 6, sy, 96, 6);
        const itemCols = ['#e11d48', '#2563eb', '#16a34a', '#d97706'];
        for (let b = 0; b < 4; b++) {
          ctx.fillStyle = itemCols[(col + r + b) % itemCols.length];
          ctx.fillRect(sx + 12 + b * 22, sy - 24, 16, 24);
        }
      }
    }
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // Foodcourt illuminated digital menu board
  const mallFoodSign = track((() => {
    const [c, ctx] = createCanvas(512, 256);
    ctx.fillStyle = '#27130c';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 240);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ФУДКОРТ «ГЛОБУС» · КАВА', 256, 46);
    const panels = [
      { title: 'БУРГЕРИ', price: '135 ₴', col: '#ea580c' },
      { title: 'КИЇВСЬКИЙ ТОРТ', price: '110 ₴', col: '#db2777' },
      { title: 'МАТЧА & РАФ', price: '80 ₴', col: '#059669' },
    ];
    panels.forEach((p, idx) => {
      const px = 24 + idx * 160;
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(px, 72, 144, 158);
      ctx.fillStyle = p.col;
      ctx.fillRect(px, 72, 144, 34);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(p.title, px + 72, 95);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(p.price, px + 72, 155);
      ctx.fillStyle = '#d6d3d1';
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('ГАРЯЧЕ · СВІЖЕ', px + 72, 202);
    });
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // Hotel «Україна» Ornate Crimson & Gold Lobby/Suite Carpet
  const hotelCarpet = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#5b1623';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        ctx.strokeRect(x + 12, y + 12, 104, 104);
        ctx.beginPath();
        ctx.arc(x + 64, y + 64, 28, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    return configureColorTexture(c, maxAnisotropy, 4, 3);
  })());

  // Hotel «Україна» Warm Walnut Wood Paneling & Brass Trim
  const hotelWallWood = track((() => {
    const [c, ctx] = createCanvas(512, 256);
    ctx.fillStyle = '#522c1b';
    ctx.fillRect(0, 0, 512, 256);
    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = '#643823';
      ctx.fillRect(x + 6, 18, 52, 200);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 10, 22, 44, 192);
    }
    ctx.fillStyle = '#e7dcc8';
    ctx.fillRect(0, 226, 512, 30);
    return configureColorTexture(c, maxAnisotropy, 2, 1);
  })());

  // St. Sophia Cathedral White-and-Gold Ukrainian Baroque Facade with Arched Windows
  const sophiaFacade = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#f4efe6';
    ctx.fillRect(0, 0, 512, 512);
    // Horizontal Baroque cornice moldings
    ctx.fillStyle = '#e5dac3';
    ctx.fillRect(0, 0, 512, 26);
    ctx.fillRect(0, 240, 512, 18);
    ctx.fillRect(0, 480, 512, 32);
    // Pilasters & tall arched cathedral windows
    for (let i = 0; i < 4; i++) {
      const cx = 64 + i * 128;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 60, 26, 16, 454);
      // Tall upper & lower arched windows
      [68, 286].forEach((wy) => {
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(cx - 26, wy + 24, 52, 132);
        ctx.beginPath();
        ctx.arc(cx, wy + 24, 26, Math.PI, 0);
        ctx.fill();

        const g = ctx.createLinearGradient(cx, wy, cx, wy + 152);
        g.addColorStop(0, '#fde68a');
        g.addColorStop(1, '#b45309');
        ctx.fillStyle = g;
        ctx.fillRect(cx - 20, wy + 26, 40, 124);
        ctx.beginPath();
        ctx.arc(cx, wy + 26, 20, Math.PI, 0);
        ctx.fill();
      });
    }
    return configureColorTexture(c, maxAnisotropy, 2, 1);
  })());

  // St. Sophia Bell Tower Turquoise & White Baroque Stucco Facade
  const sophiaBellFacade = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#257c7a';
    ctx.fillRect(0, 0, 512, 512);
    // White baroque pilasters & cornices
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 24);
    ctx.fillRect(0, 244, 512, 22);
    ctx.fillRect(0, 488, 512, 24);
    for (let i = 0; i < 3; i++) {
      const cx = 85 + i * 170;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx - 72, 24, 18, 464);
      // White ornamental arch & glowing belfry window
      [56, 286].forEach((wy) => {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(cx, wy + 40, 42, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(cx - 42, wy + 40, 84, 130);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(cx, wy + 42, 30, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(cx - 30, wy + 42, 60, 120);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(cx, wy + 90, 12, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // St. Michael's Monastery Baroque Sky-Blue Plaster with White Pilaster Mouldings
  const baroqueBluePlaster = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#3b82c4';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
      ctx.fillRect(x, y, 3, 2);
    }
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillRect(0, 248, 512, 18);
    ctx.fillRect(0, 490, 512, 22);
    for (let i = 0; i < 4; i++) {
      const px = i * 128;
      ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
      ctx.fillRect(px + 6, 22, 16, 468);
      ctx.fillStyle = 'rgba(248, 250, 252, 0.28)';
      ctx.fillRect(px + 34, 48, 72, 180);
      ctx.fillRect(px + 34, 290, 72, 178);
    }
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // Mariinskyi Palace & Lavra Baroque Turquoise Stucco
  const baroqueTurquoisePlaster = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(204,251,241,0.07)' : 'rgba(6,78,59,0.08)';
      ctx.fillRect(x, y, 4, 2);
    }
    ctx.fillStyle = 'rgba(248, 250, 252, 0.75)';
    ctx.fillRect(0, 0, 512, 20);
    ctx.fillRect(0, 246, 512, 16);
    ctx.fillRect(0, 492, 512, 20);
    for (let i = 0; i < 4; i++) {
      const px = i * 128;
      ctx.fillStyle = 'rgba(248, 250, 252, 0.6)';
      ctx.fillRect(px + 4, 20, 14, 472);
    }
    return configureColorTexture(c, maxAnisotropy, 2, 1);
  })());

  // Brushed Titanium & Stainless Steel Panels (Motherland Monument, Arch of Freedom, Metro)
  const brushedTitanium = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#cbd5e1');
    grad.addColorStop(0.5, '#e2e8f0');
    grad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(30,41,59,0.07)';
      ctx.fillRect(0, y, 512, 1);
    }
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.28)';
    ctx.lineWidth = 2;
    for (let k = 0; k <= 512; k += 128) {
      ctx.beginPath();
      ctx.moveTo(k, 0);
      ctx.lineTo(k, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, k);
      ctx.lineTo(512, k);
      ctx.stroke();
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Standing-Seam Frosted Slate Roof Tiles
  const roofSlate = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#3b4759' : '#2f3a4a';
      ctx.fillRect(0, y, 512, 30);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(0, y + 30, 512, 2);
    }
    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.fillRect(x, 0, 4, 512);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(x + 4, 0, 3, 512);
    }
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 6, 2);
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Terracotta Brick Masonry
  const terracottaBrick = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(0, 0, 512, 512);
    const bh = 32;
    const bw = 64;
    for (let row = 0; row < 16; row++) {
      const off = (row % 2) * (bw * 0.5);
      for (let col = -1; col <= 8; col++) {
        const shade = 135 + Math.floor(Math.random() * 35);
        ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.45)}, ${Math.floor(shade * 0.25)})`;
        ctx.fillRect(col * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
      }
      ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
      ctx.fillRect(0, row * bh, 512, 2);
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Natural Warm Timber Planks & Log Grain
  const woodTimber = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#7c4a2d';
    ctx.fillRect(0, 0, 512, 512);
    for (let p = 0; p < 8; p++) {
      const py = p * 64;
      const shade = 110 + (p % 3) * 14;
      ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.62)}, ${Math.floor(shade * 0.38)})`;
      ctx.fillRect(0, py + 2, 512, 60);
      for (let g = 0; g < 14; g++) {
        ctx.fillStyle = g % 2 === 0 ? 'rgba(62, 34, 18, 0.18)' : 'rgba(217, 155, 102, 0.12)';
        ctx.fillRect(0, py + 4 + g * 4, 512, 2);
      }
      ctx.fillStyle = 'rgba(28, 15, 8, 0.45)';
      ctx.fillRect(0, py, 512, 2);
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Crushed Stone Railway Ballast Gravel
  const ballastGravel = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#3f434a';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const sz = 2 + Math.random() * 5;
      const v = 50 + Math.floor(Math.random() * 75);
      ctx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 10})`;
      ctx.fillRect(x, y, sz, sz * 0.8);
    }
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 3);
    }
    return configureColorTexture(c, maxAnisotropy, 3, 24);
  })());

  // Warm Savanna & Zoo Enclosure Sand
  const savannaSand = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#d6bfa3';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(180, 145, 105, 0.3)' : 'rgba(245, 232, 212, 0.28)';
      ctx.fillRect(x, y, 4, 3);
    }
    return configureColorTexture(c, maxAnisotropy, 3, 3);
  })());

  // ---------------------------------------------------------------------------
  // ADDITIONAL PROCEDURAL TEXTURES FOR PREVIOUSLY UNTEXTURED DISTRICTS & PROPS
  // ---------------------------------------------------------------------------

  // Soviet 5–9 story panel apartment facades (Osokorky / Pozniaky) + matching bump
  const makeSovietPanel = (baseHex: string, seamHex: string, accentHex: string) => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle precast concrete weathering grain
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(15,23,42,0.05)';
      ctx.fillRect(x, y, 4, 3);
    }

    // Horizontal & vertical precast slab seams
    const rows = 4;
    const cols = 4;
    const cw = 512 / cols;
    const ch = 512 / rows;
    ctx.strokeStyle = seamHex;
    ctx.lineWidth = 4;
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * ch);
      ctx.lineTo(512, r * ch);
      ctx.stroke();
    }
    for (let col = 0; col <= cols; col++) {
      ctx.beginPath();
      ctx.moveTo(col * cw, 0);
      ctx.lineTo(col * cw, 512);
      ctx.stroke();
    }

    // Subtle Soviet ceramic tile / panel horizontal ribs
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let y = 8; y < 512; y += 16) {
      ctx.fillRect(0, y, 512, 1);
    }
    // Slight shadow band under each slab seam
    for (let r = 0; r < rows; r++) {
      const g = ctx.createLinearGradient(0, r * ch, 0, r * ch + 18);
      g.addColorStop(0, 'rgba(15,23,42,0.16)');
      g.addColorStop(1, 'rgba(15,23,42,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, r * ch, 512, 18);
    }
    // Subtle accent vertical strip on pilasters
    ctx.fillStyle = accentHex;
    for (let col = 0; col < cols; col++) {
      ctx.globalAlpha = 0.22;
      ctx.fillRect(col * cw + 6, 0, 10, 512);
      ctx.globalAlpha = 1;
    }

    // Frosty snow grime near base
    const frost = ctx.createLinearGradient(0, 440, 0, 512);
    frost.addColorStop(0, 'rgba(226,232,240,0)');
    frost.addColorStop(1, 'rgba(226,232,240,0.32)');
    ctx.fillStyle = frost;
    ctx.fillRect(0, 440, 512, 72);

    return configureColorTexture(c, maxAnisotropy, 1, 1);
  };

  const sovietPanelBeige = track(makeSovietPanel('#d6d0c4', '#9c9588', '#e7e1d5'));
  const sovietPanelGrey = track(makeSovietPanel('#b8c1cb', '#828e9b', '#dbe3ec'));
  const sovietPanelWarm = track(makeSovietPanel('#c9ae94', '#927962', '#dfccb8'));

  const sovietPanelBump = track((() => {
    const [c, ctx] = createCanvas(256, 256);
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      const v = 175 + Math.floor(Math.random() * 45);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
    }
    ctx.strokeStyle = '#3c3c3c';
    ctx.lineWidth = 3;
    for (let k = 0; k <= 256; k += 64) {
      ctx.beginPath();
      ctx.moveTo(k, 0);
      ctx.lineTo(k, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, k);
      ctx.lineTo(256, k);
      ctx.stroke();
    }
    return configureDataTexture(c, maxAnisotropy, 1, 1);
  })());

  // Poured architectural concrete slab + matching bump map
  const [concretePanel, concreteBump] = (() => {
    const [c, ctx] = createCanvas(512, 512);
    const [bc, bctx] = createCanvas(512, 512);
    ctx.fillStyle = '#9aa4b2';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#909090';
    bctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 132 + Math.floor(Math.random() * 46);
      ctx.fillStyle = `rgba(${v},${v + 4},${v + 10},0.35)`;
      ctx.fillRect(x, y, 4 + Math.random() * 6, 3 + Math.random() * 5);
      const bv = 110 + Math.floor(Math.random() * 75);
      bctx.fillStyle = `rgba(${bv},${bv},${bv},0.45)`;
      bctx.fillRect(x, y, 4, 4);
    }
    // Formwork panel grid & tie-rod holes
    ctx.strokeStyle = 'rgba(51,65,85,0.38)';
    ctx.lineWidth = 3;
    bctx.strokeStyle = '#383838';
    bctx.lineWidth = 4;
    for (let y = 0; y <= 512; y += 128) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(512, y); bctx.stroke();
    }
    for (let x = 0; x <= 512; x += 256) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, 512); bctx.stroke();
    }
    for (let y = 24; y < 512; y += 128) {
      for (let x = 32; x < 512; x += 128) {
        ctx.fillStyle = 'rgba(30,41,59,0.45)';
        ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y + 80, 3, 0, Math.PI * 2); ctx.fill();
        bctx.fillStyle = '#202020';
        bctx.beginPath(); bctx.arc(x, y, 3, 0, Math.PI * 2); bctx.fill();
        bctx.beginPath(); bctx.arc(x, y + 80, 3, 0, Math.PI * 2); bctx.fill();
      }
    }
    return [
      track(configureColorTexture(c, maxAnisotropy, 2, 2)),
      track(configureDataTexture(bc, maxAnisotropy, 2, 2)),
    ];
  })();

  // Clean winter asphalt (no lane stripes so multi-angle roads/decks tile seamlessly) + aggregate bump
  const [asphaltClean, asphaltBump] = (() => {
    const [c, ctx] = createCanvas(512, 512);
    const [bc, bctx] = createCanvas(512, 512);
    ctx.fillStyle = '#242c38';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#707070';
    bctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 28 + Math.floor(Math.random() * 38);
      ctx.fillStyle = `rgba(${v},${v + 5},${v + 12},0.65)`;
      ctx.fillRect(x, y, 2, 2);
      const bv = 80 + Math.floor(Math.random() * 110);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x, y, 2, 2);
    }
    // Subtle dark moisture patches & frosty speckles
    for (let i = 0; i < 24; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const rad = 24 + Math.random() * 54;
      const g = ctx.createRadialGradient(x, y, 4, x, y, rad);
      g.addColorStop(0, i % 3 === 0 ? 'rgba(203,213,225,0.12)' : 'rgba(15,23,42,0.22)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
    }
    return [
      track(configureColorTexture(c, maxAnisotropy, 6, 6)),
      track(configureDataTexture(bc, maxAnisotropy, 6, 6)),
    ];
  })();

  // Riveted painted steel plate / truss girder texture
  const steelTruss = track((() => {
    const [c, ctx] = createCanvas(256, 256);
    ctx.fillStyle = '#c8d0da';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)';
      ctx.fillRect(0, y, 256, 1);
    }
    ctx.strokeStyle = 'rgba(30,41,59,0.28)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 252, 124);
    ctx.strokeRect(2, 128, 252, 124);
    ctx.fillStyle = 'rgba(30,41,59,0.34)';
    for (let x = 16; x < 256; x += 28) {
      [12, 114, 140, 242].forEach((y) => {
        ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
      });
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Weathered green-teal copper patina standing-seam roof
  const copperPatina = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#2d6f62';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(110,231,183,0.08)' : 'rgba(15,54,48,0.12)';
      ctx.fillRect(x, y, 8, 4);
    }
    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = 'rgba(167,243,208,0.2)';
      ctx.fillRect(x, 0, 5, 512);
      ctx.fillStyle = 'rgba(6,40,34,0.42)';
      ctx.fillRect(x + 5, 0, 4, 512);
    }
    for (let y = 0; y < 512; y += 128) {
      ctx.fillStyle = 'rgba(6,40,34,0.28)';
      ctx.fillRect(0, y, 512, 3);
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Golden straw / reed thatch roof (Mamayeva Sloboda & historic huts)
  const thatchRoof = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#b48a52';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const len = 14 + Math.random() * 26;
      const shade = 140 + Math.floor(Math.random() * 75);
      ctx.strokeStyle = `rgba(${shade}, ${Math.floor(shade * 0.76)}, ${Math.floor(shade * 0.42)}, 0.55)`;
      ctx.lineWidth = 1.5 + Math.random() * 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 4, y + len);
      ctx.stroke();
    }
    // Layered bundle tiers + light frost tips
    for (let y = 64; y < 512; y += 96) {
      ctx.fillStyle = 'rgba(66,40,14,0.35)';
      ctx.fillRect(0, y, 512, 6);
      ctx.fillStyle = 'rgba(241,245,249,0.18)';
      ctx.fillRect(0, y + 6, 512, 5);
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Silver-white birch bark with dark horizontal lenticels
  const birchBark = track((() => {
    const [c, ctx] = createCanvas(256, 512);
    ctx.fillStyle = '#ebeef2';
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 120; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 512;
      const w = 10 + Math.random() * 44;
      const h = 2 + Math.random() * 5;
      ctx.fillStyle = i % 5 === 0 ? 'rgba(30,36,44,0.85)' : 'rgba(71,85,105,0.52)';
      ctx.fillRect(x, y, w, h);
    }
    // Dark fissured base
    const baseG = ctx.createLinearGradient(0, 410, 0, 512);
    baseG.addColorStop(0, 'rgba(30,41,59,0)');
    baseG.addColorStop(1, 'rgba(30,41,59,0.72)');
    ctx.fillStyle = baseG;
    ctx.fillRect(0, 410, 256, 102);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // Raked Japanese Zen gravel ripples
  const zenGravel = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#cfd6e0';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 16) {
      ctx.strokeStyle = 'rgba(100,116,139,0.34)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 16) {
        const wy = y + Math.sin((x / 512) * Math.PI * 2) * 5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(248,250,252,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 16) {
        const wy = y + 4 + Math.sin((x / 512) * Math.PI * 2) * 5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    return configureColorTexture(c, maxAnisotropy, 4, 4);
  })());

  // White architectural stucco plaster
  const stuccoWhite = track((() => {
    const [c, ctx] = createCanvas(256, 256);
    ctx.fillStyle = '#f2f0ec';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(148,163,184,0.12)';
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
    }
    ctx.strokeStyle = 'rgba(148,163,184,0.2)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, 256, 128);
    ctx.strokeRect(0, 128, 256, 128);
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Sports pitch turf with subtle mowed stripes & winter frost
  const sportTurf = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#166534' : '#1b7a40';
      ctx.fillRect(i * 64, 0, 64, 512);
    }
    for (let i = 0; i < 3200; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(226,232,240,0.09)' : 'rgba(20,83,45,0.28)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }
    ctx.strokeStyle = 'rgba(248,250,252,0.72)';
    ctx.lineWidth = 5;
    ctx.strokeRect(18, 18, 476, 476);
    ctx.beginPath();
    ctx.moveTo(18, 256);
    ctx.lineTo(494, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(256, 256, 56, 0, Math.PI * 2);
    ctx.stroke();
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // Dark bitumen/tar flat roof membrane with frost patches
  const mallRoofTar = track((() => {
    const [c, ctx] = createCanvas(256, 256);
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      const v = 35 + Math.floor(Math.random() * 32);
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
    }
    ctx.strokeStyle = 'rgba(15,23,42,0.5)';
    ctx.lineWidth = 2;
    for (let x = 0; x < 256; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const g = ctx.createRadialGradient(x, y, 2, x, y, 26);
      g.addColorStop(0, 'rgba(226,232,240,0.28)');
      g.addColorStop(1, 'rgba(226,232,240,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Layered granite boulder / cliff rock texture
  const rockStone = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#5e6670';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 240; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const w = 24 + Math.random() * 68;
      const h = 14 + Math.random() * 34;
      const v = 72 + Math.floor(Math.random() * 58);
      ctx.fillStyle = `rgba(${v},${v + 4},${v + 8},0.34)`;
      ctx.fillRect(x, y, w, h);
    }
    ctx.strokeStyle = 'rgba(15,23,42,0.38)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 28; i++) {
      const y = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(180 + Math.random() * 160, y + (Math.random() - 0.5) * 32);
      ctx.lineTo(512, y + (Math.random() - 0.5) * 28);
      ctx.stroke();
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Dark weathered timber planks
  const darkWoodPlank = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#4e3322';
    ctx.fillRect(0, 0, 512, 512);
    for (let p = 0; p < 8; p++) {
      const py = p * 64;
      const shade = 70 + (p % 3) * 12;
      ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.66)}, ${Math.floor(shade * 0.44)})`;
      ctx.fillRect(0, py + 2, 512, 60);
      for (let g = 0; g < 12; g++) {
        ctx.fillStyle = g % 2 === 0 ? 'rgba(20,10,5,0.22)' : 'rgba(160,110,72,0.12)';
        ctx.fillRect(0, py + 4 + g * 5, 512, 2);
      }
      ctx.fillStyle = 'rgba(15,8,4,0.55)';
      ctx.fillRect(0, py, 512, 2);
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Woven crimson velvet carpet (cinemas, lounges, theaters)
  const carpetVelvet = track((() => {
    const [c, ctx] = createCanvas(256, 256);
    ctx.fillStyle = '#8b1e24';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 8) {
      for (let x = 0; x < 256; x += 8) {
        ctx.fillStyle = (x + y) % 16 === 0 ? 'rgba(255,200,200,0.06)' : 'rgba(40,6,10,0.14)';
        ctx.fillRect(x, y, 4, 4);
      }
    }
    ctx.strokeStyle = 'rgba(250,204,21,0.16)';
    ctx.lineWidth = 2;
    for (let i = -256; i < 512; i += 48) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 256, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i + 256, 0); ctx.lineTo(i, 256); ctx.stroke();
    }
    return configureColorTexture(c, maxAnisotropy, 3, 3);
  })());

  // Green billiard baize felt
  const billiardFelt = track((() => {
    const [c, ctx] = createCanvas(256, 256);
    ctx.fillStyle = '#066047';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3200; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(16,185,129,0.12)' : 'rgba(2,44,34,0.16)';
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Woven cream sailcloth fabric
  const sailFabric = track((() => {
    const [c, ctx] = createCanvas(256, 256);
    ctx.fillStyle = '#f4ede2';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      ctx.strokeStyle = 'rgba(148,163,184,0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }
    for (let x = 0; x < 256; x += 6) {
      ctx.fillStyle = 'rgba(180,165,145,0.08)';
      ctx.fillRect(x, 0, 2, 256);
    }
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // Lush evergreen / tropical foliage texture
  const tropicalLeaf = track((() => {
    const [c, ctx] = createCanvas(256, 256);
    ctx.fillStyle = '#16723b';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(74,222,128,0.22)' : i % 3 === 1 ? 'rgba(20,83,45,0.32)' : 'rgba(22,163,74,0.24)';
      ctx.beginPath();
      ctx.ellipse(x, y, 6 + Math.random() * 6, 3 + Math.random() * 3, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  // Frosty koi pond / park lake ice texture with subtle cracks
  const koiIceWater = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 320);
    g.addColorStop(0, '#9bd6fa');
    g.addColorStop(0.55, '#59a6db');
    g.addColorStop(1, '#266899');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 65; i++) {
      ctx.strokeStyle = `rgba(240,249,255,${0.25 + Math.random() * 0.4})`;
      ctx.lineWidth = 1.5;
      const sx = Math.random() * 512;
      const sy = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + (Math.random() - 0.5) * 90, sy + (Math.random() - 0.5) * 90);
      ctx.stroke();
    }
    return configureColorTexture(c, maxAnisotropy, 2, 2);
  })());

  return {
    snowGround,
    cobblestoneSnow,
    cobbleBump,
    asphaltSnow,
    asphaltRoughness,
    graniteWall,
    facadeCream,
    facadeOchre,
    facadeSage,
    facadeBrick,
    facadeBankGlass,
    woodFloor,
    marbleFloor,
    mallFloorTile,
    mallStorefrontA,
    mallStorefrontB,
    mallFoodSign,
    mallWallPanel,
    hotelCarpet,
    hotelWallWood,
    sophiaFacade,
    sophiaBellFacade,
    riverIce,
    metroSign,
    kontraktovaMetroSign,
    maidanMetroSign,
    maidanSign,
    heroesAlleySign,
    andriivskyiSign,
    stAndrewSign,
    giftShopSign,
    conservatorySign,
    planetariumSign,
    glavposhtamtSign,
    hotelUkraineSign,
    globusSign,
    sofiaSign,
    goldenGateSign,
    richardCastleSign,
    stMichaelSign,
    foundersSign,
    tramStopSign,
    perepichkaSign,
    bessarabkaSign,
    bessarabkaStallSign,
    olimpiyskiySign,
    lavraSign,
    motherlandSign,
    knuSign,
    hydroparkSign,
    hydroparkMetroSign,
    hydroparkBistroSign,
    metroBridgeSign,
    motherlandLiftSign,
    motherlandInsideSign,
    mariinskyiSign,
    peizazhnaSign,
    peizazhnaCafeSign,
    dniproMetroSign,
    arsenalnaMetroSign,
    khreshchatykMetroSign,
    olimpiyskaMetroSign,
    universytetMetroSign,
    vdngSign,
    vdngMetroSign,
    vokzalSign,
    vokzalMetroSign,
    zooSign,
    zooMetroSign,
    helipadSign,
    transferMetroSign,
    winterParkTurf,
    iceTrackSign,
    tuningGarageSign,
    eliteJkSign,
    facadeCrimson,
    facadeEliteTower,
    photoBoothSign,
    mangalSign,
    huskySign,
    concertStageSign,
    skiJumpSign,
    hockeySign,
    busStopSign,
    busSign,
    tramSign,
    funicularSign,
    streetSign,
    andriivskaSign,
    ukrsibSign,
    rooftopSign,
    museumSign,
    cinemaSign,
    iceRinkSign,
    trukhanivSign,
    bridgeSign,
    riverPortSign,
    xmasFairSign,
    autoSalonSign,
    archSign,
    raceSign,
    cinemaFrames,
    cafeSign,
    marketSign,
    bakerySign,
    gasStationSign,
    lampHalo,
    snowflake,
    contactShadow,
    baroqueBluePlaster,
    baroqueTurquoisePlaster,
    brushedTitanium,
    roofSlate,
    terracottaBrick,
    woodTimber,
    ballastGravel,
    savannaSand,
    sovietPanelBeige,
    sovietPanelGrey,
    sovietPanelWarm,
    sovietPanelBump,
    concretePanel,
    concreteBump,
    asphaltClean,
    asphaltBump,
    steelTruss,
    copperPatina,
    thatchRoof,
    birchBark,
    zenGravel,
    stuccoWhite,
    sportTurf,
    mallRoofTar,
    rockStone,
    darkWoodPlank,
    carpetVelvet,
    billiardFelt,
    sailFabric,
    tropicalLeaf,
    koiIceWater,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
    },
  };
}
