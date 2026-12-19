import { useCallback, useEffect, useRef, useState } from 'react';
import { KyivViewport, type ViewportActions } from './components/KyivViewport';
import { ControlDock } from './components/ControlDock';
import { SettingsModal } from './components/SettingsModal';
import { CityMapModal } from './components/CityMapModal';
import { MetroMapModal } from './components/MetroMapModal';
import { SmartphoneModal } from './components/SmartphoneModal';
import { Smartphone } from 'lucide-react';
import { kyivAudio, RADIO_STATIONS } from './audio/kyivAudio';
import {
  DEFAULT_GAME_SETTINGS,
  type CameraPerspective,
  type CarTuningState,
  type GameSettings,
  type LocationId,
  type MetroStationId,
  type PhotoFilterId,
  type SceneHudState,
  type SkiGearMode,
  type TimeOfDay,
} from './types/scene';

const SETTINGS_STORAGE_KEY = 'kyiv_settings_v1';

function loadInitialSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_GAME_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return { ...DEFAULT_GAME_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_GAME_SETTINGS;
  }
}

const INITIAL_HUD: SceneHudState = {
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
  planeRouteLabel: 'Жуляны (IEV) → Бориспіль (KBP)',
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
  nearNastyaLift: false,
  nastyaFloor: 1,
  nastyaLiftMoving: false,
  inNastyaApartment: false,
  apartmentState: {
    tvOn: true,
    fireplaceOn: true,
    lightsOn: true,
    decorTheme: 'classic',
  },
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
  playerX: -7,
  playerZ: 373.8,
  playerYaw: 0,
  carX: -4.8,
  carZ: 25.0,
  nastyaX: 14.8,
  nastyaZ: 2.4,
  shipX: 58,
  shipZ: -18,
  quests: [],
  activeQuestTarget: [14.8, 2.4],
  webglError: false,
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
  giftsTotal: 8,
  nearGiftLabel: null,
};

export default function App() {
  const [hud, setHud] = useState<SceneHudState>(INITIAL_HUD);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('dusk');
  const [perspective, setPerspective] = useState<CameraPerspective>('third');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(loadInitialSettings);
  const [showSettings, setShowSettings] = useState(false);
  const [showCityMap, setShowCityMap] = useState(false);
  const [showMetroMap, setShowMetroMap] = useState(false);
  const [showPhone, setShowPhone] = useState(false);

  const joystickRef = useRef({ x: 0, y: 0, sprint: false, pedalThrottle: 0 });
  const actionsRef = useRef<ViewportActions | null>(null);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Escape') {
        setShowSettings(false);
        setShowCityMap(false);
        setShowMetroMap(false);
        setShowPhone(false);
        return;
      }
      if (e.code === 'KeyU') {
        setShowPhone((v) => !v);
        return;
      }
      if (e.code === 'KeyM') {
        setShowCityMap((v) => !v);
        return;
      }
      if (e.code === 'KeyC' || e.code === 'KeyV') {
        setPerspective((p) => (p === 'first' ? 'third' : 'first'));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      kyivAudio.dispose();
    };
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      kyivAudio.setEnabled(next);
      return next;
    });
  }, []);

  const handleTeleport = useCallback((id: LocationId) => {
    actionsRef.current?.teleportTo(id);
  }, []);

  const handleToggleRide = useCallback(() => {
    actionsRef.current?.toggleRideFunicular();
  }, []);

  const handleCallFunicular = useCallback(() => {
    actionsRef.current?.triggerFunicularRun();
  }, []);

  const handleToggleCar = useCallback(() => {
    actionsRef.current?.toggleDriveCar();
  }, []);

  const handleCycleRadio = useCallback(() => {
    actionsRef.current?.cycleCarRadio();
  }, []);

  const handleCycleHeadlights = useCallback(() => {
    actionsRef.current?.cycleHeadlights();
  }, []);

  const handleRefuelCar = useCallback(() => {
    actionsRef.current?.refuelCar();
  }, []);

  const handlePaintCar = useCallback((paintId: string) => {
    actionsRef.current?.paintCar(paintId);
  }, []);

  const handleSetCarTuning = useCallback((next: CarTuningState) => {
    actionsRef.current?.setCarTuning(next);
  }, []);

  const handleToggleWheel = useCallback(() => {
    actionsRef.current?.toggleRideWheel();
  }, []);

  const handleRideMetroTrain = useCallback((dest?: MetroStationId) => {
    actionsRef.current?.rideMetroTrain(dest);
  }, []);

  const handleSelectElevatorFloor = useCallback((floor: 1 | 2 | 6) => {
    actionsRef.current?.selectBankElevatorFloor(floor);
  }, []);

  const handleInteractNastya = useCallback(() => {
    actionsRef.current?.interactWithNastya();
  }, []);

  const handleToggleFollowNastya = useCallback(() => {
    actionsRef.current?.toggleFollowNastya();
  }, []);

  const handleKissNastya = useCallback(() => {
    actionsRef.current?.kissNastya();
  }, []);

  const handleDismissRomance = useCallback(() => {
    actionsRef.current?.dismissRomance();
  }, []);

  const handleStartFight = useCallback(() => {
    actionsRef.current?.startFightWithNastya();
  }, []);

  const handlePunchNastya = useCallback(() => {
    actionsRef.current?.punchNastya();
  }, []);

  const handleStopFight = useCallback(() => {
    actionsRef.current?.stopFightWithNastya();
  }, []);

  const handleBuyShopItem = useCallback((itemId: string) => {
    actionsRef.current?.buyShopItem(itemId);
  }, []);

  const handleToggleSkateLoop = useCallback(() => {
    actionsRef.current?.toggleSkateLoop();
  }, []);

  const handleStartCinemaShow = useCallback(() => {
    actionsRef.current?.startCinemaShow();
  }, []);

  const handleStopCinemaShow = useCallback(() => {
    actionsRef.current?.stopCinemaShow();
  }, []);

  const handleStartFishing = useCallback(() => {
    actionsRef.current?.startFishing();
  }, []);

  const handleToggleRideBike = useCallback(() => {
    actionsRef.current?.toggleRideBike();
  }, []);

  const handleRingBikeBell = useCallback(() => {
    actionsRef.current?.ringBikeBell();
  }, []);

  const handleWarmAtCampfire = useCallback(() => {
    actionsRef.current?.warmAtCampfire();
  }, []);

  const handleDoIslandWorkout = useCallback(() => {
    actionsRef.current?.doIslandWorkout();
  }, []);

  const handleToggleHoldHands = useCallback(() => {
    actionsRef.current?.toggleHoldHands();
  }, []);

  const handleStartSnowSlide = useCallback(() => {
    actionsRef.current?.startSnowSlide();
  }, []);

  const handleThrowSnowball = useCallback(() => {
    actionsRef.current?.throwSnowball();
  }, []);

  const handleStartWaterfrontRace = useCallback(() => {
    actionsRef.current?.startWaterfrontRace();
  }, []);

  const handleToggleSwing = useCallback(() => {
    actionsRef.current?.toggleSwing();
  }, []);

  const handleUseHotTub = useCallback(() => {
    actionsRef.current?.useHotTub();
  }, []);

  const handleToggleShipCruise = useCallback(() => {
    actionsRef.current?.toggleShipCruise();
  }, []);

  const handleToggleSnowmobile = useCallback(() => {
    actionsRef.current?.toggleSnowmobile();
  }, []);

  const handleToggleBus = useCallback(() => {
    actionsRef.current?.toggleBus();
  }, []);

  const handleToggleTram = useCallback(() => {
    actionsRef.current?.toggleTram();
  }, []);

  const handleLaunchFirework = useCallback(() => {
    actionsRef.current?.launchFirework();
  }, []);

  const handleToggleSitBench = useCallback(() => {
    actionsRef.current?.toggleSitBench();
  }, []);

  const handleBuildSnowmanStep = useCallback(() => {
    actionsRef.current?.buildSnowmanStep();
  }, []);

  const handleRingMemorialBell = useCallback(() => {
    actionsRef.current?.ringMemorialBell();
  }, []);

  const handleRingSophiaBell = useCallback(() => {
    actionsRef.current?.ringSophiaBell();
  }, []);

  const handleTriggerStarShow = useCallback(() => {
    actionsRef.current?.triggerStarShow();
  }, []);

  const handleAcceptDelivery = useCallback(() => {
    actionsRef.current?.acceptDelivery();
  }, []);

  const handleCompleteDelivery = useCallback(() => {
    actionsRef.current?.completeDelivery();
  }, []);

  const handleToggleHotelLift = useCallback(() => {
    actionsRef.current?.toggleHotelLift();
  }, []);

  const handleToggleConcert = useCallback(() => {
    actionsRef.current?.toggleConcert();
  }, []);

  const handleToggleDance = useCallback(() => {
    actionsRef.current?.toggleDance();
  }, []);

  const handleToggleFountain = useCallback(() => {
    actionsRef.current?.toggleFountain();
  }, []);

  const handleToggleCarousel = useCallback(() => {
    actionsRef.current?.toggleCarousel();
  }, []);

  const handleTakeBoothPhoto = useCallback(() => {
    actionsRef.current?.takeBoothPhoto();
  }, []);

  const handleThrowDart = useCallback(() => {
    actionsRef.current?.throwDart();
  }, []);

  const handleStartZipline = useCallback(() => {
    actionsRef.current?.startZipline();
  }, []);

  const handleStartSkiJump = useCallback(() => {
    actionsRef.current?.startSkiJump();
  }, []);

  const handlePetHuskies = useCallback(() => {
    actionsRef.current?.petHuskies();
  }, []);

  const handleToggleSled = useCallback(() => {
    actionsRef.current?.toggleSled();
  }, []);

  const handleToggleAirboat = useCallback(() => {
    actionsRef.current?.toggleAirboat();
  }, []);

  const handleFeedDeer = useCallback(() => {
    actionsRef.current?.feedDeer();
  }, []);

  const handleShootPuck = useCallback(() => {
    actionsRef.current?.shootPuck();
  }, []);

  const handleOpenMazeChest = useCallback(() => {
    actionsRef.current?.openMazeChest();
  }, []);

  const handleToggleTaxiJob = useCallback(() => {
    actionsRef.current?.toggleTaxiJob();
  }, []);

  const handleCycleWeather = useCallback(() => {
    actionsRef.current?.cycleWeather();
  }, []);

  const handleSelectJkFloor = useCallback((floor: 1 | 2 | 3) => {
    actionsRef.current?.selectJkElevatorFloor(floor);
  }, []);

  const handleSelectOutskirtsFloor = useCallback((floor: -1 | 1 | 15 | 30) => {
    actionsRef.current?.selectOutskirtsElevatorFloor(floor);
  }, []);
  const handleSelectNastyaFloor = useCallback((floor: 1 | 15) => {
    actionsRef.current?.selectNastyaElevatorFloor(floor);
  }, []);

  const handleSelectTvTowerFloor = useCallback((floor: 1 | 50 | 92) => {
    actionsRef.current?.selectTvTowerElevatorFloor(floor);
  }, []);

  const handleSelectGarageCar = useCallback((carId?: string) => {
    actionsRef.current?.selectGarageCar(carId);
  }, []);

  const handleToggleBalconyTelescope = useCallback(() => {
    actionsRef.current?.toggleBalconyTelescope();
  }, []);

  const handleCycleTelescopeTarget = useCallback(() => {
    actionsRef.current?.cycleTelescopeTarget();
  }, []);

  const handleStartCandleDinner = useCallback(() => {
    actionsRef.current?.startCandleDinner();
  }, []);

  const handleOpenNastyaDialog = useCallback(() => {
    actionsRef.current?.openNastyaDialog();
  }, []);

  const handleChooseNastyaDialogOption = useCallback((optionId: string) => {
    actionsRef.current?.chooseNastyaDialogOption(optionId);
  }, []);

  const handleCloseNastyaDialog = useCallback(() => {
    actionsRef.current?.closeNastyaDialog();
  }, []);

  const handleStartArchZipline = useCallback(() => {
    actionsRef.current?.startArchZipline();
  }, []);

  const handleToggleSkiGear = useCallback((mode?: SkiGearMode) => {
    actionsRef.current?.toggleSkiGear(mode);
  }, []);

  const handleBoardPassengerPlane = useCallback(() => {
    actionsRef.current?.boardPassengerPlane();
  }, []);

  const handleTogglePlaneCamera = useCallback(() => {
    actionsRef.current?.togglePlaneCamera();
  }, []);

  const handleShootPenalty = useCallback(() => {
    actionsRef.current?.shootPenalty();
  }, []);

  const handleUseLavraBinocular = useCallback(() => {
    actionsRef.current?.useLavraBinocular();
  }, []);

  const handleUseArchBinocular = useCallback(() => {
    actionsRef.current?.useArchBinocular();
  }, []);

  const handleToggleMotherlandLift = useCallback(() => {
    actionsRef.current?.toggleMotherlandLift();
  }, []);

  const handleToggleIceRace = useCallback(() => {
    actionsRef.current?.toggleIceRace();
  }, []);

  const handleUseHydroparkGym = useCallback(() => {
    actionsRef.current?.useHydroparkGym();
  }, []);

  const handleUseMailbox = useCallback(() => {
    actionsRef.current?.useMailbox();
  }, []);

  const handleTogglePhotoMode = useCallback(() => {
    actionsRef.current?.togglePhotoMode();
  }, []);

  const handleSetPhotoFilter = useCallback((filter: PhotoFilterId) => {
    actionsRef.current?.setPhotoFilter(filter);
  }, []);

  const handleSetPhotoFov = useCallback((fov: number) => {
    actionsRef.current?.setPhotoFov(fov);
  }, []);

  const handleCapturePostcard = useCallback(() => {
    actionsRef.current?.capturePostcard();
  }, []);

  const handleToggleFlyHeli = useCallback(() => {
    actionsRef.current?.toggleFlyHeli();
  }, []);

  const handleToggleDroneMode = useCallback(() => {
    actionsRef.current?.toggleDroneMode();
  }, []);

  const handleSetVerticalInput = useCallback((v: number) => {
    actionsRef.current?.setVerticalInput(v);
  }, []);

  const handleToggleAptTv = useCallback(() => {
    actionsRef.current?.toggleAptTv();
  }, []);

  const handleTriggerSkyShow = useCallback(() => {
    actionsRef.current?.triggerSkyShow();
  }, []);

  const handleToggleAptFireplace = useCallback(() => {
    actionsRef.current?.toggleAptFireplace();
  }, []);

  const handleToggleAptLights = useCallback(() => {
    actionsRef.current?.toggleAptLights();
  }, []);

  const handleCycleAptTheme = useCallback(() => {
    actionsRef.current?.cycleAptTheme();
  }, []);

  const handleSleepInApartment = useCallback(() => {
    actionsRef.current?.sleepInApartment();
  }, []);

  const handleInviteNastyaHome = useCallback(() => {
    actionsRef.current?.inviteNastyaHome();
  }, []);

  const handleSetCustomMapTarget = useCallback((target: [number, number] | null) => {
    actionsRef.current?.setCustomMapTarget(target);
  }, []);

  const handleClearWaypoint = useCallback(() => {
    actionsRef.current?.setCustomMapTarget(null);
  }, []);

  const handleResetProgress = useCallback(() => {
    actionsRef.current?.resetProgress();
  }, []);

  const photoFilterClass =
    hud.photoMode && hud.photoFilter === 'film'
      ? 'contrast-110 saturate-125'
      : hud.photoMode && hud.photoFilter === 'golden'
        ? 'sepia-[0.24] saturate-150 brightness-105'
        : hud.photoMode && hud.photoFilter === 'vintage'
          ? 'sepia-[0.45] contrast-110 brightness-95'
          : '';

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#0b1320]">
      {hud.webglError ? (
        <div className="flex flex-col items-center justify-center w-full h-full p-6 text-center bg-gradient-to-b from-[#0b1322] to-[#1a2b44]">
          <h1 className="font-display text-3xl font-bold text-slate-100 mb-2">
            Зимний Киев · Почтовая площадь
          </h1>
          <p className="text-sm text-slate-300 max-w-md">
            Для отображения 3D-сцены требуется активный контекст WebGL. Попробуйте перезагрузить страницу или включить аппаратное ускорение в браузере.
          </p>
        </div>
      ) : (
        <div className={`w-full h-full ${photoFilterClass}`}>
          <KyivViewport
            timeOfDay={timeOfDay}
            perspective={perspective}
            soundEnabled={soundEnabled}
            settings={settings}
            onRequestTimeOfDayChange={setTimeOfDay}
            joystickRef={joystickRef}
            actionsRef={actionsRef}
            onHudUpdate={setHud}
          />
        </div>
      )}

      <ControlDock
        hud={hud}
        timeOfDay={timeOfDay}
        perspective={perspective}
        soundEnabled={soundEnabled}
        joystickRef={joystickRef}
        onToggleTimeOfDay={() =>
          setTimeOfDay((t) =>
            t === 'morning' ? 'day' : t === 'day' ? 'dusk' : t === 'dusk' ? 'night' : 'morning',
          )
        }
        onTogglePerspective={() =>
          setPerspective((p) => (p === 'first' ? 'third' : 'first'))
        }
        onToggleSound={handleToggleSound}
        onTeleport={handleTeleport}
        onToggleRide={handleToggleRide}
        onCallFunicular={handleCallFunicular}
        onToggleCar={handleToggleCar}
        onCycleRadio={handleCycleRadio}
        onCycleHeadlights={handleCycleHeadlights}
        onRefuelCar={handleRefuelCar}
        onPaintCar={handlePaintCar}
        onSetCarTuning={handleSetCarTuning}
        onToggleWheel={handleToggleWheel}
        onRideMetroTrain={handleRideMetroTrain}
        onSelectElevatorFloor={handleSelectElevatorFloor}
        onInteractNastya={handleInteractNastya}
        onToggleFollowNastya={handleToggleFollowNastya}
        onKissNastya={handleKissNastya}
        onDismissRomance={handleDismissRomance}
        onStartFight={handleStartFight}
        onPunchNastya={handlePunchNastya}
        onStopFight={handleStopFight}
        onBuyShopItem={handleBuyShopItem}
        onToggleSkateLoop={handleToggleSkateLoop}
        onStartCinemaShow={handleStartCinemaShow}
        onStopCinemaShow={handleStopCinemaShow}
        onStartFishing={handleStartFishing}
        onToggleRideBike={handleToggleRideBike}
        onRingBikeBell={handleRingBikeBell}
        onWarmAtCampfire={handleWarmAtCampfire}
        onDoIslandWorkout={handleDoIslandWorkout}
        onToggleHoldHands={handleToggleHoldHands}
        onStartSnowSlide={handleStartSnowSlide}
        onThrowSnowball={handleThrowSnowball}
        onStartWaterfrontRace={handleStartWaterfrontRace}
        onToggleSwing={handleToggleSwing}
        onUseHotTub={handleUseHotTub}
        onToggleShipCruise={handleToggleShipCruise}
        onToggleSnowmobile={handleToggleSnowmobile}
        onToggleBus={handleToggleBus}
        onToggleTram={handleToggleTram}
        onLaunchFirework={handleLaunchFirework}
        onToggleSitBench={handleToggleSitBench}
        onBuildSnowmanStep={handleBuildSnowmanStep}
        onRingMemorialBell={handleRingMemorialBell}
        onRingSophiaBell={handleRingSophiaBell}
        onTriggerStarShow={handleTriggerStarShow}
        onAcceptDelivery={handleAcceptDelivery}
        onCompleteDelivery={handleCompleteDelivery}
        onToggleHotelLift={handleToggleHotelLift}
        onToggleConcert={handleToggleConcert}
        onToggleDance={handleToggleDance}
        onToggleFountain={handleToggleFountain}
        onToggleCarousel={handleToggleCarousel}
        onTakeBoothPhoto={handleTakeBoothPhoto}
        onThrowDart={handleThrowDart}
        onStartZipline={handleStartZipline}
        onStartSkiJump={handleStartSkiJump}
        onPetHuskies={handlePetHuskies}
        onToggleSled={handleToggleSled}
        onToggleAirboat={handleToggleAirboat}
        onFeedDeer={handleFeedDeer}
        onShootPuck={handleShootPuck}
        onOpenMazeChest={handleOpenMazeChest}
        onToggleTaxiJob={handleToggleTaxiJob}
        onCycleWeather={handleCycleWeather}
        onSelectJkFloor={handleSelectJkFloor}
        onSelectOutskirtsFloor={handleSelectOutskirtsFloor}
        onSelectNastyaFloor={handleSelectNastyaFloor}
        onSelectTvTowerFloor={handleSelectTvTowerFloor}
        onSelectGarageCar={handleSelectGarageCar}
        onToggleBalconyTelescope={handleToggleBalconyTelescope}
        onCycleTelescopeTarget={handleCycleTelescopeTarget}
        onStartCandleDinner={handleStartCandleDinner}
        onOpenNastyaDialog={handleOpenNastyaDialog}
        onChooseNastyaDialogOption={handleChooseNastyaDialogOption}
        onCloseNastyaDialog={handleCloseNastyaDialog}
        onStartArchZipline={handleStartArchZipline}
        onToggleSkiGear={handleToggleSkiGear}
        onBoardPassengerPlane={handleBoardPassengerPlane}
        onTogglePlaneCamera={handleTogglePlaneCamera}
        onShootPenalty={handleShootPenalty}
        onUseLavraBinocular={handleUseLavraBinocular}
        onUseArchBinocular={handleUseArchBinocular}
        onToggleMotherlandLift={handleToggleMotherlandLift}
        onToggleIceRace={handleToggleIceRace}
        onUseHydroparkGym={handleUseHydroparkGym}
        onUseMailbox={handleUseMailbox}
        onTogglePhotoMode={handleTogglePhotoMode}
        onSetPhotoFilter={handleSetPhotoFilter}
        onSetPhotoFov={handleSetPhotoFov}
        onCapturePostcard={handleCapturePostcard}
        settings={settings}
        onOpenSettings={() => setShowSettings(true)}
        onOpenCityMap={() => setShowCityMap(true)}
        onOpenMetroMap={() => setShowMetroMap(true)}
        onToggleFlyHeli={handleToggleFlyHeli}
        onToggleDroneMode={handleToggleDroneMode}
        onSetVerticalInput={handleSetVerticalInput}
        onToggleAptTv={handleToggleAptTv}
        onToggleAptFireplace={handleToggleAptFireplace}
        onToggleAptLights={handleToggleAptLights}
        onCycleAptTheme={handleCycleAptTheme}
        onSleepInApartment={handleSleepInApartment}
        onInviteNastyaHome={handleInviteNastyaHome}
        onClearWaypoint={handleClearWaypoint}
        onTriggerSkyShow={handleTriggerSkyShow}
        onTogglePetDog={() => actionsRef.current?.togglePetDog()}
        onKickFootball={() => actionsRef.current?.kickFootball()}
        onCollectGift={() => actionsRef.current?.collectNearbyGift()}
      />

      <SettingsModal
        open={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onResetProgress={handleResetProgress}
        money={hud.money}
        completedQuests={hud.quests.filter((q) => q.completed).length}
        totalQuests={hud.quests.length}
        stampedCount={hud.stampedCount}
        totalStamps={hud.totalStamps}
      />

      <CityMapModal
        open={showCityMap}
        onClose={() => setShowCityMap(false)}
        playerX={hud.playerX}
        playerZ={hud.playerZ}
        playerYaw={hud.playerYaw}
        carX={hud.carX}
        carZ={hud.carZ}
        heliX={hud.heliX}
        heliZ={hud.heliZ}
        planeX={hud.planeX}
        planeZ={hud.planeZ}
        nastyaX={hud.nastyaX}
        nastyaZ={hud.nastyaZ}
        activeQuestTarget={hud.activeQuestTarget}
        customMapTarget={hud.customMapTarget}
        onTeleport={handleTeleport}
        onSetWaypoint={handleSetCustomMapTarget}
      />

      <MetroMapModal
        open={showMetroMap}
        onClose={() => setShowMetroMap(false)}
        currentStation={hud.nearMetroTrain}
        isRidingMetro={hud.isRidingMetro}
        onRideMetroTrain={handleRideMetroTrain}
        onTeleportStation={handleTeleport}
      />

      <SmartphoneModal
        open={showPhone}
        onClose={() => setShowPhone(false)}
        hud={hud}
        timeOfDay={timeOfDay}
        onSetTimeOfDay={setTimeOfDay}
        onToggleAutoTimeCycle={() => actionsRef.current?.toggleAutoTimeCycle()}
        onSetWeatherMode={() => actionsRef.current?.cycleWeather()}
        onSendPhoneMessage={(txt) => actionsRef.current?.sendPhoneMessage(txt)}
        onInviteNastyaDate={() => actionsRef.current?.inviteNastyaHome()}
        onCallTaxi={(dest) => actionsRef.current?.teleportTo(dest)}
        onOpenCityMap={() => setShowCityMap(true)}
        onOpenMetroMap={() => setShowMetroMap(true)}
        onTakeSnapshot={() => actionsRef.current?.takePhoneSnapshot()}
      />

      {/* Quick Smartphone Trigger Button */}
      <button
        type="button"
        onClick={() => setShowPhone(true)}
        className="fixed right-3 top-20 z-30 flex items-center gap-1.5 rounded-xl border border-sky-400/40 bg-slate-900/90 px-3 py-2 text-xs font-bold text-white shadow-lg hover:bg-slate-800 cursor-pointer"
        title="Смартфон Никиты (U)"
      >
        <Smartphone className="h-4 w-4 text-sky-400" />
        <span className="hidden sm:inline">Телефон (U)</span>
      </button>

      {/* Date Voiceover Subtitle Bar */}
      {hud.dateSubtitle && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-30 max-w-lg -translate-x-1/2 rounded-2xl border border-amber-400/40 bg-slate-950/90 px-4 py-2 text-center shadow-xl">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
            {hud.dateSubtitle.speaker}
          </div>
          <div className="text-xs font-medium text-white sm:text-sm">{hud.dateSubtitle.text}</div>
        </div>
      )}

      {/* Contextual Action Buttons for New Activities */}
      <div className="fixed bottom-28 right-3 z-30 flex flex-col gap-2">
        {(hud.canParachute || hud.isParachuting) && (
          <button
            type="button"
            onClick={() => actionsRef.current?.toggleParachute()}
            className="rounded-xl border border-sky-400/50 bg-sky-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg hover:bg-sky-500 cursor-pointer"
          >
            {hud.isParachuting ? 'Сложить парашют' : '🪂 Прыжок с парашютом'}
          </button>
        )}
        {(hud.canBoardBalloon || hud.isFlyingBalloon) && (
          <button
            type="button"
            onClick={() => actionsRef.current?.toggleBalloonFlight()}
            className="rounded-xl border border-amber-400/50 bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-lg hover:bg-amber-400 cursor-pointer"
          >
            {hud.isFlyingBalloon
              ? `Посадка (${hud.balloonAltitudeM} м)`
              : '🎈 Лететь на воздушном шаре'}
          </button>
        )}
        {hud.nearGlobusActivity && (
          <button
            type="button"
            onClick={() => actionsRef.current?.triggerGlobusActivity()}
            className="rounded-xl border border-pink-400/50 bg-pink-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg hover:bg-pink-500 cursor-pointer"
          >
            {hud.nearGlobusActivity === 'bowling'
              ? '🎳 Бросить шар (Боулинг)'
              : hud.nearGlobusActivity === 'arcade'
                ? '🕹 Играть на автомате'
                : '🎬 Смотреть кино'}
          </button>
        )}
        {(hud.nearIntercityBoard || hud.isRidingIntercity) && (
          <button
            type="button"
            onClick={() => actionsRef.current?.toggleIntercityRide()}
            className="rounded-xl border border-blue-400/50 bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg hover:bg-blue-500 cursor-pointer"
          >
            {hud.isRidingIntercity ? 'Выйти на Перон №1' : '🚄 Сесть на «Інтерсіті+»'}
          </button>
        )}
        {hud.nearKaraoke && (
          <button
            type="button"
            onClick={() => actionsRef.current?.triggerKaraoke()}
            className="rounded-xl border border-fuchsia-400/50 bg-fuchsia-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg hover:bg-fuchsia-500 cursor-pointer"
          >
            🎤 Спеть в караоке
          </button>
        )}
        {hud.nearBilliard && (
          <button
            type="button"
            onClick={() => actionsRef.current?.triggerBilliard()}
            className="rounded-xl border border-emerald-400/50 bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg hover:bg-emerald-500 cursor-pointer"
          >
            🎱 Удар в бильярде
          </button>
        )}
        {hud.nearTsumLift && (
          <button
            type="button"
            onClick={() => actionsRef.current?.cycleTsumLift()}
            className="rounded-xl border border-yellow-400/50 bg-yellow-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-lg hover:bg-yellow-400 cursor-pointer"
          >
            🛗 Лифт ЦУМ ({hud.tsumFloor}/3 эт.)
          </button>
        )}
      </div>
    </main>
  );
}
