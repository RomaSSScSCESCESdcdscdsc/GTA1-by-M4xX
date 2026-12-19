import React, { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Crosshair,
  Download,
  Hand,
  Heart,
  Home,
  Image as ImageIcon,
  KeyRound,
  Landmark,
  Map as MapIcon,
  Navigation,
  Paintbrush,
  Shirt,
  Signal,
  Sparkles,
  Sword,
  UserRound,
  Vault,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { LockpickModal } from './components/LockpickModal';
import { CityCrimeController, initCityCrime } from './game/initCityCrime';
import {
  CAMERA_LABELS,
  HOUSE_PRICE,
  HudSnapshot,
  JOB_LABELS,
  JobId,
  OUTFITS,
  PAINT_COLORS,
  PAINT_PRICE,
  WEAPON_ORDER,
  WEAPONS,
  WHEEL_ITEMS,
  WeaponId,
} from './game/types';

type PhoneApp = 'home' | 'contact' | 'bank' | 'wardrobe' | 'wallpaper' | 'nav' | 'camera';
type WallpaperId = 'sunset' | 'neon' | 'ocean' | 'graphite';

const WALLPAPERS: Array<{ id: WallpaperId; name: string; css: string; accent: string }> = [
  {
    id: 'sunset',
    name: 'Закат',
    css: 'linear-gradient(165deg, #2b1055 0%, #7c2d6b 38%, #d95d39 74%, #f7b267 100%)',
    accent: '#ffd08a',
  },
  {
    id: 'neon',
    name: 'Неон',
    css: 'linear-gradient(165deg, #0b1026 0%, #1b1f4a 45%, #6a1b9a 80%, #00bcd4 100%)',
    accent: '#7df9ff',
  },
  {
    id: 'ocean',
    name: 'Океан',
    css: 'linear-gradient(165deg, #06283d 0%, #1363df 52%, #47b5ff 85%, #dff6ff 100%)',
    accent: '#a8e6ff',
  },
  {
    id: 'graphite',
    name: 'Графит',
    css: 'linear-gradient(165deg, #11161d 0%, #232b35 55%, #0f1419 100%)',
    accent: '#d1d5db',
  },
];

const INITIAL_HUD: HudSnapshot = {
  started: false,
  isPC: true,
  pointerLocked: false,
  cameraMode: 'mid',
  cash: 800,
  hp: 100,
  maxHp: 100,
  wanted: 0,
  wantedHeat: 0,
  wantedHeatProgress: 0,
  wantedDecayProgress: 0,
  wantedDecaySec: 0,
  wantedDecayActive: false,
  inCar: false,
  carClassLabel: '',
  carSpeedKmh: 0,
  carFlatTires: 0,
  nearLootCar: false,
  nearPaintShop: false,
  paintShopOpen: false,
  nearestShopDist: 21,
  nearestJobDist: 21,
  nearestPaintDist: 47,
  activeJobShift: null,
  insideJobId: null,
  nearShiftLocker: null,
  carryingItem: 'none',
  jobTasksDone: 0,
  jobPuddlesLeft: 0,
  nearPuddle: false,
  puddleProgress: 0,
  jobActionPrompt: '',
  curWeapon: null,
  weaponName: '',
  weaponIsMelee: false,
  curAmmo: 0,
  own: { knife: true, glock: true, shotgun: false, m4: false },
  ammo: { knife: 0, glock: 34, shotgun: 0, m4: 0 },
  status: 'Загрузка 3D города…',
  bustProgress: 0,
  bustMode: 'none',
  arrestFade: 0,
  arrestText: '',
  activeCopsOnFoot: 0,
  activeCopCars: 0,
  activeSwatTrucks: 0,
  wheelOpen: false,
  wheelSel: 0,
  shop: null,
  nearClothingStore: false,
  clothingStoreOpen: false,
  ownedOutfits: ['jacket'],
  activeOutfit: 'jacket',
  nearHouse: false,
  houseOwned: false,
  houseMenuOpen: false,
  stashCash: 0,
  stashOwn: { knife: false, glock: false, shotgun: false, m4: false },
  stashAmmo: { knife: 0, glock: 0, shotgun: 0, m4: 0 },
  phoneOpen: false,
  mapOpen: false,
  nearContact: false,
  contactMenuOpen: false,
  contactTracked: false,
  contactDist: 47,
  crimeMission: null,
  crimeCompleted: 0,
  nearBoostCar: false,
  lockpickOpen: false,
  gameTimeText: '11:12',
  waypoint: null,
  nearestHospitalDist: 75,
  nearestHouseDist: 47,
  nearestClothesDist: 63,
  hitMarker: 0,
  damageFlash: 0,
  muted: false,
};

const JOB_BADGE_STYLES: Record<JobId, string> = {
  cleaner: 'border-cyan-400/50 bg-[#0b2730]/92 text-cyan-100',
  loader: 'border-orange-400/50 bg-[#331d07]/92 text-orange-100',
  barista: 'border-emerald-400/50 bg-[#0b2d1f]/92 text-emerald-100',
};

function WeaponIcon({ id, className }: { id: WeaponId | null; className?: string }) {
  if (id === null) return <Hand className={className} />;
  if (id === 'knife') return <Sword className={className} />;
  return <Crosshair className={className} />;
}

function formatMoney(v: number) {
  return v.toLocaleString('ru-RU');
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const fullMapRef = useRef<HTMLCanvasElement | null>(null);
  const waypointElRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<CityCrimeController | null>(null);
  const stickRef = useRef<HTMLDivElement | null>(null);
  const stickPointerId = useRef<number | null>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [phoneApp, setPhoneApp] = useState<PhoneApp>('home');
  const [wallpaper, setWallpaper] = useState<WallpaperId>('sunset');
  const [lastPhoto, setLastPhoto] = useState<string | null>(null);
  const [camFlash, setCamFlash] = useState(false);
  const [houseTab, setHouseTab] = useState<'main' | 'stash'>('main');

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    try {
      const controller = initCityCrime(el, minimapRef.current, (snap) => {
        setHud(snap);
      });
      controller.setWaypointScreenEl(waypointElRef.current);
      ctrlRef.current = controller;
      return () => {
        controller.setWaypointScreenEl(null);
        controller.dispose();
        ctrlRef.current = null;
      };
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    if (hud.mapOpen) {
      ctrlRef.current?.setFullMapCanvas(fullMapRef.current);
    } else {
      ctrlRef.current?.setFullMapCanvas(null);
    }
  }, [hud.mapOpen]);

  useEffect(() => {
    if (!hud.phoneOpen) {
      const t = window.setTimeout(() => setPhoneApp('home'), 220);
      return () => window.clearTimeout(t);
    }
  }, [hud.phoneOpen]);

  useEffect(() => {
    if (!hud.houseMenuOpen) setHouseTab('main');
  }, [hud.houseMenuOpen]);

  const updateStick = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stickRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    let dx = e.clientX - r.left - r.width / 2;
    let dy = e.clientY - r.top - r.height / 2;
    const l = Math.hypot(dx, dy);
    const max = 43;
    if (l > max) {
      dx = (dx / l) * max;
      dy = (dy / l) * max;
    }
    setKnobPos({ x: dx, y: dy });
    ctrlRef.current?.setStick(dx / max, dy / max);
  };

  const resetStick = () => {
    stickPointerId.current = null;
    setKnobPos({ x: 0, y: 0 });
    ctrlRef.current?.setStick(0, 0);
  };

  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const blockingModal = !!(
    hud.shop ||
    hud.paintShopOpen ||
    hud.clothingStoreOpen ||
    hud.houseMenuOpen ||
    hud.contactMenuOpen ||
    hud.mapOpen ||
    hud.lockpickOpen
  );
  const activeWallpaper = WALLPAPERS.find((w) => w.id === wallpaper) || WALLPAPERS[0];
  const equippedOutfit = OUTFITS.find((o) => o.id === hud.activeOutfit) || OUTFITS[0];

  const getWeaponDisplayName = (w: WeaponId | null) => {
    if (w === null) return hud.activeJobShift === 'cleaner' ? 'Швабра' : 'Руки';
    return WEAPONS[w].name;
  };

  return (
    <div
      className={`relative h-screen w-screen overflow-hidden bg-[#101923] text-white ${
        hud.started && hud.isPC && hud.pointerLocked && !blockingModal && !hud.phoneOpen ? 'cursor-none' : 'cursor-default'
      }`}
    >
      <div ref={mountRef} className="fixed inset-0" />

      {/* Camera shutter white flash */}
      {camFlash && <div className="pointer-events-none fixed inset-0 z-[15] bg-white/85" />}

      {/* 60 FPS On-Screen 3D Waypoint Marker (direct DOM transform, zero React re-renders) */}
      <div
        ref={waypointElRef}
        style={{ display: 'none', left: 0, top: 0 }}
        className="pointer-events-none fixed z-[4] flex-col items-center rounded-lg border-2 border-sky-400 bg-[#071019]/85 px-2 py-0.5 text-[10.5px] font-black shadow-lg"
      >
        <span className="whitespace-nowrap text-sky-300">Метка · 0 м</span>
      </div>

      {/* Brief red vignette when hit by police */}
      {hud.damageFlash > 0 && (
        <div
          className="pointer-events-none fixed inset-0 z-[3]"
          style={{
            background: `radial-gradient(circle, rgba(255,30,30,0) 48%, rgba(220,25,25,${Math.min(0.55, hud.damageFlash * 1.9)}) 100%)`,
          }}
        />
      )}

      {/* Arrest / Death Blackout Respawn Overlay */}
      {hud.arrestFade > 0.01 && (
        <div
          className="pointer-events-none fixed inset-0 z-[12] flex items-center justify-center px-6 text-center"
          style={{ backgroundColor: `rgba(0,0,0,${Math.max(0, Math.min(1, hud.arrestFade))})` }}
        >
          {hud.arrestFade > 0.25 && hud.arrestText && (
            <div className="max-w-md text-xl font-black tracking-wider text-white sm:text-2xl">
              {hud.arrestText}
            </div>
          )}
        </div>
      )}

      {/* Top-Left Polished HUD Cluster */}
      <div className="pointer-events-none fixed left-3 top-3 z-[4] flex flex-col gap-2">
        {/* Money + HP + Wanted Card */}
        <div className="flex min-w-[210px] flex-col gap-1.5 rounded-xl border border-white/15 bg-[#0a131d]/82 px-3 py-2.5 shadow-lg">
          <div className="flex items-baseline justify-between gap-4">
            <div className="text-[22px] font-black leading-none tracking-tight text-[#6ef295]">
              $ {formatMoney(hud.cash)}
            </div>
            {hud.inCar && (
              <div className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">
                {hud.carClassLabel} · {hud.carSpeedKmh} км/ч
              </div>
            )}
          </div>

          {/* HP Bar */}
          <div className="flex items-center gap-2">
            <Heart
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: hpPct > 55 ? '#3fe888' : hpPct > 28 ? '#ffbe3d' : '#ff4b4b' }}
              fill="currentColor"
            />
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/12">
              <div
                className="h-full rounded-full transition-all duration-100"
                style={{
                  width: `${hpPct}%`,
                  backgroundColor: hpPct > 55 ? '#3fe888' : hpPct > 28 ? '#ffbe3d' : '#ff4b4b',
                }}
              />
            </div>
            <span className="w-7 text-right text-[11px] font-bold tabular-nums text-white/90">{hud.hp}</span>
          </div>

          {/* Stars + GTA SA Heat / Decay Meter */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-0.5 text-[17px] leading-none">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <span key={i} className={i < hud.wanted ? 'text-[#ffd84d]' : 'text-white/20'}>
                    ★
                  </span>
                ))}
              </div>
              {hud.wanted > 0 && (
                <span className="text-[10px] font-bold text-[#ffe28a]">
                  {hud.wantedDecayActive ? `Спад: ${hud.wantedDecaySec}с` : `${hud.activeCopCars} экип.`}
                </span>
              )}
              {hud.wanted === 0 && hud.wantedHeat > 0 && (
                <span className="text-[10px] font-semibold text-amber-200/85">Тревога</span>
              )}
            </div>

            {(hud.wanted > 0 || hud.wantedHeat > 0) && (
              <div className="flex items-center gap-1.5">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-150"
                    style={{
                      width: `${Math.round(
                        (hud.wantedDecayActive ? hud.wantedDecayProgress : hud.wantedHeatProgress) * 100
                      )}%`,
                      backgroundColor: hud.wantedDecayActive ? '#6ee7b7' : '#f59e0b',
                    }}
                  />
                </div>
                <span className="text-[9px] font-semibold text-white/65">
                  {hud.wantedDecayActive ? 'Уход' : hud.wanted >= 6 ? 'МАКС' : `${Math.round(hud.wantedHeatProgress * 100)}%`}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Active Weapon Card */}
        <div className="inline-flex w-fit items-center gap-2.5 rounded-xl border border-white/15 bg-[#0a131d]/82 px-3 py-1.5 shadow-lg">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-amber-300">
            <WeaponIcon id={hud.curWeapon} className="h-4 w-4" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-extrabold tracking-wide text-white">
              {getWeaponDisplayName(hud.curWeapon)}
            </span>
            <span
              className="text-[10px] font-semibold"
              style={{
                color:
                  hud.curWeapon && !hud.weaponIsMelee && hud.curAmmo <= 0
                    ? '#ff6b6b'
                    : hud.curWeapon
                      ? '#fde68a'
                      : 'rgba(255,255,255,0.6)',
              }}
            >
              {hud.curWeapon === null
                ? hud.activeJobShift === 'cleaner'
                  ? 'Уборка полов'
                  : 'Без оружия'
                : hud.weaponIsMelee
                  ? 'Ближний бой'
                  : `${hud.curAmmo} патр.`}
            </span>
          </div>
        </div>

        {/* Compact Active Contract Badge */}
        {hud.crimeMission && hud.crimeMission.active && (
          <div className="inline-flex w-fit flex-col rounded-xl border border-amber-400/50 bg-[#261806]/88 px-3 py-1.5 text-[11px] text-amber-100 shadow-lg">
            <div className="font-bold">
              {hud.crimeMission.title} · <span className="text-[#6ef295]">+${hud.crimeMission.reward}</span> · {hud.crimeMission.dist}м
            </div>
            <div className="text-[10px] text-amber-200/80">{hud.crimeMission.hint}</div>
          </div>
        )}

        {/* Active Job Shift Badge */}
        {hud.activeJobShift && (
          <div className={`inline-flex w-fit items-center gap-2 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${JOB_BADGE_STYLES[hud.activeJobShift]}`}>
            <span>{JOB_LABELS[hud.activeJobShift]}</span>
            <span className="opacity-50">|</span>
            <span>Заданий: {hud.jobTasksDone}</span>
            {hud.carryingItem !== 'none' && (
              <>
                <span className="opacity-50">|</span>
                <span className="text-amber-200">{hud.carryingItem === 'box' ? 'Коробка' : 'Кофе'}</span>
              </>
            )}
          </div>
        )}

        {hud.inCar && hud.carFlatTires > 0 && (
          <div className="inline-flex w-fit items-center rounded-lg border border-orange-400/55 bg-[#331a05]/90 px-2.5 py-1 text-[11px] font-bold text-orange-200">
            Пробито шин: {hud.carFlatTires} · едь в Покраску ({hud.nearestPaintDist}м)
          </div>
        )}

        {hud.insideJobId === 'cleaner' && (
          <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-cyan-400/45 bg-[#0b2730]/90 px-2.5 py-1 text-[11px] font-semibold text-cyan-100">
            <span>Луж осталось: {hud.jobPuddlesLeft}</span>
          </div>
        )}
      </div>

      {/* Top-Right Minimap & Action Controls */}
      <div className="fixed right-3 top-3 z-[4] flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => ctrlRef.current?.toggleMap()}
            title="Открыть карту (M)"
            className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-[#0a131d]/85 px-2.5 text-[11px] font-bold text-white hover:bg-[#16283c]"
          >
            <MapIcon className="h-3.5 w-3.5 text-sky-300" />
            <span>Карта{hud.isPC ? ' (M)' : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => ctrlRef.current?.cycleCamera()}
            title="Переключить камеру (V)"
            className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-[#0a131d]/85 px-2.5 text-[11px] font-bold text-white hover:bg-[#16283c]"
          >
            <Camera className="h-3.5 w-3.5 text-cyan-300" />
            <span>{CAMERA_LABELS[hud.cameraMode]}</span>
          </button>

          <button
            type="button"
            onClick={() => ctrlRef.current?.toggleMute()}
            title={hud.muted ? 'Включить звук (U)' : 'Выключить звук (U)'}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-[#0a131d]/85 text-white hover:bg-[#16283c]"
          >
            {hud.muted ? <VolumeX className="h-4 w-4 text-red-300" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>

        {/* Clickable Minimap */}
        <button
          type="button"
          onClick={() => ctrlRef.current?.toggleMap()}
          title="Нажмите, чтобы открыть всю карту города (M)"
          className="cursor-pointer overflow-hidden rounded-xl border-2 border-white/30 bg-[#07121d]/90 shadow-lg transition hover:border-sky-300"
        >
          <canvas ref={minimapRef} width={120} height={120} className="block h-[120px] w-[120px]" />
        </button>

        {hud.isPC && !hud.phoneOpen && (
          <div className="pointer-events-none rounded-lg border border-white/15 bg-[#07121d]/75 px-2.5 py-1.5 text-right text-[10px] leading-snug text-white/80">
            WASD · Shift бег · Пробел прыжок
            <br />
            C курсор · V камера · M карта
            <br />
            P телефон · Tab оружие · E · G
          </div>
        )}
      </div>

      {/* Crosshair + Hit Marker */}
      {hud.curWeapon && !hud.inCar && !blockingModal && !hud.phoneOpen && (
        <div
          className="pointer-events-none fixed left-1/2 z-[4] h-[24px] w-[24px] -translate-x-1/2 -translate-y-1/2"
          style={{ top: hud.cameraMode === 'fp' ? '50%' : '48%' }}
        >
          <div className="absolute left-[11px] top-0 h-[24px] w-[2px] bg-[#eaffff]" style={{ boxShadow: '0 0 5px #00dfff' }} />
          <div className="absolute left-0 top-[11px] h-[2px] w-[24px] bg-[#eaffff]" style={{ boxShadow: '0 0 5px #00dfff' }} />
          {hud.hitMarker > 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-5 w-0.5 rotate-45 bg-[#ff4b4b]" />
              <div className="h-5 w-0.5 -translate-x-0.5 -rotate-45 bg-[#ff4b4b]" />
            </div>
          )}
        </div>
      )}

      {/* Context Prompts */}
      {hud.nearContact && !blockingModal && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-[5] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-amber-300/60 bg-[#261a06]/92 px-4 py-2 text-xs font-bold text-amber-100 shadow-lg">
          <UserRound className="h-4 w-4 text-amber-300" />
          <span>{hud.isPC ? 'Нажми E — поговорить с Анонимом' : 'Жми ДЕЙСТВИЕ — Аноним'}</span>
        </div>
      )}

      {hud.nearClothingStore && !blockingModal && !hud.nearContact && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-[5] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[#f2e8cf]/60 bg-[#1c1f26]/92 px-4 py-2 text-xs font-bold text-[#f2e8cf] shadow-lg">
          <Shirt className="h-4 w-4" />
          <span>{hud.isPC ? 'Нажми E — бутик одежды' : 'Жми ДЕЙСТВИЕ — бутик одежды'}</span>
        </div>
      )}

      {hud.nearHouse && !blockingModal && !hud.nearContact && !hud.nearClothingStore && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-[5] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-emerald-300/60 bg-[#0d281d]/92 px-4 py-2 text-xs font-bold text-emerald-100 shadow-lg">
          <Home className="h-4 w-4 text-emerald-300" />
          <span>
            {hud.houseOwned
              ? hud.isPC
                ? 'Нажми E — мой дом (отдых / гардероб)'
                : 'Жми ДЕЙСТВИЕ — мой дом'
              : hud.isPC
                ? `Нажми E — купить дом ($${formatMoney(HOUSE_PRICE)})`
                : `Жми ДЕЙСТВИЕ — дом ($${formatMoney(HOUSE_PRICE)})`}
          </span>
        </div>
      )}

      {hud.nearBoostCar && !hud.inCar && !blockingModal && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-[5] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-amber-300/75 bg-[#291d07]/95 px-4 py-2 text-xs font-black text-amber-100 shadow-lg">
          <KeyRound className="h-4 w-4 text-amber-300" />
          <span>{hud.isPC ? 'Нажми E — взломать замок спорткара' : 'Жми ДЕЙСТВИЕ — взломать замок'}</span>
        </div>
      )}

      {hud.nearLootCar && !hud.nearBoostCar && !hud.inCar && !blockingModal && !hud.nearPuddle && !hud.jobActionPrompt && !hud.nearContact && !hud.nearClothingStore && !hud.nearHouse && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-[5] -translate-x-1/2 rounded-xl border border-amber-300/60 bg-[#2b1c07]/92 px-4 py-2 text-center text-xs font-bold text-amber-100 shadow-lg">
          {hud.isPC ? 'Нажми G — ограбить машину (+$ и патроны)' : 'Нажми ВЗЛОМ — ограбить машину'}
        </div>
      )}

      {hud.nearPaintShop && !hud.paintShopOpen && !hud.mapOpen && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-[5] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-purple-300/60 bg-[#28123b]/92 px-4 py-2 text-xs font-bold text-purple-100 shadow-lg">
          <Paintbrush className="h-4 w-4 text-purple-300" />
          <span>{hud.isPC ? `Нажми E — ПОКРАСКА и ремонт шин ($${PAINT_PRICE})` : `Жми ДЕЙСТВИЕ — ПОКРАСКА ($${PAINT_PRICE})`}</span>
        </div>
      )}

      {hud.jobActionPrompt && !hud.inCar && !blockingModal && !hud.nearPuddle && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-[5] -translate-x-1/2 rounded-xl border border-cyan-300/60 bg-[#08222d]/92 px-4 py-2 text-center text-xs font-bold text-cyan-100 shadow-lg">
          {hud.jobActionPrompt}
        </div>
      )}

      {hud.nearPuddle && !hud.inCar && !blockingModal && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-[5] flex -translate-x-1/2 flex-col items-center gap-1 rounded-xl border border-[#22e1f5]/60 bg-[#07212b]/92 px-4 py-2 text-center shadow-lg">
          <div className="text-xs font-bold text-[#a8f9ff]">
            Мытьё пола [{hud.puddleProgress}/3] · +$50
          </div>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-2.5 w-8 rounded-full border border-white/30"
                style={{ backgroundColor: idx < hud.puddleProgress ? '#3ef095' : '#2a3d47' }}
              />
            ))}
          </div>
          <div className="text-[10px] text-white/80">{hud.isPC ? 'Нажми E или ЛКМ' : 'Жми ДЕЙСТВИЕ или ОГОНЬ'}</div>
        </div>
      )}

      {/* Arrest / Pull-out-of-car Bar */}
      {hud.bustProgress > 0.02 && hud.bustMode !== 'none' && (
        <div className="pointer-events-none fixed left-1/2 top-16 z-[6] flex -translate-x-1/2 flex-col items-center gap-1 rounded-xl border border-red-400/70 bg-[#2b0909]/92 px-5 py-2.5 shadow-xl">
          <div className="text-xs font-black tracking-wider text-red-200">
            {hud.bustMode === 'car' ? 'ВЫТАСКИВАЮТ ИЗ МАШИНЫ! ЖМИ ГАЗ!' : 'АРЕСТ! ОТСТРЕЛИВАЙСЯ ИЛИ БЕГИ!'}
          </div>
          <div className="h-3 w-56 overflow-hidden rounded-full border border-red-300/40 bg-black/70">
            <div
              className="h-full bg-[#ff4141] transition-all duration-75"
              style={{ width: `${Math.round(hud.bustProgress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Status Toast */}
      <div className="pointer-events-none fixed bottom-3 left-1/2 z-[4] max-w-[78vw] -translate-x-1/2 truncate rounded-lg border border-white/10 bg-[#071019]/78 px-3.5 py-1.5 text-xs font-semibold text-white/95">
        {hud.status}
      </div>

      {/* Bottom-Right GTA V Phone Pull-Up Arrow Button */}
      {hud.started && !blockingModal && (
        <button
          type="button"
          onClick={() => ctrlRef.current?.togglePhone()}
          title={hud.phoneOpen ? 'Убрать телефон' : 'Достать телефон'}
          className={`fixed bottom-3 right-3 z-[8] flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-white/25 bg-[#0a131d]/90 px-3 text-xs font-bold text-white shadow-xl transition-all duration-300 hover:bg-[#17283b] ${
            hud.phoneOpen ? 'pointer-events-none translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <ChevronUp className="h-5 w-5 text-amber-300" />
          <span className="hidden sm:inline">Телефон</span>
        </button>
      )}

      {/* GTA V–Style Slide-Up Smartphone (Bottom-Right Corner) */}
      <div
        className={`fixed bottom-3 right-3 z-[9] w-[262px] transition-transform duration-300 ease-out ${
          hud.phoneOpen && hud.started && !blockingModal
            ? 'translate-y-0'
            : 'pointer-events-none translate-y-[120%]'
        }`}
      >
        <div className="flex h-[476px] flex-col overflow-hidden rounded-[34px] border-[5px] border-[#1f242c] bg-[#0d1117] shadow-2xl">
          {/* Bezel notch + collapse chevron */}
          <div className="flex items-center justify-between bg-[#0f1318] px-4 py-1.5 text-[10px] font-bold text-white/85">
            <span className="tabular-nums">{hud.gameTimeText}</span>
            <button
              type="button"
              onClick={() => ctrlRef.current?.togglePhone()}
              className="flex h-4 w-12 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              title="Свернуть телефон"
            >
              <ChevronDown className="h-3.5 w-3.5 text-white/90" />
            </button>
            <div className="flex items-center gap-1">
              <Signal className="h-3 w-3" />
              <BatteryCharging className="h-3.5 w-3.5 text-[#6ef295]" />
            </div>
          </div>

          {/* Screen Content with Wallpaper */}
          <div
            className="relative flex flex-1 flex-col overflow-hidden p-3"
            style={{ background: activeWallpaper.css }}
          >
            {/* Subtle geometric city skyline silhouette at bottom of wallpaper */}
            {phoneApp === 'home' && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-24 items-end gap-1 opacity-25">
                <div className="h-12 w-5 bg-black" />
                <div className="h-20 w-7 bg-black" />
                <div className="h-10 w-4 bg-black" />
                <div className="h-24 w-6 bg-black" />
                <div className="h-14 w-8 bg-black" />
                <div className="h-18 w-5 bg-black" />
                <div className="h-11 w-6 bg-black" />
                <div className="h-22 w-7 bg-black" />
                <div className="h-15 w-5 bg-black" />
              </div>
            )}

            {/* HOME SCREEN */}
            {phoneApp === 'home' && (
              <div className="relative z-[1] flex flex-1 flex-col">
                <div className="mt-2 text-center">
                  <div className="text-3xl font-black tabular-nums tracking-tight text-white drop-shadow">{hud.gameTimeText}</div>
                  <div className="text-[11px] font-semibold text-white/85 drop-shadow">
                    $ {formatMoney(hud.cash)} · {hud.houseOwned ? 'Мой дом' : 'Без дома'}
                  </div>
                </div>

                {/* App Icons Grid */}
                <div className="mt-5 grid grid-cols-3 gap-2.5 px-1">
                  <PhoneAppIcon
                    label="Связной"
                    bg="#d97706"
                    icon={<UserRound className="h-6 w-6 text-white" />}
                    onClick={() => setPhoneApp('contact')}
                  />
                  <PhoneAppIcon
                    label="Карта"
                    bg="#0284c7"
                    icon={<MapIcon className="h-6 w-6 text-white" />}
                    onClick={() => ctrlRef.current?.toggleMap()}
                  />
                  <PhoneAppIcon
                    label="Навигатор"
                    bg="#0f766e"
                    icon={<Navigation className="h-6 w-6 text-white" />}
                    onClick={() => setPhoneApp('nav')}
                  />
                  <PhoneAppIcon
                    label="Банк"
                    bg="#15803d"
                    icon={<Landmark className="h-6 w-6 text-white" />}
                    onClick={() => setPhoneApp('bank')}
                  />
                  <PhoneAppIcon
                    label="Гардероб"
                    bg="#334155"
                    icon={<Shirt className="h-6 w-6 text-white" />}
                    onClick={() => setPhoneApp('wardrobe')}
                  />
                  <PhoneAppIcon
                    label="Камера"
                    bg="#be123c"
                    icon={<Camera className="h-6 w-6 text-white" />}
                    onClick={() => setPhoneApp('camera')}
                  />
                  <PhoneAppIcon
                    label="Обои"
                    bg="#7e22ce"
                    icon={<ImageIcon className="h-6 w-6 text-white" />}
                    onClick={() => setPhoneApp('wallpaper')}
                  />
                </div>

                {/* Active mission mini banner on lock/home screen */}
                {hud.crimeMission && (
                  <button
                    type="button"
                    onClick={() => setPhoneApp('contact')}
                    className="mt-auto cursor-pointer rounded-xl border border-white/25 bg-black/55 px-2.5 py-2 text-left text-[10.5px] text-white hover:bg-black/70"
                  >
                    <div className="font-bold text-amber-300">Активный заказ · +${hud.crimeMission.reward}</div>
                    <div className="text-white/90">{hud.crimeMission.title} ({hud.crimeMission.dist}м)</div>
                  </button>
                )}
              </div>
            )}

            {/* APP: CONTACT ("СВЯЗНОЙ АНОНИМ") */}
            {phoneApp === 'contact' && (
              <div className="relative z-[1] flex flex-1 flex-col rounded-2xl bg-[#0e141c]/94 p-3 text-white">
                <div className="mb-2 flex items-center gap-1.5 border-b border-white/10 pb-2 text-xs font-black text-amber-300">
                  <button type="button" onClick={() => setPhoneApp('home')} className="cursor-pointer rounded p-0.5 hover:bg-white/10">
                    <ChevronLeft className="h-4 w-4 text-white" />
                  </button>
                  <span>Связной · Аноним</span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl bg-amber-500/15 p-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/30 text-amber-200">
                    <UserRound className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-amber-100">Аноним</div>
                    <div className="text-[10.5px] text-amber-200/80">В переулке · {hud.contactDist} м</div>
                  </div>
                </div>
                <p className="mt-2.5 text-[11px] leading-snug text-white/80">
                  «Подъезжай ко мне, на карте метка А. Есть заказы на $1 500–$4 500 — чем больше куш, тем выше розыск.»
                </p>
                <button
                  type="button"
                  onClick={() => ctrlRef.current?.trackContact()}
                  className="mt-2.5 w-full cursor-pointer rounded-xl bg-amber-500 py-2 text-[11px] font-black text-[#181106] hover:bg-amber-400"
                >
                  {hud.contactTracked ? 'Метка установлена' : 'Отметить на карте'}
                </button>
                <button
                  type="button"
                  onClick={() => ctrlRef.current?.toggleMap()}
                  className="mt-1.5 w-full cursor-pointer rounded-xl border border-sky-400/35 bg-sky-900/40 py-2 text-[11px] font-bold text-sky-100 hover:bg-sky-900/65"
                >
                  Открыть карту города
                </button>

                <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-2.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-white/65">Выполнено дел:</span>
                    <span className="font-bold text-[#6ef295]">{hud.crimeCompleted}</span>
                  </div>
                  {hud.crimeMission && (
                    <div className="mt-2 border-t border-white/10 pt-2">
                      <div className="font-bold text-amber-200">{hud.crimeMission.title}</div>
                      <button
                        type="button"
                        onClick={() => ctrlRef.current?.cancelCrimeMission()}
                        className="mt-1.5 w-full cursor-pointer rounded-lg bg-red-900/60 py-1 text-[10.5px] font-bold text-red-100 hover:bg-red-800"
                      >
                        Отменить заказ
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* APP: BANK */}
            {phoneApp === 'bank' && (
              <div className="relative z-[1] flex flex-1 flex-col rounded-2xl bg-[#0e141c]/94 p-3 text-white">
                <div className="mb-2 flex items-center gap-1.5 border-b border-white/10 pb-2 text-xs font-black text-[#6ef295]">
                  <button type="button" onClick={() => setPhoneApp('home')} className="cursor-pointer rounded p-0.5 hover:bg-white/10">
                    <ChevronLeft className="h-4 w-4 text-white" />
                  </button>
                  <span>Банк города</span>
                </div>
                <div className="rounded-xl bg-emerald-950/70 p-3 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-emerald-200/75">Баланс счёта</div>
                  <div className="mt-1 text-2xl font-black text-[#6ef295]">$ {formatMoney(hud.cash)}</div>
                </div>
                <div className="mt-3 flex flex-col gap-2 text-[11px]">
                  <div className="flex justify-between rounded-lg bg-white/5 px-2.5 py-2">
                    <span className="text-white/70">Жильё</span>
                    <span className="font-bold">{hud.houseOwned ? 'Куплено' : `$${formatMoney(HOUSE_PRICE)}`}</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-white/5 px-2.5 py-2">
                    <span className="text-white/70">Выполнено смен</span>
                    <span className="font-bold text-cyan-300">{hud.jobTasksDone}</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-white/5 px-2.5 py-2">
                    <span className="text-white/70">Контрактов</span>
                    <span className="font-bold text-amber-300">{hud.crimeCompleted}</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-white/5 px-2.5 py-2">
                    <span className="text-white/70">Ур. тревоги</span>
                    <span className="font-bold text-yellow-300">{hud.wanted}★ ({Math.round(hud.wantedHeatProgress * 100)}%)</span>
                  </div>
                </div>
              </div>
            )}

            {/* APP: WARDROBE */}
            {phoneApp === 'wardrobe' && (
              <div className="relative z-[1] flex flex-1 flex-col rounded-2xl bg-[#0e141c]/94 p-3 text-white">
                <div className="mb-2 flex items-center gap-1.5 border-b border-white/10 pb-2 text-xs font-black text-[#f2e8cf]">
                  <button type="button" onClick={() => setPhoneApp('home')} className="cursor-pointer rounded p-0.5 hover:bg-white/10">
                    <ChevronLeft className="h-4 w-4 text-white" />
                  </button>
                  <span>Гардероб</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-white/10 p-2.5">
                  <div className="flex gap-1">
                    <span className="h-6 w-5 rounded border border-white/40" style={{ backgroundColor: equippedOutfit.shirtCss }} />
                    <span className="h-6 w-5 rounded border border-white/40" style={{ backgroundColor: equippedOutfit.pantsCss }} />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold">{equippedOutfit.name}</div>
                    <div className="text-[10px] text-white/65">Куплено: {hud.ownedOutfits.length} из {OUTFITS.length}</div>
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-snug text-white/75">
                  Покупай и меняй одежду в бутике «ОДЕЖДА» ({hud.nearestClothesDist}м) или дома ({hud.nearestHouseDist}м).
                </p>
                {hud.houseOwned && (
                  <button
                    type="button"
                    onClick={() => ctrlRef.current?.openOutfitMenu()}
                    className="mt-auto w-full cursor-pointer rounded-xl bg-[#f2e8cf] py-2 text-[11px] font-black text-[#181b20] hover:bg-white"
                  >
                    Открыть гардероб
                  </button>
                )}
              </div>
            )}

            {/* APP: NAVIGATOR (GPS 3D Waypoints) */}
            {phoneApp === 'nav' && (
              <div className="relative z-[1] flex flex-1 flex-col overflow-hidden rounded-2xl bg-[#0e141c]/94 p-3 text-white">
                <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2 text-xs font-black text-teal-300">
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => setPhoneApp('home')} className="cursor-pointer rounded p-0.5 hover:bg-white/10">
                      <ChevronLeft className="h-4 w-4 text-white" />
                    </button>
                    <span>Навигатор GPS</span>
                  </div>
                  {hud.waypoint && (
                    <button
                      type="button"
                      onClick={() => ctrlRef.current?.clearWaypoint()}
                      className="cursor-pointer rounded bg-red-900/60 px-1.5 py-0.5 text-[9.5px] font-bold text-red-100 hover:bg-red-800"
                    >
                      Сброс
                    </button>
                  )}
                </div>
                <div className="grid flex-1 grid-cols-2 gap-1.5 overflow-y-auto pr-0.5 text-[10.5px] font-bold">
                  {(
                    [
                      ['viktor', 'Аноним', '#f59e0b'],
                      ['house', hud.houseOwned ? 'Мой дом' : 'Дом', '#22c55e'],
                      ['hospital', 'Больница', '#f87171'],
                      ['clothes', 'Одежда', '#f2e8cf'],
                      ['paint', 'Покраска', '#c084fc'],
                      ['shop', 'Магазин', '#facc15'],
                      ['cleaner', 'Уборка', '#22d3ee'],
                      ['loader', 'Склад', '#fb923c'],
                      ['barista', 'Кафе', '#34d399'],
                      ['prison', 'Тюрьма', '#94a3b8'],
                    ] as const
                  ).map(([id, label, col]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => ctrlRef.current?.setWaypointPreset(id)}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2 py-2 text-left text-white hover:bg-white/15"
                    >
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: col }} />
                      <span className="truncate">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* APP: CAMERA */}
            {phoneApp === 'camera' && (
              <div className="relative z-[1] flex flex-1 flex-col rounded-2xl bg-[#0e141c]/94 p-3 text-white">
                <div className="mb-2 flex items-center gap-1.5 border-b border-white/10 pb-2 text-xs font-black text-rose-300">
                  <button type="button" onClick={() => setPhoneApp('home')} className="cursor-pointer rounded p-0.5 hover:bg-white/10">
                    <ChevronLeft className="h-4 w-4 text-white" />
                  </button>
                  <span>Камера</span>
                </div>
                <div className="flex flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-black/60 p-2">
                  {lastPhoto ? (
                    <img src={lastPhoto} alt="Снимок из игры" className="h-full max-h-[195px] w-full rounded-lg object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-center text-[11px] text-white/60">
                      <Camera className="h-8 w-8 text-white/40" />
                      <span>Нажми «Сделать фото» для снимка города</span>
                    </div>
                  )}
                </div>
                <div className="mt-2.5 flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const url = ctrlRef.current?.capturePhoto();
                      if (url) {
                        setLastPhoto(url);
                        setCamFlash(true);
                        window.setTimeout(() => setCamFlash(false), 140);
                      }
                    }}
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2 text-[11.5px] font-black text-white hover:bg-rose-500"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Сделать фото</span>
                  </button>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => ctrlRef.current?.cycleCamera()}
                      className="cursor-pointer rounded-xl border border-white/20 bg-white/10 py-1.5 text-[10.5px] font-bold text-white hover:bg-white/20"
                    >
                      Вид: {CAMERA_LABELS[hud.cameraMode]}
                    </button>
                    {lastPhoto ? (
                      <a
                        href={lastPhoto}
                        download="city-crime-photo.jpg"
                        className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-emerald-400/35 bg-emerald-900/50 py-1.5 text-[10.5px] font-bold text-emerald-100 hover:bg-emerald-800/70"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Сохранить</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="rounded-xl border border-white/10 bg-white/5 py-1.5 text-[10.5px] font-bold text-white/35"
                      >
                        Сохранить
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* APP: WALLPAPER */}
            {phoneApp === 'wallpaper' && (
              <div className="relative z-[1] flex flex-1 flex-col rounded-2xl bg-[#0e141c]/94 p-3 text-white">
                <div className="mb-2 flex items-center gap-1.5 border-b border-white/10 pb-2 text-xs font-black text-purple-200">
                  <button type="button" onClick={() => setPhoneApp('home')} className="cursor-pointer rounded p-0.5 hover:bg-white/10">
                    <ChevronLeft className="h-4 w-4 text-white" />
                  </button>
                  <span>Обои экрана</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {WALLPAPERS.map((wp) => (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => setWallpaper(wp.id)}
                      className={`flex h-28 cursor-pointer flex-col items-center justify-end overflow-hidden rounded-xl border-2 p-1.5 text-[10.5px] font-bold text-white transition ${
                        wallpaper === wp.id ? 'border-[#6ef295]' : 'border-white/20 hover:border-white/50'
                      }`}
                      style={{ background: wp.css }}
                    >
                      <span className="inline-flex items-center gap-1 rounded bg-black/55 px-1.5 py-0.5">
                        {wallpaper === wp.id && <Sparkles className="h-3 w-3 text-[#6ef295]" />}
                        {wp.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Home Indicator Bar */}
          <div className="flex items-center justify-center bg-[#0f1318] py-2">
            <button
              type="button"
              onClick={() => (phoneApp === 'home' ? ctrlRef.current?.togglePhone() : setPhoneApp('home'))}
              className="h-1.5 w-20 cursor-pointer rounded-full bg-white/35 hover:bg-white/60"
              title="Домой / Закрыть"
            />
          </div>
        </div>
      </div>

      {/* Full Interactive City Map Modal (click anywhere to set 3D GPS waypoint!) */}
      {hud.mapOpen && (
        <div className="fixed inset-0 z-[10] flex items-center justify-center bg-black/78 p-4">
          <div className="flex max-h-[94vh] w-full max-w-[660px] flex-col rounded-2xl border border-white/25 bg-[#0f1822] p-4 shadow-2xl">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapIcon className="h-5 w-5 text-sky-300" />
                <div>
                  <h2 className="m-0 text-lg font-black leading-none tracking-wide text-white">КАРТА ГОРОДА</h2>
                  <div className="mt-0.5 text-[10.5px] text-white/65">
                    Нажми на любое место карты, чтобы поставить 3D-метку
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {hud.waypoint && (
                  <button
                    type="button"
                    onClick={() => ctrlRef.current?.clearWaypoint()}
                    className="flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-950/70 px-2.5 text-xs font-bold text-sky-200 hover:bg-sky-900"
                  >
                    Сбросить метку
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => ctrlRef.current?.closeMap()}
                  className="flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 text-xs font-bold text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                  <span>Закрыть (M)</span>
                </button>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[560px] overflow-hidden rounded-xl border border-white/20 bg-[#0c141d]">
              <canvas
                ref={fullMapRef}
                width={560}
                height={560}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  const nx = (e.clientX - r.left) / r.width;
                  const ny = (e.clientY - r.top) / r.height;
                  const span = 210;
                  const wx = nx * span * 2 - span;
                  const wz = ny * span * 2 - span;
                  ctrlRef.current?.setWaypointWorld(wx, wz, 'Метка');
                }}
                className="block h-auto w-full cursor-crosshair"
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold text-white/85">
              <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#38bdf8]" />Вы</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />Аноним (Связной)</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#f8fafc] ring-1 ring-red-500" />Больница</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#64748b]" />Тюрьма</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#f2e8cf]" />Одежда</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#22c55e]" />Дом</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#a855f7]" />Покраска</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#e6b835]" />Магазины</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#06b6d4]" />Работа</span>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Controls */}
      {!hud.isPC && hud.started && !blockingModal && !hud.phoneOpen && (
        <>
          <div
            ref={stickRef}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              stickPointerId.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateStick(e);
            }}
            onPointerMove={(e) => {
              if (e.pointerId === stickPointerId.current) updateStick(e);
            }}
            onPointerUp={resetStick}
            onPointerCancel={resetStick}
            className="fixed bottom-6 left-5 z-[5] h-[138px] w-[138px] rounded-full border-2 border-white/50 bg-white/15"
          >
            <div
              className="pointer-events-none absolute h-[54px] w-[54px] rounded-full bg-white/70"
              style={{ left: `${40 + knobPos.x}px`, top: `${40 + knobPos.y}px` }}
            />
          </div>

          <div className="fixed bottom-[64px] right-[15px] z-[5] grid grid-cols-2 gap-[9px]">
            {hud.nearLootCar ? (
              <MobileBtn label="ВЗЛОМ" onDown={() => ctrlRef.current?.lootCar()} />
            ) : (
              <MobileBtn label="КАМЕРА" onDown={() => ctrlRef.current?.cycleCamera()} />
            )}
            <MobileBtn label="ОРУЖИЕ" onDown={() => ctrlRef.current?.cycleWeapon()} />
            <MobileBtn
              label={
                hud.nearContact
                  ? 'СВЯЗНОЙ'
                  : hud.nearClothingStore
                    ? 'ОДЕЖДА'
                    : hud.nearHouse
                      ? 'ДОМ'
                      : hud.nearShiftLocker
                        ? 'СМЕНА'
                        : hud.nearPuddle
                          ? 'ТЕРЕТЬ'
                          : hud.nearPaintShop
                            ? 'ПОКРАС.'
                            : hud.carryingItem !== 'none'
                              ? 'СДАТЬ'
                              : hud.jobActionPrompt
                                ? 'ВЗЯТЬ'
                                : 'ДЕЙСТВИЕ'
              }
              onDown={() => ctrlRef.current?.action()}
            />
            <MobileBtn label="ПРЫЖОК" onDown={() => ctrlRef.current?.jump()} />
            <MobileBtn
              label="БЕГ"
              onDown={() => ctrlRef.current?.setRun(true)}
              onUp={() => ctrlRef.current?.setRun(false)}
            />
            <MobileBtn
              label={hud.nearPuddle && !hud.curWeapon ? 'МЫТЬ' : 'ОГОНЬ'}
              onDown={() => ctrlRef.current?.setFiring(true)}
              onUp={() => ctrlRef.current?.setFiring(false)}
              accent
            />
          </div>
        </>
      )}

      {/* Upgraded Weapon Wheel (PC hold Tab) */}
      {hud.wheelOpen && (
        <div className="pointer-events-none fixed left-1/2 top-1/2 z-[8] h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/25 bg-[#09111a]/88 shadow-2xl">
          {WHEEL_ITEMS.map((k, i) => {
            const a = -Math.PI / 2 + (i * 2 * Math.PI) / WHEEL_ITEMS.length;
            const left = 50 + Math.cos(a) * 35;
            const top = 50 + Math.sin(a) * 35;
            const isSel = i === hud.wheelSel;
            const locked = k !== null && !hud.own[k];
            return (
              <div
                key={k ?? 'hands'}
                style={{ left: `${left}%`, top: `${top}%` }}
                className={`absolute flex w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 rounded-xl border px-2 py-2 text-center transition ${
                  isSel
                    ? 'scale-105 border-amber-300 bg-[#ffd24c] text-[#111] shadow-lg'
                    : 'border-white/15 bg-white/10 text-white'
                } ${locked ? 'opacity-35' : ''}`}
              >
                <WeaponIcon id={k} className="h-5 w-5" />
                <div className="text-xs font-extrabold">{getWeaponDisplayName(k)}</div>
                <div className={`text-[10px] font-semibold ${isSel ? 'text-[#2b2410]' : 'text-white/70'}`}>
                  {k === null
                    ? 'Без оружия'
                    : locked
                      ? 'Не куплено'
                      : WEAPONS[k].melee
                        ? 'Ближний бой'
                        : `${hud.ammo[k]} патр.`}
                </div>
              </div>
            );
          })}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-[11px] font-semibold text-white/70">
            Отпусти Tab
            <br />
            для выбора
          </div>
        </div>
      )}

      {/* Paint Shop Modal */}
      {hud.paintShopOpen && (
        <div className="fixed inset-0 z-[9] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-[400px] rounded-2xl border border-purple-300/35 bg-[#241633] p-6 text-center shadow-2xl">
            <h2 className="m-0 text-2xl font-black tracking-wider text-purple-100">ПОКРАСКА</h2>
            <p className="mb-3 mt-1 text-xs text-purple-200/85">
              Цена: <b className="text-[#80ff96]">${PAINT_PRICE}</b> · Баланс: <b>${formatMoney(hud.cash)}</b>
              <br />
              Включает ремонт всех шин и снимает 1★ розыска
            </p>
            <div className="grid grid-cols-3 gap-2">
              {PAINT_COLORS.map((col) => (
                <button
                  key={col.name}
                  type="button"
                  disabled={hud.cash < PAINT_PRICE}
                  onClick={() => ctrlRef.current?.paintCar(col.hex, col.name)}
                  className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-white/25 bg-black/30 p-2 text-[11px] font-bold text-white hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span className="h-6 w-12 rounded-md border border-white/40" style={{ backgroundColor: col.css }} />
                  <span>{col.name}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => ctrlRef.current?.closePaintShop()}
              className="mt-4 w-full cursor-pointer rounded-xl border border-white/40 bg-[#3a2852] px-3 py-3 text-sm font-bold text-white hover:bg-[#4a3566]"
            >
              ЗАКРЫТЬ
            </button>
          </div>
        </div>
      )}

      {/* Shop Modal */}
      {hud.shop && (
        <div className="fixed inset-0 z-[9] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-[390px] rounded-2xl border border-white/25 bg-[#183047] p-6 text-center shadow-2xl">
            <h2 className="m-0 text-2xl font-black tracking-wider">МАГАЗИН</h2>
            <p className="mb-3 mt-1 text-xs text-[#d7e4ee]">
              Деньги: <b className="text-[#80ff96]">${formatMoney(hud.cash)}</b>
            </p>
            <div className="flex flex-col gap-2">
              {WEAPON_ORDER.map((k) => {
                const w = WEAPONS[k];
                const isOwned = hud.own[k];
                if (isOwned && !w.pack) return null;
                const price = isOwned ? w.packPrice || 0 : w.gunPrice;
                const canBuy = hud.cash >= price;
                const label = isOwned
                  ? `Патроны ${w.name} +${w.pack} — $${price}`
                  : `Купить ${w.name}${w.pack ? ` (+${w.pack} патр.)` : ''} — $${price}`;
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={!canBuy}
                    onClick={() => ctrlRef.current?.buyWeaponOrAmmo(k)}
                    className="w-full cursor-pointer rounded-xl border border-white/30 bg-[#122638] px-3 py-3 text-sm font-bold text-white hover:bg-[#1f3b54] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {label}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={hud.shop.robbed}
                onClick={() => ctrlRef.current?.robShop()}
                className="w-full cursor-pointer rounded-xl border border-amber-300/40 bg-[#6e3a16] px-3 py-3 text-sm font-bold text-white hover:bg-[#8a4a1e] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {hud.shop.robbed ? 'Касса уже пуста' : 'Ограбить кассу (+$250)'}
              </button>

              <button
                type="button"
                onClick={() => ctrlRef.current?.closeShop()}
                className="mt-1 w-full cursor-pointer rounded-xl border border-white/40 bg-[#2a455e] px-3 py-3 text-sm font-bold text-white hover:bg-[#365674]"
              >
                ЗАКРЫТЬ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contact Criminal Contracts Modal */}
      {hud.contactMenuOpen && (
        <div className="fixed inset-0 z-[9] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-[400px] rounded-2xl border border-amber-400/40 bg-[#1f1912] p-6 text-center shadow-2xl">
            <h2 className="m-0 text-2xl font-black tracking-wider text-amber-200">АНОНИМ</h2>
            <p className="mb-3 mt-1 text-xs text-amber-100/80">
              Чем дороже заказ — тем выше розыск · Выполнено: <b>{hud.crimeCompleted}</b>
            </p>
            <div className="flex flex-col gap-2 text-left">
              <button
                type="button"
                onClick={() => ctrlRef.current?.startCrimeMission('hit')}
                className="cursor-pointer rounded-xl border border-red-400/35 bg-[#331616] px-4 py-3 hover:bg-[#471f1f]"
              >
                <div className="flex items-center justify-between text-sm font-black text-red-100">
                  <span>Убрать цель</span>
                  <span className="text-[#80ff96]">+$1 500 · <span className="text-[#ffd84d]">+1★</span></span>
                </div>
                <div className="mt-0.5 text-[11px] text-white/75">Ликвидируй цель в красной куртке</div>
              </button>

              <button
                type="button"
                onClick={() => ctrlRef.current?.startCrimeMission('rob')}
                className="cursor-pointer rounded-xl border border-amber-400/35 bg-[#33240e] px-4 py-3 hover:bg-[#473314]"
              >
                <div className="flex items-center justify-between text-sm font-black text-amber-100">
                  <span>Ограбить магазин</span>
                  <span className="text-[#80ff96]">+$2 800 · <span className="text-[#ffd84d]">+2★</span></span>
                </div>
                <div className="mt-0.5 text-[11px] text-white/75">Очисти кассу отмеченного магазина</div>
              </button>

              <button
                type="button"
                onClick={() => ctrlRef.current?.startCrimeMission('boost')}
                className="cursor-pointer rounded-xl border border-emerald-400/35 bg-[#102e21] px-4 py-3 hover:bg-[#174230]"
              >
                <div className="flex items-center justify-between text-sm font-black text-emerald-100">
                  <span>Угнать спорткар</span>
                  <span className="text-[#80ff96]">+$4 500 · <span className="text-[#ffd84d]">+3★</span></span>
                </div>
                <div className="mt-0.5 text-[11px] text-white/75">Доставь отмеченный суперкар с парковки</div>
              </button>
            </div>
            <button
              type="button"
              onClick={() => ctrlRef.current?.closeContactMenu()}
              className="mt-4 w-full cursor-pointer rounded-xl border border-white/30 bg-white/10 py-2.5 text-sm font-bold text-white hover:bg-white/20"
            >
              ЗАКРЫТЬ
            </button>
          </div>
        </div>
      )}

      {/* Lockpicking Mini-Game for Аноним's Boost Car */}
      {hud.lockpickOpen && (
        <LockpickModal
          onSuccess={() => ctrlRef.current?.completeLockpick()}
          onFailAlarm={() => ctrlRef.current?.triggerLockpickAlarm()}
          onCancel={() => ctrlRef.current?.cancelLockpick()}
          onPinClick={() => ctrlRef.current?.playLockClickSound()}
          onPinFail={() => ctrlRef.current?.playLockFailSound()}
          onUnlockSound={() => ctrlRef.current?.playLockOpenSound()}
        />
      )}

      {/* Clothing Store / Wardrobe Modal */}
      {hud.clothingStoreOpen && (
        <div className="fixed inset-0 z-[9] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-[420px] rounded-2xl border border-[#f2e8cf]/35 bg-[#1c1f26] p-6 text-center shadow-2xl">
            <h2 className="m-0 text-2xl font-black tracking-wider text-[#f2e8cf]">ОДЕЖДА</h2>
            <p className="mb-3 mt-1 text-xs text-white/75">
              Баланс: <b className="text-[#80ff96]">${formatMoney(hud.cash)}</b> · Выбранная одежда сохраняется после смены
            </p>
            <div className="grid grid-cols-2 gap-2">
              {OUTFITS.map((o) => {
                const owned = hud.ownedOutfits.includes(o.id);
                const equipped = hud.activeOutfit === o.id;
                const canBuy = owned || hud.cash >= o.price;
                return (
                  <button
                    key={o.id}
                    type="button"
                    disabled={!canBuy}
                    onClick={() => ctrlRef.current?.buyOrWearOutfit(o.id)}
                    className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border p-2.5 text-xs font-bold transition ${
                      equipped
                        ? 'border-[#80ff96] bg-[#162d24] text-white'
                        : 'border-white/20 bg-black/30 text-white hover:bg-white/10'
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    <div className="flex gap-1">
                      <span className="h-5 w-7 rounded border border-white/40" style={{ backgroundColor: o.shirtCss }} />
                      <span className="h-5 w-7 rounded border border-white/40" style={{ backgroundColor: o.pantsCss }} />
                    </div>
                    <span>{o.name}</span>
                    <span className="text-[10px] font-semibold text-white/75">
                      {equipped ? 'Надето' : owned ? 'Надеть' : `$${o.price}`}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => ctrlRef.current?.closeClothingStore()}
              className="mt-4 w-full cursor-pointer rounded-xl border border-white/35 bg-white/10 py-2.5 text-sm font-bold text-white hover:bg-white/20"
            >
              ЗАКРЫТЬ
            </button>
          </div>
        </div>
      )}

      {/* House Modal */}
      {hud.houseMenuOpen && (
        <div className="fixed inset-0 z-[9] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-[420px] rounded-2xl border border-emerald-400/35 bg-[#12241d] p-6 text-center shadow-2xl">
            <h2 className="m-0 text-2xl font-black tracking-wider text-emerald-100">
              {!hud.houseOwned ? 'ПОКУПКА ДОМА' : houseTab === 'stash' ? 'СЕЙФ И СКЛАД' : 'МОЙ ДОМ'}
            </h2>
            <p className="mb-4 mt-1 text-xs text-emerald-100/80">
              С собой: <b className="text-[#80ff96]">${formatMoney(hud.cash)}</b>
              {hud.houseOwned && (
                <>
                  {' '}· В сейфе: <b className="text-amber-300">${formatMoney(hud.stashCash)}</b>
                </>
              )}
              {!hud.houseOwned && ` · Цена: $${formatMoney(HOUSE_PRICE)}`}
            </p>
            <div className="flex flex-col gap-2">
              {!hud.houseOwned ? (
                <button
                  type="button"
                  disabled={hud.cash < HOUSE_PRICE}
                  onClick={() => ctrlRef.current?.buyHouse()}
                  className="w-full cursor-pointer rounded-xl border border-emerald-300/40 bg-emerald-700 py-3 text-sm font-black text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Купить дом за ${formatMoney(HOUSE_PRICE)}
                </button>
              ) : houseTab === 'stash' ? (
                <>
                  <div className="rounded-xl border border-white/15 bg-black/30 p-3 text-left text-xs">
                    <div className="mb-2 text-[11px] font-semibold text-emerald-200/90">
                      Всё, что лежит в сейфе, не теряется при смерти или аресте.
                    </div>
                    <div className="mb-1.5 font-black text-amber-300">Деньги</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        disabled={hud.cash < 250}
                        onClick={() => ctrlRef.current?.depositCash(250)}
                        className="cursor-pointer rounded-lg bg-emerald-800 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-35"
                      >
                        +$250 в сейф
                      </button>
                      <button
                        type="button"
                        disabled={hud.cash < 1000}
                        onClick={() => ctrlRef.current?.depositCash(1000)}
                        className="cursor-pointer rounded-lg bg-emerald-800 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-35"
                      >
                        +$1000 в сейф
                      </button>
                      <button
                        type="button"
                        disabled={hud.cash <= 0}
                        onClick={() => ctrlRef.current?.depositCash(-1)}
                        className="cursor-pointer rounded-lg bg-emerald-700 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600 disabled:opacity-35"
                      >
                        Всё в сейф
                      </button>
                      <button
                        type="button"
                        disabled={hud.stashCash < 250}
                        onClick={() => ctrlRef.current?.withdrawCash(250)}
                        className="cursor-pointer rounded-lg bg-amber-900/80 py-1.5 text-[11px] font-bold text-amber-100 hover:bg-amber-800 disabled:opacity-35"
                      >
                        Забрать $250
                      </button>
                      <button
                        type="button"
                        disabled={hud.stashCash < 1000}
                        onClick={() => ctrlRef.current?.withdrawCash(1000)}
                        className="cursor-pointer rounded-lg bg-amber-900/80 py-1.5 text-[11px] font-bold text-amber-100 hover:bg-amber-800 disabled:opacity-35"
                      >
                        Забрать $1000
                      </button>
                      <button
                        type="button"
                        disabled={hud.stashCash <= 0}
                        onClick={() => ctrlRef.current?.withdrawCash(-1)}
                        className="cursor-pointer rounded-lg bg-amber-700 py-1.5 text-[11px] font-bold text-white hover:bg-amber-600 disabled:opacity-35"
                      >
                        Забрать всё
                      </button>
                    </div>

                    <div className="mb-1.5 mt-3 font-black text-sky-300">Оружейный шкаф</div>
                    <div className="flex flex-col gap-1.5">
                      {WEAPON_ORDER.map((wid) => {
                        const wdef = WEAPONS[wid];
                        const hasOnPlayer = hud.own[wid];
                        const hasInStash = hud.stashOwn[wid];
                        return (
                          <div key={wid} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
                            <div>
                              <div className="text-[11.5px] font-extrabold text-white">{wdef.name}</div>
                              <div className="text-[10px] text-white/65">
                                {hasOnPlayer
                                  ? `С собой${wdef.melee ? '' : ` · ${hud.ammo[wid]} патр.`}`
                                  : hasInStash
                                    ? `В сейфе${wdef.melee ? '' : ` · ${hud.stashAmmo[wid]} патр.`}`
                                    : 'Нет'}
                              </div>
                            </div>
                            <div className="flex gap-1">
                              {hasOnPlayer && (
                                <button
                                  type="button"
                                  onClick={() => ctrlRef.current?.depositWeapon(wid)}
                                  className="cursor-pointer rounded-md bg-emerald-700 px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-emerald-600"
                                >
                                  Положить
                                </button>
                              )}
                              {hasInStash && (
                                <button
                                  type="button"
                                  onClick={() => ctrlRef.current?.withdrawWeapon(wid)}
                                  className="cursor-pointer rounded-md bg-amber-600 px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-amber-500"
                                >
                                  Забрать
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHouseTab('main')}
                    className="mt-1 w-full cursor-pointer rounded-xl border border-white/25 bg-white/10 py-2.5 text-sm font-bold text-white hover:bg-white/20"
                  >
                    НАЗАД В ДОМ
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setHouseTab('stash')}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-300/45 bg-[#362c14] py-3 text-sm font-black text-amber-100 hover:bg-[#493b1a]"
                  >
                    <Vault className="h-4 w-4 text-amber-300" />
                    <span>Сейф и склад оружия (${formatMoney(hud.stashCash)})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => ctrlRef.current?.restAtHouse()}
                    className="w-full cursor-pointer rounded-xl border border-emerald-300/40 bg-emerald-800 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    Отдохнуть (восстановить HP до 100)
                  </button>
                  <button
                    type="button"
                    onClick={() => ctrlRef.current?.openOutfitMenu()}
                    className="w-full cursor-pointer rounded-xl border border-[#f2e8cf]/35 bg-[#262b30] py-3 text-sm font-bold text-[#f2e8cf] hover:bg-[#323840]"
                  >
                    Открыть гардероб (сменить одежду)
                  </button>
                  <button
                    type="button"
                    disabled={hud.wanted <= 0 && hud.wantedHeat <= 0}
                    onClick={() => ctrlRef.current?.layLowAtHouse()}
                    className="w-full cursor-pointer rounded-xl border border-amber-300/40 bg-[#4d3514] py-3 text-sm font-bold text-amber-100 hover:bg-[#66461b] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {hud.wanted > 0 ? `Залечь на дно (-1★, сейчас ${hud.wanted}★)` : 'Розыска нет'}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => ctrlRef.current?.closeHouseMenu()}
                className="mt-1 w-full cursor-pointer rounded-xl border border-white/30 bg-white/10 py-2.5 text-sm font-bold text-white hover:bg-white/20"
              >
                ЗАКРЫТЬ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Start Screen */}
      {!hud.started && !errorText && (
        <div
          className="fixed inset-0 z-[10] flex items-center justify-center p-5"
          style={{ background: 'linear-gradient(#081522ea, #07111ff5)' }}
        >
          <div className="max-w-[480px] rounded-2xl border border-white/25 bg-[#183047] p-6 text-center shadow-2xl">
            <h1 className="m-0 text-3xl font-black tracking-[2px] text-white">CITY CRIME 3D</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#d7e4ee]">
              Реалистичная система розыска, полноценная карта города (M), выдвижной смартфон с приложениями и обоями, больница, бутик одежды, свой дом и контракты.
            </p>
            <div className="mt-3 rounded-xl border border-white/15 bg-black/25 p-3 text-left text-xs leading-relaxed text-[#e6f0f7]">
              <div><b className="text-[#ffd84d]">Розыск как в GTA SA:</b> звёзды не растут с одного выстрела — уровень тревоги копится постепенно.</div>
              <div className="mt-1"><b className="text-sky-300">Карта города (M):</b> нажми на миникарту или кнопку «Карта», чтобы увидеть весь город и метки.</div>
              <div className="mt-1"><b className="text-amber-300">Телефон (стрелка справа внизу / P):</b> приложения «Связной», «Карта», «Банк», «Гардероб» и выбор обоев.</div>
            </div>
            <button
              type="button"
              onClick={() => ctrlRef.current?.startGame()}
              className="mt-5 cursor-pointer rounded-xl bg-[#e5a62d] px-8 py-3.5 text-base font-black text-[#18212b] shadow-lg hover:bg-[#f2b846]"
            >
              НАЧАТЬ ИГРУ
            </button>
          </div>
        </div>
      )}

      {/* Error Screen */}
      {errorText && (
        <div className="fixed inset-0 z-[12] flex items-center justify-center bg-[#081522] p-6">
          <div className="max-w-[420px] rounded-2xl border border-red-400/40 bg-[#1f2933] p-6 text-center">
            <h1 className="m-0 text-2xl font-bold text-red-300">Ошибка запуска 3D</h1>
            <p className="mt-2 text-sm text-white/80">{errorText}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function PhoneAppIcon({
  label,
  bg,
  icon,
  onClick,
}: {
  label: string;
  bg: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex cursor-pointer flex-col items-center gap-1 text-center transition hover:scale-105"
    >
      <div
        className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 shadow-md"
        style={{ backgroundColor: bg }}
      >
        {icon}
      </div>
      <span className="text-[10px] font-bold text-white drop-shadow">{label}</span>
    </button>
  );
}

function MobileBtn({
  label,
  onDown,
  onUp,
  accent,
}: {
  label: string;
  onDown: () => void;
  onUp?: () => void;
  accent?: boolean;
}) {
  const [down, setDown] = useState(false);
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDown(true);
        onDown();
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        setDown(false);
        onUp?.();
      }}
      onPointerCancel={() => {
        setDown(false);
        onUp?.();
      }}
      onLostPointerCapture={() => {
        setDown(false);
        onUp?.();
      }}
      className={`${
        accent ? 'col-start-2 -m-[7px] h-[72px] w-[72px] bg-[#a32a2add]' : 'h-[60px] w-[60px] bg-[#142b40dc]'
      } rounded-full border border-white/65 text-[9.5px] font-bold text-white shadow-lg transition-transform ${
        down ? 'scale-95 bg-[#d58e2fee]' : ''
      }`}
    >
      {label}
    </button>
  );
}
