import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KeyRound, ShieldAlert, X } from 'lucide-react';

interface LockpickModalProps {
  onSuccess: () => void;
  onFailAlarm: () => void;
  onCancel: () => void;
  onPinClick?: () => void;
  onPinFail?: () => void;
  onUnlockSound?: () => void;
}

const TOTAL_PINS = 4;
const MAX_PICKS = 3;

function makeSweetSpot(pinIndex: number) {
  const width = Math.max(11, 19 - pinIndex * 2);
  const minCenter = 16 + width / 2;
  const maxCenter = 84 - width / 2;
  const center = minCenter + Math.random() * (maxCenter - minCenter);
  return { center, width };
}

export function LockpickModal({
  onSuccess,
  onFailAlarm,
  onCancel,
  onPinClick,
  onPinFail,
  onUnlockSound,
}: LockpickModalProps) {
  const [pinIdx, setPinIdx] = useState(0);
  const [picksLeft, setPicksLeft] = useState(MAX_PICKS);
  const [zone, setZone] = useState(() => makeSweetSpot(0));
  const [feedback, setFeedback] = useState<'idle' | 'hit' | 'miss' | 'unlocked'>('idle');
  const [statusMsg, setStatusMsg] = useState('Жми ПРОБЕЛ, E или кнопку, когда игла в золотой зоне');

  const markerRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(8);
  const dirRef = useRef(1);
  const pinIdxRef = useRef(0);
  const picksLeftRef = useRef(MAX_PICKS);
  const zoneRef = useRef(zone);
  const lockedDoneRef = useRef(false);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    pinIdxRef.current = pinIdx;
  }, [pinIdx]);

  useEffect(() => {
    picksLeftRef.current = picksLeft;
  }, [picksLeft]);

  useEffect(() => {
    zoneRef.current = zone;
  }, [zone]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!lockedDoneRef.current) {
        const speed = 72 + pinIdxRef.current * 24;
        let next = posRef.current + dirRef.current * speed * dt;
        if (next >= 96) {
          next = 96;
          dirRef.current = -1;
        } else if (next <= 4) {
          next = 4;
          dirRef.current = 1;
        }
        posRef.current = next;
        if (markerRef.current) {
          markerRef.current.style.left = `${next}%`;
        }
      }
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const attemptPick = useCallback(() => {
    if (lockedDoneRef.current) return;
    const p = posRef.current;
    const z = zoneRef.current;
    const hit = Math.abs(p - z.center) <= z.width / 2 + 1.5;

    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);

    if (hit) {
      const nextPin = pinIdxRef.current + 1;
      if (nextPin >= TOTAL_PINS) {
        lockedDoneRef.current = true;
        setPinIdx(TOTAL_PINS);
        setFeedback('unlocked');
        setStatusMsg('Замок взломан! Садимся в машину…');
        onUnlockSound?.();
        flashTimerRef.current = window.setTimeout(() => {
          onSuccess();
        }, 420);
      } else {
        onPinClick?.();
        const nextZone = makeSweetSpot(nextPin);
        setPinIdx(nextPin);
        setZone(nextZone);
        setFeedback('hit');
        setStatusMsg(`Пин ${nextPin}/${TOTAL_PINS} поддет! Дальше быстрее`);
        flashTimerRef.current = window.setTimeout(() => setFeedback('idle'), 260);
      }
    } else {
      onPinFail?.();
      const left = picksLeftRef.current - 1;
      setFeedback('miss');
      if (left <= 0) {
        setStatusMsg('Отмычка сломалась! Сработала сигнализация — попробуй снова');
        onFailAlarm();
        setPicksLeft(MAX_PICKS);
        setPinIdx(0);
        const firstZone = makeSweetSpot(0);
        setZone(firstZone);
      } else {
        setPicksLeft(left);
        setStatusMsg(`Промах! Осталось отмычек: ${left}`);
      }
      flashTimerRef.current = window.setTimeout(() => setFeedback('idle'), 320);
    }
  }, [onFailAlarm, onPinClick, onPinFail, onSuccess, onUnlockSound]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const code = e.code;
      const key = e.key.toLowerCase();
      if (code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
      } else if (code === 'Space' || code === 'Enter' || code === 'KeyE' || key === 'e' || key === 'у') {
        e.preventDefault();
        e.stopPropagation();
        attemptPick();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [attemptPick, onCancel]);

  const borderTone =
    feedback === 'unlocked'
      ? 'border-emerald-400 shadow-emerald-950/60'
      : feedback === 'hit'
        ? 'border-amber-300 shadow-amber-950/50'
        : feedback === 'miss'
          ? 'border-red-500 shadow-red-950/60'
          : 'border-amber-400/40 shadow-black/70';

  return (
    <div className="fixed inset-0 z-[11] flex items-center justify-center bg-black/68 p-4">
      <div className={`w-full max-w-[430px] rounded-2xl border-2 bg-[#141920] p-5 text-white shadow-2xl transition-colors ${borderTone}`}>
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/40 bg-amber-500/15">
              <KeyRound className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <h2 className="m-0 text-lg font-black tracking-wide text-amber-100">ВЗЛОМ ЗАМКА</h2>
              <div className="text-[11px] font-semibold text-white/65">Спорткар · Заказ Анонима</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/80 hover:bg-white/15"
            title="Закрыть (Esc)"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tumbler Pins Cylinder */}
        <div className="mt-4 rounded-xl border border-white/12 bg-[#0b0e13] px-4 py-4">
          <div className="mb-2 flex items-center justify-between text-[11px] font-bold">
            <span className="text-white/75">
              Пины: <b className="text-emerald-300">{Math.min(pinIdx, TOTAL_PINS)}/{TOTAL_PINS}</b>
            </span>
            <span className="flex items-center gap-1 text-white/75">
              <ShieldAlert className={`h-3.5 w-3.5 ${picksLeft === 1 ? 'text-red-400' : 'text-amber-300'}`} />
              Отмычки: <b className={picksLeft === 1 ? 'text-red-300' : 'text-amber-200'}>{picksLeft}/{MAX_PICKS}</b>
            </span>
          </div>

          <div className="flex h-[94px] items-end justify-around gap-3 rounded-lg border border-white/10 bg-[#1a2029] px-4 pb-3 pt-2">
            {Array.from({ length: TOTAL_PINS }).map((_, idx) => {
              const unlocked = idx < pinIdx;
              const active = idx === pinIdx && feedback !== 'unlocked';
              return (
                <div key={idx} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="relative flex h-[62px] w-full max-w-[46px] flex-col items-center justify-end overflow-hidden rounded-md border border-white/15 bg-[#0d1117]">
                    {/* Spring coil lines */}
                    <div
                      className="w-[14px] border-x border-dashed border-white/25 transition-all duration-150"
                      style={{ height: unlocked ? '8px' : active ? '22px' : '28px' }}
                    />
                    {/* Brass pin */}
                    <div
                      className={`w-[24px] rounded-sm border transition-all duration-150 ${
                        unlocked
                          ? 'h-[20px] -translate-y-4 border-emerald-300 bg-emerald-500 shadow-[0_0_10px_rgba(52,211,153,0.6)]'
                          : active
                            ? 'h-[24px] border-amber-200 bg-amber-400'
                            : 'h-[24px] border-white/25 bg-[#6b7280]'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-black ${
                      unlocked ? 'text-emerald-300' : active ? 'text-amber-300' : 'text-white/40'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Timing Keyway Track */}
          <div className="relative mt-4 h-10 overflow-hidden rounded-xl border-2 border-white/20 bg-[#090c10]">
            {/* Gold Sweet Spot */}
            {feedback !== 'unlocked' && (
              <div
                className="absolute inset-y-0 border-x-2 border-amber-200 bg-amber-400/55"
                style={{
                  left: `${zone.center - zone.width / 2}%`,
                  width: `${zone.width}%`,
                }}
              />
            )}
            {/* Subtle shear line */}
            <div className="absolute inset-x-0 top-1/2 h-[1px] bg-white/15" />
            {/* Moving pick needle */}
            <div
              ref={markerRef}
              className={`absolute top-0 bottom-0 w-2 -translate-x-1/2 rounded-sm ${
                feedback === 'unlocked'
                  ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]'
                  : feedback === 'miss'
                    ? 'bg-red-400 shadow-[0_0_12px_rgba(248,113,113,0.9)]'
                    : 'bg-white shadow-[0_0_10px_rgba(255,255,255,0.85)]'
              }`}
              style={{ left: '8%' }}
            />
          </div>
        </div>

        {/* Status line */}
        <div
          className={`mt-3 text-center text-xs font-bold ${
            feedback === 'unlocked'
              ? 'text-emerald-300'
              : feedback === 'hit'
                ? 'text-amber-200'
                : feedback === 'miss'
                  ? 'text-red-300'
                  : 'text-white/80'
          }`}
        >
          {statusMsg}
        </div>

        {/* Action buttons */}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            disabled={feedback === 'unlocked'}
            onClick={attemptPick}
            className="flex-1 cursor-pointer rounded-xl border border-amber-300/60 bg-amber-500 py-3 text-sm font-black text-[#18140d] shadow-lg transition hover:bg-amber-400 active:scale-[0.98] disabled:cursor-default disabled:opacity-60"
          >
            ПОДДЕТЬ ПИН (ПРОБЕЛ / E)
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-xs font-bold text-white hover:bg-white/20"
          >
            ОТМЕНА
          </button>
        </div>
      </div>
    </div>
  );
}
