import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createKyivTextures } from '../three/textures';
import {
  buildWorldTerrain,
  getZoneInfo,
  groundHeightAt,
  LANDMARKS,
  resolvePlayerCollisions,
} from '../three/worldTerrain';
import { buildKyivLandmarks } from '../three/kyivLandmarks';
import { ICE_RACE_CHECKPOINTS } from '../three/kyivGrandExpansion';
import { buildKyivFunicular } from '../three/funicular';
import { createPlayerAvatar, createSnowfall } from '../three/playerRig';
import { createDrivableCar } from '../three/carSystem';
import {
  createHeartParticles,
  createImpactParticles,
  createNastyaNpc,
  getNastyaMoodLabel,
} from '../three/nastyaNpc';
import { createKyivPopulation } from '../three/trafficSystem';
import { kyivAudio, RADIO_STATIONS } from '../audio/kyivAudio';
import { KyivAmbientAudio } from '../three/kyivAmbientAudio';
import { createKyivLivingExpansion, KYIV_SECRET_GIFTS } from '../three/kyivLivingExpansion';
import { optimizeKyivScene } from '../three/sceneOptimizer';
import {
  CAR_PAINTS,
  DEFAULT_GAME_SETTINGS,
  type ApartmentDecorTheme,
  type ApartmentState,
  type CameraPerspective,
  type CarTuningState,
  type FightOutcome,
  type GameSettings,
  type LocationId,
  type MetroStationId,
  type NastyaDialogState,
  type NastyaOutfitId,
  type NikitaOutfitId,
  type OwnedCarEntry,
  type PhotoFilterId,
  type SavedProgressV1,
  type SceneHudState,
  type SkiGearMode,
  type TimeOfDay,
  type WeatherMode,
} from '../types/scene';

export interface ViewportActions {
  teleportTo: (id: LocationId) => void;
  toggleRideFunicular: () => void;
  triggerFunicularRun: () => void;
  toggleDriveCar: () => void;
  cycleCarRadio: () => void;
  cycleHeadlights: () => void;
  refuelCar: () => void;
  paintCar: (paintId: string) => void;
  setCarTuning: (next: CarTuningState) => void;
  toggleRideWheel: () => void;
  rideMetroTrain: (dest?: MetroStationId) => void;
  selectBankElevatorFloor: (floor: 1 | 2 | 6) => void;
  interactWithNastya: () => void;
  toggleFollowNastya: () => void;
  kissNastya: () => void;
  dismissRomance: () => void;
  startFightWithNastya: () => void;
  punchNastya: () => void;
  stopFightWithNastya: () => void;
  buyShopItem: (itemId: string) => void;
  toggleSkateLoop: () => void;
  startCinemaShow: () => void;
  stopCinemaShow: () => void;
  startFishing: () => void;
  toggleRideBike: () => void;
  ringBikeBell: () => void;
  warmAtCampfire: () => void;
  doIslandWorkout: () => void;
  toggleHoldHands: () => void;
  startSnowSlide: () => void;
  throwSnowball: () => void;
  startWaterfrontRace: () => void;
  toggleSwing: () => void;
  useHotTub: () => void;
  toggleShipCruise: () => void;
  toggleSnowmobile: () => void;
  toggleBus: () => void;
  toggleTram: () => void;
  launchFirework: () => void;
  toggleSitBench: () => void;
  buildSnowmanStep: () => void;
  ringMemorialBell: () => void;
  ringSophiaBell: () => void;
  triggerStarShow: () => void;
  acceptDelivery: () => void;
  completeDelivery: () => void;
  toggleHotelLift: () => void;
  toggleConcert: () => void;
  toggleDance: () => void;
  toggleFountain: () => void;
  toggleCarousel: () => void;
  takeBoothPhoto: () => void;
  throwDart: () => void;
  startZipline: () => void;
  startSkiJump: () => void;
  petHuskies: () => void;
  toggleSled: () => void;
  toggleAirboat: () => void;
  feedDeer: () => void;
  shootPuck: () => void;
  openMazeChest: () => void;
  toggleTaxiJob: () => void;
  cycleWeather: () => void;
  toggleJkLift: () => void;
  selectJkElevatorFloor: (floor: 1 | 2 | 3) => void;
  toggleOutskirtsLift: () => void;
  selectOutskirtsElevatorFloor: (floor: -1 | 1 | 15 | 30) => void;
  selectNastyaElevatorFloor: (floor: 1 | 15) => void;
  toggleTvTowerLift: () => void;
  selectTvTowerElevatorFloor: (floor: 1 | 50 | 92) => void;
  selectGarageCar: (carId?: string) => void;
  toggleBalconyTelescope: () => void;
  cycleTelescopeTarget: () => void;
  startCandleDinner: () => void;
  openNastyaDialog: () => void;
  chooseNastyaDialogOption: (optionId: string) => void;
  closeNastyaDialog: () => void;
  startArchZipline: () => void;
  toggleSkiGear: (mode?: SkiGearMode) => void;
  boardPassengerPlane: () => void;
  togglePlaneCamera: () => void;
  shootPenalty: () => void;
  useLavraBinocular: () => void;
  useArchBinocular: () => void;
  toggleMotherlandLift: () => void;
  toggleIceRace: () => void;
  useHydroparkGym: () => void;
  useMailbox: () => void;
  togglePhotoMode: () => void;
  setPhotoFilter: (filter: PhotoFilterId) => void;
  setPhotoFov: (fov: number) => void;
  capturePostcard: () => void;
  toggleFlyHeli: () => void;
  toggleDroneMode: () => void;
  setVerticalInput: (v: number) => void;
  toggleAptTv: () => void;
  toggleAptFireplace: () => void;
  toggleAptLights: () => void;
  cycleAptTheme: () => void;
  sleepInApartment: () => void;
  inviteNastyaHome: () => void;
  setCustomMapTarget: (target: [number, number] | null) => void;
  resetProgress: () => void;
  // Grand Winter Kyiv Expansion actions
  toggleAutoTimeCycle: () => void;
  toggleParachute: () => void;
  toggleBalloonFlight: () => void;
  triggerGlobusActivity: () => void;
  toggleIntercityRide: () => void;
  triggerKaraoke: () => void;
  triggerBilliard: () => void;
  cycleTsumLift: () => void;
  sendPhoneMessage: (text: string) => void;
  takePhoneSnapshot: () => void;
  triggerSkyShow: () => void;
  togglePetDog: () => void;
  kickFootball: () => void;
  collectNearbyGift: () => void;
}

interface KyivViewportProps {
  timeOfDay: TimeOfDay;
  perspective: CameraPerspective;
  soundEnabled?: boolean;
  settings: GameSettings;
  onRequestTimeOfDayChange?: (t: TimeOfDay) => void;
  joystickRef: React.MutableRefObject<{
    x: number;
    y: number;
    sprint: boolean;
    pedalThrottle: number;
  }>;
  actionsRef: React.MutableRefObject<ViewportActions | null>;
  onHudUpdate: (hud: SceneHudState) => void;
}

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredLookAt = new THREE.Vector3();
const _smoothCamPos = new THREE.Vector3();
const _smoothLookAt = new THREE.Vector3();
const _riderPos = new THREE.Vector3();
const _nastyaRidePos = new THREE.Vector3();
const _metroRidePos = new THREE.Vector3();
const _metroRideForward = new THREE.Vector3();
const _metroSide = new THREE.Vector3();
const _heartOrigin = new THREE.Vector3();
const _impactOrigin = new THREE.Vector3();
const _planeEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _planeQuat = new THREE.Quaternion();
const _planeCamOff = new THREE.Vector3();
const _planeLookOff = new THREE.Vector3();
const _morningSky = new THREE.Color(0xf6c9a8);
const _duskSky = new THREE.Color(0x132035);
const _daySky = new THREE.Color(0xb4cde3);
const _nightSky = new THREE.Color(0x060b18);
const _currentSky = new THREE.Color(0x132035);

export function KyivViewport({
  timeOfDay,
  perspective,
  soundEnabled = false,
  settings,
  onRequestTimeOfDayChange,
  joystickRef,
  actionsRef,
  onHudUpdate,
}: KyivViewportProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const timeOfDayRef = useRef<TimeOfDay>(timeOfDay);
  const perspectiveRef = useRef<CameraPerspective>(perspective);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const settingsRef = useRef<GameSettings>(settings ?? DEFAULT_GAME_SETTINGS);
  const timeChangeRef = useRef(onRequestTimeOfDayChange);
  const hudCallbackRef = useRef(onHudUpdate);
  const applySettingsRef = useRef<((s: GameSettings) => void) | null>(null);

  timeOfDayRef.current = timeOfDay;
  perspectiveRef.current = perspective;
  soundEnabledRef.current = soundEnabled;
  settingsRef.current = settings ?? DEFAULT_GAME_SETTINGS;
  timeChangeRef.current = onRequestTimeOfDayChange;
  hudCallbackRef.current = onHudUpdate;

  useEffect(() => {
    applySettingsRef.current?.(settings);
  }, [settings]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const emitErrorHud = () => {
      hudCallbackRef.current({
        zoneName: 'Внутри: Квартира Никиты · ЖК «Поділ Sky»',
        elevationMeters: 18,
        funicularT: 0,
        funicularPhase: 'at_lower',
        isRidingFunicular: false,
        ridingCarIndex: 0,
        canBoardCar: null,
        isDrivingCar: false,
        canEnterCar: false,
        carSpeedKmh: 0,
        radioStationIdx: 0,
        radioStationName: RADIO_STATIONS[0],
        headlightMode: 1,
        fuelPct: 100,
        carPaintId: 'navy',
        carModel: 'sedan',
        carTuning: {
          neonColor: 'none',
          tintedWindows: false,
          sportRims: false,
          roofTree: false,
          engineLevel: 1,
          winterTires: false,
          driftMode: false,
        },
        nearGasStation: false,
        arrivedAtWork: false,
        nearBankElevator: false,
        elevatorFloor: 1,
        elevatorMoving: false,
        nearMetro: false,
        nearMetroTrain: null,
        isRidingMetro: false,
        metroSecondsLeft: 0,
        metroDestLabel: null,
        nearNastya: false,
        nastyaFollowing: false,
        holdingHands: false,
        nastyaGift: null,
        onBankRooftop: false,
        canKissNastya: false,
        kissActive: false,
        romanceActive: false,
        fightActive: false,
        nikitaHp: 100,
        nastyaHp: 100,
        fightOutcome: 'ongoing',
        nearWheel: false,
        isRidingWheel: false,
        onIceRink: false,
        isSkatingLoop: false,
        nearCinemaScreen: false,
        watchingCinema: false,
        cinemaSecondsLeft: 0,
        nearFishingSpot: false,
        isFishing: false,
        fishingSecondsLeft: 0,
        fishCaughtCount: 0,
        nearBikeRack: false,
        isRidingBike: false,
        nearCampfire: false,
        nearWorkout: false,
        nearSwing: false,
        isSwinging: false,
        nearHotTub: false,
        nearSnowSlide: false,
        isSlidingTube: false,
        nearSnowballBooth: false,
        snowballScore: 0,
        nearRaceStart: false,
        raceActive: false,
        raceCheckpoint: 0,
        raceTotalCheckpoints: 6,
        raceElapsedSec: 0,
        nearShipWheel: false,
        isSailingShip: false,
        shipVoyageSecLeft: 0,
        nearSnowmobile: false,
        isRidingSnowmobile: false,
        nearBus: false,
        isRidingBus: false,
        busRouteLabel: null,
        nearTram: false,
        isRidingTram: false,
        nearFireworks: false,
        nearBench: false,
        isSittingBench: false,
        nearSnowmanSpot: false,
        snowmanStage: 0,
        nearMemorialBell: false,
        nearSophiaBell: false,
        nearPlanetarium: false,
        starShowActive: false,
        nearDeliveryCounter: false,
        deliveryActive: false,
        deliveryLabel: null,
        deliverySecondsLeft: 0,
        nearDeliveryDropoff: false,
        nearHotelLift: false,
        hotelBalconyFloor: 1,
        nearMaidanStage: false,
        concertPlaying: false,
        isDancing: false,
        nearFountainToggle: false,
        fountainModeLabel: 'Аквамарин',
        nearCarousel: false,
        isRidingCarousel: false,
        nearPhotoBooth: false,
        nearDartBooth: false,
        dartScore: 0,
        nearZipline: false,
        isZiplining: false,
        nearSkiJump: false,
        isSkiJumping: false,
        nearHuskyPaddock: false,
        nearSled: false,
        isRidingSled: false,
        nearAirboat: false,
        isRidingAirboat: false,
        nearDeerFeeder: false,
        nearHockeyPuck: false,
        hockeyGoals: 0,
        nearMazeChest: false,
        mazeChestOpened: false,
        taxiAvailable: false,
        taxiActive: false,
        taxiDestLabel: null,
        taxiSecondsLeft: 0,
        nikitaOutfit: 'navy',
        nastyaOutfit: 'cream',
        wearingSunglasses: false,
        weatherMode: 'snowfall',
        nearMailbox: false,
        stampedCount: 0,
        totalStamps: 16,
        nearJkLift: false,
        jkFloor: 2,
        jkLiftMoving: false,
        nearOutskirtsLift: false,
        outskirtsFloor: 1,
        outskirtsLiftMoving: false,
        nearNastyaLift: false,
        nastyaFloor: 1,
        nastyaLiftMoving: false,
        nearTvTowerLift: false,
        tvTowerFloor: 1,
        tvTowerLiftMoving: false,
        inOutskirtsGarage: false,
        ownedCars: [],
        activeGarageCarId: 'car_starter_sedan',
        nearGarageCarBay: null,
        nearBalconyTelescope: false,
        usingTelescope: false,
        candleDinnerActive: false,
        nearCandleDinner: false,
        nearArchZipline: false,
        isRidingArchZipline: false,
        nearSkiSlope: null,
        skiGearMode: 'none',
        skiGateScore: 0,
        skiSpeedKmh: 0,
        nearAirportBoard: null,
        isFlyingPlane: false,
        planeStage: 'parked_iev',
        planeAltitudeM: 0,
        planeSpeedKmh: 0,
        planeRouteLabel: 'Жуляни (IEV) → Бориспіль (KBP)',
        planeX: -358,
        planeZ: -250,
        nastyaMood: 'Уютное настроение',
        nastyaAffection: 55,
        nastyaDialog: null,
        nearTuningGarage: false,
        nearStadiumPenalty: false,
        penaltyGoals: 0,
        nearLavraBinocular: false,
        nearArchBinocular: false,
        nearMotherlandLift: false,
        motherlandShieldUp: false,
        motherlandLiftMoving: false,
        nearIceTrackStart: false,
        iceRaceActive: false,
        iceLapSec: 0,
        iceBestLapSec: null,
        nearHydroparkGym: false,
        photoMode: false,
        photoFilter: 'clean',
        photoFov: 52,
        inInterior: true,
        inApartment: true,
        inOutskirtsApartment: false,
        inNastyaApartment: false,
        apartmentState: { tvOn: true, fireplaceOn: true, lightsOn: true, decorTheme: 'classic' },
        isFlyingHeli: false,
        canBoardHeli: false,
        heliAltitudeM: 0,
        heliSpeedKmh: 0,
        heliX: 41.8,
        heliZ: -80,
        isDroneMode: false,
        droneAltitudeM: 0,
        fps: 60,
        customMapTarget: null,
        money: 400,
        hungerPct: 80,
        consumingKind: null,
        consumingLabel: null,
        activeShop: null,
        lastConsumeMessage: null,
        playerX: -7.0,
        playerZ: 373.8,
        playerYaw: 0,
        carX: -4.8,
        carZ: 25.0,
        nastyaX: 14.8,
        nastyaZ: 2.4,
        shipX: 58,
        shipZ: -18,
        quests: [],
        activeQuestTarget: null,
        webglError: true,
        autoTimeCycle: false,
        dateSubtitle: null,
        isParachuting: false,
        canParachute: false,
        isFlyingBalloon: false,
        canBoardBalloon: false,
        balloonAltitudeM: 0,
        nearGlobusActivity: null,
        arcadeScore: 0,
        bowlingStrikes: 0,
        nearIntercityBoard: false,
        isRidingIntercity: false,
        nearKaraoke: false,
        karaokeScore: 0,
        nearBilliard: false,
        billiardScore: 0,
        nearFlowerShop: false,
        nearTsumLift: false,
        tsumFloor: 1,
        savedPhotos: [],
        phoneMessages: [],
        footballGoals: 0,
        nearFootballCourt: false,
        nearPetDog: false,
        dogFollowing: false,
        giftsFound: 0,
        giftsTotal: KYIV_SECRET_GIFTS.length,
        nearGiftLabel: null,
      });
    };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      emitErrorHud();
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = !isSoftwareGl;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    _currentSky.copy(timeOfDayRef.current === 'day' ? _daySky : _duskSky);
    scene.background = _currentSky;
    scene.fog = new THREE.FogExp2(_currentSky.getHex(), 0.0052);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.15, 1150);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x8bb6e8, 0x243247, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffd7ab, 1.48);
    keyLight.position.set(76, 92, 10);
    keyLight.target.position.set(6, 0, 5);
    scene.add(keyLight.target);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 220;
    keyLight.shadow.camera.left = -54;
    keyLight.shadow.camera.right = 54;
    keyLight.shadow.camera.top = 54;
    keyLight.shadow.camera.bottom = -54;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.6);
    rimLight.position.set(-75, 42, -45);
    scene.add(rimLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const textures = createKyivTextures(maxAnisotropy);
    const terrain = buildWorldTerrain(scene, textures);
    const landmarks = buildKyivLandmarks(scene, textures);
    const funicular = buildKyivFunicular(scene, textures, landmarks.colliders);
    const avatar = createPlayerAvatar(scene, textures);
    const nastya = createNastyaNpc(scene, textures);
    const hearts = createHeartParticles(scene);
    const impacts = createImpactParticles(scene);
    const snowfall = createSnowfall(scene, textures);
    const car = createDrivableCar(scene, textures);
    const population = createKyivPopulation(scene, textures);
    const ambientAudio = new KyivAmbientAudio();
    const living = createKyivLivingExpansion(scene);
    try {
      const rawGifts = localStorage.getItem('kyiv_gifts_v1');
      if (rawGifts) {
        const parsed = JSON.parse(rawGifts) as string[];
        if (Array.isArray(parsed)) living.setCollectedGiftIds(parsed);
      }
    } catch {
      // ignore
    }

    const destRingGeo = new THREE.RingGeometry(2.1, 2.45, 32);
    destRingGeo.rotateX(-Math.PI / 2);
    const destRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const destRing = new THREE.Mesh(destRingGeo, destRingMat);
    destRing.position.set(13.5, 0.06, 91.5);
    scene.add(destRing);

    // Place Nastya at home in her 15F purple-tower apartment in ЖК «Веселка»
    nastya.setPositionImmediate(-123.5, 39.0, -834.0);
    nastya.setFollowing(false);

    const sceneOpt = optimizeKyivScene(scene, {
      batchRootNames: [
        'KyivTerrain',
        'KyivLandmarks',
        'KyivGrandExpansion',
        'OutskirtsKyivPagorbyJK',
        'KyivRainbowJkAndVasylkivska',
      ],
      tileSize: 160,
    });
    let lastShadowSnapX = Infinity;
    let lastShadowSnapZ = Infinity;
    let lastShadowTod = timeOfDayRef.current;
    let shadowRefreshTick = 0;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Player & activity state — spawn inside Nikita's penultimate-floor apartment in ЖК «Поділ Sky Residence»
    const playerPos = new THREE.Vector3(-7.0, 18.0, 373.8);
    let yaw = 0;
    let pitch = -0.05;
    let isRidingFunicular = false;
    let ridingCarIndex: 0 | 1 = 0;
    let isDrivingCar = false;
    let isRidingWheel = false;
    let ridingGondolaIndex = 0;
    let driveCamOrbit = 0;
    let romanceTimer = 0;
    let kissTimer = 0;
    let radioStationIdx = 0;
    let money = 400;
    let hungerPct = 80;
    let lastConsumeMessage: string | null = null;
    let consumeMsgTimer = 0;
    let consumeAnimTimer = 0;
    let consumingKind: 'food' | 'drink' | null = null;
    let consumingLabel: string | null = null;

    // UKRSIBBANK Glass Elevator State (1F=0m, 2F=4.6m, 6F=27.6m)
    let elevatorCurrentFloor: 1 | 2 | 6 = 1;
    let elevatorY = 0;
    let elevatorTargetY = 0;
    let elevatorMoving = false;

    // Unified Car-Free Kyiv Metro Elevated Viaduct Loop (all 14 stations connected by one continuous railway)
    const METRO_LOOP_ORDER: MetroStationId[] = [
      'universytet',
      'zoo',
      'hydropark',
      'boryspil',
      'dnipro',
      'kontraktova',
      'poshtova',
      'maidan',
      'khreshchatyk',
      'arsenalna',
      'olimpiyska',
      'bessarabska',
      'teatralna',
      'vdng',
      'ipodrom',
      'zhuliany',
      'vokzalna',
      'tarasa_shevchenka',
      'obolon',
      'lypky',
      'vydubychi',
      'osokorky',
      'vasylkivska',
      'demiivska',
      'vyshgorod',
      'troieshchyna',
      'art_zavod',
    ];
    const METRO_STATION_LABELS: Record<MetroStationId, string> = {
      universytet: 'Університет',
      zoo: 'Політехнічна · Зоопарк',
      tarasa_shevchenka: 'Тараса Шевченка (Караоке)',
      obolon: 'Оболонь (Парк Наталка)',
      hydropark: 'Гідропарк (Міст)',
      boryspil: 'Аеропорт Бориспіль (KBP)',
      dnipro: 'Дніпро',
      kontraktova: 'Контрактова площа',
      poshtova: 'Поштова площа',
      maidan: 'Майдан Незалежності',
      khreshchatyk: 'Хрещатик',
      lypky: 'Липки (Химери)',
      arsenalna: 'Арсенальна',
      vydubychi: 'Видубичі (Ботсад Гришко)',
      osokorky: 'Осокорки (Лівий берег)',
      demiivska: 'Деміївська (Ocean Plaza)',
      vasylkivska: 'Васильківська (ЖК «Веселка»)',
      olimpiyska: 'Олімпійська',
      bessarabska: 'Бессарабська',
      teatralna: 'Театральна (ЦУМ)',
      vdng: 'Виставковий центр (ВДНГ)',
      ipodrom: 'Іподром (Феофанія)',
      zhuliany: 'Аеропорт Жуляни (IEV)',
      vokzalna: 'Вокзальна',
      vyshgorod: 'Вишгород (Київське море)',
      troieshchyna: 'Троєщина (50 будинків)',
      art_zavod: 'Арт-завод Платформа',
    };

    // Grand Winter Kyiv Expansion State
    let autoTimeCycle = false;
    let autoTimeAccum = 0;
    let dateSubtitle: { speaker: string; text: string } | null = null;
    let dateSubtitleTimer = 0;
    const triggerDateVoice = (speaker: string, text: string, dur = 4.6) => {
      dateSubtitle = { speaker, text };
      dateSubtitleTimer = dur;
      kyivAudio.speakDateLine(speaker, text);
    };

    let isParachuting = false;
    let isFlyingBalloon = false;
    let balloonX = 82.0;
    let balloonY = 0.25;
    let balloonZ = 520.0;
    let balloonYaw = 0;
    let arcadeScore = 0;
    let bowlingStrikes = 0;
    let isRidingIntercity = false;
    let intercityTimer = 0;
    let karaokeScore = 0;
    let billiardScore = 0;
    let tsumFloor: 1 | 2 | 3 = 1;
    let savedPhotos: { id: string; dataUrl: string; label: string; timeLabel: string }[] = [];
    let phoneMessages: { id: string; from: 'nikita' | 'nastya'; text: string; time: string }[] = [
      { id: 'm1', from: 'nastya', text: 'Привет! Зимний Киев сегодня такой красивый ✨ Зайдём в ЦУМ или на Оболонь?', time: '17:10' },
      { id: 'm2', from: 'nikita', text: 'Уже бегу! Можем ещё полетать на воздушном шаре 🎈', time: '17:12' },
    ];
    let lastAutoSmsAt = 0;
    const sentSmsTags = new Set<string>();
    const pushNastyaSms = (tag: string, text: string) => {
      if (sentSmsTags.has(tag)) return;
      const nowMs = performance.now();
      if (nowMs - lastAutoSmsAt < 25000) return;
      sentSmsTags.add(tag);
      lastAutoSmsAt = nowMs;
      const nowStr = new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
      phoneMessages = [...phoneMessages, { id: `auto_${Date.now()}`, from: 'nastya' as const, text, time: nowStr }].slice(-24);
      kyivAudio.playSmsChime();
      showToast(`SMS от Насти: «${text}» (U — телефон)`, 4.2);
    };
    let lastScheduleTod: TimeOfDay | null = null;
    let awayFromNastyaTimer = 0;
    let metroRideTimer = 0;
    let metroDuration = 10.0;
    let metroRideFrom: MetroStationId | null = null;
    let metroRideTo: MetroStationId | null = null;
    let metroDestLabel: string | null = null;

    // Fight state
    let fightActive = false;
    let nikitaHp = 100;
    let fightOutcome: FightOutcome = 'ongoing';
    let fightResetTimer = 0;
    let punchCooldown = 0;

    // Museum + Ice Rink + Cinema + Trukhaniv Quest flags
    let visitedMuseum = false;
    let visitedRink = false;
    let watchedCinema = false;
    let visitedTrukhaniv = false;

    // Ice Rink Skating & Cinema Screening state
    let isSkatingLoop = false;
    let skateAngle = 0;
    let iceVx = 0;
    let iceVz = 0;
    let cinemaTimer = 0;
    let cinemaReturnPos: [number, number, number] | null = null;
    let cinemaReturnYaw = Math.PI * 0.5;

    // Trukhaniv Fishing & Bicycle state
    let fishingTimer = 0;
    let fishCaughtCount = 0;
    let isRidingBike = false;
    let rodeIslandBike = false;

    // Holding hands, Swings, Snow Tubing Slide, Snowball Shooting Gallery & Waterfront Race
    let holdingHands = false;
    let activeSwingIndex: number | null = null;
    let swingReturnPos: [number, number, number] | null = null;
    let slideTimer = 0;
    let snowballScore = 0;
    let snowballCooldown = 0;
    let raceActive = false;
    let raceCheckpoint = 0;
    let raceElapsedSec = 0;
    const RACE_GATES_Z = [-20, 40, 100, 160, 220, 280];
    let visitedFair = false;
    let visitedShip = false;

    // New Interactive Rides, Bench Sit, Delivery, Photo Mode & Quests
    let isRidingShip = false;
    let shipReturnPos: [number, number, number] | null = null;
    let isRidingSnowmobile = false;
    let ridingBusIdx: number | null = null;
    let busReturnPos: [number, number, number] | null = null;
    let isRidingTram = false;
    let tramReturnPos: [number, number, number] | null = null;
    let isRidingPushchaTram = false;
    let protasivLiftRideT = -1;
    let protasivLiftDir: 1 | -1 = 1;
    let driftGateIdx = 0;
    let driftTimerActive = false;
    let driftTimerSec = 0;
    let driftBestSec: number | null = null;
    try {
      const savedBest = localStorage.getItem('kyiv_drift_best_sec');
      if (savedBest) {
        const parsedBest = Number.parseFloat(savedBest);
        if (Number.isFinite(parsedBest) && parsedBest > 0) driftBestSec = parsedBest;
      }
    } catch {
      // ignore storage errors
    }
    let sittingBenchSpot: { x: number; y: number; z: number; yaw: number } | null = null;
    let benchReturnPos: [number, number, number] | null = null;

    let deliveryActive = false;
    let deliveryLabel: string | null = null;
    let deliveryDropoff: [number, number, number] = [13.5, 0, 91.5];
    let deliveryReward = 180;
    let deliveryTimer = 0;

    let photoMode = false;
    let photoFilter: PhotoFilterId = 'clean';
    let photoFov = 52;

    let visitedMaidan = false;
    let rangBell = false;
    let climbedStAndrew = false;
    let boughtNastyaGift = false;
    let sailedCruise = false;
    let rodeSnowmobileFlag = false;
    let launchedFireworkFlag = false;
    let builtSnowmanFlag = false;
    let completedDeliveryFlag = false;
    let visitedConservatory = false;
    let triggeredStarShow = false;
    let starShowUiTimer = 0;

    const DELIVERY_TARGETS: { label: string; pos: [number, number, number]; reward: number }[] = [
      { label: 'УкрСиббанк · Андріївська, 2/12', pos: [13.5, 0, 91.5], reward: 180 },
      { label: 'Андріївський узвіз · Вернісаж', pos: [-41.0, 1.4, 62.5], reward: 220 },
      { label: 'Труханів острів · Павільйон', pos: [174.0, 0, 12.0], reward: 250 },
      { label: 'Гостинний двір · Контрактова', pos: [13.5, 0, 210.0], reward: 190 },
      { label: 'Кінотеатр «Жовтень»', pos: [-34.0, 0, 266.0], reward: 210 },
    ];
    let deliveryCursor = 0;

    // Extended Maidan, Trukhaniv, Upper Kyiv & Citywide states
    let hotelBalconyFloor: 1 | 2 | 3 = 1;
    let concertPlaying = false;
    let isDancing = false;
    let isRidingCarousel = false;
    let carouselReturnPos: [number, number, number] | null = null;
    let dartScore = 0;
    let dartCooldown = 0;
    let ziplineTimer = 0;
    let skiJumpTimer = 0;
    let isRidingSled = false;
    let sledReturnPos: [number, number, number] | null = null;
    let isRidingAirboat = false;
    let airboatYaw = 0;
    let airboatSpeed = 0;
    let hockeyGoals = 0;
    let mazeChestOpened = false;
    let nikitaOutfit: NikitaOutfitId = 'navy';
    let nastyaOutfit: NastyaOutfitId = 'cream';
    let wearingSunglasses = false;

    const TAXI_STOPS: { label: string; pos: [number, number] }[] = [
      { label: 'Майдан Незалежності', pos: [-4, -184] },
      { label: 'Контрактова площа', pos: [-2, 198] },
      { label: 'Річковий вокзал', pos: [27.5, -18] },
      { label: 'Автосалон «Поділ»', pos: [2, -76] },
      { label: 'Метро Поштова площа', pos: [2, 10] },
    ];
    let taxiActive = false;
    let taxiDestLabel: string | null = null;
    let taxiDestPos: [number, number] = [-4, -184];
    let taxiTimer = 0;
    let taxiReward = 220;
    let taxiCursor = 0;

    // Grand Expansion: Weather, District Stamps, Elite JK Penthouse Lift, Penalty, Ice Race
    let weatherMode: WeatherMode = 'snowfall';
    const WEATHER_ORDER: WeatherMode[] = ['calm', 'snowfall', 'blizzard', 'aurora'];
    const STAMP_ZONES: { id: string; label: string; x: number; z: number; minY?: number }[] = [
      { id: 'poshtova', label: 'Поштова площа', x: 6, z: 5 },
      { id: 'maidan', label: 'Майдан Незалежності', x: -8, z: -200 },
      { id: 'andriivskyi', label: 'Андріївський узвіз', x: -65, z: 68 },
      { id: 'kontraktova', label: 'Контрактова площа', x: -2, z: 198 },
      { id: 'trukhaniv', label: 'Труханів острів', x: 176, z: 12 },
      { id: 'lavra', label: 'Печерська Лавра', x: 64, z: -304, minY: 14 },
      { id: 'mariinskyi', label: 'Маріїнський палац', x: 76, z: -264, minY: 15 },
      { id: 'peizazhna', label: 'Пейзажна алея', x: -112, z: 114, minY: 15 },
      { id: 'shevchenko', label: 'Парк Шевченка · КНУ', x: -214, z: 68, minY: 14 },
      { id: 'hydropark', label: 'Гідропарк · Венеціанський міст', x: 184, z: 196 },
      { id: 'olimpiyskiy', label: 'НСК «Олімпійський»', x: -9, z: -345 },
      { id: 'elite_jk', label: 'ЖК «Поділ Sky Residence»', x: -11, z: 350 },
      { id: 'outskirts_jk', label: 'ЖК «Київські Пагорби»', x: -138, z: 470 },
      { id: 'tv_tower', label: 'Київська Телевежа', x: -175, z: 355 },
      { id: 'airport_zhuliany', label: 'Аеропорт Жуляни (IEV)', x: -288, z: -270 },
      { id: 'airport_boryspil', label: 'Аеродром Бориспіль (KBP)', x: 294, z: 186 },
    ];
    let stampedIds: Set<string> = new Set();
    let mailedStampCount = 0;
    let iceBestLapSec: number | null = null;
    try {
      const savedStamps = localStorage.getItem('kyiv_stamps_v1');
      if (savedStamps) stampedIds = new Set(JSON.parse(savedStamps) as string[]);
      const savedMailed = localStorage.getItem('kyiv_stamps_mailed_v1');
      if (savedMailed) mailedStampCount = Number(savedMailed) || 0;
      const savedBest = localStorage.getItem('kyiv_ice_best_v1');
      if (savedBest) iceBestLapSec = Number(savedBest) || null;
    } catch {
      // Ignore storage errors
    }
    let jkFloor: 1 | 2 | 3 = 2;
    let jkLiftY = 18.0;
    let jkLiftTargetY = 18.0;
    let jkLiftMoving = false;
    landmarks.grand.setJkLiftHeight(jkLiftY, false);
    let outskirtsFloor: -1 | 1 | 15 | 30 = 1;
    let outskirtsLiftY = 0;
    let outskirtsLiftTargetY = 0;
    let outskirtsLiftMoving = false;
    landmarks.outskirts.setLiftHeight(outskirtsLiftY, false);
    let nastyaFloor: 1 | 15 = 1;
    let nastyaLiftY = 0.08;
    let nastyaLiftTargetY = 0.08;
    let nastyaLiftMoving = false;
    landmarks.rainbowJk.setNastyaLiftHeight(nastyaLiftY, false);
    let tvTowerFloor: 1 | 50 | 92 = 1;
    let tvTowerLiftY = 0;
    let tvTowerLiftTargetY = 0;
    let tvTowerLiftMoving = false;
    landmarks.aviation.setTvLiftHeight(tvTowerLiftY, false);
    let motherlandLiftY = 18.0;
    let motherlandLiftTargetY = 18.0;
    let motherlandLiftMoving = false;
    landmarks.grand.setMotherlandLiftHeight(motherlandLiftY, false);
    let penaltyGoals = 0;
    let iceRaceActive = false;
    let iceRaceCheckpoint = 0;
    let iceLapSec = 0;

    // Personal B1 Garage Owned Cars, Telescope, Candle Dinner, Arch Zipline, Ski/Snowboard, Planes & Nastya Story
    const createDefaultCarList = (): OwnedCarEntry[] => [
      {
        id: 'car_starter_sedan',
        label: 'Седан «Київ-Сити»',
        model: 'sedan',
        paintId: 'navy',
        tuning: {
          neonColor: 'none',
          tintedWindows: false,
          sportRims: false,
          roofTree: false,
          engineLevel: 1,
          winterTires: false,
          driftMode: false,
        },
      },
    ];
    let ownedCars: OwnedCarEntry[] = createDefaultCarList();
    let activeGarageCarId = 'car_starter_sedan';
    let usingTelescope = false;
    let telescopeTargetIdx = 0;
    const TELESCOPE_TARGETS: { label: string; pos?: [number, number, number]; trackPlane?: boolean }[] = [
      { label: 'Київська Телевежа (Маяк 149 м)', pos: [-175, 110, 355] },
      { label: 'Арка Свободи та Подол', pos: [-89, 34, -86] },
      { label: 'Колесо огляду на Контрактовій', pos: [-14.5, 16, 217.5] },
      { label: 'Батьківщина-Мати та Лавра', pos: [80, 52, -338] },
      { label: 'Літак Жуляни ↔ Бориспіль у небі', trackPlane: true },
    ];
    let candleDinnerActive = false;
    let candleDinnerTimer = 0;
    let nastyaAffection = 55;
    let nastyaDialog: NastyaDialogState | null = null;
    let skatingWithNastyaSec = 0;
    let archZiplineTimer = 0;
    let skiGearMode: SkiGearMode = 'none';
    let skiGateScore = 0;
    let skiSpeedKmh = 0;
    let isFlyingPlane = false;
    let planeFlightDir: 'iev_to_kbp' | 'kbp_to_iev' = 'iev_to_kbp';
    let planeFlightProgress = 0;
    let planeCabinView = true;
    const _planeWorldPos = new THREE.Vector3(-358, 0, -250);
    const _planeRidePos = new THREE.Vector3();
    const _planeLookPos = new THREE.Vector3();

    const syncGarageCars = () => {
      const idx = ownedCars.findIndex((c) => c.id === activeGarageCarId);
      if (idx >= 0) {
        ownedCars[idx] = {
          ...ownedCars[idx],
          model: car.getCarModel(),
          paintId: car.getPaintId(),
          tuning: car.getTuning(),
        };
      }
      landmarks.outskirts.setOwnedCars(ownedCars, activeGarageCarId);
    };

    // Flight (Helicopter & Drone), Living Apartment, Custom Waypoint & FPS state
    let isFlyingHeli = false;
    let isDroneMode = false;
    const dronePos = new THREE.Vector3(-7.0, 28.0, 360.0);
    let hudVerticalInput = 0;
    let customMapTarget: [number, number] | null = null;
    let apartmentState: ApartmentState = {
      tvOn: true,
      fireplaceOn: true,
      lightsOn: true,
      decorTheme: 'classic',
    };
    const APT_THEMES: ApartmentDecorTheme[] = ['classic', 'golden', 'neon'];
    let smoothedFps = 60;
    let lastSaveAtMs = performance.now();

    const applyRuntimeSettings = (s: GameSettings) => {
      const targetPr = isSoftwareGl
        ? 1
        : s.graphicsQuality === 'low'
          ? 0.75
          : s.graphicsQuality === 'medium'
            ? 1.0
            : Math.min(window.devicePixelRatio, 1.5);
      renderer.setPixelRatio(targetPr);
      renderer.shadowMap.enabled = !isSoftwareGl && s.shadowsEnabled;
      keyLight.castShadow = !isSoftwareGl && s.shadowsEnabled;
      if (!isSoftwareGl && s.shadowsEnabled) {
        renderer.shadowMap.needsUpdate = true;
      }
      const densityFactor =
        s.snowDensity === 'off'
          ? 0
          : s.snowDensity === 'light'
            ? 0.45
            : s.snowDensity === 'heavy'
              ? 1.7
              : 1.0;
      snowfall.setDensityFactor(densityFactor);
      kyivAudio.setVolumes(s.musicVolume, s.sfxVolume);
    };
    applySettingsRef.current = applyRuntimeSettings;
    applyRuntimeSettings(settingsRef.current);

    const _shipWorld = new THREE.Vector3(58, -0.5, -18);
    const _playerSitVec = new THREE.Vector3();
    const _nastyaSitVec = new THREE.Vector3();

    // Story Missions / Quests
    const quests = [
      {
        id: 'q_companion',
        title: 'Позови Настю и прокати по Подолу',
        reward: 250,
        completed: false,
        target: [14.8, 2.4] as [number, number],
      },
      {
        id: 'q_bank_shift',
        title: 'Отработай смену на 2 эт. УкрСиббанка',
        reward: 300,
        completed: false,
        target: [13.5, 105.5] as [number, number],
      },
      {
        id: 'q_metro',
        title: 'Проедь 10 сек. на поезде метро Почтовая — Контрактовая',
        reward: 200,
        completed: false,
        target: [6, 19.5] as [number, number],
      },
      {
        id: 'q_kiss_roof',
        title: 'Поднимись на лифте с Настей на 6 эт. и поцелуй',
        reward: 500,
        completed: false,
        target: [8.1, 111.5] as [number, number],
      },
      {
        id: 'q_museum',
        title: 'Посети Музей Киева и Зимнюю ковзанку',
        reward: 250,
        completed: false,
        target: [13.5, 266] as [number, number],
      },
      {
        id: 'q_trukhaniv_cinema',
        title: 'Посмотри фильм в «Жовтне» и перейди мост на Труханов остров',
        reward: 400,
        completed: false,
        target: [-37, 266] as [number, number],
      },
      {
        id: 'q_trukhaniv_fish_bike',
        title: 'Поймай рыбу на Трухановом острове и прокатись на велосипеде',
        reward: 350,
        completed: false,
        target: [148.5, 42] as [number, number],
      },
      {
        id: 'q_south_fair_port',
        title: 'Скатись с горки на Ярмарке и зайди на теплоход у Речвокзала',
        reward: 350,
        completed: false,
        target: [4.5, -14] as [number, number],
      },
      {
        id: 'q_hands_arch',
        title: 'Пройди за руки с Настей по Скляному мосту к Арке Свободы',
        reward: 450,
        completed: false,
        target: [-74.5, -42] as [number, number],
      },
      {
        id: 'q_maidan_heroes',
        title: 'Посети Майдан Незалежності и позвони в Дзвін Пам’яті',
        reward: 350,
        completed: false,
        target: [-8, -210] as [number, number],
      },
      {
        id: 'q_st_andrew',
        title: 'Поднимись к Андріївській церкві и подари Насте сувенир',
        reward: 400,
        completed: false,
        target: [-98, 67] as [number, number],
      },
      {
        id: 'q_ship_snowmobile',
        title: 'Отправься в круиз на «Каштане» и прокатись на снегоходе',
        reward: 350,
        completed: false,
        target: [56.5, -19.5] as [number, number],
      },
      {
        id: 'q_winter_life',
        title: 'Запусти салют, слепи снеговика или доставь заказ по Подолу',
        reward: 400,
        completed: false,
        target: [32.5, -6.5] as [number, number],
      },
      {
        id: 'q_city_gems',
        title: 'Побувай в Оранжереї на Майдані та запусти шоу в Планетарії',
        reward: 400,
        completed: false,
        target: [16, -226] as [number, number],
      },
      {
        id: 'q_trukhaniv_wild',
        title: 'Погладь хаскі, знайди скарб у лабіринті або забий шайбу',
        reward: 400,
        completed: false,
        target: [166, 34] as [number, number],
      },
      {
        id: 'q_maidan_fun',
        title: 'Запусти концерт на Майдані, карусель чи завітай у ТЦ «Глобус»',
        reward: 400,
        completed: false,
        target: [-28, -194.5] as [number, number],
      },
      {
        id: 'q_upper_kyiv',
        title: 'Пройди через Софійську площу до Золотих Воріт на Верхньому Києві',
        reward: 450,
        completed: false,
        target: [-172, 68] as [number, number],
      },
      {
        id: 'q_taxi_pro',
        title: 'Підвези пасажира на таксі або піднімись на балкон готелю «Україна»',
        reward: 350,
        completed: false,
        target: [-8, -235.8] as [number, number],
      },
      {
        id: 'q_elite_jk',
        title: 'Завітай у ЖК «Поділ Sky Residence» і піднімись у пентхаус на 24 м',
        reward: 450,
        completed: false,
        target: [-11, 326] as [number, number],
      },
      {
        id: 'q_south_sport',
        title: 'Забий пенальті на НСК «Олімпійський» або скуштуй Київську перепічку',
        reward: 450,
        completed: false,
        target: [-9, -345] as [number, number],
      },
      {
        id: 'q_lavra_shevchenko',
        title: 'Відвідай Лавру / Батьківщину-Мати або Червоний корпус КНУ та Парк Шевченка',
        reward: 450,
        completed: false,
        target: [64, -304] as [number, number],
      },
      {
        id: 'q_ice_hydropark',
        title: 'Проїдь коло Льодовим треком на Дніпрі або відвідай Гідропарк',
        reward: 450,
        completed: false,
        target: [74, 112] as [number, number],
      },
      {
        id: 'q_outskirts_jk',
        title: 'Завітай у ЖК «Київські Пагорби» і піднімись у другу квартиру на 30 поверх (90 м)',
        reward: 500,
        completed: false,
        target: [-138, 490] as [number, number],
      },
      {
        id: 'q_date_dinner',
        title: 'Романтический ужин при свечах с Настей в квартире 30 эт. (Пагорби)',
        reward: 500,
        completed: false,
        target: [-135.8, 494.6] as [number, number],
      },
      {
        id: 'q_date_skate',
        title: 'Покататься за руки с Настей на Зимней ковзанке Подола',
        reward: 450,
        completed: false,
        target: [-14.5, 266] as [number, number],
      },
      {
        id: 'q_date_style_gift',
        title: 'Подарить Насте подарок и новый наряд в бутиках Киева',
        reward: 400,
        completed: false,
        target: [-14.5, 226] as [number, number],
      },
      {
        id: 'q_date_flight',
        title: 'Пролететь на тролее от Арки или пассажиром рейса Жуляны ↔ Бориспіль',
        reward: 550,
        completed: false,
        target: [-266, -270] as [number, number],
      },
    ];

    const completeQuest = (questId: string) => {
      const q = quests.find((item) => item.id === questId);
      if (!q || q.completed) return;
      q.completed = true;
      money += q.reward;
      kyivAudio.playPurchaseSound();
      lastConsumeMessage = `Миссия выполнена: «${q.title}» (+${q.reward} ₴)!`;
      consumeMsgTimer = 4.2;
    };

    const showToast = (msg: string, dur = 3.4) => {
      lastConsumeMessage = msg;
      consumeMsgTimer = dur;
    };

    const buildNastyaDialog = (topic = 'main'): NastyaDialogState => {
      const outfitName =
        nastyaOutfit === 'ruby'
          ? 'рубиновой шубке'
          : nastyaOutfit === 'emerald'
            ? 'изумрудном пальто'
            : nastyaOutfit === 'violet'
              ? 'фиолетовом образе'
              : nastyaOutfit === 'champagne_coat'
                ? 'шампань-пальто'
                : nastyaOutfit === 'ruby_velvet'
                  ? 'бархатном наряде'
                  : 'кремовом пуховике';
      const giftText =
        nastya.getGift() === 'roses'
          ? 'Эти зимние розы от тебя пахнут сказкой!'
          : nastya.getGift() === 'bear'
            ? 'Плюшевый мишка согревает лучше любого шарфа!'
            : nastya.getGift() === 'scarf'
              ? 'Этот тёплый шарфик просто идеален для зимнего Киева!'
              : 'Если зайдём в сувенирную лавку или бутик — выберем что-то зимнее?';
      const moodLabel = getNastyaMoodLabel(nastyaOutfit, nastya.getGift(), wearingSunglasses, nastyaAffection);

      if (topic === 'compliment') {
        return {
          topic,
          moodLabel,
          affection: nastyaAffection,
          lines: [
            { speaker: 'Никита', text: `Настя, ты сегодня невероятно красивая в этой ${outfitName}${wearingSunglasses ? ' и модных очках' : ''}!` },
            { speaker: 'Настя', text: `Ой, Никита! ${giftText} С тобой весь зимний Киев сияет!` },
          ],
          options: [
            { id: 'date_dinner', label: 'Пригласить на ужин при свечах (30 эт.)' },
            { id: 'date_skate', label: 'Пойти на ковзанку кататься за руки' },
            { id: 'kiss', label: 'Нежно поцеловать Настю' },
            { id: 'close', label: 'Продолжить прогулку' },
          ],
        };
      }
      if (topic === 'date_plan') {
        return {
          topic,
          moodLabel,
          affection: nastyaAffection,
          lines: [
            { speaker: 'Настя', text: 'Я с радостью проведу этот вечер с тобой! Куда отправимся сейчас?' },
          ],
          options: [
            { id: 'date_dinner', label: 'Ужин при свечах + балкон с телескопом (30 эт.)' },
            { id: 'date_skate', label: 'Совместное катание за руки на ковзанке' },
            { id: 'date_zipline', label: 'Полететь на тролее от Арки на Труханов' },
            { id: 'date_airport', label: 'Полететь самолётом Жуляны → Бориспіль' },
            { id: 'close', label: 'Останемся пока здесь' },
          ],
        };
      }
      return {
        topic: 'main',
        moodLabel,
        affection: nastyaAffection,
        lines: [
          { speaker: 'Настя', text: `Никита, привет! ${wearingSunglasses ? 'Кстати, очки тебе очень идут! ' : ''}${giftText}` },
        ],
        options: [
          { id: 'compliment', label: 'Сделать комплимент наряду (+Симпатия)' },
          { id: 'date_plan', label: 'Пригласить на особое свидание...' },
          { id: 'kiss', label: 'Поцеловать Настю' },
          { id: 'follow', label: nastya.isFollowing() ? 'Пока гуляем тут' : 'Пойдём со мной, Настя!' },
          { id: 'close', label: 'Закрыть диалог' },
        ],
      };
    };

    const saveProgress = () => {
      try {
        const payload: SavedProgressV1 = {
          version: 1,
          money,
          hungerPct: Math.round(hungerPct),
          carModel: car.getCarModel(),
          carPaintId: car.getPaintId(),
          carTuning: car.getTuning(),
          nikitaOutfit,
          nastyaOutfit,
          wearingSunglasses,
          nastyaGift: nastya.getGift(),
          completedQuestIds: quests.filter((q) => q.completed).map((q) => q.id),
          fishCaughtCount,
          snowballScore,
          dartScore,
          hockeyGoals,
          penaltyGoals,
          mazeChestOpened,
          apartmentState,
          weatherMode,
          timeOfDay: timeOfDayRef.current,
          ownedCars,
          activeGarageCarId,
          nastyaAffection,
          skiGateScore,
        };
        localStorage.setItem('kyiv_save_v1', JSON.stringify(payload));
      } catch {
        // Ignore storage quota errors
      }
    };

    // Hydrate saved progress on startup if present
    try {
      const rawSave = localStorage.getItem('kyiv_save_v1');
      if (rawSave) {
        const parsed = JSON.parse(rawSave) as Partial<SavedProgressV1>;
        if (parsed && parsed.version === 1) {
          if (typeof parsed.money === 'number') money = parsed.money;
          if (typeof parsed.hungerPct === 'number') hungerPct = THREE.MathUtils.clamp(parsed.hungerPct, 20, 100);
          if (Array.isArray(parsed.ownedCars) && parsed.ownedCars.length > 0) {
            ownedCars = parsed.ownedCars;
          }
          if (typeof parsed.activeGarageCarId === 'string') {
            activeGarageCarId = parsed.activeGarageCarId;
          }
          if (typeof parsed.nastyaAffection === 'number') {
            nastyaAffection = THREE.MathUtils.clamp(parsed.nastyaAffection, 0, 100);
          }
          if (typeof parsed.skiGateScore === 'number') {
            skiGateScore = parsed.skiGateScore;
          }
          if (parsed.carModel) car.setCarModel(parsed.carModel);
          if (parsed.carPaintId) {
            const p = CAR_PAINTS.find((cp) => cp.id === parsed.carPaintId);
            if (p) car.setPaintColor(p.id, p.hex);
          }
          if (parsed.carTuning) {
            car.setTuning({
              neonColor: parsed.carTuning.neonColor ?? 'none',
              tintedWindows: Boolean(parsed.carTuning.tintedWindows),
              sportRims: Boolean(parsed.carTuning.sportRims),
              roofTree: Boolean(parsed.carTuning.roofTree),
              engineLevel: parsed.carTuning.engineLevel ?? 1,
              winterTires: Boolean(parsed.carTuning.winterTires),
              driftMode: Boolean(parsed.carTuning.driftMode),
            });
          }
          if (parsed.nikitaOutfit) nikitaOutfit = parsed.nikitaOutfit;
          if (parsed.nastyaOutfit) nastyaOutfit = parsed.nastyaOutfit;
          if (typeof parsed.wearingSunglasses === 'boolean') wearingSunglasses = parsed.wearingSunglasses;
          avatar.setOutfit(nikitaOutfit, wearingSunglasses);
          nastya.setOutfit(nastyaOutfit, wearingSunglasses);
          if (parsed.nastyaGift !== undefined) nastya.setGift(parsed.nastyaGift);
          if (Array.isArray(parsed.completedQuestIds)) {
            const doneSet = new Set(parsed.completedQuestIds);
            quests.forEach((q) => {
              if (doneSet.has(q.id)) q.completed = true;
            });
          }
          if (typeof parsed.fishCaughtCount === 'number') fishCaughtCount = parsed.fishCaughtCount;
          if (typeof parsed.snowballScore === 'number') snowballScore = parsed.snowballScore;
          if (typeof parsed.dartScore === 'number') dartScore = parsed.dartScore;
          if (typeof parsed.hockeyGoals === 'number') hockeyGoals = parsed.hockeyGoals;
          if (typeof parsed.penaltyGoals === 'number') penaltyGoals = parsed.penaltyGoals;
          if (typeof parsed.mazeChestOpened === 'boolean') mazeChestOpened = parsed.mazeChestOpened;
          if (parsed.apartmentState) {
            apartmentState = { ...apartmentState, ...parsed.apartmentState };
          }
          if (parsed.weatherMode) {
            weatherMode = parsed.weatherMode;
            snowfall.setWeather(weatherMode);
          }
          if (parsed.timeOfDay && parsed.timeOfDay !== timeOfDayRef.current) {
            timeChangeRef.current?.(parsed.timeOfDay);
          }
        }
      }
    } catch {
      // Ignore corrupt save
    }
    syncGarageCars();
    landmarks.grand.setApartmentState(apartmentState);
    landmarks.outskirts.setApartmentState(apartmentState);

    _smoothCamPos.set(playerPos.x, playerPos.y + 1.88, playerPos.z + 2.55);
    _smoothLookAt.set(playerPos.x, playerPos.y + 1.45, playerPos.z);
    camera.position.copy(_smoothCamPos);
    camera.lookAt(_smoothLookAt);

    const keys: Record<string, boolean> = {};
    let pointerDown = false;
    let activePointerId: number | null = null;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      keys[e.code] = true;
      if (e.code === 'KeyE') {
        const zInfo = getZoneInfo(playerPos.x, playerPos.y, playerPos.z);
        const distToNastya = Math.hypot(
          playerPos.x - nastya.position.x,
          playerPos.z - nastya.position.z,
        );
        const nearTrain = landmarks.getNearMetroTrain(playerPos);

        if (cinemaTimer > 0) {
          actionsRef.current?.stopCinemaShow();
        } else if (usingTelescope) {
          actionsRef.current?.toggleBalconyTelescope();
        } else if (isFlyingPlane) {
          actionsRef.current?.togglePlaneCamera();
        } else if (archZiplineTimer > 0 || candleDinnerTimer > 0) {
          return;
        } else if (isFlyingHeli) {
          actionsRef.current?.toggleFlyHeli();
        } else if (isDroneMode) {
          actionsRef.current?.toggleDroneMode();
        } else if (fishingTimer > 0 || slideTimer > 0 || ziplineTimer > 0 || skiJumpTimer > 0) {
          return;
        } else if (isRidingCarousel) {
          actionsRef.current?.toggleCarousel();
        } else if (isRidingSled) {
          actionsRef.current?.toggleSled();
        } else if (isRidingAirboat) {
          actionsRef.current?.toggleAirboat();
        } else if (isRidingShip) {
          actionsRef.current?.toggleShipCruise();
        } else if (isRidingSnowmobile) {
          actionsRef.current?.toggleSnowmobile();
        } else if (ridingBusIdx !== null) {
          actionsRef.current?.toggleBus();
        } else if (isRidingTram) {
          actionsRef.current?.toggleTram();
        } else if (isRidingPushchaTram) {
          isRidingPushchaTram = false;
          const tp = landmarks.newPlaces.getTramPose();
          const exitZ = Math.max(296, Math.min(424, tp.z));
          playerPos.set(tp.x + 3.2, 0.14, exitZ);
          showToast('Вы вышли из лесного трамвая №12.');
        } else if (protasivLiftRideT >= 0) {
          const targetTop = protasivLiftDir === 1;
          protasivLiftRideT = -1;
          playerPos.set(-289.5, targetTop ? 22.1 : 0.15, targetTop ? -528.0 : -464.0);
          showToast('Вы сошли с канатной дороги Протасов Яр.');
        } else if (sittingBenchSpot !== null) {
          actionsRef.current?.toggleSitBench();
        } else if (isRidingBike) {
          actionsRef.current?.toggleRideBike();
        } else if (activeSwingIndex !== null) {
          actionsRef.current?.toggleSwing();
        } else if (isSkatingLoop) {
          actionsRef.current?.toggleSkateLoop();
        } else if (isRidingWheel) {
          actionsRef.current?.toggleRideWheel();
        } else if (isDrivingCar) {
          const nearStop = !taxiActive && TAXI_STOPS.some((s) => Math.hypot(car.position.x - s.pos[0], car.position.z - s.pos[1]) < 8.5);
          if (nearStop) {
            actionsRef.current?.toggleTaxiJob();
          } else if (landmarks.grand.isNearIceTrackStart(car.position) && !iceRaceActive) {
            actionsRef.current?.toggleIceRace();
          } else if (landmarks.isNearRaceStart(playerPos) && !raceActive) {
            actionsRef.current?.startWaterfrontRace();
          } else {
            actionsRef.current?.toggleDriveCar();
          }
        } else if (isRidingFunicular) {
          actionsRef.current?.toggleRideFunicular();
        } else if (elevatorMoving || jkLiftMoving || outskirtsLiftMoving || nastyaLiftMoving || tvTowerLiftMoving || motherlandLiftMoving || metroRideTimer > 0) {
          return;
        } else if (landmarks.aviation.isNearTvLift(playerPos) && !fightActive) {
          const curTvFloor: 1 | 50 | 92 = playerPos.y >= 86.0 ? 92 : playerPos.y >= 44.0 ? 50 : 1;
          const nextTvFloor: 1 | 50 | 92 = curTvFloor === 1 ? 50 : curTvFloor === 50 ? 92 : 1;
          actionsRef.current?.selectTvTowerElevatorFloor(nextTvFloor);
        } else if (landmarks.aviation.getNearAirportGate(playerPos) !== null && !fightActive) {
          actionsRef.current?.boardPassengerPlane();
        } else if (landmarks.ziplineAndSki.isNearArchZipline(playerPos) && !fightActive) {
          actionsRef.current?.startArchZipline();
        } else if (landmarks.ziplineAndSki.getNearSkiBooth(playerPos) !== null && !fightActive) {
          actionsRef.current?.toggleSkiGear();
        } else if (landmarks.outskirts.getNearbyGarageCarBay(playerPos) !== null && !fightActive) {
          actionsRef.current?.selectGarageCar();
        } else if (landmarks.outskirts.isNearBalconyTelescope(playerPos) && !fightActive) {
          actionsRef.current?.toggleBalconyTelescope();
        } else if (landmarks.outskirts.isNearCandleDinner(playerPos) && !fightActive) {
          actionsRef.current?.startCandleDinner();
        } else if (landmarks.aerial.isNearHeli(playerPos) && !fightActive) {
          actionsRef.current?.toggleFlyHeli();
        } else if (
          deliveryActive &&
          Math.hypot(playerPos.x - deliveryDropoff[0], playerPos.z - deliveryDropoff[2]) < 4.8 &&
          Math.abs(playerPos.y - deliveryDropoff[1]) < 2.2
        ) {
          actionsRef.current?.completeDelivery();
        } else if (landmarks.isNearBankElevator(playerPos)) {
          const nextFloor: 1 | 2 | 6 =
            playerPos.y < 2.0 ? 6 : Math.abs(playerPos.y - 4.6) < 2.0 ? 6 : 1;
          actionsRef.current?.selectBankElevatorFloor(nextFloor);
        } else if (landmarks.grand.isNearJkLift(playerPos) && !fightActive) {
          const curFloor: 1 | 2 | 3 = playerPos.y > 21.5 ? 3 : playerPos.y > 14.5 ? 2 : 1;
          const nextFloor: 1 | 2 | 3 = curFloor === 2 ? 1 : 2;
          actionsRef.current?.selectJkElevatorFloor(nextFloor);
        } else if (landmarks.outskirts.isNearLift(playerPos) && !fightActive) {
          const curFloor: -1 | 1 | 15 | 30 =
            playerPos.y < -2.5 ? -1 : playerPos.y >= 85.0 ? 30 : playerPos.y >= 40.0 ? 15 : 1;
          const nextFloor: -1 | 1 | 15 | 30 = curFloor === 30 ? 1 : curFloor === 1 ? -1 : 30;
          actionsRef.current?.selectOutskirtsElevatorFloor(nextFloor);
        } else if (landmarks.rainbowJk.isNearNastyaLift(playerPos) && !fightActive) {
          const curFloor: 1 | 15 = playerPos.y >= 20.0 ? 15 : 1;
          actionsRef.current?.selectNastyaElevatorFloor(curFloor === 15 ? 1 : 15);
        } else if (nearTrain) {
          const curIdx = METRO_LOOP_ORDER.indexOf(nearTrain);
          const nextIdx = (curIdx + 1) % METRO_LOOP_ORDER.length;
          actionsRef.current?.rideMetroTrain(METRO_LOOP_ORDER[nextIdx]);
        } else if (landmarks.grand.isNearMailbox(playerPos) && !fightActive) {
          actionsRef.current?.useMailbox();
        } else if (landmarks.grand.isNearStadiumPenalty(playerPos) && !fightActive) {
          actionsRef.current?.shootPenalty();
        } else if (landmarks.grand.isNearMotherlandLift(playerPos) && !fightActive) {
          actionsRef.current?.toggleMotherlandLift();
        } else if (landmarks.grand.isNearLavraBinocular(playerPos) && !fightActive) {
          actionsRef.current?.useLavraBinocular();
        } else if (landmarks.isNearArchBinocular(playerPos) && !fightActive) {
          actionsRef.current?.useArchBinocular();
        } else if (landmarks.grand.isNearHydroparkGym(playerPos) && !fightActive) {
          actionsRef.current?.useHydroparkGym();
        } else if (landmarks.grand.isNearIceTrackStart(playerPos) && !fightActive) {
          actionsRef.current?.toggleIceRace();
        } else if (landmarks.ext.isNearHotelLift(playerPos) && !fightActive) {
          actionsRef.current?.toggleHotelLift();
        } else if (landmarks.ext.isNearMaidanStage(playerPos) && !fightActive) {
          actionsRef.current?.toggleConcert();
        } else if (landmarks.ext.isNearFountainToggle(playerPos) && !fightActive) {
          actionsRef.current?.toggleFountain();
        } else if (landmarks.ext.isNearCarousel(playerPos) && !fightActive) {
          actionsRef.current?.toggleCarousel();
        } else if (landmarks.ext.isNearPhotoBooth(playerPos) && !fightActive) {
          actionsRef.current?.takeBoothPhoto();
        } else if (landmarks.ext.isNearDartBooth(playerPos) && !fightActive) {
          actionsRef.current?.throwDart();
        } else if (landmarks.ext.isNearZipline(playerPos) && !fightActive) {
          actionsRef.current?.startZipline();
        } else if (landmarks.ext.isNearSkiJump(playerPos) && !fightActive) {
          actionsRef.current?.startSkiJump();
        } else if (landmarks.ext.isNearSled(playerPos) && !fightActive) {
          actionsRef.current?.toggleSled();
        } else if (landmarks.ext.isNearHuskyPaddock(playerPos) && !fightActive) {
          actionsRef.current?.petHuskies();
        } else if (landmarks.ext.isNearAirboat(playerPos) && !fightActive) {
          actionsRef.current?.toggleAirboat();
        } else if (landmarks.ext.isNearDeerFeeder(playerPos) && !fightActive) {
          actionsRef.current?.feedDeer();
        } else if (landmarks.ext.isNearHockeyPuck(playerPos) && !fightActive) {
          actionsRef.current?.shootPuck();
        } else if (landmarks.ext.isNearMazeChest(playerPos) && !mazeChestOpened && !fightActive) {
          actionsRef.current?.openMazeChest();
        } else if (landmarks.isNearMemorialBell(playerPos) && !fightActive) {
          actionsRef.current?.ringMemorialBell();
        } else if (landmarks.ext.isNearSophiaBell(playerPos) && !fightActive) {
          actionsRef.current?.ringSophiaBell();
        } else if (landmarks.isNearPlanetarium(playerPos) && !fightActive) {
          actionsRef.current?.triggerStarShow();
        } else if (landmarks.extras.isNearFireworks(playerPos) && !fightActive) {
          actionsRef.current?.launchFirework();
        } else if (landmarks.extras.getNearestSnowmanSpot(playerPos) !== null && !fightActive) {
          actionsRef.current?.buildSnowmanStep();
        } else if (landmarks.extras.isNearShipWheel(playerPos) && !fightActive) {
          actionsRef.current?.toggleShipCruise();
        } else if (landmarks.extras.isNearSnowmobile(playerPos) && !fightActive) {
          actionsRef.current?.toggleSnowmobile();
        } else if (landmarks.extras.getNearBusIndex(playerPos) !== null && !fightActive) {
          actionsRef.current?.toggleBus();
        } else if (landmarks.extras.isNearTram(playerPos) && !fightActive) {
          actionsRef.current?.toggleTram();
        } else if (landmarks.newPlaces.isNearMovingTram(playerPos.x, playerPos.z) && !fightActive) {
          isRidingPushchaTram = true;
          holdingHands = false;
          kyivAudio.playTramBell();
          showToast('Трамвай № 12 · Пуща-Водиця! Поездка сквозь зимний лес. E — выйти.', 4.0);
        } else if (landmarks.newPlaces.isNearTramStop(playerPos.x, playerPos.z) && !fightActive) {
          landmarks.newPlaces.callTramToward(playerPos.x, playerPos.z);
          kyivAudio.playTramBell();
          showToast('Трамвай № 12 уже едет к вашей остановке!', 3.2);
        } else if (landmarks.newPlaces.isNearProtasivLift(playerPos.x, playerPos.y, playerPos.z) !== null && !fightActive) {
          const side = landmarks.newPlaces.isNearProtasivLift(playerPos.x, playerPos.y, playerPos.z);
          protasivLiftDir = side === 'top' ? -1 : 1;
          protasivLiftRideT = side === 'top' ? 1 : 0;
          holdingHands = false;
          showToast(
            side === 'top'
              ? 'Спуск на канатке Протасов Яр! E — выйти.'
              : 'Подъём на канатке Протасов Яр! Наслаждайтесь видом на Киев. E — выйти.',
            4.2,
          );
        } else if (landmarks.isNearCinemaScreen(playerPos) && !fightActive) {
          actionsRef.current?.startCinemaShow();
        } else if (landmarks.isInsideIceRink(playerPos) && !fightActive) {
          actionsRef.current?.toggleSkateLoop();
        } else if (landmarks.isNearFishingSpot(playerPos) && !fightActive) {
          actionsRef.current?.startFishing();
        } else if (landmarks.isNearBikeRack(playerPos) && !fightActive) {
          actionsRef.current?.toggleRideBike();
        } else if (landmarks.isNearCampfire(playerPos) && !fightActive) {
          actionsRef.current?.warmAtCampfire();
        } else if (landmarks.isNearHotTub(playerPos) && !fightActive) {
          actionsRef.current?.useHotTub();
        } else if (landmarks.getNearestSwingIndex(playerPos) !== null && !fightActive) {
          actionsRef.current?.toggleSwing();
        } else if (landmarks.isNearWorkout(playerPos) && !fightActive) {
          actionsRef.current?.doIslandWorkout();
        } else if (landmarks.isNearSnowSlide(playerPos) && !fightActive) {
          actionsRef.current?.startSnowSlide();
        } else if (landmarks.isNearSnowballBooth(playerPos) && !fightActive) {
          actionsRef.current?.throwSnowball();
        } else if (landmarks.isNearRaceStart(playerPos) && !raceActive && !fightActive) {
          actionsRef.current?.startWaterfrontRace();
        } else if (
          zInfo.onBankRooftop &&
          nastya.isFollowing() &&
          distToNastya < 4.5 &&
          !fightActive
        ) {
          actionsRef.current?.kissNastya();
        } else if (landmarks.extras.getNearestBench(playerPos) !== null && !fightActive) {
          actionsRef.current?.toggleSitBench();
        } else {
          const distToWheel = Math.hypot(
            playerPos.x - landmarks.wheelBoardingPos.x,
            playerPos.z - landmarks.wheelBoardingPos.z,
          );
          const distToCar = Math.hypot(
            playerPos.x - car.position.x,
            playerPos.z - car.position.z,
          );
          const nearFunicular = funicular.getNearestCarAtStation(
            playerPos.x,
            playerPos.y,
            playerPos.z,
          );
          if (living.getNearbyGift(playerPos)) {
            actionsRef.current?.collectNearbyGift();
          } else if (living.isNearDog(playerPos) && !fightActive) {
            actionsRef.current?.togglePetDog();
          } else if (living.isNearFootballCourt(playerPos) && living.kickFootball(playerPos, yaw)) {
            kyivAudio.playKickSound();
          } else if (distToNastya < 4.5 && Math.abs(playerPos.y - nastya.position.y) < 2 && !fightActive) {
            actionsRef.current?.openNastyaDialog();
          } else if (distToWheel < 7.2 && playerPos.y < 2) {
            actionsRef.current?.toggleRideWheel();
          } else if (nearFunicular !== null) {
            actionsRef.current?.toggleRideFunicular();
          } else if (distToCar < 5.5 && Math.abs(playerPos.y - car.position.y) < 2.2) {
            actionsRef.current?.toggleDriveCar();
          }
        }
      } else if (e.code === 'KeyB') {
        actionsRef.current?.throwSnowball();
      } else if (e.code === 'KeyP') {
        actionsRef.current?.togglePhotoMode();
      } else if (e.code === 'KeyT') {
        actionsRef.current?.toggleHoldHands();
      } else if (e.code === 'KeyK') {
        actionsRef.current?.kissNastya();
      } else if (e.code === 'KeyG') {
        actionsRef.current?.toggleFollowNastya();
      } else if (e.code === 'KeyF') {
        if (fightActive) {
          actionsRef.current?.punchNastya();
        } else {
          const distToNastya = Math.hypot(
            playerPos.x - nastya.position.x,
            playerPos.z - nastya.position.z,
          );
          if (
            distToNastya < 4.5 &&
            Math.abs(playerPos.y - nastya.position.y) < 2 &&
            !isDrivingCar &&
            !isRidingFunicular &&
            !isRidingWheel &&
            !isRidingBike &&
            !isRidingSnowmobile
          ) {
            actionsRef.current?.startFightWithNastya();
          }
        }
      } else if (e.code === 'KeyR') {
        if (isDrivingCar) actionsRef.current?.cycleCarRadio();
        else if (isRidingBike) actionsRef.current?.ringBikeBell();
      } else if (e.code === 'KeyL' && isDrivingCar) {
        actionsRef.current?.cycleHeadlights();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      ambientAudio.unlock();
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointerDown = true;
      activePointerId = e.pointerId;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };
    const handlePointerMove = (e: PointerEvent) => {
      if (!pointerDown || e.pointerId !== activePointerId) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      const sens = settingsRef.current.cameraSensitivity;
      if (isDrivingCar || isFlyingPlane) {
        driveCamOrbit -= dx * 0.0045 * sens;
      } else {
        yaw -= dx * 0.0045 * sens;
      }
      pitch = THREE.MathUtils.clamp(pitch - dy * 0.0038 * sens, -0.75, 0.78);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerId === activePointerId) {
        pointerDown = false;
        activePointerId = null;
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      emitErrorHud();
    };

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('resize', handleResize);
    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    canvas.addEventListener('webglcontextlost', handleContextLost);

    actionsRef.current = {
      teleportTo: (id: LocationId) => {
        const target = LANDMARKS.find((l) => l.id === id);
        if (!target) return;
        isFlyingHeli = false;
        isFlyingPlane = false;
        usingTelescope = false;
        candleDinnerActive = false;
        candleDinnerTimer = 0;
        landmarks.outskirts.setCandleDinnerActive(false);
        archZiplineTimer = 0;
        landmarks.ziplineAndSki.setZiplineActive(false, 0, false);
        landmarks.aviation.setPlayerFlightState(false, planeFlightDir, 0, false);
        nastyaDialog = null;
        isDroneMode = false;
        hudVerticalInput = 0;
        kyivAudio.updateHelicopterRotor(false, 0);
        isRidingFunicular = false;
        isDrivingCar = false;
        radioStationIdx = 0;
        kyivAudio.stopCarRadio();
        kyivAudio.stopCinemaShow();
        isRidingWheel = false;
        isSkatingLoop = false;
        isRidingBike = false;
        activeSwingIndex = null;
        swingReturnPos = null;
        landmarks.setActiveSwingIndex(null, false);
        isRidingShip = false;
        shipReturnPos = null;
        isRidingSnowmobile = false;
        ridingBusIdx = null;
        busReturnPos = null;
        isRidingTram = false;
        tramReturnPos = null;
        isRidingPushchaTram = false;
        protasivLiftRideT = -1;
        sittingBenchSpot = null;
        benchReturnPos = null;
        isDancing = false;
        isRidingCarousel = false;
        carouselReturnPos = null;
        ziplineTimer = 0;
        skiJumpTimer = 0;
        landmarks.ext.setZiplineProgress(false, 0);
        isRidingSled = false;
        sledReturnPos = null;
        isRidingAirboat = false;
        holdingHands = false;
        slideTimer = 0;
        fishingTimer = 0;
        iceVx = 0;
        iceVz = 0;
        cinemaTimer = 0;
        cinemaReturnPos = null;
        fightActive = false;
        elevatorMoving = false;
        jkLiftMoving = false;
        outskirtsLiftMoving = false;
        tvTowerLiftMoving = false;
        tvTowerLiftY = 0;
        tvTowerLiftTargetY = 0;
        tvTowerFloor = 1;
        landmarks.aviation.setTvLiftHeight(0, false);
        motherlandLiftMoving = false;
        motherlandLiftY = 18.0;
        motherlandLiftTargetY = 18.0;
        landmarks.grand.setMotherlandLiftHeight(18.0, false);
        metroRideTimer = 0;
        metroRideFrom = null;
        metroRideTo = null;
        metroDestLabel = null;
        landmarks.setMetroRideVisuals(false, 0, null, null, _metroRidePos, _metroRideForward);
        landmarks.setMetroTrainOffset(null, 0);
        nastya.stopFight();
        playerPos.set(target.position[0], target.position[1], target.position[2]);
        yaw = target.yaw;
        pitch = -0.04;
        hotelBalconyFloor = 1;
        if (id === 'bank_rooftop') {
          elevatorCurrentFloor = 6;
          elevatorY = 27.6;
          elevatorTargetY = 27.6;
        } else if (id === 'ukrsibbank') {
          elevatorCurrentFloor = 1;
          elevatorY = 0;
          elevatorTargetY = 0;
        } else if (id === 'elite_jk_apt') {
          jkFloor = 2;
          jkLiftY = 18.0;
          jkLiftTargetY = 18.0;
          jkLiftMoving = false;
        } else if (id === 'elite_jk') {
          jkFloor = 1;
          jkLiftY = 0;
          jkLiftTargetY = 0;
          jkLiftMoving = false;
        } else if (id === 'outskirts_jk_apt') {
          outskirtsFloor = 30;
          outskirtsLiftY = 90.0;
          outskirtsLiftTargetY = 90.0;
          outskirtsLiftMoving = false;
          landmarks.outskirts.setLiftHeight(90.0, false);
        } else if (id === 'outskirts_parking') {
          outskirtsFloor = -1;
          outskirtsLiftY = -6.0;
          outskirtsLiftTargetY = -6.0;
          outskirtsLiftMoving = false;
          landmarks.outskirts.setLiftHeight(-6.0, false);
        } else if (id === 'outskirts_jk') {
          outskirtsFloor = 1;
          outskirtsLiftY = 0;
          outskirtsLiftTargetY = 0;
          outskirtsLiftMoving = false;
          landmarks.outskirts.setLiftHeight(0, false);
        } else if (id === 'nastya_apt') {
          nastyaFloor = 15;
          nastyaLiftY = 39.0;
          nastyaLiftTargetY = 39.0;
          nastyaLiftMoving = false;
          landmarks.rainbowJk.setNastyaLiftHeight(39.0, false);
          if (!nastya.isFollowing()) {
            nastya.setPositionImmediate(-123.5, 39.0, -834.0);
          }
          showToast('Квартира Насти (15 эт. фиолетового дома · ЖК «Веселка»)!', 3.6);
        } else if (id === 'rainbow_jk') {
          nastyaFloor = 1;
          nastyaLiftY = 0.08;
          nastyaLiftTargetY = 0.08;
          nastyaLiftMoving = false;
          landmarks.rainbowJk.setNastyaLiftHeight(0.08, false);
        }
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(
            target.position[0] + 1.15,
            target.position[1],
            target.position[2] + 0.4,
          );
        }
      },
      toggleRideFunicular: () => {
        if (isDrivingCar || isRidingWheel || metroRideTimer > 0) return;
        if (isRidingFunicular) {
          if (funicular.phase === 'at_lower') {
            isRidingFunicular = false;
            playerPos.set(-10.2, 0, -4);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) {
              nastya.setPositionImmediate(-9.4, 0, -3.2);
            }
          } else if (funicular.phase === 'at_upper') {
            isRidingFunicular = false;
            playerPos.set(-79.5, 26, -4);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) {
              nastya.setPositionImmediate(-80.2, 26, -3.2);
            }
          }
        } else {
          const nearbyCar = funicular.getNearestCarAtStation(
            playerPos.x,
            playerPos.y,
            playerPos.z,
          );
          if (nearbyCar !== null) {
            isRidingFunicular = true;
            ridingCarIndex = nearbyCar;
            yaw = Math.PI;
            pitch = -0.05;
            if (nastya.isFollowing()) completeQuest('q_companion');
            setTimeout(() => {
              if (funicular.triggerDeparture()) {
                kyivAudio.playFunicularBell();
              }
            }, 600);
          }
        }
      },
      triggerFunicularRun: () => {
        if (funicular.triggerDeparture()) {
          kyivAudio.playFunicularBell();
        }
      },
      toggleDriveCar: () => {
        if (isRidingFunicular || isRidingWheel || metroRideTimer > 0) return;
        if (isDrivingCar) {
          isDrivingCar = false;
          radioStationIdx = 0;
          kyivAudio.stopCarRadio();
          const lx = -Math.cos(car.heading) * 2.1;
          const lz = Math.sin(car.heading) * 2.1;
          const stepOut = resolvePlayerCollisions(
            car.position.x + lx,
            car.position.z + lz,
            car.position.y,
            landmarks.colliders,
            0.55,
            true,
          );
          const stepOutY = groundHeightAt(stepOut.x, stepOut.z, car.position.y);
          playerPos.set(stepOut.x, stepOutY, stepOut.z);
          yaw = car.heading;
          pitch = -0.03;
          driveCamOrbit = 0;
          if (nastya.isFollowing()) {
            const rx = Math.cos(car.heading) * 2.0;
            const rz = -Math.sin(car.heading) * 2.0;
            const nOut = resolvePlayerCollisions(
              car.position.x + rx,
              car.position.z + rz,
              car.position.y,
              landmarks.colliders,
              0.5,
              true,
            );
            const nOutY = groundHeightAt(nOut.x, nOut.z, car.position.y);
            nastya.setPositionImmediate(nOut.x, nOutY, nOut.z);
          }
        } else {
          isDrivingCar = true;
          holdingHands = false;
          fightActive = false;
          nastya.stopFight();
          driveCamOrbit = 0;
          pitch = -0.14;
          radioStationIdx = 1;
          kyivAudio.setCarRadioStation(1);
          if (nastya.isFollowing()) completeQuest('q_companion');
        }
      },
      cycleCarRadio: () => {
        if (!isDrivingCar) return;
        radioStationIdx = (radioStationIdx + 1) % RADIO_STATIONS.length;
        kyivAudio.setCarRadioStation(radioStationIdx);
      },
      cycleHeadlights: () => {
        if (!isDrivingCar) return;
        const mode = car.cycleHeadlights();
        kyivAudio.playHeadlightClick();
        showToast(
          mode === 0 ? 'Фары выключены' : mode === 1 ? 'Ближний свет включён' : 'Дальний свет включён!',
          2.0,
        );
      },
      refuelCar: () => {
        if (!landmarks.isNearGasStation(playerPos) && !landmarks.grand.isNearTuningGarage(playerPos)) return;
        const cost = 80;
        if (money < cost) {
          showToast(`Не хватает гривен (${money} ₴). Зайдите в УкрСиббанк!`);
          return;
        }
        money -= cost;
        car.refuelFull();
        kyivAudio.playPurchaseSound();
        showToast(`Бак заправлен до 100%! (-${cost} ₴)`);
      },
      paintCar: (paintId: string) => {
        if (!landmarks.isNearGasStation(playerPos) && !landmarks.grand.isNearTuningGarage(playerPos)) return;
        const paint = CAR_PAINTS.find((p) => p.id === paintId);
        if (!paint) return;
        const cost = 100;
        if (money < cost) {
          showToast(`Для покраски нужно ${cost} ₴!`);
          return;
        }
        money -= cost;
        car.setPaintColor(paint.id, paint.hex);
        syncGarageCars();
        saveProgress();
        kyivAudio.playPurchaseSound();
        showToast(`Машина перекрашена: ${paint.label} (-${cost} ₴)`);
      },
      setCarTuning: (next: CarTuningState) => {
        const atPodilCustom = landmarks.grand.isNearTuningGarage(playerPos);
        if (!landmarks.isNearGasStation(playerPos) && !atPodilCustom) return;
        const prev = car.getTuning();
        const isMechanical =
          next.engineLevel !== prev.engineLevel || next.winterTires !== prev.winterTires;
        const cost = isMechanical ? 160 : 60;
        if (money < cost) {
          showToast(`Тюнинг стоит ${cost} ₴!`);
          return;
        }
        money -= cost;
        car.setTuning(next);
        syncGarageCars();
        saveProgress();
        kyivAudio.playPurchaseSound();
        showToast(
          atPodilCustom
            ? `Тюнинг установлен в «Поділ Кастом»! (-${cost} ₴)`
            : `Тюнинг установлен на СТО «Поділ»! (-${cost} ₴)`,
        );
      },
      toggleRideWheel: () => {
        if (isDrivingCar || isRidingFunicular || metroRideTimer > 0) return;
        if (isRidingWheel) {
          isRidingWheel = false;
          playerPos.copy(landmarks.wheelBoardingPos);
          yaw = Math.PI;
          pitch = -0.05;
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(
              landmarks.wheelBoardingPos.x + 1.1,
              0,
              landmarks.wheelBoardingPos.z,
            );
          }
        } else {
          const distToWheel = Math.hypot(
            playerPos.x - landmarks.wheelBoardingPos.x,
            playerPos.z - landmarks.wheelBoardingPos.z,
          );
          if (distToWheel < 7.5 && playerPos.y < 2) {
            isRidingWheel = true;
            ridingGondolaIndex = landmarks.getLowestGondolaIndex();
            yaw = Math.PI * 0.85;
            pitch = -0.08;
            if (nastya.isFollowing()) completeQuest('q_companion');
          }
        }
      },
      rideMetroTrain: (dest?: MetroStationId) => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          elevatorMoving ||
          jkLiftMoving ||
          outskirtsLiftMoving ||
          metroRideTimer > 0
        ) {
          return;
        }
        const station = landmarks.getNearMetroTrain(playerPos);
        if (!station) return;
        const curIdx = METRO_LOOP_ORDER.indexOf(station);
        const defaultNext = METRO_LOOP_ORDER[(curIdx + 1) % METRO_LOOP_ORDER.length];
        const resolvedDest: MetroStationId = dest && dest !== station ? dest : defaultNext;
        const toIdx = METRO_LOOP_ORDER.indexOf(resolvedDest);
        const loopCount = METRO_LOOP_ORDER.length;
        const forwardSteps = (toIdx - curIdx + loopCount) % loopCount;
        const hops = Math.min(forwardSteps, loopCount - forwardSteps);

        metroRideFrom = station;
        metroRideTo = resolvedDest;
        metroDestLabel = METRO_STATION_LABELS[resolvedDest];

        metroDuration = Math.min(18.0, 6.0 + hops * 2.5);
        metroRideTimer = metroDuration;

        landmarks.setMetroRideVisuals(true, 0, station, resolvedDest, _metroRidePos, _metroRideForward);
        playerPos.copy(_metroRidePos);
        yaw = Math.atan2(-_metroRideForward.x, -_metroRideForward.z);
        pitch = -0.02;
        if (nastya.isFollowing()) {
          _metroSide.set(_metroRideForward.z, 0, -_metroRideForward.x).normalize();
          nastya.setPositionImmediate(
            _metroRidePos.x - _metroRideForward.x * 1.15 - _metroSide.x * 0.72,
            _metroRidePos.y,
            _metroRidePos.z - _metroRideForward.z * 1.15 - _metroSide.z * 0.72,
          );
        }
        kyivAudio.playMetroRideSound();
        kyivAudio.speakMetroAnnouncement(metroDestLabel);
        showToast(`Поезд следует по единой эстакаде метро! Станция: «${metroDestLabel}»`, 3.6);
      },
      selectBankElevatorFloor: (floor: 1 | 2 | 6) => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          metroRideTimer > 0 ||
          elevatorMoving ||
          fightActive
        ) {
          return;
        }
        if (!landmarks.isNearBankElevator(playerPos)) return;
        const targetY = floor === 1 ? 0 : floor === 2 ? 4.6 : 27.6;
        if (Math.abs(playerPos.y - targetY) < 1.2) {
          showToast(`Вы уже на ${floor} этаже!`);
          return;
        }
        elevatorCurrentFloor = floor;
        elevatorY = playerPos.y > 16 ? 27.6 : playerPos.y > 3.2 ? 4.6 : 0;
        elevatorTargetY = targetY;
        elevatorMoving = true;
        playerPos.set(8.1, elevatorY, 111.5);
        yaw = 0;
        pitch = -0.04;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(8.7, elevatorY, 111.75);
        }
        kyivAudio.playElevatorChime(false);
        showToast(
          floor === 6
            ? 'Панорамный лифт: подъём на 6 этаж (Смотровая)...'
            : `Панорамный лифт: едем на ${floor} этаж...`,
          3.2,
        );
      },
      interactWithNastya: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || metroRideTimer > 0) return;
        fightActive = false;
        nastya.stopFight();
        const dx = nastya.position.x - playerPos.x;
        const dz = nastya.position.z - playerPos.z;
        yaw = Math.atan2(-dx, -dz);
        pitch = -0.02;
        _heartOrigin.set(
          (playerPos.x + nastya.position.x) * 0.5,
          playerPos.y + 0.3,
          (playerPos.z + nastya.position.z) * 0.5,
        );
        hearts.spawnBurst(_heartOrigin);
        romanceTimer = 14.0;
        kyivAudio.playRomanticSong();
      },
      toggleFollowNastya: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        if (nastya.isFollowing()) {
          nastya.setFollowing(false);
          holdingHands = false;
          showToast('Настя осталась гулять здесь.');
        } else {
          const dist = Math.hypot(
            playerPos.x - nastya.position.x,
            playerPos.z - nastya.position.z,
          );
          if (dist < 6.5 && Math.abs(playerPos.y - nastya.position.y) < 2.2) {
            nastya.setFollowing(true);
            kyivAudio.playPurchaseSound();
            showToast('Настя идёт с вами! Можно взять её за руку (T) или пойти на крышу.');
          }
        }
      },
      kissNastya: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        const zInfo = getZoneInfo(playerPos.x, playerPos.y, playerPos.z);
        if (!zInfo.onBankRooftop || !nastya.isFollowing()) return;
        const dist = Math.hypot(
          playerPos.x - nastya.position.x,
          playerPos.z - nastya.position.z,
        );
        if (dist > 5.5) return;

        // Place Nastya right in front of Nikita facing each other affectionately
        const fx = -Math.sin(yaw);
        const fz = -Math.cos(yaw);
        const targetNx = THREE.MathUtils.clamp(playerPos.x + fx * 0.72, 6.8, 20.2);
        const targetNz = THREE.MathUtils.clamp(playerPos.z + fz * 0.72, 97.2, 113.5);
        nastya.setPositionImmediate(targetNx, playerPos.y, targetNz);
        const dx = targetNx - playerPos.x;
        const dz = targetNz - playerPos.z;
        yaw = Math.atan2(-dx, -dz);
        pitch = -0.02;

        avatar.triggerKiss();
        nastya.triggerKiss();
        kissTimer = 4.5;
        romanceTimer = 12.0;
        _heartOrigin.set(
          (playerPos.x + targetNx) * 0.5,
          playerPos.y + 0.5,
          (playerPos.z + targetNz) * 0.5,
        );
        hearts.spawnBurst(_heartOrigin);
        kyivAudio.playRomanticSong();
        completeQuest('q_kiss_roof');
        showToast('Поцелуй на смотровой крыше УкрСиббанка с видом на зимний Подол!', 4.8);
      },
      dismissRomance: () => {
        romanceTimer = 0;
        kissTimer = 0;
        kyivAudio.stopRomanticSong();
      },
      startFightWithNastya: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel) return;
        holdingHands = false;
        romanceTimer = 0;
        kissTimer = 0;
        kyivAudio.stopRomanticSong();
        fightActive = true;
        nikitaHp = 100;
        fightOutcome = 'ongoing';
        fightResetTimer = 0;
        nastya.startFight();
        const dx = nastya.position.x - playerPos.x;
        const dz = nastya.position.z - playerPos.z;
        yaw = Math.atan2(-dx, -dz);
      },
      punchNastya: () => {
        if (!fightActive || fightOutcome !== 'ongoing' || punchCooldown > 0) return;
        punchCooldown = 0.34;
        avatar.triggerPunch();
        const dx = nastya.position.x - playerPos.x;
        const dz = nastya.position.z - playerPos.z;
        const dist = Math.hypot(dx, dz);
        yaw = Math.atan2(-dx, -dz);

        if (dist < 3.1 && Math.abs(playerPos.y - nastya.position.y) < 1.5) {
          const dmg = 14 + Math.floor(Math.random() * 6);
          const ko = nastya.takeHit(playerPos, dmg, landmarks.colliders);
          kyivAudio.playPunchSound(true);
          _impactOrigin.set(
            (playerPos.x + nastya.position.x) * 0.5,
            playerPos.y + 0.15,
            (playerPos.z + nastya.position.z) * 0.5,
          );
          impacts.spawnBurst(_impactOrigin);
          if (ko) {
            fightOutcome = 'nikita_won';
            fightResetTimer = 4.2;
          }
        } else {
          kyivAudio.playPunchSound(false);
        }
      },
      stopFightWithNastya: () => {
        fightActive = false;
        nikitaHp = 100;
        fightOutcome = 'ongoing';
        fightResetTimer = 0;
        nastya.stopFight();
      },
      buyShopItem: (itemId: string) => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        const shop = landmarks.getNearbyShop(playerPos);
        if (!shop) return;
        const item = shop.items.find((it) => it.id === itemId);
        if (!item) return;

        if (item.price > 0 && money < item.price) {
          showToast(`Не хватает гривен (${money} ₴). Поднимитесь в офис УкрСиббанка!`);
          return;
        }

        money -= item.price;
        if (item.hpRestore > 0) {
          nikitaHp = Math.min(100, nikitaHp + item.hpRestore);
          hungerPct = Math.min(100, hungerPct + item.hpRestore);
        }
        if (item.kind === 'drink' || item.kind === 'food') {
          avatar.triggerConsume(item.kind);
          kyivAudio.playConsumeSound(item.kind);
          consumeAnimTimer = 2.6;
          consumingKind = item.kind;
          consumingLabel = item.name;
        } else {
          kyivAudio.playPurchaseSound();
        }

        if (item.id === 'bank_shift') {
          completeQuest('q_bank_shift');
          showToast(`Рабочая смена закрыта: +${Math.abs(item.price)} ₴! Баланс: ${money} ₴`);
        } else if (item.id === 'car_sedan' || item.id === 'car_sport' || item.id === 'car_suv') {
          const modelId =
            item.id === 'car_sport' ? 'sport' : item.id === 'car_suv' ? 'suv' : 'sedan';
          car.setCarModel(modelId);
          car.spawnAt(0.4, -76, Math.PI, 0);
          const existingIdx = ownedCars.findIndex((c) => c.model === modelId);
          if (existingIdx >= 0) {
            activeGarageCarId = ownedCars[existingIdx].id;
            const p = CAR_PAINTS.find((cp) => cp.id === ownedCars[existingIdx].paintId);
            if (p) car.setPaintColor(p.id, p.hex);
            car.setTuning(ownedCars[existingIdx].tuning);
          } else {
            const newId = `car_${modelId}_${Date.now()}`;
            const entry: OwnedCarEntry = {
              id: newId,
              label: item.name,
              model: modelId,
              paintId: car.getPaintId(),
              tuning: car.getTuning(),
            };
            if (ownedCars.length < 4) {
              ownedCars.push(entry);
            } else {
              ownedCars[ownedCars.length - 1] = entry;
            }
            activeGarageCarId = newId;
          }
          syncGarageCars();
          saveProgress();
          showToast(`${item.name} подан к автосалону и сохранён в гараж B1 «Київські Пагорби»!`, 4.2);
        } else if (item.id === 'museum_tour') {
          visitedMuseum = true;
          if (visitedRink) completeQuest('q_museum');
          showToast('Экскурсия в Музее Киева пройдена! Загляните на Зимнюю ковзанку рядом.');
        } else if (item.id === 'cinema_ticket') {
          actionsRef.current?.startCinemaShow();
        } else if (item.id === 'skate_rental') {
          visitedRink = true;
          if (visitedMuseum) completeQuest('q_museum');
          playerPos.set(-11.2, 0, 266);
          yaw = Math.PI * 0.5;
          isSkatingLoop = true;
          skateAngle = 0;
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(-11.8, 0, 267);
          }
          showToast('Коньки надеты! Вы катаетесь на Зимней ковзанке!');
        } else if (item.kind === 'gift' && item.giftId) {
          nastya.setGift(item.giftId);
          boughtNastyaGift = true;
          nastyaAffection = Math.min(100, nastyaAffection + 8);
          hearts.spawnBurst(_heartOrigin.set(playerPos.x, playerPos.y + 0.5, playerPos.z));
          if (climbedStAndrew) completeQuest('q_st_andrew');
          if (nastyaOutfit !== 'cream') completeQuest('q_date_style_gift');
          showToast(`Подарок Насте вручён: ${item.name}! (+8% симпатии)`, 4.0);
        } else if (item.kind === 'outfit') {
          if (item.outfitTarget === 'nikita' && item.outfitId) {
            nikitaOutfit = item.outfitId as NikitaOutfitId;
            avatar.setOutfit(nikitaOutfit, wearingSunglasses);
            showToast(`Никита переоделся: ${item.name}!`, 3.6);
          } else if (item.outfitTarget === 'nastya' && item.outfitId) {
            nastyaOutfit = item.outfitId as NastyaOutfitId;
            nastya.setOutfit(nastyaOutfit, wearingSunglasses);
            nastyaAffection = Math.min(100, nastyaAffection + 7);
            if (nastya.getGift() !== null) completeQuest('q_date_style_gift');
            hearts.spawnBurst(_heartOrigin.set(nastya.position.x, nastya.position.y + 0.5, nastya.position.z));
            showToast(`Настя примерила новинку: ${item.name}! (+7% симпатии)`, 3.8);
          } else {
            wearingSunglasses = !wearingSunglasses;
            avatar.setOutfit(nikitaOutfit, wearingSunglasses);
            nastya.setOutfit(nastyaOutfit, wearingSunglasses);
            showToast(wearingSunglasses ? 'Стильные зимние очки надеты!' : 'Зимние очки сняты.', 3.2);
          }
        } else if (item.kind === 'postcard') {
          hearts.spawnBurst(_heartOrigin.set(playerPos.x, playerPos.y + 0.6, playerPos.z));
          showToast('Открытка Насте с Главпочтамта на Майдане отправлена!', 4.0);
        } else if (item.kind === 'salary') {
          showToast(`УкрСиббанк: начислено +${Math.abs(item.price)} ₴! Баланс: ${money} ₴`);
        } else if (item.kind === 'ticket') {
          showToast(`Куплен ${item.name} — спускайтесь к поезду на платформу!`);
        } else if (item.kind === 'drink') {
          showToast(`Пьём: ${item.name} (+${item.hpRestore}% сытость)`);
        } else {
          showToast(`Едим: ${item.name} (+${item.hpRestore}% сытость)`);
        }
      },
      toggleSkateLoop: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || metroRideTimer > 0 || fightActive) {
          return;
        }
        if (isSkatingLoop) {
          isSkatingLoop = false;
          iceVx = 0;
          iceVz = 0;
          showToast('Вы сошли со свободного круга на льду.');
        } else if (landmarks.isInsideIceRink(playerPos)) {
          isSkatingLoop = true;
          skateAngle =
            playerPos.z < 0
              ? Math.atan2(playerPos.z + 330, playerPos.x + 174)
              : Math.atan2(playerPos.z - 266, playerPos.x + 14.5);
          visitedRink = true;
          if (visitedMuseum) completeQuest('q_museum');
          showToast('Фигурное катание по кругу на Зимней ковзанке!');
        }
      },
      startCinemaShow: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || metroRideTimer > 0 || fightActive) {
          return;
        }
        cinemaReturnPos = [playerPos.x, playerPos.y, playerPos.z];
        cinemaReturnYaw = yaw;
        cinemaTimer = 8.0;
        isSkatingLoop = false;
        playerPos.set(-38.6, 0, 266);
        yaw = Math.PI * 0.5; // Face West toward screen at x = -42
        pitch = 0.06;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(-38.6, 0, 264.8);
        }
        landmarks.setCinemaFrame(0);
        kyivAudio.playCinemaShow();
        watchedCinema = true;
        if (visitedTrukhaniv) completeQuest('q_trukhaniv_cinema');
        showToast('Сеанс начался: «Зимняя сказка на Подоле» в «Жовтне»!', 3.6);
      },
      stopCinemaShow: () => {
        if (cinemaTimer <= 0) return;
        cinemaTimer = 0;
        kyivAudio.stopCinemaShow();
        if (cinemaReturnPos) {
          playerPos.set(cinemaReturnPos[0], cinemaReturnPos[1], cinemaReturnPos[2]);
          yaw = cinemaReturnYaw;
          cinemaReturnPos = null;
        }
        pitch = -0.03;
        showToast('Сеанс завершён! Теперь прогуляйтесь через Пешеходный мост на Труханов остров.');
      },
      startFishing: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          metroRideTimer > 0 ||
          elevatorMoving ||
          cinemaTimer > 0 ||
          fightActive ||
          isRidingBike ||
          fishingTimer > 0
        ) {
          return;
        }
        if (!landmarks.isNearFishingSpot(playerPos)) return;
        fishingTimer = 4.2;
        yaw = Math.PI * 0.5;
        kyivAudio.playFishingCast();
        showToast('Закинули удочку у проруби! Ждём клёва...', 3.8);
      },
      toggleRideBike: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          metroRideTimer > 0 ||
          elevatorMoving ||
          cinemaTimer > 0 ||
          fightActive
        ) {
          return;
        }
        if (isRidingBike) {
          isRidingBike = false;
          showToast('Вы слезли с велосипеда.');
          return;
        }
        if (landmarks.isNearBikeRack(playerPos) || playerPos.x >= 147.8) {
          isRidingBike = true;
          fishingTimer = 0;
          isSkatingLoop = false;
          rodeIslandBike = true;
          kyivAudio.playBikeBell();
          if (fishCaughtCount > 0) completeQuest('q_trukhaniv_fish_bike');
          showToast('Велосипед напрокат! W/S — ехать, R — звонок, E — слезть.', 4.0);
        }
      },
      ringBikeBell: () => {
        if (!isRidingBike) return;
        kyivAudio.playBikeBell();
      },
      warmAtCampfire: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          fightActive ||
          !landmarks.isNearCampfire(playerPos)
        ) {
          return;
        }
        hungerPct = Math.min(100, hungerPct + 15);
        nikitaHp = Math.min(100, nikitaHp + 15);
        kyivAudio.playCampfireWarmth();
        showToast('Погрелись у костра на Трухановом острове! (+15% энергии)', 3.2);
      },
      doIslandWorkout: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          fightActive ||
          !landmarks.isNearWorkout(playerPos)
        ) {
          return;
        }
        nikitaHp = Math.min(100, nikitaHp + 20);
        hungerPct = Math.max(15, hungerPct - 3);
        kyivAudio.playPurchaseSound();
        showToast('Отличная разминка на турнике и брусьях! (+20 HP)', 3.0);
      },
      toggleHoldHands: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || isRidingBike) return;
        if (holdingHands) {
          holdingHands = false;
          showToast('Вы отпустили руку Насти.');
          return;
        }
        const dist = Math.hypot(
          playerPos.x - nastya.position.x,
          playerPos.z - nastya.position.z,
        );
        if (nastya.isFollowing() || (dist < 6.5 && Math.abs(playerPos.y - nastya.position.y) < 2.2)) {
          nastya.setFollowing(true);
          holdingHands = true;
          kyivAudio.playPurchaseSound();
          showToast('Вы идёте за руки с Настей! Отправьтесь на Ярмарку или Скляний міст.', 3.8);
        }
      },
      startSnowSlide: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          fightActive ||
          isRidingBike ||
          slideTimer > 0 ||
          !landmarks.isNearSnowSlide(playerPos)
        ) {
          return;
        }
        holdingHands = false;
        slideTimer = 2.4;
        playerPos.set(-15.8, 4.6, -22.5);
        yaw = 0;
        pitch = -0.18;
        kyivAudio.playSnowSlideWhoosh();
        visitedFair = true;
        if (visitedShip) completeQuest('q_south_fair_port');
        showToast('Ура! Скатываемся с тюбинг-горки на Ярмарке!');
      },
      throwSnowball: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          isRidingBike ||
          isRidingSnowmobile ||
          fightActive ||
          snowballCooldown > 0
        ) {
          return;
        }
        const zInfo = getZoneInfo(playerPos.x, playerPos.y, playerPos.z);
        if (zInfo.inInterior) {
          showToast('В помещении снежки лепить нельзя — выйдите на улицу!', 2.2);
          return;
        }
        snowballCooldown = 0.48;
        const atTir = landmarks.isNearSnowballBooth(playerPos);
        if (atTir) {
          const dx = -9.3 - playerPos.x;
          const dz = -35 - playerPos.z;
          yaw = Math.atan2(-dx, -dz);
        }
        const hit = landmarks.throwSnowball(playerPos, yaw);
        kyivAudio.playSnowballThrow(hit);
        if (atTir) {
          if (hit) {
            snowballScore += 1;
            const prize = 60;
            money += prize;
            showToast(`Точное попадание в снежном тире! (+${prize} ₴ · Очки: ${snowballScore})`, 2.6);
          } else {
            showToast('Мимо! Попробуйте прицелиться прямо в мишени на стойке.', 2.0);
          }
          return;
        }
        // Check playful throw near Nastya!
        const dirX = -Math.sin(yaw);
        const dirZ = -Math.cos(yaw);
        const ndx = nastya.position.x - playerPos.x;
        const ndz = nastya.position.z - playerPos.z;
        const nDist = Math.hypot(ndx, ndz);
        if (
          nDist > 0.6 &&
          nDist < 9.5 &&
          Math.abs(playerPos.y - nastya.position.y) < 2.2 &&
          (ndx * dirX + ndz * dirZ) / nDist > 0.72
        ) {
          hearts.spawnBurst(_heartOrigin.set(nastya.position.x, nastya.position.y + 0.6, nastya.position.z));
          showToast('Снежок прямо в Настю! Настя смеётся: «Ах так, берегись!»', 3.0);
        } else {
          showToast('Брошен пушистый зимний снежок!', 1.6);
        }
      },
      startWaterfrontRace: () => {
        if (fightActive || !landmarks.isNearRaceStart(playerPos)) return;
        if (!isDrivingCar) {
          isDrivingCar = true;
          holdingHands = false;
          car.spawnAt(27.5, -66, Math.PI);
          driveCamOrbit = 0;
          pitch = -0.14;
          radioStationIdx = 1;
          kyivAudio.setCarRadioStation(1);
        }
        raceActive = true;
        raceCheckpoint = 0;
        raceElapsedSec = 0;
        landmarks.setActiveRaceCheckpoint(0);
        kyivAudio.playRaceBeep(false);
        showToast('Гонка по Набережной началась! Гоните через золотые ворота на север!', 4.2);
      },
      toggleSwing: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          metroRideTimer > 0 ||
          elevatorMoving ||
          fightActive
        ) {
          return;
        }
        if (activeSwingIndex !== null) {
          activeSwingIndex = null;
          landmarks.setActiveSwingIndex(null, false);
          if (swingReturnPos) {
            playerPos.set(swingReturnPos[0], swingReturnPos[1], swingReturnPos[2]);
            swingReturnPos = null;
          } else {
            playerPos.y = groundHeightAt(playerPos.x, playerPos.z, playerPos.y);
          }
          showToast('Вы слезли с качелей.');
          return;
        }
        const idx = landmarks.getNearestSwingIndex(playerPos);
        if (idx === null) return;
        swingReturnPos = [playerPos.x, 0, playerPos.z];
        activeSwingIndex = idx;
        isRidingBike = false;
        isSkatingLoop = false;
        holdingHands = false;
        landmarks.setActiveSwingIndex(idx, false);
        yaw = landmarks.getSwingRiderSpot(idx, _riderPos);
        pitch = -0.05;
        kyivAudio.playPurchaseSound();
        showToast('Качаемся на качелях! W/S — раскачаться сильнее, E — слезть.', 4.0);
      },
      useHotTub: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          fightActive ||
          !landmarks.isNearHotTub(playerPos)
        ) {
          return;
        }
        hungerPct = Math.min(100, hungerPct + 30);
        nikitaHp = Math.min(100, nikitaHp + 35);
        kyivAudio.playCampfireWarmth();
        showToast('Согрелись в карпатском чане на Трухановом острове! (+35 HP, +30% энергии)', 3.8);
      },
      toggleShipCruise: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || metroRideTimer > 0) return;
        if (isRidingShip) {
          isRidingShip = false;
          if (shipReturnPos) {
            playerPos.set(shipReturnPos[0], shipReturnPos[1], shipReturnPos[2]);
            shipReturnPos = null;
          } else {
            playerPos.set(52.0, 0, -18.0);
          }
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, playerPos.y, playerPos.z + 0.5);
          }
          showToast('Вы сошли с прогулочного теплохода «Каштан».');
          return;
        }
        if (!landmarks.extras.isNearShipWheel(playerPos)) return;
        shipReturnPos = [52.0, 0, -18.0];
        isRidingShip = true;
        holdingHands = false;
        sailedCruise = true;
        landmarks.extras.startShipCruise();
        kyivAudio.playShipHorn();
        if (rodeSnowmobileFlag) completeQuest('q_ship_snowmobile');
        showToast('Отплываем! Речной круиз по Днепру на теплоходе «Каштан» (16 сек)!', 4.2);
      },
      toggleSnowmobile: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || metroRideTimer > 0) return;
        if (isRidingSnowmobile) {
          isRidingSnowmobile = false;
          const sm = landmarks.extras.getSnowmobileState();
          playerPos.set(sm.x - 1.4, sm.y, sm.z);
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(sm.x - 1.4, sm.y, sm.z + 0.9);
          }
          showToast('Вы слезли со снегохода.');
          return;
        }
        if (!landmarks.extras.isNearSnowmobile(playerPos)) return;
        isRidingSnowmobile = true;
        holdingHands = false;
        rodeSnowmobileFlag = true;
        kyivAudio.playPurchaseSound();
        if (sailedCruise) completeQuest('q_ship_snowmobile');
        showToast('За рулём снегохода! Гоните по льду Днепра (W/A/S/D), E — слезть.', 4.0);
      },
      toggleBus: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || metroRideTimer > 0) return;
        if (ridingBusIdx !== null) {
          const bIdx = ridingBusIdx;
          ridingBusIdx = null;
          landmarks.extras.getBusSeatPos(bIdx, _playerSitVec, _nastyaSitVec);
          playerPos.set(_playerSitVec.x - 2.2, 0, _playerSitVec.z);
          const resolved = resolvePlayerCollisions(playerPos.x, playerPos.z, 0, landmarks.colliders);
          playerPos.set(resolved.x, 0, resolved.z);
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, 0, playerPos.z + 0.5);
          }
          busReturnPos = null;
          showToast('Вы вышли из городского автобуса № 62.');
          return;
        }
        const bIdx = landmarks.extras.getNearBusIndex(playerPos);
        if (bIdx === null) return;
        busReturnPos = [playerPos.x, 0, playerPos.z];
        ridingBusIdx = bIdx;
        holdingHands = false;
        kyivAudio.playPurchaseSound();
        showToast('Вы сели в автобус № 62! Едем вдоль Набережной с остановками. E — выйти.', 4.0);
      },
      toggleTram: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || metroRideTimer > 0) return;
        if (isRidingTram) {
          isRidingTram = false;
          landmarks.extras.getTramSeatPos(_playerSitVec, _nastyaSitVec);
          const resolved = resolvePlayerCollisions(_playerSitVec.x - 2.2, _playerSitVec.z, 0, landmarks.colliders);
          playerPos.set(resolved.x, 0, resolved.z);
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, 0, playerPos.z + 0.5);
          }
          tramReturnPos = null;
          showToast('Вы вышли из новогоднего трамвая № 14.');
          return;
        }
        if (!landmarks.extras.isNearTram(playerPos)) return;
        tramReturnPos = [playerPos.x, 0, playerPos.z];
        isRidingTram = true;
        holdingHands = false;
        kyivAudio.playTramBell();
        showToast('Новогодний трамвай № 14! Поездка по Сагайдачного. E — выйти.', 4.0);
      },
      launchFirework: () => {
        if (isDrivingCar || fightActive) return;
        if (!landmarks.extras.launchFireworkAtNearest(playerPos)) return;
        kyivAudio.playFireworkSound();
        launchedFireworkFlag = true;
        if (builtSnowmanFlag || completedDeliveryFlag) completeQuest('q_winter_life');
        showToast('Ба-бах! Праздничный салют в зимнем небе Киева!', 3.2);
      },
      triggerSkyShow: () => {
        ambientAudio.unlock();
        landmarks.newPlaces.triggerFireworks();
        kyivAudio.playFireworkSound();
        ambientAudio.playFireworkPop();
        launchedFireworkFlag = true;
        if (builtSnowmanFlag || completedDeliveryFlag) completeQuest('q_winter_life');
        showToast('Праздничный салют и лазерное шоу над Майданом и Днепром!', 4.2);
      },
      toggleSitBench: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || metroRideTimer > 0) return;
        if (sittingBenchSpot !== null) {
          sittingBenchSpot = null;
          if (benchReturnPos) {
            playerPos.set(benchReturnPos[0], benchReturnPos[1], benchReturnPos[2]);
            benchReturnPos = null;
          }
          showToast('Вы встали со скамейки.');
          return;
        }
        const bench = landmarks.extras.getNearestBench(playerPos);
        if (!bench) return;
        benchReturnPos = [playerPos.x, playerPos.y, playerPos.z];
        sittingBenchSpot = bench;
        holdingHands = false;
        yaw = bench.yaw + Math.PI;
        kyivAudio.playPurchaseSound();
        showToast(nastya.isFollowing() ? 'Отдыхаете на скамейке вместе с Настей!' : 'Вы присели на скамейку. E — встать.', 3.2);
      },
      buildSnowmanStep: () => {
        if (isDrivingCar || fightActive) return;
        const idx = landmarks.extras.getNearestSnowmanSpot(playerPos);
        if (idx === null) return;
        const st = landmarks.extras.advanceSnowman(idx);
        kyivAudio.playSnowmanPat();
        if (st === 4) {
          money += 120;
          builtSnowmanFlag = true;
          kyivAudio.playPurchaseSound();
          if (launchedFireworkFlag || completedDeliveryFlag) completeQuest('q_winter_life');
          showToast('Снеговик готов с ведром, морковкой и шарфом! (+120 ₴)', 4.0);
        } else {
          showToast(`Лепим снеговика: этап ${st}/4! Нажмите E ещё раз.`, 2.4);
        }
      },
      ringMemorialBell: () => {
        if (isDrivingCar || fightActive || !landmarks.isNearMemorialBell(playerPos)) return;
        landmarks.ringMemorialBell();
        kyivAudio.playMemorialBell();
        rangBell = true;
        if (visitedMaidan) completeQuest('q_maidan_heroes');
        showToast('Прозвучал Дзвін Пам’яті на Алеї Героїв Небесної Сотні.', 4.0);
      },
      ringSophiaBell: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearSophiaBell(playerPos)) return;
        landmarks.ext.ringSophiaBell();
        kyivAudio.playMemorialBell();
        showToast('Зазвучав урочистий дзвін Софіївської дзвіниці!', 4.0);
      },
      triggerStarShow: () => {
        if (isDrivingCar || fightActive || !landmarks.isNearPlanetarium(playerPos)) return;
        landmarks.triggerStarShow();
        starShowUiTimer = 12.0;
        kyivAudio.playStarShowChime();
        hungerPct = Math.min(100, hungerPct + 12);
        nikitaHp = Math.min(100, nikitaHp + 12);
        triggeredStarShow = true;
        if (visitedConservatory) completeQuest('q_city_gems');
        showToast('Зоряне шоу в Київському Планетарії! (+12% енергії)', 4.2);
      },
      acceptDelivery: () => {
        if (deliveryActive) return;
        const picked = DELIVERY_TARGETS[deliveryCursor % DELIVERY_TARGETS.length];
        deliveryCursor++;
        deliveryActive = true;
        deliveryLabel = picked.label;
        deliveryDropoff = picked.pos;
        deliveryReward = picked.reward;
        deliveryTimer = 75.0;
        kyivAudio.playPurchaseSound();
        showToast(`Заказ принят! Доставьте в «${picked.label}» за 75 сек (+${picked.reward} ₴).`, 4.2);
      },
      completeDelivery: () => {
        if (!deliveryActive) return;
        const dist = Math.hypot(playerPos.x - deliveryDropoff[0], playerPos.z - deliveryDropoff[2]);
        if (dist > 5.0) return;
        deliveryActive = false;
        deliveryTimer = 0;
        money += deliveryReward;
        completedDeliveryFlag = true;
        kyivAudio.playDeliveryComplete();
        if (launchedFireworkFlag || builtSnowmanFlag) completeQuest('q_winter_life');
        showToast(`Заказ доставлен в «${deliveryLabel}»! (+${deliveryReward} ₴)`, 4.2);
        deliveryLabel = null;
      },
      toggleHotelLift: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearHotelLift(playerPos)) return;
        const curFloor = playerPos.y > 10.6 ? 3 : playerPos.y > 6.4 ? 2 : 1;
        const nextFloor: 1 | 2 | 3 = curFloor === 1 ? 2 : curFloor === 2 ? 3 : 1;
        hotelBalconyFloor = nextFloor;
        const targetY = nextFloor === 1 ? 4.2 : nextFloor === 2 ? 8.4 : 12.6;
        playerPos.set(-8.0, targetY, -234.6);
        yaw = nextFloor === 3 ? Math.PI : 0;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(-7.0, targetY, -234.6);
        }
        kyivAudio.playElevatorChime(true);
        if (nextFloor === 3) completeQuest('q_taxi_pro');
        showToast(
          nextFloor === 1
            ? 'Холл 1-го этажа отеля «Україна».'
            : nextFloor === 2
              ? '2 этаж отеля «Україна»: ресторан и VIP-номер!'
              : '3 этаж отеля «Україна»: Sky Lounge и панорамный балкон!',
          3.6,
        );
      },
      toggleConcert: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearMaidanStage(playerPos)) return;
        concertPlaying = !concertPlaying;
        landmarks.ext.setConcertActive(concertPlaying);
        if (concertPlaying) {
          kyivAudio.startConcertMusic();
          completeQuest('q_maidan_fun');
          showToast('Живой концерт на сцене Майдана! Вставайте танцевать с Настей!', 4.0);
        } else {
          isDancing = false;
          kyivAudio.stopConcertMusic();
          showToast('Концерт на сцене приостановлен.');
        }
      },
      toggleDance: () => {
        if (isDrivingCar || fightActive || isRidingBike) return;
        isDancing = !isDancing;
        if (isDancing) {
          holdingHands = false;
          showToast(nastya.isFollowing() ? 'Танцуем вместе с Настей под музыку Майдана!' : 'Зажигательный танец!', 3.2);
        } else {
          showToast('Танец завершён.');
        }
      },
      toggleFountain: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearFountainToggle(playerPos)) return;
        const mode = landmarks.ext.cycleFountainMode();
        kyivAudio.playFountainSwitch();
        showToast(`Подсветка фонтанов Майдана: «${mode}»!`, 2.8);
      },
      toggleCarousel: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        if (isRidingCarousel) {
          isRidingCarousel = false;
          if (carouselReturnPos) {
            playerPos.set(carouselReturnPos[0], carouselReturnPos[1], carouselReturnPos[2]);
            carouselReturnPos = null;
          } else {
            playerPos.set(-26.0, 0, -228.0);
          }
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, 0, playerPos.z + 0.5);
          }
          showToast('Вы сошли с праздничной карусели.');
          return;
        }
        if (!landmarks.ext.isNearCarousel(playerPos)) return;
        carouselReturnPos = [playerPos.x, playerPos.y, playerPos.z];
        isRidingCarousel = true;
        holdingHands = false;
        isDancing = false;
        kyivAudio.playPurchaseSound();
        completeQuest('q_maidan_fun');
        showToast('Праздничная карусель на Майдані! E — сойти.', 3.6);
      },
      takeBoothPhoto: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearPhotoBooth(playerPos)) return;
        landmarks.ext.triggerPhotoFlash();
        kyivAudio.playCameraShutter();
        hearts.spawnBurst(_heartOrigin.set(playerPos.x, playerPos.y + 0.5, playerPos.z));
        showToast('Вспышка! Полоска ретро-фото из фотобудки на Майдане готова!', 3.6);
      },
      throwDart: () => {
        if (isDrivingCar || fightActive || dartCooldown > 0 || !landmarks.ext.isNearDartBooth(playerPos)) return;
        dartCooldown = 0.45;
        const hit = landmarks.ext.throwDart();
        kyivAudio.playDartPop();
        if (hit) {
          dartScore += 1;
          money += 70;
          showToast(`Бах! Лопнул шарик в тире Майдана! (+70 ₴ · Счёт: ${dartScore})`, 2.6);
        } else {
          showToast('Шарики перезаряжаются — подождите секунду!', 1.8);
        }
      },
      startZipline: () => {
        if (isDrivingCar || fightActive || ziplineTimer > 0 || !landmarks.ext.isNearZipline(playerPos)) return;
        holdingHands = false;
        isDancing = false;
        ziplineTimer = 3.2;
        yaw = 0;
        kyivAudio.playSkiWhoosh();
        showToast('Полетели на зиплайне через Труханів острів!', 3.4);
      },
      startSkiJump: () => {
        if (isDrivingCar || fightActive || skiJumpTimer > 0 || !landmarks.ext.isNearSkiJump(playerPos)) return;
        holdingHands = false;
        isDancing = false;
        skiJumpTimer = 2.6;
        yaw = Math.PI * 0.5;
        kyivAudio.playSkiWhoosh();
        showToast('Прыжок со снежного трамплина!', 3.0);
      },
      petHuskies: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearHuskyPaddock(playerPos)) return;
        landmarks.ext.triggerHuskyPet();
        kyivAudio.playHuskyBark();
        hungerPct = Math.min(100, hungerPct + 10);
        nikitaHp = Math.min(100, nikitaHp + 10);
        completeQuest('q_trukhaniv_wild');
        showToast('Хаски радостно виляют хвостами! (+10% энергии)', 3.2);
      },
      toggleSled: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        if (isRidingSled) {
          isRidingSled = false;
          if (sledReturnPos) {
            playerPos.set(sledReturnPos[0], sledReturnPos[1], sledReturnPos[2]);
            sledReturnPos = null;
          } else {
            playerPos.set(170, 0, 34);
          }
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, 0, playerPos.z + 0.5);
          }
          showToast('Вы сошли с собачьей упряжки.');
          return;
        }
        if (!landmarks.ext.isNearSled(playerPos)) return;
        sledReturnPos = [playerPos.x, playerPos.y, playerPos.z];
        isRidingSled = true;
        holdingHands = false;
        kyivAudio.playHuskyBark();
        completeQuest('q_trukhaniv_wild');
        showToast('Мчимся в упряжке с хаски по Труханову парку! E — сойти.', 3.8);
      },
      toggleAirboat: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        if (isRidingAirboat) {
          isRidingAirboat = false;
          airboatSpeed = 0;
          const ap = landmarks.ext.getAirboatPosition();
          playerPos.set(THREE.MathUtils.clamp(ap.x - 1.8, 39, 145), -2.14, ap.z);
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, -2.14, playerPos.z + 0.6);
          }
          showToast('Вы вышли из аэроглиссера на лёд Днепра.');
          return;
        }
        if (!landmarks.ext.isNearAirboat(playerPos)) return;
        isRidingAirboat = true;
        holdingHands = false;
        airboatSpeed = 0;
        kyivAudio.playShipHorn();
        showToast('За штурвалом аэроглиссера! Гоните по льду Днепра (W/A/S/D), E — выйти.', 4.0);
      },
      feedDeer: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearDeerFeeder(playerPos)) return;
        landmarks.ext.triggerDeerFeed();
        kyivAudio.playPurchaseSound();
        hungerPct = Math.min(100, hungerPct + 15);
        nikitaHp = Math.min(100, nikitaHp + 15);
        showToast('Покормили лесных оленей и белок на Трухановом! (+15% энергии)', 3.6);
      },
      shootPuck: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearHockeyPuck(playerPos)) return;
        landmarks.ext.shootHockeyPuck(playerPos, yaw);
        kyivAudio.playHockeySlapshot();
      },
      openMazeChest: () => {
        if (isDrivingCar || fightActive || mazeChestOpened || !landmarks.ext.isNearMazeChest(playerPos)) return;
        mazeChestOpened = true;
        landmarks.ext.openMazeChest();
        money += 200;
        kyivAudio.playChestOpen();
        completeQuest('q_trukhaniv_wild');
        showToast('Найден золотой сундук в Снежном лабиринте! (+200 ₴)', 4.2);
      },
      toggleTaxiJob: () => {
        if (!isDrivingCar || taxiActive) return;
        const here = TAXI_STOPS.find((s) => Math.hypot(car.position.x - s.pos[0], car.position.z - s.pos[1]) < 8.5);
        if (!here) return;
        taxiCursor = (taxiCursor + 1) % TAXI_STOPS.length;
        let dest = TAXI_STOPS[taxiCursor];
        if (dest.label === here.label) {
          taxiCursor = (taxiCursor + 1) % TAXI_STOPS.length;
          dest = TAXI_STOPS[taxiCursor];
        }
        taxiActive = true;
        taxiDestLabel = dest.label;
        taxiDestPos = dest.pos;
        taxiTimer = 65.0;
        taxiReward = 220;
        kyivAudio.playPurchaseSound();
        showToast(`Пассажир в авто! Довезите до «${dest.label}» за 65 сек (+${taxiReward} ₴).`, 4.2);
      },
      cycleWeather: () => {
        const idx = WEATHER_ORDER.indexOf(weatherMode);
        weatherMode = WEATHER_ORDER[(idx + 1) % WEATHER_ORDER.length];
        snowfall.setWeather(weatherMode);
        kyivAudio.playHeadlightClick();
        const label =
          weatherMode === 'calm'
            ? 'Погода: Тихий морозный ясный вечер'
            : weatherMode === 'snowfall'
              ? 'Погода: Мягкий киевский снегопад'
              : weatherMode === 'blizzard'
                ? 'Погода: Снежная метель (скользко на авто!)'
                : 'Погода: Северное сияние над Днепром!';
        showToast(label, 3.2);
      },
      selectJkElevatorFloor: (floor: 1 | 2 | 3) => {
        if (isDrivingCar || fightActive || jkLiftMoving || !landmarks.grand.isNearJkLift(playerPos)) return;
        const targetY = floor === 1 ? 0 : floor === 2 ? 18.0 : 24.0;
        if (Math.abs(playerPos.y - targetY) < 1.5) {
          showToast(
            floor === 1
              ? 'Вы уже на 1 этаже (Лобби)!'
              : floor === 2
                ? 'Вы уже на предпоследнем этаже в своей квартире!'
                : 'Вы уже в Пентхаусе!',
          );
          return;
        }
        jkLiftY = playerPos.y > 21.5 ? 24.0 : playerPos.y > 14.5 ? 18.0 : 0;
        jkFloor = floor;
        jkLiftTargetY = targetY;
        jkLiftMoving = true;
        playerPos.set(-15, jkLiftY, 376);
        yaw = -Math.PI * 0.5;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(-15, jkLiftY, 376.8);
        }
        kyivAudio.playElevatorChime(false);
        showToast(
          floor === 3
            ? 'Панорамный лифт ЖК «Поділ Sky»: подъём в Пентхаус (24 м)...'
            : floor === 2
              ? 'Панорамный лифт ЖК «Поділ Sky»: едем на предпоследний этаж (Квартира · 18 м)...'
              : 'Спуск в мраморный лобби ЖК «Поділ Sky Residence»...',
          3.2,
        );
      },
      toggleJkLift: () => {
        const curFloor: 1 | 2 | 3 = playerPos.y > 21.5 ? 3 : playerPos.y > 14.5 ? 2 : 1;
        actionsRef.current?.selectJkElevatorFloor(curFloor === 2 ? 1 : 2);
      },
      selectNastyaElevatorFloor: (floor: 1 | 15) => {
        if (isDrivingCar || fightActive || nastyaLiftMoving || !landmarks.rainbowJk.isNearNastyaLift(playerPos)) return;
        const targetY = floor === 15 ? 39.0 : 0.08;
        if (Math.abs(playerPos.y - targetY) < 2.2) {
          showToast(floor === 15 ? 'Вы уже на 15 этаже в квартире Насти!' : 'Вы уже в лобби фиолетового дома!');
          return;
        }
        nastyaLiftY = playerPos.y >= 20.0 ? 39.0 : 0.08;
        nastyaFloor = floor;
        nastyaLiftTargetY = targetY;
        nastyaLiftMoving = true;
        playerPos.set(-132.4, nastyaLiftY, -836.0);
        yaw = -Math.PI * 0.5;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(-132.4, nastyaLiftY, -835.2);
        }
        kyivAudio.playElevatorChime(false);
        showToast(floor === 15 ? 'Лифт едет к Насте на 15 этаж...' : 'Спуск в лобби фиолетового дома...');
      },
      selectOutskirtsElevatorFloor: (floor: -1 | 1 | 15 | 30) => {
        if (isDrivingCar || fightActive || outskirtsLiftMoving || !landmarks.outskirts.isNearLift(playerPos)) return;
        const targetY = floor === -1 ? -6.0 : floor === 1 ? 0 : floor === 15 ? 45.0 : 90.0;
        if (Math.abs(playerPos.y - targetY) < 2.2) {
          showToast(
            floor === -1
              ? 'Вы уже на подземном паркинге B1!'
              : floor === 1
                ? 'Вы уже на 1 этаже (Гранд-лобби)!'
                : floor === 15
                  ? 'Вы уже на 15 этаже (Sky Lounge)!'
                  : 'Вы уже в своей квартире на 30 этаже!',
          );
          return;
        }
        outskirtsLiftY =
          playerPos.y < -2.5 ? -6.0 : playerPos.y >= 85.0 ? 90.0 : playerPos.y >= 40.0 ? 45.0 : 0;
        outskirtsFloor = floor;
        outskirtsLiftTargetY = targetY;
        outskirtsLiftMoving = true;
        playerPos.set(-146.6, outskirtsLiftY, 502.0);
        yaw = -Math.PI * 0.5;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(-146.6, outskirtsLiftY, 502.8);
        }
        kyivAudio.playElevatorChime(false);
        showToast(
          floor === -1
            ? 'Лифт ЖК «Київські Пагорби»: спуск в подземный паркинг B1 (-6 м)...'
            : floor === 30
              ? 'Скоростной панорамный лифт ЖК «Київські Пагорби»: подъём на 30 этаж (90 м)...'
              : floor === 15
                ? 'Лифт ЖК «Київські Пагорби»: едем на 15 этаж · Sky Lounge (45 м)...'
                : 'Спуск в гранд-лобби Башни 1 ЖК «Київські Пагорби»...',
          3.4,
        );
      },
      toggleOutskirtsLift: () => {
        const curFloor: -1 | 1 | 15 | 30 =
          playerPos.y < -2.5 ? -1 : playerPos.y >= 85.0 ? 30 : playerPos.y >= 40.0 ? 15 : 1;
        actionsRef.current?.selectOutskirtsElevatorFloor(curFloor === 30 ? 1 : curFloor === 1 ? -1 : 30);
      },
      selectTvTowerElevatorFloor: (floor: 1 | 50 | 92) => {
        if (isDrivingCar || fightActive || tvTowerLiftMoving || !landmarks.aviation.isNearTvLift(playerPos)) return;
        const targetY = floor === 1 ? 0 : floor === 50 ? 50.0 : 92.0;
        if (Math.abs(playerPos.y - targetY) < 2.2) {
          showToast(
            floor === 1
              ? 'Вы уже в вестибюле 1 этажа Телевежі!'
              : `Вы уже на смотровой площадке ${floor} м!`,
          );
          return;
        }
        tvTowerLiftY = playerPos.y >= 86.0 ? 92.0 : playerPos.y >= 44.0 ? 50.0 : 0;
        tvTowerFloor = floor;
        tvTowerLiftTargetY = targetY;
        tvTowerLiftMoving = true;
        playerPos.set(-175.0, tvTowerLiftY, 355.0);
        yaw = -Math.PI * 0.5;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(-175.0, tvTowerLiftY, 355.8);
        }
        kyivAudio.playElevatorChime(false);
        showToast(
          floor === 1
            ? 'Стеклянный лифт Телевежі: спуск в вестибюль (1 эт.)...'
            : `Стеклянный лифт Київської Телевежі: подъём на ярус ${floor} м...`,
          3.4,
        );
      },
      toggleTvTowerLift: () => {
        const curFloor: 1 | 50 | 92 = playerPos.y >= 86.0 ? 92 : playerPos.y >= 44.0 ? 50 : 1;
        actionsRef.current?.selectTvTowerElevatorFloor(curFloor === 1 ? 50 : curFloor === 50 ? 92 : 1);
      },
      selectGarageCar: (carId?: string) => {
        if (isDrivingCar || fightActive || playerPos.y > -2.0) return;
        const nearBay = landmarks.outskirts.getNearbyGarageCarBay(playerPos);
        const targetId = carId ?? nearBay?.id;
        if (!targetId) return;
        const entry = ownedCars.find((c) => c.id === targetId);
        if (!entry) return;
        activeGarageCarId = entry.id;
        car.setCarModel(entry.model);
        const paint = CAR_PAINTS.find((cp) => cp.id === entry.paintId);
        if (paint) car.setPaintColor(paint.id, paint.hex);
        car.setTuning(entry.tuning);
        syncGarageCars();
        car.spawnAt(-154.0, 502.0, Math.PI * 0.5, -6.0);
        saveProgress();
        kyivAudio.playPurchaseSound();
        showToast(
          `Авто «${entry.label}» подано в проезд гаража B1! Подойдите к двери и нажмите E, чтобы выехать по рампе.`,
          4.0,
        );
      },
      toggleBalconyTelescope: () => {
        if (isDrivingCar || fightActive || archZiplineTimer > 0 || isFlyingPlane) return;
        if (usingTelescope) {
          usingTelescope = false;
          kyivAudio.playTelescopeClick();
          showToast('Вы отошли от телескопа.', 2.0);
          return;
        }
        if (!landmarks.outskirts.isNearBalconyTelescope(playerPos)) return;
        usingTelescope = true;
        kyivAudio.playTelescopeClick();
        showToast(`Телескоп 30 эт.: ${TELESCOPE_TARGETS[telescopeTargetIdx].label} (E — выйти)`, 3.6);
      },
      cycleTelescopeTarget: () => {
        if (!usingTelescope) return;
        telescopeTargetIdx = (telescopeTargetIdx + 1) % TELESCOPE_TARGETS.length;
        kyivAudio.playTelescopeClick();
        showToast(`Телескоп → ${TELESCOPE_TARGETS[telescopeTargetIdx].label}`, 3.0);
      },
      startCandleDinner: () => {
        if (isDrivingCar || fightActive || candleDinnerTimer > 0) return;
        if (!landmarks.outskirts.isNearCandleDinner(playerPos)) return;
        holdingHands = false;
        isDancing = false;
        nastya.setFollowing(true);
        playerPos.set(-135.8, 90.0, 495.55);
        yaw = Math.PI;
        pitch = -0.06;
        nastya.setPositionImmediate(-135.8, 90.0, 493.55);
        candleDinnerActive = true;
        candleDinnerTimer = 7.0;
        landmarks.outskirts.setCandleDinnerActive(true);
        hungerPct = 100;
        nikitaHp = 100;
        nastyaAffection = Math.min(100, nastyaAffection + 12);
        romanceTimer = 10.0;
        _heartOrigin.set(-135.8, 91.0, 494.55);
        hearts.spawnBurst(_heartOrigin);
        kyivAudio.playRomanticSong();
        completeQuest('q_date_dinner');
        showToast('Романтический ужин при свечах на 30 этаже ЖК «Київські Пагорби»! (+12% симпатии)', 4.8);
      },
      openNastyaDialog: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        const dist = Math.hypot(playerPos.x - nastya.position.x, playerPos.z - nastya.position.z);
        if (dist > 5.5 || Math.abs(playerPos.y - nastya.position.y) > 2.2) return;
        const dx = nastya.position.x - playerPos.x;
        const dz = nastya.position.z - playerPos.z;
        yaw = Math.atan2(-dx, -dz);
        nastyaDialog = buildNastyaDialog('main');
      },
      chooseNastyaDialogOption: (optionId: string) => {
        if (!nastyaDialog) return;
        if (optionId === 'close') {
          nastyaDialog = null;
          return;
        }
        if (optionId === 'compliment') {
          nastyaAffection = Math.min(100, nastyaAffection + 5);
          _heartOrigin.set(nastya.position.x, nastya.position.y + 1.3, nastya.position.z);
          hearts.spawnBurst(_heartOrigin);
          kyivAudio.playPurchaseSound();
          nastyaDialog = buildNastyaDialog('compliment');
          return;
        }
        if (optionId === 'date_plan') {
          nastyaDialog = buildNastyaDialog('date_plan');
          return;
        }
        if (optionId === 'follow') {
          nastyaDialog = null;
          actionsRef.current?.toggleFollowNastya();
          return;
        }
        if (optionId === 'kiss') {
          nastyaDialog = null;
          nastyaAffection = Math.min(100, nastyaAffection + 8);
          const zInfo = getZoneInfo(playerPos.x, playerPos.y, playerPos.z);
          if (zInfo.onBankRooftop && nastya.isFollowing()) {
            actionsRef.current?.kissNastya();
          } else {
            avatar.triggerKiss();
            nastya.triggerKiss();
            kissTimer = 4.0;
            romanceTimer = 10.0;
            _heartOrigin.set(
              (playerPos.x + nastya.position.x) * 0.5,
              playerPos.y + 0.6,
              (playerPos.z + nastya.position.z) * 0.5,
            );
            hearts.spawnBurst(_heartOrigin);
            kyivAudio.playRomanticSong();
            showToast('Тёплый поцелуй с Настей! (+8% симпатии)', 3.6);
          }
          return;
        }
        if (optionId === 'date_dinner') {
          nastyaDialog = null;
          nastya.setFollowing(true);
          actionsRef.current?.teleportTo('outskirts_jk_apt');
          playerPos.set(-135.8, 90.0, 495.9);
          nastya.setPositionImmediate(-135.8, 90.0, 493.6);
          showToast('Вы с Настей на 30 этаже — нажмите «Ужин при свечах (E)» у стола или «Телескоп» на балконе!', 4.5);
          return;
        }
        if (optionId === 'date_skate') {
          nastyaDialog = null;
          nastya.setFollowing(true);
          actionsRef.current?.teleportTo('ice_rink');
          playerPos.set(-11.8, 0.04, 266);
          nastya.setPositionImmediate(-12.5, 0.04, 266.8);
          isSkatingLoop = true;
          skateAngle = 0;
          holdingHands = true;
          showToast('Свидание на Зимней ковзанке: катаетесь по кругу за руки с Настей!', 4.2);
          return;
        }
        if (optionId === 'date_zipline') {
          nastyaDialog = null;
          nastya.setFollowing(true);
          actionsRef.current?.teleportTo('arch_zipline');
          showToast('Смотровая площадка Арки Свободи: нажмите E чтобы полететь над Днепром на Труханов!', 4.2);
          return;
        }
        if (optionId === 'date_airport') {
          nastyaDialog = null;
          nastya.setFollowing(true);
          actionsRef.current?.teleportTo('airport_zhuliany');
          showToast('Вы у выхода на посадку в Жулянах (IEV) — нажмите E чтобы сесть на рейс в Бориспіль!', 4.2);
          return;
        }
      },
      closeNastyaDialog: () => {
        nastyaDialog = null;
      },
      startArchZipline: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || archZiplineTimer > 0) return;
        if (!landmarks.ziplineAndSki.isNearArchZipline(playerPos)) return;
        holdingHands = false;
        isDancing = false;
        isSkatingLoop = false;
        archZiplineTimer = 7.5;
        landmarks.ziplineAndSki.setZiplineActive(true, 0, nastya.isFollowing());
        kyivAudio.playZiplineWhoosh();
        showToast('Полёт над Днепром на тролее от Арки Свободи до Труханового острова!', 4.2);
      },
      toggleSkiGear: (mode?: SkiGearMode) => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        const order: SkiGearMode[] = ['none', 'snowboard', 'ski'];
        const nextMode = mode ?? order[(order.indexOf(skiGearMode) + 1) % order.length];
        skiGearMode = nextMode;
        kyivAudio.playPurchaseSound();
        showToast(
          skiGearMode === 'snowboard'
            ? 'Экипировка: Сноуборд надет! Спускайтесь через ворота слалома на склоне!'
            : skiGearMode === 'ski'
              ? 'Экипировка: Горные лыжи надеты! Гоните вниз по склону!'
              : 'Лыжи / сноуборд сняты.',
          3.6,
        );
      },
      boardPassengerPlane: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || isFlyingPlane) return;
        const gate = landmarks.aviation.getNearAirportGate(playerPos);
        if (!gate) return;
        isDroneMode = false;
        isFlyingHeli = false;
        holdingHands = false;
        isDancing = false;
        skiGearMode = 'none';
        planeFlightDir = gate === 'iev' ? 'iev_to_kbp' : 'kbp_to_iev';
        planeFlightProgress = 0;
        planeCabinView = true;
        driveCamOrbit = 0;
        pitch = -0.06;
        isFlyingPlane = true;
        landmarks.aviation.setPlayerFlightState(true, planeFlightDir, 0, true);
        kyivAudio.playAirplaneChime();
        showToast(
          planeFlightDir === 'iev_to_kbp'
            ? 'Вы на борту рейса Жуляны (IEV) → Бориспіль (KBP)! Пристегните ремни — взлёт! (E — смена вида)'
            : 'Вы на борту рейса Бориспіль (KBP) → Жуляны (IEV)! Наслаждайтесь видом на зимний Киев!',
          4.8,
        );
      },
      togglePlaneCamera: () => {
        if (!isFlyingPlane) return;
        planeCabinView = !planeCabinView;
        landmarks.aviation.setPlayerFlightState(true, planeFlightDir, planeFlightProgress, planeCabinView);
        kyivAudio.playTelescopeClick();
        showToast(planeCabinView ? 'Камера: У иллюминатора в салоне' : 'Камера: Снаружи за лайнером', 2.4);
      },
      shootPenalty: () => {
        if (isDrivingCar || fightActive || !landmarks.grand.isNearStadiumPenalty(playerPos)) return;
        const res = landmarks.grand.shootPenaltyKick();
        kyivAudio.playHockeySlapshot();
        if (res.scored) {
          penaltyGoals += 1;
          money += 120;
          completeQuest('q_south_sport');
          showToast(`ГОООЛ на НСК «Олімпійський»! (+120 ₴ · Голов: ${penaltyGoals})`, 3.4);
        } else {
          showToast('Вратарь потянул удар! Попробуйте пробить в другой угол.', 2.6);
        }
      },
      useLavraBinocular: () => {
        if (isDrivingCar || fightActive || !landmarks.grand.isNearLavraBinocular(playerPos)) return;
        kyivAudio.playMemorialBell();
        completeQuest('q_lavra_shevchenko');
        showToast(
          playerPos.y >= 42.0
            ? 'Панорамный бинокль на щите «Батьківщини-Мати» (48.8 м): весь зимний Киев, Дніпро и Подол как на ладони!'
            : 'Бинокль Парка Славы: панорама Лаврской дзвіниці, Батьківщини-Мати и левого берега Дніпра!',
          4.5,
        );
      },
      useArchBinocular: () => {
        if (isDrivingCar || fightActive || !landmarks.isNearArchBinocular(playerPos)) return;
        kyivAudio.playMemorialBell();
        showToast(
          'Панорамный бинокль у Арки Свободи: зимний Подол, Скляний міст, колесо обозрения и заснеженный Дніпро!',
          4.5,
        );
      },
      toggleMotherlandLift: () => {
        if (isDrivingCar || fightActive || motherlandLiftMoving || !landmarks.grand.isNearMotherlandLift(playerPos)) {
          return;
        }
        const goingUp = playerPos.y < 32.0;
        motherlandLiftY = goingUp ? 18.0 : 48.8;
        motherlandLiftTargetY = goingUp ? 48.8 : 18.0;
        motherlandLiftMoving = true;
        playerPos.set(80.0, motherlandLiftY, -336.8);
        yaw = Math.PI;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(80.5, motherlandLiftY, -337.2);
        }
        kyivAudio.playElevatorChime(false);
        showToast(
          goingUp
            ? 'Внутренний подъём внутри «Батьківщини-Мати» к щиту (48.8 м)...'
            : 'Спускаемся по внутренней шахте в зал «Батьківщини-Мати»...',
          3.6,
        );
      },
      toggleIceRace: () => {
        if (fightActive) return;
        if (iceRaceActive) {
          iceRaceActive = false;
          iceLapSec = 0;
          landmarks.grand.setIceRaceCheckpoint(null);
          showToast('Заезд по Льодовому треку остановлен.', 2.4);
          return;
        }
        if (!isDrivingCar) {
          isDrivingCar = true;
          holdingHands = false;
          car.spawnAt(74, 112, Math.PI);
          car.position.y = -2.14;
          driveCamOrbit = 0;
          pitch = -0.14;
          radioStationIdx = 1;
          kyivAudio.setCarRadioStation(1);
        }
        iceRaceActive = true;
        iceRaceCheckpoint = 0;
        iceLapSec = 0;
        landmarks.grand.setIceRaceCheckpoint(0);
        kyivAudio.playRaceBeep(false);
        showToast('Льодовий гоночний трек на Дніпрі! Проезжайте золотые ворота на льду!', 4.2);
      },
      useHydroparkGym: () => {
        if (isDrivingCar || fightActive || !landmarks.grand.isNearHydroparkGym(playerPos)) return;
        nikitaHp = Math.min(100, nikitaHp + 25);
        hungerPct = Math.min(100, hungerPct + 10);
        kyivAudio.playPurchaseSound();
        completeQuest('q_ice_hydropark');
        showToast('Качалка «Гідропарк»: подход со штангой и покрышкой выполнен! (+25 HP)', 3.6);
      },
      useMailbox: () => {
        if (isDrivingCar || fightActive || !landmarks.grand.isNearMailbox(playerPos)) return;
        const unmailed = Math.max(0, stampedIds.size - mailedStampCount);
        if (unmailed > 0) {
          const bonus = unmailed * 75;
          money += bonus;
          mailedStampCount = stampedIds.size;
          try {
            localStorage.setItem('kyiv_stamps_mailed_v1', String(mailedStampCount));
          } catch {
            // ignore
          }
          kyivAudio.playDeliveryComplete();
          hearts.spawnBurst(_heartOrigin.set(playerPos.x, playerPos.y + 0.6, playerPos.z));
          showToast(
            `Открытки с ${unmailed} штампами районов отправлены с Главпочтамта! (+${bonus} ₴)`,
            4.2,
          );
        } else {
          showToast(
            `В паспорте ${stampedIds.size}/${STAMP_ZONES.length} штампов районов. Посетите новые районы и вернитесь к ящику!`,
            3.8,
          );
        }
      },
      togglePhotoMode: () => {
        photoMode = !photoMode;
        showToast(photoMode ? 'Фоторежим (P) — выберите фильтр и нажмите «Снимок»!' : 'Фоторежим выключен.', 2.4);
      },
      setPhotoFilter: (filter: PhotoFilterId) => {
        photoFilter = filter;
      },
      setPhotoFov: (fov: number) => {
        photoFov = THREE.MathUtils.clamp(fov, 32, 88);
      },
      capturePostcard: () => {
        kyivAudio.playCameraShutter();
        renderer.render(scene, camera);
        const snap = document.createElement('canvas');
        snap.width = canvas.width;
        snap.height = canvas.height;
        const ctx = snap.getContext('2d');
        if (ctx) {
          ctx.filter =
            photoFilter === 'film'
              ? 'contrast(1.1) saturate(1.22)'
              : photoFilter === 'golden'
                ? 'sepia(0.24) saturate(1.35) brightness(1.06)'
                : photoFilter === 'vintage'
                  ? 'sepia(0.45) contrast(1.12) brightness(0.95)'
                  : 'none';
          ctx.drawImage(canvas, 0, 0);
          ctx.filter = 'none';
          ctx.fillStyle = 'rgba(11, 19, 34, 0.72)';
          ctx.fillRect(24, snap.height - 62, 340, 40);
          ctx.fillStyle = '#fde68a';
          ctx.font = 'bold 20px sans-serif';
          ctx.fillText('Зимний Киев · Поділ та Майдан', 38, snap.height - 35);
          const link = document.createElement('a');
          link.download = `kyiv-winter-${Date.now()}.png`;
          link.href = snap.toDataURL('image/png');
          link.click();
        }
        showToast('Открытка сохранена! Фото готово.', 3.0);
      },
      toggleFlyHeli: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || metroRideTimer > 0 || fightActive) return;
        if (isFlyingHeli) {
          const hp = landmarks.aerial.getHeliPosition();
          const groundBelow = groundHeightAt(hp.x, hp.z, hp.y);
          if (hp.y - groundBelow > 6.0) {
            showToast('Снизьтесь ближе к земле или площадке для безопасной высадки!', 2.6);
            return;
          }
          isFlyingHeli = false;
          hudVerticalInput = 0;
          kyivAudio.updateHelicopterRotor(false, 0);
          landmarks.aerial.setHeliPassengerVisible(false);
          const exitPos = resolvePlayerCollisions(hp.x - 3.2, hp.z, groundBelow, landmarks.colliders, 0.5, true);
          playerPos.set(exitPos.x, groundHeightAt(exitPos.x, exitPos.z, groundBelow), exitPos.z);
          yaw = landmarks.aerial.getHeliYaw();
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.1, playerPos.y, playerPos.z + 0.4);
          }
          showToast('Вы вышли из вертолёта «Київ Sky».', 2.8);
          return;
        }
        if (!landmarks.aerial.isNearHeli(playerPos)) return;
        isDroneMode = false;
        holdingHands = false;
        isDancing = false;
        isFlyingHeli = true;
        hudVerticalInput = 0;
        pitch = -0.18;
        showToast('Вертолёт «Київ Sky»: Space/Q — вверх, Shift/Z — вниз, W/A/S/D — полёт!', 4.2);
      },
      toggleDroneMode: () => {
        if (isFlyingHeli || isDrivingCar || isRidingFunicular || isRidingWheel || metroRideTimer > 0) return;
        if (isDroneMode) {
          isDroneMode = false;
          hudVerticalInput = 0;
          pitch = -0.04;
          showToast('Режим дрона выключен.', 2.2);
        } else {
          isDroneMode = true;
          hudVerticalInput = 0;
          dronePos.set(playerPos.x, Math.max(playerPos.y + 8.0, 22.0), playerPos.z);
          pitch = -0.25;
          showToast('Свободный дрон над Киевом: W/A/S/D полёт, Space/Q вверх, Shift/Z вниз!', 4.0);
        }
      },
      setVerticalInput: (v: number) => {
        hudVerticalInput = v;
      },
      toggleAptTv: () => {
        apartmentState = { ...apartmentState, tvOn: !apartmentState.tvOn };
        landmarks.grand.setApartmentState(apartmentState);
        landmarks.outskirts.setApartmentState(apartmentState);
        landmarks.rainbowJk.setNastyaAptState(apartmentState);
        kyivAudio.playHeadlightClick();
        showToast(apartmentState.tvOn ? 'Телевизор включён.' : 'Телевизор выключен.', 2.0);
      },
      toggleAptFireplace: () => {
        apartmentState = { ...apartmentState, fireplaceOn: !apartmentState.fireplaceOn };
        landmarks.grand.setApartmentState(apartmentState);
        landmarks.outskirts.setApartmentState(apartmentState);
        landmarks.rainbowJk.setNastyaAptState(apartmentState);
        kyivAudio.playHeadlightClick();
        showToast(apartmentState.fireplaceOn ? 'Камин зажжён!' : 'Камин потушен.', 2.0);
      },
      toggleAptLights: () => {
        apartmentState = { ...apartmentState, lightsOn: !apartmentState.lightsOn };
        landmarks.grand.setApartmentState(apartmentState);
        landmarks.outskirts.setApartmentState(apartmentState);
        landmarks.rainbowJk.setNastyaAptState(apartmentState);
        kyivAudio.playHeadlightClick();
        showToast(apartmentState.lightsOn ? 'Свет в квартире включён.' : 'Приглушённый вечерний свет.', 2.0);
      },
      cycleAptTheme: () => {
        const idx = APT_THEMES.indexOf(apartmentState.decorTheme);
        const nextTheme = APT_THEMES[(idx + 1) % APT_THEMES.length];
        apartmentState = { ...apartmentState, decorTheme: nextTheme };
        landmarks.grand.setApartmentState(apartmentState);
        landmarks.outskirts.setApartmentState(apartmentState);
        landmarks.rainbowJk.setNastyaAptState(apartmentState);
        kyivAudio.playPurchaseSound();
        const label =
          nextTheme === 'classic' ? 'Сканди классика' : nextTheme === 'golden' ? 'Тёплый золотой' : 'Ночной неон';
        showToast(`Интерьер квартиры: «${label}»!`, 2.6);
      },
      sleepInApartment: () => {
        hungerPct = 100;
        nikitaHp = 100;
        const nextTime: TimeOfDay = timeOfDayRef.current === 'dusk' ? 'day' : 'dusk';
        timeChangeRef.current?.(nextTime);
        kyivAudio.playRomanticSong();
        showToast(
          nextTime === 'day'
            ? 'Доброе утро! Энергия и сытость восстановлены на 100%.'
            : 'Уютный зимний вечер! Силы полностью восстановлены (100%).',
          3.8,
        );
      },
      inviteNastyaHome: () => {
        nastya.setFollowing(true);
        if (playerPos.z <= -820 && playerPos.y >= 35) {
          nastya.setPositionImmediate(-123.5, 39.0, -834.0);
          hearts.spawnBurst(_heartOrigin.set(-123.5, 39.4, -834.0));
          kyivAudio.playPurchaseSound();
          showToast('Настя рядом с вами в своей квартире на 15 этаже!', 3.6);
        } else if (playerPos.z >= 440 && playerPos.y >= 85) {
          nastya.setPositionImmediate(-134.5, 90.0, 499.0);
          hearts.spawnBurst(_heartOrigin.set(-134.5, 90.4, 499.0));
          kyivAudio.playPurchaseSound();
          showToast('Настя поднялась к вам в квартиру на 30 этаже ЖК «Київські Пагорби»!', 3.6);
        } else {
          nastya.setPositionImmediate(-5.2, 18.0, 370.4);
          hearts.spawnBurst(_heartOrigin.set(-5.2, 18.4, 370.4));
          kyivAudio.playPurchaseSound();
          showToast('Настя пришла к вам в уютную квартиру «Поділ Sky»!', 3.6);
        }
      },
      setCustomMapTarget: (target: [number, number] | null) => {
        customMapTarget = target;
        if (target) {
          showToast(`GPS-метка установлена (${target[0]} м, ${target[1]} м). Следуйте за маркером на радаре!`, 3.0);
        } else {
          showToast('GPS-метка снята.', 2.0);
        }
      },
      toggleAutoTimeCycle: () => {
        autoTimeCycle = !autoTimeCycle;
        showToast(autoTimeCycle ? 'Авто-цикл суток включён: утро → день → закат → ночь!' : 'Авто-цикл суток остановлен.', 2.6);
      },
      toggleParachute: () => {
        if (isParachuting) {
          isParachuting = false;
          landmarks.newPlaces.setParachuteVisible(false, 0, 0, 0, 0, 0, 0);
          showToast('Парашют сложен.', 1.8);
          return;
        }
        const canJump = playerPos.y >= 16.0 || isFlyingHeli;
        if (!canJump) {
          showToast('Поднимись на Телевежу (92 м) или в вертолёт для прыжка с парашютом!', 3.0);
          return;
        }
        if (isFlyingHeli) {
          isFlyingHeli = false;
          const hp = landmarks.aerial.getHeliPosition();
          playerPos.set(hp.x, Math.max(24, hp.y), hp.z);
        }
        isParachuting = true;
        kyivAudio.playZiplineWhoosh();
        triggerDateVoice('Никита', 'Парашют раскрыт! Парим над зимним Киевом!', 3.8);
        showToast('Парашют раскрыт! Управление W/A/S/D — плавное планирование над Днепром.', 3.6);
      },
      toggleBalloonFlight: () => {
        if (isFlyingBalloon) {
          isFlyingBalloon = false;
          const pad = landmarks.newPlaces.getBalloonPadPos();
          balloonX = pad[0];
          balloonY = 0.25;
          balloonZ = pad[2];
          landmarks.newPlaces.setBalloonTransform(balloonX, balloonY, balloonZ, 0, true);
          playerPos.set(pad[0], 0.25, pad[2] - 7.5);
          showToast('Вы приземлились на стартовую площадку Парка «Наталка».', 2.8);
          return;
        }
        if (!landmarks.newPlaces.isNearBalloonPad(playerPos)) {
          showToast('Подойдите к воздушному шару в Парке «Наталка» (Оболонь).', 2.8);
          return;
        }
        isFlyingBalloon = true;
        balloonX = 82.0;
        balloonY = 4.0;
        balloonZ = 520.0;
        kyivAudio.playBalloonBurner();
        triggerDateVoice('Настя', 'Как красиво! Весь зимний Киев и Днепр как на ладони!', 4.8);
        showToast('Полёт на воздушном шаре! W/A/S/D — курс, Space/Shift — высота.', 4.0);
      },
      triggerGlobusActivity: () => {
        const act = landmarks.ext.getNearGlobusActivity(playerPos);
        if (!act) return;
        if (act === 'bowling') {
          landmarks.ext.triggerBowlingRoll();
          bowlingStrikes += 1;
          money += 35;
          kyivAudio.playBowlingStrike();
          showToast(`СТРАЙК! Вы сбили все кегли (+35₴). Всего страйков: ${bowlingStrikes}`, 3.0);
        } else if (act === 'arcade') {
          arcadeScore += 120;
          money += 25;
          kyivAudio.playArcadeWin();
          showToast(`Аркада «Київ-Неон»: +120 очков (+25₴)! Рекорд: ${arcadeScore}`, 3.0);
        } else if (act === 'cinema') {
          kyivAudio.playPurchaseSound();
          triggerDateVoice('Настя', 'Обожаю этот подземный кинозал в Глобусе — так уютно!', 4.2);
          showToast('Кинопоказ в ТЦ «Глобус»: «Зимові вогні Києва»!', 3.6);
        }
      },
      toggleIntercityRide: () => {
        if (isRidingIntercity) {
          isRidingIntercity = false;
          intercityTimer = 0;
          playerPos.set(-254.6, 0.28, -175.0);
          showToast('Вы вышли на Перон №1 Центрального ЖД Вокзала!', 2.6);
          return;
        }
        if (!landmarks.aerial.isNearIntercityBoard(playerPos)) return;
        isRidingIntercity = true;
        intercityTimer = 14.0;
        kyivAudio.playIntercityHorn();
        triggerDateVoice('Никита', 'Отправляемся на «Інтерсіті+»! Вид из окна — сказка!', 4.2);
        showToast('Поезд «Інтерсіті+» отправляется с Киев-Пассажирского!', 3.6);
      },
      triggerKaraoke: () => {
        if (!landmarks.newPlaces.isNearKaraoke(playerPos)) return;
        karaokeScore += 100;
        money += 40;
        kyivAudio.playKaraokeChime();
        triggerDateVoice('Настя', 'Браво! Ты поёшь потрясающе! Ещё одну песню на Подоле!', 4.4);
        showToast(`Караоке на Подоле: +100 баллов (+40₴)! Всего: ${karaokeScore}`, 3.2);
      },
      triggerBilliard: () => {
        if (!landmarks.newPlaces.isNearBilliard(playerPos)) return;
        landmarks.newPlaces.triggerBilliardBreak();
        billiardScore += 1;
        money += 30;
        kyivAudio.playBilliardClack();
        showToast(`Точный удар в лузу! (+30₴) Партий выиграно: ${billiardScore}`, 3.0);
      },
      cycleTsumLift: () => {
        if (!landmarks.newPlaces.isNearTsumLift(playerPos)) return;
        tsumFloor = tsumFloor === 1 ? 2 : tsumFloor === 2 ? 3 : 1;
        const targetY = tsumFloor === 1 ? 0.25 : tsumFloor === 2 ? 5.35 : 10.6;
        playerPos.set(-17.4, targetY, -307.7);
        kyivAudio.playTelescopeClick();
        showToast(
          tsumFloor === 3
            ? 'ЦУМ · Открытая крыша-терраса с видом на центр Киева!'
            : tsumFloor === 2
              ? 'ЦУМ · 2 этаж — стеклянный атриум и бутики!'
              : 'ЦУМ · 1 этаж — главный вход с Крещатика!',
          3.2,
        );
      },
      sendPhoneMessage: (text: string) => {
        const nowStr = new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
        phoneMessages = [...phoneMessages, { id: `u_${Date.now()}`, from: 'nikita', text, time: nowStr }];
        const replies = [
          'Звучит волшебно! Уже собираюсь ❤️',
          'Давай потом зайдём в тёплую оранжерею Ботсада!',
          'Обожаю наши прогулки по зимнему Киеву ✨',
          'Встречаемся у фонтана или поехали на Осокорки по Мосту Патона!',
        ];
        const reply = replies[phoneMessages.length % replies.length];
        phoneMessages = [...phoneMessages, { id: `n_${Date.now() + 1}`, from: 'nastya', text: reply, time: nowStr }];
        triggerDateVoice('Настя', reply, 4.0);
        kyivAudio.playPurchaseSound();
      },
      takePhoneSnapshot: () => {
        try {
          renderer.render(scene, camera);
          const dataUrl = renderer.domElement.toDataURL('image/jpeg', 0.65);
          const label = getZoneInfo(playerPos.x, playerPos.y, playerPos.z).name;
          const timeLabel = new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
          savedPhotos = [{ id: `ph_${Date.now()}`, dataUrl, label, timeLabel }, ...savedPhotos].slice(0, 12);
          kyivAudio.playTelescopeClick();
          showToast(`Фото сохранено в галерею смартфона: «${label}»!`, 2.6);
        } catch {
          showToast('Не удалось сделать снимок.', 2.0);
        }
      },
      togglePetDog: () => {
        const nowFollow = living.toggleDogFollow();
        kyivAudio.playDogBark();
        showToast(
          nowFollow
            ? 'Гав! Снежок теперь бегает за вами и Настей! 🐾'
            : 'Снежок остался ждать вас здесь.',
          2.8,
        );
      },
      kickFootball: () => {
        if (living.kickFootball(playerPos, yaw)) {
          kyivAudio.playKickSound();
        } else {
          showToast('Подойдите ближе к мячу на площадке ЖК «Веселка»!', 2.2);
        }
      },
      collectNearbyGift: () => {
        const g = living.getNearbyGift(playerPos);
        if (!g) return;
        const collected = living.collectGift(g.id);
        if (!collected) return;
        money += collected.reward;
        try {
          localStorage.setItem('kyiv_gifts_v1', JSON.stringify(living.getCollectedGiftIds()));
        } catch {
          // ignore
        }
        kyivAudio.playGiftChime();
        const found = living.getCollectedGiftIds().length;
        showToast(
          `🎁 ${collected.label}! +${collected.reward} ₴ (${found}/${KYIV_SECRET_GIFTS.length})`,
          4.2,
        );
      },
      resetProgress: () => {
        try {
          localStorage.removeItem('kyiv_save_v1');
          localStorage.removeItem('kyiv_stamps_v1');
          localStorage.removeItem('kyiv_stamps_mailed_v1');
          localStorage.removeItem('kyiv_ice_best_v1');
          localStorage.removeItem('kyiv_gifts_v1');
        } catch {
          // ignore
        }
        living.setCollectedGiftIds([]);
        money = 400;
        hungerPct = 80;
        nikitaHp = 100;
        fishCaughtCount = 0;
        snowballScore = 0;
        dartScore = 0;
        hockeyGoals = 0;
        penaltyGoals = 0;
        mazeChestOpened = false;
        stampedIds.clear();
        mailedStampCount = 0;
        iceBestLapSec = null;
        customMapTarget = null;
        quests.forEach((q) => {
          q.completed = false;
        });
        car.setCarModel('sedan');
        car.setPaintColor('navy', 0x1e3a5f);
        car.setTuning({
          neonColor: 'none',
          tintedWindows: false,
          sportRims: false,
          roofTree: false,
          engineLevel: 1,
          winterTires: false,
          driftMode: false,
        });
        ownedCars = createDefaultCarList();
        activeGarageCarId = 'car_starter_sedan';
        syncGarageCars();
        nastyaAffection = 55;
        skiGateScore = 0;
        skiGearMode = 'none';
        skatingWithNastyaSec = 0;
        usingTelescope = false;
        isFlyingPlane = false;
        archZiplineTimer = 0;
        candleDinnerTimer = 0;
        candleDinnerActive = false;
        landmarks.outskirts.setCandleDinnerActive(false);
        landmarks.aviation.setPlayerFlightState(false, planeFlightDir, 0, false);
        landmarks.ziplineAndSki.setZiplineActive(false, 0, false);
        nastyaDialog = null;
        nikitaOutfit = 'navy';
        nastyaOutfit = 'cream';
        wearingSunglasses = false;
        avatar.setOutfit('navy', false);
        nastya.setOutfit('cream', false);
        nastya.setGift(null);
        apartmentState = { tvOn: true, fireplaceOn: true, lightsOn: true, decorTheme: 'classic' };
        landmarks.grand.setApartmentState(apartmentState);
        landmarks.outskirts.setApartmentState(apartmentState);
        weatherMode = 'snowfall';
        snowfall.setWeather('snowfall');
        showToast('Прогресс сброшен к начальному состоянию.', 3.4);
      },
    };

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let lastHudEmit = 0;
    let elapsedTotal = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let tickErrorCount = 0;
    function tick() {
      if (disposed) return;
      try {
      const dt = Math.min(clock.getDelta(), 0.08);
      if (dt > 0.001) {
        smoothedFps = smoothedFps * 0.92 + (1 / dt) * 0.08;
      }
      elapsedTotal += dt;
      if (performance.now() - lastSaveAtMs > 4000) {
        lastSaveAtMs = performance.now();
        saveProgress();
      }
      if (punchCooldown > 0) punchCooldown = Math.max(0, punchCooldown - dt);
      if (kissTimer > 0) kissTimer = Math.max(0, kissTimer - dt);
      if (consumeMsgTimer > 0) {
        consumeMsgTimer = Math.max(0, consumeMsgTimer - dt);
        if (consumeMsgTimer === 0) lastConsumeMessage = null;
      }
      if (consumeAnimTimer > 0) {
        consumeAnimTimer = Math.max(0, consumeAnimTimer - dt);
        if (consumeAnimTimer === 0) {
          consumingKind = null;
          consumingLabel = null;
        }
      }
      hungerPct = Math.max(15, hungerPct - dt * 0.12);

      // 0A. UKRSIBBANK Glass Elevator Movement (1F <-> 2F <-> 6F)
      if (elevatorMoving) {
        const diff = elevatorTargetY - elevatorY;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 8.5);
        elevatorY += step;
        playerPos.set(8.1, elevatorY, 111.5);
        if (Math.abs(elevatorTargetY - elevatorY) < 0.04) {
          elevatorY = elevatorTargetY;
          elevatorMoving = false;
          kyivAudio.playElevatorChime(true);
          // Step cleanly onto the destination floor just south of the cabin door
          playerPos.set(8.1, elevatorY, 108.9);
          yaw = Math.PI;
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(9.1, elevatorY, 109.1);
          }
          showToast(`Прибыли на ${elevatorCurrentFloor} этаж!`);
        }
      }
      landmarks.setElevatorHeight(elevatorY, elevatorMoving);

      // 0A2. Elite JK «Поділ Sky Residence» Lift (1F Lobby 0m <-> 2F Apartment 18.0m <-> 3F Penthouse 24.0m)
      if (jkLiftMoving) {
        const diff = jkLiftTargetY - jkLiftY;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 8.5);
        jkLiftY += step;
        playerPos.set(-15, jkLiftY, 376);
        if (Math.abs(jkLiftTargetY - jkLiftY) < 0.04) {
          jkLiftY = jkLiftTargetY;
          jkLiftMoving = false;
          kyivAudio.playElevatorChime(true);
          playerPos.set(-12.2, jkLiftY, 376);
          yaw = -Math.PI * 0.5;
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(-12.2, jkLiftY, 376.8);
          }
          if (jkLiftY > 22) {
            completeQuest('q_elite_jk');
            showToast('Добро пожаловать в Пентхаус ЖК «Поділ Sky Residence» (24 м)!', 4.0);
          } else if (jkLiftY > 15) {
            showToast('Добро пожаловать в вашу квартиру (предпосл. этаж · 18 м)!', 3.8);
          } else {
            showToast('Прибыли в мраморный лобби ЖК «Поділ Sky Residence».');
          }
        }
      }
      landmarks.grand.setJkLiftHeight(jkLiftY, jkLiftMoving);

      // 0A2b. Outskirts Elite JK «Київські Пагорби» Express Lift (1F 0m <-> 15F 45.0m <-> 30F 90.0m)
      if (outskirtsLiftMoving) {
        const diff = outskirtsLiftTargetY - outskirtsLiftY;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 24.0);
        outskirtsLiftY += step;
        playerPos.set(-146.6, outskirtsLiftY, 502.0);
        if (Math.abs(outskirtsLiftTargetY - outskirtsLiftY) < 0.06) {
          outskirtsLiftY = outskirtsLiftTargetY;
          outskirtsLiftMoving = false;
          kyivAudio.playElevatorChime(true);
          playerPos.set(-143.6, outskirtsLiftY, 502.0);
          yaw = -Math.PI * 0.5;
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(-143.6, outskirtsLiftY, 502.8);
          }
          if (outskirtsLiftY < -2.5) {
            showToast('Прибыли на подземный паркинг B1 (-6 м). Ваши авто ждут вас! Выезд — западная рампа.', 3.8);
          } else if (outskirtsLiftY >= 85.0) {
            completeQuest('q_outskirts_jk');
            showToast('Добро пожаловать в вашу вторую квартиру на 30 этаже · ЖК «Київські Пагорби» (90 м)!', 4.2);
          } else if (outskirtsLiftY >= 40.0) {
            showToast('15 этаж · Панорамный Sky Lounge ЖК «Київські Пагорби» (45 м)!', 3.6);
          } else {
            showToast('Прибыли в гранд-лобби ЖК «Київські Пагорби».', 3.0);
          }
        }
      }
      landmarks.outskirts.setLiftHeight(outskirtsLiftY, outskirtsLiftMoving);

      // 0A2b2. Rainbow JK Purple Tower Lift (1F 0.08m <-> 15F 39.0m Nastya's Apartment)
      if (nastyaLiftMoving) {
        const diff = nastyaLiftTargetY - nastyaLiftY;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 18.0);
        nastyaLiftY += step;
        playerPos.set(-132.4, nastyaLiftY, -836.0);
        if (Math.abs(nastyaLiftTargetY - nastyaLiftY) < 0.06) {
          nastyaLiftY = nastyaLiftTargetY;
          nastyaLiftMoving = false;
          kyivAudio.playElevatorChime(true);
          playerPos.set(-129.4, nastyaLiftY, -836.0);
          yaw = -Math.PI * 0.5;
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(-129.4, nastyaLiftY, -835.2);
          }
          if (nastyaLiftY >= 35.0) {
            showToast('Добро пожаловать в квартиру Насти на 15 этаже фиолетового дома! 💜', 3.8);
          } else {
            showToast('Вы в лобби фиолетового дома ЖК «Веселка».', 3.0);
          }
        }
      }
      landmarks.rainbowJk.setNastyaLiftHeight(nastyaLiftY, nastyaLiftMoving);

      // 0A2c. Kyiv TV Tower Interior Glass Elevator (1F 0m <-> 50m <-> 92m)
      if (tvTowerLiftMoving) {
        const diff = tvTowerLiftTargetY - tvTowerLiftY;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 24.0);
        tvTowerLiftY += step;
        playerPos.set(-175.0, tvTowerLiftY, 355.0);
        if (Math.abs(tvTowerLiftTargetY - tvTowerLiftY) < 0.06) {
          tvTowerLiftY = tvTowerLiftTargetY;
          tvTowerLiftMoving = false;
          kyivAudio.playElevatorChime(true);
          playerPos.set(-172.5, tvTowerLiftY, 355.0);
          yaw = -Math.PI * 0.5;
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(-172.5, tvTowerLiftY, 355.8);
          }
          if (tvTowerLiftY >= 86.0) {
            completeQuest('q_tv_tower');
            showToast('Верхняя панорамная галерея Телевежі (92 м)! Виден весь зимний Киев и самолёты!', 4.2);
          } else if (tvTowerLiftY >= 44.0) {
            completeQuest('q_tv_tower');
            showToast('Средний смотровой ярус Телевежі (50 м)!', 3.4);
          } else {
            showToast('Вестибюль 1 этажа Київської Телевежі. Выход открыт на восток и юг.', 3.2);
          }
        }
      }
      landmarks.aviation.setTvLiftHeight(tvTowerLiftY, tvTowerLiftMoving);

      // 0A3. Motherland Monument Interior Ascent Inside Core (18.0m <-> 48.8m)
      if (motherlandLiftMoving) {
        const diff = motherlandLiftTargetY - motherlandLiftY;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 9.0);
        motherlandLiftY += step;
        playerPos.set(80.0, motherlandLiftY, -336.8);
        if (Math.abs(motherlandLiftTargetY - motherlandLiftY) < 0.04) {
          motherlandLiftY = motherlandLiftTargetY;
          motherlandLiftMoving = false;
          kyivAudio.playElevatorChime(true);
          if (motherlandLiftY >= 40.0) {
            playerPos.set(82.55, 48.8, -335.5);
            yaw = Math.PI * 0.25;
            if (nastya.isFollowing()) {
              nastya.setPositionImmediate(83.25, 48.8, -334.9);
            }
            completeQuest('q_lavra_shevchenko');
            showToast('Вы вышли на смотровую площадку щита «Батьківщини-Мати» (48.8 м)!', 4.4);
          } else {
            playerPos.set(80.0, 18.0, -335.2);
            yaw = 0;
            if (nastya.isFollowing()) {
              nastya.setPositionImmediate(80.8, 18.0, -335.0);
            }
            showToast('Спустились внутрь зала «Батьківщини-Мати».', 2.8);
          }
        }
      }
      landmarks.grand.setMotherlandLiftHeight(motherlandLiftY, motherlandLiftMoving);

      // 0B. Unified Car-Free Elevated Metro Viaduct Ride (All 9 Connected Stations)
      if (metroRideTimer > 0 && metroRideTo && metroRideFrom) {
        metroRideTimer = Math.max(0, metroRideTimer - dt);
        const progress = 1 - metroRideTimer / metroDuration;

        landmarks.setMetroRideVisuals(true, progress, metroRideFrom, metroRideTo, _metroRidePos, _metroRideForward);
        playerPos.copy(_metroRidePos);

        if (metroRideTimer === 0) {
          const arrival = metroRideTo;
          metroRideFrom = null;
          metroRideTo = null;
          metroDestLabel = null;
          landmarks.setMetroRideVisuals(false, 0, null, null, _metroRidePos, _metroRideForward);
          if (arrival === 'universytet') {
            playerPos.set(-206.0, 18.0, 105.0);
            yaw = Math.PI;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-207.2, 18.0, 105.0);
            showToast('Эстакадная станция «Університет» (Парк Шевченка и КНУ)!');
          } else if (arrival === 'hydropark') {
            playerPos.set(163.0, 4.5, 230.0);
            yaw = 0;
            if (nastya.isFollowing()) nastya.setPositionImmediate(161.8, 4.5, 230.0);
            completeQuest('q_ice_hydropark');
            showToast('Эстакадная станция метро «Гідропарк» (Міст Метро)!');
          } else if (arrival === 'dnipro') {
            playerPos.set(42.2, 4.5, 223.8);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(42.2, 4.5, 225.0);
            showToast('Эстакадная станция «Дніпро» (Набережная)!');
          } else if (arrival === 'kontraktova') {
            playerPos.set(42.2, 4.5, 186.0);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(42.2, 4.5, 187.2);
            showToast('Эстакадная станция «Контрактова площа»!');
          } else if (arrival === 'maidan') {
            playerPos.set(42.2, 4.5, -156.0);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(42.2, 4.5, -154.8);
            visitedMaidan = true;
            if (rangBell) completeQuest('q_maidan_heroes');
            showToast('Эстакадная станция «Майдан Незалежності»!');
          } else if (arrival === 'khreshchatyk') {
            playerPos.set(42.2, 4.5, -204.0);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(42.2, 4.5, -202.8);
            visitedMaidan = true;
            if (rangBell) completeQuest('q_maidan_heroes');
            showToast('Эстакадная станция «Хрещатик»!');
          } else if (arrival === 'arsenalna') {
            playerPos.set(100.0, 13.5, -284.0);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(100.0, 13.5, -282.8);
            showToast('Эстакадная станция «Арсенальна» (Парк Слави и Лавра)!');
          } else if (arrival === 'olimpiyska') {
            playerPos.set(-59.5, 4.5, -345.0);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-59.5, 4.5, -343.8);
            showToast('Эстакадная станция «Олімпійська» (выход к НСК)!');
          } else if (arrival === 'vdng') {
            playerPos.set(-129.0, 4.5, -326.0);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-129.0, 4.5, -324.8);
            showToast('Станция метро «Виставковий центр (ВДНГ)»!');
          } else if (arrival === 'vokzalna') {
            playerPos.set(-193.0, 4.5, -175.0);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-193.0, 4.5, -173.8);
            showToast('Станция метро «Вокзальна» (ЖД Вокзал Київ)!');
          } else if (arrival === 'zoo') {
            playerPos.set(-191.0, 4.5, 240.0);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-191.0, 4.5, 241.2);
            showToast('Станция метро «Політехнічна · Київський Зоопарк»!');
          } else if (arrival === 'zhuliany') {
            playerPos.set(-259.0, 4.5, -238.0);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-259.0, 4.5, -236.8);
            showToast('Станция метро «Аеропорт Жуляни (IEV)»! Выход к терминалу.');
          } else if (arrival === 'boryspil') {
            playerPos.set(262.0, 4.5, 232.6);
            yaw = 0;
            if (nastya.isFollowing()) nastya.setPositionImmediate(260.8, 4.5, 232.6);
            showToast('Станция метро «Аеропорт Бориспіль (KBP)»! Променад к терминалу.');
          } else if (arrival === 'obolon') {
            playerPos.set(43.3, 9.15, 496.0);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(43.3, 9.15, 494.6);
            showToast('Станція метро «Оболонь»! Поряд Парк «Наталка» та Повітряна куля.');
          } else if (arrival === 'tarasa_shevchenka') {
            playerPos.set(-92.0, 4.6, 302.3);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-90.8, 4.6, 302.3);
            showToast('Станція метро «Тараса Шевченка»! Караоке & Більярд на Подолі.');
          } else if (arrival === 'teatralna') {
            playerPos.set(-65.7, 4.6, -242.0);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-65.7, 4.6, -240.6);
            showToast('Станція метро «Театральна»! Поряд ЦУМ на Хрещатику.');
          } else if (arrival === 'lypky') {
            playerPos.set(76.0, 6.65, -208.3);
            yaw = Math.PI;
            if (nastya.isFollowing()) nastya.setPositionImmediate(77.4, 6.65, -208.3);
            showToast('Станція метро «Липки»! Поряд Будинок з химерами.');
          } else if (arrival === 'bessarabska') {
            playerPos.set(-49.7, 4.6, -298.0);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-49.7, 4.6, -296.6);
            showToast('Станція метро «Бессарабська»! Оновлений Бессарабський ринок.');
          } else if (arrival === 'vydubychi') {
            playerPos.set(104.0, 11.3, -401.7);
            yaw = Math.PI;
            if (nastya.isFollowing()) nastya.setPositionImmediate(105.4, 11.3, -401.7);
            showToast('Станція метро «Видубичі»! Ботсад ім. Гришко та оранжереї.');
          } else if (arrival === 'ipodrom') {
            playerPos.set(-162.0, 4.6, -427.7);
            yaw = Math.PI;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-160.6, 4.6, -427.7);
            showToast('Станція метро «Іподром»! Парк «Феофанія» та Собор Пантелеймона.');
          } else if (arrival === 'osokorky') {
            playerPos.set(248.0, 4.6, -394.3);
            yaw = 0;
            if (nastya.isFollowing()) nastya.setPositionImmediate(246.6, 4.6, -394.3);
            showToast('Станція метро «Осокорки»! Лівий берег та Міст Патона.');
          } else if (arrival === 'vyshgorod') {
            playerPos.set(120.0, 6.65, 582.3);
            yaw = 0;
            if (nastya.isFollowing()) nastya.setPositionImmediate(118.6, 6.65, 582.3);
            showToast('Станція метро «Вишгород»! Київське море, ГЕС та маяк.');
          } else if (arrival === 'troieshchyna') {
            playerPos.set(419.7, 6.65, 420.0);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(419.7, 6.65, 418.6);
            showToast('Станція метро «Троєщина»! 50 панельних будинків та ТРЦ «РайON».');
          } else if (arrival === 'demiivska') {
            playerPos.set(-21.7, 4.6, -540.0);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-21.7, 4.6, -538.6);
            showToast('Станція метро «Деміївська»! По бульвару на південь — ТРЦ «Ocean Plaza» з тунелем-акваріумом.');
          } else if (arrival === 'vasylkivska') {
            playerPos.set(-66.4, 4.6, -784.0);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-66.4, 4.6, -782.6);
            showToast('Станція метро «Васильківська»! Поруч закритий ЖК «Веселка» та дім Насті (фіолетовий, 15 пов.).');
          } else if (arrival === 'art_zavod') {
            playerPos.set(417.7, 6.65, 286.0);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(417.7, 6.65, 284.6);
            showToast('Станція метро «Арт-завод Платформа»! Неон, сцена та фудтраки.');
          } else {
            playerPos.set(42.2, 4.5, 34.0);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(42.2, 4.5, 35.2);
            showToast('Эстакадная станция «Поштова площа»!');
          }
          kyivAudio.speakMetroAnnouncement(METRO_STATION_LABELS[arrival] ?? arrival);
          completeQuest('q_metro');
        }
      }

      // 0B2. Delivery & Taxi Countdown + Beacon Sync
      if (deliveryActive) {
        deliveryTimer = Math.max(0, deliveryTimer - dt);
        destRing.position.set(deliveryDropoff[0], deliveryDropoff[1] + 0.08, deliveryDropoff[2]);
        destRingMat.color.setHex(0xfacc15);
        if (deliveryTimer === 0) {
          deliveryActive = false;
          deliveryLabel = null;
          showToast('Время доставки истекло! Возьмите новый заказ у кассы.', 3.4);
        }
      } else if (taxiActive) {
        taxiTimer = Math.max(0, taxiTimer - dt);
        destRing.position.set(taxiDestPos[0], 0.08, taxiDestPos[1]);
        destRingMat.color.setHex(0x38bdf8);
        if (Math.hypot(car.position.x - taxiDestPos[0], car.position.z - taxiDestPos[1]) < 8.0) {
          taxiActive = false;
          money += taxiReward;
          kyivAudio.playDeliveryComplete();
          completeQuest('q_taxi_pro');
          showToast(`Такси прибыло в «${taxiDestLabel}»! (+${taxiReward} ₴)`, 4.2);
          taxiDestLabel = null;
        } else if (taxiTimer === 0) {
          taxiActive = false;
          taxiDestLabel = null;
          showToast('Пассажир вышел — время поездки истекло.', 3.0);
        }
      } else {
        destRing.position.set(13.5, 0.06, 91.5);
        destRingMat.color.setHex(0x10b981);
      }

      // 0C. Cinema Screening Timer & Animated Movie Frames
      if (cinemaTimer > 0) {
        cinemaTimer = Math.max(0, cinemaTimer - dt);
        const frameIdx = Math.min(3, Math.floor(((8.0 - cinemaTimer) / 8.0) * 4));
        landmarks.setCinemaFrame(frameIdx);
        if (cinemaTimer === 0) {
          actionsRef.current?.stopCinemaShow();
        }
      }

      // 0D. Winter Fishing Countdown & Catch Reward
      if (fishingTimer > 0) {
        fishingTimer = Math.max(0, fishingTimer - dt);
        if (fishingTimer === 0) {
          const fishes = [
            { name: 'Днепровский окунь', prize: 65 },
            { name: 'Зимний судак', prize: 110 },
            { name: 'Крупный лещ', prize: 90 },
            { name: 'Трофейная щука', prize: 140 },
          ];
          const caught = fishes[Math.floor(Math.random() * fishes.length)];
          money += caught.prize;
          fishCaughtCount += 1;
          kyivAudio.playFishingCatch();
          if (rodeIslandBike) completeQuest('q_trukhaniv_fish_bike');
          showToast(`Клёв! Пойман ${caught.name}! (+${caught.prize} ₴)`, 4.0);
        }
      }

      if (snowballCooldown > 0) snowballCooldown = Math.max(0, snowballCooldown - dt);
      if (dartCooldown > 0) dartCooldown = Math.max(0, dartCooldown - dt);

      if (landmarks.ext.consumeGoalScored()) {
        hockeyGoals += 1;
        money += 80;
        kyivAudio.playPurchaseSound();
        completeQuest('q_trukhaniv_wild');
        showToast(`ГОООЛ! Шайба в воротах на Днепре! (+80 ₴ · Голів: ${hockeyGoals})`, 3.6);
      }

      // 0E. Snow Tubing Slide, Zipline & Ski Jump Trajectories
      if (slideTimer > 0) {
        slideTimer = Math.max(0, slideTimer - dt);
        const p = 1 - slideTimer / 2.4;
        const eased = p * p * (1.5 - 0.5 * p);
        playerPos.set(-15.8, THREE.MathUtils.lerp(4.65, 0.14, eased), THREE.MathUtils.lerp(-22.5, -39.4, eased));
        yaw = 0;
        if (slideTimer === 0) {
          playerPos.set(-15.8, 0, -40.2);
          showToast('Финиш на тюбинг-горке! Можно прокатиться ещё или зайти на Речной вокзал.');
        }
      }

      if (ziplineTimer > 0) {
        ziplineTimer = Math.max(0, ziplineTimer - dt);
        const p = 1 - ziplineTimer / 3.2;
        landmarks.ext.setZiplineProgress(true, p);
        playerPos.set(153, THREE.MathUtils.lerp(5.55, 1.45, p), THREE.MathUtils.lerp(85.75, 14.0, p));
        yaw = 0;
        if (ziplineTimer === 0) {
          landmarks.ext.setZiplineProgress(false, 0);
          playerPos.set(153, 0, 12.0);
          showToast('Приземление на зиплайне Труханова острова!', 3.2);
        }
      }

      if (skiJumpTimer > 0) {
        skiJumpTimer = Math.max(0, skiJumpTimer - dt);
        const p = 1 - skiJumpTimer / 2.6;
        const arc = Math.sin(p * Math.PI) * 1.9;
        playerPos.set(
          THREE.MathUtils.lerp(203.2, 179.0, p),
          7.5 * (1 - p) * (1 - p) + arc,
          96.0,
        );
        yaw = Math.PI * 0.5;
        if (skiJumpTimer === 0) {
          playerPos.set(179.0, 0, 96.0);
          showToast('Отличный прыжок со снежного трамплина!', 3.2);
        }
      }

      // 0E2. Candlelight Dinner, Arch→Trukhaniv Zipline & Passenger Plane Flight Timers
      if (candleDinnerTimer > 0) {
        candleDinnerTimer = Math.max(0, candleDinnerTimer - dt);
        playerPos.set(-135.8, 90.0, 495.55);
        yaw = Math.PI;
        if (candleDinnerTimer === 0) {
          candleDinnerActive = false;
          landmarks.outskirts.setCandleDinnerActive(false);
          playerPos.set(-137.4, 90.0, 496.4);
          showToast('Ужин при свечах завершён! Выйдите на балкон 30 эт. посмотреть в телескоп.', 3.6);
        }
      }

      if (archZiplineTimer > 0) {
        archZiplineTimer = Math.max(0, archZiplineTimer - dt);
        const zp = 1 - archZiplineTimer / 7.5;
        const zipPose = landmarks.ziplineAndSki.getZiplinePose(zp);
        landmarks.ziplineAndSki.setZiplineActive(true, zp, nastya.isFollowing());
        playerPos.copy(zipPose.playerPos);
        yaw = zipPose.yaw;
        if (archZiplineTimer === 0) {
          landmarks.ziplineAndSki.setZiplineActive(false, 0, false);
          playerPos.set(152.0, 0.2, -40.0);
          yaw = -Math.PI * 0.5;
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(153.1, 0.2, -39.4);
          }
          completeQuest('q_date_flight');
          showToast('Вы приземлились на Трухановом острове после полёта над Днепром!', 3.8);
        }
      }

      if (isFlyingPlane) {
        planeFlightProgress = Math.min(1, planeFlightProgress + dt / 26.0);
        landmarks.aviation.setPlayerFlightState(true, planeFlightDir, planeFlightProgress, planeCabinView);
        const pose = landmarks.aviation.getFlightPoseAt(planeFlightDir, planeFlightProgress, _planeRidePos);
        playerPos.copy(_planeRidePos);
        yaw = pose.yaw;
        if (planeFlightProgress >= 1) {
          isFlyingPlane = false;
          landmarks.aviation.setPlayerFlightState(false, planeFlightDir, 0, false);
          if (planeFlightDir === 'iev_to_kbp') {
            playerPos.set(294.0, 0, 186.0);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(295.2, 0, 186.6);
            showToast('Добро пожаловать в аэродром Бориспіль (KBP)! Перелёт над Киевом завершён!', 4.2);
          } else {
            playerPos.set(-289.0, 0, -270.0);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) nastya.setPositionImmediate(-287.8, 0, -269.4);
            showToast('Добро пожаловать в аэропорт Жуляны (IEV)!', 4.0);
          }
          kyivAudio.playAirplaneChime();
          completeQuest('q_date_flight');
        }
      }

      if (isSkatingLoop && nastya.isFollowing() && holdingHands) {
        skatingWithNastyaSec += dt;
        if (skatingWithNastyaSec >= 3.5) {
          completeQuest('q_date_skate');
        }
      }

      // 0F. Waterfront Sprint Race Checkpoints along Naberezhna (x = 27.5)
      if (raceActive) {
        raceElapsedSec += dt;
        const targetZ = RACE_GATES_Z[raceCheckpoint];
        if (Math.hypot(car.position.x - 27.5, car.position.z - targetZ) < 6.8) {
          raceCheckpoint += 1;
          if (raceCheckpoint >= RACE_GATES_Z.length) {
            raceActive = false;
            landmarks.setActiveRaceCheckpoint(null);
            const prize = 300;
            money += prize;
            kyivAudio.playRaceBeep(true);
            showToast(
              `Финиш на Контрактовой Набережной за ${raceElapsedSec.toFixed(1)} сек! (+${prize} ₴)`,
              4.8,
            );
          } else {
            landmarks.setActiveRaceCheckpoint(raceCheckpoint);
            kyivAudio.playRaceBeep(false);
            showToast(`Чекпоинт ${raceCheckpoint}/${RACE_GATES_Z.length}! Жмите на газ!`, 1.8);
          }
        }
      }

      // Check Museum + Ice Rink, Trukhaniv + Cinema, South Fair + Ship & Holding-Hands Glass Arch Quests
      if (!quests[4]?.completed && playerPos.y < 3) {
        if (playerPos.x > 6.5 && playerPos.x < 20.5 && playerPos.z > 256.5 && playerPos.z < 275.5) {
          visitedMuseum = true;
        }
        if (landmarks.isInsideIceRink(playerPos)) {
          visitedRink = true;
        }
        if (visitedMuseum && visitedRink) {
          completeQuest('q_museum');
        }
      }
      if (!quests[5]?.completed && playerPos.x >= 148.0 && playerPos.y < 3) {
        visitedTrukhaniv = true;
        if (watchedCinema) {
          completeQuest('q_trukhaniv_cinema');
        }
      }
      if (!quests[7]?.completed) {
        if (playerPos.x >= 52.4 && playerPos.x <= 63.4 && playerPos.z >= -28.0 && playerPos.z <= -8.0) {
          visitedShip = true;
          if (visitedFair) completeQuest('q_south_fair_port');
        }
      }
      if (!quests[8]?.completed) {
        if (
          playerPos.y >= 24.0 &&
          playerPos.z <= -62.0 &&
          holdingHands &&
          nastya.isFollowing()
        ) {
          completeQuest('q_hands_arch');
        }
      }
      if (!quests[9]?.completed) {
        if (playerPos.z <= -175.0 && playerPos.x >= -36.0 && playerPos.x <= 20.0 && playerPos.y > -2) {
          visitedMaidan = true;
          if (rangBell) completeQuest('q_maidan_heroes');
        }
      }
      if (starShowUiTimer > 0) {
        starShowUiTimer = Math.max(0, starShowUiTimer - dt);
      }
      if (!quests[10]?.completed) {
        if (playerPos.x <= -86.0 && playerPos.y >= 16.5 && playerPos.z >= 54.0 && playerPos.z <= 82.0) {
          climbedStAndrew = true;
          if (boughtNastyaGift) completeQuest('q_st_andrew');
        }
      }
      if (!quests[13]?.completed) {
        if (playerPos.x > 10.6 && playerPos.x < 21.4 && playerPos.z > -233.6 && playerPos.z < -218.4 && playerPos.y < 3.0) {
          visitedConservatory = true;
          if (triggeredStarShow) completeQuest('q_city_gems');
        }
      }
      if (!quests[15]?.completed) {
        if (playerPos.x >= -32.2 && playerPos.x <= 4.2 && playerPos.z >= -229.2 && playerPos.z <= -181.5 && playerPos.y < -2.0) {
          completeQuest('q_maidan_fun');
        }
      }
      if (!quests[16]?.completed) {
        if (playerPos.x <= -171.0 && playerPos.y >= 16.5 && playerPos.z >= 58.0 && playerPos.z <= 78.0) {
          completeQuest('q_upper_kyiv');
        }
      }
      if (!quests[17]?.completed) {
        if (playerPos.y >= 11.8 && playerPos.z <= -228.0) {
          completeQuest('q_taxi_pro');
        }
      }

      // 0G. Frozen Dnieper Ice Race Checkpoints & District Passport Stamps
      if (iceRaceActive) {
        iceLapSec += dt;
        const [tx, tz] = ICE_RACE_CHECKPOINTS[iceRaceCheckpoint];
        const rx = isDrivingCar ? car.position.x : playerPos.x;
        const rz = isDrivingCar ? car.position.z : playerPos.z;
        if (Math.hypot(rx - tx, rz - tz) < 7.5) {
          iceRaceCheckpoint += 1;
          if (iceRaceCheckpoint >= ICE_RACE_CHECKPOINTS.length) {
            iceRaceActive = false;
            landmarks.grand.setIceRaceCheckpoint(null);
            const lapTime = Number(iceLapSec.toFixed(1));
            const isNewRecord = iceBestLapSec === null || lapTime < iceBestLapSec;
            if (isNewRecord) {
              iceBestLapSec = lapTime;
              try {
                localStorage.setItem('kyiv_ice_best_v1', String(lapTime));
              } catch {
                // ignore
              }
            }
            money += 320;
            kyivAudio.playRaceBeep(true);
            completeQuest('q_ice_hydropark');
            showToast(
              `Льодовий трек финиш за ${lapTime} сек${isNewRecord ? ' (НОВЫЙ РЕКОРД!)' : ''}! (+320 ₴)`,
              4.6,
            );
            iceLapSec = 0;
          } else {
            landmarks.grand.setIceRaceCheckpoint(iceRaceCheckpoint);
            kyivAudio.playRaceBeep(false);
          }
        }
      }

      for (let i = 0; i < STAMP_ZONES.length; i++) {
        const sz = STAMP_ZONES[i];
        if (stampedIds.has(sz.id)) continue;
        if (sz.minY !== undefined && playerPos.y < sz.minY) continue;
        if (Math.hypot(playerPos.x - sz.x, playerPos.z - sz.z) < 24) {
          stampedIds.add(sz.id);
          try {
            localStorage.setItem('kyiv_stamps_v1', JSON.stringify(Array.from(stampedIds)));
          } catch {
            // ignore
          }
          showToast(
            `Новый штамп в паспорт: «${sz.label}» (${stampedIds.size}/${STAMP_ZONES.length})! Отправьте у Главпочтамта.`,
            3.6,
          );
        }
      }
      if (!quests[18]?.completed && playerPos.y >= 21.0 && playerPos.z >= 364.0 && playerPos.z <= 390.0) {
        completeQuest('q_elite_jk');
      }
      if (
        !quests[22]?.completed &&
        playerPos.y >= 85.0 &&
        playerPos.x >= -151.0 &&
        playerPos.x <= -125.0 &&
        playerPos.z >= 484.0 &&
        playerPos.z <= 514.0
      ) {
        completeQuest('q_outskirts_jk');
      }
      if (!quests[20]?.completed && playerPos.y >= 15.0 && (playerPos.x >= 46.0 || playerPos.x <= -180.0)) {
        completeQuest('q_lavra_shevchenko');
      }
      if (!quests[21]?.completed && playerPos.x >= 150.0 && playerPos.z >= 176.0) {
        completeQuest('q_ice_hydropark');
      }

      // 1. Funicular physics & sound
      const funEvents = funicular.update(dt);
      if (funEvents.departed || funEvents.arrived) {
        kyivAudio.playFunicularBell();
      }
      kyivAudio.updateFunicularHum(funicular.speedFactor, isRidingFunicular);

      // 2. Smooth 4-phase Time-of-day (morning -> day -> dusk -> night) & auto cycle
      if (autoTimeCycle) {
        autoTimeAccum += dt;
        if (autoTimeAccum >= 22.0) {
          autoTimeAccum = 0;
          const order: TimeOfDay[] = ['morning', 'day', 'dusk', 'night'];
          const next = order[(order.indexOf(timeOfDayRef.current) + 1) % order.length];
          timeChangeRef.current?.(next);
        }
      }
      if (dateSubtitleTimer > 0) {
        dateSubtitleTimer = Math.max(0, dateSubtitleTimer - dt);
        if (dateSubtitleTimer === 0) dateSubtitle = null;
      }

      // Parachute glide physics
      if (isParachuting) {
        const fwd = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 0.5 : 0);
        const turn = (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);
        yaw += turn * 1.45 * dt;
        const speed = 12.5 + fwd * 6.5;
        playerPos.x -= Math.sin(yaw) * speed * dt;
        playerPos.z -= Math.cos(yaw) * speed * dt;
        playerPos.y -= 3.8 * dt;
        const gY = groundHeightAt(playerPos.x, playerPos.z, playerPos.y);
        landmarks.newPlaces.setParachuteVisible(true, playerPos.x, playerPos.y, playerPos.z, yaw, fwd * 0.14, -turn * 0.18);
        if (playerPos.y <= gY + 0.15) {
          playerPos.y = gY;
          isParachuting = false;
          landmarks.newPlaces.setParachuteVisible(false, 0, 0, 0, 0, 0, 0);
          showToast('Мягкое приземление! Отличный прыжок!', 2.6);
        }
      }

      // Hot-Air Balloon scenic flight physics
      if (isFlyingBalloon) {
        const fwd = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
        const turn = (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);
        const up = (keys['Space'] || keys['KeyQ'] ? 1 : 0) - (keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyZ'] ? 1 : 0);
        balloonYaw += turn * 1.1 * dt;
        balloonX -= Math.sin(balloonYaw) * fwd * 14.0 * dt;
        balloonZ -= Math.cos(balloonYaw) * fwd * 14.0 * dt;
        balloonY = THREE.MathUtils.clamp(balloonY + up * 9.0 * dt, 0.25, 118.0);
        landmarks.newPlaces.setBalloonTransform(balloonX, balloonY, balloonZ, balloonYaw, up >= 0);
        playerPos.set(balloonX, balloonY + 1.15, balloonZ);
        yaw = balloonYaw;
      }

      // Intercity+ Express ride animation
      if (isRidingIntercity) {
        intercityTimer = Math.max(0, intercityTimer - dt);
        const tz = landmarks.aerial.getIntercityTrainZ();
        playerPos.set(-260.0, 2.55, tz);
        yaw = 0;
        if (intercityTimer === 0) {
          isRidingIntercity = false;
          playerPos.set(-254.6, 0.28, -175.0);
          showToast('Прибытие на станцию «Київ-Пасажирський»!', 2.8);
        }
      }

      const tod = timeOfDayRef.current;
      const isDay = tod === 'day' || tod === 'morning';
      terrain.updateSky(isDay, dt);
      const targetSky =
        tod === 'morning' ? _morningSky : tod === 'day' ? _daySky : tod === 'night' ? _nightSky : _duskSky;
      _currentSky.lerp(targetSky, 1 - Math.exp(-3.5 * dt));
      const altitudeRefY = isDroneMode ? dronePos.y : playerPos.y;
      const baseFog =
        weatherMode === 'blizzard' ? 0.0082 : tod === 'day' ? 0.0044 : tod === 'morning' ? 0.0048 : tod === 'night' ? 0.0046 : 0.0052;
      const targetFog =
        usingTelescope || isFlyingPlane || archZiplineTimer > 0 || isParachuting || isFlyingBalloon
          ? 0.0008
          : altitudeRefY > 14
            ? Math.max(0.0014, baseFog * (1 - altitudeRefY / 145))
            : baseFog;
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_currentSky);
        scene.fog.density = THREE.MathUtils.damp(
          scene.fog.density,
          targetFog,
          3.5,
          dt,
        );
      }
      const targetHemi = tod === 'day' ? 1.45 : tod === 'morning' ? 1.18 : tod === 'night' ? 0.58 : 0.95;
      const targetKey = tod === 'day' ? 2.35 : tod === 'morning' ? 1.85 : tod === 'night' ? 0.65 : 1.42;
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, targetHemi, 3.5, dt);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, targetKey, 3.5, dt);

      if (tod !== lastShadowTod) {
        lastShadowTod = tod;
        if (renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
      }
      if (metroRideTimer <= 0 && playerPos.y > -8 && !isFlyingHeli && !isFlyingPlane && !isDroneMode) {
        const snapX = Math.round(playerPos.x * 0.5) * 2;
        const snapZ = Math.round(playerPos.z * 0.5) * 2;
        if (snapX !== lastShadowSnapX || snapZ !== lastShadowSnapZ) {
          lastShadowSnapX = snapX;
          lastShadowSnapZ = snapZ;
          keyLight.target.position.set(snapX, 0, snapZ);
          keyLight.target.updateMatrixWorld();
          keyLight.position.set(snapX + 70, 92, snapZ + 5);
          if (renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
        }
      }
      shadowRefreshTick = (shadowRefreshTick + 1) % 4;
      if (
        shadowRefreshTick === 0 &&
        renderer.shadowMap.enabled &&
        (isDrivingCar || isRidingFunicular || ridingBusIdx !== null || isRidingTram || isRidingPushchaTram || isRidingShip || Math.abs(playerPos.x - lastShadowSnapX) > 0.25 || Math.abs(playerPos.z - lastShadowSnapZ) > 0.25)
      ) {
        renderer.shadowMap.needsUpdate = true;
      }

      // 3. Driving vs Helicopter Flight vs Drone vs Funicular vs Ferris Wheel vs Metro Ride vs Walking
      let walkSpeed = 0;
      const joy = joystickRef.current;

      const keyAscend =
        (keys['Space'] || keys['KeyQ'] ? 1 : 0) -
        (keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyZ'] ? 1 : 0);
      const ascendInput = THREE.MathUtils.clamp(keyAscend + hudVerticalInput, -1, 1);

      if (isFlyingHeli) {
        let forwardIn = joy.y;
        let yawIn = -joy.x;
        if (keys['KeyW'] || keys['ArrowUp']) forwardIn += 1;
        if (keys['KeyS'] || keys['ArrowDown']) forwardIn -= 1;
        if (keys['KeyA'] || keys['ArrowLeft']) yawIn += 1;
        if (keys['KeyD'] || keys['ArrowRight']) yawIn -= 1;
        forwardIn = THREE.MathUtils.clamp(forwardIn, -1, 1);
        yawIn = THREE.MathUtils.clamp(yawIn, -1, 1);

        landmarks.aerial.updateHeliFlight(dt, true, forwardIn, yawIn, ascendInput, weatherMode === 'blizzard');
        landmarks.aerial.setHeliPassengerVisible(nastya.isFollowing());
        const hp = landmarks.aerial.getHeliPosition();
        playerPos.copy(hp);
        yaw = landmarks.aerial.getHeliYaw();
        avatar.group.visible = false;
        car.update(dt, 0, 0, true, landmarks.colliders, false);
        kyivAudio.updateCarEngine(false, 0);
        kyivAudio.updateHelicopterRotor(true, landmarks.aerial.getHeliSpeedKmh());
      } else {
        landmarks.aerial.updateHeliFlight(dt, false, 0, 0, 0, false);
        kyivAudio.updateHelicopterRotor(false, 0);
      }

      if (isFlyingHeli) {
        // Handled above
      } else if (isDroneMode) {
        let forwardIn = joy.y;
        let strafeIn = joy.x;
        if (keys['KeyW'] || keys['ArrowUp']) forwardIn += 1;
        if (keys['KeyS'] || keys['ArrowDown']) forwardIn -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) strafeIn += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) strafeIn -= 1;
        const len = Math.hypot(forwardIn, strafeIn);
        if (len > 1) {
          forwardIn /= len;
          strafeIn /= len;
        }
        const droneSpeed = 28.0;
        const fx = -Math.sin(yaw);
        const fz = -Math.cos(yaw);
        const rx = Math.cos(yaw);
        const rz = -Math.sin(yaw);
        dronePos.x = THREE.MathUtils.clamp(dronePos.x + (fx * forwardIn + rx * strafeIn) * droneSpeed * dt, -410, 410);
        dronePos.z = THREE.MathUtils.clamp(dronePos.z + (fz * forwardIn + rz * strafeIn) * droneSpeed * dt, -440, 585);
        const minDroneY = groundHeightAt(dronePos.x, dronePos.z, dronePos.y) + 1.5;
        dronePos.y = THREE.MathUtils.clamp(dronePos.y + ascendInput * 18.0 * dt, minDroneY, 190);
        avatar.group.visible = true;
        avatar.group.position.copy(playerPos);
        avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, false, false, false, false, false, 'none');
        car.update(dt, 0, 0, true, landmarks.colliders, false);
        kyivAudio.updateCarEngine(false, 0);
      } else if (isFlyingPlane || archZiplineTimer > 0 || candleDinnerTimer > 0 || usingTelescope) {
        car.setCompanionVisible(false);
        car.update(dt, 0, 0, true, landmarks.colliders, false);
        kyivAudio.updateCarEngine(false, 0);
        avatar.group.visible = !isFlyingPlane && perspectiveRef.current === 'third' && !usingTelescope;
        avatar.group.position.copy(playerPos);
        avatar.updateWalkAnimation(
          dt,
          0,
          yaw,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          candleDinnerTimer > 0,
          false,
          false,
          archZiplineTimer > 0,
          'none',
        );
      } else if (isDrivingCar) {
        let throttle = joy.pedalThrottle !== 0 ? joy.pedalThrottle : joy.y;
        let steer = -joy.x;
        if (keys['KeyW'] || keys['ArrowUp']) throttle += 1;
        if (keys['KeyS'] || keys['ArrowDown']) throttle -= 1;
        if (keys['KeyA'] || keys['ArrowLeft']) steer += 1;
        if (keys['KeyD'] || keys['ArrowRight']) steer -= 1;

        throttle = THREE.MathUtils.clamp(throttle, -1, 1);
        steer = THREE.MathUtils.clamp(steer, -1, 1);
        const handbrake = Boolean(keys['Space']);

        car.update(
          dt,
          throttle,
          steer,
          handbrake,
          landmarks.colliders,
          weatherMode === 'blizzard',
          settingsRef.current.carSpeedMult,
          settingsRef.current.carHandlingMode,
        );
        car.setCompanionVisible(nastya.isFollowing());
        playerPos.copy(car.position);
        avatar.group.visible = false;
        kyivAudio.updateCarEngine(true, Math.abs(car.speed));

        if (!pointerDown && Math.abs(car.speed) > 1.2) {
          driveCamOrbit = THREE.MathUtils.damp(driveCamOrbit, 0, 2.2, dt);
        }
      } else {
        car.setCompanionVisible(false);
        car.update(dt, 0, 0, true, landmarks.colliders, false);
        kyivAudio.updateCarEngine(false, 0);

        if (slideTimer > 0) {
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, true);
        } else if (ziplineTimer > 0 || skiJumpTimer > 0) {
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, false, false, false, false, true);
        } else if (isRidingCarousel) {
          yaw = landmarks.ext.getCarouselRiderSpot(elapsedTotal, _riderPos);
          playerPos.copy(_riderPos);
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, true);
        } else if (isRidingSled) {
          yaw = landmarks.ext.getSledRiderSpot(elapsedTotal, _riderPos);
          playerPos.copy(_riderPos);
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, false, true);
        } else if (isRidingAirboat) {
          let throttle = joy.y;
          let steer = -joy.x;
          if (keys['KeyW'] || keys['ArrowUp']) throttle += 1;
          if (keys['KeyS'] || keys['ArrowDown']) throttle -= 1;
          if (keys['KeyA'] || keys['ArrowLeft']) steer += 1;
          if (keys['KeyD'] || keys['ArrowRight']) steer -= 1;
          throttle = THREE.MathUtils.clamp(throttle, -1, 1);
          steer = THREE.MathUtils.clamp(steer, -1, 1);
          airboatSpeed = THREE.MathUtils.damp(airboatSpeed, throttle * 16.5, throttle !== 0 ? 4.2 : 2.2, dt);
          airboatYaw += steer * 2.1 * dt * (0.4 + Math.min(1, Math.abs(airboatSpeed) / 6));
          const ap = landmarks.ext.getAirboatPosition();
          const nx = THREE.MathUtils.clamp(ap.x - Math.sin(airboatYaw) * airboatSpeed * dt, 38.0, 145.5);
          const nz = THREE.MathUtils.clamp(ap.z - Math.cos(airboatYaw) * airboatSpeed * dt, -240.0, 248.0);
          landmarks.ext.setAirboatTransform(nx, nz, airboatYaw, airboatSpeed, dt);
          playerPos.set(nx, -2.14, nz);
          yaw = airboatYaw;
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.set(nx, -1.78, nz);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, false, true);
        } else if (isRidingShip) {
          if (!landmarks.extras.isSailingShip()) {
            isRidingShip = false;
            playerPos.set(52.0, 0, -18.0);
            if (nastya.isFollowing()) nastya.setPositionImmediate(53.0, 0, -17.5);
            showToast('Теплоход «Каштан» причалил обратно к Речвокзалу!');
          } else {
            yaw = landmarks.extras.getShipDeckSeatPos(_playerSitVec, _nastyaSitVec);
            playerPos.copy(_playerSitVec);
            avatar.group.visible = perspectiveRef.current === 'third';
            avatar.group.position.copy(playerPos);
            avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false);
          }
        } else if (isRidingSnowmobile) {
          let moveForward = joy.y;
          let moveStrafe = joy.x;
          if (keys['KeyW'] || keys['ArrowUp']) moveForward += 1;
          if (keys['KeyS'] || keys['ArrowDown']) moveForward -= 1;
          if (keys['KeyD'] || keys['ArrowRight']) moveStrafe += 1;
          if (keys['KeyA'] || keys['ArrowLeft']) moveStrafe -= 1;
          landmarks.extras.updateSnowmobile(dt, moveForward, moveStrafe, true);
          const sm = landmarks.extras.getSnowmobileState();
          playerPos.set(sm.x, sm.y + 0.12, sm.z);
          yaw = sm.yaw;
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, Math.abs(sm.speed), yaw, false, false, false, false, false, false, false, false, true);
        } else if (ridingBusIdx !== null) {
          yaw = landmarks.extras.getBusSeatPos(ridingBusIdx, _playerSitVec, _nastyaSitVec);
          playerPos.copy(_playerSitVec);
          avatar.group.visible = false;
        } else if (isRidingTram) {
          yaw = landmarks.extras.getTramSeatPos(_playerSitVec, _nastyaSitVec);
          playerPos.copy(_playerSitVec);
          avatar.group.visible = false;
        } else if (isRidingPushchaTram) {
          const tp = landmarks.newPlaces.getTramPose();
          playerPos.set(tp.x, tp.y + 1.2, tp.z);
          yaw = tp.yaw;
          avatar.group.visible = false;
        } else if (protasivLiftRideT >= 0) {
          protasivLiftRideT += (protasivLiftDir * dt) / 8.0;
          if (protasivLiftRideT >= 1.0) {
            protasivLiftRideT = -1;
            playerPos.set(-289.5, 22.1, -528.0);
            showToast('Добро пожаловать на вершину Протасова Яра!', 3.2);
          } else if (protasivLiftRideT <= 0.0) {
            protasivLiftRideT = -1;
            playerPos.set(-289.5, 0.15, -464.0);
            showToast('Вы спустились к нижней базе Протасова Яра!', 3.2);
          } else {
            const pose = landmarks.newPlaces.getProtasivRidePose(protasivLiftRideT);
            playerPos.set(pose.x, pose.y, pose.z);
            yaw = protasivLiftDir === 1 ? 0 : Math.PI;
            avatar.group.visible = perspectiveRef.current === 'third';
            avatar.group.position.copy(playerPos);
            avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, false, true);
          }
        } else if (sittingBenchSpot !== null) {
          const b = sittingBenchSpot;
          const sitOffX = nastya.isFollowing() ? Math.cos(b.yaw) * 0.44 : 0;
          const sitOffZ = nastya.isFollowing() ? -Math.sin(b.yaw) * 0.44 : 0;
          playerPos.set(b.x + sitOffX + Math.sin(b.yaw) * 0.08, b.y + 0.04, b.z + sitOffZ + Math.cos(b.yaw) * 0.08);
          yaw = b.yaw + Math.PI;
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, false, true);
        } else if (activeSwingIndex !== null) {
          const pumping = Boolean(
            keys['KeyW'] || keys['ArrowUp'] || keys['KeyS'] || keys['ArrowDown'] || Math.abs(joy.y) > 0.25,
          );
          landmarks.setActiveSwingIndex(activeSwingIndex, pumping);
          const riderYaw = landmarks.getSwingRiderSpot(activeSwingIndex, _riderPos);
          playerPos.set(_riderPos.x, Math.max(0.05, _riderPos.y - 0.14), _riderPos.z);
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, riderYaw, false, false, false, false, false, false, true);
        } else if (metroRideTimer > 0 || cinemaTimer > 0) {
          avatar.group.visible = perspectiveRef.current === 'third' && metroRideTimer <= 0;
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false);
        } else if (elevatorMoving || jkLiftMoving || outskirtsLiftMoving || nastyaLiftMoving || motherlandLiftMoving) {
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false);
        } else if (fishingTimer > 0) {
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, true, false);
        } else if (isRidingFunicular) {
          funicular.getRiderStandPosition(ridingCarIndex, _riderPos);
          playerPos.copy(_riderPos);
          avatar.group.visible = false;
        } else if (isRidingWheel) {
          landmarks.getGondolaRiderPosition(ridingGondolaIndex, _riderPos);
          playerPos.copy(_riderPos);
          avatar.group.visible = false;
        } else if (isSkatingLoop) {
          if (!landmarks.isInsideIceRink(playerPos)) {
            isSkatingLoop = false;
          } else {
            skateAngle += dt * 0.72;
            const atVdng = playerPos.z < 0;
            const cx = atVdng ? -174.0 : -14.5;
            const cz = atVdng ? -330.0 : 266.0;
            const rx = atVdng ? 6.8 : 3.4;
            const rz = atVdng ? 5.2 : 7.2;
            const nx = cx + Math.cos(skateAngle) * rx;
            const nz = cz + Math.sin(skateAngle) * rz;
            const dx = -Math.sin(skateAngle) * rx * 0.72;
            const dz = Math.cos(skateAngle) * rz * 0.72;
            playerPos.set(nx, 0.04, nz);
            yaw = Math.atan2(-dx, -dz);
            walkSpeed = Math.hypot(dx, dz);
            kyivAudio.playIceSkateGlide();
            avatar.group.visible = perspectiveRef.current === 'third';
            avatar.group.position.copy(playerPos);
            avatar.updateWalkAnimation(dt, walkSpeed, yaw, false, true, false, false);
          }
        } else {
          landmarks.extras.updateSnowmobile(dt, 0, 0, false);
          let moveForward = joy.y;
          let moveStrafe = joy.x;
          if (keys['KeyW'] || keys['ArrowUp']) moveForward += 1;
          if (keys['KeyS'] || keys['ArrowDown']) moveForward -= 1;
          if (keys['KeyD'] || keys['ArrowRight']) moveStrafe += 1;
          if (keys['KeyA'] || keys['ArrowLeft']) moveStrafe -= 1;

          const len = Math.hypot(moveForward, moveStrafe);
          if (len > 1) {
            moveForward /= len;
            moveStrafe /= len;
          }

          const sprinting = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || joy.sprint);
          const onIce = !isRidingBike && landmarks.isInsideIceRink(playerPos);
          const onVolodymyrSlope = playerPos.x >= -75 && playerPos.x <= -19 && playerPos.z >= 19 && playerPos.z <= 37;
          const onParkSlavySlope = playerPos.x >= 88 && playerPos.x <= 125 && playerPos.z >= -312 && playerPos.z <= -291;
          const activeSkiing = skiGearMode !== 'none' && !onIce && !isRidingBike;
          const walkMult = settingsRef.current.walkSpeedMult;
          const maxSpeed = (isRidingBike
            ? sprinting
              ? 12.2
              : 9.2
            : activeSkiing
              ? onVolodymyrSlope || onParkSlavySlope
                ? sprinting ? 17.5 : 13.5
                : sprinting ? 11.2 : 8.0
              : onIce
                ? sprinting
                  ? 9.4
                  : 6.4
                : sprinting
                  ? 8.2
                  : 4.8) * walkMult;

          _forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
          _right.set(Math.cos(yaw), 0, -Math.sin(yaw));

          let targetVx = (_forward.x * moveForward + _right.x * moveStrafe) * maxSpeed;
          let targetVz = (_forward.z * moveForward + _right.z * moveStrafe) * maxSpeed;
          if (activeSkiing && (onVolodymyrSlope || onParkSlavySlope) && moveForward >= -0.2) {
            targetVx += 4.2;
          }

          let vx = targetVx;
          let vz = targetVz;
          if (onIce || activeSkiing) {
            // Smooth low-friction ice skating or carving glide inertia!
            const dampRate = len > 0.1 ? (activeSkiing ? 2.6 : 3.5) : activeSkiing ? 1.8 : 1.4;
            iceVx = THREE.MathUtils.damp(iceVx, targetVx, dampRate, dt);
            iceVz = THREE.MathUtils.damp(iceVz, targetVz, dampRate, dt);
            vx = iceVx;
            vz = iceVz;
          } else {
            iceVx = 0;
            iceVz = 0;
          }
          walkSpeed = Math.hypot(vx, vz);
          skiSpeedKmh = activeSkiing ? Math.round(walkSpeed * 3.6) : 0;

          if (walkSpeed > 0.08) {
            const nextX = playerPos.x + vx * dt;
            const nextZ = playerPos.z + vz * dt;
            const resolved = resolvePlayerCollisions(
              nextX,
              nextZ,
              playerPos.y,
              landmarks.colliders,
            );
            playerPos.x = resolved.x;
            playerPos.z = resolved.z;
            if (isRidingBike) {
              // Quiet bike coasting sound handled on bell / mount
            } else if (activeSkiing) {
              kyivAudio.playSkiCarve();
              const gateHit = landmarks.ziplineAndSki.checkSkiGateHit(playerPos);
              if (gateHit) {
                skiGateScore += 1;
                money += 75;
                kyivAudio.playRaceBeep(false);
                showToast(`Слалом-ворота пройдены! (+75 ₴ · Всего: ${skiGateScore})`, 2.2);
              }
            } else if (onIce) kyivAudio.playIceSkateGlide();
            else kyivAudio.playFootstep(sprinting);
          }

          // Dynamic soft separation with Nastya so Nikita never clips through her
          if (Math.abs(playerPos.y - nastya.position.y) < 1.5 && kissTimer <= 0 && !holdingHands) {
            const ndx = playerPos.x - nastya.position.x;
            const ndz = playerPos.z - nastya.position.z;
            const nDist = Math.hypot(ndx, ndz);
            if (nDist > 0.001 && nDist < 0.78) {
              const push = (0.78 - nDist) * 0.55;
              playerPos.x += (ndx / nDist) * push;
              playerPos.z += (ndz / nDist) * push;
            }
          }

          const targetGroundY = groundHeightAt(playerPos.x, playerPos.z, playerPos.y);
          playerPos.y = THREE.MathUtils.damp(playerPos.y, targetGroundY, 14, dt);

          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          const moveAngle = walkSpeed > 0.2 ? Math.atan2(-vx, -vz) : yaw;
          const activeHandHold =
            holdingHands &&
            nastya.isFollowing() &&
            !isRidingBike &&
            !onIce &&
            !fightActive &&
            slideTimer <= 0;
          avatar.updateWalkAnimation(
            dt,
            walkSpeed,
            moveAngle,
            fightActive,
            onIce,
            false,
            isRidingBike,
            activeHandHold,
            false,
            false,
            false,
            false,
            isDancing,
            false,
            skiGearMode,
          );
        }
      }

      // 4. Nastya NPC (Companion Follow, Ride Along, Kiss, Romance & Fight AI)
      const distToNastya = Math.hypot(
        playerPos.x - nastya.position.x,
        playerPos.z - nastya.position.z,
      );
      if (fightActive && distToNastya > 20) {
        fightActive = false;
        nikitaHp = 100;
        fightOutcome = 'ongoing';
        nastya.stopFight();
      }

      let rideSpot: THREE.Vector3 | null = null;
      let benchSitData: { x: number; y: number; z: number; yaw: number } | null = null;
      if (nastya.isFollowing() && sittingBenchSpot !== null) {
        const b = sittingBenchSpot;
        benchSitData = {
          x: b.x - Math.cos(b.yaw) * 0.44 + Math.sin(b.yaw) * 0.08,
          y: b.y + 0.04,
          z: b.z + Math.sin(b.yaw) * 0.44 + Math.cos(b.yaw) * 0.08,
          yaw: b.yaw + Math.PI,
        };
      } else if (
        nastya.isFollowing() &&
        (isRidingFunicular ||
          isRidingWheel ||
          elevatorMoving ||
          jkLiftMoving ||
          outskirtsLiftMoving ||
          nastyaLiftMoving ||
          motherlandLiftMoving ||
          metroRideTimer > 0 ||
          isSkatingLoop ||
          cinemaTimer > 0 ||
          activeSwingIndex !== null ||
          isRidingShip ||
          isRidingSnowmobile ||
          ridingBusIdx !== null ||
          isRidingTram)
      ) {
        _nastyaRidePos.copy(playerPos);
        if (metroRideTimer > 0) {
          _metroSide.set(_metroRideForward.z, 0, -_metroRideForward.x).normalize();
          _nastyaRidePos.set(
            _metroRidePos.x - _metroRideForward.x * 1.15 - _metroSide.x * 0.72,
            _metroRidePos.y,
            _metroRidePos.z - _metroRideForward.z * 1.15 - _metroSide.z * 0.72,
          );
        } else if (isRidingShip) {
          _nastyaRidePos.copy(_nastyaSitVec);
        } else if (isRidingSnowmobile) {
          _nastyaRidePos.set(
            playerPos.x + Math.sin(yaw) * 0.55,
            playerPos.y + 0.08,
            playerPos.z + Math.cos(yaw) * 0.55,
          );
        } else if (ridingBusIdx !== null || isRidingTram) {
          _nastyaRidePos.copy(_nastyaSitVec);
        } else if (activeSwingIndex !== null) {
          _nastyaRidePos.set(playerPos.x - 1.9, 0, playerPos.z - 1.3);
        } else if (cinemaTimer > 0) {
          _nastyaRidePos.set(-38.6, 0, 264.8);
        } else if (isSkatingLoop) {
          _nastyaRidePos.set(
            -14.5 + Math.cos(skateAngle - 0.35) * 4.2,
            0.04,
            266 + Math.sin(skateAngle - 0.35) * 8.1,
          );
        } else if (elevatorMoving) {
          _nastyaRidePos.set(8.7, elevatorY, 111.75);
        } else if (jkLiftMoving) {
          _nastyaRidePos.set(-15.0, jkLiftY, 376.8);
        } else if (outskirtsLiftMoving) {
          _nastyaRidePos.set(-146.6, outskirtsLiftY, 502.8);
        } else if (nastyaLiftMoving) {
          _nastyaRidePos.set(-132.4, nastyaLiftY, -835.2);
        } else if (motherlandLiftMoving) {
          _nastyaRidePos.set(80.5, motherlandLiftY, -337.2);
        } else {
          _nastyaRidePos.x += isRidingWheel ? -0.35 : 0.45;
          _nastyaRidePos.z += isRidingWheel ? 0.25 : 0.35;
        }
        rideSpot = _nastyaRidePos;
      }

          rideSpot =
            isRidingCarousel || isRidingSled || isRidingAirboat
              ? _nastyaRidePos.set(playerPos.x + 0.85, playerPos.y, playerPos.z + 0.65)
              : rideSpot;

      if (archZiplineTimer > 0 && nastya.isFollowing()) {
        const zp = 1 - archZiplineTimer / 7.5;
        const zipPose = landmarks.ziplineAndSki.getZiplinePose(zp);
        rideSpot = _nastyaRidePos.copy(zipPose.nastyaPos);
      }

      const dinnerSitData =
        candleDinnerTimer > 0
          ? { x: -135.8, y: 90.0, z: 493.55, yaw: 0 }
          : null;
      const skatingTogetherNow =
        isSkatingLoop || (!isDrivingCar && !isRidingBike && landmarks.isInsideIceRink(playerPos));

      nastya.update(
        dt,
        elapsedTotal,
        playerPos,
        distToNastya < 5.5 && Math.abs(playerPos.y - nastya.position.y) < 2,
        fightActive && fightOutcome === 'ongoing',
        landmarks.colliders,
        () => {
          if (!fightActive || fightOutcome !== 'ongoing') return;
          const dmg = 9 + Math.floor(Math.random() * 5);
          nikitaHp = Math.max(0, nikitaHp - dmg);
          avatar.triggerHitRecoil();
          kyivAudio.playPunchSound(true);
          _impactOrigin.set(
            (playerPos.x + nastya.position.x) * 0.5,
            playerPos.y + 0.15,
            (playerPos.z + nastya.position.z) * 0.5,
          );
          impacts.spawnBurst(_impactOrigin);
          if (nikitaHp <= 0) {
            fightOutcome = 'nastya_won';
            fightResetTimer = 3.8;
          }
        },
        {
          hiddenInCar: (isDrivingCar || isFlyingHeli || isFlyingPlane || ridingBusIdx !== null || isRidingTram) && nastya.isFollowing(),
          rideSpot,
          sittingBench: benchSitData,
          sittingDinner: dinnerSitData,
          holdingHands:
            holdingHands &&
            nastya.isFollowing() &&
            !rideSpot &&
            !benchSitData &&
            !dinnerSitData &&
            !isRidingBike &&
            !isSkatingLoop &&
            slideTimer <= 0,
          playerYaw: yaw,
          isDancing,
          isSkating: skatingTogetherNow && nastya.isFollowing(),
          isAirbornePose: archZiplineTimer > 0,
        },
      );

      if (fightResetTimer > 0) {
        fightResetTimer -= dt;
        if (fightResetTimer <= 0) {
          fightActive = false;
          nikitaHp = 100;
          fightOutcome = 'ongoing';
          nastya.stopFight();
        }
      }

      if (romanceTimer > 0) {
        const prevTimer = romanceTimer;
        romanceTimer = Math.max(0, romanceTimer - dt);
        if (romanceTimer > 2 && Math.floor(prevTimer / 3.2) !== Math.floor(romanceTimer / 3.2)) {
          _heartOrigin.set(
            (playerPos.x + nastya.position.x) * 0.5,
            playerPos.y + 0.35,
            (playerPos.z + nastya.position.z) * 0.5,
          );
          hearts.spawnBurst(_heartOrigin);
        }
      }
      hearts.update(dt);
      impacts.update(dt);

      // 4b. Animated Landmarks & NPC Traffic / Pedestrians
      landmarks.newPlaces.setFireworksNightMode(tod === 'dusk' || tod === 'night');
      landmarks.updateAnimatedLandmarks(dt, playerPos, isDay);
      population.update(dt, playerPos, car.position);

      // 4b2. Living Expansion (pigeons, breath vapor, ЖК «Веселка» residents, dog «Снежок», football, gifts, Santa sleigh, night events)
      living.update(
        dt,
        elapsedTotal,
        playerPos,
        yaw,
        isDrivingCar ? Math.abs(car.speed) : walkSpeed,
        nastya.position,
        tod === 'dusk' || tod === 'night',
        weatherMode === 'blizzard',
        elevatorMoving || jkLiftMoving || outskirtsLiftMoving || nastyaLiftMoving || tvTowerLiftMoving,
        {
          onGoalScored: (goals) => {
            money += 50;
            kyivAudio.playGiftChime();
            showToast(`⚽ ГООООЛ во дворе ЖК «Веселка»! +50 ₴ (Счёт: ${goals})`, 3.4);
          },
          onBallKick: () => {
            kyivAudio.playKickSound();
          },
          onGuardGreet: () => {
            showToast('Охранник КПП: «Добро пожаловать в ЖК «Веселка», Никита!»', 3.0);
          },
        },
      );

      // Auto-collect secret gifts when walking right over them
      const touchGift = living.getNearbyGift(playerPos);
      if (touchGift && Math.hypot(playerPos.x - touchGift.x, playerPos.z - touchGift.z) < 1.35) {
        actionsRef.current?.collectNearbyGift();
      }

      // Nastya's living daily routine inside her 15F purple tower apartment when at home
      if (!nastya.isFollowing() && nastya.position.y >= 35.0 && nastya.position.z <= -820.0 && lastScheduleTod !== tod) {
        lastScheduleTod = tod;
        if (tod === 'morning') nastya.setPositionImmediate(-127.0, 39.0, -840.2); // coffee at kitchen
        else if (tod === 'day') nastya.setPositionImmediate(-121.0, 39.0, -833.5); // sunny vanity window
        else if (tod === 'dusk') nastya.setPositionImmediate(-124.5, 39.0, -834.0); // cozy sofa & TV
        else nastya.setPositionImmediate(-120.2, 39.0, -835.0); // by the Christmas tree
      }

      // Proactive Nastya SMS messages reacting to weather, time, driving & distance
      if (weatherMode === 'blizzard') {
        pushNastyaSms('blizzard', 'Ого, какая метель! Надевай шапку и заезжай ко мне на чай в фиолетовый дом ❄️☕');
      } else if (tod === 'night' && !nastya.isFollowing()) {
        pushNastyaSms('night_away', 'Ночью над Киевом летают сани Санты! Поехали смотреть с 15 этажа ✨');
      } else if (isDrivingCar && Math.abs(car.speed) * 3.6 > 65) {
        pushNastyaSms('speeding', 'Никита, полегче на поворотах! Я вижу, как ты гоняешь 😄');
      }
      if (!nastya.isFollowing() && distToNastya > 90) {
        awayFromNastyaTimer += dt;
        if (awayFromNastyaTimer > 75) {
          pushNastyaSms('miss_you', 'Где ты пропал? Я дома на 15 этаже ЖК «Веселка», заходи в гости 💜');
        }
      } else {
        awayFromNastyaTimer = 0;
      }

      // 4c. Location-aware District Ambient Audio
      ambientAudio.update(dt, playerPos.x, playerPos.z, soundEnabledRef.current);

      // 4d. Ice Drift / Snowmobile Neon Ring Challenge
      if (driftTimerActive) {
        driftTimerSec += dt;
      }
      if (isDrivingCar || isRidingSnowmobile) {
        const rx = isDrivingCar ? car.position.x : playerPos.x;
        const rz = isDrivingCar ? car.position.z : playerPos.z;
        if (landmarks.newPlaces.getDriftGateHit(rx, rz, driftGateIdx)) {
          if (driftGateIdx === 0) {
            driftTimerActive = true;
            driftTimerSec = 0;
            driftGateIdx = 1;
            showToast(`Дрифт-челендж розпочато! Ворота 1 / ${landmarks.newPlaces.driftGateCount}`, 2.4);
          } else if (driftGateIdx + 1 >= landmarks.newPlaces.driftGateCount) {
            const finalSec = driftTimerSec;
            driftTimerActive = false;
            driftGateIdx = 0;
            const isNewRecord = driftBestSec === null || finalSec < driftBestSec;
            if (isNewRecord) {
              driftBestSec = finalSec;
              try {
                localStorage.setItem('kyiv_drift_best_sec', finalSec.toFixed(2));
              } catch {
                // ignore storage errors
              }
            }
            ambientAudio.playFireworkPop();
            showToast(
              `Фініш! ${finalSec.toFixed(1)} с${isNewRecord ? ' — НОВИЙ РЕКОРД!' : ` (Рекорд: ${driftBestSec?.toFixed(1)} с)`}`,
              4.5,
            );
          } else {
            driftGateIdx += 1;
            showToast(`Ворота ${driftGateIdx} / ${landmarks.newPlaces.driftGateCount} · ${driftTimerSec.toFixed(1)} с`, 1.8);
          }
        }
      }

      const zone = getZoneInfo(playerPos.x, playerPos.y, playerPos.z);
      if (isRidingBike && zone.inInterior) {
        isRidingBike = false;
      }

      // 5. Camera Choreography
      landmarks.aviation.getPlaneWorldPos(_planeWorldPos);
      if (usingTelescope) {
        const tgt = TELESCOPE_TARGETS[telescopeTargetIdx];
        _desiredCamPos.set(-138.0, 91.55, 485.0);
        if (tgt.trackPlane) {
          _desiredLookAt.copy(_planeWorldPos);
        } else if (tgt.pos) {
          _desiredLookAt.set(tgt.pos[0], tgt.pos[1], tgt.pos[2]);
        }
      } else if (isFlyingPlane) {
        const pose = landmarks.aviation.getFlightPoseAt(planeFlightDir, planeFlightProgress, _planeRidePos);
        if (planeCabinView) {
          _planeEuler.set(pose.pitch, pose.yaw, pose.roll, 'YXZ');
          _planeQuat.setFromEuler(_planeEuler);
          const camLocalX = 0.28;
          const camLocalY = 2.9;
          const camLocalZ = -1.45;
          const lookAngle = -Math.PI * 0.38 + driveCamOrbit;
          const lx = -Math.sin(lookAngle) * Math.cos(pitch);
          const ly = Math.sin(pitch);
          const lz = -Math.cos(lookAngle) * Math.cos(pitch);
          _planeCamOff.set(camLocalX, camLocalY, camLocalZ).applyQuaternion(_planeQuat);
          _planeLookOff.set(camLocalX + lx * 10, camLocalY + ly * 10, camLocalZ + lz * 10).applyQuaternion(_planeQuat);
          _desiredCamPos.copy(_planeRidePos).add(_planeCamOff);
          _desiredLookAt.copy(_planeRidePos).add(_planeLookOff);
        } else {
          const fx = -Math.sin(pose.yaw + driveCamOrbit);
          const fz = -Math.cos(pose.yaw + driveCamOrbit);
          _desiredCamPos.set(
            _planeRidePos.x - fx * 25.0,
            _planeRidePos.y + 8.0 - Math.sin(pitch) * 6.0,
            _planeRidePos.z - fz * 25.0,
          );
          _desiredLookAt.set(_planeRidePos.x + fx * 6.0, _planeRidePos.y + 2.0, _planeRidePos.z + fz * 6.0);
        }
      } else if (candleDinnerTimer > 0) {
        _desiredCamPos.set(-132.4, 92.2, 494.6);
        _desiredLookAt.set(-135.8, 91.05, 494.55);
      } else if (isFlyingHeli) {
        const camYaw = yaw + driveCamOrbit;
        const fx = -Math.sin(camYaw);
        const fz = -Math.cos(camYaw);
        _desiredCamPos.set(
          playerPos.x - fx * 11.5,
          playerPos.y + 4.4 - Math.sin(pitch) * 4.5,
          playerPos.z - fz * 11.5,
        );
        _desiredLookAt.set(
          playerPos.x + fx * 6.0,
          playerPos.y + 1.0,
          playerPos.z + fz * 6.0,
        );
      } else if (isDroneMode) {
        const lookDirX = -Math.sin(yaw) * Math.cos(pitch);
        const lookDirY = Math.sin(pitch);
        const lookDirZ = -Math.cos(yaw) * Math.cos(pitch);
        _desiredCamPos.copy(dronePos);
        _desiredLookAt.set(
          dronePos.x + lookDirX * 14,
          dronePos.y + lookDirY * 14,
          dronePos.z + lookDirZ * 14,
        );
      } else if (isDrivingCar) {
        const camYaw = car.heading + driveCamOrbit;
        const chaseDist = 7.4;
        const fx = -Math.sin(camYaw);
        const fz = -Math.cos(camYaw);
        _desiredCamPos.set(
          car.position.x - fx * chaseDist,
          car.position.y + 3.05 - Math.sin(pitch) * 2.5,
          car.position.z - fz * chaseDist,
        );
        _desiredLookAt.set(
          car.position.x + fx * 4.5,
          car.position.y + 1.25,
          car.position.z + fz * 4.5,
        );
      } else if (ridingBusIdx !== null || isRidingTram || isRidingPushchaTram) {
        const chaseDist = 11.2;
        const fx = -Math.sin(yaw + driveCamOrbit);
        const fz = -Math.cos(yaw + driveCamOrbit);
        _desiredCamPos.set(
          playerPos.x - fx * chaseDist,
          3.95 - Math.sin(pitch) * 2.5,
          playerPos.z - fz * chaseDist,
        );
        _desiredLookAt.set(playerPos.x + fx * 4.0, 1.85, playerPos.z + fz * 4.0);
      } else if (protasivLiftRideT >= 0) {
        const backDir = protasivLiftDir === 1 ? 1 : -1;
        _desiredCamPos.set(playerPos.x - 2.6, playerPos.y + 3.1, playerPos.z + backDir * 8.4);
        _desiredLookAt.set(playerPos.x + 12.0, playerPos.y + 1.0, playerPos.z - backDir * 14.0);
      } else {
        const lookDirX = -Math.sin(yaw) * Math.cos(pitch);
        const lookDirY = Math.sin(pitch);
        const lookDirZ = -Math.cos(yaw) * Math.cos(pitch);

        if (
          perspectiveRef.current === 'first' ||
          isRidingFunicular ||
          isRidingWheel ||
          metroRideTimer > 0
        ) {
          const eyeY =
            playerPos.y +
            (metroRideTimer > 0
              ? 1.56
              : isRidingWheel
                ? 1.05
                : activeSwingIndex !== null || sittingBenchSpot !== null
                  ? 1.18
                  : 1.65);
          _desiredCamPos.set(playerPos.x, eyeY, playerPos.z);
          _desiredLookAt.set(
            playerPos.x + lookDirX * 10,
            eyeY + lookDirY * 10,
            playerPos.z + lookDirZ * 10,
          );
        } else {
          const camDist =
            metroRideTimer > 0
              ? 2.15
              : motherlandLiftMoving
                ? 1.85
                : elevatorMoving || jkLiftMoving || outskirtsLiftMoving || nastyaLiftMoving || tvTowerLiftMoving
                  ? 2.8
                  : isRidingShip || archZiplineTimer > 0
                    ? 8.0
                    : zone.inInterior
                      ? 2.55
                      : zone.onBankRooftop
                        ? 4.3
                        : 5.2;
          const camBaseHeight = metroRideTimer > 0 ? 1.68 : isRidingShip ? 3.4 : zone.inInterior ? 1.88 : 2.2;
          const rawCamX = playerPos.x - lookDirX * camDist;
          const rawCamZ = playerPos.z - lookDirZ * camDist;
          const camGround =
            metroRideTimer > 0 || elevatorMoving || jkLiftMoving || outskirtsLiftMoving || nastyaLiftMoving || tvTowerLiftMoving || motherlandLiftMoving || isRidingShip || archZiplineTimer > 0
              ? playerPos.y - 0.5
              : groundHeightAt(rawCamX, rawCamZ, playerPos.y);
          const rawCamY = Math.max(
            camGround + 0.85,
            playerPos.y + camBaseHeight - lookDirY * camDist * 0.65,
          );
          _desiredCamPos.set(rawCamX, rawCamY, rawCamZ);
          _desiredLookAt.set(playerPos.x, playerPos.y + 1.45, playerPos.z);
        }
      }

      const camLambda =
        isFlyingPlane && planeCabinView
          ? 28
          : isRidingFunicular || isRidingWheel || ridingBusIdx !== null || isRidingTram
            ? 20
            : isDrivingCar
              ? 10
              : 14;
      _smoothCamPos.x = THREE.MathUtils.damp(_smoothCamPos.x, _desiredCamPos.x, camLambda, dt);
      _smoothCamPos.y = THREE.MathUtils.damp(_smoothCamPos.y, _desiredCamPos.y, camLambda, dt);
      _smoothCamPos.z = THREE.MathUtils.damp(_smoothCamPos.z, _desiredCamPos.z, camLambda, dt);

      _smoothLookAt.x = THREE.MathUtils.damp(_smoothLookAt.x, _desiredLookAt.x, camLambda, dt);
      _smoothLookAt.y = THREE.MathUtils.damp(_smoothLookAt.y, _desiredLookAt.y, camLambda, dt);
      _smoothLookAt.z = THREE.MathUtils.damp(_smoothLookAt.z, _desiredLookAt.z, camLambda, dt);

      camera.position.copy(_smoothCamPos);
      camera.lookAt(_smoothLookAt);

      const targetFov = usingTelescope
        ? 14
        : photoMode
          ? photoFov
          : isDrivingCar
            ? 62 + Math.min(8, Math.abs(car.speed) * 0.45)
            : 62;
      const targetFar =
        usingTelescope || isFlyingPlane || isFlyingHeli || isFlyingBalloon || isParachuting || archZiplineTimer > 0 || (isDroneMode && dronePos.y > 55)
          ? 2400
          : altitudeRefY >= 16
            ? 1150
            : 920;
      if (Math.abs(camera.far - targetFar) > 10) {
        camera.far = targetFar;
        camera.updateProjectionMatrix();
      }
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 8, dt);
        camera.updateProjectionMatrix();
      }

      // 6. Snowfall
      snowfall.update(dt, playerPos);

      // 6b. Distance-based detail culling for small remaining static props
      sceneOpt.update(camera.position);

      // 7. Render
      renderer.render(scene, camera);

      // 8. Throttled HUD updates (125ms)
      const now = performance.now();
      if (now - lastHudEmit > 125) {
        lastHudEmit = now;
        const nearCar =
          isRidingFunicular || isDrivingCar || isRidingWheel || metroRideTimer > 0
            ? null
            : funicular.getNearestCarAtStation(playerPos.x, playerPos.y, playerPos.z);
        const distMetro = Math.hypot(playerPos.x - 34.0, playerPos.z - 12.5);
        const distAuto = Math.hypot(
          playerPos.x - car.position.x,
          playerPos.z - car.position.z,
        );
        const distWheel = Math.hypot(
          playerPos.x - landmarks.wheelBoardingPos.x,
          playerPos.z - landmarks.wheelBoardingPos.z,
        );
        const activeShop =
          !isDrivingCar && !isRidingFunicular && !isRidingWheel && !fightActive
            ? landmarks.getNearbyShop(playerPos)
            : null;
        const nearTrain =
          !isDrivingCar && !isRidingFunicular && !isRidingWheel && metroRideTimer <= 0
            ? landmarks.getNearMetroTrain(playerPos)
            : null;
        const nearNastyaNow =
          !isDrivingCar &&
          !isRidingFunicular &&
          !isRidingWheel &&
          distToNastya < 4.5 &&
          Math.abs(playerPos.y - nastya.position.y) < 2;
        const canKiss =
          zone.onBankRooftop &&
          nastya.isFollowing() &&
          nearNastyaNow &&
          !fightActive;

        const nextQuest = quests.find((q) => !q.completed);
        let activeQuestTarget: [number, number] | null = nextQuest ? nextQuest.target : null;
        if (nextQuest?.id === 'q_companion' && nastya.isFollowing()) {
          activeQuestTarget = [car.position.x, car.position.z];
        } else if (nextQuest?.id === 'q_trukhaniv_cinema' && watchedCinema) {
          activeQuestTarget = [182, 14];
        } else if (nextQuest?.id === 'q_trukhaniv_fish_bike' && fishCaughtCount > 0) {
          activeQuestTarget = [173.5, 8.2];
        } else if (nextQuest?.id === 'q_south_fair_port' && visitedFair) {
          activeQuestTarget = [57.0, -18];
        } else if (nextQuest?.id === 'q_hands_arch') {
          activeQuestTarget = holdingHands ? [-89, -86] : [nastya.position.x, nastya.position.z];
        } else if (nextQuest?.id === 'q_city_gems' && visitedConservatory) {
          activeQuestTarget = [-37, 219];
        }

        const nearBankElevator =
          !isDrivingCar &&
          !isRidingFunicular &&
          !isRidingWheel &&
          metroRideTimer <= 0 &&
          landmarks.isNearBankElevator(playerPos);

        const onIceRinkNow = !isDrivingCar && !isRidingBike && landmarks.isInsideIceRink(playerPos);
        const nearCinemaNow = !isDrivingCar && landmarks.isNearCinemaScreen(playerPos);
        const nearFishingNow = !isDrivingCar && !isRidingBike && landmarks.isNearFishingSpot(playerPos);
        const nearBikeRackNow = !isDrivingCar && landmarks.isNearBikeRack(playerPos);
        const nearCampfireNow = !isDrivingCar && landmarks.isNearCampfire(playerPos);
        const nearWorkoutNow = !isDrivingCar && !isRidingBike && landmarks.isNearWorkout(playerPos);
        const nearSwingNow =
          !isDrivingCar &&
          !isRidingFunicular &&
          !isRidingWheel &&
          !isRidingBike &&
          activeSwingIndex === null &&
          landmarks.getNearestSwingIndex(playerPos) !== null;
        const nearHotTubNow = !isDrivingCar && !isRidingBike && landmarks.isNearHotTub(playerPos);
        const nearSnowSlideNow = !isDrivingCar && !isRidingBike && landmarks.isNearSnowSlide(playerPos);
        const nearSnowballNow = !isDrivingCar && !isRidingBike && landmarks.isNearSnowballBooth(playerPos);
        const nearRaceNow = landmarks.isNearRaceStart(playerPos);

        const nearShipWheelNow = !isDrivingCar && landmarks.extras.isNearShipWheel(playerPos);
        const nearSnowmobileNow = !isDrivingCar && !isRidingSnowmobile && landmarks.extras.isNearSnowmobile(playerPos);
        const nearBusIdx = !isDrivingCar && ridingBusIdx === null ? landmarks.extras.getNearBusIndex(playerPos) : null;
        const nearTramNow = !isDrivingCar && !isRidingTram && landmarks.extras.isNearTram(playerPos);
        const nearFireworksNow = !isDrivingCar && landmarks.extras.isNearFireworks(playerPos);
        const nearBenchNow = !isDrivingCar && sittingBenchSpot === null && landmarks.extras.getNearestBench(playerPos) !== null;
        const snowmanSpotIdx = !isDrivingCar ? landmarks.extras.getNearestSnowmanSpot(playerPos) : null;
        const nearMemorialBellNow = !isDrivingCar && landmarks.isNearMemorialBell(playerPos);
        const nearSophiaBellNow = !isDrivingCar && landmarks.ext.isNearSophiaBell(playerPos);
        const nearPlanetariumNow = !isDrivingCar && landmarks.isNearPlanetarium(playerPos);
        const nearDeliveryCounterNow =
          !deliveryActive &&
          activeShop !== null &&
          (activeShop.shopId === 'podil_kava' || activeShop.shopId === 'bakery' || activeShop.shopId === 'maidan_gifts' || activeShop.shopId === 'conservatory_cafe');
        const nearDeliveryDropoffNow =
          deliveryActive &&
          Math.hypot(playerPos.x - deliveryDropoff[0], playerPos.z - deliveryDropoff[2]) < 4.8 &&
          Math.abs(playerPos.y - deliveryDropoff[1]) < 2.2;

        landmarks.extras.getShipWorldCenter(_shipWorld);

        if (deliveryActive) {
          activeQuestTarget = [deliveryDropoff[0], deliveryDropoff[2]];
        } else if (taxiActive) {
          activeQuestTarget = taxiDestPos;
        }

        const nearHotelLiftNow = !isDrivingCar && landmarks.ext.isNearHotelLift(playerPos);
        const nearMaidanStageNow = !isDrivingCar && landmarks.ext.isNearMaidanStage(playerPos);
        const nearFountainToggleNow = !isDrivingCar && landmarks.ext.isNearFountainToggle(playerPos);
        const nearCarouselNow = !isDrivingCar && !isRidingCarousel && landmarks.ext.isNearCarousel(playerPos);
        const nearPhotoBoothNow = !isDrivingCar && landmarks.ext.isNearPhotoBooth(playerPos);
        const nearDartBoothNow = !isDrivingCar && landmarks.ext.isNearDartBooth(playerPos);
        const nearZiplineNow = !isDrivingCar && ziplineTimer <= 0 && landmarks.ext.isNearZipline(playerPos);
        const nearSkiJumpNow = !isDrivingCar && skiJumpTimer <= 0 && landmarks.ext.isNearSkiJump(playerPos);
        const nearHuskyPaddockNow = !isDrivingCar && landmarks.ext.isNearHuskyPaddock(playerPos);
        const nearSledNow = !isDrivingCar && !isRidingSled && landmarks.ext.isNearSled(playerPos);
        const nearAirboatNow = !isDrivingCar && !isRidingAirboat && landmarks.ext.isNearAirboat(playerPos);
        const nearDeerFeederNow = !isDrivingCar && landmarks.ext.isNearDeerFeeder(playerPos);
        const nearHockeyPuckNow = !isDrivingCar && landmarks.ext.isNearHockeyPuck(playerPos);
        const nearMazeChestNow = !isDrivingCar && !mazeChestOpened && landmarks.ext.isNearMazeChest(playerPos);
        const taxiAvailableNow =
          isDrivingCar &&
          !taxiActive &&
          TAXI_STOPS.some((s) => Math.hypot(car.position.x - s.pos[0], car.position.z - s.pos[1]) < 8.5);

        if (customMapTarget) {
          const distToPin = Math.hypot(
            (isDroneMode ? dronePos.x : playerPos.x) - customMapTarget[0],
            (isDroneMode ? dronePos.z : playerPos.z) - customMapTarget[1],
          );
          if (distToPin < 8.5) {
            customMapTarget = null;
            showToast('Вы прибыли к GPS-метке!', 2.6);
          } else {
            activeQuestTarget = customMapTarget;
          }
        }

        const inPodilApartmentNow =
          playerPos.y >= 15.0 &&
          playerPos.x >= -18.5 &&
          playerPos.x <= 4.5 &&
          playerPos.z >= 365.5 &&
          playerPos.z <= 386.5 &&
          !isFlyingHeli &&
          !isDroneMode;
        const inOutskirtsApartmentNow =
          playerPos.y >= 85.0 &&
          playerPos.x >= -151.0 &&
          playerPos.x <= -125.0 &&
          playerPos.z >= 484.0 &&
          playerPos.z <= 514.0 &&
          !isFlyingHeli &&
          !isDroneMode;
        const inOutskirtsGarageNow =
          playerPos.y < -2.2 &&
          playerPos.x >= -172.0 &&
          playerPos.x <= -112.0 &&
          playerPos.z >= 480.0 &&
          playerPos.z <= 526.0 &&
          !isFlyingHeli &&
          !isDroneMode;
        const nearGarageBayNow =
          !isDrivingCar && playerPos.y < -2.2 ? landmarks.outskirts.getNearbyGarageCarBay(playerPos) : null;
        const nearBalconyTelescopeNow =
          !isDrivingCar && !usingTelescope && landmarks.outskirts.isNearBalconyTelescope(playerPos);
        const nearCandleDinnerNow =
          !isDrivingCar && candleDinnerTimer <= 0 && landmarks.outskirts.isNearCandleDinner(playerPos);
        const nearArchZiplineNow =
          !isDrivingCar && archZiplineTimer <= 0 && landmarks.ziplineAndSki.isNearArchZipline(playerPos);
        const nearSkiBoothNow = !isDrivingCar ? landmarks.ziplineAndSki.getNearSkiBooth(playerPos) : null;
        const nearAirportGateNow =
          !isDrivingCar && !isFlyingPlane ? landmarks.aviation.getNearAirportGate(playerPos) : null;
        landmarks.aviation.getPlaneWorldPos(_planeWorldPos);
        const planePoseNow = isFlyingPlane
          ? landmarks.aviation.getFlightPoseAt(planeFlightDir, planeFlightProgress, _planeRidePos)
          : null;
        const nastyaMoodNow = getNastyaMoodLabel(
          nastyaOutfit,
          nastya.getGift(),
          wearingSunglasses,
          nastyaAffection,
        );
        const inNastyaApartmentNow =
          playerPos.y >= 36.0 &&
          playerPos.y <= 44.0 &&
          playerPos.x >= -135.5 &&
          playerPos.x <= -116.5 &&
          playerPos.z >= -844.0 &&
          playerPos.z <= -828.0 &&
          !isFlyingHeli &&
          !isDroneMode;
        const inApartmentNow = inPodilApartmentNow || inOutskirtsApartmentNow || inNastyaApartmentNow;
        const heliPosNow = landmarks.aerial.getHeliPosition();

        hudCallbackRef.current({
          zoneName: isFlyingPlane
            ? `Рейс ${planeFlightDir === 'iev_to_kbp' ? 'IEV → KBP' : 'KBP → IEV'} (${Math.max(0, Math.round(_planeWorldPos.y))} м)`
            : archZiplineTimer > 0
              ? 'Троллей над Днепром · Арка Свободи → Труханів'
              : usingTelescope
                ? `Телескоп · ${TELESCOPE_TARGETS[telescopeTargetIdx].label}`
                : inOutskirtsGarageNow
                  ? 'Подземный паркинг B1 · ЖК «Київські Пагорби»'
                  : isFlyingHeli
                    ? `Полёт · Вертолёт «Київ Sky» (${Math.max(0, Math.round(heliPosNow.y))} м)`
                    : isDroneMode
                      ? `Дрон над Киевом (${Math.round(dronePos.y)} м)`
                      : isRidingAirboat
                        ? 'Аэроглиссер · Замёрзший Днепр'
                        : isRidingSled
                          ? 'Упряжка хаски · Труханів'
                          : isRidingCarousel
                            ? 'Карусель · Майдан Незалежності'
                            : ziplineTimer > 0
                              ? 'Зиплайн · Труханів острів'
                              : skiJumpTimer > 0
                                ? 'Снежный трамплин · Труханів'
                                : isRidingShip
                                  ? 'Круиз · Теплоход «Каштан»'
                                  : isRidingSnowmobile
                                    ? 'Снегоход · Замёрзший Днепр'
                                    : ridingBusIdx !== null
                                      ? landmarks.extras.getBusRouteLabel(ridingBusIdx)
                                      : isRidingTram
                                        ? 'Новогодний трамвай № 14'
                                        : sittingBenchSpot !== null
                                          ? 'На скамейке · Отдых'
                                          : activeSwingIndex !== null
                                            ? 'На качелях · Отдых'
                                            : slideTimer > 0
                                              ? 'Тюбинг-горка · Різдвяний ярмарок'
                                              : cinemaTimer > 0
                                                ? 'Киносеанс · Кінотеатр «Жовтень»'
                                                : metroRideTimer > 0
                                                  ? `Метро в пути → ${metroDestLabel ?? ''}`
                                                  : tvTowerLiftMoving
                                                    ? `Стеклянный лифт Телевежі → ${tvTowerFloor === 1 ? '1 эт.' : `${tvTowerFloor} м`}`
                                                    : outskirtsLiftMoving
                                                      ? `Скоростной лифт ЖК «Київські Пагорби» → ${outskirtsFloor === -1 ? 'B1' : `${outskirtsFloor} эт.`}`
                                                      : motherlandLiftMoving
                                                        ? 'Лифт на щит Батьківщини-Мати'
                                                        : elevatorMoving
                                                          ? `Лифт УкрСиббанка → ${elevatorCurrentFloor} эт.`
                                                          : isRidingWheel
                                                            ? 'На колесе обозрения'
                                                            : isRidingFunicular
                                                              ? 'В вагоне фуникулёра'
                                                              : isRidingBike
                                                                ? 'На велосипеде · Труханів острів'
                                                                : zone.name,
          elevationMeters: zone.elevation,
          funicularT: funicular.t,
          funicularPhase: funicular.phase,
          isRidingFunicular,
          ridingCarIndex,
          canBoardCar: nearCar,
          isDrivingCar,
          canEnterCar:
            !isDrivingCar &&
            !isRidingFunicular &&
            !isRidingWheel &&
            !isRidingBike &&
            !isRidingSnowmobile &&
            !isRidingShip &&
            ridingBusIdx === null &&
            !isRidingTram &&
            activeSwingIndex === null &&
            !elevatorMoving &&
            !jkLiftMoving &&
            !outskirtsLiftMoving &&
            !tvTowerLiftMoving &&
            metroRideTimer <= 0 &&
            cinemaTimer <= 0 &&
            distAuto < 5.2 &&
            Math.abs(playerPos.y - car.position.y) < 2.2,
          carSpeedKmh: Math.round(Math.abs(car.speed) * 3.6),
          radioStationIdx,
          radioStationName: RADIO_STATIONS[radioStationIdx],
          headlightMode: car.getHeadlightMode(),
          fuelPct: Math.round(car.getFuelPct()),
          carPaintId: car.getPaintId(),
          carModel: car.getCarModel(),
          carTuning: car.getTuning(),
          nearGasStation: landmarks.isNearGasStation(playerPos),
          arrivedAtWork: zone.atWork,
          nearBankElevator,
          elevatorFloor: playerPos.y > 24 ? 6 : playerPos.y > 3.2 ? 2 : 1,
          elevatorMoving,
          nearMetro: distMetro < 6.5,
          nearMetroTrain: nearTrain,
          isRidingMetro: metroRideTimer > 0,
          metroSecondsLeft: Math.ceil(metroRideTimer),
          metroDestLabel,
          nearNastya: nearNastyaNow,
          nastyaFollowing: nastya.isFollowing(),
          holdingHands: holdingHands && nastya.isFollowing(),
          nastyaGift: nastya.getGift(),
          onBankRooftop: zone.onBankRooftop,
          canKissNastya: canKiss,
          kissActive: kissTimer > 0,
          romanceActive: romanceTimer > 0,
          fightActive,
          nikitaHp,
          nastyaHp: nastya.getHp(),
          fightOutcome,
          nearWheel:
            !isDrivingCar &&
            !isRidingFunicular &&
            !isRidingWheel &&
            distWheel < 7.5 &&
            playerPos.y < 2,
          isRidingWheel,
          onIceRink: onIceRinkNow,
          isSkatingLoop,
          nearCinemaScreen: nearCinemaNow,
          watchingCinema: cinemaTimer > 0,
          cinemaSecondsLeft: Math.ceil(cinemaTimer),
          nearFishingSpot: nearFishingNow,
          isFishing: fishingTimer > 0,
          fishingSecondsLeft: Math.ceil(fishingTimer),
          fishCaughtCount,
          nearBikeRack: nearBikeRackNow,
          isRidingBike,
          nearCampfire: nearCampfireNow,
          nearWorkout: nearWorkoutNow,
          nearSwing: nearSwingNow,
          isSwinging: activeSwingIndex !== null,
          nearHotTub: nearHotTubNow,
          nearSnowSlide: nearSnowSlideNow,
          isSlidingTube: slideTimer > 0,
          nearSnowballBooth: nearSnowballNow,
          snowballScore,
          nearRaceStart: nearRaceNow,
          raceActive,
          raceCheckpoint,
          raceTotalCheckpoints: RACE_GATES_Z.length,
          raceElapsedSec: Number(raceElapsedSec.toFixed(1)),
          nearShipWheel: nearShipWheelNow,
          isSailingShip: landmarks.extras.isSailingShip(),
          shipVoyageSecLeft: landmarks.extras.getShipVoyageSecLeft(),
          nearSnowmobile: nearSnowmobileNow,
          isRidingSnowmobile,
          nearBus: nearBusIdx !== null,
          isRidingBus: ridingBusIdx !== null,
          busRouteLabel:
            ridingBusIdx !== null
              ? landmarks.extras.getBusRouteLabel(ridingBusIdx)
              : nearBusIdx !== null
                ? landmarks.extras.getBusRouteLabel(nearBusIdx)
                : null,
          nearTram: nearTramNow,
          isRidingTram,
          nearFireworks: nearFireworksNow,
          nearBench: nearBenchNow,
          isSittingBench: sittingBenchSpot !== null,
          nearSnowmanSpot: snowmanSpotIdx !== null,
          snowmanStage: snowmanSpotIdx !== null ? landmarks.extras.getSnowmanStage(snowmanSpotIdx) : 0,
          nearMemorialBell: nearMemorialBellNow,
          nearSophiaBell: nearSophiaBellNow,
          nearPlanetarium: nearPlanetariumNow,
          starShowActive: starShowUiTimer > 0,
          nearDeliveryCounter: nearDeliveryCounterNow,
          deliveryActive,
          deliveryLabel,
          deliverySecondsLeft: Math.ceil(deliveryTimer),
          nearDeliveryDropoff: nearDeliveryDropoffNow,
          nearHotelLift: nearHotelLiftNow,
          hotelBalconyFloor: nearHotelLiftNow
            ? playerPos.y > 10.6
              ? 3
              : playerPos.y > 6.4
                ? 2
                : 1
            : hotelBalconyFloor,
          nearMaidanStage: nearMaidanStageNow,
          concertPlaying,
          isDancing,
          nearFountainToggle: nearFountainToggleNow,
          fountainModeLabel: landmarks.ext.getFountainModeLabel(),
          nearCarousel: nearCarouselNow,
          isRidingCarousel,
          nearPhotoBooth: nearPhotoBoothNow,
          nearDartBooth: nearDartBoothNow,
          dartScore,
          nearZipline: nearZiplineNow,
          isZiplining: ziplineTimer > 0,
          nearSkiJump: nearSkiJumpNow,
          isSkiJumping: skiJumpTimer > 0,
          nearHuskyPaddock: nearHuskyPaddockNow,
          nearSled: nearSledNow,
          isRidingSled,
          nearAirboat: nearAirboatNow,
          isRidingAirboat,
          nearDeerFeeder: nearDeerFeederNow,
          nearHockeyPuck: nearHockeyPuckNow,
          hockeyGoals,
          nearMazeChest: nearMazeChestNow,
          mazeChestOpened,
          taxiAvailable: taxiAvailableNow,
          taxiActive,
          taxiDestLabel,
          taxiSecondsLeft: Math.ceil(taxiTimer),
          nikitaOutfit,
          nastyaOutfit,
          wearingSunglasses,
          weatherMode,
          nearMailbox: !isDrivingCar && landmarks.grand.isNearMailbox(playerPos),
          stampedCount: stampedIds.size,
          totalStamps: STAMP_ZONES.length,
          nearJkLift: !isDrivingCar && !jkLiftMoving && landmarks.grand.isNearJkLift(playerPos),
          jkFloor: playerPos.y > 21.5 ? 3 : playerPos.y > 14.5 ? 2 : jkFloor,
          jkLiftMoving,
          nearOutskirtsLift: !isDrivingCar && !outskirtsLiftMoving && landmarks.outskirts.isNearLift(playerPos),
          outskirtsFloor:
            playerPos.y < -2.5
              ? -1
              : playerPos.y >= 85.0
                ? 30
                : playerPos.y >= 40.0
                  ? 15
                  : playerPos.y < 3.5
                    ? 1
                    : outskirtsFloor,
          outskirtsLiftMoving,
          nearNastyaLift: !isDrivingCar && !nastyaLiftMoving && landmarks.rainbowJk.isNearNastyaLift(playerPos),
          nastyaFloor: playerPos.y >= 20.0 ? 15 : 1,
          nastyaLiftMoving,
          nearTvTowerLift: !isDrivingCar && !tvTowerLiftMoving && landmarks.aviation.isNearTvLift(playerPos),
          tvTowerFloor:
            playerPos.y >= 86.0
              ? 92
              : playerPos.y >= 44.0
                ? 50
                : playerPos.y < 3.5
                  ? 1
                  : tvTowerFloor,
          tvTowerLiftMoving,
          inOutskirtsGarage: inOutskirtsGarageNow,
          ownedCars: [...ownedCars],
          activeGarageCarId,
          nearGarageCarBay: nearGarageBayNow
            ? (ownedCars.find((c) => c.id === nearGarageBayNow.id) ?? null)
            : null,
          nearBalconyTelescope: nearBalconyTelescopeNow,
          usingTelescope,
          candleDinnerActive: candleDinnerActive || candleDinnerTimer > 0,
          nearCandleDinner: nearCandleDinnerNow,
          nearArchZipline: nearArchZiplineNow,
          isRidingArchZipline: archZiplineTimer > 0,
          nearSkiSlope: nearSkiBoothNow,
          skiGearMode,
          skiGateScore,
          skiSpeedKmh,
          nearAirportBoard: nearAirportGateNow,
          isFlyingPlane,
          planeStage: planePoseNow ? planePoseNow.stage : landmarks.aviation.getAmbientStage(),
          planeAltitudeM: Math.max(0, Math.round(_planeWorldPos.y)),
          planeSpeedKmh: isFlyingPlane
            ? planeFlightProgress < 0.14
              ? 280
              : planeFlightProgress > 0.84
                ? 240
                : 640
            : landmarks.aviation.getAmbientStage() === 'parked_iev' || landmarks.aviation.getAmbientStage() === 'parked_kbp'
              ? 0
              : 580,
          planeRouteLabel:
            planeFlightDir === 'iev_to_kbp'
              ? 'Жуляны (IEV) → Бориспіль (KBP)'
              : 'Бориспіль (KBP) → Жуляны (IEV)',
          planeX: _planeWorldPos.x,
          planeZ: _planeWorldPos.z,
          nastyaMood: nastyaMoodNow,
          nastyaAffection,
          nastyaDialog,
          nearTuningGarage: landmarks.grand.isNearTuningGarage(playerPos),
          nearStadiumPenalty: !isDrivingCar && landmarks.grand.isNearStadiumPenalty(playerPos),
          penaltyGoals,
          nearLavraBinocular: !isDrivingCar && landmarks.grand.isNearLavraBinocular(playerPos),
          nearArchBinocular: !isDrivingCar && landmarks.isNearArchBinocular(playerPos),
          nearMotherlandLift: !isDrivingCar && !motherlandLiftMoving && landmarks.grand.isNearMotherlandLift(playerPos),
          motherlandShieldUp: playerPos.y >= 42.0,
          motherlandLiftMoving,
          nearIceTrackStart: landmarks.grand.isNearIceTrackStart(playerPos),
          iceRaceActive,
          iceLapSec: Number(iceLapSec.toFixed(1)),
          iceBestLapSec,
          nearHydroparkGym: !isDrivingCar && landmarks.grand.isNearHydroparkGym(playerPos),
          photoMode,
          photoFilter,
          photoFov,
          inInterior: zone.inInterior || inOutskirtsGarageNow,
          inApartment: inApartmentNow,
          inOutskirtsApartment: inOutskirtsApartmentNow,
          inNastyaApartment: inNastyaApartmentNow,
          apartmentState,
          isFlyingHeli,
          canBoardHeli:
            !isFlyingHeli &&
            !isDroneMode &&
            !isDrivingCar &&
            !isRidingFunicular &&
            !isRidingWheel &&
            metroRideTimer <= 0 &&
            landmarks.aerial.isNearHeli(playerPos),
          heliAltitudeM: Math.max(0, Math.round(heliPosNow.y)),
          heliSpeedKmh: landmarks.aerial.getHeliSpeedKmh(),
          heliX: heliPosNow.x,
          heliZ: heliPosNow.z,
          isDroneMode,
          droneAltitudeM: Math.round(dronePos.y),
          fps: Math.round(smoothedFps),
          customMapTarget,
          money,
          hungerPct: Math.round(hungerPct),
          consumingKind,
          consumingLabel,
          activeShop,
          lastConsumeMessage,
          playerX: isDroneMode ? dronePos.x : playerPos.x,
          playerZ: isDroneMode ? dronePos.z : playerPos.z,
          playerYaw: isDrivingCar ? car.heading : yaw,
          carX: car.position.x,
          carZ: car.position.z,
          nastyaX: nastya.position.x,
          nastyaZ: nastya.position.z,
          shipX: _shipWorld.x,
          shipZ: _shipWorld.z,
          quests: quests.map((q) => ({
            id: q.id,
            title: q.title,
            reward: q.reward,
            completed: q.completed,
          })),
          activeQuestTarget,
          webglError: false,
          autoTimeCycle,
          dateSubtitle,
          isParachuting,
          canParachute: !isParachuting && !isFlyingBalloon && (playerPos.y >= 16.0 || isFlyingHeli),
          isFlyingBalloon,
          canBoardBalloon: !isFlyingBalloon && !isParachuting && landmarks.newPlaces.isNearBalloonPad(playerPos),
          balloonAltitudeM: Math.round(balloonY),
          nearGlobusActivity: landmarks.ext.getNearGlobusActivity(playerPos),
          arcadeScore,
          bowlingStrikes,
          nearIntercityBoard: !isRidingIntercity && landmarks.aerial.isNearIntercityBoard(playerPos),
          isRidingIntercity,
          nearKaraoke: landmarks.newPlaces.isNearKaraoke(playerPos),
          karaokeScore,
          nearBilliard: landmarks.newPlaces.isNearBilliard(playerPos),
          billiardScore,
          nearFlowerShop: landmarks.newPlaces.isNearFlowerShop(playerPos),
          nearTsumLift: landmarks.newPlaces.isNearTsumLift(playerPos),
          tsumFloor,
          savedPhotos,
          phoneMessages,
          footballGoals: living.getFootballGoals(),
          nearFootballCourt: !isDrivingCar && living.isNearFootballCourt(playerPos),
          nearPetDog: !isDrivingCar && living.isNearDog(playerPos),
          dogFollowing: living.isDogFollowing(),
          giftsFound: living.getCollectedGiftIds().length,
          giftsTotal: KYIV_SECRET_GIFTS.length,
          nearGiftLabel: living.getNearbyGift(playerPos)?.label ?? null,
        });
      }
      tickErrorCount = 0;
      } catch (err) {
        tickErrorCount += 1;
        console.error('[KyivViewport] Render tick error:', err);
        if (tickErrorCount >= 3) {
          disposed = true;
          emitErrorHud();
          return;
        }
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      saveProgress();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      actionsRef.current = null;
      kyivAudio.updateFunicularHum(0, false);
      kyivAudio.updateCarEngine(false, 0);
      kyivAudio.updateHelicopterRotor(false, 0);
      kyivAudio.stopRomanticSong();
      kyivAudio.stopCarRadio();
      kyivAudio.stopCinemaShow();
      kyivAudio.stopConcertMusic();

      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      sceneOpt.dispose();
      scene.remove(destRing);
      destRingGeo.dispose();
      destRingMat.dispose();
      population.dispose();
      living.dispose();
      ambientAudio.dispose();
      impacts.dispose();
      hearts.dispose();
      nastya.dispose();
      car.dispose();
      snowfall.dispose();
      avatar.dispose();
      funicular.dispose();
      landmarks.dispose();
      terrain.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [actionsRef, joystickRef]);

  return <div ref={mountRef} className="w-full h-full relative cursor-grab active:cursor-grabbing" />;
}
