import { MapPin, TrainFront, X } from 'lucide-react';
import { UNIFIED_METRO_LOOP_ORDER } from '../three/metroNetwork';
import type { LocationId, MetroStationId } from '../types/scene';

interface MetroMapModalProps {
  open: boolean;
  onClose: () => void;
  currentStation: MetroStationId | null;
  isRidingMetro: boolean;
  onRideMetroTrain: (dest: MetroStationId) => void;
  onTeleportStation: (locId: LocationId) => void;
}

const STATION_META: Record<
  MetroStationId,
  { name: string; district: string; color: string; locId: LocationId }
> = {
  universytet: { name: 'Університет', district: 'КНУ · Парк Шевченка', color: '#ef4444', locId: 'metro_universytet' },
  zoo: { name: 'Політехнічна · Зоопарк', district: 'Київський Зоопарк', color: '#10b981', locId: 'metro_zoo' },
  hydropark: { name: 'Гідропарк', district: 'Міст Метро · Качалка', color: '#06b6d4', locId: 'hydropark' },
  dnipro: { name: 'Дніпро', district: 'Набережна · Льодовий трек', color: '#0284c7', locId: 'metro_dnipro' },
  kontraktova: { name: 'Контрактова площа', district: 'Колесо · Гостинний двір', color: '#3b82f6', locId: 'kontraktova' },
  poshtova: { name: 'Поштова площа', district: 'Фунікулер · Річвокзал', color: '#2563eb', locId: 'metro' },
  maidan: { name: 'Майдан Незалежності', district: 'Стела · ТЦ Глобус', color: '#eab308', locId: 'maidan' },
  khreshchatyk: { name: 'Хрещатик', district: 'Головпоштамт · Оранжерея', color: '#f59e0b', locId: 'metro_khreshchatyk' },
  arsenalna: { name: 'Арсенальна', district: 'Лавра · Батьківщина-Мати', color: '#dc2626', locId: 'metro_arsenalna' },
  olimpiyska: { name: 'Олімпійська', district: 'НСК Олімпійський', color: '#0ea5e9', locId: 'metro_olimpiyska' },
  vdng: { name: 'Виставковий центр (ВДНГ)', district: 'Зимова країна · Павільйон', color: '#8b5cf6', locId: 'metro_vdng' },
  vokzalna: { name: 'Вокзальна', district: 'Київ-Пасажирський · Інтерсіті+', color: '#ec4899', locId: 'metro_vokzalna' },
  zhuliany: { name: 'Аеропорт Жуляни (IEV)', district: 'Термінал IEV · Посадкові гейти', color: '#0ea5e9', locId: 'metro_zhuliany' },
  boryspil: { name: 'Аеропорт Бориспіль (KBP)', district: 'Термінал KBP · Ангар', color: '#38bdf8', locId: 'metro_boryspil' },
  obolon: { name: 'Оболонь', district: 'Набережна · Парк «Наталка»', color: '#0ea5e9', locId: 'metro_obolon' },
  tarasa_shevchenka: { name: 'Тараса Шевченка', district: 'Караоке & Більярд на Подолі', color: '#ec4899', locId: 'metro_tarasa_shevchenka' },
  teatralna: { name: 'Театральна', district: 'ЦУМ на Хрещатику · Тераса', color: '#ef4444', locId: 'metro_teatralna' },
  lypky: { name: 'Липки', district: 'Будинок з химерами · Маріїнський', color: '#22c55e', locId: 'metro_lypky' },
  bessarabska: { name: 'Бессарабська', district: 'Розширений Бессарабський ринок', color: '#dc2626', locId: 'metro_bessarabska' },
  vydubychi: { name: 'Видубичі', district: 'Ботсад Гришко · Оранжереї', color: '#10b981', locId: 'metro_vydubychi' },
  ipodrom: { name: 'Іподром', district: 'Парк «Феофанія» · Собор', color: '#3b82f6', locId: 'metro_ipodrom' },
  osokorky: { name: 'Осокорки', district: 'Лівий берег · Міст Патона', color: '#16a34a', locId: 'metro_osokorky' },
  vyshgorod: { name: 'Вишгород (ГЕС)', district: 'Київське море · Маяк · Яхти', color: '#0284c7', locId: 'metro_vyshgorod' },
  troieshchyna: { name: 'Троєщина', district: '50 панельних будинків · ТРЦ РайON', color: '#dc2626', locId: 'metro_troieshchyna' },
  art_zavod: { name: 'Арт-завод Платформа', district: 'Фудтраки · Графіті · Сцена', color: '#a855f7', locId: 'metro_art_zavod' },
  demiivska: { name: 'Деміївська', district: 'ТРЦ «Ocean Plaza» · Акваріум', color: '#0284c7', locId: 'metro_demiivska' },
  vasylkivska: { name: 'Васильківська', district: 'ЖК «Веселка» · 5 башен · Квартира Насти', color: '#7c3aed', locId: 'metro_vasylkivska' },
};

export function MetroMapModal({
  open,
  onClose,
  currentStation,
  isRidingMetro,
  onRideMetroTrain,
  onTeleportStation,
}: MetroMapModalProps) {
  if (!open) return null;

  const loopCount = UNIFIED_METRO_LOOP_ORDER.length;
  const curIdx = currentStation ? UNIFIED_METRO_LOOP_ORDER.indexOf(currentStation) : -1;

  const getHops = (toId: MetroStationId) => {
    if (curIdx < 0) return null;
    const toIdx = UNIFIED_METRO_LOOP_ORDER.indexOf(toId);
    const forward = (toIdx - curIdx + loopCount) % loopCount;
    return Math.min(forward, loopCount - forward);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#060b14]/80 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-sky-400/30 bg-[#0b1322] text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-[#0e1a2e]">
          <div className="flex items-center gap-2.5">
            <TrainFront className="w-5 h-5 text-sky-300" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white leading-tight">
                Схема Київського Метро · 27 станцій кільця
              </h2>
              <p className="text-xs text-slate-300">
                {currentStation
                  ? `Вы на платформе «${STATION_META[currentStation].name}» — выберите любую станцию для посадки в поезд`
                  : 'Единая кольцевая эстакада — подойдите к поезду на станции или телепортируйтесь'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть схему метро"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Interactive Loop SVG */}
          <div className="lg:col-span-6 flex items-center justify-center bg-[#08101c] rounded-2xl border border-white/10 p-3">
            <svg viewBox="-22 -12 404 384" className="w-full max-w-[350px] h-auto">
              <circle
                cx="180"
                cy="180"
                r="132"
                fill="none"
                stroke="#38bdf8"
                strokeOpacity="0.4"
                strokeWidth="7"
              />
              <circle
                cx="180"
                cy="180"
                r="132"
                fill="none"
                stroke="#fbbf24"
                strokeOpacity="0.35"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              <text
                x="180"
                y="174"
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="14"
                fontWeight="700"
              >
                КИЇВСЬКЕ МЕТРО
              </text>
              <text
                x="180"
                y="194"
                textAnchor="middle"
                fill="#7dd3fc"
                fontSize="10.5"
              >
                27 сполучених станцій
              </text>

              {UNIFIED_METRO_LOOP_ORDER.map((stId, i) => {
                const angle = (i / loopCount) * Math.PI * 2 - Math.PI / 2;
                const cx = 180 + Math.cos(angle) * 132;
                const cy = 180 + Math.sin(angle) * 132;
                const lx = 180 + Math.cos(angle) * 160;
                const ly = 180 + Math.sin(angle) * 160;
                const meta = STATION_META[stId];
                const isHere = currentStation === stId;
                return (
                  <g
                    key={stId}
                    className="cursor-pointer"
                    onClick={() => {
                      if (currentStation && !isHere && !isRidingMetro) {
                        onRideMetroTrain(stId);
                        onClose();
                      } else if (!currentStation) {
                        onTeleportStation(meta.locId);
                        onClose();
                      }
                    }}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHere ? 11 : 8}
                      fill={isHere ? '#facc15' : meta.color}
                      stroke="#0b1322"
                      strokeWidth="2.5"
                    />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={isHere ? '#fde047' : '#cbd5e1'}
                      fontSize="8.8"
                      fontWeight={isHere ? '700' : '600'}
                    >
                      {meta.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Station List */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {UNIFIED_METRO_LOOP_ORDER.map((stId) => {
              const meta = STATION_META[stId];
              const isHere = currentStation === stId;
              const hops = getHops(stId);
              const durationSec = hops !== null ? Math.min(18, Math.round(6 + hops * 2.5)) : null;

              return (
                <div
                  key={stId}
                  className={`p-2.5 rounded-xl border flex flex-col justify-between gap-2 ${
                    isHere
                      ? 'bg-amber-400/15 border-amber-400 text-white'
                      : 'bg-white/5 border-white/10 text-slate-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: meta.color }}
                        />
                        <span className="text-xs font-bold truncate">{meta.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">{meta.district}</div>
                    </div>
                    {isHere ? (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 shrink-0">
                        Вы здесь
                      </span>
                    ) : hops !== null ? (
                      <span className="text-[10px] text-sky-300 font-semibold tabular-nums shrink-0">
                        {hops} ст. · {durationSec}с
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {currentStation && !isHere && (
                      <button
                        type="button"
                        disabled={isRidingMetro}
                        onClick={() => {
                          onRideMetroTrain(stId);
                          onClose();
                        }}
                        className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-[11px] font-bold cursor-pointer"
                      >
                        <TrainFront className="w-3 h-3" />
                        <span>Поехать</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onTeleportStation(meta.locId);
                        onClose();
                      }}
                      className="flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-medium text-slate-200 cursor-pointer"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>На станцию</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
