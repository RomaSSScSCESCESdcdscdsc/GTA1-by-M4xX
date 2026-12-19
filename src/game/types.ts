export type WeaponId = 'knife' | 'glock' | 'shotgun' | 'm4';
export type CameraMode = 'fp' | 'close' | 'mid' | 'far';
export type JobId = 'cleaner' | 'loader' | 'barista';
export type CarStyle = 'sedan' | 'ferrari' | 'lambo' | 'truck' | 'swat';
export type CrimeMissionType = 'hit' | 'rob' | 'boost';

export interface OutfitDef {
  id: string;
  name: string;
  price: number;
  shirtHex: number;
  pantsHex: number;
  stripeHex: number;
  showStripe: boolean;
  shirtCss: string;
  pantsCss: string;
}

export const OUTFITS: OutfitDef[] = [
  { id: 'jacket', name: 'Куртка (База)', price: 0, shirtHex: 0x2d6aa6, pantsHex: 0x242b35, stripeHex: 0xeef3f7, showStripe: true, shirtCss: '#2d6aa6', pantsCss: '#242b35' },
  { id: 'hoodie', name: 'Чёрный худи', price: 120, shirtHex: 0x1b1e24, pantsHex: 0x2b3038, stripeHex: 0x454c57, showStripe: false, shirtCss: '#1b1e24', pantsCss: '#2b3038' },
  { id: 'suit', name: 'Деловой костюм', price: 180, shirtHex: 0x202630, pantsHex: 0x191d24, stripeHex: 0xc92a2a, showStripe: true, shirtCss: '#202630', pantsCss: '#191d24' },
  { id: 'sport', name: 'Спорт (Красный)', price: 110, shirtHex: 0x9e2a2b, pantsHex: 0x1f242b, stripeHex: 0xf0f2f5, showStripe: true, shirtCss: '#9e2a2b', pantsCss: '#1f242b' },
  { id: 'tactical', name: 'Тактический', price: 220, shirtHex: 0x3b4d3b, pantsHex: 0x2d332c, stripeHex: 0x5c6b57, showStripe: false, shirtCss: '#3b4d3b', pantsCss: '#2d332c' },
  { id: 'tuxedo', name: 'Белый смокинг', price: 320, shirtHex: 0xe6e8eb, pantsHex: 0x1c1f24, stripeHex: 0x1c1f24, showStripe: true, shirtCss: '#e6e8eb', pantsCss: '#1c1f24' },
];

export const HOUSE_PRICE = 1500;

export interface CrimeMissionView {
  active: boolean;
  type: CrimeMissionType;
  title: string;
  hint: string;
  reward: number;
  dist: number;
}

export interface WeaponDef {
  name: string;
  melee?: boolean;
  auto?: boolean;
  rate: number;
  pack?: number;
  packPrice?: number;
  gunPrice: number;
  recoil?: number;
  pellets?: number;
  spread?: number;
  damage: number;
}

export interface ShopViewState {
  id: number;
  robbed: boolean;
}

export interface PaintColorOption {
  name: string;
  hex: number;
  css: string;
}

export const PAINT_COLORS: PaintColorOption[] = [
  { name: 'Красный', hex: 0xc91d26, css: '#c91d26' },
  { name: 'Жёлтый', hex: 0xeec41a, css: '#eec41a' },
  { name: 'Синий', hex: 0x2467c9, css: '#2467c9' },
  { name: 'Циан', hex: 0x16b8cf, css: '#16b8cf' },
  { name: 'Изумруд', hex: 0x1e9b64, css: '#1e9b64' },
  { name: 'Оранж', hex: 0xe86a17, css: '#e86a17' },
  { name: 'Фиолетовый', hex: 0x7b33b8, css: '#7b33b8' },
  { name: 'Розовый', hex: 0xe04a9a, css: '#e04a9a' },
  { name: 'Белый', hex: 0xf2f4f7, css: '#f2f4f7' },
  { name: 'Чёрный мат', hex: 0x1d2126, css: '#1d2126' },
  { name: 'Серебро', hex: 0xbfc7ce, css: '#bfc7ce' },
  { name: 'Бронза', hex: 0x996537, css: '#996537' },
];

export const PAINT_PRICE = 80;

export const CAMERA_LABELS: Record<CameraMode, string> = {
  fp: '1-е лицо',
  close: 'Близко',
  mid: 'Средняя',
  far: 'Дальше',
};

export const JOB_LABELS: Record<JobId, string> = {
  cleaner: 'Уборщик',
  loader: 'Грузчик',
  barista: 'Бариста',
};

export interface HudSnapshot {
  started: boolean;
  isPC: boolean;
  pointerLocked: boolean;
  cameraMode: CameraMode;
  cash: number;
  hp: number;
  maxHp: number;
  wanted: number;
  wantedHeat: number; // 0..600 (100 per star)
  wantedHeatProgress: number; // 0..1 toward next star
  wantedDecayProgress: number;
  wantedDecaySec: number;
  wantedDecayActive: boolean;
  inCar: boolean;
  carClassLabel: string;
  carSpeedKmh: number;
  carFlatTires: number;
  nearLootCar: boolean;
  nearPaintShop: boolean;
  paintShopOpen: boolean;
  nearestShopDist: number;
  nearestJobDist: number;
  nearestPaintDist: number;
  activeJobShift: JobId | null;
  insideJobId: JobId | null;
  nearShiftLocker: JobId | null;
  carryingItem: 'none' | 'box' | 'coffee';
  jobTasksDone: number;
  jobPuddlesLeft: number;
  nearPuddle: boolean;
  puddleProgress: number; // 0..3
  jobActionPrompt: string;
  curWeapon: WeaponId | null;
  weaponName: string;
  weaponIsMelee: boolean;
  curAmmo: number;
  own: Record<WeaponId, boolean>;
  ammo: Record<WeaponId, number>;
  status: string;
  bustProgress: number;
  bustMode: 'none' | 'foot' | 'car';
  arrestFade: number; // 0..1 blackout overlay
  arrestText: string;
  activeCopsOnFoot: number;
  activeCopCars: number;
  activeSwatTrucks: number;
  wheelOpen: boolean;
  wheelSel: number;
  shop: ShopViewState | null;
  nearClothingStore: boolean;
  clothingStoreOpen: boolean;
  ownedOutfits: string[];
  activeOutfit: string;
  nearHouse: boolean;
  houseOwned: boolean;
  houseMenuOpen: boolean;
  stashCash: number;
  stashOwn: Record<WeaponId, boolean>;
  stashAmmo: Record<WeaponId, number>;
  phoneOpen: boolean;
  mapOpen: boolean;
  nearContact: boolean;
  contactMenuOpen: boolean;
  contactTracked: boolean;
  contactDist: number;
  crimeMission: CrimeMissionView | null;
  crimeCompleted: number;
  nearBoostCar: boolean;
  lockpickOpen: boolean;
  gameTimeText: string;
  waypoint: { label: string; dist: number; colorCss: string } | null;
  nearestHospitalDist: number;
  nearestHouseDist: number;
  nearestClothesDist: number;
  hitMarker: number;
  damageFlash: number;
  muted: boolean;
}

export const WEAPON_ORDER: WeaponId[] = ['knife', 'glock', 'shotgun', 'm4'];

export const WHEEL_ITEMS: Array<WeaponId | null> = [null, 'knife', 'glock', 'shotgun', 'm4'];

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  knife: { name: 'НОЖ', melee: true, rate: 0.48, gunPrice: 40, damage: 22 },
  glock: {
    name: 'GLOCK 17',
    auto: false,
    rate: 0.16,
    pack: 17,
    packPrice: 20,
    gunPrice: 150,
    recoil: 0.12,
    damage: 20,
  },
  shotgun: {
    name: 'ДРОБОВИК',
    auto: false,
    rate: 0.85,
    pack: 8,
    packPrice: 40,
    gunPrice: 450,
    recoil: 0.28,
    pellets: 8,
    spread: 0.075,
    damage: 14,
  },
  m4: {
    name: 'M4A1',
    auto: true,
    rate: 0.085,
    pack: 60,
    packPrice: 60,
    gunPrice: 600,
    recoil: 0.07,
    damage: 17,
  },
};
