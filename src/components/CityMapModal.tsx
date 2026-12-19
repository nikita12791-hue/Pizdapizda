import { useMemo, useState } from 'react';
import { Compass, MapPin, Navigation, Search, X } from 'lucide-react';
import { LANDMARKS } from '../three/worldTerrain';
import { UNIFIED_METRO_LOOP_ORDER } from '../three/metroNetwork';
import type { LandmarkCategory, LandmarkPoint, LocationId } from '../types/scene';

interface CityMapModalProps {
  open: boolean;
  onClose: () => void;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  carX: number;
  carZ: number;
  heliX: number;
  heliZ: number;
  planeX?: number;
  planeZ?: number;
  nastyaX: number;
  nastyaZ: number;
  activeQuestTarget: [number, number] | null;
  customMapTarget: [number, number] | null;
  onTeleport: (id: LocationId) => void;
  onSetWaypoint: (target: [number, number] | null) => void;
}

export function categorizeLandmark(id: LocationId): Exclude<LandmarkCategory, 'all'> {
  if (
    id === 'metro' ||
    id === 'metro_dnipro' ||
    id === 'metro_arsenalna' ||
    id === 'metro_universytet' ||
    id === 'metro_khreshchatyk' ||
    id === 'metro_olimpiyska' ||
    id === 'metro_vdng' ||
    id === 'metro_vokzalna' ||
    id === 'metro_zoo' ||
    id === 'metro_zhuliany' ||
    id === 'metro_boryspil' ||
    id === 'metro_obolon' ||
    id === 'metro_tarasa_shevchenka' ||
    id === 'metro_teatralna' ||
    id === 'metro_lypky' ||
    id === 'metro_bessarabska' ||
    id === 'metro_vydubychi' ||
    id === 'metro_ipodrom' ||
    id === 'metro_osokorky' ||
    id === 'metro_vyshgorod' ||
    id === 'metro_troieshchyna' ||
    id === 'metro_art_zavod' ||
    id === 'metro_demiivska' ||
    id === 'metro_vasylkivska'
  ) {
    return 'metro';
  }
  if (
    id === 'vdng' ||
    id === 'railway_station' ||
    id === 'kyiv_zoo' ||
    id === 'helipad' ||
    id === 'elite_jk' ||
    id === 'elite_jk_apt' ||
    id === 'outskirts_jk' ||
    id === 'outskirts_jk_apt' ||
    id === 'outskirts_parking' ||
    id === 'tuning_garage' ||
    id === 'tv_tower' ||
    id === 'airport_zhuliany' ||
    id === 'airport_boryspil' ||
    id === 'obolon' ||
    id === 'park_natalka' ||
    id === 'hot_air_balloon' ||
    id === 'podil_karaoke' ||
    id === 'tsum' ||
    id === 'tsum_rooftop' ||
    id === 'house_chimeras' ||
    id === 'botanical_garden' ||
    id === 'feofania' ||
    id === 'paton_bridge' ||
    id === 'osokorky' ||
    id === 'tec_5' ||
    id === 'podilsk_bridge' ||
    id === 'troieshchyna' ||
    id === 'art_zavod' ||
    id === 'kyiv_sea' ||
    id === 'mezhyhirya' ||
    id === 'zamkova_hora' ||
    id === 'muromets_xpark' ||
    id === 'mamayeva_sloboda' ||
    id === 'obolon_island' ||
    id === 'wave_bridge' ||
    id === 'kyoto_park' ||
    id === 'national_opera' ||
    id === 'st_nicholas' ||
    id === 'kpi_park' ||
    id === 'arsenal_food_market' ||
    id === 'protasiv_yar' ||
    id === 'ocean_plaza' ||
    id === 'pirogovo' ||
    id === 'babi_yar' ||
    id === 'holosiiv_forest' ||
    id === 'pinchuk_art' ||
    id === 'zhytniy_market' ||
    id === 'pushcha_tram' ||
    id === 'rainbow_jk' ||
    id === 'nastya_apt'
  ) {
    return 'new_kyiv';
  }
  if (
    id === 'trukhaniv' ||
    id === 'fishing_pier' ||
    id === 'trukhaniv_sport' ||
    id === 'trukhaniv_husky' ||
    id === 'trukhaniv_hockey' ||
    id === 'hydropark' ||
    id === 'shevchenko_park' ||
    id === 'peizazhna' ||
    id === 'ice_rink' ||
    id === 'ice_track' ||
    id === 'pedestrian_bridge' ||
    id === 'glass_bridge' ||
    id === 'arch_zipline' ||
    id === 'volodymyr_ski' ||
    id === 'park_slavy_ski'
  ) {
    return 'parks';
  }
  if (
    id === 'auto_salon' ||
    id === 'gas_station' ||
    id === 'ukrsibbank' ||
    id === 'bank_rooftop' ||
    id === 'cafe' ||
    id === 'market' ||
    id === 'bakery' ||
    id === 'perepichka' ||
    id === 'bessarabka' ||
    id === 'globus_mall'
  ) {
    return 'services';
  }
  if (
    id === 'maidan' ||
    id === 'alley_heroes' ||
    id === 'conservatory' ||
    id === 'glavposhtamt' ||
    id === 'hotel_ukraine' ||
    id === 'sofia_square' ||
    id === 'golden_gate' ||
    id === 'st_michael' ||
    id === 'st_andrew' ||
    id === 'richards_castle' ||
    id === 'andriivskyi' ||
    id === 'olimpiyskiy' ||
    id === 'lavra' ||
    id === 'motherland' ||
    id === 'mariinskyi'
  ) {
    return 'center';
  }
  return 'podil';
}

const CATEGORY_TABS: { id: LandmarkCategory; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'new_kyiv', label: 'Новое' },
  { id: 'podil', label: 'Подол' },
  { id: 'center', label: 'Центр' },
  { id: 'metro', label: 'Метро' },
  { id: 'parks', label: 'Парки' },
  { id: 'services', label: 'Сервис' },
];

const METRO_ANCHORS: Record<string, [number, number]> = {
  universytet: [-206, 110.5],
  zoo: [-196, 240],
  hydropark: [163, 237.6],
  dnipro: [47, 223],
  kontraktova: [47, 186],
  poshtova: [47, 34],
  maidan: [47, -156],
  khreshchatyk: [47, -204],
  arsenalna: [104.2, -284],
  olimpiyska: [-64.2, -345],
  vdng: [-124, -326],
  vokzalna: [-198, -175],
  zhuliany: [-254, -238],
  boryspil: [262, 237.6],
  obolon: [47, 496],
  tarasa_shevchenka: [-92, 306],
  teatralna: [-62, -242],
  lypky: [76, -212],
  bessarabska: [-46, -298],
  vydubychi: [104, -398],
  ipodrom: [-162, -424],
  osokorky: [248, -398],
  vyshgorod: [120, 586],
  troieshchyna: [416, 420],
  art_zavod: [414, 286],
  demiivska: [-18, -540],
  vasylkivska: [-62, -784],
};

// Map SVG projection (world x: -435..535 -> 0..560, z: -900..840 -> 0..560)
const MIN_X = -435;
const MAX_X = 535;
const MIN_Z = -900;
const MAX_Z = 840;
const SVG_W = 560;
const SVG_H = 560;

function toSvg(wx: number, wz: number): [number, number] {
  const sx = ((wx - MIN_X) / (MAX_X - MIN_X)) * SVG_W;
  const sy = ((wz - MIN_Z) / (MAX_Z - MIN_Z)) * SVG_H;
  return [sx, sy];
}

function toWorld(sx: number, sy: number): [number, number] {
  const wx = MIN_X + (sx / SVG_W) * (MAX_X - MIN_X);
  const wz = MIN_Z + (sy / SVG_H) * (MAX_Z - MIN_Z);
  return [Math.round(wx), Math.round(wz)];
}

export function CityMapModal({
  open,
  onClose,
  playerX,
  playerZ,
  playerYaw,
  carX,
  carZ,
  heliX,
  heliZ,
  planeX = -358,
  planeZ = -250,
  nastyaX,
  nastyaZ,
  activeQuestTarget,
  customMapTarget,
  onTeleport,
  onSetWaypoint,
}: CityMapModalProps) {
  const [category, setCategory] = useState<LandmarkCategory>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<LandmarkPoint | null>(null);

  const filteredLandmarks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LANDMARKS.filter((lm) => {
      if (category !== 'all' && categorizeLandmark(lm.id) !== category) return false;
      if (q && !lm.label.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, search]);

  if (!open) return null;

  const [px, py] = toSvg(playerX, playerZ);
  const [cx, cy] = toSvg(carX, carZ);
  const [hx, hy] = toSvg(heliX, heliZ);
  const [ax, ay] = toSvg(planeX, planeZ);
  const [nx, ny] = toSvg(nastyaX, nastyaZ);

  const metroLoopPoints = UNIFIED_METRO_LOOP_ORDER.map((id) => {
    const [mx, mz] = METRO_ANCHORS[id] ?? [0, 0];
    return toSvg(mx, mz).join(',');
  }).join(' ');

  const renderRect = (x1: number, z1: number, x2: number, z2: number, fill: string, rx = 3) => {
    const [ax, ay] = toSvg(x1, z1);
    const [bx, by] = toSvg(x2, z2);
    return <rect x={ax} y={ay} width={Math.max(1, bx - ax)} height={Math.max(1, by - ay)} fill={fill} rx={rx} />;
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#050a12]/85 p-2 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl h-[92vh] rounded-2xl border border-white/15 bg-[#0b1322] text-slate-100 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-white/10 bg-[#0e192d]">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white leading-tight">
                Карта Зимнего Киева и каталог локаций ({LANDMARKS.length})
              </h2>
              <p className="text-xs text-slate-400">
                Кликните по маркеру для телепорта или по карте для GPS-метки · Клавиша M
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {customMapTarget && (
              <button
                type="button"
                onClick={() => onSetWaypoint(null)}
                className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-xs font-semibold text-rose-200 hover:bg-rose-500/35 cursor-pointer"
              >
                Снять GPS-метку
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть карту"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive SVG Map */}
          <div className="lg:col-span-7 bg-[#08101c] relative flex flex-col items-center justify-center p-3 overflow-hidden">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full h-full max-h-[54vh] lg:max-h-full select-none cursor-crosshair rounded-xl border border-white/10 bg-[#101c2c]"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const sx = ((e.clientX - rect.left) / rect.width) * SVG_W;
                const sy = ((e.clientY - rect.top) / rect.height) * SVG_H;
                onSetWaypoint(toWorld(sx, sy));
              }}
            >
              {/* Dnieper River */}
              {renderRect(34, -435, 420, 595, '#173859', 0)}
              {/* Trukhaniv Island */}
              {renderRect(148, -55, 224, 145, '#1d3c2d', 6)}
              {/* Hydropark Island */}
              {renderRect(148, 176, 224, 256, '#1a3a2f', 6)}
              {/* Zhuliany Airport (IEV) */}
              {renderRect(-395, -395, -265, -145, '#202b3d', 6)}
              {renderRect(-370, -380, -346, -155, '#475569', 2)}
              {/* Boryspil Airport (KBP) */}
              {renderRect(274, 55, 405, 320, '#202b3d', 6)}
              {renderRect(348, 70, 372, 295, '#475569', 2)}
              {/* Lavra Hill */}
              {renderRect(48, -364, 96, -274, '#243c2e', 5)}
              {/* Shevchenko Hill */}
              {renderRect(-260, 42, -180, 98, '#1b3829', 4)}
              {/* Podil JK */}
              {renderRect(-44, 326, 22, 408, '#263144', 4)}
              {/* Outskirts JK Kyiv Pagorby */}
              {renderRect(-222, 440, -40, 575, '#1f2d45', 6)}
              {/* VDNG */}
              {renderRect(-220, -395, -135, -315, '#1e3547', 5)}
              {/* Vokzal */}
              {renderRect(-260, -210, -188, -142, '#283148', 5)}
              {/* Zoo */}
              {renderRect(-258, 200, -186, 280, '#1e3c2b', 5)}
              {/* New Mega Expansion Districts */}
              {renderRect(-410, 610, 220, 840, '#184266', 0)}
              {renderRect(-360, 608, -180, 768, '#1d3c2d', 5)}
              {renderRect(248, 336, 516, 584, '#273145', 5)}
              {renderRect(427, 222, 534, 318, '#36233b', 4)}
              {renderRect(294, -632, 382, -526, '#3b2c26', 4)}
              {renderRect(148, 266, 236, 352, '#1f3e3b', 5)}
              {renderRect(-428, 134, -296, 266, '#323824', 5)}
              {renderRect(34, 360, 250, 376, '#64748b', 2)}
              {/* New Iconic Kyiv Landmarks Expansion */}
              {renderRect(128, 482, 174, 490, '#7dd3fc', 2)}
              {renderRect(172, 444, 236, 526, '#1e4a3d', 12)}
              {renderRect(438, 126, 524, 212, '#4a2538', 5)}
              {renderRect(-144, -260, -96, -228, '#4c3824', 4)}
              {renderRect(-105, -477, -67, -431, '#3b2f4d', 4)}
              {renderRect(-368, 16, -288, 108, '#4a2c24', 5)}
              {renderRect(118, -298, 178, -240, '#52291f', 4)}
              {renderRect(-356, -552, -272, -460, '#2a4a63', 5)}
              {renderRect(-124, -732, -40, -640, '#134e6f', 6)}
              {renderRect(-67, -668, -53, -540, '#334155', 2)}
              {/* Obolon North Boardwalk */}
              {renderRect(123, 442, 204, 446, '#b45309', 1)}
              {/* Pirogovo, Babi Yar, Holosiiv Forest, PinchukArt, Zhytniy Market, Pushcha Tram */}
              {renderRect(-296, -718, -180, -612, '#3d3326', 6)}
              {renderRect(-348, 326, -256, 410, '#2c2f3f', 5)}
              {renderRect(-22, -760, 118, -630, '#163c2d', 8)}
              {renderRect(2, -286, 18, -270, '#581c87', 3)}
              {renderRect(-104, 210, -80, 230, '#334155', 4)}
              {renderRect(-236, 292, -232, 428, '#f59e0b', 1)}
              {/* Closed JK «Веселка» (5 colored towers) */}
              {renderRect(-172, -852, -80, -760, '#581c87', 6)}

              {/* District Labels */}
              <text x={toSvg(115, -360)[0]} y={toSvg(115, -360)[1]} fill="#38bdf8" fontSize="11" opacity="0.55" fontWeight="700">ДНІПРО</text>
              <text x={toSvg(186, 60)[0]} y={toSvg(186, 60)[1]} fill="#86efac" fontSize="10" opacity="0.7" textAnchor="middle">Труханів</text>
              <text x={toSvg(-178, -355)[0]} y={toSvg(-178, -355)[1]} fill="#bae6fd" fontSize="10" textAnchor="middle" fontWeight="700">ВДНГ</text>
              <text x={toSvg(-224, -175)[0]} y={toSvg(-224, -175)[1]} fill="#fbcfe8" fontSize="10" textAnchor="middle" fontWeight="700">Вокзал</text>
              <text x={toSvg(-222, 240)[0]} y={toSvg(-222, 240)[1]} fill="#bbf7d0" fontSize="10" textAnchor="middle" fontWeight="700">Зоопарк</text>
              <text x={toSvg(-138, 524)[0]} y={toSvg(-138, 524)[1]} fill="#fde68a" fontSize="10" textAnchor="middle" fontWeight="700">Пагорби</text>
              <text x={toSvg(-330, -270)[0]} y={toSvg(-330, -270)[1]} fill="#7dd3fc" fontSize="9.5" textAnchor="middle" fontWeight="700">Жуляны (IEV)</text>
              <text x={toSvg(340, 188)[0]} y={toSvg(340, 188)[1]} fill="#7dd3fc" fontSize="9.5" textAnchor="middle" fontWeight="700">Бориспіль (KBP)</text>
              <text x={toSvg(382, 468)[0]} y={toSvg(382, 468)[1]} fill="#fde047" fontSize="10" textAnchor="middle" fontWeight="700">Троєщина</text>
              <text x={toSvg(480, 274)[0]} y={toSvg(480, 274)[1]} fill="#f472b6" fontSize="8.8" textAnchor="middle" fontWeight="700">Арт-завод</text>
              <text x={toSvg(40, 735)[0]} y={toSvg(40, 735)[1]} fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">КИЇВСЬКЕ МОРЕ</text>
              <text x={toSvg(-272, 692)[0]} y={toSvg(-272, 692)[1]} fill="#86efac" fontSize="9.5" textAnchor="middle" fontWeight="700">Межигір’я</text>
              <text x={toSvg(-362, 200)[0]} y={toSvg(-362, 200)[1]} fill="#fcd34d" fontSize="8.8" textAnchor="middle" fontWeight="700">Слобода</text>
              <text x={toSvg(338, -580)[0]} y={toSvg(338, -580)[1]} fill="#fca5a5" fontSize="9" textAnchor="middle" fontWeight="700">ТЕЦ-5</text>
              <text x={toSvg(204, 488)[0]} y={toSvg(204, 488)[1]} fill="#99f6e4" fontSize="8" textAnchor="middle" fontWeight="700">Оболон. о-в</text>
              <text x={toSvg(481, 172)[0]} y={toSvg(481, 172)[1]} fill="#f9a8d4" fontSize="8.2" textAnchor="middle" fontWeight="700">Кіото</text>
              <text x={toSvg(-120, -242)[0]} y={toSvg(-120, -242)[1]} fill="#fde68a" fontSize="7.6" textAnchor="middle" fontWeight="700">Опера</text>
              <text x={toSvg(-86, -454)[0]} y={toSvg(-86, -454)[1]} fill="#ddd6fe" fontSize="7.5" textAnchor="middle" fontWeight="700">Костел</text>
              <text x={toSvg(-328, 64)[0]} y={toSvg(-328, 64)[1]} fill="#fdba74" fontSize="8.4" textAnchor="middle" fontWeight="700">КПІ</text>
              <text x={toSvg(148, -267)[0]} y={toSvg(148, -267)[1]} fill="#fdba74" fontSize="7.5" textAnchor="middle" fontWeight="700">Арсенал</text>
              <text x={toSvg(-314, -504)[0]} y={toSvg(-314, -504)[1]} fill="#bae6fd" fontSize="7.8" textAnchor="middle" fontWeight="700">Протасів Яр</text>
              <text x={toSvg(-82, -700)[0]} y={toSvg(-82, -700)[1]} fill="#7dd3fc" fontSize="7.8" textAnchor="middle" fontWeight="700">Ocean Plaza</text>
              <text x={toSvg(-238, -665)[0]} y={toSvg(-238, -665)[1]} fill="#fde68a" fontSize="8.2" textAnchor="middle" fontWeight="700">Пирогів</text>
              <text x={toSvg(-302, 368)[0]} y={toSvg(-302, 368)[1]} fill="#cbd5e1" fontSize="7.8" textAnchor="middle" fontWeight="700">Бабин Яр</text>
              <text x={toSvg(48, -695)[0]} y={toSvg(48, -695)[1]} fill="#86efac" fontSize="8.2" textAnchor="middle" fontWeight="700">Голосіїв. ліс</text>
              <text x={toSvg(10, -278)[0]} y={toSvg(10, -278)[1]} fill="#e879f9" fontSize="7.2" textAnchor="middle" fontWeight="700">Pinchuk</text>
              <text x={toSvg(-92, 220)[0]} y={toSvg(-92, 220)[1]} fill="#bae6fd" fontSize="7.4" textAnchor="middle" fontWeight="700">Житній</text>
              <text x={toSvg(-238, 354)[0]} y={toSvg(-238, 354)[1]} fill="#fbbf24" fontSize="7.2" textAnchor="end" fontWeight="700">Трамвай 12</text>
              <text x={toSvg(-126, -806)[0]} y={toSvg(-126, -806)[1]} fill="#e9d5ff" fontSize="7.4" textAnchor="middle" fontWeight="700">ЖК Веселка</text>

              {/* Main Roads */}
              <g stroke="#3c4c63" strokeWidth="3.2" strokeLinecap="round">
                {(() => {
                  const roads: [number, number, number, number][] = [
                    [27.5, -390, 27.5, 330],
                    [-2, -148, -2, 326],
                    [-42, -320, -42, -148],
                    [-48, 330, -48, 446],
                    [-214, 446, 27.5, 446],
                    [-152, 355, -152, 446],
                    [-11, 408, -11, 446],
                    [-225, -345, 27.5, -345],
                    [-265, -175, 27.5, -175],
                    [-265, -270, -225, -270],
                    [-225, -270, -225, -175],
                    [-225, 244, 27.5, 244],
                    [-214, 68, 27.5, 68],
                    [33, 5, 149, 5],
                    [184, 145, 184, 176],
                    [224, 186, 294, 186],
                  ];
                  return roads.map(([x1, z1, x2, z2], idx) => {
                    const [rax, ray] = toSvg(x1, z1);
                    const [rbx, rby] = toSvg(x2, z2);
                    return <line key={idx} x1={rax} y1={ray} x2={rbx} y2={rby} />;
                  });
                })()}
              </g>

              {/* 27-Station Metro Loop */}
              <polygon
                points={metroLoopPoints}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.2"
                strokeDasharray="4 3"
                opacity="0.78"
              />
              {UNIFIED_METRO_LOOP_ORDER.map((id) => {
                const [mx, mz] = METRO_ANCHORS[id] ?? [0, 0];
                const [sx, sy] = toSvg(mx, mz);
                return (
                  <circle
                    key={id}
                    cx={sx}
                    cy={sy}
                    r="4"
                    fill="#0284c7"
                    stroke="#e0f2fe"
                    strokeWidth="1.2"
                  />
                );
              })}

              {/* Filtered Landmark Pins */}
              {filteredLandmarks.map((lm) => {
                const [lx, ly] = toSvg(lm.position[0], lm.position[2]);
                const isSel = selected?.id === lm.id;
                const cat = categorizeLandmark(lm.id);
                const color =
                  cat === 'metro'
                    ? '#38bdf8'
                    : cat === 'new_kyiv'
                      ? '#facc15'
                      : cat === 'parks'
                        ? '#34d399'
                        : cat === 'services'
                          ? '#a78bfa'
                          : '#fb7185';
                return (
                  <g
                    key={lm.id}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected(lm);
                    }}
                  >
                    <circle
                      cx={lx}
                      cy={ly}
                      r={isSel ? 7 : 4.6}
                      fill={color}
                      stroke="#08101c"
                      strokeWidth="1.6"
                    />
                    {isSel && (
                      <circle
                        cx={lx}
                        cy={ly}
                        r={10.5}
                        fill="none"
                        stroke="#fde047"
                        strokeWidth="1.8"
                      />
                    )}
                  </g>
                );
              })}

              {/* Active Quest Target */}
              {activeQuestTarget && (() => {
                const [qx, qy] = toSvg(activeQuestTarget[0], activeQuestTarget[1]);
                return (
                  <circle
                    cx={qx}
                    cy={qy}
                    r="8"
                    fill="none"
                    stroke="#facc15"
                    strokeWidth="2.4"
                  />
                );
              })()}

              {/* Custom GPS Waypoint */}
              {customMapTarget && (() => {
                const [wx, wy] = toSvg(customMapTarget[0], customMapTarget[1]);
                return (
                  <g>
                    <circle cx={wx} cy={wy} r="7" fill="#f43f5e" fillOpacity="0.3" stroke="#fb7185" strokeWidth="2" />
                    <circle cx={wx} cy={wy} r="2.8" fill="#ffffff" />
                  </g>
                );
              })()}

              {/* Car, Helicopter, Airplane, Nastya, Player */}
              <rect x={cx - 3.5} y={cy - 3.5} width="7" height="7" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.2" rx="1.5" />
              <g transform={`translate(${hx}, ${hy})`}>
                <circle r="5.5" fill="#0ea5e9" stroke="#ffffff" strokeWidth="1.2" />
                <text textAnchor="middle" dominantBaseline="middle" fill="#ffffff" fontSize="6.5" fontWeight="800">H</text>
              </g>
              <g transform={`translate(${ax}, ${ay})`}>
                <circle r="6" fill="#facc15" stroke="#08101c" strokeWidth="1.3" />
                <text textAnchor="middle" dominantBaseline="middle" fill="#08101c" fontSize="7.5" fontWeight="800">✈</text>
              </g>
              <circle cx={nx} cy={ny} r="4" fill="#fb7185" stroke="#fff1f2" strokeWidth="1.2" />
              <g transform={`translate(${px}, ${py}) rotate(${(-playerYaw * 180) / Math.PI})`}>
                <polygon points="0,-7 5,5 0,2 -5,5" fill="#ffffff" stroke="#0b1322" strokeWidth="1.2" />
              </g>
            </svg>

            {/* Map Legend & Selected Location Quick Card */}
            <div className="mt-2 w-full flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-white inline-block" /> Вы</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-sky-400 inline-block" /> Авто</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" /> Вертолёт</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-300 inline-block" /> Самолёт</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" /> Настя</span>
              </div>
              {selected && (
                <div className="flex items-center gap-2 bg-[#122038] border border-amber-400/40 rounded-xl px-2.5 py-1">
                  <span className="font-bold text-amber-200">{selected.label}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport(selected.id);
                      onClose();
                    }}
                    className="px-2 py-0.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer"
                  >
                    Телепорт
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetWaypoint([selected.position[0], selected.position[2]])}
                    className="px-2 py-0.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold cursor-pointer"
                  >
                    GPS
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Catalog */}
          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col min-h-0 bg-[#0d1729]">
            <div className="p-3 space-y-2.5 border-b border-white/10">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Поиск района, станции, локации..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#070d18] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {CATEGORY_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCategory(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                      category === t.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {filteredLandmarks.length === 0 ? (
                <div className="text-center text-xs text-slate-400 py-8">
                  Ничего не найдено по вашему запросу
                </div>
              ) : (
                filteredLandmarks.map((lm) => {
                  const distM = Math.round(
                    Math.hypot(lm.position[0] - playerX, lm.position[2] - playerZ),
                  );
                  return (
                    <div
                      key={lm.id}
                      onClick={() => setSelected(lm)}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        selected?.id === lm.id
                          ? 'bg-amber-400/15 border-amber-400/60'
                          : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-100 truncate">{lm.label}</div>
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          {distM} м · {Math.round(lm.position[1])} м выс.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          title="Проложить GPS-маршрут"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSetWaypoint([lm.position[0], lm.position[2]]);
                          }}
                          className="p-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/40 text-sky-300 cursor-pointer"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onTeleport(lm.id);
                            onClose();
                          }}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-bold cursor-pointer"
                        >
                          <MapPin className="w-3 h-3" />
                          <span>Туда</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
