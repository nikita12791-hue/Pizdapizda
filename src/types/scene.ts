export type TimeOfDay = 'morning' | 'day' | 'dusk' | 'night';
export type CameraPerspective = 'first' | 'third';

export type LocationId =
  | 'metro'
  | 'plaza'
  | 'nastya'
  | 'xmas_fair'
  | 'river_port'
  | 'auto_salon'
  | 'glass_bridge'
  | 'cafe'
  | 'market'
  | 'bakery'
  | 'sahaidachnoho'
  | 'lower_funicular'
  | 'upper_viewpoint'
  | 'ukrsibbank'
  | 'bank_rooftop'
  | 'gas_station'
  | 'kontraktova'
  | 'ferris'
  | 'museum'
  | 'ice_rink'
  | 'cinema'
  | 'pedestrian_bridge'
  | 'trukhaniv'
  | 'fishing_pier'
  | 'trukhaniv_sport'
  | 'maidan'
  | 'alley_heroes'
  | 'andriivskyi'
  | 'st_andrew'
  | 'conservatory'
  | 'planetarium'
  | 'glavposhtamt'
  | 'hotel_ukraine'
  | 'globus_mall'
  | 'sofia_square'
  | 'golden_gate'
  | 'richards_castle'
  | 'st_michael'
  | 'founders'
  | 'trukhaniv_husky'
  | 'trukhaniv_hockey'
  | 'elite_jk'
  | 'elite_jk_apt'
  | 'tuning_garage'
  | 'bessarabka'
  | 'olimpiyskiy'
  | 'perepichka'
  | 'lavra'
  | 'motherland'
  | 'mariinskyi'
  | 'peizazhna'
  | 'shevchenko_park'
  | 'hydropark'
  | 'metro_dnipro'
  | 'metro_arsenalna'
  | 'metro_universytet'
  | 'metro_khreshchatyk'
  | 'metro_olimpiyska'
  | 'ice_track'
  | 'vdng'
  | 'metro_vdng'
  | 'railway_station'
  | 'metro_vokzalna'
  | 'kyiv_zoo'
  | 'metro_zoo'
  | 'outskirts_jk'
  | 'outskirts_jk_apt'
  | 'outskirts_parking'
  | 'arch_zipline'
  | 'volodymyr_ski'
  | 'park_slavy_ski'
  | 'tv_tower'
  | 'airport_zhuliany'
  | 'airport_boryspil'
  | 'metro_zhuliany'
  | 'metro_boryspil'
  | 'helipad'
  | 'obolon'
  | 'park_natalka'
  | 'metro_obolon'
  | 'podil_karaoke'
  | 'metro_tarasa_shevchenka'
  | 'tsum'
  | 'tsum_rooftop'
  | 'metro_teatralna'
  | 'house_chimeras'
  | 'metro_lypky'
  | 'metro_bessarabska'
  | 'botanical_garden'
  | 'metro_vydubychi'
  | 'feofania'
  | 'metro_ipodrom'
  | 'osokorky'
  | 'paton_bridge'
  | 'metro_osokorky'
  | 'hot_air_balloon'
  | 'tec_5'
  | 'podilsk_bridge'
  | 'troieshchyna'
  | 'metro_troieshchyna'
  | 'art_zavod'
  | 'metro_art_zavod'
  | 'kyiv_sea'
  | 'metro_vyshgorod'
  | 'mezhyhirya'
  | 'zamkova_hora'
  | 'muromets_xpark'
  | 'mamayeva_sloboda'
  | 'obolon_island'
  | 'wave_bridge'
  | 'kyoto_park'
  | 'national_opera'
  | 'st_nicholas'
  | 'kpi_park'
  | 'arsenal_food_market'
  | 'protasiv_yar'
  | 'ocean_plaza'
  | 'metro_demiivska'
  | 'pirogovo'
  | 'babi_yar'
  | 'holosiiv_forest'
  | 'pinchuk_art'
  | 'zhytniy_market'
  | 'pushcha_tram'
  | 'rainbow_jk'
  | 'nastya_apt'
  | 'metro_vasylkivska';

export type SkiGearMode = 'none' | 'snowboard' | 'ski';
export type PlaneFlightStage =
  | 'parked_iev'
  | 'flying_iev_kbp'
  | 'parked_kbp'
  | 'flying_kbp_iev'
  | 'takeoff'
  | 'cruise_kyiv'
  | 'landing';

export interface OwnedCarEntry {
  id: string;
  label: string;
  model: CarModelId;
  paintId: string;
  tuning: CarTuningState;
}

export interface NastyaDialogLine {
  speaker: 'Никита' | 'Настя';
  text: string;
}

export interface NastyaDialogOption {
  id: string;
  label: string;
}

export interface NastyaDialogState {
  topic: string;
  moodLabel: string;
  affection: number;
  lines: NastyaDialogLine[];
  options: NastyaDialogOption[];
}

export type WeatherMode = 'calm' | 'snowfall' | 'blizzard' | 'aurora';
export type CarModelId = 'sedan' | 'sport' | 'suv';
export type MetroStationId =
  | 'poshtova'
  | 'kontraktova'
  | 'maidan'
  | 'olimpiyska'
  | 'khreshchatyk'
  | 'arsenalna'
  | 'dnipro'
  | 'hydropark'
  | 'universytet'
  | 'vdng'
  | 'vokzalna'
  | 'zoo'
  | 'zhuliany'
  | 'boryspil'
  | 'obolon'
  | 'tarasa_shevchenka'
  | 'teatralna'
  | 'lypky'
  | 'bessarabska'
  | 'vydubychi'
  | 'ipodrom'
  | 'osokorky'
  | 'vyshgorod'
  | 'troieshchyna'
  | 'art_zavod'
  | 'demiivska'
  | 'vasylkivska';
export type NeonColorId = 'none' | 'cyan' | 'rose' | 'amber' | 'emerald';
export type NastyaGiftId = 'roses' | 'bear' | 'scarf';
export type PhotoFilterId = 'clean' | 'film' | 'golden' | 'vintage';
export type NikitaOutfitId = 'navy' | 'burgundy' | 'emerald' | 'gold_parka' | 'emerald_parka' | 'festive_crimson';
export type NastyaOutfitId = 'cream' | 'ruby' | 'emerald' | 'violet' | 'champagne_coat' | 'ruby_velvet';

export type ApartmentDecorTheme = 'classic' | 'golden' | 'neon';

export interface ApartmentState {
  tvOn: boolean;
  fireplaceOn: boolean;
  lightsOn: boolean;
  decorTheme: ApartmentDecorTheme;
}

export type GraphicsQuality = 'low' | 'medium' | 'high';
export type SnowDensityMode = 'off' | 'light' | 'normal' | 'heavy';
export type CarHandlingMode = 'arcade' | 'drift';

export interface GameSettings {
  graphicsQuality: GraphicsQuality;
  shadowsEnabled: boolean;
  snowDensity: SnowDensityMode;
  cameraSensitivity: number;
  walkSpeedMult: number;
  carSpeedMult: number;
  carHandlingMode: CarHandlingMode;
  musicVolume: number;
  sfxVolume: number;
  showMinimap: boolean;
  showQuestBanner: boolean;
  showFps: boolean;
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  graphicsQuality: 'high',
  shadowsEnabled: true,
  snowDensity: 'normal',
  cameraSensitivity: 1.0,
  walkSpeedMult: 1.0,
  carSpeedMult: 1.0,
  carHandlingMode: 'arcade',
  musicVolume: 0.75,
  sfxVolume: 0.85,
  showMinimap: true,
  showQuestBanner: true,
  showFps: false,
};

export interface CarTuningState {
  neonColor: NeonColorId;
  tintedWindows: boolean;
  sportRims: boolean;
  roofTree: boolean;
  engineLevel: 1 | 2 | 3;
  winterTires: boolean;
  driftMode: boolean;
}

export interface LandmarkPoint {
  id: LocationId;
  label: string;
  position: [number, number, number];
  yaw: number;
}

export type FunicularPhase =
  | 'at_lower'
  | 'ascending'
  | 'at_upper'
  | 'descending';

export type FightOutcome = 'ongoing' | 'nikita_won' | 'nastya_won';

export interface ShopItem {
  id: string;
  name: string;
  price: number; // negative = earn money (e.g. bank salary)
  hpRestore: number;
  kind: 'food' | 'drink' | 'salary' | 'ticket' | 'car_model' | 'gift' | 'outfit' | 'postcard';
  giftId?: NastyaGiftId;
  outfitTarget?: 'nikita' | 'nastya' | 'glasses' | 'both';
  outfitId?: string;
}

export interface ActiveShopInfo {
  shopId: string;
  title: string;
  cashierName: string;
  items: ShopItem[];
}

export interface CarPaintOption {
  id: string;
  label: string;
  hex: number;
  css: string;
}

export const CAR_PAINTS: CarPaintOption[] = [
  { id: 'navy', label: 'Полночный синий', hex: 0x1e3a5f, css: '#1e3a5f' },
  { id: 'cherry', label: 'Вишнёвый спорт', hex: 0x991b1b, css: '#991b1b' },
  { id: 'pearl', label: 'Белый перламутр', hex: 0xe2e8f0, css: '#e2e8f0' },
  { id: 'emerald', label: 'Изумруд УкрСиб', hex: 0x047857, css: '#047857' },
  { id: 'amber', label: 'Киевский янтарь', hex: 0xd97706, css: '#d97706' },
  { id: 'graphite', label: 'Графит металлик', hex: 0x334155, css: '#334155' },
];

export interface QuestHudItem {
  id: string;
  title: string;
  reward: number;
  completed: boolean;
}

export interface SceneHudState {
  zoneName: string;
  elevationMeters: number;
  funicularT: number;
  funicularPhase: FunicularPhase;
  isRidingFunicular: boolean;
  ridingCarIndex: 0 | 1;
  canBoardCar: 0 | 1 | null;
  isDrivingCar: boolean;
  canEnterCar: boolean;
  carSpeedKmh: number;
  carModel: CarModelId;
  carTuning: CarTuningState;
  radioStationIdx: number;
  radioStationName: string;
  headlightMode: 0 | 1 | 2;
  fuelPct: number;
  carPaintId: string;
  nearGasStation: boolean;
  arrivedAtWork: boolean;
  nearBankElevator: boolean;
  elevatorFloor: 1 | 2 | 6;
  elevatorMoving: boolean;
  nearMetro: boolean;
  nearMetroTrain: MetroStationId | null;
  isRidingMetro: boolean;
  metroSecondsLeft: number;
  metroDestLabel: string | null;
  nearNastya: boolean;
  nastyaFollowing: boolean;
  holdingHands: boolean;
  nastyaGift: NastyaGiftId | null;
  onBankRooftop: boolean;
  canKissNastya: boolean;
  kissActive: boolean;
  romanceActive: boolean;
  fightActive: boolean;
  nikitaHp: number;
  nastyaHp: number;
  fightOutcome: FightOutcome;
  nearWheel: boolean;
  isRidingWheel: boolean;
  onIceRink: boolean;
  isSkatingLoop: boolean;
  nearCinemaScreen: boolean;
  watchingCinema: boolean;
  cinemaSecondsLeft: number;
  nearFishingSpot: boolean;
  isFishing: boolean;
  fishingSecondsLeft: number;
  fishCaughtCount: number;
  nearBikeRack: boolean;
  isRidingBike: boolean;
  nearCampfire: boolean;
  nearWorkout: boolean;
  nearSwing: boolean;
  isSwinging: boolean;
  nearHotTub: boolean;
  nearSnowSlide: boolean;
  isSlidingTube: boolean;
  nearSnowballBooth: boolean;
  snowballScore: number;
  nearRaceStart: boolean;
  raceActive: boolean;
  raceCheckpoint: number;
  raceTotalCheckpoints: number;
  raceElapsedSec: number;
  // New interactive systems
  nearShipWheel: boolean;
  isSailingShip: boolean;
  shipVoyageSecLeft: number;
  nearSnowmobile: boolean;
  isRidingSnowmobile: boolean;
  nearBus: boolean;
  isRidingBus: boolean;
  busRouteLabel: string | null;
  nearTram: boolean;
  isRidingTram: boolean;
  nearFireworks: boolean;
  nearBench: boolean;
  isSittingBench: boolean;
  nearSnowmanSpot: boolean;
  snowmanStage: number;
  nearMemorialBell: boolean;
  nearSophiaBell: boolean;
  nearPlanetarium: boolean;
  starShowActive: boolean;
  nearDeliveryCounter: boolean;
  deliveryActive: boolean;
  deliveryLabel: string | null;
  deliverySecondsLeft: number;
  nearDeliveryDropoff: boolean;
  // Extended Maidan, Trukhaniv, Upper Kyiv & citywide features
  nearHotelLift: boolean;
  hotelBalconyFloor: 1 | 2 | 3;
  nearMaidanStage: boolean;
  concertPlaying: boolean;
  isDancing: boolean;
  nearFountainToggle: boolean;
  fountainModeLabel: string;
  nearCarousel: boolean;
  isRidingCarousel: boolean;
  nearPhotoBooth: boolean;
  nearDartBooth: boolean;
  dartScore: number;
  nearZipline: boolean;
  isZiplining: boolean;
  nearSkiJump: boolean;
  isSkiJumping: boolean;
  nearHuskyPaddock: boolean;
  nearSled: boolean;
  isRidingSled: boolean;
  nearAirboat: boolean;
  isRidingAirboat: boolean;
  nearDeerFeeder: boolean;
  nearHockeyPuck: boolean;
  hockeyGoals: number;
  nearMazeChest: boolean;
  mazeChestOpened: boolean;
  taxiAvailable: boolean;
  taxiActive: boolean;
  taxiDestLabel: string | null;
  taxiSecondsLeft: number;
  nikitaOutfit: NikitaOutfitId;
  nastyaOutfit: NastyaOutfitId;
  wearingSunglasses: boolean;
  weatherMode: WeatherMode;
  nearMailbox: boolean;
  stampedCount: number;
  totalStamps: number;
  nearJkLift: boolean;
  jkFloor: 1 | 2 | 3;
  jkLiftMoving: boolean;
  nearOutskirtsLift: boolean;
  outskirtsFloor: -1 | 1 | 15 | 30;
  outskirtsLiftMoving: boolean;
  nearNastyaLift: boolean;
  nastyaFloor: 1 | 15;
  nastyaLiftMoving: boolean;
  inOutskirtsGarage: boolean;
  ownedCars: OwnedCarEntry[];
  activeGarageCarId: string;
  nearGarageCarBay: OwnedCarEntry | null;
  nearBalconyTelescope: boolean;
  usingTelescope: boolean;
  candleDinnerActive: boolean;
  nearCandleDinner: boolean;
  nearArchZipline: boolean;
  isRidingArchZipline: boolean;
  nearSkiSlope: 'volodymyr' | 'park_slavy' | null;
  skiGearMode: SkiGearMode;
  skiGateScore: number;
  skiSpeedKmh: number;
  nearAirportBoard: 'iev' | 'kbp' | null;
  nearTvTowerLift: boolean;
  tvTowerFloor: 1 | 50 | 92;
  tvTowerLiftMoving: boolean;
  isFlyingPlane: boolean;
  planeStage: PlaneFlightStage;
  planeAltitudeM: number;
  planeSpeedKmh: number;
  planeRouteLabel: string;
  planeX: number;
  planeZ: number;
  nastyaMood: string;
  nastyaAffection: number;
  nastyaDialog: NastyaDialogState | null;
  nearTuningGarage: boolean;
  nearStadiumPenalty: boolean;
  penaltyGoals: number;
  nearLavraBinocular: boolean;
  nearArchBinocular: boolean;
  nearMotherlandLift: boolean;
  motherlandShieldUp: boolean;
  motherlandLiftMoving: boolean;
  nearIceTrackStart: boolean;
  iceRaceActive: boolean;
  iceLapSec: number;
  iceBestLapSec: number | null;
  nearHydroparkGym: boolean;
  photoMode: boolean;
  photoFilter: PhotoFilterId;
  photoFov: number;
  inInterior: boolean;
  inApartment: boolean;
  inOutskirtsApartment: boolean;
  inNastyaApartment: boolean;
  apartmentState: ApartmentState;
  isFlyingHeli: boolean;
  canBoardHeli: boolean;
  heliAltitudeM: number;
  heliSpeedKmh: number;
  heliX: number;
  heliZ: number;
  isDroneMode: boolean;
  droneAltitudeM: number;
  fps: number;
  customMapTarget: [number, number] | null;
  money: number;
  hungerPct: number;
  consumingKind: 'food' | 'drink' | null;
  consumingLabel: string | null;
  activeShop: ActiveShopInfo | null;
  lastConsumeMessage: string | null;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  carX: number;
  carZ: number;
  nastyaX: number;
  nastyaZ: number;
  shipX: number;
  shipZ: number;
  quests: QuestHudItem[];
  activeQuestTarget: [number, number] | null;
  webglError: boolean;
  // Grand Winter Kyiv Expansion
  autoTimeCycle: boolean;
  dateSubtitle: { speaker: string; text: string } | null;
  isParachuting: boolean;
  canParachute: boolean;
  isFlyingBalloon: boolean;
  canBoardBalloon: boolean;
  balloonAltitudeM: number;
  nearGlobusActivity: 'arcade' | 'bowling' | 'cinema' | null;
  arcadeScore: number;
  bowlingStrikes: number;
  nearIntercityBoard: boolean;
  isRidingIntercity: boolean;
  nearKaraoke: boolean;
  karaokeScore: number;
  nearBilliard: boolean;
  billiardScore: number;
  nearFlowerShop: boolean;
  nearTsumLift: boolean;
  tsumFloor: 1 | 2 | 3;
  savedPhotos: { id: string; dataUrl: string; label: string; timeLabel: string }[];
  phoneMessages: { id: string; from: 'nikita' | 'nastya'; text: string; time: string }[];
  footballGoals: number;
  nearFootballCourt: boolean;
  nearPetDog: boolean;
  dogFollowing: boolean;
  giftsFound: number;
  giftsTotal: number;
  nearGiftLabel: string | null;
}

export type LandmarkCategory =
  | 'all'
  | 'podil'
  | 'center'
  | 'metro'
  | 'parks'
  | 'services'
  | 'new_kyiv';

export interface SavedProgressV1 {
  version: 1;
  money: number;
  hungerPct: number;
  carModel: CarModelId;
  carPaintId: string;
  carTuning: CarTuningState;
  nikitaOutfit: NikitaOutfitId;
  nastyaOutfit: NastyaOutfitId;
  wearingSunglasses: boolean;
  nastyaGift: NastyaGiftId | null;
  completedQuestIds: string[];
  fishCaughtCount: number;
  snowballScore: number;
  dartScore: number;
  hockeyGoals: number;
  penaltyGoals: number;
  mazeChestOpened: boolean;
  apartmentState: ApartmentState;
  weatherMode: WeatherMode;
  timeOfDay: TimeOfDay;
  ownedCars?: OwnedCarEntry[];
  activeGarageCarId?: string;
  nastyaAffection?: number;
  skiGateScore?: number;
  arcadeScore?: number;
  bowlingStrikes?: number;
  karaokeScore?: number;
  billiardScore?: number;
  autoTimeCycle?: boolean;
}

export interface PlayerInputState {
  forward: number;
  strafe: number;
  sprint: boolean;
  yawDelta: number;
  pitchDelta: number;
}
