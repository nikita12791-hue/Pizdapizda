import { useState } from 'react';
import {
  Car,
  Check,
  Monitor,
  RotateCcw,
  Sliders,
  Trash2,
  User,
  Volume2,
  X,
} from 'lucide-react';
import {
  DEFAULT_GAME_SETTINGS,
  type CarHandlingMode,
  type GameSettings,
  type GraphicsQuality,
  type SnowDensityMode,
} from '../types/scene';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onResetProgress: () => void;
  money: number;
  completedQuests: number;
  totalQuests: number;
  stampedCount: number;
  totalStamps: number;
}

type SettingsTab = 'graphics' | 'controls' | 'audio' | 'profile';

export function SettingsModal({
  open,
  onClose,
  settings,
  onUpdateSettings,
  soundEnabled,
  onToggleSound,
  onResetProgress,
  money,
  completedQuests,
  totalQuests,
  stampedCount,
  totalStamps,
}: SettingsModalProps) {
  const [tab, setTab] = useState<SettingsTab>('graphics');
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const setField = <K extends keyof GameSettings>(key: K, val: GameSettings[K]) => {
    onUpdateSettings({ ...settings, [key]: val });
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#060b14]/80 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0b1322] text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-[#0e182b]">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white leading-tight">
                Настройки игры · Зимний Киев
              </h2>
              <p className="text-xs text-slate-400">
                Графика, управление, звук и автосохранение прогресса
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть настройки"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-4 gap-1 p-2 bg-[#09101d] border-b border-white/10">
          {(
            [
              { id: 'graphics' as const, label: 'Графика', icon: Monitor },
              { id: 'controls' as const, label: 'Управление', icon: Car },
              { id: 'audio' as const, label: 'Звук', icon: Volume2 },
              { id: 'profile' as const, label: 'Профиль', icon: User },
            ]
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {tab === 'graphics' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Качество рендера и разрешение
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'low' as GraphicsQuality, title: 'Низкое (FPS+)', desc: 'Масштаб 0.75x' },
                      { id: 'medium' as GraphicsQuality, title: 'Среднее', desc: 'Масштаб 1.0x' },
                      { id: 'high' as GraphicsQuality, title: 'Высокое', desc: 'До 1.5x HiDPI' },
                    ]
                  ).map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setField('graphicsQuality', q.id)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        settings.graphicsQuality === q.id
                          ? 'bg-sky-500/20 border-sky-400 text-white'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="text-xs font-bold">{q.title}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{q.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div>
                  <div className="text-sm font-semibold text-white">Динамические тени</div>
                  <div className="text-xs text-slate-400">
                    Отбрасывание теней от зданий, ёлок и авто (отключите для ускорения на слабых ПК)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setField('shadowsEnabled', !settings.shadowsEnabled)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    settings.shadowsEnabled
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {settings.shadowsEnabled ? 'Включены' : 'Выключены'}
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Плотность зимнего снегопада
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'off' as SnowDensityMode, label: 'Выкл' },
                      { id: 'light' as SnowDensityMode, label: 'Лёгкий' },
                      { id: 'normal' as SnowDensityMode, label: 'Норма' },
                      { id: 'heavy' as SnowDensityMode, label: 'Густой' },
                    ]
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setField('snowDensity', m.id)}
                      className={`py-2 px-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        settings.snowDensity === m.id
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'controls' && (
            <>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-200">Чувствительность камеры (мышь / тач)</span>
                  <span className="text-amber-300 tabular-nums">{settings.cameraSensitivity.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.2}
                  step={0.1}
                  value={settings.cameraSensitivity}
                  onChange={(e) => setField('cameraSensitivity', Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-200">Скорость ходьбы и бега Никиты</span>
                  <span className="text-sky-300 tabular-nums">{settings.walkSpeedMult.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.1}
                  value={settings.walkSpeedMult}
                  onChange={(e) => setField('walkSpeedMult', Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-200">Множитель скорости автомобиля</span>
                  <span className="text-emerald-300 tabular-nums">{settings.carSpeedMult.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.6}
                  step={0.1}
                  value={settings.carSpeedMult}
                  onChange={(e) => setField('carSpeedMult', Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Режим физики управления авто
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        id: 'arcade' as CarHandlingMode,
                        title: 'Аркадный (Стабильный)',
                        desc: 'Чёткое сцепление на зимних улицах Подола и центра',
                      },
                      {
                        id: 'drift' as CarHandlingMode,
                        title: 'Дрифт-режим',
                        desc: 'Плавные заносы на поворотах и льду Днепра',
                      },
                    ]
                  ).map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setField('carHandlingMode', h.id)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        settings.carHandlingMode === h.id
                          ? 'bg-amber-400/20 border-amber-400 text-white'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="text-xs font-bold">{h.title}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{h.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'audio' && (
            <>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div>
                  <div className="text-sm font-semibold text-white">Общий звук в игре</div>
                  <div className="text-xs text-slate-400">
                    Включает радио в авто, музыку, объявления станций метро и звук вертолёта
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    soundEnabled
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-rose-500/80 text-white'
                  }`}
                >
                  {soundEnabled ? 'Звук включён' : 'Звук выключен'}
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-200">Громкость музыки и FM-радио</span>
                  <span className="text-amber-300 tabular-nums">
                    {Math.round(settings.musicVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.musicVolume}
                  onChange={(e) => setField('musicVolume', Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-200">Громкость эффектов, авто и вертолёта</span>
                  <span className="text-sky-300 tabular-nums">
                    {Math.round(settings.sfxVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.sfxVolume}
                  onChange={(e) => setField('sfxVolume', Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
            </>
          )}

          {tab === 'profile' && (
            <>
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Элементы интерфейса (HUD)
                </label>
                {(
                  [
                    { key: 'showMinimap' as const, label: 'Показывать миникарту-радар справа' },
                    { key: 'showQuestBanner' as const, label: 'Показывать панель заданий и целей' },
                    { key: 'showFps' as const, label: 'Показывать счётчик кадров (FPS)' },
                  ]
                ).map((item) => {
                  const checked = settings[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setField(item.key, !checked)}
                      className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-left cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm text-slate-100 font-medium">{item.label}</span>
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                          checked ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-500'
                        }`}
                      >
                        {checked && <Check className="w-4 h-4" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-[#0e1a2e] border border-sky-400/25 grid grid-cols-3 gap-3 text-center tabular-nums">
                <div>
                  <div className="text-[11px] text-slate-400">Баланс</div>
                  <div className="text-base font-bold text-emerald-300">{money} ₴</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Задания</div>
                  <div className="text-base font-bold text-amber-300">
                    {completedQuests}/{totalQuests}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Штампы</div>
                  <div className="text-base font-bold text-sky-300">
                    {stampedCount}/{totalStamps}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-400/30 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-rose-200">Автосохранение прогресса</div>
                  <div className="text-xs text-slate-300">
                    Деньги, квесты, тюнинг, квартира и одежда сохраняются автоматически
                  </div>
                </div>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Сбросить прогресс</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold cursor-pointer"
                    >
                      Подтвердить сброс
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-slate-200 cursor-pointer"
                    >
                      Отмена
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-white/10 bg-[#09101d] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onUpdateSettings({ ...DEFAULT_GAME_SETTINGS })}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Настройки по умолчанию</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
}
