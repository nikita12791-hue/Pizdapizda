import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import type { LandmarkPoint } from '../types/scene';
import { createCliffTerrainTextures } from './cliffTexture';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY?: number;
  maxY?: number;
}

export const LANDMARKS: LandmarkPoint[] = [
  { id: 'metro', label: 'Метро Поштова', position: [31.5, 0, 12.0], yaw: -Math.PI * 0.5 },
  { id: 'plaza', label: 'Площадь', position: [14, 0, 2], yaw: Math.PI * 0.6 },
  { id: 'nastya', label: 'Настя', position: [12.8, 0, 4.2], yaw: -Math.PI * 0.72 },
  { id: 'xmas_fair', label: 'Ярмарка', position: [4.5, 0, -14], yaw: 0 },
  { id: 'river_port', label: 'Річ. вокзал', position: [33.2, 0, -18], yaw: -Math.PI * 0.5 },
  { id: 'auto_salon', label: 'Автосалон', position: [3.6, 0, -76], yaw: -Math.PI * 0.5 },
  { id: 'glass_bridge', label: 'Скл. міст', position: [-74.5, 26, -20], yaw: 0 },
  { id: 'cafe', label: 'Кофейня', position: [-7.5, 0, 29], yaw: Math.PI * 0.5 },
  { id: 'market', label: 'Маркет', position: [-7.5, 0, 65.5], yaw: Math.PI * 0.5 },
  { id: 'bakery', label: 'Пекарня', position: [4.5, 0, 65.5], yaw: -Math.PI * 0.5 },
  { id: 'sahaidachnoho', label: 'Сагайдачного', position: [-2, 0, 34], yaw: Math.PI },
  { id: 'lower_funicular', label: 'Фуникулёр', position: [-12.5, 0, -4], yaw: Math.PI * 0.5 },
  { id: 'upper_viewpoint', label: 'Смотровая', position: [-75, 26, -12], yaw: -Math.PI * 0.5 },
  { id: 'ukrsibbank', label: 'Андріївська 2/12', position: [13.5, 0, 88.5], yaw: Math.PI },
  { id: 'bank_rooftop', label: '6 эт. Крыша', position: [13.5, 27.6, 108.5], yaw: 0 },
  { id: 'gas_station', label: 'АЗС / СТО', position: [4.2, 0, 136], yaw: -Math.PI * 0.5 },
  { id: 'kontraktova', label: 'Контрактовая', position: [-2, 0, 198], yaw: Math.PI },
  { id: 'ferris', label: 'Колесо', position: [-14.5, 0, 217.5], yaw: Math.PI },
  { id: 'museum', label: 'Музей Києва', position: [4.8, 0, 266], yaw: -Math.PI * 0.5 },
  { id: 'ice_rink', label: 'Ковзанка', position: [-7.2, 0, 266], yaw: Math.PI * 0.5 },
  { id: 'cinema', label: 'Кінотеатр', position: [-29.0, 0, 266], yaw: Math.PI * 0.5 },
  { id: 'pedestrian_bridge', label: 'Міст Дніпро', position: [31.5, 0, 5.0], yaw: -Math.PI * 0.5 },
  { id: 'trukhaniv', label: 'Труханів острів', position: [154, 0, 5.0], yaw: -Math.PI * 0.5 },
  { id: 'fishing_pier', label: 'Рыбалка', position: [148.5, 0.1, 42], yaw: Math.PI * 0.5 },
  { id: 'trukhaniv_sport', label: 'Спортпарк', position: [162, 0, 56], yaw: -Math.PI * 0.5 },
  { id: 'maidan', label: 'Майдан Незалежності', position: [-8, 0, -184], yaw: Math.PI },
  { id: 'alley_heroes', label: 'Алея Героїв', position: [-88, 12, -205], yaw: Math.PI * 0.5 },
  { id: 'andriivskyi', label: 'Андріївський узвіз', position: [-30.5, 0.05, 68], yaw: Math.PI * 0.5 },
  { id: 'st_andrew', label: 'Андріївська церква', position: [-86, 18, 68], yaw: Math.PI * 0.5 },
  { id: 'conservatory', label: 'Оранжерея', position: [8.5, 0, -226], yaw: -Math.PI * 0.5 },
  { id: 'planetarium', label: 'Планетарій', position: [-29.0, 0, 219], yaw: Math.PI * 0.5 },
  { id: 'glavposhtamt', label: 'Головпоштамт', position: [9.5, 0, -180.5], yaw: -Math.PI * 0.5 },
  { id: 'hotel_ukraine', label: 'Готель Україна', position: [-8.0, 4.2, -234.0], yaw: Math.PI },
  { id: 'globus_mall', label: 'ТЦ Глобус', position: [-8.0, 0, -189.0], yaw: Math.PI },
  { id: 'sofia_square', label: 'Софійська пл.', position: [-132.0, 18.0, 68.0], yaw: Math.PI * 0.5 },
  { id: 'golden_gate', label: 'Золоті Ворота', position: [-164.0, 18.0, 68.0], yaw: Math.PI * 0.5 },
  { id: 'richards_castle', label: 'Замок Річарда', position: [-58.0, 11.4, 57.5], yaw: Math.PI },
  { id: 'st_michael', label: 'Михайлівський', position: [-94.0, 26.0, 4.0], yaw: Math.PI * 0.5 },
  { id: 'founders', label: 'Засновники Києва', position: [34.5, 0, -54.0], yaw: -Math.PI * 0.5 },
  { id: 'trukhaniv_husky', label: 'Хаскі-парк', position: [164.0, 0, 34.0], yaw: -Math.PI * 0.5 },
  { id: 'trukhaniv_hockey', label: 'Хокей Дніпро', position: [145.5, -0.5, 17.5], yaw: Math.PI * 0.5 },
  { id: 'perepichka', label: 'Перепічка', position: [8.0, 0, -260.0], yaw: -Math.PI * 0.5 },
  { id: 'bessarabka', label: 'Бессарабка', position: [-15.0, 0, -258.0], yaw: 0 },
  { id: 'olimpiyskiy', label: 'НСК Олімпійський', position: [-9.0, 0, -320.0], yaw: 0 },
  { id: 'lavra', label: 'Лавра', position: [62.0, 18.0, -304.0], yaw: Math.PI },
  { id: 'motherland', label: 'Батьківщина-Мати', position: [80.0, 18.0, -325.0], yaw: Math.PI },
  { id: 'mariinskyi', label: 'Маріїнський палац', position: [76.0, 18.0, -267.0], yaw: Math.PI },
  { id: 'peizazhna', label: 'Пейзажна алея', position: [-112.0, 18.0, 95.0], yaw: Math.PI },
  { id: 'shevchenko_park', label: 'КНУ · Парк Шевченка', position: [-214.0, 18.0, 68.0], yaw: Math.PI * 0.5 },
  { id: 'hydropark', label: 'Гідропарк', position: [180.0, 0, 206.0], yaw: Math.PI },
  { id: 'metro_dnipro', label: 'Метро Дніпро', position: [31.5, 0, 206.0], yaw: -Math.PI * 0.5 },
  { id: 'metro_khreshchatyk', label: 'Метро Хрещатик', position: [31.5, 0, -226.0], yaw: -Math.PI * 0.5 },
  { id: 'metro_arsenalna', label: 'Метро Арсенальна', position: [84.5, 18.0, -284.0], yaw: -Math.PI * 0.5 },
  { id: 'metro_universytet', label: 'Метро Університет', position: [-206.0, 18.0, 82.0], yaw: Math.PI },
  { id: 'metro_olimpiyska', label: 'Метро Олімпійська', position: [-47.5, 0, -345.0], yaw: Math.PI * 0.5 },
  { id: 'ice_track', label: 'Льодовий трек', position: [74.0, -2.14, 114.0], yaw: Math.PI },
  { id: 'tuning_garage', label: 'Поділ Кастом', position: [4.5, 0, 305.0], yaw: -Math.PI * 0.5 },
  { id: 'elite_jk', label: 'ЖК Sky Residence', position: [-11.0, 0, 321.0], yaw: Math.PI },
  { id: 'elite_jk_apt', label: 'Моя квартира (Sky)', position: [-7.0, 18.0, 373.8], yaw: 0 },
  { id: 'helipad', label: 'Вертодром Київ Sky', position: [36.0, 0, -80.0], yaw: -Math.PI * 0.5 },
  { id: 'vdng', label: 'ВДНГ Зимова країна', position: [-156.0, 0, -346.0], yaw: Math.PI * 0.5 },
  { id: 'metro_vdng', label: 'Метро ВДНГ', position: [-139.0, 0, -326.0], yaw: -Math.PI * 0.5 },
  { id: 'railway_station', label: 'ЖД Вокзал Київ', position: [-216.0, 0, -175.0], yaw: Math.PI * 0.5 },
  { id: 'metro_vokzalna', label: 'Метро Вокзальна', position: [-155.0, 0, -204.0], yaw: Math.PI * 0.5 },
  { id: 'kyiv_zoo', label: 'Київський Зоопарк', position: [-214.0, 0, 240.0], yaw: Math.PI * 0.5 },
  { id: 'metro_zoo', label: 'Метро Політехнічна', position: [-179.0, 0, 240.0], yaw: Math.PI * 0.5 },
  { id: 'outskirts_jk', label: 'ЖК Київські Пагорби', position: [-138.0, 0, 450.0], yaw: 0 },
  { id: 'outskirts_jk_apt', label: 'Квартира 30 эт. (Пагорби)', position: [-133.5, 90.0, 504.0], yaw: 0 },
  { id: 'outskirts_parking', label: 'Паркінг B1 · Гараж', position: [-132.0, -6.0, 502.0], yaw: -Math.PI * 0.5 },
  { id: 'arch_zipline', label: 'Тролей через Дніпро', position: [-79.0, 26.0, -96.5], yaw: -Math.PI * 0.5 },
  { id: 'volodymyr_ski', label: 'Склон Володимирська', position: [-74.5, 26.0, 26.0], yaw: -Math.PI * 0.5 },
  { id: 'park_slavy_ski', label: 'Склон Парк Слави', position: [88.5, 18.0, -301.0], yaw: -Math.PI * 0.5 },
  { id: 'tv_tower', label: 'Київська Телевежа', position: [-162.0, 0, 355.0], yaw: Math.PI * 0.5 },
  { id: 'airport_zhuliany', label: 'Аеропорт Жуляни (IEV)', position: [-266.0, 0, -270.0], yaw: Math.PI * 0.5 },
  { id: 'airport_boryspil', label: 'Аеродром Бориспіль (KBP)', position: [274.0, 0, 186.0], yaw: -Math.PI * 0.5 },
  { id: 'metro_zhuliany', label: 'Метро Жуляни (IEV)', position: [-259.0, 4.5, -238.0], yaw: -Math.PI * 0.5 },
  { id: 'metro_boryspil', label: 'Метро Бориспіль (KBP)', position: [262.0, 4.5, 232.6], yaw: 0 },
  { id: 'obolon', label: 'Оболонська набережна', position: [44.0, 0, 496.0], yaw: -Math.PI * 0.5 },
  { id: 'park_natalka', label: 'Парк «Наталка»', position: [82.0, 0, 482.0], yaw: 0 },
  { id: 'hot_air_balloon', label: 'Повітряна куля', position: [82.0, 0, 512.0], yaw: 0 },
  { id: 'metro_obolon', label: 'Метро Оболонь', position: [24.3, 9.15, 510.0], yaw: -Math.PI * 0.5 },
  { id: 'podil_karaoke', label: 'Караоке & Більярд', position: [-50.5, 0, 305.0], yaw: -Math.PI * 0.5 },
  { id: 'metro_tarasa_shevchenka', label: 'Метро Т. Шевченка', position: [-92.0, 4.5, 302.3], yaw: 0 },
  { id: 'tsum', label: 'ЦУМ на Хрещатику', position: [-12.5, 0, -301.5], yaw: -Math.PI * 0.5 },
  { id: 'tsum_rooftop', label: 'ЦУМ · Тераса на даху', position: [-24.0, 10.6, -301.5], yaw: 0 },
  { id: 'metro_teatralna', label: 'Метро Театральна', position: [-65.7, 4.5, -242.0], yaw: Math.PI * 0.5 },
  { id: 'house_chimeras', label: 'Будинок з химерами', position: [10.0, 0, -288.0], yaw: Math.PI },
  { id: 'metro_lypky', label: 'Метро Липки', position: [76.0, 6.65, -208.3], yaw: Math.PI },
  { id: 'metro_bessarabska', label: 'Метро Бессарабська', position: [-52.7, 4.5, -298.0], yaw: Math.PI * 0.5 },
  { id: 'botanical_garden', label: 'Ботсад ім. Гришко', position: [104.0, 0, -422.0], yaw: Math.PI },
  { id: 'metro_vydubychi', label: 'Метро Видубичі', position: [104.0, 11.2, -401.7], yaw: 0 },
  { id: 'feofania', label: 'Парк «Феофанія»', position: [-164.0, 0, -448.0], yaw: Math.PI },
  { id: 'metro_ipodrom', label: 'Метро Іподром', position: [-162.0, 4.5, -427.7], yaw: 0 },
  { id: 'paton_bridge', label: 'Міст Патона', position: [130.0, 2.6, -378.0], yaw: -Math.PI * 0.5 },
  { id: 'osokorky', label: 'Осокорки · Позняки', position: [242.0, 0, -378.0], yaw: -Math.PI * 0.5 },
  { id: 'metro_osokorky', label: 'Метро Осокорки', position: [248.0, 4.5, -394.3], yaw: Math.PI },
  { id: 'tec_5', label: 'ТЕЦ-5 (Видубичі)', position: [334.0, 0.22, -530.0], yaw: Math.PI },
  { id: 'podilsk_bridge', label: 'Подільсько-Воскресенський міст', position: [142.0, 3.2, 368.0], yaw: -Math.PI * 0.5 },
  { id: 'troieshchyna', label: 'Троєщина (50 будинків)', position: [340.0, 0, 444.0], yaw: Math.PI },
  { id: 'metro_troieshchyna', label: 'Метро Троєщина', position: [419.7, 6.65, 420.0], yaw: -Math.PI * 0.5 },
  { id: 'art_zavod', label: 'Арт-завод Платформа', position: [462.0, 0.22, 286.0], yaw: -Math.PI * 0.5 },
  { id: 'metro_art_zavod', label: 'Метро Арт-завод', position: [417.7, 6.65, 286.0], yaw: -Math.PI * 0.5 },
  { id: 'kyiv_sea', label: 'Київське море · ГЕС & Маяк', position: [66.0, 0.45, 636.0], yaw: Math.PI },
  { id: 'metro_vyshgorod', label: 'Метро Вишгород (ГЕС)', position: [120.0, 6.65, 582.3], yaw: 0 },
  { id: 'mezhyhirya', label: 'Межигір’я · Галеон', position: [-214.0, 2.5, 686.0], yaw: -Math.PI * 0.5 },
  { id: 'zamkova_hora', label: 'Замкова гора · Багаття', position: [-110.0, 22.2, 176.0], yaw: -Math.PI * 0.5 },
  { id: 'muromets_xpark', label: 'Острів Муромець (X-Park)', position: [204.0, 0, 316.0], yaw: Math.PI },
  { id: 'mamayeva_sloboda', label: 'Мамаєва Слобода', position: [-284.0, 0.08, 200.0], yaw: Math.PI * 0.5 },
  { id: 'wave_bridge', label: 'Міст-хвиля (Наталка)', position: [130.0, 0.15, 486.0], yaw: -Math.PI * 0.5 },
  { id: 'obolon_island', label: 'Оболонський острів', position: [204.0, 0.14, 486.0], yaw: Math.PI * 0.5 },
  { id: 'kyoto_park', label: 'Парк «Кіото»', position: [481.0, 0.22, 198.0], yaw: Math.PI },
  { id: 'national_opera', label: 'Національна опера', position: [-96.0, 0.14, -244.0], yaw: Math.PI * 0.5 },
  { id: 'st_nicholas', label: 'Костел Св. Миколая', position: [-86.0, 0.1, -434.0], yaw: Math.PI },
  { id: 'kpi_park', label: 'КПІ · Парк Політехніки', position: [-328.0, 18.0, 82.0], yaw: Math.PI },
  { id: 'arsenal_food_market', label: 'Kyiv Food Market · Арсенал', position: [144.0, 18.0, -270.0], yaw: 0 },
  { id: 'protasiv_yar', label: 'Протасів Яр (Лижний склон)', position: [-314.0, 0, -462.0], yaw: Math.PI },
  { id: 'ocean_plaza', label: 'ТРЦ «Ocean Plaza» · Акваріум', position: [-82.0, 0.14, -648.0], yaw: Math.PI },
  { id: 'metro_demiivska', label: 'Метро Деміївська', position: [-21.7, 4.5, -540.0], yaw: Math.PI * 0.5 },
  { id: 'pirogovo', label: 'Пирогів · Музей просто неба', position: [-238.0, 0.14, -644.0], yaw: Math.PI },
  { id: 'babi_yar', label: 'Бабин Яр · Кирилівська церква', position: [-302.0, 0.12, 392.0], yaw: Math.PI },
  { id: 'holosiiv_forest', label: 'Голосіївський ліс · Колиба', position: [48.0, 0.12, -660.0], yaw: Math.PI },
  { id: 'pinchuk_art', label: 'ПінчукАртЦентр (Бессарабка)', position: [10.0, 0.12, -267.0], yaw: Math.PI },
  { id: 'zhytniy_market', label: 'Житній ринок (Поділ)', position: [-78.0, 0.12, 220.0], yaw: -Math.PI * 0.5 },
  { id: 'pushcha_tram', label: 'Трамвай №12 · Пуща-Водиця', position: [-228.0, 0.12, 300.0], yaw: Math.PI },
  { id: 'rainbow_jk', label: 'ЖК «Веселка» (5 башен)', position: [-126.0, 0.08, -764.0], yaw: Math.PI },
  { id: 'nastya_apt', label: 'Квартира Насти (15 эт.)', position: [-126.0, 39.0, -834.0], yaw: Math.PI },
  { id: 'metro_vasylkivska', label: 'Метро Васильківська', position: [-66.4, 4.5, -784.0], yaw: Math.PI * 0.5 },
];

const NEW_METRO_STATIONS: Array<{
  trackX: number;
  trackY: number;
  trackZ: number;
  axis: 'x' | 'z';
  platSide: number;
}> = [
  { trackX: 28.0, trackY: 9.0, trackZ: 510.0, axis: 'z', platSide: -1 }, // obolon (west off pedestrian walkways!)
  { trackX: -92.0, trackY: 4.5, trackZ: 306.0, axis: 'x', platSide: -1 }, // tarasa_shevchenka
  { trackX: -62.0, trackY: 4.5, trackZ: -242.0, axis: 'z', platSide: -1 }, // teatralna
  { trackX: 76.0, trackY: 6.5, trackZ: -212.0, axis: 'x', platSide: 1 }, // lypky (moved north clear of Lavra hill!)
  { trackX: -49.0, trackY: 4.5, trackZ: -298.0, axis: 'z', platSide: -1 }, // bessarabska
  { trackX: 104.0, trackY: 11.2, trackZ: -398.0, axis: 'x', platSide: -1 }, // vydubychi
  { trackX: -162.0, trackY: 4.5, trackZ: -424.0, axis: 'x', platSide: -1 }, // ipodrom
  { trackX: 248.0, trackY: 4.5, trackZ: -398.0, axis: 'x', platSide: 1 }, // osokorky
  { trackX: 120.0, trackY: 6.5, trackZ: 586.0, axis: 'x', platSide: -1 }, // vyshgorod (moved south clear of dam!)
  { trackX: 416.0, trackY: 6.5, trackZ: 420.0, axis: 'z', platSide: 1 }, // troieshchyna
  { trackX: 414.0, trackY: 6.5, trackZ: 286.0, axis: 'z', platSide: 1 }, // art_zavod
  { trackX: -18.0, trackY: 4.5, trackZ: -540.0, axis: 'z', platSide: -1 }, // demiivska
  { trackX: -62.0, trackY: 4.5, trackZ: -784.0, axis: 'z', platSide: -1 }, // vasylkivska
];

export function bridgeHeightAt(x: number): number {
  const t = THREE.MathUtils.clamp((x - 33.0) / 116.2, 0, 1);
  return Math.sin(t * Math.PI) * 5.2;
}

export function venetianBridgeHeightAt(z: number): number {
  const t = THREE.MathUtils.clamp((z - 145.0) / 31.0, 0, 1);
  return Math.sin(t * Math.PI) * 3.6;
}

export function groundHeightAt(x: number, z: number, currentY = 0): number {
  // Pedestrian Bridge across the Dnieper (x: 33.0..149.2, z: 2.0..8.0)
  if (x >= 33.0 && x <= 149.2 && z >= 2.0 && z <= 8.0 && currentY > -1.0) {
    return bridgeHeightAt(x);
  }

  // Paton Bridge (separate iconic welded bridge connecting Right Bank & Left Bank Osokorky)
  if (x >= 27.0 && x <= 235.0 && z >= -386.2 && z <= -369.8 && currentY > -1.0) {
    if (x < 36.0) return THREE.MathUtils.clamp((x - 27.0) / 9.0, 0, 1) * 2.6;
    if (x > 226.0) return THREE.MathUtils.clamp((235.0 - x) / 9.0, 0, 1) * 2.6;
    return 2.6;
  }

  // Podilsk-Voskresensky Arched Bridge (Podil Quay x=34.5 <-> Troieshchyna x=249.5 along z=368, deck y=3.2 — clears Podil road x<=31.8!)
  if (x >= 34.5 && x <= 249.5 && z >= 359.8 && z <= 376.2 && currentY > -1.0) {
    if (x < 46.0) return THREE.MathUtils.clamp((x - 34.5) / 11.5, 0, 1) * 3.2;
    if (x > 238.0) return THREE.MathUtils.clamp((249.5 - x) / 11.5, 0, 1) * 3.2;
    return 3.2;
  }

  // Zamkova Hora Hilltop Overlook & 3 Wide 7.4m Paved Promenades (Podil E, Andriivskyi S, Zoo N!)
  if (x >= -152.0 && x <= -64.0 && z >= 106.0 && z <= 238.0) {
    // 1. East Grand Stone Promenade -> Podil / Kontraktova (x: -102 -> -66, z: 176)
    if (z >= 172.0 && z <= 180.0 && x >= -102.5 && x <= -65.5) {
      const tE = THREE.MathUtils.clamp((-66.0 - x) / 36.0, 0, 1);
      return tE * 22.0 + 0.16;
    }
    // 2. South Wide Road -> Andriivskyi Uzviz (z: 160 -> 108, y: 22 -> 18)
    if (x >= -122.0 && x <= -114.0 && z >= 107.5 && z <= 160.5) {
      const tS = THREE.MathUtils.clamp((z - 108.0) / 52.0, 0, 1);
      return 18.0 + tS * 4.0;
    }
    // 3. North Wide Stone Promenade -> Zoo / Politekhnichna (z: 192 -> 236, y: 22 -> 0)
    if (x >= -122.0 && x <= -114.0 && z >= 191.5 && z <= 236.5) {
      const tN = THREE.MathUtils.clamp((236.0 - z) / 44.0, 0, 1);
      return tN * 22.0;
    }
    const dzh = Math.hypot(x + 118.0, z - 176.0);
    if (dzh <= 16.5) return 22.0;
    if (dzh < 34.0) return THREE.MathUtils.clamp((34.0 - dzh) / 17.5, 0, 1) * 22.0;
  }

  // Muromets X-Park Real 12m Ski & Tubing Hill + Integrated Chairlift (x: 160..194, z: 270..314)
  if (x >= 159.5 && x <= 194.5 && z >= 269.5 && z <= 314.5) {
    if (z <= 278.0) return 12.0;
    const tSki = THREE.MathUtils.clamp((314.0 - z) / 36.0, 0, 1);
    return tSki * 12.0;
  }

  // Kyiv Sea Breakwater Pier & Climbable Striped Lighthouse (center: 20, 692, balcony y=24.0)
  {
    const dlx = x - 20.0;
    const dlz = z - 692.0;
    const rLh = Math.hypot(dlx, dlz);
    if (rLh <= 5.6) {
      // Upper observation balcony deck ring (y = 24.0)
      if (currentY >= 20.0 && rLh >= 1.8 && rLh <= 5.0) {
        return 24.0;
      }
      // Wrap-around exterior spiral staircase rising 0.8 -> 24.0 over 2 full turns (starting at south pier angle PI/2)
      if (rLh >= 2.6 && rLh <= 4.7) {
        const rawAng = Math.atan2(dlz, dlx);
        // Normalize angle relative to north pier entry (-PI/2) going counter-clockwise [0, 2*PI)
        const norm = (rawAng + Math.PI * 0.5 + Math.PI * 4.0) % (Math.PI * 2.0);
        // Two turns: turn 0 (0.8..12.4) and turn 1 (12.4..24.0)
        const hTurn0 = 0.8 + (norm / (Math.PI * 2.0)) * 11.6;
        const hTurn1 = 12.4 + (norm / (Math.PI * 2.0)) * 11.6;
        if (Math.abs(currentY - hTurn1) < 2.6) return hTurn1;
        if (Math.abs(currentY - hTurn0) < 2.6) return hTurn0;
        if (currentY >= 22.0) return 24.0;
      }
      return 0.8;
    }
    if (x >= 16.0 && x <= 24.0 && z >= 609.0 && z <= 692.0 && currentY > -0.6) {
      // Sloped access ramp from dam crest (z=616.5, y=8.2) down to breakwater pier (z=627, y=0.8)
      if (z >= 616.0 && z <= 627.0) {
        const tLh = THREE.MathUtils.clamp((627.0 - z) / 11.0, 0, 1);
        const lhR = 0.8 + tLh * (8.2 - 0.8);
        if (Math.abs(currentY - lhR) < 3.0) return lhR;
      }
      return 0.8;
    }
  }
  // Sunset Observation Pier sloped access ramp from dam crest (x: 61..71, z: 616..627)
  if (x >= 61.0 && x <= 71.0 && z >= 616.0 && z <= 627.0 && currentY > -0.6) {
    const tSun = THREE.MathUtils.clamp((627.0 - z) / 10.5, 0, 1);
    const sunY = 0.42 + tSun * (8.2 - 0.42);
    if (Math.abs(currentY - sunY) < 3.0) return sunY;
  }

  // Obolon Wave Bridge (x: 128..174, z: 482..490) -> Obolon Island (x: 170..238, z: 442..528)
  if (x >= 128.0 && x <= 174.0 && z >= 482.5 && z <= 489.5 && currentY > -0.8) {
    const tw = THREE.MathUtils.clamp((x - 128.0) / 46.0, 0, 1);
    return Math.sin(tw * Math.PI) * 3.4;
  }
  if (x >= 170.0 && x <= 238.0 && z >= 440.0 && z <= 528.0 && currentY > -0.8) {
    return 0.14;
  }
  // North wooden boardwalk connecting Park Natalka north to Obolon Island pier
  if (x >= 122.0 && x <= 204.0 && z >= 441.5 && z <= 446.5 && currentY > -0.8) {
    return 0.33;
  }
  // Pirogovo Open-Air Museum
  if (x >= -298.0 && x <= -178.0 && z >= -720.0 && z <= -610.0 && currentY < 10.0) {
    return 0.14;
  }
  // Babi Yar Memorial Park & Kirillivska Church
  if (x >= -350.0 && x <= -254.0 && z >= 324.0 && z <= 412.0 && currentY < 10.0) {
    return 0.12;
  }
  // Holosiivskyi Forest & Lakes
  if (x >= -24.0 && x <= 122.0 && z >= -762.0 && z <= -628.0 && currentY < 10.0) {
    return 0.12;
  }
  // Purple Tower 15F Nastya Apartment (x: -135..-117, z: -843.5..-828.5, y = 39.0) & elevator shaft below 15F
  if (x >= -135.8 && x <= -116.2 && z >= -844.2 && z <= -827.8 && currentY < 44.0) {
    return currentY >= 36.0 ? 39.0 : 0.08;
  }
  // Vasylkivska Metro Stair Ramp (-75 -> -65.4, z: -782.4..-777.6, y: 0.08 -> 4.5)
  if (x >= -75.0 && x <= -65.2 && z >= -782.6 && z <= -777.4 && currentY < 6.5) {
    const tRamp = THREE.MathUtils.clamp((x + 75.0) / 9.6, 0, 1);
    return 0.08 + tRamp * 4.42;
  }
  // Vasylkivska Metro Platform (x: -69.0..-64.0, z: -797.5..-770.5, y = 4.5)
  if (x >= -69.0 && x <= -64.0 && z >= -797.5 && z <= -770.5 && currentY >= 3.2 && currentY < 7.0) {
    return 4.5;
  }
  // Closed JK «Веселка Голосіїв», connecting boulevards & full southExtGround plateau (prevents 26m cliff fallback next to & from Purple Tower!)
  if (
    (currentY < 46.0 && x >= -238.0 && x <= 222.0 && z >= -914.0 && z <= -740.0) ||
    (currentY < 10.0 &&
      ((x >= -238.0 && x <= -130.0 && z >= -742.0 && z <= -694.0) ||
        (x >= -134.0 && x <= -118.0 && z >= -762.0 && z <= -718.0) ||
        (x >= -132.0 && x <= -68.0 && z >= -734.0 && z <= -718.0) ||
        (x >= -82.0 && x <= -60.0 && z >= -790.0 && z <= -778.0)))
  ) {
    return 0.08;
  }
  // PinchukArtCentre (east of Bessarabsky Market)
  if (x >= 0.0 && x <= 20.0 && z >= -288.0 && z <= -266.0 && currentY < 10.0) {
    return 0.12;
  }
  // Zhytniy Market (west of x=-70 road, north of z=198 avenue)
  if (x >= -106.0 && x <= -76.0 && z >= 208.0 && z <= 232.0 && currentY < 10.0) {
    return 0.12;
  }
  // Pushcha-Vodytsia Tram Corridor (x=-234, z=292..428, completely clear of metro viaduct)
  if (x >= -256.0 && x <= -224.0 && z >= 288.0 && z <= 432.0 && currentY < 10.0) {
    return 0.12;
  }
  // Kyoto Park (adjacent south of Art-Zavod Platforma)
  if (x >= 436.0 && x <= 526.0 && z >= 124.0 && z <= 224.0 && currentY < 10.0) {
    // Arched red drum bridge over frozen stream (z: 161.5..172.5, x: 478.8..483.2)
    if (x >= 478.8 && x <= 483.2 && z >= 161.5 && z <= 172.5) {
      const tk = THREE.MathUtils.clamp((z - 161.5) / 11.0, 0, 1);
      return 0.32 + Math.sin(tk * Math.PI) * 1.9;
    }
    return 0.22;
  }
  // National Opera of Ukraine & Teatralna connector plaza
  if (x >= -146.0 && x <= -64.0 && z >= -264.0 && z <= -224.0 && currentY < 10.0) {
    return 0.14;
  }
  // St. Nicholas Neo-Gothic Cathedral (relocated west clear of metro viaduct)
  if (x >= -108.0 && x <= -64.0 && z >= -480.0 && z <= -428.0 && currentY < 10.0) {
    return 0.08;
  }
  // Ocean Plaza 2F Balcony Mezzanine & Escalator Ramp (x: -118..-46, z: -729..-698)
  if (x >= -58.0 && x <= -52.0 && z >= -715.0 && z <= -698.0 && currentY >= -0.2 && currentY < 7.5) {
    const tEsc = THREE.MathUtils.clamp((-698.0 - z) / 17.0, 0, 1);
    const escY = 0.2 + tEsc * 5.2;
    if (Math.abs(currentY - escY) < 2.2) return escY;
  }
  if (x >= -118.0 && x <= -46.0 && z >= -729.0 && z <= -715.0 && currentY >= 4.2 && currentY < 9.5) {
    return 5.4;
  }
  // Ocean Plaza Ground Floor, Fountain Plaza & Ocean Boulevard from Demiivska
  if (x >= -130.0 && x <= -12.0 && z >= -742.0 && z <= -510.0 && currentY < 10.0) {
    return 0.14;
  }
  // Botanical Garden <-> TEC-5 Promenade Corridor
  if (x >= 196.0 && x <= 298.0 && z >= -644.0 && z <= -460.0 && currentY < 10.0) {
    return 0.08;
  }
  // Protasiv Yar 22m Ski Mountain, Working Lower Slope Runoff & Summit Chalet
  if (x >= -358.0 && x <= -270.0 && z >= -554.0 && z <= -430.0 && currentY < 28.0) {
    if (x >= -354.0 && x <= -274.0 && z >= -548.0 && z <= -468.0) {
      if (z <= -526.0) return 22.0;
      const tp = THREE.MathUtils.clamp((-468.0 - z) / 58.0, 0, 1);
      return tp * 22.0;
    }
    return 0.08;
  }
  // Kyiv Polytechnic (KPI) Campus Plateau (y = 18.0) + Open Pedestrian Skybridge over metro gap (x: -302..-264, z: 62..74)
  if (x >= -372.0 && x <= -300.0 && z >= 18.0 && z <= 106.0 && currentY >= 8.0) {
    return 18.0;
  }
  if (x > -300.0 && x <= -264.0 && z >= 62.0 && z <= 74.0 && currentY >= 14.0) {
    return 18.0;
  }
  // Arsenal & Kyiv Food Market Terrace (y = 18.0, east of Metro Arsenalna)
  if (x >= 96.0 && x <= 182.0 && z >= -302.0 && z <= -236.0 && currentY >= 8.0) {
    return 18.0;
  }

  // Vyshgorod Metro Shore Plaza -> Dam Crest Access Ramp (x: 116.5..123.5, z: 586.5..603.5, y: 0 -> 8.2)
  if (x >= 116.4 && x <= 123.6 && z >= 586.5 && z <= 603.5 && currentY >= -0.6) {
    const tDr = THREE.MathUtils.clamp((z - 586.5) / 17.0, 0, 1);
    const rampY = tDr * 8.2;
    if (Math.abs(currentY - rampY) < 2.2) return rampY;
  }

  // Kyiv Sea Dam Deck (z: 603..617, x: -180..210, y=8.2), West & East Land Ramp Abutments & Sunset Pier
  if (x >= -224.0 && x < -180.0 && z >= 603.0 && z <= 617.0 && currentY >= 1.5) {
    const tWr = THREE.MathUtils.clamp((x + 224.0) / 44.0, 0, 1);
    return 2.5 + tWr * (8.2 - 2.5);
  }
  if (x > 210.0 && x <= 266.0 && z >= 603.0 && z <= 617.0 && currentY >= -0.6) {
    const tEr = THREE.MathUtils.clamp((266.0 - x) / 56.0, 0, 1);
    const rampY = tEr * 8.2;
    if (Math.abs(currentY - rampY) < 3.0) return rampY;
  }
  // NOTE: currentY >= 5.5 ensures no accidental snap-teleport when walking near ground level south of the dam!
  if (x >= -180.0 && x <= 210.0 && z >= 603.0 && z <= 617.0 && currentY >= 5.5) {
    return 8.2;
  }
  if (x >= 53.0 && x <= 79.0 && z >= 624.0 && z <= 640.0 && currentY > -0.5) {
    return 0.42;
  }

  // Mezhyhirya Raised Terrace (y = 2.5m), Ramp & Galleon Gangway
  if (x >= -206.0 && x <= -186.0 && z >= 583.0 && z <= 605.0 && currentY > -0.5) {
    const tMr = THREE.MathUtils.clamp((z - 583.0) / 22.0, 0, 1);
    return tMr * 2.5;
  }
  if (x >= -360.0 && x <= -176.0 && z >= 604.0 && z <= 772.0 && currentY > -0.5) {
    return 2.5;
  }
  if (x >= -181.0 && x <= -160.0 && z >= 693.5 && z <= 698.5 && currentY > -0.5) {
    return 2.5;
  }

  // TEC-5 Raised Concrete Yard & Adjacent ЖК «Видубицький» (x: 292..486, z: -636..-520, top y = 0.22)
  if (x >= 292.0 && x <= 486.0 && z >= -636.0 && z <= -520.0 && currentY > -0.6) {
    return 0.22;
  }

  // ТРЦ «РайON» (Troieshchyna) Walkable 2-Story Interior, Escalator & 2F Food Court (x: 321..359, z: 410..434)
  if (x >= 321.0 && x <= 359.0 && z >= 410.0 && z <= 434.0 && currentY >= -0.4) {
    // Indoor escalator ramp along east side (x: 351..356, z: 428 -> 415, y: 0.3 -> 5.4)
    if (x >= 351.0 && x <= 356.2 && z >= 415.0 && z <= 428.0) {
      const tEsc = THREE.MathUtils.clamp((428.0 - z) / 13.0, 0, 1);
      const escY = 0.3 + tEsc * 5.1;
      if (Math.abs(currentY - escY) < 2.2) return escY;
    }
    // 2F Mezzanine Deck (back z: 410..419.5 OR west x: 321..328.8)
    if (currentY >= 3.8 && (z <= 419.6 || x <= 328.8)) {
      return 5.4;
    }
    return 0.3;
  }

  // Art-Zavod Platforma Raised Courtyard & Metro Entry Promenade (top y = 0.22)
  if (
    ((x >= 425.0 && x <= 535.0 && z >= 219.0 && z <= 321.0) ||
      (x >= 416.0 && x <= 436.0 && z >= 278.0 && z <= 294.0)) &&
    currentY > -0.6
  ) {
    return 0.22;
  }

  // TSUM Multi-Floor Atrium & Rooftop Terrace (moved off road: x: -35..-13, z: -312..-291)
  if (x >= -35.0 && x <= -13.0 && z >= -312.0 && z <= -291.0) {
    if (currentY >= 8.2) return 10.6;
    if (currentY >= 3.2) return 5.35;
    return 0.25;
  }

  // Park Feofania Wooden Pond Bridge (x: -179..-149, z: -470.5..-465.5)
  if (x >= -179.0 && x <= -149.0 && z >= -470.5 && z <= -465.5 && currentY > -0.5) {
    return 0.92;
  }

  // Obolon Lighthouse Pier (x: 125..151, z: 511..517)
  if (x >= 125.0 && x <= 151.0 && z >= 511.0 && z <= 517.0 && currentY > -0.6) {
    return 0.38;
  }

  // New Elevated Metro Station Platforms, Landings & Walkable Stair Ramps (8 stations)
  for (const st of NEW_METRO_STATIONS) {
    const deckY = st.trackY - 0.05;
    const rampLen = Math.max(12.0, deckY * 2.1);
    const pX = st.axis === 'z' ? st.trackX + st.platSide * 3.7 : st.trackX;
    const pZ = st.axis === 'x' ? st.trackZ + st.platSide * 3.7 : st.trackZ;

    // Platform deck (when already up near deck level)
    if (currentY >= Math.min(2.2, deckY - 1.8)) {
      if (st.axis === 'z') {
        if (x >= pX - 2.6 && x <= pX + 2.6 && z >= pZ - 10.4 && z <= pZ + 10.4) return deckY + 0.18;
      } else {
        if (x >= pX - 10.4 && x <= pX + 10.4 && z >= pZ - 2.6 && z <= pZ + 2.6) return deckY + 0.18;
      }
    }

    // Top landing linking staircase to platform deck
    const landX = st.axis === 'z' ? pX + st.platSide * 2.1 : pX + rampLen * 0.5;
    const landZ = st.axis === 'z' ? pZ + rampLen * 0.5 : pZ + st.platSide * 2.1;
    const landHalfX = st.axis === 'z' ? 2.6 : 2.6;
    const landHalfZ = st.axis === 'z' ? 2.6 : 2.6;
    if (
      currentY >= deckY - 1.8 &&
      x >= landX - landHalfX &&
      x <= landX + landHalfX &&
      z >= landZ - landHalfZ &&
      z <= landZ + landHalfZ
    ) {
      return deckY + 0.18;
    }

    // Walkable staircase ramp rising from y=0 straight up to deckY
    if (st.axis === 'z') {
      const sx = pX + st.platSide * 3.8;
      const zMin = pZ - rampLen * 0.5;
      const zMax = pZ + rampLen * 0.5;
      if (x >= sx - 2.15 && x <= sx + 2.15 && z >= zMin - 0.5 && z <= zMax + 0.5) {
        const t = THREE.MathUtils.clamp((z - zMin) / rampLen, 0, 1);
        const stairY = deckY * t + 0.18;
        if (Math.abs(currentY - stairY) < 2.2) {
          return stairY;
        }
      }
    } else {
      const sz = pZ + st.platSide * 3.8;
      const xMin = pX - rampLen * 0.5;
      const xMax = pX + rampLen * 0.5;
      if (z >= sz - 2.15 && z <= sz + 2.15 && x >= xMin - 0.5 && x <= xMax + 0.5) {
        const t = THREE.MathUtils.clamp((x - xMin) / rampLen, 0, 1);
        const stairY = deckY * t + 0.18;
        if (Math.abs(currentY - stairY) < 2.2) {
          return stairY;
        }
      }
    }
  }

  // Walkable 2-Story ТРЦ «Рівер Молл · Осокорки» (x: 256..280, z: -422..-402)
  if (x >= 256.2 && x <= 279.8 && z >= -421.8 && z <= -402.2) {
    // Indoor Escalator / Stair Ramp along East wall (x: 274.2..278.4, z: -408 -> -420.5, y: 0.25 -> 5.2)
    if (x >= 274.0 && x <= 278.6 && z >= -421.0 && z <= -407.6 && currentY < 6.4) {
      const et = THREE.MathUtils.clamp((-408.0 - z) / 12.5, 0, 1);
      const ey = 0.25 + et * 4.95;
      if (Math.abs(currentY - ey) < 2.1) return ey;
    }
    // 2F Mezzanine Decks overlooking the central atrium fountain
    if (currentY >= 3.8 && (z <= -414.4 || (x <= 262.2 && z <= -402.6))) {
      return 5.38;
    }
    return 0.27;
  }

  // Winter Cruise Ship "Каштан" & Boarding Gangway off River Port Waterfront Pier (x: 45.0..63.2, z: -28..-8)
  if (x >= 45.0 && x <= 52.8 && z >= -20.2 && z <= -15.8 && currentY > -1.3) {
    const gt = THREE.MathUtils.clamp((x - 45.0) / 7.8, 0, 1);
    return -0.5 * gt;
  }
  if (x >= 52.8 && x <= 63.2 && z >= -28.0 && z <= -8.0 && currentY > -1.6) {
    return -0.5;
  }

  // Trukhaniv Island Wooden Fishing Piers extending over the frozen Dnieper
  if (
    x >= 138.0 &&
    x <= 149.2 &&
    ((z >= 39.2 && z <= 44.8) || (z >= -30.8 && z <= -25.2))
  ) {
    return 0.1;
  }

  // Trukhaniv Island Wooden Lookout Tower Stairs & Viewing Deck (x: 150.6..155.4, z: 85.6..98.4, top y = 5.4)
  if (x >= 150.6 && x <= 155.4 && z >= 85.6 && z <= 98.4) {
    if (z <= 90.2) return 5.4;
    return THREE.MathUtils.clamp((98.2 - z) / 8.0, 0, 1) * 5.4;
  }

  // Trukhaniv Shore-to-Ice Wooden Stair Ramp -> Ice Hockey Rink & Airboat Dock
  if (x >= 138.0 && x <= 148.2 && z >= 15.0 && z <= 20.0 && currentY > -2.35) {
    const rt = THREE.MathUtils.clamp((148.0 - x) / 10.0, 0, 1);
    return -2.14 * rt;
  }

  // Founders of Kyiv Waterfront Terrace off Naberezhna (x: 33.4..45.2, z: -58.5..-49.5, top y = 0)
  if (x >= 33.4 && x <= 45.2 && z >= -58.5 && z <= -49.5 && currentY > -1.2) {
    return 0;
  }

  // Helipad «Київ Sky» Waterfront Pier off Naberezhna (x: 33.4..48.2, z: -86.2..-73.8, top y = 0)
  if (x >= 33.4 && x <= 48.2 && z >= -86.2 && z <= -73.8 && currentY > -1.2) {
    return 0;
  }

  // Venetian Bridge connecting Trukhaniv Island & Hydropark (x: 178..190, z: 145..176)
  if (x >= 178.0 && x <= 190.0 && z >= 145.0 && z <= 176.0 && currentY > -1.0) {
    return venetianBridgeHeightAt(z);
  }

  // Elevated Metro Bridge ("Міст Метро", x: 55.5..176.0, z: 231.5..235.4 -> deck y = 4.5)
  // + Pedestrian Overpass over rail curve (x: 43.2..56.0, z: 231.5..235.2 -> peak y = 8.8)
  // + Waterfront Elevated Stations ("Дніпро", "Контрактова", "Поштова", "Майдан", "Хрещатик")
  if (x >= 33.4 && x <= 36.8 && z >= 205.5 && z <= 216.5) {
    return THREE.MathUtils.clamp((z - 205.5) / 11.0, 0, 1) * 4.5;
  }
  if (x >= 158.8 && x <= 167.2 && z >= 211.0 && z <= 222.5) {
    return THREE.MathUtils.clamp((z - 211.0) / 11.0, 0, 1) * 4.5;
  }
  if (currentY >= 2.6) {
    if (x >= 43.2 && x <= 56.0 && z >= 231.5 && z <= 235.2) {
      const ot = THREE.MathUtils.clamp((x - 43.2) / 12.8, 0, 1);
      return 4.5 + Math.sin(ot * Math.PI) * 4.8;
    }
    if (x >= 35.5 && x <= 44.4 && z >= 216.0 && z <= 231.5) {
      return 4.5;
    }
    if (x >= 153.0 && x <= 173.0 && z >= 222.0 && z <= 235.2) {
      return 4.5;
    }
    if (x >= 55.5 && x <= 176.0 && z >= 231.5 && z <= 235.4) {
      return 4.5;
    }
  }

  // East Waterfront Elevated Viaduct Stations (Kontraktova, Poshtova, Maidan, Khreshchatyk)
  if (x >= 33.4 && x <= 36.8) {
    if (z >= 168.0 && z <= 178.0) return THREE.MathUtils.clamp((z - 168.0) / 10.0, 0, 1) * 4.5;
    if (z >= 16.0 && z <= 26.0) return THREE.MathUtils.clamp((z - 16.0) / 10.0, 0, 1) * 4.5;
    if (z >= -174.0 && z <= -164.0) return THREE.MathUtils.clamp((z + 174.0) / 10.0, 0, 1) * 4.5;
    if (z >= -222.0 && z <= -212.0) return THREE.MathUtils.clamp((z + 222.0) / 10.0, 0, 1) * 4.5;
  }
  if (currentY >= 2.6 && x >= 35.5 && x <= 44.4) {
    if (
      (z >= 178.0 && z <= 194.0) ||
      (z >= 26.0 && z <= 42.0) ||
      (z >= -164.0 && z <= -148.0) ||
      (z >= -212.0 && z <= -196.0)
    ) {
      return 4.5;
    }
  }

  // Hydropark Ice Ramp (x: 138.0..148.6, z: 192.0..198.0) & Hydropark flat ground (x: 148..224, z: 176..256)
  if (x >= 138.0 && x <= 148.6 && z >= 192.0 && z <= 198.0 && currentY > -2.35) {
    const hrt = THREE.MathUtils.clamp((148.2 - x) / 10.2, 0, 1);
    return -2.14 * hrt;
  }
  if (x >= 148.0 && x <= 224.0 && z >= 176.0 && z <= 256.0 && currentY > -1.1) {
    return 0;
  }

  // Motherland Monument Shield Observation Skydeck (y = 48.8, x: 81.9..84.3, z: -336.4..-334.0)
  if (currentY >= 40.0 && x >= 81.7 && x <= 84.5 && z >= -336.6 && z <= -333.8) {
    return 48.8;
  }

  // Metro «Арсенальна» Scenic East Bluff Station off Park of Glory (18.0 -> 13.5)
  if (x >= 91.2 && x <= 97.2 && z >= -286.0 && z <= -282.0 && currentY >= 11.5) {
    const at = THREE.MathUtils.clamp((x - 91.2) / 5.8, 0, 1);
    return 18.0 - at * 4.5;
  }
  if (currentY >= 11.5 && currentY < 16.8 && x >= 96.8 && x <= 101.8 && z >= -292.0 && z <= -276.0) {
    return 13.5;
  }

  // Park Slavy Ski Slope Corridor (x: 91..115, z: -311..-293 -> 18.0 down to -2.14 ice)
  if (x >= 91.0 && x <= 134.0 && z >= -311.0 && z <= -293.0 && currentY > -2.5) {
    if (x >= 115.0) return -2.14;
    const tPs = THREE.MathUtils.clamp((115.0 - x) / 24.0, 0, 1);
    return -2.14 + tPs * tPs * (3 - 2 * tPs) * 20.14;
  }

  // Lavra, Motherland Monument & Mariinskyi Palace Hill Ramp + Extended Plateau (z: -360..-246)
  if (x >= 32.2 && x <= 52.0 && z >= -292.0 && z <= -278.0 && (currentY >= 1.0 || x <= 38.0)) {
    const lt = THREE.MathUtils.clamp((x - 32.2) / 19.8, 0, 1);
    return lt * lt * (3 - 2 * lt) * 18.0;
  }
  if (x >= 50.0 && x <= 94.0 && z >= -360.0 && z <= -246.0 && (currentY >= 10.0 || x <= 53.0)) {
    return 18.0;
  }

  // Elite JK «Поділ Sky Residence» Penultimate Floor Apartment (18.0) & Penthouse Sky Terrace (24.0)
  if (x >= -18.5 && x <= 4.5 && z >= 365.5 && z <= 386.5) {
    if (currentY >= 22.0) return 24.0;
    if (currentY >= 14.5) return 18.0;
  }

  // Outskirts B1 Underground Parking Garage (y = -6.0) & Entry Ramp (x: -167.2..-159.8, z: 448..486)
  if (x >= -167.2 && x <= -159.8 && z >= 447.8 && z <= 486.5 && currentY < 1.5) {
    const rt = THREE.MathUtils.clamp((z - 448.0) / 38.0, 0, 1);
    return -6.0 * rt;
  }
  if (currentY < -2.4 && x >= -168.5 && x <= -113.5 && z >= 485.5 && z <= 522.5) {
    return -6.0;
  }

  // Kyiv TV Tower Observation Decks (50m & 92m) & Enterable Vestibule (center -175, 355)
  if (Math.hypot(x + 175.0, z - 355.0) <= 6.8) {
    if (currentY >= 86.0) return 92.0;
    if (currentY >= 44.0) return 50.0;
  }

  // Outskirts Elite JK «Київські Пагорби» Tower 1 (1F = 0, 15F Sky Lounge = 45.0, 30F 2nd Apartment + Balcony = 90.0)
  if (x >= -151.0 && x <= -125.0 && z >= 484.0 && z <= 514.0) {
    if (currentY >= 85.0) return 90.0;
    if (currentY >= 40.0 && z >= 490.0) return 45.0;
    if (z >= 490.0 && currentY > -2.4) return 0;
  }
  if (
    currentY < 6.0 &&
    ((x >= -222.0 && x <= 32.0 && z >= 440.0 && z <= 575.0) ||
      (x >= -56.0 && x <= 32.0 && z >= 404.0 && z <= 454.0) ||
      (x >= -162.0 && x <= -142.0 && z >= 350.0 && z <= 454.0))
  ) {
    return 0;
  }

  // Kyiv TV Tower District & Connector Road (x: -210..-46, z: 325..385)
  if (currentY < 8.0 && x >= -210.0 && x <= -46.0 && z >= 325.0 && z <= 385.0) {
    return 0;
  }

  // Zhuliany Airport (IEV) Metro Station Viaduct Stairs & Platform (y: 0 -> 4.5)
  if (x >= -268.5 && x <= -261.8 && z >= -240.5 && z <= -235.5) {
    return THREE.MathUtils.clamp((x + 268.2) / 6.2, 0, 1) * 4.5;
  }
  if (currentY >= 2.4 && x >= -262.2 && x <= -255.8 && z >= -247.5 && z <= -228.5) {
    return 4.5;
  }

  // Zhuliany Airport (IEV) & West Highway (x: -385..-40, z: -405..-130)
  if (
    currentY < 8.0 &&
    ((x >= -385.0 && x <= -225.0 && z >= -405.0 && z <= -130.0) ||
      (x >= -275.0 && x <= -40.0 && z >= -276.0 && z <= -260.0))
  ) {
    return 0;
  }

  // Boryspil Airport (KBP) Metro Station Viaduct Stairs, Platform (y: 0 -> 4.5) & Promenade
  if (x >= 259.5 && x <= 264.5 && z >= 223.2 && z <= 229.8) {
    return THREE.MathUtils.clamp((z - 223.4) / 6.2, 0, 1) * 4.5;
  }
  if (currentY >= 2.4 && x >= 252.8 && x <= 271.2 && z >= 229.4 && z <= 235.8) {
    return 4.5;
  }
  if (currentY > -1.2 && x >= 254.0 && x <= 278.0 && z >= 186.0 && z <= 226.0) {
    return 0;
  }

  // Boryspil Airfield (KBP) East Plateau & Hydropark Causeway
  if (
    currentY > -1.2 &&
    ((x >= 220.0 && x <= 278.0 && z >= 176.0 && z <= 198.0) ||
      (x >= 274.0 && x <= 395.0 && z >= -20.0 && z <= 275.0))
  ) {
    return 0;
  }

  // North Podil Frozen Dnieper Ice Track Access Ramp (x: 33.4..46.0, z: 108.0..115.0)
  if (x >= 33.4 && x <= 46.5 && z >= 108.0 && z <= 115.0 && currentY > -2.35) {
    const nrt = THREE.MathUtils.clamp((x - 33.4) / 12.6, 0, 1);
    return -2.14 * nrt;
  }

  // Frozen Dnieper Ice Snowmobile Ramp (x: 33.4..46.0, z: -36.5..-29.5) + Frozen Ice Plain
  if (x >= 33.4 && x <= 46.5 && z >= -36.5 && z <= -29.5 && currentY > -2.35) {
    const rt = THREE.MathUtils.clamp((x - 33.4) / 12.6, 0, 1);
    return -2.14 * rt;
  }
  if (x >= 36.2 && x <= 146.8 && z >= -245.0 && z <= 255.0 && currentY < -0.95) {
    return -2.14;
  }

  // Globus Underground Mall ("ТЦ Глобус"):
  //   1) Grand Central Maidan Portal stairs (x: -10.8..-5.2, z: -203.2..-191.5 -> hall y = -5.8)
  //   2) North Dome Portal stairs (x: -25.4..-20.6, z: -183.5..-171.5 -> hall y = -5.8)
  if (x >= -10.8 && x <= -5.2 && z >= -203.2 && z <= -191.5 && currentY > -6.0) {
    if (z >= -192.2) return 0;
    if (z > -202.5) {
      return -((-192.2 - z) / 10.3) * 5.8;
    }
    return -5.8;
  }
  if (x >= -25.4 && x <= -20.6 && z >= -183.5 && z <= -171.5 && currentY > -6.0) {
    if (z >= -172.5) return 0;
    if (z > -182.8) {
      return -((-172.5 - z) / 10.3) * 5.8;
    }
    return -5.8;
  }
  if (currentY < -1.5 && x >= -32.2 && x <= 4.2 && z >= -229.2 && z <= -181.5) {
    return -5.8;
  }

  // Hotel "Україна" 3-Floor Interior (1F = 4.2, 2F = 8.4, 3F & Panoramic Balcony = 12.6)
  if (x >= -17.0 && x <= 1.0 && z >= -242.5 && z <= -227.0) {
    // 3F Panoramic Balcony overhanging north toward Maidan
    if (x >= -16.0 && x <= 0.0 && z >= -233.0 && z <= -228.5 && currentY >= 10.8) {
      return 12.6;
    }
    // Front grand terrace stairs (z: -227.0 -> -232.8)
    if (z >= -232.8 && z <= -227.0 && x >= -12.5 && x <= -3.5 && currentY < 7.2) {
      const ht = THREE.MathUtils.clamp((-227.0 - z) / 5.8, 0, 1);
      return ht * 4.2;
    }
    if (z < -232.8) {
      // Interior Staircase 1F -> 2F along West gallery (x: -16.0..-12.8, z: -240.4..-234.0)
      if (x >= -16.0 && x <= -12.8 && z >= -240.4 && z <= -234.0 && currentY >= 3.0 && currentY < 9.8) {
        const st1 = THREE.MathUtils.clamp((-234.2 - z) / 6.0, 0, 1);
        return 4.2 + st1 * 4.2;
      }
      // Interior Staircase 2F -> 3F along East gallery (x: -3.2..0.0, z: -240.4..-234.0)
      if (x >= -3.2 && x <= 0.0 && z >= -240.4 && z <= -234.0 && currentY >= 7.2) {
        const st2 = THREE.MathUtils.clamp((z + 240.2) / 6.0, 0, 1);
        return 8.4 + st2 * 4.2;
      }
      if (currentY >= 10.8) return 12.6;
      if (currentY >= 6.8) return 8.4;
      if (currentY >= 1.2 || (x >= -12.5 && x <= -3.5)) return 4.2;
    }
  }

  // Metro «Олімпійська» Elevated West Viaduct Station off НСК «Олімпійський» (y: 0 -> 4.5)
  if (x >= -58.2 && x <= -53.2 && z >= -347.0 && z <= -343.0) {
    return THREE.MathUtils.clamp((-53.2 - x) / 4.8, 0, 1) * 4.5;
  }
  if (currentY >= 2.6 && x >= -61.8 && x <= -57.6 && z >= -353.0 && z <= -337.0) {
    return 4.5;
  }

  // Alley of the Heavenly Hundred Heroes ("Алея Героїв Небесної Сотні", x: -44..-104, z: -216..-194, y: 0..12)
  if (x >= -104 && x <= -44 && z >= -216 && z <= -194) {
    if (x >= -47) return 0;
    if (x <= -83 && (currentY >= 1.2 || (z >= -212.5 && z <= -197.5))) return 12.0;
    if (z >= -212.5 && z <= -197.5) {
      const tAlley = (-47 - x) / 36;
      return tAlley * tAlley * (3 - 2 * tAlley) * 12.0;
    }
  }

  // Metro «Університет» Elevated North Shevchenko Park Platform (level y = 18.0)
  if (currentY >= 14.0 && x >= -214.0 && x <= -198.0 && z >= 88.0 && z <= 108.5) {
    return 18.0;
  }

  // Landscape Alley («Пейзажна алея») Upper Kyiv north cliff terrace (x: -136.5..-87.5, z: 78..136.5, y: 18)
  if (currentY >= 12.0 && x >= -136.5 && x <= -87.5 && z >= 78.0 && z <= 136.5) {
    return 18.0;
  }

  // Richard the Lionheart Castle Terrace Spur south of Andriivskyi Descent (x: -64..-52, z: 48..59)
  if (x >= -64 && x <= -52 && z >= 48 && z <= 59 && (currentY >= 7.0 || z >= 57.5)) {
    const tCastle = THREE.MathUtils.clamp((-32 - x) / 52, 0, 1);
    return tCastle * tCastle * (3 - 2 * tCastle) * 18.0;
  }

  // Andriivskyi Descent -> St. Andrew's -> Expanded Sofia Square -> Golden Gate -> Shevchenko Park & KNU (y: 18)
  if (x >= -268 && x <= -32 && z >= 42 && z <= 98) {
    // KNU Crimson Building & Taras Shevchenko Park plateau (x: -268..-182, z: 42..98)
    if (x <= -182 && (currentY >= 12.0 || (z >= 52 && z <= 84))) {
      return 18.0;
    }
    // Expanded Sophia Square & Golden Gate plateau (x: -182..-108, z: 42..94)
    if (x <= -108 && x >= -182 && (currentY >= 12.0 || (z >= 52 && z <= 82))) {
      return 18.0;
    }
    if (z >= 52 && z <= 82) {
      if (x <= -84 && (currentY >= 12.0 || (x >= -108 && (currentY >= 1.2 || (z >= 58 && z <= 78))))) {
        return 18.0;
      }
      if (x > -84 && z >= 58 && z <= 78 && (currentY >= 1.2 || x >= -42)) {
        const tAndr = THREE.MathUtils.clamp((-32 - x) / 52, 0, 1);
        return tAndr * tAndr * (3 - 2 * tAndr) * 18.0;
      }
    }
  }

  // Trukhaniv Ski Jump Mountain Hill ("Лижний трамплін", summit x: 202..207, slope x: 185..202, stairs z: 99..102)
  if (x >= 185.0 && x <= 207.5 && z >= 93.2 && z <= 102.2) {
    if (x >= 202.0 && (currentY >= 1.5 || z >= 99.0)) return 7.5;
    if (z >= 99.0 && x >= 192.0) {
      return THREE.MathUtils.clamp((x - 192.0) / 10.0, 0, 1) * 7.5;
    }
    if (z <= 98.8 && currentY >= 1.0) {
      const tSki = THREE.MathUtils.clamp((x - 185.0) / 17.0, 0, 1);
      return tSki * tSki * (3 - 2 * tSki) * 7.5;
    }
  }

  // Trukhaniv Rope Canopy Walk ("Мотузковий парк", x: 173..201, z: 121.8..126.2, deck y = 2.8)
  if (x >= 173.0 && x <= 201.0 && z >= 121.8 && z <= 126.2) {
    if (x <= 179.0) return THREE.MathUtils.clamp((x - 173.0) / 6.0, 0, 1) * 2.8;
    if (x >= 195.0) return THREE.MathUtils.clamp((201.0 - x) / 6.0, 0, 1) * 2.8;
    if (currentY >= 1.0) return 2.8;
  }

  // Trukhaniv Island flat snowy park ground
  if (x >= 147.8 && x <= 224.2 && z >= -55.0 && z <= 145.0) {
    return 0;
  }

  // Glass Bridge ("Скляний міст"), St. Michael's Monastery & Khreshchatyi Park Plateau (y = 26)
  if (currentY >= 16.0) {
    if (x >= -114.0 && x <= -72.0 && z >= -22.0 && z <= 16.0) {
      return 26;
    }
    if (x >= -77.6 && x <= -71.4 && z >= -64.0 && z <= -21.5) {
      return 26;
    }
    if (
      (x >= -80.5 && x <= -68.5 && z >= -76.0 && z <= -62.0) ||
      Math.hypot(x + 89.0, z + 86.0) <= 24.5
    ) {
      return 26;
    }
  }

  // (Poshtova & Kontraktova metro stations now sit on the elevated car-free waterfront viaduct)

  // UKRSIBBANK Multi-Floor Tower: 1F (0), 2F Office (4.6), 6F Observation Rooftop (27.6)
  if (x >= 6.0 && x <= 21.0 && z >= 96.2 && z <= 114.8) {
    if (currentY >= 16.0) return 27.6;
    // 1F -> 2F Stairwell along east wall (x: 17.8..20.5, z: 99.8..108.5)
    if (x >= 17.8 && x <= 20.5 && z >= 99.8 && z <= 108.5 && currentY < 6.0) {
      if (z <= 100.0) return 0;
      if (z >= 108.0) return 4.6;
      return ((z - 100.0) / 8.0) * 4.6;
    }
    if (currentY >= 3.6) return 4.6;
    return 0;
  }

  // New West Districts (y = 0) + Their 3 Elevated Metro Stations (plat y = 4.5 + east stairs 0..4.5)
  // 1) Metro VDNG (trackX = -124, plat x = -131.8..-126.2, west stairs x = -137.8..-131.8, z: -334.5..-317.5)
  if (x >= -138.0 && x <= -131.6 && z >= -328.5 && z <= -323.5) {
    return THREE.MathUtils.clamp((x + 138.0) / 6.0, 0, 1) * 4.5;
  }
  if (currentY >= 2.4 && x >= -132.2 && x <= -125.8 && z >= -334.5 && z <= -317.5) {
    return 4.5;
  }
  if (currentY < 10.0 && x >= -226.0 && x <= -52.0 && z >= -392.0 && z <= -314.0) {
    return 0;
  }

  // 2) Metro Vokzalna & Central Railway Station (trackX = -172, z = -204, plat x = -169.8..-164.2, stairs x = -164.2..-158.2, z: -212.5..-195.5)
  if (x >= -164.4 && x <= -158.0 && z >= -206.5 && z <= -201.5) {
    return THREE.MathUtils.clamp((-158.0 - x) / 6.0, 0, 1) * 4.5;
  }
  if (currentY >= 2.4 && x >= -170.2 && x <= -163.8 && z >= -212.5 && z <= -195.5) {
    return 4.5;
  }
  if (currentY < 10.0 && ((x >= -272.0 && x <= -110.0 && z >= -217.0 && z <= -133.0) || (x >= -112.0 && x <= -40.0 && z >= -184.0 && z <= -166.0))) {
    if (x >= -257.6 && x <= -252.0 && z >= -208.0 && z <= -142.0) return 0.28;
    if (x >= -252.0 && x <= -235.5 && z >= -196.0 && z <= -154.0) return 0.12;
    return 0;
  }

  // 3) Metro Zoo (Політехнічна) & Kyiv Zoo (trackX = -196, plat x = -193.8..-188.2, stairs x = -188.2..-182.2, z: 231.5..248.5)
  if (x >= -188.4 && x <= -182.0 && z >= 237.5 && z <= 242.5) {
    return THREE.MathUtils.clamp((-182.0 - x) / 6.0, 0, 1) * 4.5;
  }
  if (currentY >= 2.4 && x >= -194.2 && x <= -187.8 && z >= 231.5 && z <= 248.5) {
    return 4.5;
  }
  if (currentY < 10.0 && ((x >= -267.0 && x <= -175.0 && z >= 202.0 && z <= 282.0) || (x >= -176.0 && x <= -68.0 && z >= 236.0 && z <= 252.0))) {
    return 0;
  }

  // Grounded South Outskirts: Park Feofania & Metro Ipodrom (FIX: prevents 26m floating plateau bug!)
  if (currentY < 10.0 && x >= -248.0 && x <= -108.0 && z >= -550.0 && z <= -414.0) {
    return 0;
  }

  // Enlarged 5x Botanical Garden (Hryshko) flat ground + Vydubychi Monastery overlook mound (164, -558)
  if (currentY < 12.0 && x >= 12.0 && x <= 212.0 && z >= -616.0 && z <= -400.0) {
    const distMon = Math.hypot(x - 164.0, z + 558.0);
    if (distMon < 25.0) {
      if (distMon <= 18.0) return 2.4;
      const mt = THREE.MathUtils.clamp((25.0 - distMon) / 7.0, 0, 1);
      return mt * 2.4;
    }
    return 0;
  }

  // Grounded New Outer Districts (prevents 26m hill fallback & air-spawns!)
  if (currentY < 10.0 && x >= -130.0 && x <= -30.0 && z >= 274.0 && z <= 332.0) return 0; // Metro Tarasa Shevchenka & Podil Karaoke
  if (currentY < 10.0 && x >= 56.0 && x <= 96.0 && z >= -226.0 && z <= -194.0) return 0; // Metro Lypky (north of Lavra hill!)
  if (currentY < 10.0 && x >= -434.0 && x <= -174.0 && z >= 130.0 && z <= 270.0) return 0.08; // Relocated Mamayeva Sloboda + full city road!
  if (currentY < 12.0 && x >= -206.0 && x <= -186.0 && z >= 583.0 && z <= 606.0) {
    const tMr = THREE.MathUtils.clamp((z - 583.0) / 22.0, 0, 1);
    return tMr * 2.5; // Mezhyhirya entry ramp
  }
  if (currentY < 12.0 && x >= -364.0 && x <= -175.0 && z >= 604.0 && z <= 776.0) return 2.5; // Raised Mezhyhirya terrace!
  if (currentY < 14.0 && x >= -180.0 && x <= 210.0 && z >= 603.0 && z <= 617.0 && currentY >= 5.5) return 8.2; // Kyiv Dam crest road
  if (currentY < 10.0 && x >= 80.0 && x <= 165.0 && z >= 565.0 && z <= 602.0) return 0; // Metro Vyshgorod flat shore plaza (south of dam!)
  if (currentY < 10.0 && x >= 208.0 && x <= 448.0 && z >= 568.0 && z <= 654.0) return 0; // Dam east mainland shore connecting Troieshchyna
  if (currentY < 10.0 && x >= -920.0 && x <= 880.0 && z >= 612.0 && z <= 1700.0) {
    if (x >= 52.0 && x <= 80.0 && z >= 624.0 && z <= 640.0) return 0.42; // Vyshgorod pier
    if (x >= 16.0 && x <= 24.0 && z >= 609.0 && z <= 696.0) return 0.8; // Lighthouse pier
    return -0.35; // Vast Kyiv Sea open water
  }
  if (currentY < 10.0 && x >= 240.0 && x <= 544.0 && z >= 332.0 && z <= 594.0) return 0; // Troieshchyna
  if (currentY < 10.0 && x >= 416.0 && x <= 540.0 && z >= 216.0 && z <= 326.0) return 0.22; // Art-Zavod Platforma
  if (currentY < 10.0 && x >= 292.0 && x <= 486.0 && z >= -638.0 && z <= -508.0) return 0.22; // TEC-5 Vydubychi + ЖК «Видубицький»
  if (currentY < 10.0 && x >= 146.0 && x <= 240.0 && z >= 262.0 && z <= 358.0) return 0; // Muromets X-Park

  if (z >= 50 || z <= -40) {
    if (x >= -84) return 0;
    const tWest = THREE.MathUtils.clamp((-84 - x) / 40, 0, 1);
    return tWest * tWest * (3 - 2 * tWest) * 26;
  }

  const hillBaseHeight = (() => {
    if (x >= -18) return 0;
    if (x <= -72) return 26;
    const t = (-18 - x) / 54;
    if (z >= -16.5 && z <= -11.0) return t * 26;
    return t * t * (3 - 2 * t) * 26;
  })();

  if (z > 38 && z < 50 && x < -18) {
    const fade = 1 - (z - 38) / 12;
    return hillBaseHeight * fade;
  }
  if (z < -26 && z > -40 && x < -18) {
    const fade = Math.max(0, 1 - (-26 - z) / 14);
    return hillBaseHeight * fade;
  }
  return hillBaseHeight;
}

export function getZoneInfo(
  x: number,
  y: number,
  z: number,
): { name: string; elevation: number; atWork: boolean; inInterior: boolean; onBankRooftop: boolean } {
  const elevation = Math.round(y);

  if (x >= 33.4 && x <= 48.2 && z >= -86.2 && z <= -73.8 && y < 6) {
    return {
      name: 'Вертодром «Київ Sky» · Набережна',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  // New Kyiv Expansion Zones
  if (x >= 34 && x <= 152 && z >= 458 && z <= 568) {
    return {
      name: Math.hypot(x - 82, z - 520) < 12 ? 'Повітряна куля · Парк «Наталка»' : 'Оболонська набережна · Парк «Наталка»',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }
  if (x >= -76 && x <= -52 && z >= 294 && z <= 316 && y < 7) {
    return { name: 'Караоке & Більярд на Подолі', elevation, atWork: false, inInterior: true, onBankRooftop: false };
  }
  if (x >= -35 && x <= -13 && z >= -312 && z <= -291) {
    return {
      name: y >= 8 ? 'ЦУМ · Відкрита тераса на даху' : y >= 3 ? 'ЦУМ · 2 поверх (Бутіки)' : 'ЦУМ Київ · Скляний атріум',
      elevation,
      atWork: false,
      inInterior: y < 8,
      onBankRooftop: y >= 8,
    };
  }
  if (x >= 6 && x <= 30 && z >= -314 && z <= -284 && y < 16) {
    return {
      name: 'Будинок з химерами · Липки',
      elevation,
      atWork: false,
      inInterior: x >= 9.5 && x <= 26.5 && z >= -309.5 && z <= -294.5 && y < 12,
      onBankRooftop: false,
    };
  }
  if (x >= 16 && x <= 204 && z >= -610 && z <= -404) {
    let botName = 'Ботанічний сад ім. Гришко';
    let indoor = false;
    if (Math.hypot(x - 104, z + 468) < 17.5) {
      botName = 'Ботсад · Пальмова оранжерея';
      indoor = true;
    } else if (Math.hypot(x - 54, z + 482) < 12.2) {
      botName = 'Ботсад · Оранжерея кактусів';
      indoor = true;
    } else if (Math.hypot(x - 154, z + 482) < 12.2) {
      botName = 'Ботсад · Павільйон орхідей';
      indoor = true;
    } else if (Math.hypot(x - 58, z + 558) < 22) {
      botName = 'Ботсад · Японський сад сакури';
    } else if (Math.hypot(x - 164, z + 558) < 24) {
      botName = 'Видубицький монастир · Оглядовий майданчик';
    }
    return {
      name: botName,
      elevation,
      atWork: false,
      inInterior: indoor,
      onBankRooftop: false,
    };
  }
  if (x >= -238 && x <= -110 && z >= -544 && z <= -426) {
    return { name: 'Парк «Феофанія» · 3 озера & Собор', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 32 && x <= 230 && z >= -388 && z <= -368 && y < 7) {
    return { name: 'Міст Патона · Дніпро', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 256 && x <= 280 && z >= -422 && z <= -402 && y < 10.5) {
    return {
      name: y >= 3.8 ? 'ТРЦ Рівер Молл · 2 поверх (Аркади & Кіно)' : 'ТРЦ Рівер Молл · 1 поверх (Маркет & Фонтан)',
      elevation,
      atWork: false,
      inInterior: true,
      onBankRooftop: false,
    };
  }
  if (x >= 224 && x <= 448 && z >= -510 && z <= -286) {
    return { name: 'Лівий берег · Осокорки / Позняки', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 292 && x <= 386 && z >= -634 && z <= -524) {
    return { name: 'ТЕЦ-5 · Видубичі', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 34 && x <= 250 && z >= 358 && z <= 378 && y < 10) {
    return { name: 'Подільсько-Воскресенський міст', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 248 && x <= 526 && z >= 334 && z <= 590) {
    return { name: 'Троєщина · 50 панельних будинків', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 424 && x <= 538 && z >= 218 && z <= 324) {
    return { name: 'Арт-завод Платформа · Фестивальний квартал', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -364 && x <= -158 && z >= 604 && z <= 776) {
    return { name: 'Межигір’я · Галеон & Лебеді', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (Math.hypot(x - 20, z - 692) <= 6.2 && y >= 18) {
    return { name: 'Вишгородський маяк · Оглядовий балкон (24 м)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z >= 602) {
    return { name: 'Київське море · Київська ГЕС', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -152 && x <= -64 && z >= 106 && z <= 238) {
    return { name: 'Замкова гора · Панорама Подолу', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 146 && x <= 238 && z >= 262 && z <= 356) {
    return { name: 'Острів Муромець · X-Park', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -430 && x <= -274 && z >= 132 && z <= 268) {
    return { name: 'Мамаєва Слобода · Козацьке село', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 128 && x <= 174 && z >= 482 && z <= 490) {
    return { name: 'Міст-хвиля · Оболонський острів', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 170 && x <= 238 && z >= 440 && z <= 528) {
    return { name: 'Оболонський острів · Парк біля Дніпра', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 436 && x <= 526 && z >= 124 && z <= 220) {
    return { name: 'Парк «Кіото» · Пагода & Сад каменів', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -144 && x <= -96 && z >= -260 && z <= -228) {
    return { name: 'Національна опера України · Зал & Фойє', elevation, atWork: false, inInterior: true, onBankRooftop: false };
  }
  if (x >= -108 && x <= -64 && z >= -480 && z <= -428) {
    const insideCathedral = x >= -93.2 && x <= -78.8 && z >= -470.5 && z <= -441.5 && y < 17;
    return { name: insideCathedral ? 'Костел Святого Миколая · Органний зал' : 'Костел Святого Миколая · Неоготика', elevation, atWork: false, inInterior: insideCathedral, onBankRooftop: false };
  }
  if (x >= -372 && x <= -284 && z >= 14 && z <= 112) {
    return { name: 'КПІ ім. Ігоря Сікорського · Парк', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 116 && x <= 182 && z >= -302 && z <= -236) {
    return { name: 'Завод «Арсенал» · Kyiv Food Market', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -358 && x <= -270 && z >= -554 && z <= -430) {
    return { name: 'Протасів Яр · Гірськолижний комплекс', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -120 && x <= -44 && z >= -730 && z <= -668) {
    return { name: 'ТРЦ «Ocean Plaza» · Тунель-Акваріум & Акули', elevation, atWork: false, inInterior: true, onBankRooftop: false };
  }
  if (x >= -128 && x <= -36 && z >= -668 && z <= -636) {
    return { name: 'Площа біля ТРЦ «Ocean Plaza»', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 206 && x <= 292 && z >= -636 && z <= -508) {
    return { name: 'Набережна ТЕЦ-5 · Теплий ставок', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -298 && x <= -178 && z >= -720 && z <= -610) {
    return { name: 'Пирогів · Музей просто неба & Млини', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -350 && x <= -254 && z >= 324 && z <= 412) {
    return { name: 'Бабин Яр & Кирилівська церква', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -24 && x <= 122 && z >= -762 && z <= -628) {
    return { name: 'Голосіївський ліс · Озера & Колиба', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 0 && x <= 20 && z >= -288 && z <= -266) {
    return { name: 'ПінчукАртЦентр · Неонова галерея', elevation, atWork: false, inInterior: true, onBankRooftop: false };
  }
  if (x >= -106 && x <= -76 && z >= 208 && z <= 232) {
    return { name: 'Житній ринок на Подолі', elevation, atWork: false, inInterior: true, onBankRooftop: false };
  }
  if (x >= -256 && x <= -224 && z >= 288 && z <= 432) {
    return { name: 'Лісова траса трамвая №12 · Пуща-Водиця', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -135.5 && x <= -116.5 && z >= -844.0 && z <= -828.0) {
    if (y >= 36.0 && y <= 44.0) {
      return { name: 'Квартира Насти · 15 эт. (Фиолетовый дом)', elevation, atWork: false, inInterior: true, onBankRooftop: false };
    }
    if (y < 4.5) {
      return { name: 'Внутри: Лобби фиолетового дома · ЖК «Веселка»', elevation, atWork: false, inInterior: true, onBankRooftop: false };
    }
  }
  if (x >= -172 && x <= -80 && z >= -852 && z <= -760) {
    return { name: 'Закрытый ЖК «Веселка» · 5 башен (25 эт.)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (y >= 2.2 && y <= 8.0 && x >= -69.5 && x <= -60.0 && z >= -798.0 && z <= -770.0) {
    return { name: 'Станція метро «Васильківська» (ЖК «Веселка»)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (y >= 2.2 && y <= 8.0 && x >= -24.5 && x <= -15.5 && z >= -549.0 && z <= -531.0) {
    return { name: 'Станція метро «Деміївська» (Ocean Plaza)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }

  if (y >= 2.2 && y <= 8.0 && x >= -132.5 && x <= -125.5 && z >= -335.0 && z <= -317.0) {
    return { name: 'Станція метро «Виставковий центр (ВДНГ)»', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (y >= 2.2 && y <= 8.0 && x >= -170.5 && x <= -163.0 && z >= -212.5 && z <= -195.5) {
    return { name: 'Станція метро «Вокзальна» (Естакада)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (y >= 2.2 && y <= 8.0 && x >= -194.5 && x <= -187.0 && z >= 231.0 && z <= 249.0) {
    return { name: 'Станція метро «Політехнічна · Зоопарк»', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }

  if (y < 14 && x >= -226.0 && x <= -132.0 && z >= -392.0 && z <= -314.0) {
    const onVdngRink = x >= -184.0 && x <= -164.0 && z >= -338.0 && z <= -322.0;
    return {
      name: onVdngRink ? 'Ковзанка ВДНГ · «Зимова країна»' : 'ВДНГ «Зимова країна» · Київ',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }
  if (y < 14 && x >= -272.0 && x <= -175.0 && z >= -214.0 && z <= -134.0) {
    if (x >= -252.0 && x <= -235.5 && z >= -196.0 && z <= -154.0) {
      return { name: 'Зал очікування · ЖД Вокзал «Київ-Пасажирський»', elevation, atWork: false, inInterior: true, onBankRooftop: false };
    }
    if (x >= -257.6 && x < -252.0 && z >= -208.0 && z <= -142.0) {
      return { name: 'Перон №1 · Поїзд Інтерсіті+', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    return { name: 'Центральний ЖД вокзал «Київ-Пасажирський»', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (y < 14 && x >= -266.0 && x <= -170.0 && z >= 203.0 && z <= 282.0) {
    return { name: 'Київський Зоопарк («КиївЗоо»)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }

  if (y < -1.1 && x >= 120 && x <= 141 && z >= 15 && z <= 36) {
    return {
      name: 'Замерзлий Дніпро · Хокей-арена',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (y < -1.1 && x >= 52 && x <= 126 && z >= 72 && z <= 214) {
    return {
      name: 'Льодовий гоночний трек · Дніпро',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (y < -1.1 && x >= 36 && x <= 147 && z >= -245 && z <= 255) {
    return {
      name: 'Замерзлий Дніпро · Льодовий трек',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (
    y < -0.25 &&
    ((x >= -33.0 && x <= 4.6 && z >= -229.8 && z <= -181.2) ||
      (x >= -11.5 && x <= -4.5 && z >= -203.5 && z <= -191.5) ||
      (x >= -26.0 && x <= -20.0 && z >= -184.0 && z <= -171.0))
  ) {
    return {
      name: y < -4.2 ? 'Внутри: ТЦ «Глобус» · Бутік, Фудкорт та Атріум' : 'Внутри: Спуск у ТЦ «Глобус»',
      elevation,
      atWork: false,
      inInterior: true,
      onBankRooftop: false,
    };
  }

  if (y >= 2.2 && x >= 33.4 && x <= 45.0) {
    if (z >= 168.0 && z <= 194.5) {
      return { name: 'Станція метро «Контрактова площа» (Естакада)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    if (z >= 16.0 && z <= 42.5) {
      return { name: 'Станція метро «Поштова площа» (Естакада)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    if (z >= -174.0 && z <= -147.5) {
      return { name: 'Станція метро «Майдан Незалежності» (Естакада)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    if (z >= -222.0 && z <= -195.5) {
      return { name: 'Станція метро «Хрещатик» (Естакада)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
  }
  if (x >= -62.2 && x <= -51.0 && z >= -353.5 && z <= -336.5) {
    return { name: 'Станція метро «Олімпійська» (Естакада)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (y >= 11.5 && x >= 88.5 && x <= 102.5 && z >= -292.5 && z <= -275.5) {
    return { name: 'Станція метро «Арсенальна» · Панорамний схил', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (y >= 14.0 && x >= -214.5 && x <= -197.5 && z >= 87.5 && z <= 109.0) {
    return { name: 'Станція метро «Університет» (Естакада)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }

  // UKRSIBBANK 6th-Floor Observation Rooftop & 2nd Floor Office
  if (x >= 5.6 && x <= 21.4 && z >= 95.8 && z <= 115.2) {
    if (y >= 24.0) {
      return {
        name: 'Смотровая крыша УкрСиббанка (6 эт.)',
        elevation,
        atWork: true,
        inInterior: false,
        onBankRooftop: true,
      };
    }
    if (y >= 3.5) {
      return {
        name: 'Внутри: УкрСиббанк · 2 этаж (Офис)',
        elevation,
        atWork: true,
        inInterior: true,
        onBankRooftop: false,
      };
    }
  }

  // Ground-floor enterable building interiors
  if (y < 3) {
    if (x > 6.2 && x < 20.8 && z > 96.4 && z < 114.2) {
      return {
        name: 'Внутри: УкрСиббанк · 1 этаж',
        elevation,
        atWork: true,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 4.0 && x < 20.5 && z > 128.8 && z < 143.2) {
      return {
        name: 'АЗС и СТО «Поділ»',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x > -18.8 && x < -10.0 && z > 23.4 && z < 34.6) {
      return {
        name: 'Внутри: Кофейня «Подол Кава»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > -18.8 && x < -10.0 && z > 60.0 && z < 71.0) {
      return {
        name: 'Внутри: Супермаркет «Поділ Маркет»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 6.6 && x < 20.4 && z > 60.0 && z < 71.0) {
      return {
        name: 'Внутри: Пекарня «Хліб і Сіль»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    // Maidan metro pavilion removed to keep Головпоштамт open
    if (x > 10.4 && x < 21.0 && z > -186.5 && z < -174.5) {
      return {
        name: 'Внутри: Головпоштамт · Київ',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 10.4 && x < 21.0 && z > -205.5 && z < -191.5) {
      return {
        name: 'Внутри: Крамниця подарунків «Хрещатик»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 10.6 && x < 21.4 && z > -233.6 && z < -218.4) {
      return {
        name: 'Внутри: Зимова оранжерея «Київський сад»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (Math.hypot(x + 37.0, z - 219.0) < 5.6) {
      return {
        name: 'Внутри: Київський Планетарій · Зоряний купол',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 33.4 && x < 39.5 && z > 10.0 && z < 17.5) {
      return {
        name: 'Внутри: Вестибюль метро «Поштова площа»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 33.4 && x < 39.5 && z > 159.5 && z < 168.5) {
      return {
        name: 'Внутри: Вестибюль метро «Контрактова площа»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 6.4 && x < 20.6 && z > 212.5 && z < 229.5) {
      return {
        name: 'Внутри: Галерея Гостиного двора',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 6.0 && x < 21.0 && z > 256.0 && z < 276.0) {
      return {
        name: 'Внутри: Музей Києва та Подолу',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > -20.5 && x < -8.5 && z > 255.0 && z < 277.0) {
      return {
        name: 'Зимова ковзанка (На льду)',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x > -42.5 && x < -31.5 && z > 256.0 && z < 276.0) {
      return {
        name: 'Внутри: Кінотеатр «Жовтень»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 34.4 && x < 45.6 && z > -27.6 && z < -8.4) {
      return {
        name: 'Внутри: Київський Річковий вокзал',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 7.2 && x < 20.6 && z > -86.0 && z < -66.0) {
      return {
        name: 'Внутри: Автосалон «Поділ Моторс»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 52.4 && x < 63.6 && z > -28.4 && z < -7.6) {
      return {
        name: 'На борту: Теплоход «Каштан»',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x > 176.2 && x < 187.8 && z > 6.5 && z < 17.5) {
      return {
        name: 'Внутри: Труханів Павільйон',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
  }

  if (x >= -78 && x <= -71 && z >= -63 && z <= -21 && y >= 22) {
    return {
      name: 'Скляний міст над Подолом',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }
  if (x >= -115 && x <= -63 && z >= -112 && z <= -62 && y >= 22) {
    return {
      name: 'Хрещатий парк · Арка Свободи',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (x >= 33.4 && x <= 148.5 && z >= 2.0 && z <= 8.0) {
    return {
      name: 'Пішохідний міст через Дніпро',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (
    x >= 138.0 &&
    x <= 149.2 &&
    ((z >= 39.2 && z <= 44.8) || (z >= -30.8 && z <= -25.2))
  ) {
    return {
      name: 'Рыбацкий пирс · Труханів острів',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (y >= 42.0 && Math.hypot(x - 83.2, z + 333.5) < 8.5) {
    return {
      name: 'Оглядовий майданчик · Щит «Батьківщина-Мати» (49 м)',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (y >= 2.8 && x >= 44 && x <= 176 && z >= 230 && z <= 236) {
    return {
      name: 'Міст Метро через Дніпро (Висота 4.5 м)',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (x >= 178 && x <= 190 && z >= 145 && z <= 176) {
    return {
      name: 'Венеціанський міст · Гідропарк',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (x >= 148 && x <= 224 && z >= 176 && z <= 256) {
    if (x >= 153 && x <= 174 && z >= 211 && z <= 237 && y >= 1.4) {
      return { name: 'Станція метро «Гідропарк» (Естакада)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    if (Math.hypot(x - 196, z - 206) < 12) {
      return { name: 'Гідропарк · Легендарна качалка', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    if (Math.hypot(x - 172, z - 192) < 9.5) {
      return { name: 'Гідропарк Бістро · Зимове кафе', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    if (Math.hypot(x - 180, z - 218) < 10) {
      return { name: 'Гідропарк · Святкова площа та ялинка', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    return { name: 'Гідропарк · Зимовий острів', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }

  if (x >= 148.0 && z <= 146.0) {
    if (x >= 184 && x <= 212 && z >= 90 && z <= 104 && y > 1.8) {
      return {
        name: 'Лижний трамплін · Труханів острів',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x >= 172 && x <= 202 && z >= 120 && z <= 128 && y > 1.2) {
      return {
        name: 'Мотузковий парк · Труханів острів',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x >= 165 && x <= 198 && z >= 23 && z <= 45) {
      return {
        name: 'Хаскі-парк та Мангал · Труханів острів',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x >= 167 && x <= 195 && z >= -24 && z <= -3) {
      return {
        name: 'Сніговий лабіринт · Труханів острів',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x >= 150.4 && x <= 155.6 && z >= 85.4 && z <= 98.5 && y > 1.8) {
      return {
        name: 'Оглядова вежа · Труханів острів',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (Math.hypot(x - 196, z + 10) < 7.2) {
      return {
        name: 'Труханів острів · Карпатський чан',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    const nearCampOrSport =
      Math.hypot(x - 153.5, z + 14) < 8 || Math.hypot(x - 165, z - 56) < 9;
    return {
      name: nearCampOrSport
        ? 'Труханів острів · Спорт и костёр'
        : 'Труханів острів · Парк і велодоріжка',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  const atWork = x > 3 && x < 26 && z > 84 && z < 114 && y < 3;

  if (y > 22 && x < -65) {
    if (x < -92 && z > -8 && z < 16) {
      return { name: 'Михайлівський Золотоверхий собор', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    if (x > -81 && z > -10 && z < 2) {
      return { name: 'Верхняя станция фуникулёра', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    return { name: 'Михайловская гора · Смотровая', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -17.5 && y >= 1 && y <= 22 && z < 40) {
    if (z > -8 && z < 0) {
      return { name: 'Склон фуникулёра', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    return { name: 'Лестница Владимирской горки', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (atWork) {
    return { name: 'Андреевская, 2/12 · УкрСиббанк', elevation, atWork: true, inInterior: false, onBankRooftop: false };
  }
  if (Math.hypot(x + 175.0, z - 355.0) <= 7.0) {
    if (y >= 86.0) {
      return {
        name: 'Оглядовий майданчик · Телевежа (92 м)',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (y >= 44.0) {
      return {
        name: 'Оглядовий ярус · Телевежа (50 м)',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (Math.hypot(x + 175.0, z - 355.0) <= 5.6 && y < 6.0) {
      return {
        name: 'Внутри: Вестибюль Київської Телевежі (Ліфт)',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
  }
  if (x >= -208.0 && x <= -142.0 && z >= 325.0 && z <= 385.0 && y < 12) {
    return {
      name: 'Київська Телевежа · Сирець',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }
  if (y >= 2.2 && y <= 8.0 && x >= -263.0 && x <= -255.0 && z >= -248.0 && z <= -228.0) {
    return {
      name: 'Станція метро «Аеропорт Жуляни» (Естакада)',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }
  if (x >= -385.0 && x <= -240.0 && z >= -405.0 && z <= -140.0 && y < 12) {
    const inTerminal = x >= -296.0 && x <= -270.0 && z >= -290.0 && z <= -250.0;
    return {
      name: inTerminal ? 'Зал очікування · Аеропорт «Київ» (Жуляни · IEV)' : 'Аеропорт «Київ» (Жуляни · IEV)',
      elevation,
      atWork: false,
      inInterior: inTerminal,
      onBankRooftop: false,
    };
  }
  if (y >= 2.2 && y <= 8.0 && x >= 252.0 && x <= 272.0 && z >= 229.0 && z <= 236.0) {
    return {
      name: 'Станція метро «Аеропорт Бориспіль» (Естакада)',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }
  if (x >= 220.0 && x <= 276.0 && z >= 178.0 && z <= 194.0 && y < 12) {
    return {
      name: 'Естакада · Бориспільський міст',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }
  if (x >= 254.0 && x <= 395.0 && z >= 50.0 && z <= 325.0 && y < 12) {
    const inHangar = x >= 313.0 && x <= 335.0 && z >= 110.0 && z <= 134.0;
    const inTerminal = x >= 277.0 && x <= 303.0 && z >= 166.0 && z <= 206.0;
    return {
      name: inHangar
        ? 'Внутри: Авіаційний ангар «Бориспіль»'
        : inTerminal
          ? 'Зал очікування · Аеродром «Бориспіль» (KBP)'
          : 'Міжнародний аеродром «Бориспіль» (KBP)',
      elevation,
      atWork: false,
      inInterior: inTerminal || inHangar,
      onBankRooftop: false,
    };
  }
  if (y < -2.4 && x >= -169.0 && x <= -113.0 && z >= 448.0 && z <= 523.0) {
    return {
      name: 'Підземний паркінг B1 · ЖК «Київські Пагорби»',
      elevation,
      atWork: false,
      inInterior: true,
      onBankRooftop: false,
    };
  }
  if (x >= -151.0 && x <= -125.0 && z >= 484.0 && z <= 514.0) {
    if (y >= 85.0) {
      return {
        name: z < 490.0 ? 'Балкон 30-го поверху · ЖК «Київські Пагорби» (90 м)' : 'Внутри: Квартира 30-й поверх · ЖК «Київські Пагорби»',
        elevation,
        atWork: false,
        inInterior: z >= 490.0,
        onBankRooftop: false,
      };
    }
    if (y >= 40.0) {
      return {
        name: 'Внутри: ЖК «Київські Пагорби» · 15 поверх · Sky Lounge',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (z >= 490.0) {
      return {
        name: 'Внутри: ЖК «Київські Пагорби» · Башня 1 (Гранд-лобі)',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
  }
  if (x >= -222.0 && x <= -40.0 && z >= 440.0 && z <= 575.0) {
    return {
      name: 'ЖК «Київські Пагорби» · Околиця міста (10 хмарочосів)',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }
  if (x >= -44 && x <= 22 && z >= 326 && z <= 408) {
    if (y >= 22.0) {
      return { name: 'ЖК «Поділ Sky Residence» · Пентхаус-тераса', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    if (y >= 15.0 && x >= -18.5 && x <= 4.5 && z >= 365.5 && z <= 386.5) {
      return { name: 'Внутри: Квартира Никиты · ЖК «Поділ Sky»', elevation, atWork: false, inInterior: true, onBankRooftop: false };
    }
    if (x >= -18.5 && x <= 4.5 && z >= 365.5 && z <= 386.5) {
      return { name: 'Внутри: ЖК «Поділ Sky Residence» · Гранд-холл', elevation, atWork: false, inInterior: true, onBankRooftop: false };
    }
    return { name: 'ЖК «Поділ Sky Residence» · Елітний двір', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 6 && x <= 22 && z >= 294 && z <= 316) {
    return { name: 'Тюнінг-ательє «Поділ Кастом»', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 33.4 && x <= 44.5 && z >= 205.5 && z <= 231.5 && y >= 1.2) {
    return { name: 'Станція метро «Дніпро» (Естакада)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= 33 && x <= 94 && z >= -362 && z <= -246 && y >= 15.0) {
    if (Math.hypot(x - 80, z + 338) < 6.4 && y < 29.0) {
      return { name: 'Внутри: Музей монументу «Батьківщина-Мати»', elevation, atWork: false, inInterior: true, onBankRooftop: false };
    }
    if (y >= 40.0 && Math.hypot(x - 83, z + 333) < 12) {
      return { name: 'Щит «Батьківщини-Мати» · Оглядовий майданчик (48.8 м)', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    if (Math.hypot(x - 80, z + 338) < 18) {
      return { name: 'Монумент «Батьківщина-Мати» · Парк Слави', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    if (z >= -277) {
      return { name: 'Маріїнський палац · Палацовий парк', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    return { name: 'Києво-Печерська Лавра · Парк Слави', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -136.5 && x <= -87.5 && z >= 92.0 && z <= 136.5 && y >= 14.0) {
    return { name: 'Пейзажна алея · Панорама Подолу', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x <= -182 && z >= 42 && z <= 98 && y >= 14) {
    if (x <= -234) {
      return { name: 'КНУ ім. Тараса Шевченка · Червоний корпус', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    return { name: 'Парк імені Тараса Шевченка', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -36 && x <= 18 && z >= -378 && z <= -324) {
    return { name: 'НСК «Олімпійський» · Головна арена', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -27 && x <= -3 && z >= -287 && z <= -262 && y < 4) {
    return { name: 'Внутри: Бессарабський ринок', elevation, atWork: false, inInterior: true, onBankRooftop: false };
  }
  if (x >= 5 && x <= 16 && z >= -266 && z <= -255) {
    return { name: 'Київська перепічка · Хрещатик', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 308) {
    return { name: 'Північний Поділ · Sky Residence', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 282) {
    return { name: 'Улица Щекавицкая', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 249 && z <= 282) {
    if (x < -30) return { name: 'Кинотеатр «Жовтень» · Подол', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    return { name: 'Северный Подол · Музей и Ковзанка', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 238 && z <= 249) {
    return { name: 'Улица Ярославская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 205 && x < -6 && x > -23) {
    return { name: 'Колесо обозрения · Контрактовая', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 192) {
    return { name: 'Контрактовая площадь', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 154 && z < 166) {
    return { name: 'Улица Спасская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 118 && z < 130) {
    return { name: 'Улица Борисоглебская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 82 && z < 94) {
    return { name: 'Улица Андреевская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 49 && z < 59 && x > -34) {
    return { name: 'Улица Игоревская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -64 && z > 52) {
    return { name: 'Улица Хорива · Подол', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -34 && z > 52) {
    return { name: 'Улица Межигорская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -19 && x >= -34 && z > 52) {
    return { name: 'Улица Константиновская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x > 22 && z > 18) {
    return { name: 'Набережно-Крещатицкая', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 23) {
    return { name: 'Улица Петра Сагайдачного', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x > 1 && x < 12 && z > 7 && z < 19) {
    return { name: 'Метро «Почтовая площадь»', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x > 25) {
    return { name: 'Набережная Днепра', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -8 && z > -10 && z < 2) {
    return { name: 'Нижняя станция фуникулёра', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z < -4 && z > -46 && x > -22 && x < 24 && y < 3) {
    return { name: 'Різдвяний ярмарок · Поштова', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x <= -162 && z >= 52 && z <= 82 && y >= 14) {
    return { name: 'Золоті Ворота · Верхній Київ', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x <= -108 && x > -162 && z >= 42 && z <= 92 && y >= 14) {
    return { name: 'Софійська площа · Свята Софія', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -64 && x <= -52 && z >= 46 && z <= 59 && y >= 7) {
    return { name: 'Замок Річарда Левове Серце · Андріївський', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x <= -82 && z >= 52 && z <= 82) {
    return { name: 'Андріївська церква · Оглядова тераса', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -31 && x > -82 && z >= 58 && z <= 78) {
    return { name: 'Андріївський узвіз · Вернісаж', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x <= -82 && z >= -216 && z <= -194) {
    return { name: 'Меморіал Героїв Небесної Сотні · Каплиця', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -44 && x > -82 && z >= -216 && z <= -194) {
    return { name: 'Алея Героїв Небесної Сотні', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -17.5 && x <= 1.5 && z >= -242.5 && z <= -227.0 && y >= 3.0) {
    const floorLabel =
      y >= 11.4
        ? z >= -233.2
          ? 'Готель «Україна» · Панорамний балкон (3 пов.)'
          : 'Готель «Україна» · 3 поверх · Sky Lounge'
        : y >= 7.2
          ? 'Готель «Україна» · 2 поверх · Ресторан і Номер'
          : 'Готель «Україна» · 1 поверх · Хол і рецепція';
    return {
      name: floorLabel,
      elevation,
      atWork: false,
      inInterior: z <= -233.0,
      onBankRooftop: false,
    };
  }
  if (x >= 33.4 && x <= 45.2 && z >= -58.5 && z <= -49.5) {
    return { name: 'Набережна · Пам’ятник засновникам Києва', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z <= -250 && x >= -46 && x <= 32) {
    return { name: 'Хрещатик · Бессарабський квартал', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z <= -152 && x >= -44 && x <= 26) {
    if (x < -25 && z > -205 && z < -184) {
      return { name: 'Сцена Майдану LIVE · Концерт', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    return { name: 'Майдан Незалежності · Центр Києва', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z <= -46 && y < 3) {
    return { name: 'Володимирський узвіз · Набережна', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  return { name: 'Почтовая площадь', elevation, atWork: false, inInterior: false, onBankRooftop: false };
}

export function resolvePlayerCollisions(
  nextX: number,
  nextZ: number,
  currentY: number,
  colliders: BoxCollider[],
  radius = 0.55,
  stayOnRoadPlane = false,
): { x: number; z: number; hit: boolean } {
  let x = nextX;
  let z = nextZ;
  let hit = false;

  if (stayOnRoadPlane) {
    const onIcePlaneCar = currentY < -0.95 && x >= 36.2 && x <= 146.0 && z >= -40.0 && z <= 250.0;
    const onNorthIceRampCar = x >= 31.5 && x <= 48.5 && z >= 107.4 && z <= 115.6 && currentY > -2.35;
    const onVdngRoadCar = x < -52.0 && z >= -358.0 && z <= -332.0;
    const onVokzalRoadCar = x < -46.5 && z >= -188.0 && z <= -162.0;
    const onZooRoadCar = x < -81.5 && z >= 232.0 && z <= 256.0;
    const onTvTowerRoadCar = x >= -206.0 && x <= -44.0 && z >= 332.0 && z <= 378.0;
    const onZhulianyCar =
      (x >= -380.0 && x <= -240.0 && z >= -400.0 && z <= -132.0) ||
      (x >= -276.0 && x <= -40.0 && z >= -274.5 && z <= -261.5);
    const onB1ParkingCar =
      (currentY < -2.2 && x >= -168.5 && x <= -114.0 && z >= 485.8 && z <= 522.0) ||
      (x >= -167.0 && x <= -160.0 && z >= 447.5 && z <= 486.5 && currentY < 1.5);
    const onTvToPagorbyCar = x >= -158.0 && x <= -146.0 && z >= 350.0 && z <= 452.5;
    const onSkyToPagorbyCar = x >= -17.0 && x <= -5.0 && z >= 404.0 && z <= 452.5;
    const onOutskirtsLinkCar = x >= -54.0 && x <= -42.0 && z >= 408.0 && z <= 452.5;
    const onOutskirtsBlvdCar = x >= -216.0 && x <= 32.0 && z >= 440.0 && z <= 452.5;
    const onBoryspilRoadCar = x >= 220.0 && x <= 390.0 && z >= 179.0 && z <= 193.0;
    const onPatonAndOsokorkyCar =
      (x >= 27.0 && x <= 448.0 && z >= -386.5 && z <= -369.5) ||
      (x >= 224.0 && x <= 448.0 && z >= -510.0 && z <= -286.0);
    const onObolonRoadCar = x >= 26.0 && x <= 136.0 && z >= 444.0 && z <= 570.0;
    const onPodilBridgeAndTroCar =
      (x >= 28.0 && x <= 250.0 && z >= 359.5 && z <= 376.5) ||
      (x >= 246.0 && x <= 518.0 && z >= 334.0 && z <= 586.0);
    if (onPodilBridgeAndTroCar) {
      if (x < 246.0) {
        x = THREE.MathUtils.clamp(x, 28.0, 250.0);
        z = THREE.MathUtils.clamp(z, 360.5, 375.5);
      } else {
        x = THREE.MathUtils.clamp(x, 246.0, 516.0);
        z = THREE.MathUtils.clamp(z, 336.0, 584.0);
      }
    } else if (onPatonAndOsokorkyCar) {
      if (x < 224.0) {
        x = THREE.MathUtils.clamp(x, 27.0, 226.0);
        z = THREE.MathUtils.clamp(z, -385.5, -370.5);
      } else {
        x = THREE.MathUtils.clamp(x, 224.0, 446.0);
        z = THREE.MathUtils.clamp(z, -508.0, -288.0);
      }
    } else if (onObolonRoadCar) {
      x = THREE.MathUtils.clamp(x, 26.0, 134.0);
      z = THREE.MathUtils.clamp(z, 444.0, 568.0);
    } else if (onB1ParkingCar) {
      if (z < 485.8) {
        x = THREE.MathUtils.clamp(x, -166.2, -160.8);
        z = THREE.MathUtils.clamp(z, 447.0, 487.0);
      } else {
        x = THREE.MathUtils.clamp(x, -167.0, -115.2);
        z = THREE.MathUtils.clamp(z, 486.4, 520.8);
      }
    } else if (onZhulianyCar) {
      if (x <= -240.0) {
        x = THREE.MathUtils.clamp(x, -378.0, -240.0);
        z = THREE.MathUtils.clamp(z, -398.0, -148.0);
      } else {
        x = THREE.MathUtils.clamp(x, -276.0, -42.0);
        z = THREE.MathUtils.clamp(z, -273.5, -262.5);
      }
    } else if (onTvTowerRoadCar) {
      x = THREE.MathUtils.clamp(x, -204.0, -44.0);
      z = THREE.MathUtils.clamp(z, 334.0, 376.0);
    } else if (onIcePlaneCar) {
      x = THREE.MathUtils.clamp(x, 36.5, 145.5);
      z = THREE.MathUtils.clamp(z, -38.0, 248.0);
    } else if (onNorthIceRampCar) {
      x = THREE.MathUtils.clamp(x, 31.0, 48.5);
      z = THREE.MathUtils.clamp(z, 108.2, 114.8);
    } else if (onVdngRoadCar) {
      x = THREE.MathUtils.clamp(x, -145.5, 31.8);
      z = THREE.MathUtils.clamp(z, -351.2, -338.8);
    } else if (onVokzalRoadCar) {
      x = THREE.MathUtils.clamp(x, -234.0, 31.8);
      z = THREE.MathUtils.clamp(z, -180.8, -169.2);
    } else if (onZooRoadCar) {
      x = THREE.MathUtils.clamp(x, -212.0, 31.8);
      z = THREE.MathUtils.clamp(z, 238.5, 249.5);
    } else if (onBoryspilRoadCar) {
      x = THREE.MathUtils.clamp(x, 222.0, 388.0);
      z = THREE.MathUtils.clamp(z, 180.5, 191.5);
    } else if (onTvToPagorbyCar) {
      x = THREE.MathUtils.clamp(x, -157.0, -147.0);
      z = THREE.MathUtils.clamp(z, 350.0, 451.5);
    } else if (onSkyToPagorbyCar) {
      x = THREE.MathUtils.clamp(x, -16.0, -6.0);
      z = THREE.MathUtils.clamp(z, 404.0, 451.5);
    } else if (onOutskirtsBlvdCar) {
      x = THREE.MathUtils.clamp(x, -214.0, 31.5);
      z = THREE.MathUtils.clamp(z, 441.0, 451.5);
    } else if (onOutskirtsLinkCar) {
      x = THREE.MathUtils.clamp(x, -53.0, -43.0);
      z = THREE.MathUtils.clamp(z, 408.0, 451.5);
    } else {
      const minAllowedX = z >= 320.0 ? -52.0 : z >= 49.5 ? -81.5 : z <= -146.5 ? -46.5 : -17.0;
      const maxAllowedX = z >= 108.0 && z <= 115.0 ? 36.0 : 31.8;
      if (x < minAllowedX) {
        x = minAllowedX;
        hit = true;
      }
      if (x > maxAllowedX) {
        x = maxAllowedX;
        hit = true;
      }
      if (z < -392.0) {
        z = -392.0;
        hit = true;
      }
      if (z > 452.0 && !(x >= -54.0 && x <= 32.0)) {
        z = 452.0;
        hit = true;
      }
    }
  } else {
    const onMotherlandShield = currentY >= 40.0 && x >= 79.0 && x <= 87.0 && z >= -339.0 && z <= -331.0;
    const onMetroBridgeWestStairs = x >= 33.3 && x <= 36.9 && z >= 205.2 && z <= 216.6;
    const onHydroparkMetroStairs = x >= 158.6 && x <= 167.4 && z >= 210.8 && z <= 222.8;
    const onMetroBridgeOrPlatform =
      currentY >= 2.6 &&
      ((x >= 35.4 && x <= 44.4 && z >= 215.8 && z <= 231.8) ||
        (x >= 43.2 && x <= 56.2 && z >= 231.5 && z <= 235.4) ||
        (x >= 55.4 && x <= 176.2 && z >= 231.5 && z <= 235.6) ||
        (x >= 152.5 && x <= 173.5 && z >= 221.8 && z <= 235.5));
    const onWaterfrontMetroStation =
      (x >= 33.3 &&
        x <= 36.9 &&
        ((z >= 167.8 && z <= 178.4) ||
          (z >= 15.8 && z <= 26.4) ||
          (z >= -174.2 && z <= -163.6) ||
          (z >= -222.2 && z <= -211.6))) ||
      (currentY >= 2.6 &&
        x >= 35.4 &&
        x <= 44.4 &&
        ((z >= 177.5 && z <= 194.2) ||
          (z >= 25.5 && z <= 42.2) ||
          (z >= -164.5 && z <= -147.8) ||
          (z >= -212.5 && z <= -195.8)));
    const onArsenalnaBluff =
      currentY >= 11.5 &&
      ((x >= 90.8 && x <= 97.4 && z >= -286.2 && z <= -281.8) ||
        (x >= 96.8 && x <= 101.6 && z >= -292.2 && z <= -275.8));
    const onUniversytetPlatform =
      currentY >= 14.0 && x >= -214.0 && x <= -198.0 && z >= 96.0 && z <= 108.2;
    const onOlimpiyskaViaduct =
      (x >= -58.2 && x <= -52.8 && z >= -347.2 && z <= -342.8) ||
      (currentY >= 2.6 && x >= -61.8 && x <= -57.6 && z >= -353.2 && z <= -336.8);
    const onIceRamp = x >= 32.8 && x <= 48.0 && z >= -36.5 && z <= -29.5 && currentY > -2.35;
    const onNorthIceRamp = x >= 32.8 && x <= 48.0 && z >= 107.8 && z <= 115.2 && currentY > -2.35;
    const onTrukhanivIceRamp = x >= 137.5 && x <= 148.6 && z >= 14.8 && z <= 20.2 && currentY > -2.35;
    const onHydroparkIceRamp = x >= 137.5 && x <= 148.6 && z >= 191.8 && z <= 198.2 && currentY > -2.35;
    const onFrozenRiverIce = currentY <= -0.95 && x >= 36.2 && x <= 146.8 && z >= -245.0 && z <= 255.0;
    const onBridgeSpan = z >= 2.1 && z <= 7.9 && x >= 32.8 && x <= 149.2 && currentY > -1.0;
    const onVenetianBridge = x >= 178.0 && x <= 190.0 && z >= 144.0 && z <= 177.0 && currentY > -1.0;
    const onHydropark = x >= 147.8 && x <= 224.2 && z >= 175.5 && z <= 256.2 && currentY > -1.1;
    const onLavraHill =
      x >= 32.0 &&
      x <= 94.5 &&
      z >= -360.5 &&
      z <= -245.5 &&
      (currentY >= 1.0 || (x <= 38.0 && z >= -292.0 && z <= -278.0));
    const onPeizazhna = currentY >= 12.0 && x >= -136.5 && x <= -87.5 && z >= 78.0 && z <= 136.5;
    const onEliteUpperFloor = currentY >= 14.5 && x >= -19.0 && x <= 5.0 && z >= 365.0 && z <= 387.0;
    const onRiverPortArea =
      currentY > -1.8 &&
      ((x >= 32.8 && x <= 46.2 && z >= -28.0 && z <= -8.0) ||
        (x >= 45.0 && x <= 53.0 && z >= -20.2 && z <= -15.8) ||
        (x >= 52.6 && x <= 63.4 && z >= -28.0 && z <= -8.0));
    const onFishingPier =
      x >= 138.0 &&
      x <= 149.5 &&
      ((z >= 39.5 && z <= 44.5) || (z >= -30.5 && z <= -25.5));
    const onTrukhaniv = ((x >= 147.8 && z <= 145.5 && currentY > -1.15) || onFishingPier);

    const onFoundersPier = currentY > -1.2 && x >= 32.8 && x <= 45.2 && z >= -58.5 && z <= -49.5;
    const onGlobusUnderground =
      currentY < -1.5 &&
      ((x >= -32.2 && x <= 4.2 && z >= -229.2 && z <= -181.5) ||
        (x >= -10.8 && x <= -5.2 && z >= -203.2 && z <= -191.5) ||
        (x >= -25.4 && x <= -20.6 && z >= -183.5 && z <= -171.5));

    const onHelipadPier = currentY > -1.2 && x >= 32.8 && x <= 48.2 && z >= -86.2 && z <= -73.8;
    const onTvTowerUpperDeck =
      currentY >= 44.0 && Math.hypot(x + 175.0, z - 355.0) <= 8.0;
    const onZhulianyMetro =
      (x >= -268.5 && x <= -261.8 && z >= -240.5 && z <= -235.5) ||
      (currentY >= 2.4 && x >= -262.2 && x <= -255.8 && z >= -247.5 && z <= -228.5);
    const onBoryspilMetro =
      (x >= 259.5 && x <= 264.5 && z >= 223.0 && z <= 230.0) ||
      (currentY >= 2.4 && x >= 252.8 && x <= 271.2 && z >= 229.4 && z <= 235.8);
    const onOutskirtsTower1Upper =
      currentY >= 40.0 && x >= -150.5 && x <= -125.5 && z >= 484.0 && z <= 513.5;
    const onOutskirtsB1 =
      (currentY < -2.2 && x >= -168.5 && x <= -114.0 && z >= 485.8 && z <= 522.0) ||
      (x >= -167.0 && x <= -160.0 && z >= 447.5 && z <= 486.5 && currentY < 1.5);
    const onOutskirtsJkArea =
      currentY < 6.0 &&
      ((x >= -221.0 && x <= 32.0 && z >= 440.0 && z <= 574.0) ||
        (x >= -56.0 && x <= 32.0 && z >= 404.0 && z <= 454.0) ||
        (x >= -162.0 && x <= -142.0 && z >= 350.0 && z <= 454.0));
    const onTvTowerDistrict =
      currentY < 8.0 && x >= -208.0 && x <= -44.0 && z >= 325.0 && z <= 385.0;
    const onZhulianyDistrict =
      currentY < 8.0 &&
      ((x >= -385.0 && x <= -225.0 && z >= -405.0 && z <= -130.0) ||
        (x >= -275.0 && x <= -40.0 && z >= -275.0 && z <= -261.0));
    const onBoryspilDistrict =
      currentY > -1.2 &&
      ((x >= 220.0 && x <= 278.0 && z >= 176.0 && z <= 198.0) ||
        (x >= 254.0 && x <= 278.0 && z >= 186.0 && z <= 230.0) ||
        (x >= 274.0 && x <= 394.0 && z >= -20.0 && z <= 276.0));
    const onParkSlavySkiCorridor =
      x >= 89.0 && x <= 134.0 && z >= -311.0 && z <= -293.0 && currentY > -2.5;
    const onVolodymyrSkiCorridor =
      x >= -77.0 && x <= -17.0 && z >= 19.0 && z <= 37.0 && currentY > -1.0;
    const onVdngDistrict =
      currentY < 10.0 &&
      x < -55.0 &&
      ((x <= -129.0 && z >= -394.0 && z <= -312.0) ||
        (x > -129.0 && z >= -357.0 && z <= -333.0));
    const onVokzalDistrict =
      currentY < 10.0 &&
      x < -46.5 &&
      ((x <= -156.0 && z >= -220.0 && z <= -130.0) ||
        (x > -156.0 && z >= -187.0 && z <= -163.0));
    const onZooDistrict =
      currentY < 10.0 &&
      x < -83.5 &&
      ((x <= -176.0 && z >= 198.0 && z <= 286.0) ||
        (x > -176.0 && z >= 232.0 && z <= 256.0));
    const onObolonWalk = x >= 14.0 && x <= 156.0 && z >= 442.0 && z <= 574.0;
    const onKaraokeWalk = x >= -130.0 && x <= -30.0 && z >= 274.0 && z <= 332.0;
    const onTsumWalk =
      (x >= -74.0 && x <= -56.0 && z >= -260.0 && z <= -228.0) ||
      (x >= -58.0 && x <= -10.0 && z >= -315.0 && z <= -286.0);
    const onLypkyMetroWalk = x >= 56.0 && x <= 96.0 && z >= -226.0 && z <= -194.0;
    const onChimerasWalk = x >= -2.0 && x <= 23.0 && z >= -318.0 && z <= -280.0;
    const onBotanicalWalk = x >= 14.0 && x <= 208.0 && z >= -614.0 && z <= -396.0;
    const onFeofaniaWalk = x >= -244.0 && x <= -108.0 && z >= -548.0 && z <= -416.0;
    const onPatonWalk = x >= 27.0 && x <= 235.0 && z >= -388.0 && z <= -368.0;
    const onOsokorkyWalk = x >= 220.0 && x <= 452.0 && z >= -514.0 && z <= -284.0;
    const onTec5Walk = x >= 290.0 && x <= 488.0 && z >= -638.0 && z <= -508.0;
    const onPodilBridgeWalk = x >= 31.0 && x <= 254.0 && z >= 358.0 && z <= 378.0;
    const onTroieshchynaWalk = x >= 240.0 && x <= 544.0 && z >= 332.0 && z <= 654.0;
    const onArtZavodWalk = x >= 406.0 && x <= 540.0 && z >= 216.0 && z <= 326.0;
    const onKyivSeaWalk = x >= -230.0 && x <= 360.0 && z >= 565.0 && z <= 1100.0;
    const onMezhyhiryaWalk = x >= -368.0 && x <= -156.0 && z >= 580.0 && z <= 780.0;
    const onZamkovaWalk = x >= -152.0 && x <= -62.0 && z >= 104.0 && z <= 240.0;
    const onMurometsWalk = x >= 146.0 && x <= 240.0 && z >= 262.0 && z <= 358.0;
    const onMamayevaWalk = x >= -434.0 && x <= -172.0 && z >= 130.0 && z <= 270.0;
    const onObolonIslandWalk = x >= 126.0 && x <= 240.0 && z >= 440.0 && z <= 528.0;
    const onKyotoWalk = x >= 434.0 && x <= 528.0 && z >= 122.0 && z <= 228.0;
    const onOperaWalk = x >= -148.0 && x <= -60.0 && z >= -266.0 && z <= -222.0;
    const onStNicholasWalk = x >= -110.0 && x <= -62.0 && z >= -482.0 && z <= -426.0;
    const onKpiWalk = x >= -374.0 && x <= -260.0 && z >= 12.0 && z <= 114.0;
    const onArsenalWalk = x >= 94.0 && x <= 184.0 && z >= -304.0 && z <= -234.0;
    const onProtasivWalk = x >= -360.0 && x <= -266.0 && z >= -556.0 && z <= -428.0;
    const onOceanPlazaWalk =
      (x >= -134.0 && x <= -10.0 && z >= -748.0 && z <= -508.0) ||
      (x >= 194.0 && x <= 300.0 && z >= -646.0 && z <= -458.0);
    const onPirogovoWalk = x >= -300.0 && x <= -176.0 && z >= -722.0 && z <= -608.0;
    const onBabiYarWalk = x >= -352.0 && x <= -252.0 && z >= 322.0 && z <= 414.0;
    const onHolosiivWalk = x >= -26.0 && x <= 124.0 && z >= -764.0 && z <= -626.0;
    const onPinchukWalk = x >= -1.0 && x <= 21.0 && z >= -290.0 && z <= -264.0;
    const onZhytniyWalk = x >= -108.0 && x <= -74.0 && z >= 206.0 && z <= 234.0;
    const onPushchaTramWalk = x >= -258.0 && x <= -222.0 && z >= 286.0 && z <= 434.0;
    const onObolonNorthBoardwalk = x >= 120.0 && x <= 206.0 && z >= 440.0 && z <= 448.0;
    const onRainbowJkWalk =
      (x >= -176.0 && x <= -58.0 && z >= -856.0 && z <= -718.0);

    if (
      onObolonWalk ||
      onKaraokeWalk ||
      onTsumWalk ||
      onLypkyMetroWalk ||
      onChimerasWalk ||
      onBotanicalWalk ||
      onFeofaniaWalk ||
      onPatonWalk ||
      onOsokorkyWalk ||
      onTec5Walk ||
      onPodilBridgeWalk ||
      onTroieshchynaWalk ||
      onArtZavodWalk ||
      onKyivSeaWalk ||
      onMezhyhiryaWalk ||
      onZamkovaWalk ||
      onMurometsWalk ||
      onMamayevaWalk ||
      onObolonIslandWalk ||
      onObolonNorthBoardwalk ||
      onKyotoWalk ||
      onOperaWalk ||
      onStNicholasWalk ||
      onKpiWalk ||
      onArsenalWalk ||
      onProtasivWalk ||
      onOceanPlazaWalk ||
      onPirogovoWalk ||
      onBabiYarWalk ||
      onHolosiivWalk ||
      onPinchukWalk ||
      onZhytniyWalk ||
      onPushchaTramWalk ||
      onRainbowJkWalk
    ) {
      // Allow free walking inside all Kyiv expansion districts & bridges
    } else if (onTvTowerUpperDeck) {
      const dxTv = x + 175.0;
      const dzTv = z - 355.0;
      const rTv = Math.hypot(dxTv, dzTv);
      const maxR = currentY >= 86.0 ? 4.3 : 6.0;
      if (rTv > maxR && rTv > 0.001) {
        x = -175.0 + (dxTv / rTv) * maxR;
        z = 355.0 + (dzTv / rTv) * maxR;
        hit = true;
      }
    } else if (onOutskirtsTower1Upper) {
      x = THREE.MathUtils.clamp(x, -148.4, -127.6);
      if (currentY >= 85.0) {
        z = THREE.MathUtils.clamp(z, 485.0, 511.6);
      } else {
        z = THREE.MathUtils.clamp(z, 491.2, 511.6);
      }
    } else if (onOutskirtsB1) {
      if (z < 485.8) {
        x = THREE.MathUtils.clamp(x, -166.6, -160.4);
        z = THREE.MathUtils.clamp(z, 447.5, 487.0);
      } else {
        x = THREE.MathUtils.clamp(x, -167.4, -114.6);
        z = THREE.MathUtils.clamp(z, 486.2, 521.4);
      }
    } else if (onZhulianyMetro) {
      if (currentY >= 2.4 && x >= -262.2) {
        x = THREE.MathUtils.clamp(x, -261.8, -256.2);
        z = THREE.MathUtils.clamp(z, -246.8, -229.2);
      } else {
        x = THREE.MathUtils.clamp(x, -268.2, -261.5);
        z = THREE.MathUtils.clamp(z, -240.0, -236.0);
      }
    } else if (onBoryspilMetro) {
      if (currentY >= 2.4 && z >= 229.4) {
        x = THREE.MathUtils.clamp(x, 253.4, 270.6);
        z = THREE.MathUtils.clamp(z, 229.6, 235.2);
      } else {
        x = THREE.MathUtils.clamp(x, 260.0, 264.0);
        z = THREE.MathUtils.clamp(z, 223.2, 230.2);
      }
    } else if (onTvTowerDistrict) {
      x = THREE.MathUtils.clamp(x, -206.0, -42.0);
      if (x >= -162.0 && x <= -142.0 && z >= 380.0) {
        z = THREE.MathUtils.clamp(z, 328.0, 452.0);
      } else {
        z = THREE.MathUtils.clamp(z, 328.0, 382.0);
      }
    } else if (onZhulianyDistrict) {
      if (x <= -225.0) {
        x = THREE.MathUtils.clamp(x, -382.0, -225.0);
        z = THREE.MathUtils.clamp(z, -402.0, -132.0);
      } else {
        x = THREE.MathUtils.clamp(x, -275.0, -40.0);
        z = THREE.MathUtils.clamp(z, -274.2, -261.8);
      }
    } else if (onBoryspilDistrict) {
      if (x < 254.0) {
        x = THREE.MathUtils.clamp(x, 220.0, 276.0);
        z = THREE.MathUtils.clamp(z, 178.0, 195.0);
      } else if (x < 274.0) {
        x = THREE.MathUtils.clamp(x, 254.5, 276.0);
        z = THREE.MathUtils.clamp(z, 178.0, 228.0);
      } else {
        x = THREE.MathUtils.clamp(x, 273.0, 392.0);
        z = THREE.MathUtils.clamp(z, 54.0, 322.0);
      }
    } else if (onParkSlavySkiCorridor) {
      x = THREE.MathUtils.clamp(x, 89.0, 132.0);
      z = THREE.MathUtils.clamp(z, -310.0, -294.0);
    } else if (onVolodymyrSkiCorridor) {
      x = THREE.MathUtils.clamp(x, -76.5, -17.5);
      z = THREE.MathUtils.clamp(z, 20.0, 36.0);
    } else if (onOutskirtsJkArea) {
      if (z >= 440.0) {
        x = THREE.MathUtils.clamp(x, -219.5, 31.5);
        z = Math.min(z, 572.5);
        if (x < -162.0 || (x > -142.0 && x < -56.0)) {
          z = Math.max(z, 441.0);
        }
      } else if (x <= -140.0) {
        x = THREE.MathUtils.clamp(x, -161.5, -142.5);
      } else {
        x = THREE.MathUtils.clamp(x, -55.0, 31.5);
      }
    } else if (onMotherlandShield) {
      x = THREE.MathUtils.clamp(x, 82.15, 84.05);
      z = THREE.MathUtils.clamp(z, -336.05, -334.35);
    } else if (onHelipadPier) {
      x = THREE.MathUtils.clamp(x, 31.8, 47.8);
      z = THREE.MathUtils.clamp(z, -85.8, -74.2);
    } else if (onVdngDistrict) {
      x = Math.max(x, -222.5);
      if (x <= -135.5) {
        z = THREE.MathUtils.clamp(z, -388.5, -317.5);
      } else if (x < -129.0 && (z < -352.0 || z > -338.0)) {
        x = -135.5;
        z = THREE.MathUtils.clamp(z, -388.5, -317.5);
      } else {
        z = THREE.MathUtils.clamp(z, -351.2, -338.8);
      }
    } else if (onVokzalDistrict) {
      x = Math.max(x, -270.0);
      if (x <= -184.5) {
        z = THREE.MathUtils.clamp(z, -214.5, -135.5);
      } else if (x < -178.0 && (z < -181.5 || z > -168.5)) {
        x = -184.5;
        z = THREE.MathUtils.clamp(z, -214.5, -135.5);
      } else {
        z = THREE.MathUtils.clamp(z, -180.8, -169.2);
      }
    } else if (onZooDistrict) {
      x = Math.max(x, -264.5);
      if (x <= -182.0) {
        z = THREE.MathUtils.clamp(z, 204.0, 280.0);
      } else if (x < -176.0 && (z < 237.5 || z > 250.5)) {
        x = -182.0;
        z = THREE.MathUtils.clamp(z, 204.0, 280.0);
      } else {
        z = THREE.MathUtils.clamp(z, 238.5, 249.5);
      }
    } else if (onArsenalnaBluff) {
      if (x < 96.8) {
        x = THREE.MathUtils.clamp(x, 90.8, 101.4);
        z = THREE.MathUtils.clamp(z, -285.8, -282.2);
      } else {
        x = THREE.MathUtils.clamp(x, 96.8, 101.4);
        z = THREE.MathUtils.clamp(z, -291.6, -276.4);
      }
    } else if (onUniversytetPlatform) {
      x = THREE.MathUtils.clamp(x, -213.5, -198.5);
      z = THREE.MathUtils.clamp(z, 95.5, 108.0);
    } else if (onOlimpiyskaViaduct) {
      if (x > -57.8) {
        x = THREE.MathUtils.clamp(x, -61.5, -52.8);
        z = THREE.MathUtils.clamp(z, -346.8, -343.2);
      } else {
        x = THREE.MathUtils.clamp(x, -61.5, -57.6);
        z = THREE.MathUtils.clamp(z, -352.6, -337.4);
      }
    } else if (onWaterfrontMetroStation) {
      if (currentY >= 2.6 && x >= 35.4) {
        x = THREE.MathUtils.clamp(x, 35.6, 44.2);
      } else {
        x = THREE.MathUtils.clamp(x, 33.4, 36.8);
      }
    } else if (onMetroBridgeWestStairs) {
      x = THREE.MathUtils.clamp(x, 33.6, 36.5);
      z = THREE.MathUtils.clamp(z, 205.2, 216.6);
    } else if (onHydroparkMetroStairs) {
      x = THREE.MathUtils.clamp(x, 159.3, 166.7);
      z = THREE.MathUtils.clamp(z, 210.2, 223.5);
    } else if (onMetroBridgeOrPlatform) {
      if (x >= 35.4 && x <= 44.4 && z <= 231.8) {
        x = THREE.MathUtils.clamp(x, 35.8, 44.2);
        z = THREE.MathUtils.clamp(z, 215.8, 235.0);
      } else if (x >= 153.0 && x <= 173.0 && z <= 232.0) {
        x = THREE.MathUtils.clamp(x, 153.5, 172.5);
        const minZPlat = x >= 159.2 && x <= 166.8 ? 221.0 : 222.5;
        z = THREE.MathUtils.clamp(z, minZPlat, 234.8);
      } else {
        x = THREE.MathUtils.clamp(x, 43.2, 175.8);
        z = THREE.MathUtils.clamp(z, 231.9, 234.9);
      }
    } else if (onFrozenRiverIce) {
      x = THREE.MathUtils.clamp(x, 36.5, 146.4);
      z = THREE.MathUtils.clamp(z, -242.0, 250.0);
    } else if (onIceRamp) {
      x = THREE.MathUtils.clamp(x, 32.4, 48.0);
      z = THREE.MathUtils.clamp(z, -36.2, -29.8);
    } else if (onNorthIceRamp) {
      x = THREE.MathUtils.clamp(x, 32.4, 48.0);
      z = THREE.MathUtils.clamp(z, 108.2, 114.8);
    } else if (onTrukhanivIceRamp) {
      x = THREE.MathUtils.clamp(x, 137.2, 149.2);
      z = THREE.MathUtils.clamp(z, 15.1, 19.9);
    } else if (onHydroparkIceRamp) {
      x = THREE.MathUtils.clamp(x, 137.2, 149.2);
      z = THREE.MathUtils.clamp(z, 192.2, 197.8);
    } else if (onVenetianBridge) {
      x = THREE.MathUtils.clamp(x, 179.0, 189.0);
      z = THREE.MathUtils.clamp(z, 143.5, 177.5);
    } else if (onHydropark) {
      const minX = z >= 191.8 && z <= 198.2 ? 140.0 : 148.4;
      x = THREE.MathUtils.clamp(x, minX, z >= 176.0 && z <= 196.0 ? 226.0 : 223.2);
      z = THREE.MathUtils.clamp(z, 174.5, 255.0);
    } else if (onLavraHill) {
      if (x < 50.0) {
        x = THREE.MathUtils.clamp(x, 31.0, 51.0);
        z = THREE.MathUtils.clamp(z, -291.5, -278.5);
      } else {
        const maxLavraX = z >= -286.0 && z <= -282.0 ? 92.4 : 92.4;
        x = THREE.MathUtils.clamp(x, 49.0, maxLavraX);
        z = THREE.MathUtils.clamp(z, -358.0, -246.5);
      }
    } else if (onPeizazhna) {
      x = THREE.MathUtils.clamp(x, -135.8, -88.2);
      z = THREE.MathUtils.clamp(z, 54.0, 135.8);
    } else if (onEliteUpperFloor) {
      x = THREE.MathUtils.clamp(x, -17.6, 3.6);
      z = THREE.MathUtils.clamp(z, 366.4, 385.5);
    } else if (onTrukhaniv) {
      const minX =
        onFishingPier ? 138.5 : (z >= 2.1 && z <= 7.9) || (z >= 15.0 && z <= 20.0) ? 140.0 : 148.4;
      x = THREE.MathUtils.clamp(x, minX, 223.2);
      if (onFishingPier && x < 148.2) {
        if (z > 0) z = THREE.MathUtils.clamp(z, 39.7, 44.3);
        else z = THREE.MathUtils.clamp(z, -30.3, -25.7);
      } else {
        z = THREE.MathUtils.clamp(z, -53.8, 146.5);
      }
    } else if (onFoundersPier) {
      x = THREE.MathUtils.clamp(x, 31.8, 44.8);
      z = THREE.MathUtils.clamp(z, -58.0, -50.0);
    } else if (onRiverPortArea) {
      if (x < 45.8) {
        x = THREE.MathUtils.clamp(x, 31.8, 46.0);
        z = THREE.MathUtils.clamp(z, -27.4, -8.6);
      } else if (x < 52.8) {
        x = THREE.MathUtils.clamp(x, 44.8, 53.2);
        z = THREE.MathUtils.clamp(z, -19.8, -16.2);
      } else {
        x = THREE.MathUtils.clamp(x, 52.2, 63.0);
        z = THREE.MathUtils.clamp(z, -27.4, -8.6);
      }
    } else if (onBridgeSpan) {
      x = THREE.MathUtils.clamp(x, 31.0, 152.0);
      if (x > 33.6 && x < 147.8) {
        z = THREE.MathUtils.clamp(z, 2.55, 7.45);
      }
    } else if (onGlobusUnderground) {
      if (z > -181.5) {
        x = THREE.MathUtils.clamp(x, -25.0, -21.0);
      } else {
        x = THREE.MathUtils.clamp(x, -31.5, 3.5);
      }
      z = THREE.MathUtils.clamp(z, -228.5, -171.5);
    } else if (currentY >= 7.0 && x >= -16.8 && x <= 0.8 && z >= -242.0 && z <= -228.5) {
      // Hotel Ukraine 2F & 3F Interior + 3F Panoramic Balcony (z: -233..-228.5)
      x = THREE.MathUtils.clamp(x, -16.2, 0.2);
      if (currentY >= 10.8 && z >= -233.2) {
        z = THREE.MathUtils.clamp(z, -241.5, -228.9);
      } else {
        z = THREE.MathUtils.clamp(z, -241.5, -233.2);
      }
    } else if (currentY >= 16.0 && x < -63.0 && z < 20.0) {
      // Upper Volodymyrska Hill -> St. Michael's Cathedral -> Glass Bridge -> Khreshchatyi Park Terrace
      if (z >= -21.5) {
        x = THREE.MathUtils.clamp(x, -113.0, -72.0);
        z = THREE.MathUtils.clamp(z, -24, 16);
      } else if (z >= -63.5) {
        x = THREE.MathUtils.clamp(x, -77.1, -71.9);
        z = THREE.MathUtils.clamp(z, -64.0, -21.0);
      } else {
        const dxA = x + 89.0;
        const dzA = z + 86.0;
        const rA = Math.hypot(dxA, dzA);
        const inApproach = x >= -79.5 && x <= -69.5 && z >= -78.0 && z <= -62.0;
        if (!inApproach && rA > 23.0) {
          x = -89.0 + (dxA / rA) * 23.0;
          z = -86.0 + (dzA / rA) * 23.0;
        }
      }
    } else if (
      z >= 42 &&
      z <= 98 &&
      x < -31 &&
      (currentY >= 1.2 || (x >= -42 && z >= 57.5 && z <= 78.5))
    ) {
      // Andriivskyi Descent -> Richard's Castle Spur -> St. Andrew's -> Expanded Sofia Square -> Golden Gate -> KNU & Shevchenko Park
      x = THREE.MathUtils.clamp(x, -266.0, -30.5);
      if (x > -83.5) {
        if (x >= -64.0 && x <= -52.0 && z < 60.0) {
          z = THREE.MathUtils.clamp(z, 48.8, 77.0);
        } else {
          z = THREE.MathUtils.clamp(z, 59.0, 77.0);
        }
      } else if (x <= -182.0) {
        z = THREE.MathUtils.clamp(x <= -245.0 ? z : z, 43.2, 96.8);
      } else if (x <= -108.0 && x >= -182.0) {
        z = THREE.MathUtils.clamp(z, 43.2, 92.8);
      } else {
        z = THREE.MathUtils.clamp(z, 53.5, 80.5);
      }
    } else if (
      z <= -188 &&
      z >= -220 &&
      x < -36 &&
      (currentY >= 1.2 || (z >= -212.5 && z <= -197.5))
    ) {
      // Alley of Heroes & Memorial Chapel plateau (shifted north, 5m+ clear of Opera Plaza)
      x = THREE.MathUtils.clamp(x, -102.0, -35.0);
      if (x > -82.5) {
        z = THREE.MathUtils.clamp(z, -212.5, -197.5);
      } else {
        z = THREE.MathUtils.clamp(z, -215.5, -194.5);
      }
    } else {
      const minWalkX =
        z >= 312.0
          ? -54.0
          : z >= -353.0 && z <= -337.0
            ? -55.0
            : z >= 49.5
              ? z <= 83.2
                ? -37.5
                : -83.5
              : z <= -146.5
                ? z <= -202 && z >= -228
                  ? -46.0
                  : -46.5
                : z < -28
                  ? -24.0
                  : -101;
      const allowEastRampEntry =
        (z >= -36.0 && z <= -30.0 && x > 32.0) ||
        (z >= -58.5 && z <= -49.5 && x > 32.0) ||
        (z >= -86.2 && z <= -73.8 && x > 32.0) ||
        (z >= 9.0 && z <= 17.5 && x > 32.0) ||
        (z >= 108.0 && z <= 115.0 && x > 32.0) ||
        (z >= 159.0 && z <= 169.5 && x > 32.0) ||
        (z >= 204.5 && z <= 216.5 && x > 30.0) ||
        (z >= -183.0 && z <= -173.0 && x > 32.0) ||
        (z >= -231.0 && z <= -221.0 && x > 32.0) ||
        (z >= -292.0 && z <= -278.0 && x > 32.0)
          ? 36.8
          : 33.4;
      x = THREE.MathUtils.clamp(x, minWalkX, allowEastRampEntry);
      const maxDefaultZ = x >= -56.0 ? 454.0 : 415.0;
      z = THREE.MathUtils.clamp(z, -395.0, maxDefaultZ);

      // Keep street-level pedestrians outside the steep Andriivskyi snowy mountainside north of z = 83
      if (currentY < 1.2 && x < -38.0 && z > 78.0 && z < 83.2) {
        z = 83.2;
      }

      if (z < 49.5 && z > -34 && x < -17.6 && x > -72.2) {
        if (z < -15.6 || z > -12.0) {
          if (Math.abs(x - -17.6) < Math.abs(x - -72.2) && Math.abs(z - -13.8) > 2.8) {
            x = -17.6;
          } else if (Math.abs(x - -72.2) < Math.abs(x - -17.6) && Math.abs(z - -13.8) > 2.8) {
            x = -72.2;
          } else {
            z = THREE.MathUtils.clamp(z, -15.6, -12.0);
          }
        }
      }

      if (x <= -72.2 && z < 49.5 && z > -30) {
        z = THREE.MathUtils.clamp(z, -24, 16);
      }
    }
  }

  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (c.minY !== undefined && currentY < c.minY - 1.5) continue;
    if (c.maxY !== undefined && currentY > c.maxY) continue;

    const minX = c.minX - radius;
    const maxX = c.maxX + radius;
    const minZ = c.minZ - radius;
    const maxZ = c.maxZ + radius;

    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      hit = true;
      const dxLeft = Math.abs(x - minX);
      const dxRight = Math.abs(maxX - x);
      const dzTop = Math.abs(z - minZ);
      const dzBottom = Math.abs(maxZ - z);
      const minD = Math.min(dxLeft, dxRight, dzTop, dzBottom);
      if (minD === dxLeft) x = minX;
      else if (minD === dxRight) x = maxX;
      else if (minD === dzTop) z = minZ;
      else z = maxZ;
    }
  }

  return { x, z, hit };
}

function distToSegmentXZ(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 0 ? THREE.MathUtils.clamp(((px - ax) * vx + (pz - az) * vz) / lenSq, 0, 1) : 0;
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

function distToWestRailCorridor(x: number, z: number): number {
  const d1 = distToSegmentXZ(x, z, -172.0, -204.0, -176.0, -138.0);
  const d2 = distToSegmentXZ(x, z, -176.0, -138.0, -208.0, -96.0);
  const d3 = distToSegmentXZ(x, z, -208.0, -96.0, -270.0, 12.0);
  const d4 = distToSegmentXZ(x, z, -270.0, 12.0, -278.0, 68.0);
  return Math.min(d1, d2, d3, d4);
}

export function getVisualHillHeightAt(x: number, z: number): number {
  let maxH = -0.45;

  // 1. hillGeo (x: -72..-18, z: -38..+50)
  if (x >= -72.0 && x <= -18.0 && z >= -38.0 && z <= 50.0) {
    const t = THREE.MathUtils.clamp((-18 - x) / 54, 0, 1);
    let h = t * t * (3 - 2 * t) * 26;
    if (z > -7.8 && z < -0.2) {
      h = t * 26 - 0.18;
    } else if (z >= -16.5 && z <= -11.0) {
      h = t * 26;
    } else {
      h += Math.sin(x * 0.18 + z * 0.14) * 0.45 * Math.sin(t * Math.PI);
    }
    if (z > 38) {
      h *= Math.max(0, 1 - (z - 38) / 12);
    } else if (z < -20) {
      h *= Math.max(0, 1 - (-20 - z) / 18);
    }
    maxH = Math.max(maxH, h);
  }

  // 2. upperHillGeo (x: -195..-71, z: -50..+58)
  if (x >= -195.0 && x <= -71.0 && z >= -50.0 && z <= 58.0) {
    const westDrop = THREE.MathUtils.smoothstep(x, -190.0, -118.0);
    const northFade = z > 21.0 ? 1 - THREE.MathUtils.smoothstep(z, 21.0, 56.0) : 1.0;
    const southFade = z < -24.0 ? THREE.MathUtils.smoothstep(z, -49.0, -24.0) : 1.0;
    const eastPlateau = Math.max(westDrop, THREE.MathUtils.smoothstep(x, -118.0, -108.0));
    let h = 25.85 * northFade * southFade * (0.28 + 0.72 * eastPlateau);
    const onCorePlateau = x >= -118.0 && z >= -24.0 && z <= 21.0;
    if (onCorePlateau) {
      h = 25.85;
    } else if (x >= -73.0) {
      let edgeH = 26.0;
      if (z > 38) edgeH *= Math.max(0, 1 - (z - 38) / 14);
      else if (z < -20) edgeH *= Math.max(0, 1 - (-20 - z) / 20);
      h = edgeH;
    } else {
      h += Math.sin(x * 0.16 + z * 0.13) * 0.55 * Math.min(1, h / 12);
    }
    maxH = Math.max(maxH, Math.max(-0.4, h - 0.15));
  }

  // 3. khHillGeo (x: -181..-33, z: -158..-14) — cleanly tapers to 0 by x=-154 (18m+ east of Vokzalna rails)
  if (x >= -181.0 && x <= -33.0 && z >= -158.0 && z <= -14.0) {
    const distArch = Math.hypot((x + 89.0) / 29.0, (z + 86.0) / 29.0);
    const eastSlope = THREE.MathUtils.clamp((-35.0 - x) / 38.0, 0, 1);
    const westDrop = THREE.MathUtils.smoothstep(x, -154.0, -118.0);
    const southSlope = THREE.MathUtils.clamp((z + 154.0) / 38.0, 0, 1);
    const northSlope = THREE.MathUtils.clamp((-16.0 - z) / 28.0, 0, 1);
    let h =
      eastSlope *
      eastSlope *
      (3 - 2 * eastSlope) *
      southSlope *
      northSlope *
      westDrop *
      25.4;
    const archBlend = 1 - THREE.MathUtils.smoothstep(distArch, 0.72, 1.35);
    h = Math.max(h, archBlend * 25.4);
    const landingBlend =
      (1 - THREE.MathUtils.smoothstep(Math.abs(x + 74.5), 4.0, 11.0)) *
      (1 - THREE.MathUtils.smoothstep(Math.abs(z + 69.5), 6.5, 13.5));
    h = Math.max(h, landingBlend * 25.2);
    const bridgeRavine =
      (1 - THREE.MathUtils.smoothstep(Math.abs(z + 41.0), 8.0, 22.0)) *
      THREE.MathUtils.smoothstep(x, -96.0, -70.0);
    h *= 1 - bridgeRavine * 0.58;
    const railClear = THREE.MathUtils.smoothstep(distToWestRailCorridor(x, z), 11.5, 25.0);
    h *= railClear;
    maxH = Math.max(maxH, Math.max(-0.4, h - 0.15));
  }

  // 4. vokFoothillGeo (x: -268..-132, z: -132..+44) — carved valley around diagonal metro climb
  if (x >= -268.0 && x <= -132.0 && z >= -132.0 && z <= 44.0) {
    const sFade = THREE.MathUtils.smoothstep(z, -130.0, -76.0);
    const wFade = THREE.MathUtils.smoothstep(x, -266.0, -225.0);
    const eFade = 1 - THREE.MathUtils.smoothstep(x, -162.0, -134.0);
    const nPeak = THREE.MathUtils.smoothstep(z, -20.0, 42.0);
    const ridgeWave = (0.55 + 0.45 * Math.sin(x * 0.09 + z * 0.07)) * 12.5;
    const railClear = THREE.MathUtils.smoothstep(distToWestRailCorridor(x, z), 11.5, 25.0);
    const h = (nPeak * 16.2 + ridgeWave) * sFade * wFade * (0.45 + 0.55 * eFade) * railClear - 0.35;
    maxH = Math.max(maxH, Math.max(-0.35, h));
  }

  return maxH;
}

export function buildWorldTerrain(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
): {
  waterMesh: THREE.Mesh;
  updateSky: (isDay: boolean, dt: number) => void;
  dispose: () => void;
} {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const terrainGroup = new THREE.Group();
  terrainGroup.name = 'KyivTerrain';

  // 0. Atmospheric Gradient Sky Dome + Winter Moon
  const skyUniforms = {
    uTop: { value: new THREE.Color(0x0b162a) },
    uHorizon: { value: new THREE.Color(0x273f63) },
  };
  const skyMat = track(
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y * 1.45, 0.0, 1.0);
          vec3 col = mix(uHorizon, uTop, pow(h, 0.65));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  const skyDome = new THREE.Mesh(track(new THREE.SphereGeometry(1550, 24, 16)), skyMat);
  skyDome.position.set(0, 0, 40);
  terrainGroup.add(skyDome);

  const moonMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfff5d6, fog: false }),
  );
  const moonMesh = new THREE.Mesh(track(new THREE.SphereGeometry(8.5, 16, 12)), moonMat);
  moonMesh.position.set(175, 130, -160);
  terrainGroup.add(moonMesh);

  // 1. Extended snow base horizon with tiled crisp textures
  const farGroundTex = track(textures.snowGround.clone());
  farGroundTex.needsUpdate = true;
  farGroundTex.wrapS = THREE.RepeatWrapping;
  farGroundTex.wrapT = THREE.RepeatWrapping;
  farGroundTex.repeat.set(42, 68);
  farGroundTex.colorSpace = THREE.SRGBColorSpace;
  const farGroundMat = track(
    new THREE.MeshStandardMaterial({
      map: farGroundTex,
      color: 0xe6eff8,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );

  const hillCliffPair = createCliffTerrainTextures(7, 7);
  disposables.push(hillCliffPair);
  const hillSnowMat = track(
    new THREE.MeshStandardMaterial({
      map: hillCliffPair.map,
      bumpMap: hillCliffPair.bumpMap,
      bumpScale: 0.055,
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );

  // Trimmed to z <= 604 so ZERO snow ground overlaps Kyiv Sea or Mezhyhirya Galleon harbor!
  const farWestHill = new THREE.Mesh(track(new THREE.PlaneGeometry(654, 1124)), farGroundMat);
  farWestHill.rotation.x = -Math.PI / 2;
  farWestHill.position.set(-293.0, -0.45, 42);
  farWestHill.receiveShadow = true;
  terrainGroup.add(farWestHill);

  const farNorthGround = new THREE.Mesh(track(new THREE.PlaneGeometry(360, 260)), farGroundMat);
  farNorthGround.rotation.x = -Math.PI / 2;
  farNorthGround.position.set(-130, -0.05, 474);
  farNorthGround.receiveShadow = true;
  terrainGroup.add(farNorthGround);

  // East Bank Snow Terrain supporting Boryspil Airfield (KBP) & shifted south runway (z: -35..285)
  const boryspilGround = new THREE.Mesh(track(new THREE.PlaneGeometry(180, 320)), farGroundMat);
  boryspilGround.rotation.x = -Math.PI / 2;
  boryspilGround.position.set(345, -0.04, 125);
  boryspilGround.receiveShadow = true;
  terrainGroup.add(boryspilGround);

  // South Outskirts Snow Terrain grounding Park Feofania, Ocean Plaza Boulevard & horizon west of Dnieper
  const farSouthGround = new THREE.Mesh(track(new THREE.PlaneGeometry(460, 420)), farGroundMat);
  farSouthGround.rotation.x = -Math.PI / 2;
  farSouthGround.position.set(-110, -0.42, -600);
  farSouthGround.receiveShadow = true;
  terrainGroup.add(farSouthGround);

  // 2. Main Podil & Poshtova Ploshcha cobbled base with tactile bump map (strictly west of embankment x = 34.4!)
  const plazaMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cobblestoneSnow,
      bumpMap: textures.cobbleBump,
      bumpScale: 0.04,
      roughness: 0.82,
      metalness: 0.06,
    }),
  );
  // Trimmed strictly to z: -28..45 so ZERO Z-fight with podilPlazaMesh (45..441) or southPlazaMesh (-402..-28)!
  const plazaMesh = new THREE.Mesh(track(new THREE.BoxGeometry(55.4, 1.0, 73)), plazaMat);
  plazaMesh.position.set(6.7, -0.5, 8.5);
  plazaMesh.receiveShadow = true;
  terrainGroup.add(plazaMesh);

  const podilPlazaMesh = new THREE.Mesh(track(new THREE.BoxGeometry(128.4, 1.0, 396)), plazaMat);
  podilPlazaMesh.position.set(-29.8, -0.5, 243);
  podilPlazaMesh.receiveShadow = true;
  terrainGroup.add(podilPlazaMesh);

  // Southern Poshtova Extension + Maidan Nezalezhnosti + Bessarabka + Olimpiyskiy Plaza (south to z = -402)
  const southPlazaMesh = new THREE.Mesh(track(new THREE.BoxGeometry(90.4, 1.0, 374)), plazaMat);
  southPlazaMesh.position.set(-10.8, -0.5, -215);
  southPlazaMesh.receiveShadow = true;
  terrainGroup.add(southPlazaMesh);

  // Seamless West Corridor Plaza trimmed strictly between vokGround (x=-184) and southPlazaMesh (x=-56) — zero Z-fight!
  const vokCorridorGround = new THREE.Mesh(track(new THREE.BoxGeometry(128, 0.96, 84)), plazaMat);
  vokCorridorGround.position.set(-120, -0.5, -175);
  vokCorridorGround.receiveShadow = true;
  terrainGroup.add(vokCorridorGround);

  // Raised sidewalk curb slabs between cross-streets
  const sidewalkMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cobblestoneSnow,
      bumpMap: textures.cobbleBump,
      bumpScale: 0.015,
      color: 0xe6eef8,
      roughness: 0.85,
      metalness: 0.04,
    }),
  );
  const addSidewalkBlock = (cx: number, w: number, zStart: number, zEnd: number) => {
    const sw = new THREE.Mesh(
      track(new THREE.BoxGeometry(w, 0.08, zEnd - zStart)),
      sidewalkMat,
    );
    sw.position.set(cx, 0.04, (zStart + zEnd) * 0.5);
    sw.receiveShadow = true;
    terrainGroup.add(sw);
  };

  // South Poshtova & Vladimirsky Uzviz sidewalk blocks
  addSidewalkBlock(13.0, 19.2, -43.0, -28.5);
  addSidewalkBlock(13.0, 19.2, -107.0, -53.0);
  addSidewalkBlock(13.0, 19.2, -145.0, -117.0);
  addSidewalkBlock(-14.35, 13.9, -43.0, -10.0);
  addSidewalkBlock(-14.35, 13.9, -107.0, -53.0);
  addSidewalkBlock(-14.35, 13.9, -145.0, -117.0);

  // Column E sidewalk blocks (x: 3.4 .. 22.6)
  addSidewalkBlock(13.0, 19.2, 22.5, 49.3);
  addSidewalkBlock(13.0, 19.2, 58.7, 83.1);
  addSidewalkBlock(13.0, 19.2, 92.9, 119.3); // UKRSIBBANK block
  addSidewalkBlock(13.0, 19.2, 128.7, 155.3);
  addSidewalkBlock(13.0, 19.2, 164.7, 191.8);
  addSidewalkBlock(13.0, 19.2, 204.2, 239.4); // Hostynnyi Dvir block
  addSidewalkBlock(13.0, 19.2, 248.6, 283.4); // Museum block
  addSidewalkBlock(13.0, 19.2, 292.6, 308.0);

  // Column C sidewalk blocks (x: -21.3 .. -7.4)
  addSidewalkBlock(-14.35, 13.9, 22.5, 49.3);
  addSidewalkBlock(-14.35, 13.9, 58.7, 83.1);
  addSidewalkBlock(-14.35, 13.9, 92.9, 119.3);
  addSidewalkBlock(-14.35, 13.9, 128.7, 155.3);
  addSidewalkBlock(-14.35, 13.9, 164.7, 191.8);
  addSidewalkBlock(-14.35, 13.9, 204.2, 239.4); // Kontraktova Ferris Wheel & Samson
  addSidewalkBlock(-14.35, 13.9, 248.6, 283.4); // Winter Ice Rink block

  // Naberezhna Dnieper Promenade sidewalk (x: 32.35 .. 33.6)
  addSidewalkBlock(33.0, 1.3, -396, 416);

  // 3. Expanded Road Network with Glossy Winter Tire-Track Roughness Map
  const streetMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltSnow,
      roughnessMap: textures.asphaltRoughness,
      roughness: 0.85,
      metalness: 0.16,
    }),
  );

  const addNSRoad = (cx: number, width: number, zStart: number, zEnd: number, y = 0.03) => {
    const len = zEnd - zStart;
    const road = new THREE.Mesh(track(new THREE.PlaneGeometry(width, len)), streetMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(cx, y, (zStart + zEnd) * 0.5);
    road.receiveShadow = true;
    terrainGroup.add(road);
  };

  addNSRoad(-2, 10.5, 22, 326, 0.03);
  addNSRoad(-2, 10.5, -148, -42, 0.03);
  addNSRoad(27.5, 9.5, -396, 416, 0.032);
  addNSRoad(-40.0, 8.0, -396, -148, 0.031); // shifted east to clear Alley Hill (-47) & Bessarabska (-49)
  addNSRoad(-26, 9.0, 50, 324, 0.031);
  addNSRoad(-48, 9.0, 84, 450, 0.031);
  addNSRoad(-70, 9.0, 84, 324, 0.031);

  const addEWRoad = (cz: number, width: number, xStart: number, xEnd: number, y = 0.04) => {
    const len = xEnd - xStart;
    const road = new THREE.Mesh(track(new THREE.PlaneGeometry(width, len)), streetMat);
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = Math.PI / 2;
    road.position.set((xStart + xEnd) * 0.5, y, cz);
    road.receiveShadow = true;
    terrainGroup.add(road);
  };

  addEWRoad(-384, 9.0, -46, 32, 0.04);
  addEWRoad(-318, 9.0, -46, 32, 0.04);
  addEWRoad(-246, 9.0, -46, 32, 0.04);
  addEWRoad(-152, 9.0, -46, 32, 0.04);
  addEWRoad(-112, 9.0, -24, 32, 0.04);
  addEWRoad(-48, 9.0, -24, 32, 0.04);
  addEWRoad(54, 9.0, -32, 32, 0.04);
  addEWRoad(88, 9.5, -76, 32, 0.042);
  addEWRoad(124, 9.0, -76, 32, 0.041);
  addEWRoad(160, 9.0, -76, 32, 0.041);
  addEWRoad(198, 12.0, -76, 32, 0.043);
  addEWRoad(244, 9.0, -76, 32, 0.041);
  addEWRoad(288, 9.0, -76, 32, 0.041);
  addEWRoad(324, 9.5, -76, 32, 0.042);
  addEWRoad(408, 9.5, -54, 32, 0.042);
  addEWRoad(446, 10.0, -214, 30, 0.042);
  addNSRoad(-152, 9.0, 376, 446, 0.031); // starts north of TV Tower
  addNSRoad(-11, 8.0, 408, 446, 0.031);
  addEWRoad(355, 10.0, -154, -46, 0.042); // starts east of TV Tower
  addEWRoad(-268, 10.5, -274, -40, 0.042);
  addEWRoad(186, 11.0, 220, 280, 0.042);

  // Podil tram rails, crushed stone trackbed & instanced wooden sleepers along Sahaidachnoho (x = -2.0)
  const ballastMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.ballastGravel,
      roughness: 0.92,
      metalness: 0.05,
    }),
  );
  const ballastMesh = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 0.03, 286)), ballastMat);
  ballastMesh.position.set(-2.0, 0.034, 165);
  ballastMesh.receiveShadow = true;
  terrainGroup.add(ballastMesh);

  const sleeperGeo = track(new THREE.BoxGeometry(2.1, 0.04, 0.24));
  const sleeperMat = track(
    new THREE.MeshStandardMaterial({ map: textures.woodTimber, color: 0x8b6e5b, roughness: 0.88 }),
  );
  const sleeperCount = 290;
  const sleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  const trDummy = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i++) {
    trDummy.position.set(-2.0, 0.042, 23.0 + i * 0.98);
    trDummy.updateMatrix();
    sleepers.setMatrixAt(i, trDummy.matrix);
  }
  sleepers.instanceMatrix.needsUpdate = true;
  sleepers.computeBoundingSphere();
  terrainGroup.add(sleepers);

  const railMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.28,
      metalness: 0.9,
    }),
  );
  const sahaRailGeo = track(new THREE.BoxGeometry(0.11, 0.05, 286));
  [-2.75, -1.25].forEach((rx) => {
    const rail = new THREE.Mesh(sahaRailGeo, railMat);
    rail.position.set(rx, 0.062, 165);
    terrainGroup.add(rail);
  });

  // Crosswalks
  const stripeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 }),
  );
  const stripeGeo = track(new THREE.PlaneGeometry(0.65, 2.8));
  [82.5, 118.5, 154.5, 191.5, 238.5, 282.5].forEach((cz) => {
    [-48, -26, -2, 27.5].forEach((cx) => {
      for (let i = -2; i <= 2; i++) {
        const s = new THREE.Mesh(stripeGeo, stripeMat);
        s.rotation.x = -Math.PI / 2;
        s.position.set(cx + i * 1.3, 0.052, cz);
        terrainGroup.add(s);
      }
    });
  });

  // Pedestrian zebra crosswalk across Naberezhna leading to the River Port Waterfront Pier (x: 27.5, z = -18)
  for (let i = -2; i <= 2; i++) {
    const s = new THREE.Mesh(stripeGeo, stripeMat);
    s.rotation.x = -Math.PI / 2;
    s.rotation.z = Math.PI / 2;
    s.position.set(27.5, 0.052, -18 + i * 1.35);
    terrainGroup.add(s);
  }

  // Crosswalks across Alley of Heroes west Maidan road (x = -40, z = -205)
  for (let i = -2; i <= 2; i++) {
    const s = new THREE.Mesh(stripeGeo, stripeMat);
    s.rotation.x = -Math.PI / 2;
    s.rotation.z = Math.PI / 2;
    s.position.set(-40, 0.052, -205 + i * 1.35);
    terrainGroup.add(s);
  }

  // Pedestrian zebra crosswalks across Kostiantynivska (x = -26) into Andriivskyi Descent (z = 68) & Planetarium (z = 219)
  [68, 219].forEach((cz) => {
    for (let i = -2; i <= 2; i++) {
      const s = new THREE.Mesh(stripeGeo, stripeMat);
      s.rotation.x = -Math.PI / 2;
      s.rotation.z = Math.PI / 2;
      s.position.set(-26, 0.052, cz + i * 1.35);
      terrainGroup.add(s);
    }
  });

  // 4. Dnieper Granite Embankment Wall & Snow Parapet (split cleanly around all waterfront piers, ramps, & metro stations!)
  const graniteMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.graniteWall,
      roughness: 0.82,
      metalness: 0.08,
    }),
  );
  const snowCapMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf1f6fc,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  [
    { cz: -343.0, len: 102.0 },
    { cz: -254.5, len: 47.0 },
    { cz: -197.0, len: 28.0 },
    { cz: -124.75, len: 76.5 },
    { cz: -66.15, len: 14.7 },
    { cz: -42.8, len: 12.8 },
    { cz: -29.0, len: 2.0 },
    { cz: -3.0, len: 10.0 },
    { cz: 67.5, len: 83.0 },
    { cz: 137.25, len: 44.5 },
    { cz: 189.5, len: 22.0 },
    { cz: 315.5, len: 196.0 },
  ].forEach(({ cz, len }) => {
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 3.6, len)), graniteMat);
    wall.position.set(34.5, -0.9, cz);
    wall.receiveShadow = true;
    wall.castShadow = true;
    const cap = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.14, len)), snowCapMat);
    cap.position.set(34.5, 0.97, cz);
    cap.receiveShadow = true;
    terrainGroup.add(wall, cap);
  });

  // Walkable Snowy Ice Access Ramp off River Port South (x: 33.4..46.0, z: -36.5..-29.5)
  const iceRampGeo = track(new THREE.PlaneGeometry(13.2, 7.2, 10, 2));
  iceRampGeo.rotateX(-Math.PI / 2);
  const irAttr = iceRampGeo.attributes.position;
  for (let i = 0; i < irAttr.count; i++) {
    const rx = irAttr.getX(i) + 39.7;
    const rt = THREE.MathUtils.clamp((rx - 33.4) / 12.6, 0, 1);
    irAttr.setY(i, -2.14 * rt + 0.02);
  }
  iceRampGeo.computeVertexNormals();
  const iceRampMesh = new THREE.Mesh(iceRampGeo, snowCapMat);
  iceRampMesh.position.set(39.7, 0, -33.0);
  iceRampMesh.receiveShadow = true;
  terrainGroup.add(iceRampMesh);

  // North Podil Frozen Dnieper Ice Track Ramp (x: 33.4..46.0, z: 108.0..115.0)
  const northIceRampMesh = new THREE.Mesh(iceRampGeo, snowCapMat);
  northIceRampMesh.position.set(39.7, 0, 111.5);
  northIceRampMesh.receiveShadow = true;
  terrainGroup.add(northIceRampMesh);

  // Lavra / Park Slavy Granite-Snow Climb Ramp (x: 32.2..52.0, z: -292..-278 -> y: 18)
  const lavraRampGeo = track(new THREE.PlaneGeometry(20.0, 14.2, 14, 2));
  lavraRampGeo.rotateX(-Math.PI / 2);
  const lrAttr = lavraRampGeo.attributes.position;
  for (let i = 0; i < lrAttr.count; i++) {
    const rx = lrAttr.getX(i) + 42.1;
    const lt = THREE.MathUtils.clamp((rx - 32.2) / 19.8, 0, 1);
    lrAttr.setY(i, lt * lt * (3 - 2 * lt) * 18.0 - 0.04);
  }
  lavraRampGeo.computeVertexNormals();
  const lavraRampMesh = new THREE.Mesh(lavraRampGeo, plazaMat);
  lavraRampMesh.position.set(42.1, 0, -285.0);
  lavraRampMesh.receiveShadow = true;
  terrainGroup.add(lavraRampMesh);

  // Sculpted Pechersk Hillside Massif for Lavra, Motherland & Mariinskyi Palace (x: 34..116, z: -380..-234 -> summit y = 18.0)
  // Smoothly meets Naberezhna road (x <= 33.4) & frozen Dnieper ice (y = -2.2) with organic snowy slopes + granite bastions
  const lavraHillGeo = track(new THREE.PlaneGeometry(82, 146, 34, 46));
  lavraHillGeo.rotateX(-Math.PI / 2);
  const lavPos = lavraHillGeo.attributes.position;
  for (let i = 0; i < lavPos.count; i++) {
    const wx = lavPos.getX(i) + 75;  // 34..116
    const wz = lavPos.getZ(i) - 307; // -380..-234
    const wRamp = THREE.MathUtils.smoothstep(wx, 34.5, 51.0);
    const eDrop = 1 - THREE.MathUtils.smoothstep(wx, 91.5, 100.5);
    const nDrop = wz > -246.5 ? 1 - THREE.MathUtils.smoothstep(wz, -246.5, -238.0) : 1.0;
    const sDrop = wz < -358.0 ? 1 - THREE.MathUtils.smoothstep(-358.0 - wz, 0, 21.0) : 1.0;

    // Flat summit beds beneath Lavra Belfry, Motherland monument & Mariinskyi Palace
    const onSummit = wx >= 50.5 && wx <= 91.5 && wz >= -357.5 && wz <= -246.5;
    const onRampCorridor = wx >= 34.5 && wx <= 52.0 && wz >= -292.2 && wz <= -277.8;
    const lt = THREE.MathUtils.clamp((wx - 32.2) / 19.8, 0, 1);
    const rampY = lt * lt * (3 - 2 * lt) * 18.0 - 0.14;

    let h: number;
    if (onSummit) {
      h = 17.84;
    } else if (onRampCorridor) {
      h = rampY;
    } else {
      const slopeMask = wRamp * eDrop * nDrop * sDrop;
      const dnieperShoreFade = THREE.MathUtils.smoothstep(wx, 95.0, 115.0);
      const undulation = Math.sin(wx * 0.16 + wz * 0.14) * 0.75 * Math.min(1, slopeMask * 2.2);
      h = slopeMask * 17.8 + undulation - dnieperShoreFade * 2.15;
    }
    lavPos.setY(i, Math.max(-2.15, h));
  }
  lavraHillGeo.computeVertexNormals();
  const lavraHillMesh = new THREE.Mesh(lavraHillGeo, hillSnowMat);
  lavraHillMesh.position.set(75, 0, -307);
  lavraHillMesh.receiveShadow = true;
  terrainGroup.add(lavraHillMesh);

  // Granite Retaining Bastions & Textured Cobblestone Summit Esplanade for Park of Glory / Lavra / Motherland
  const lavraBastion = new THREE.Mesh(track(new THREE.CylinderGeometry(12.8, 15.4, 18.0, 24)), graniteMat);
  lavraBastion.position.set(64, 8.95, -296);
  const lavraBelfryPad = new THREE.Mesh(track(new THREE.CylinderGeometry(12.6, 12.9, 0.34, 24)), plazaMat);
  lavraBelfryPad.position.set(64, 17.86, -296);
  lavraBelfryPad.receiveShadow = true;

  const motherBastion = new THREE.Mesh(track(new THREE.CylinderGeometry(15.2, 18.2, 18.0, 24)), graniteMat);
  motherBastion.position.set(80, 8.95, -338);
  const motherPad = new THREE.Mesh(track(new THREE.CylinderGeometry(15.0, 15.3, 0.34, 24)), plazaMat);
  motherPad.position.set(80, 17.86, -338);
  motherPad.receiveShadow = true;

  const gloryWalkPad = new THREE.Mesh(track(new THREE.BoxGeometry(16.0, 0.3, 62.0)), plazaMat);
  gloryWalkPad.position.set(60, 17.88, -308); // top 18.03
  gloryWalkPad.receiveShadow = true;
  const gloryDiagPad = new THREE.Mesh(track(new THREE.BoxGeometry(18.0, 0.3, 30.0)), plazaMat);
  gloryDiagPad.position.set(71, 17.84, -324); // top 17.99
  gloryDiagPad.rotation.y = -0.45;
  gloryDiagPad.receiveShadow = true;
  const gloryCurbEast = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.45, 76.0)), graniteMat);
  gloryCurbEast.position.set(91.6, 18.0, -317);
  terrainGroup.add(lavraBastion, lavraBelfryPad, motherBastion, motherPad, gloryWalkPad, gloryDiagPad, gloryCurbEast);

  // Sculpted Snowy Shevchenko Park & KNU Hillside Massif (x: -294..-178, z: 18..122 -> summit y = 18.0)
  // Smoothly welds with Upper Kyiv plateau at x = -192..-178 and tapers to -0.48 under farWestHill so zero vertical holes exist
  const parkTurfTex = track(textures.winterParkTurf.clone());
  parkTurfTex.needsUpdate = true;
  parkTurfTex.wrapS = THREE.RepeatWrapping;
  parkTurfTex.wrapT = THREE.RepeatWrapping;
  parkTurfTex.repeat.set(6, 6);
  parkTurfTex.colorSpace = THREE.SRGBColorSpace;
  const parkTurfMat = track(
    new THREE.MeshStandardMaterial({
      map: parkTurfTex,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );

  const shevaHillGeo = track(new THREE.PlaneGeometry(116, 104, 42, 38));
  shevaHillGeo.rotateX(-Math.PI / 2);
  const shPos = shevaHillGeo.attributes.position;
  for (let i = 0; i < shPos.count; i++) {
    const wx = shPos.getX(i) - 236; // -294..-178
    const wz = shPos.getZ(i) + 70;  // 18..122
    const nFade = wz > 96.5 ? 1 - THREE.MathUtils.smoothstep(wz, 96.5, 118.0) : 1.0;
    const sFade = wz < 43.5 ? THREE.MathUtils.smoothstep(wz, 22.0, 43.5) : 1.0;
    // Steep white snowy west slope terminating cleanly at x=-270 (5m+ east of KPI-area metro viaduct at x=-275..-278!)
    const wFade = wx < -264.0 ? 1 - THREE.MathUtils.smoothstep(-264.0 - wx, 0, 6.0) : 1.0;
    const outerFade = nFade * sFade * wFade;
    const onCorePark =
      (wx >= -264.0 && wx <= -178.0 && wz >= 42.5 && wz <= 97.5) ||
      (wx >= -216.0 && wx <= -196.0 && wz >= 96.0 && wz <= 110.0);
    let h = 17.85 * outerFade - 0.48 * (1 - outerFade);
    if (onCorePark) {
      h = 17.85;
    } else if (wx >= -184.0 && wz >= 53.5 && wz <= 80.5) {
      h = 17.85;
    } else if (h > 0.3) {
      h += Math.sin(wx * 0.16 + wz * 0.18) * 0.45 * Math.min(1, h / 10);
    }
    shPos.setY(i, Math.max(-0.48, h));
  }
  shevaHillGeo.computeVertexNormals();
  const shevaHillMesh = new THREE.Mesh(shevaHillGeo, hillSnowMat);
  shevaHillMesh.position.set(-236, 0, 70);
  shevaHillMesh.receiveShadow = true;

  // Continuous Textured Winter Turf Lawns & Cobblestone Pavements for KNU & Taras Shevchenko Park (y = 18.0)
  const shevaFullLawnPad = new THREE.Mesh(track(new THREE.BoxGeometry(82.0, 0.24, 54.4)), parkTurfMat);
  shevaFullLawnPad.position.set(-223.0, 17.83, 70.0);
  shevaFullLawnPad.receiveShadow = true;
  const knuEsplanade = new THREE.Mesh(track(new THREE.BoxGeometry(20.0, 0.28, 48.0)), plazaMat);
  knuEsplanade.position.set(-241.0, 17.92, 68.0); // top 18.06
  knuEsplanade.receiveShadow = true;
  const shevaCenterCircle = new THREE.Mesh(track(new THREE.CylinderGeometry(11.5, 11.8, 0.28, 32)), plazaMat);
  shevaCenterCircle.position.set(-214.0, 17.945, 68.0); // top 18.085
  shevaCenterCircle.receiveShadow = true;
  const shevaAxisEW = new THREE.Mesh(track(new THREE.BoxGeometry(68.0, 0.26, 9.2)), plazaMat);
  shevaAxisEW.position.set(-211.0, 17.90, 68.0); // top 18.03
  shevaAxisEW.receiveShadow = true;
  const shevaAxisNS = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 0.26, 54.0)), plazaMat);
  shevaAxisNS.position.set(-214.0, 17.875, 68.0); // top 18.005
  shevaAxisNS.receiveShadow = true;
  const shevaDiagA = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.25, 48.0)), plazaMat);
  shevaDiagA.position.set(-214.0, 17.855, 68.0); // top 17.98 vs lawn 17.95
  shevaDiagA.rotation.y = Math.PI * 0.25;
  const shevaDiagB = shevaDiagA.clone();
  shevaDiagB.rotation.y = -Math.PI * 0.25;
  // Grounded granite retaining walls around Shevchenko Park (trimmed to x=-264 so zero protrusion past west snow slope!)
  const knuRetainingNW = new THREE.Mesh(track(new THREE.BoxGeometry(52.0, 18.0, 1.4)), graniteMat);
  knuRetainingNW.position.set(-238.0, 9.0, 97.6);
  const knuRetainingNE = new THREE.Mesh(track(new THREE.BoxGeometry(19.0, 18.0, 1.4)), graniteMat);
  knuRetainingNE.position.set(-190.5, 9.0, 97.6);
  const knuRetainingS = new THREE.Mesh(track(new THREE.BoxGeometry(83.0, 18.0, 1.4)), graniteMat);
  knuRetainingS.position.set(-222.5, 9.0, 42.4);
  terrainGroup.add(
    shevaHillMesh,
    shevaFullLawnPad,
    knuEsplanade,
    shevaCenterCircle,
    shevaAxisEW,
    shevaAxisNS,
    shevaDiagA,
    shevaDiagB,
    knuRetainingNW,
    knuRetainingNE,
    knuRetainingS,
  );

  // Grand Granite River Port Pier East of Naberezhna (x: 33.4..46.2, z: -28..-8, top y = 0)
  const portPierMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(12.8, 2.6, 20.4)),
    graniteMat,
  );
  portPierMesh.position.set(39.8, -1.3, -18.0);
  portPierMesh.receiveShadow = true;
  portPierMesh.castShadow = true;
  const portPierTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(12.8, 0.12, 20.4)),
    plazaMat,
  );
  portPierTop.position.set(39.8, -0.02, -18.0);
  portPierTop.receiveShadow = true;
  terrainGroup.add(portPierMesh, portPierTop);

  // 5. Frozen Dnieper River (Translucent over deep riverbed so submerged M1 metro tunnel is visible beneath the ice!)
  const riverBedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b1628,
      roughness: 0.95,
      metalness: 0.05,
    }),
  );
  const riverBedMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(420, 920)),
    riverBedMat,
  );
  riverBedMesh.rotation.x = -Math.PI / 2;
  riverBedMesh.position.set(220, -9.2, 20);
  terrainGroup.add(riverBedMesh);

  const waterMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.riverIce,
      color: 0x264362,
      roughness: 0.2,
      metalness: 0.4,
      transparent: true,
      opacity: 0.78,
    }),
  );
  const waterMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(420, 920)),
    waterMat,
  );
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(220, -2.2, 20);
  waterMesh.receiveShadow = true;
  terrainGroup.add(waterMesh);

  // Trukhaniv Island Snowy Park Mass (x: 148..224, z: -55..145, top y = 0)
  const trukhanivBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(76, 3.0, 200)),
    farGroundMat,
  );
  trukhanivBase.position.set(186, -1.5, 45);
  trukhanivBase.receiveShadow = true;
  terrainGroup.add(trukhanivBase);

  // Hydropark Island Granite-Rimmed Snowy Park Turf Ground (x: 148..224, z: 176..256, top y = 0)
  const hydroparkBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(76, 3.0, 80)),
    graniteMat,
  );
  hydroparkBase.position.set(186, -1.52, 216);
  hydroparkBase.receiveShadow = true;
  const hydroparkTurf = new THREE.Mesh(
    track(new THREE.BoxGeometry(75.6, 0.08, 79.6)),
    parkTurfMat,
  );
  hydroparkTurf.position.set(186, -0.02, 216);
  hydroparkTurf.receiveShadow = true;
  terrainGroup.add(hydroparkBase, hydroparkTurf);

  // Hydropark Ice Ramp (x: 138.0..148.6, z: 192.0..198.0)
  const hRampGeo = track(new THREE.PlaneGeometry(10.8, 6.2, 8, 2));
  hRampGeo.rotateX(-Math.PI / 2);
  const hrAttr = hRampGeo.attributes.position;
  for (let i = 0; i < hrAttr.count; i++) {
    const rx = hrAttr.getX(i) + 143.3;
    const hrt = THREE.MathUtils.clamp((148.2 - rx) / 10.2, 0, 1);
    hrAttr.setY(i, -2.14 * hrt + 0.02);
  }
  hRampGeo.computeVertexNormals();
  const hRampMesh = new THREE.Mesh(hRampGeo, snowCapMat);
  hRampMesh.position.set(143.3, 0, 195.0);
  hRampMesh.receiveShadow = true;
  terrainGroup.add(hRampMesh);

  const parkPathMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b4758,
      roughness: 0.8,
      metalness: 0.1,
    }),
  );
  const bikeLineMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.65,
    }),
  );
  // Bridge entry avenue on Trukhaniv Island (x: 148..194, z = 5)
  const trAve = new THREE.Mesh(track(new THREE.PlaneGeometry(46, 5.2)), parkPathMat);
  trAve.rotation.x = -Math.PI / 2;
  trAve.position.set(171, 0.03, 5);
  trAve.receiveShadow = true;
  terrainGroup.add(trAve);

  // Trukhaniv Island Park & Bicycle Loop Trail (x: 158..217.5, z: -34..116)
  const trLoopW = new THREE.Mesh(track(new THREE.PlaneGeometry(4.6, 154)), parkPathMat);
  trLoopW.rotation.x = -Math.PI / 2;
  trLoopW.position.set(158, 0.035, 41);
  const trLoopE = new THREE.Mesh(track(new THREE.PlaneGeometry(4.6, 154)), parkPathMat);
  trLoopE.rotation.x = -Math.PI / 2;
  trLoopE.position.set(217.5, 0.035, 41);
  const trLoopS = new THREE.Mesh(track(new THREE.PlaneGeometry(64.1, 4.6)), parkPathMat);
  trLoopS.rotation.x = -Math.PI / 2;
  trLoopS.position.set(187.75, 0.035, -34);
  const trLoopN = new THREE.Mesh(track(new THREE.PlaneGeometry(64.1, 4.6)), parkPathMat);
  trLoopN.rotation.x = -Math.PI / 2;
  trLoopN.position.set(187.75, 0.035, 116);
  // Bike lane stripe along west & east straights
  const bikeStripeW = new THREE.Mesh(track(new THREE.PlaneGeometry(0.16, 150)), bikeLineMat);
  bikeStripeW.rotation.x = -Math.PI / 2;
  bikeStripeW.position.set(158, 0.045, 41);
  const bikeStripeE = new THREE.Mesh(track(new THREE.PlaneGeometry(0.16, 150)), bikeLineMat);
  bikeStripeE.rotation.x = -Math.PI / 2;
  bikeStripeE.position.set(217.5, 0.045, 41);
  terrainGroup.add(trLoopW, trLoopE, trLoopS, trLoopN, bikeStripeW, bikeStripeE);

  const iceFloeGeo = track(new THREE.CylinderGeometry(1, 1.15, 0.14, 7));
  const iceFloeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9e8f5,
      roughness: 0.6,
      metalness: 0.12,
    }),
  );
  const floeCount = 72;
  const floes = new THREE.InstancedMesh(iceFloeGeo, iceFloeMat, floeCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < floeCount; i++) {
    const fx = 40 + ((i * 37) % 102);
    const fz = -85 + ((i * 59) % 340);
    const onIceTrack = fx >= 50 && fx <= 130 && fz >= 70 && fz <= 216;
    const onHockeyRink = fx >= 115 && fx <= 145 && fz >= 10 && fz <= 42;
    if (onIceTrack || onHockeyRink) {
      dummy.position.set(fx, -12, fz);
      dummy.scale.set(0.01, 0.01, 0.01);
    } else {
      dummy.position.set(fx, -2.15, fz);
      dummy.rotation.y = (i * 1.1) % Math.PI;
      dummy.scale.set(2.5 + (i % 5) * 1.6, 1, 1.8 + (i % 4) * 1.2);
    }
    dummy.updateMatrix();
    floes.setMatrixAt(i, dummy.matrix);
  }
  floes.instanceMatrix.needsUpdate = true;
  floes.computeBoundingSphere();
  terrainGroup.add(floes);

  // Distant east skyline bank pushed far east & south (x >= 490, z <= 110) so Boryspil Airport has massive open clearance!
  const distantBank = new THREE.Mesh(
    track(new THREE.BoxGeometry(60, 4.5, 260)),
    farGroundMat,
  );
  distantBank.position.set(520, -0.6, -20);
  terrainGroup.add(distantBank);

  // Left-bank Kyiv skyline silhouette buildings far east of Boryspil Airport (140m+ buffer from runway!)
  const skylineMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.facadeBankGlass,
      color: 0x3b4d68,
      emissive: 0xffb74d,
      emissiveMap: textures.facadeBankGlass,
      emissiveIntensity: 0.35,
      roughness: 0.6,
    }),
  );
  for (let i = 0; i < 12; i++) {
    const h = 16 + ((i * 13) % 24);
    const w = 12 + ((i * 7) % 10);
    const b = new THREE.Mesh(track(new THREE.BoxGeometry(10, h, w)), skylineMat);
    b.position.set(502 + (i % 3) * 16, h * 0.5 - 1, -140 + i * 20);
    terrainGroup.add(b);
  }

  // 6. Volodymyrska Hill Sloped Terrain Mesh
  const hillSegX = 28;
  const hillSegZ = 28;
  const hillGeo = track(new THREE.PlaneGeometry(54, 88, hillSegX, hillSegZ));
  hillGeo.rotateX(-Math.PI / 2);
  const posAttr = hillGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const localX = posAttr.getX(i);
    const worldX = localX - 45;
    const worldZ = posAttr.getZ(i) + 6;
    const t = THREE.MathUtils.clamp((-18 - worldX) / 54, 0, 1);
    let h = t * t * (3 - 2 * t) * 26;
    if (worldZ > -7.8 && worldZ < -0.2) {
      h = t * 26 - 0.18;
    } else if (worldZ >= -16.5 && worldZ <= -11.0) {
      h = t * 26;
    } else {
      h += Math.sin(worldX * 0.18 + worldZ * 0.14) * 0.45 * Math.sin(t * Math.PI);
    }
    if (worldZ > 38) {
      const fade = Math.max(0, 1 - (worldZ - 38) / 12);
      h *= fade;
    } else if (worldZ < -20) {
      const fadeS = Math.max(0, 1 - (-20 - worldZ) / 18);
      h *= fadeS;
    }
    posAttr.setY(i, h);
  }
  hillGeo.computeVertexNormals();
  const hillMesh = new THREE.Mesh(hillGeo, hillSnowMat);
  hillMesh.position.set(-45, 0, 6);
  hillMesh.receiveShadow = true;
  terrainGroup.add(hillMesh);

  // 7. Sculpted Snowy St. Michael's Mountain + Khreshchatyi Hillside Ridge (y = 26)
  // Extended West to x = -195 to seal completely with Upper Kyiv, Shevchenko Park & Vokzalna approach foothills
  const upperHillGeo = track(new THREE.PlaneGeometry(124, 108, 42, 40));
  upperHillGeo.rotateX(-Math.PI / 2);
  const upPos = upperHillGeo.attributes.position;
  for (let i = 0; i < upPos.count; i++) {
    const wx = upPos.getX(i) - 133; // covers x: -195..-71
    const wz = upPos.getZ(i) + 4;   // covers z: -50..+58
    const westDrop = THREE.MathUtils.smoothstep(wx, -190.0, -118.0);
    const northFade = wz > 21.0 ? 1 - THREE.MathUtils.smoothstep(wz, 21.0, 56.0) : 1.0;
    const southFade = wz < -24.0 ? THREE.MathUtils.smoothstep(wz, -49.0, -24.0) : 1.0;
    const eastPlateau = Math.max(westDrop, THREE.MathUtils.smoothstep(wx, -118.0, -108.0));
    let h = 25.85 * northFade * southFade * (0.28 + 0.72 * eastPlateau);
    const onCorePlateau = wx >= -118.0 && wz >= -24.0 && wz <= 21.0;
    if (onCorePlateau) {
      h = 25.85;
    } else if (wx >= -73.0) {
      let edgeH = 26.0;
      if (wz > 38) edgeH *= Math.max(0, 1 - (wz - 38) / 14);
      else if (wz < -20) edgeH *= Math.max(0, 1 - (-20 - wz) / 20);
      h = edgeH;
    } else {
      h += Math.sin(wx * 0.16 + wz * 0.13) * 0.55 * Math.min(1, h / 12);
    }
    upPos.setY(i, Math.max(-0.4, h - 0.15));
  }
  upperHillGeo.computeVertexNormals();
  const upperHillMesh = new THREE.Mesh(upperHillGeo, hillSnowMat);
  upperHillMesh.position.set(-133, 0, 4);
  upperHillMesh.receiveShadow = true;
  terrainGroup.add(upperHillMesh);

  // Full-height grounded granite retaining bastion on Upper Volodymyrska Hill (from y = 0 up to y = 26 so nothing floats!)
  const upperPlazaRetainer = new THREE.Mesh(
    track(new THREE.BoxGeometry(43.2, 25.6, 43.2)),
    graniteMat,
  );
  upperPlazaRetainer.position.set(-94.5, 12.75, -2);
  upperPlazaRetainer.receiveShadow = true;
  const upperPlazaCap = new THREE.Mesh(
    track(new THREE.BoxGeometry(44, 0.7, 44)),
    plazaMat,
  );
  upperPlazaCap.position.set(-94.5, 25.67, -2);
  upperPlazaCap.receiveShadow = true;
  terrainGroup.add(upperPlazaRetainer, upperPlazaCap);

  // Sculpted white snowy Khreshchatyi hillside ridge rising smoothly from Podil/Uzviz (x = -36) up to Arch plateau (y = 26)
  // Cleanly terminates east of Vokzalna & Kyiv-Pasazhyrskyi rails (x >= -154) and carves a smooth rail corridor valley
  const khHillGeo = track(new THREE.PlaneGeometry(148, 144, 48, 48));
  khHillGeo.rotateX(-Math.PI / 2);
  const khPos = khHillGeo.attributes.position;
  for (let i = 0; i < khPos.count; i++) {
    const wx = khPos.getX(i) - 107; // covers x: -181..-33
    const wz = khPos.getZ(i) - 86;  // covers z: -158..-14
    const distArch = Math.hypot((wx + 89.0) / 29.0, (wz + 86.0) / 29.0);
    const eastSlope = THREE.MathUtils.clamp((-35.0 - wx) / 38.0, 0, 1);
    const westDrop = THREE.MathUtils.smoothstep(wx, -154.0, -118.0);
    const southSlope = THREE.MathUtils.clamp((wz + 154.0) / 38.0, 0, 1);
    const northSlope = THREE.MathUtils.clamp((-16.0 - wz) / 28.0, 0, 1);
    let h =
      eastSlope *
      eastSlope *
      (3 - 2 * eastSlope) *
      southSlope *
      northSlope *
      westDrop *
      25.4;
    const archBlend = 1 - THREE.MathUtils.smoothstep(distArch, 0.72, 1.35);
    h = Math.max(h, archBlend * 25.4);
    const landingBlend =
      (1 - THREE.MathUtils.smoothstep(Math.abs(wx + 74.5), 4.0, 11.0)) *
      (1 - THREE.MathUtils.smoothstep(Math.abs(wz + 69.5), 6.5, 13.5));
    h = Math.max(h, landingBlend * 25.2);
    const bridgeRavine =
      (1 - THREE.MathUtils.smoothstep(Math.abs(wz + 41.0), 8.0, 22.0)) *
      THREE.MathUtils.smoothstep(wx, -96.0, -70.0);
    h *= 1 - bridgeRavine * 0.58;
    const railClear = THREE.MathUtils.smoothstep(distToWestRailCorridor(wx, wz), 11.5, 25.0);
    h *= railClear;
    khPos.setY(i, Math.max(-0.4, h - 0.15));
  }
  khHillGeo.computeVertexNormals();
  const khHillMesh = new THREE.Mesh(khHillGeo, hillSnowMat);
  khHillMesh.position.set(-107, 0, -86);
  khHillMesh.receiveShadow = true;
  terrainGroup.add(khHillMesh);

  // Seamless Vokzalna-facing White Snowy Foothills (x: -268..-132, z: -132..+44) with carved alpine valley for metro viaduct
  const vokFoothillGeo = track(new THREE.PlaneGeometry(136, 176, 48, 56));
  vokFoothillGeo.rotateX(-Math.PI / 2);
  const vfPos = vokFoothillGeo.attributes.position;
  for (let i = 0; i < vfPos.count; i++) {
    const wx = vfPos.getX(i) - 200; // -268..-132
    const wz = vfPos.getZ(i) - 44;  // -132..+44
    const sFade = THREE.MathUtils.smoothstep(wz, -130.0, -76.0);
    const wFade = THREE.MathUtils.smoothstep(wx, -266.0, -225.0);
    const eFade = 1 - THREE.MathUtils.smoothstep(wx, -162.0, -134.0);
    const nPeak = THREE.MathUtils.smoothstep(wz, -20.0, 42.0);
    const ridgeWave = (0.55 + 0.45 * Math.sin(wx * 0.09 + wz * 0.07)) * 12.5;
    const railClear = THREE.MathUtils.smoothstep(distToWestRailCorridor(wx, wz), 11.5, 25.0);
    const h = (nPeak * 16.2 + ridgeWave) * sFade * wFade * (0.45 + 0.55 * eFade) * railClear - 0.35;
    vfPos.setY(i, Math.max(-0.35, h));
  }
  vokFoothillGeo.computeVertexNormals();
  const vokFoothillMesh = new THREE.Mesh(vokFoothillGeo, hillSnowMat);
  vokFoothillMesh.position.set(-200, 0, -44);
  vokFoothillMesh.receiveShadow = true;
  terrainGroup.add(vokFoothillMesh);

  // Granite rock outcrops & winter pines along the Vokzalna-facing foothills (strictly clear of metro corridor!)
  const vokPineNeedleMat = track(
    new THREE.MeshStandardMaterial({ map: textures.tropicalLeaf, color: 0x4ca37c, roughness: 0.85 }),
  );
  const vokPineSnowMat = track(
    new THREE.MeshStandardMaterial({ map: textures.snowGround, color: 0xf4f9ff, roughness: 0.9 }),
  );
  [
    [-168, -56, 1.3], [-192, -68, 1.15], [-216, -60, 1.2], [-238, -48, 1.05],
    [-156, -24, 1.35], [-184, -26, 1.2], [-212, -16, 1.15], [-236, -10, 1.25],
    [-174, 8, 1.3], [-205, 12, 1.2], [-234, 18, 1.15], [-150, -84, 1.25],
  ].forEach(([px, pz, sc], idx) => {
    if (distToWestRailCorridor(px, pz) < 18.0) return;
    const py = getVisualHillHeightAt(px, pz);
    const g = new THREE.Group();
    const rock = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.5 * sc, 0)), graniteMat);
    rock.scale.set(1.4, 0.7, 1.1);
    rock.position.set(1.4, 0.1, idx % 2 === 0 ? 1.1 : -1.1);
    const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24 * sc, 0.34 * sc, 2.2 * sc, 6)), graniteMat);
    trunk.position.y = 0.55 * sc;
    const cone1 = new THREE.Mesh(track(new THREE.ConeGeometry(1.5 * sc, 2.8 * sc, 7)), vokPineNeedleMat);
    cone1.position.y = 2.15 * sc;
    const cone2 = new THREE.Mesh(track(new THREE.ConeGeometry(1.1 * sc, 2.3 * sc, 7)), vokPineSnowMat);
    cone2.position.y = 3.3 * sc;
    g.add(rock, trunk, cone1, cone2);
    g.position.set(px, py - 0.35, pz);
    terrainGroup.add(g);
  });

  // Grounded granite-retained stone plateau around Arch of Freedom + bridge landing abutment flush at y = 26 (no floating!)
  const archPlazaRetainer = new THREE.Mesh(
    track(new THREE.CylinderGeometry(24.6, 28.4, 25.5, 32)),
    graniteMat,
  );
  archPlazaRetainer.position.set(-89.0, 12.75, -86.0);
  archPlazaRetainer.receiveShadow = true;
  const archPlazaDeck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(24.8, 25.4, 0.9, 32)),
    plazaMat,
  );
  archPlazaDeck.position.set(-89.0, 25.55, -86.0);
  archPlazaDeck.receiveShadow = true;
  const bridgeLandingRetainer = new THREE.Mesh(
    track(new THREE.BoxGeometry(10.1, 25.5, 15.6)),
    graniteMat,
  );
  bridgeLandingRetainer.position.set(-74.5, 12.75, -69.5);
  const bridgeLandingPad = new THREE.Mesh(
    track(new THREE.BoxGeometry(10.5, 0.9, 16.0)),
    plazaMat,
  );
  bridgeLandingPad.position.set(-74.5, 25.55, -69.5);
  bridgeLandingPad.receiveShadow = true;
  terrainGroup.add(archPlazaRetainer, archPlazaDeck, bridgeLandingRetainer, bridgeLandingPad);

  // 8. Walkable Pedestrian Staircase / Snowy Hill Path
  const stairGroup = new THREE.Group();
  const stepCount = 54;
  const stepGeo = track(new THREE.BoxGeometry(1.15, 0.55, 4.4));
  const stairSteps = new THREE.InstancedMesh(stepGeo, graniteMat, stepCount);
  const stepSnowGeo = track(new THREE.BoxGeometry(0.95, 0.08, 4.42));
  const stepSnow = new THREE.InstancedMesh(stepSnowGeo, snowCapMat, stepCount);

  for (let i = 0; i < stepCount; i++) {
    const t = (i + 0.5) / stepCount;
    const sx = -18 - t * 54;
    const sy = t * 26 - 0.12;
    dummy.position.set(sx, sy, -13.8);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    stairSteps.setMatrixAt(i, dummy.matrix);

    dummy.position.set(sx, sy + 0.29, -13.8);
    dummy.updateMatrix();
    stepSnow.setMatrixAt(i, dummy.matrix);
  }
  stairSteps.instanceMatrix.needsUpdate = true;
  stairSteps.computeBoundingSphere();
  stepSnow.instanceMatrix.needsUpdate = true;
  stepSnow.computeBoundingSphere();
  stairGroup.add(stairSteps, stepSnow);
  terrainGroup.add(stairGroup);

  scene.add(terrainGroup);

  const duskTop = new THREE.Color(0x0a1426);
  const duskHor = new THREE.Color(0x273f63);
  const dayTop = new THREE.Color(0x5b95d0);
  const dayHor = new THREE.Color(0xc5ddf2);

  return {
    waterMesh,
    updateSky: (isDay: boolean, dt: number) => {
      const k = 1 - Math.exp(-3.5 * dt);
      skyUniforms.uTop.value.lerp(isDay ? dayTop : duskTop, k);
      skyUniforms.uHorizon.value.lerp(isDay ? dayHor : duskHor, k);
      moonMesh.visible = !isDay;
    },
    dispose: () => {
      scene.remove(terrainGroup);
      disposables.forEach((d) => d.dispose());
    },
  };
}
