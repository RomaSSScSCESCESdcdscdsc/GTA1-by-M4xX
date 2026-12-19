import * as THREE from 'three';
import { GameAudio } from './audio';
import {
  CameraMode,
  CarStyle,
  CrimeMissionType,
  CrimeMissionView,
  HOUSE_PRICE,
  HudSnapshot,
  JOB_LABELS,
  JobId,
  OUTFITS,
  PAINT_PRICE,
  WEAPON_ORDER,
  WEAPONS,
  WHEEL_ITEMS,
  WeaponId,
} from './types';

export interface CityCrimeController {
  startGame: () => void;
  action: () => void;
  lootCar: () => void;
  cycleCamera: () => void;
  cycleWeapon: () => void;
  selectWeapon: (w: WeaponId | null) => void;
  jump: () => void;
  setFiring: (on: boolean) => void;
  setRun: (on: boolean) => void;
  setStick: (x: number, y: number) => void;
  buyWeaponOrAmmo: (id: WeaponId) => void;
  robShop: () => void;
  closeShop: () => void;
  openPaintShop: () => void;
  paintCar: (hex: number, name: string) => void;
  closePaintShop: () => void;
  togglePhone: () => void;
  toggleMap: () => void;
  closeMap: () => void;
  setFullMapCanvas: (el: HTMLCanvasElement | null) => void;
  setWaypointScreenEl: (el: HTMLElement | null) => void;
  setWaypointPreset: (preset: 'viktor' | 'hospital' | 'prison' | 'house' | 'clothes' | 'paint' | 'cleaner' | 'loader' | 'barista' | 'shop') => void;
  setWaypointWorld: (wx: number, wz: number, label?: string) => void;
  clearWaypoint: () => void;
  trackContact: () => void;
  closeContactMenu: () => void;
  startCrimeMission: (type: CrimeMissionType) => void;
  cancelCrimeMission: () => void;
  completeLockpick: () => void;
  cancelLockpick: () => void;
  triggerLockpickAlarm: () => void;
  playLockClickSound: () => void;
  playLockFailSound: () => void;
  playLockOpenSound: () => void;
  buyOrWearOutfit: (id: string) => void;
  closeClothingStore: () => void;
  openOutfitMenu: () => void;
  buyHouse: () => void;
  restAtHouse: () => void;
  layLowAtHouse: () => void;
  depositCash: (amount: number) => void;
  withdrawCash: (amount: number) => void;
  depositWeapon: (id: WeaponId) => void;
  withdrawWeapon: (id: WeaponId) => void;
  closeHouseMenu: () => void;
  toggleMute: () => void;
  toggleCursor: () => void;
  capturePhoto: () => string;
  dispose: () => void;
}

interface Building {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
}

interface Shop {
  id: number;
  x: number;
  z: number;
  robbed: boolean;
  inside: boolean;
  roof: THREE.Mesh;
  wallMat: THREE.MeshStandardMaterial;
  respawn: number;
  cashier?: Ped;
}

interface PaintShop {
  x: number;
  z: number;
  inside: boolean;
  roof: THREE.Mesh;
  wallMat: THREE.MeshStandardMaterial;
}

interface Puddle {
  slotX: number;
  slotZ: number;
  active: boolean;
  scrubs: number;
  respawnT: number;
  group: THREE.Group;
  mainDisc: THREE.Mesh;
  subDisc: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  pips: THREE.Mesh[];
  baseScale: number;
}

interface JobSite {
  id: JobId;
  name: string;
  x: number;
  z: number;
  inside: boolean;
  roof: THREE.Mesh;
  wallMat: THREE.MeshStandardMaterial;
  lockerPos: { x: number; z: number };
  pickupPos?: { x: number; z: number };
  dropoffPos?: { x: number; z: number };
  puddles: Puddle[];
}

interface WheelUnit {
  pivot: THREE.Group;
  spinGroup: THREE.Group;
  tire: THREE.Mesh;
  baseY: number;
  side: number;
  flat: boolean;
}

interface Car {
  g: THREE.Group;
  paintMat: THREE.MeshStandardMaterial;
  x: number;
  z: number;
  a: number;
  speed: number;
  baseSpeed: number;
  maxSpeed: number;
  accel: number;
  color: number;
  style: CarStyle;
  police: boolean;
  patrol?: boolean;
  swat: boolean;
  traffic: boolean;
  trafficAxis?: 'x' | 'z';
  trafficDir?: number;
  trafficLane?: number;
  looted: boolean;
  wheels: WheelUnit[];
  redLight?: THREE.Mesh;
  blueLight?: THREE.Mesh;
  headlightBeam?: THREE.Mesh;
  hp: number;
  disabled: boolean;
  copsDeployed: boolean;
  spinVel: number;
  stopPauseT: number;
  driftSmokeT: number;
}

interface BloodPool {
  mat: THREE.MeshStandardMaterial;
  main: { mesh: THREE.Mesh; size: number; sx: number; sz: number };
  spl: Array<{ mesh: THREE.Mesh; size: number; delay: number }>;
}

interface Ped {
  g: THREE.Group;
  phase: number;
  dead: boolean;
  t: number;
  axis: 'x' | 'z';
  lane: number;
  a0: number;
  a1: number;
  pos: number;
  dir: number;
  speed: number;
  legs: THREE.Group[];
  arms: THREE.Group[];
  pool: BloodPool | null;
  static?: boolean;
  shop?: Shop;
  sx?: number;
  sz?: number;
  free?: { vx: number; vz: number };
  fd?: { x: number; z: number };
  isHitTarget?: boolean;
}

interface Cop {
  g: THREE.Group;
  car: Car | null;
  swat: boolean;
  weapon: WeaponId;
  hp: number;
  maxHp: number;
  dead: boolean;
  t: number;
  phase: number;
  shootCool: number;
  flashT: number;
  hitFlash: number;
  legs: THREE.Mesh[];
  arms: THREE.Group[];
  flash: THREE.Mesh;
  pool: BloodPool | null;
  fd?: { x: number; z: number };
  uniformMat: THREE.MeshStandardMaterial;
}

interface LootDrop {
  g: THREE.Group;
  weapon: WeaponId;
  ammo: number;
  life: number;
  phase: number;
}

interface Bullet {
  mesh: THREE.Mesh;
  dir: THREE.Vector3;
  prev: THREE.Vector3;
  life: number;
  damage: number;
  fromCop: boolean;
  speed: number;
}

interface Particle {
  m: THREE.Mesh;
  v: THREE.Vector3;
  life: number;
  gravity: number;
  isWater?: boolean;
  grow?: boolean;
}

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecM = new THREE.Vector3();
const _vecW = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camWant = new THREE.Vector3();
const _camDir = new THREE.Vector3();
const _dummy = new THREE.Object3D();

const CAMERA_MODES: CameraMode[] = ['fp', 'close', 'mid', 'far'];
const CAR_CLASS_LABELS: Record<CarStyle, string> = {
  sedan: 'Легковая',
  ferrari: 'Спорткар',
  lambo: 'Спорткар',
  truck: 'Грузовик',
  swat: 'Броневик SWAT',
};

export function initCityCrime(
  mount: HTMLElement,
  minimapCanvas: HTMLCanvasElement | null,
  onHudUpdate: (snapshot: HudSnapshot) => void
): CityCrimeController {
  const isPC = !window.matchMedia('(pointer:coarse)').matches;
  const audio = new GameAudio();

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
      return false;
    }
  })();

  const N = 6;
  const STEP = 30;
  const LIM = N * STEP + STEP; // 210

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x6db0e4);
  scene.fog = new THREE.Fog(0x90c4e8, 76, 210);

  const camera = new THREE.PerspectiveCamera(66, mount.clientWidth / Math.max(1, mount.clientHeight), 0.1, 240);
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    powerPreference: 'high-performance',
    stencil: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const getPixelRatio = () => (isSoftwareGl ? 0.85 : Math.min(window.devicePixelRatio || 1, isPC ? 1.15 : 1.0));
  renderer.setPixelRatio(getPixelRatio());
  renderer.setSize(mount.clientWidth, mount.clientHeight);
  renderer.shadowMap.enabled = false;
  mount.innerHTML = '';
  mount.appendChild(renderer.domElement);

  const disposables: Array<{ dispose: () => void }> = [];
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const maxAniso = 1;

  // Procedural sky dome with gradient & soft painted clouds
  const skyTex = (() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const x = c.getContext('2d')!;
    const grad = x.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#1c63b8');
    grad.addColorStop(0.36, '#4c9de0');
    grad.addColorStop(0.66, '#99cbf0');
    grad.addColorStop(1.0, '#c2dff2');
    x.fillStyle = grad;
    x.fillRect(0, 0, 512, 256);
    // Soft wispy clouds
    for (let i = 0; i < 32; i++) {
      const cx = Math.random() * 512;
      const cy = 38 + Math.random() * 92;
      const rw = 26 + Math.random() * 48;
      const rh = 7 + Math.random() * 14;
      x.fillStyle = `rgba(255,255,255,${0.22 + Math.random() * 0.24})`;
      x.beginPath();
      x.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
      x.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    disposables.push(t);
    return t;
  })();
  const skyDomeMat = trackMat(new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
  const skyDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(360, 20, 12)),
    skyDomeMat
  );
  scene.add(skyDome);

  const hemi = new THREE.HemisphereLight(0xeaf5ff, 0x455c3a, 1.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe0aa, 2.35);
  sun.castShadow = false;
  scene.add(sun, sun.target);

  // Pre-allocated colors for zero-GC day/night cycle
  const _skyDay = new THREE.Color(0x6db0e4);
  const _skySunset = new THREE.Color(0xd97848);
  const _skyNight = new THREE.Color(0x0b1629);
  const _fogDay = new THREE.Color(0x90c4e8);
  const _fogSunset = new THREE.Color(0xc47d5e);
  const _fogNight = new THREE.Color(0x0f1c33);
  const _sunDay = new THREE.Color(0xffe0aa);
  const _sunSunset = new THREE.Color(0xff9b54);
  const _sunNight = new THREE.Color(0x9eb8f0);
  const _hemiSkyDay = new THREE.Color(0xeaf5ff);
  const _hemiSkyNight = new THREE.Color(0x465d8c);
  const _hemiGroundDay = new THREE.Color(0x455c3a);
  const _hemiGroundNight = new THREE.Color(0x16202e);
  const _domeDay = new THREE.Color(0xffffff);
  const _domeSunset = new THREE.Color(0xf5a273);
  const _domeNight = new THREE.Color(0x182742);
  const _tmpCol = new THREE.Color();
  const _projVec = new THREE.Vector3();

  const mat = (c: number, r = 0.8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

  function box(
    w: number,
    h: number,
    d: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = scene,
    castShadow = false,
    receiveShadow = false
  ) {
    const o = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), m);
    o.position.set(x, y, z);
    if (castShadow) o.castShadow = true;
    if (receiveShadow) o.receiveShadow = true;
    parent.add(o);
    return o;
  }

  // Deep American charcoal-black asphalt & lush grass textures
  const asphaltTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const x = c.getContext('2d')!;
    x.fillStyle = '#15181c';
    x.fillRect(0, 0, 128, 128);
    // Subtle dark tire wear strips
    x.fillStyle = 'rgba(10, 12, 15, 0.45)';
    x.fillRect(18, 0, 22, 128);
    x.fillRect(88, 0, 22, 128);
    for (let i = 0; i < 820; i++) {
      const shade = 14 + Math.floor(Math.random() * 20);
      x.fillStyle = `rgb(${shade},${shade + 1},${shade + 3})`;
      x.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(10, 10);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    disposables.push(t);
    return t;
  })();

  const ground = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(LIM * 2 + 200, LIM * 2 + 200)),
    trackMat(mat(0x3a8034, 0.94, 0))
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const unit = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const placeInst = (
    mesh: THREE.InstancedMesh,
    i: number,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    ry = 0
  ) => {
    _dummy.position.set(x, y, z);
    _dummy.scale.set(sx, sy, sz);
    _dummy.rotation.set(0, ry, 0);
    _dummy.updateMatrix();
    mesh.setMatrixAt(i, _dummy.matrix);
  };

  const buildings: Building[] = [];
  const shops: Shop[] = [];
  const jobs: JobSite[] = [];
  const paintShops: PaintShop[] = [];

  // Shared human proportions
  const pg = {
    body: trackGeo(new THREE.BoxGeometry(0.48, 0.72, 0.3)),
    head: trackGeo(new THREE.SphereGeometry(0.19, 12, 10)),
    leg: trackGeo(new THREE.CapsuleGeometry(0.09, 0.42, 4, 8)),
    arm: trackGeo(new THREE.CapsuleGeometry(0.065, 0.36, 4, 8)),
    hand: trackGeo(new THREE.SphereGeometry(0.068, 8, 6)),
    shoe: trackGeo(new THREE.BoxGeometry(0.15, 0.09, 0.25)),
  };

  // ---------------- Player (with dynamic job uniforms!) ----------------
  const player = new THREE.Group();
  player.rotation.order = 'YXZ';
  scene.add(player);

  const bodyRoot = new THREE.Group();
  player.add(bodyRoot);

  const skin = trackMat(mat(0xb98568, 0.72, 0));
  const playerShirtMat = trackMat(mat(0x2d6aa6, 0.82, 0));
  const playerStripeMat = trackMat(mat(0xeef3f7, 0.7, 0.05));
  const playerPantsMat = trackMat(mat(0x242b35, 0.9, 0));
  const playerShoeMat = trackMat(mat(0x16191e, 0.52, 0.1));
  const playerHairMat = trackMat(mat(0x211b18, 0.88, 0));

  const torso = new THREE.Group();
  torso.position.set(0, 1.05, 0);
  bodyRoot.add(torso);

  const torsoMesh = new THREE.Mesh(pg.body, playerShirtMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torso.add(torsoMesh);

  // Uniform overlays (toggled cleanly on shift!)
  const jacketStripe = box(0.05, 0.68, 0.315, playerStripeMat, 0, 0, 0, torso);
  const loaderVest = box(0.51, 0.62, 0.325, trackMat(mat(0xf57c14, 0.55, 0.05)), 0, 0.02, 0, torso);
  box(0.52, 0.06, 0.335, trackMat(mat(0xdce85c, 0.35, 0.2)), 0, -0.1, 0, loaderVest);
  box(0.52, 0.06, 0.335, trackMat(mat(0xdce85c, 0.35, 0.2)), 0, 0.1, 0, loaderVest);
  loaderVest.visible = false;

  const baristaApron = box(0.46, 0.62, 0.06, trackMat(mat(0x1a6645, 0.78, 0)), 0, -0.06, 0.155, torso);
  baristaApron.visible = false;

  const eyeWhiteGeo = trackGeo(new THREE.BoxGeometry(0.062, 0.052, 0.026));
  const eyePupilGeo = trackGeo(new THREE.BoxGeometry(0.032, 0.034, 0.018));
  const eyeBrowGeo = trackGeo(new THREE.BoxGeometry(0.072, 0.016, 0.024));
  const eyeWhiteMat = trackMat(mat(0xf7f8fa, 0.25, 0));
  const eyePupilMat = trackMat(mat(0x16191e, 0.2, 0.05));
  const eyeBrowMat = trackMat(mat(0x231b16, 0.85, 0));

  function addEyes(parent: THREE.Object3D, y: number, z: number, withBrows = true, simple = false) {
    for (const s of [-1, 1]) {
      const ew = new THREE.Mesh(eyeWhiteGeo, simple ? eyePupilMat : eyeWhiteMat);
      ew.position.set(s * 0.068, y, z);
      parent.add(ew);
      if (!simple) {
        const ep = new THREE.Mesh(eyePupilGeo, eyePupilMat);
        ep.position.set(s * 0.068, y - 0.002, z + 0.014);
        parent.add(ep);
      }
      if (withBrows) {
        const eb = new THREE.Mesh(eyeBrowGeo, eyeBrowMat);
        eb.position.set(s * 0.068, y + 0.044, z + 0.004);
        parent.add(eb);
      }
    }
  }

  const head = new THREE.Mesh(pg.head, skin);
  head.position.y = 0.53;
  head.castShadow = true;
  torso.add(head);
  addEyes(head, 0.02, 0.168, true);

  const hairCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.54)),
    playerHairMat
  );
  hairCap.position.y = 0.57;
  torso.add(hairCap);

  const hardHat = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)),
    trackMat(mat(0xf5d028, 0.3, 0.1))
  );
  hardHat.position.y = 0.59;
  hardHat.visible = false;
  torso.add(hardHat);

  const workCap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.2, 0.19, 0.1, 10)),
    trackMat(mat(0x1b99a6, 0.65, 0))
  );
  workCap.position.y = 0.68;
  box(0.3, 0.035, 0.14, trackMat(mat(0x157d88, 0.65, 0)), 0, -0.04, 0.14, workCap);
  workCap.visible = false;
  torso.add(workCap);

  const arms: THREE.Group[] = [];
  const legs: THREE.Group[] = [];
  for (const sideSign of [-1, 1]) {
    const armPivot = new THREE.Group();
    armPivot.position.set(sideSign * 0.32, 0.31, 0);
    armPivot.rotation.order = 'YXZ';
    torso.add(armPivot);
    const arm = new THREE.Mesh(pg.arm, playerShirtMat);
    arm.position.y = -0.22;
    armPivot.add(arm);
    const hand = new THREE.Mesh(pg.hand, skin);
    hand.position.y = -0.45;
    armPivot.add(hand);
    arms.push(armPivot);

    const legPivot = new THREE.Group();
    legPivot.position.set(sideSign * 0.13, 0.72, 0);
    legPivot.rotation.order = 'YXZ';
    bodyRoot.add(legPivot);
    const leg = new THREE.Mesh(pg.leg, playerPantsMat);
    leg.position.y = -0.26;
    legPivot.add(leg);
    const shoe = new THREE.Mesh(pg.shoe, playerShoeMat);
    shoe.position.set(0, -0.58, 0.04);
    legPivot.add(shoe);
    legs.push(legPivot);
  }

  function applyUniform(job: JobId | null) {
    loaderVest.visible = job === 'loader';
    baristaApron.visible = job === 'barista';
    hardHat.visible = job === 'loader';
    workCap.visible = job === 'cleaner' || job === 'barista';
    hairCap.visible = job === null;

    if (job === 'cleaner') {
      jacketStripe.visible = false;
      playerShirtMat.color.setHex(0x1b99a6);
      playerPantsMat.color.setHex(0x185c66);
      (workCap.material as THREE.MeshStandardMaterial).color.setHex(0x147b87);
    } else if (job === 'loader') {
      jacketStripe.visible = false;
      playerShirtMat.color.setHex(0x3a434d);
      playerPantsMat.color.setHex(0x2d333b);
    } else if (job === 'barista') {
      jacketStripe.visible = false;
      playerShirtMat.color.setHex(0xeef2f5);
      playerPantsMat.color.setHex(0x22262c);
      (workCap.material as THREE.MeshStandardMaterial).color.setHex(0x1a6645);
    } else {
      const outfit = OUTFITS.find((o) => o.id === activeOutfit) || OUTFITS[0];
      playerShirtMat.color.setHex(outfit.shirtHex);
      playerPantsMat.color.setHex(outfit.pantsHex);
      playerStripeMat.color.setHex(outfit.stripeHex);
      jacketStripe.visible = outfit.showStripe;
    }
  }

  // ---------------- Carried Job Items (3rd & 1st person) ----------------
  const carryBoxMat = trackMat(mat(0xb8864e, 0.88, 0));
  const carryBoxGroup = box(0.46, 0.36, 0.38, carryBoxMat, 0, 1.04, 0.44, player);
  box(0.47, 0.05, 0.08, trackMat(mat(0xede0c5, 0.7, 0)), 0, 0.18, 0, carryBoxGroup);
  carryBoxGroup.visible = false;

  const carryCoffeeGroup = new THREE.Group();
  const cupBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.08, 0.06, 0.2, 10)),
    trackMat(mat(0xf5f5f5, 0.4, 0))
  );
  cupBody.position.set(0, 0.1, 0);
  carryCoffeeGroup.add(cupBody);
  const cupSleeve = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.075, 0.067, 0.08, 10)),
    trackMat(mat(0x8a5228, 0.85, 0))
  );
  cupSleeve.position.set(0, 0.1, 0);
  carryCoffeeGroup.add(cupSleeve);
  const cupLid = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.086, 0.086, 0.03, 10)),
    trackMat(mat(0x1d1f21, 0.5, 0))
  );
  cupLid.position.set(0, 0.21, 0);
  carryCoffeeGroup.add(cupLid);
  carryCoffeeGroup.position.set(0.24, 0.98, 0.44);
  carryCoffeeGroup.visible = false;
  player.add(carryCoffeeGroup);

  // Mop tool for cleaner job
  const mopGroup = new THREE.Group();
  const mopPole = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 1.55, 8)),
    trackMat(mat(0xc99352, 0.65, 0.05))
  );
  mopPole.position.set(0, 0.78, 0);
  mopPole.rotation.x = 0.3;
  mopGroup.add(mopPole);
  const mopCollar = box(0.12, 0.1, 0.12, trackMat(mat(0x1b7ea8, 0.45, 0.2)), 0, 0.14, 0.2, mopGroup);
  mopCollar.rotation.x = 0.3;
  const mopHead = box(0.58, 0.1, 0.24, trackMat(mat(0xdce8ee, 0.92, 0)), 0, 0.05, 0.22, mopGroup);
  mopGroup.position.set(0.22, 0.06, 0.7);
  mopGroup.visible = false;
  player.add(mopGroup);

  // ---------------- First-Person Driving Cockpit ----------------
  const cockpitRig = new THREE.Group();
  const cockpitDashMat = trackMat(mat(0x1e2228, 0.72, 0.15));
  const cockpitHoodMat = trackMat(mat(0xc4121a, 0.25, 0.42));
  const cockpitTrimMat = trackMat(mat(0x3a4048, 0.45, 0.55));
  // Lower dashboard shelf
  box(1.9, 0.36, 0.55, cockpitDashMat, 0, -0.5, -0.78, cockpitRig);
  // Subtle speedometer glowing strip
  box(0.42, 0.07, 0.03, trackMat(new THREE.MeshBasicMaterial({ color: 0x3ef0d0 })), -0.32, -0.31, -0.54, cockpitRig);
  // Visible hood matching car paint color!
  box(1.72, 0.08, 1.35, cockpitHoodMat, 0, -0.45, -1.62, cockpitRig);
  // Windshield A-pillars
  const leftPillar = box(0.08, 0.95, 0.09, cockpitDashMat, -0.82, 0.1, -0.78, cockpitRig);
  leftPillar.rotation.z = -0.18;
  const rightPillar = box(0.08, 0.95, 0.09, cockpitDashMat, 0.82, 0.1, -0.78, cockpitRig);
  rightPillar.rotation.z = 0.18;
  // Rotating steering wheel
  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(-0.34, -0.34, -0.52);
  steeringWheel.rotation.x = -0.35;
  const swRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.16, 0.022, 8, 20)), cockpitTrimMat);
  steeringWheel.add(swRing);
  box(0.3, 0.025, 0.02, cockpitTrimMat, 0, 0, 0, steeringWheel);
  box(0.025, 0.16, 0.02, cockpitTrimMat, 0, -0.07, 0, steeringWheel);
  cockpitRig.add(steeringWheel);
  cockpitRig.visible = false;
  camera.add(cockpitRig);

  // ---------------- Weapons (3rd & 1st person) ----------------
  const aim = new THREE.Group();
  aim.position.set(0, 1.24, 0);
  player.add(aim);

  const gunDark = trackMat(mat(0x1d2126, 0.35, 0.72));
  const gunGrey = trackMat(mat(0x3a4149, 0.42, 0.55));
  const wood = trackMat(mat(0x7a5434, 0.78, 0));
  const steel = trackMat(mat(0xdce4ea, 0.18, 0.92));
  const flashGeo = trackGeo(new THREE.SphereGeometry(0.11, 8, 6));
  const flashMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffd46b }));

  function mkGun(
    parts: Array<[number, number, number, THREE.Material, number, number, number]>,
    flashZ: number,
    parent: THREE.Object3D = aim
  ) {
    const g = new THREE.Group();
    for (const p of parts) box(p[0], p[1], p[2], p[3], p[4], p[5], p[6], g);
    const f = new THREE.Mesh(flashGeo, flashMat);
    f.position.set(0, 0.025, flashZ);
    f.scale.set(1, 1, 1.5);
    f.visible = false;
    g.add(f);
    g.visible = false;
    parent.add(g);
    return { g, f };
  }

  const models: Record<WeaponId, { g: THREE.Group; f: THREE.Mesh }> = {
    glock: mkGun(
      [
        [0.08, 0.1, 0.36, gunDark, 0, 0.02, 0.52],
        [0.05, 0.05, 0.1, gunGrey, 0, 0.02, 0.73],
        [0.07, 0.2, 0.1, gunGrey, 0, -0.08, 0.4],
      ],
      0.82
    ),
    m4: mkGun(
      [
        [0.07, 0.14, 0.26, gunGrey, 0, 0, 0.1],
        [0.08, 0.12, 0.58, gunDark, 0, 0.02, 0.52],
        [0.09, 0.1, 0.38, gunGrey, 0, 0.015, 0.98],
        [0.035, 0.035, 0.24, gunDark, 0, 0.025, 1.28],
        [0.07, 0.24, 0.1, gunDark, 0, -0.16, 0.62],
        [0.06, 0.17, 0.09, gunGrey, 0, -0.11, 0.38],
        [0.04, 0.06, 0.09, gunDark, 0, 0.1, 0.66],
      ],
      1.42
    ),
    shotgun: mkGun(
      [
        [0.07, 0.14, 0.3, wood, 0, -0.01, 0.05],
        [0.08, 0.12, 0.42, gunDark, 0, 0.025, 0.44],
        [0.055, 0.055, 0.8, gunDark, 0, 0.04, 1.04],
        [0.09, 0.085, 0.28, wood, 0, -0.02, 0.8],
        [0.04, 0.04, 0.72, gunGrey, 0, -0.025, 1.0],
      ],
      1.52
    ),
    knife: mkGun(
      [
        [0.05, 0.06, 0.2, wood, 0, 0, 0.08],
        [0.04, 0.13, 0.035, gunGrey, 0, 0, 0.2],
        [0.02, 0.09, 0.44, steel, 0, 0.01, 0.44],
      ],
      0,
      arms[1]
    ),
  };
  models.knife.g.position.set(0, -0.45, 0.03);
  models.knife.g.rotation.set(0.08, 0, 0);

  const fpRig = new THREE.Group();
  fpRig.position.set(0.24, -0.22, -0.46);
  camera.add(fpRig);
  const fpModels: Record<WeaponId, { g: THREE.Group; f: THREE.Mesh }> = {
    glock: mkGun(
      [
        [0.075, 0.095, 0.38, gunDark, 0, 0, -0.05],
        [0.045, 0.045, 0.12, gunGrey, 0, 0, -0.28],
        [0.065, 0.18, 0.1, gunGrey, 0, -0.1, 0.08],
      ],
      -0.36,
      fpRig
    ),
    m4: mkGun(
      [
        [0.08, 0.11, 0.56, gunDark, 0, 0.02, -0.12],
        [0.075, 0.09, 0.36, gunGrey, 0, 0.01, -0.45],
        [0.032, 0.032, 0.28, gunDark, 0, 0.02, -0.74],
        [0.05, 0.065, 0.08, gunDark, 0, 0.1, -0.06],
      ],
      -0.9,
      fpRig
    ),
    shotgun: mkGun(
      [
        [0.08, 0.11, 0.42, gunDark, 0, 0.01, -0.08],
        [0.055, 0.055, 0.72, gunDark, 0, 0.03, -0.48],
        [0.095, 0.085, 0.26, wood, 0, -0.03, -0.34],
      ],
      -0.88,
      fpRig
    ),
    knife: mkGun(
      [
        [0.045, 0.055, 0.18, wood, 0.04, -0.04, 0.06],
        [0.035, 0.12, 0.03, gunGrey, 0.04, -0.03, -0.05],
        [0.018, 0.085, 0.42, steel, 0.04, -0.02, -0.28],
      ],
      0,
      fpRig
    ),
  };

  // First-person carried box / coffee cup / mop
  const fpBox = box(0.46, 0.32, 0.34, carryBoxMat, 0, -0.34, -0.58, camera);
  fpBox.visible = false;
  const fpCoffee = new THREE.Group();
  fpCoffee.position.set(0.24, -0.24, -0.45);
  const fpc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.05, 0.16, 10)), trackMat(mat(0xf5f5f5, 0.4)));
  fpCoffee.add(fpc);
  fpCoffee.visible = false;
  camera.add(fpCoffee);

  const slashGeo = trackGeo(new THREE.RingGeometry(0.55, 1.25, 22, 1, -0.95, 1.9));
  const slashMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xeef8ff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const slashArc = new THREE.Mesh(slashGeo, slashMat);
  slashArc.position.set(0, 1.15, 0.62);
  slashArc.rotation.x = -Math.PI / 2 + 0.35;
  slashArc.visible = false;
  player.add(slashArc);

  // ---------------- Detailed Vehicles (Sedan, Sportcars, Truck) ----------------
  const cars: Car[] = [];
  const carGeo: Record<string, { body: THREE.BufferGeometry; glass: THREE.BufferGeometry }> = {};
  const PROF: Record<
    CarStyle,
    { w: number; len: number; wheelR: number; maxSpeed: number; accel: number; body: number[][]; glass: number[][] }
  > = {
    ferrari: {
      w: 2.04,
      len: 2.3,
      wheelR: 0.39,
      maxSpeed: 35,
      accel: 26,
      body: [
        [-2.25, 0.28],
        [-2.25, 0.72],
        [-2.05, 0.88],
        [-1.35, 0.96],
        [-0.65, 1.24],
        [0.32, 1.24],
        [0.98, 0.88],
        [1.85, 0.72],
        [2.28, 0.56],
        [2.28, 0.28],
      ],
      glass: [
        [-0.98, 0.95],
        [-0.55, 1.2],
        [0.3, 1.2],
        [0.9, 0.9],
      ],
    },
    lambo: {
      w: 2.12,
      len: 2.32,
      wheelR: 0.39,
      maxSpeed: 33,
      accel: 24,
      body: [
        [-2.26, 0.26],
        [-2.26, 0.68],
        [-1.95, 0.84],
        [-1.2, 1.0],
        [-0.25, 1.13],
        [0.48, 1.12],
        [1.15, 0.78],
        [2.3, 0.5],
        [2.3, 0.26],
      ],
      glass: [
        [-0.52, 0.96],
        [-0.12, 1.09],
        [0.45, 1.08],
        [1.02, 0.81],
      ],
    },
    sedan: {
      w: 1.94,
      len: 2.18,
      wheelR: 0.39,
      maxSpeed: 21,
      accel: 13.5,
      body: [
        [-2.15, 0.32],
        [-2.15, 0.86],
        [-1.95, 1.0],
        [-1.52, 1.06],
        [-0.98, 1.54],
        [0.68, 1.54],
        [1.26, 1.06],
        [1.92, 0.96],
        [2.16, 0.78],
        [2.16, 0.32],
      ],
      glass: [
        [-0.9, 1.09],
        [-0.68, 1.49],
        [0.62, 1.49],
        [1.14, 1.09],
      ],
    },
    truck: {
      w: 2.25,
      len: 2.85,
      wheelR: 0.46,
      maxSpeed: 13.5,
      accel: 7.5,
      body: [
        [-2.8, 0.45],
        [-2.8, 1.0],
        [0.75, 1.0],
        [0.75, 2.05],
        [1.85, 2.05],
        [2.15, 1.35],
        [2.85, 1.2],
        [2.85, 0.45],
      ],
      glass: [
        [1.0, 1.35],
        [1.0, 1.95],
        [1.76, 1.95],
        [2.05, 1.35],
      ],
    },
    swat: {
      w: 2.38,
      len: 2.95,
      wheelR: 0.48,
      maxSpeed: 18.0,
      accel: 12.0,
      body: [
        [-2.95, 0.46],
        [-2.95, 2.38],
        [1.72, 2.38],
        [2.12, 1.62],
        [2.95, 1.46],
        [2.95, 0.46],
      ],
      glass: [
        [1.48, 1.56],
        [1.68, 2.22],
        [2.05, 1.68],
      ],
    },
  };

  function ext(pts: number[][], w: number, bevel = true) {
    const s = new THREE.Shape();
    pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: w,
      bevelEnabled: bevel,
      bevelThickness: bevel ? 0.06 : 0,
      bevelSize: bevel ? 0.04 : 0,
      bevelSegments: bevel ? 2 : 1,
    });
    g.rotateY(-Math.PI / 2);
    g.translate(w / 2, 0, 0);
    return trackGeo(g);
  }

  const tireGeoStd = trackGeo(new THREE.CylinderGeometry(0.39, 0.39, 0.3, 12));
  const tireGeoTruck = trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.36, 12));
  const rimGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.315, 8));
  const spokeGeo = trackGeo(new THREE.BoxGeometry(0.33, 0.42, 0.055));
  const swatDecalGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.56, 2.2));
  const exhaustGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.22, 7));
  const rubber = trackMat(mat(0x16191d, 0.88, 0.05));
  const chromeMat = trackMat(mat(0xdce3e8, 0.2, 0.88));
  const darkTrim = trackMat(mat(0x161b20, 0.55, 0.35));
  const cargoBoxMat = trackMat(mat(0xe6eaee, 0.58, 0.12));
  const glassM = trackMat(new THREE.MeshStandardMaterial({ color: 0x172b38, roughness: 0.1, metalness: 0.65 }));
  const headL = trackMat(new THREE.MeshBasicMaterial({ color: 0xfff5c4 }));
  const tailL = trackMat(new THREE.MeshBasicMaterial({ color: 0xe01a1a }));
  const plateMat = trackMat(mat(0xeef2f5, 0.6, 0.1));

  // Shared car headlight ground beam cone texture (additive glow, 0 cost during day!)
  const headlightTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const x = c.getContext('2d')!;
    // Twin forward headlight beams starting at bottom (car front) fanning upward (ahead)
    for (const bx of [40, 88]) {
      const g = x.createRadialGradient(bx, 118, 2, bx, 64, 72);
      g.addColorStop(0.0, 'rgba(255, 250, 215, 0.95)');
      g.addColorStop(0.35, 'rgba(255, 240, 180, 0.48)');
      g.addColorStop(0.75, 'rgba(255, 232, 160, 0.12)');
      g.addColorStop(1.0, 'rgba(255, 224, 140, 0.0)');
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(bx - 12, 126);
      x.lineTo(bx - 42, 0);
      x.lineTo(bx + 42, 0);
      x.lineTo(bx + 12, 126);
      x.closePath();
      x.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    disposables.push(t);
    return t;
  })();
  const headlightBeamMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: headlightTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const headlightBeamGeo = trackGeo(new THREE.PlaneGeometry(4.2, 10.5));
  headlightBeamGeo.rotateX(-Math.PI / 2);
  headlightBeamGeo.rotateY(Math.PI);

  // Single dynamic headlight illuminating objects straight ahead of the player's car at night
  const carHeadLight = new THREE.PointLight(0xfff0c2, 0, 30, 1.35);
  carHeadLight.visible = false;
  scene.add(carHeadLight);

  const swatLabelTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const x = c.getContext('2d')!;
    x.fillStyle = '#121923';
    x.fillRect(0, 0, 256, 64);
    x.strokeStyle = '#3876e8';
    x.lineWidth = 4;
    x.strokeRect(2, 2, 252, 60);
    x.fillStyle = '#f5f8fc';
    x.font = 'bold 40px Arial';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText('S.W.A.T.', 128, 34);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    disposables.push(t);
    return t;
  })();
  const swatLabelMat = trackMat(new THREE.MeshBasicMaterial({ map: swatLabelTex }));

  function makeCar(
    x: number,
    z: number,
    color: number,
    style: CarStyle = 'sedan',
    police = false,
    traffic = false,
    ang = 0,
    swat = false
  ): Car {
    const P = PROF[style];
    if (!carGeo[style]) {
      carGeo[style] = { body: ext(P.body, P.w, true), glass: ext(P.glass, P.w + 0.07, false) };
    }
    const g = new THREE.Group();
    const paintMat = trackMat(mat(color, swat ? 0.45 : 0.22, swat ? 0.35 : 0.44));
    const b = new THREE.Mesh(carGeo[style].body, paintMat);
    b.castShadow = !traffic;
    b.receiveShadow = !traffic;
    g.add(b);
    g.add(new THREE.Mesh(carGeo[style].glass, glassM));

    if (style === 'truck') {
      box(P.w + 0.08, 1.82, 3.45, cargoBoxMat, 0, 1.92, -1.02, g);
      box(P.w + 0.12, 0.22, 3.4, paintMat, 0, 1.75, -1.02, g);
      box(P.w - 0.18, 1.56, 0.08, darkTrim, 0, 1.86, -2.74, g);
    }

    if (style === 'swat') {
      // Heavy armored side skirts, running boards & tactical roof hatch
      box(P.w + 0.22, 0.2, 4.2, darkTrim, 0, 0.62, -0.35, g);
      box(P.w + 0.14, 0.16, 4.6, trackMat(mat(0x2856a8, 0.38, 0.4)), 0, 1.32, -0.55, g);
      box(1.1, 0.18, 1.1, darkTrim, 0, 2.48, -0.9, g);
      // Armored rear double doors
      box(P.w - 0.24, 1.62, 0.1, darkTrim, 0, 1.46, -2.96, g);
      box(0.06, 1.62, 0.14, chromeMat, 0, 1.46, -2.98, g);
      // Side SWAT decals
      for (const sx of [-1, 1]) {
        const dec = new THREE.Mesh(swatDecalGeo, swatLabelMat);
        dec.position.set(sx * (P.w / 2 + 0.08), 1.78, -0.8);
        g.add(dec);
        // Armor slit windows
        box(0.08, 0.28, 0.72, darkTrim, sx * (P.w / 2 + 0.08), 1.98, 0.55, g);
        box(0.08, 0.28, 0.72, darkTrim, sx * (P.w / 2 + 0.08), 1.98, -2.15, g);
      }
      // Heavy front steel ram bumper
      box(P.w + 0.16, 0.44, 0.28, darkTrim, 0, 0.68, P.len + 0.16, g);
    }

    const isHeavy = style === 'truck' || style === 'swat';
    box(P.w * 0.92, 0.14, 0.12, darkTrim, 0, 0.36, P.len - 0.04, g);
    box(P.w * 0.44, 0.16, 0.06, darkTrim, 0, isHeavy ? 0.78 : 0.52, P.len + 0.03, g);
    for (const sx of [-1, 1]) {
      box(0.42, 0.15, 0.09, headL, sx * (P.w * 0.33), isHeavy ? 0.96 : 0.62, P.len - 0.03, g);
      box(0.46, 0.13, 0.09, tailL, sx * (P.w * 0.32), isHeavy ? 0.72 : 0.72, -P.len + 0.02, g);
      box(0.18, 0.09, 0.12, paintMat, sx * (P.w / 2 + 0.11), isHeavy ? 1.56 : 0.96, isHeavy ? 1.5 : 0.78, g);
      if (!isHeavy && !traffic) {
        box(0.05, 0.04, 0.24, chromeMat, sx * (P.w / 2 + 0.05), 0.82, -0.05, g);
      }
      if (!traffic) {
        const ex = new THREE.Mesh(exhaustGeo, chromeMat);
        ex.rotation.x = Math.PI / 2;
        ex.position.set(sx * 0.48, 0.34, -P.len - 0.04);
        g.add(ex);
      }
    }
    box(P.w * 0.88, 0.16, 0.14, darkTrim, 0, 0.35, -P.len + 0.02, g);
    box(0.52, 0.13, 0.05, plateMat, 0, 0.52, -P.len - 0.01, g);
    box(0.52, 0.12, 0.05, plateMat, 0, 0.42, P.len + 0.05, g);

    const wheels: WheelUnit[] = [];
    const useTireGeo = isHeavy ? tireGeoTruck : tireGeoStd;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const pivot = new THREE.Group();
        pivot.position.set(sx * (P.w / 2 + 0.02), P.wheelR, sz * (P.len - (isHeavy ? 1.05 : 0.84)));
        const spinGroup = new THREE.Group();
        pivot.add(spinGroup);

        const tire = new THREE.Mesh(useTireGeo, rubber);
        tire.rotation.z = Math.PI / 2;
        spinGroup.add(tire);

        const rim = new THREE.Mesh(rimGeo, chromeMat);
        rim.rotation.z = Math.PI / 2;
        rim.scale.setScalar(isHeavy ? 1.15 : 1);
        spinGroup.add(rim);

        if (!traffic) {
          const sp1 = new THREE.Mesh(spokeGeo, darkTrim);
          spinGroup.add(sp1);
          const sp2 = new THREE.Mesh(spokeGeo, darkTrim);
          sp2.rotation.x = Math.PI / 2;
          spinGroup.add(sp2);
        }

        g.add(pivot);
        wheels.push({ pivot, spinGroup, tire, baseY: P.wheelR, side: sx, flat: false });
      }
    }

    if (style === 'ferrari' || style === 'lambo') {
      box(P.w * 0.92, 0.075, 0.44, darkTrim, 0, 1.18, -P.len + 0.18, g);
      for (const sx of [-1, 1]) {
        box(0.06, 0.28, 0.12, darkTrim, sx * 0.62, 1.0, -P.len + 0.2, g);
        box(0.09, 0.24, 0.68, darkTrim, sx * (P.w / 2 + 0.03), 0.56, -0.45, g);
      }
      box(P.w * 0.96, 0.06, 0.22, darkTrim, 0, 0.26, P.len + 0.04, g);
    }

    let redLight: THREE.Mesh | undefined;
    let blueLight: THREE.Mesh | undefined;
    if (police) {
      const barY = swat ? 2.48 : 1.62;
      const barZ = swat ? 0.95 : -0.05;
      if (!swat) {
        box(1.1, 0.36, 0.1, darkTrim, 0, 0.54, P.len + 0.12, g);
        box(0.09, 0.52, 0.16, darkTrim, -0.44, 0.54, P.len + 0.08, g);
        box(0.09, 0.52, 0.16, darkTrim, 0.44, 0.54, P.len + 0.08, g);
        box(P.w + 0.1, 0.18, 2.35, trackMat(mat(0x1d4ea8, 0.35, 0.3)), 0, 0.72, 0, g);
      }
      box(swat ? 1.38 : 0.96, 0.12, 0.32, darkTrim, 0, barY, barZ, g);
      redLight = box(swat ? 0.52 : 0.38, 0.16, 0.24, trackMat(new THREE.MeshBasicMaterial({ color: 0xff2b2b })), swat ? -0.34 : -0.25, barY + 0.12, barZ, g);
      blueLight = box(swat ? 0.52 : 0.38, 0.16, 0.24, trackMat(new THREE.MeshBasicMaterial({ color: 0x2a88ff })), swat ? 0.34 : 0.25, barY + 0.12, barZ, g);
    }

    const headlightBeam = new THREE.Mesh(headlightBeamGeo, headlightBeamMat);
    headlightBeam.position.set(0, 0.16, P.len + 5.05);
    headlightBeam.visible = false;
    g.add(headlightBeam);

    g.position.set(x, 0, z);
    g.rotation.y = ang;
    scene.add(g);
    const c: Car = {
      g,
      paintMat,
      x,
      z,
      a: ang,
      speed: traffic ? Math.min(10.0, P.maxSpeed * 0.65) : 0,
      baseSpeed: traffic ? Math.min(10.0, P.maxSpeed * 0.65) : 0,
      maxSpeed: P.maxSpeed,
      accel: P.accel,
      color,
      style,
      police,
      swat,
      traffic,
      looted: false,
      wheels,
      redLight,
      blueLight,
      headlightBeam,
      hp: swat ? 260 : police ? 115 : style === 'truck' ? 160 : 100,
      disabled: false,
      copsDeployed: false,
      spinVel: 0,
      stopPauseT: 0,
      driftSmokeT: 0,
    };
    cars.push(c);
    return c;
  }

  function flatTireCount(c: Car) {
    let cnt = 0;
    for (const w of c.wheels) if (w.flat) cnt++;
    return cnt;
  }

  // ---------------- Textures & Upgraded City Props ----------------
  const facadeTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const x = c.getContext('2d')!;
    x.fillStyle = '#e6e0d6';
    x.fillRect(0, 0, 256, 256);
    for (let y = 12; y < 250; y += 46) {
      x.fillStyle = 'rgba(0,0,0,0.06)';
      x.fillRect(0, y - 4, 256, 3);
      for (let xx = 12; xx < 250; xx += 42) {
        x.fillStyle = '#253d4b';
        x.fillRect(xx, y, 25, 30);
        x.fillStyle = Math.random() < 0.25 ? 'rgba(255,228,168,0.8)' : 'rgba(162,208,224,0.82)';
        x.fillRect(xx + 3, y + 3, 19, 24);
        x.fillStyle = 'rgba(255,255,255,0.22)';
        x.fillRect(xx + 4, y + 4, 5, 20);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    disposables.push(t);
    return t;
  })();

  // Warm window glow texture for realistic night skyline
  const facadeNightTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const x = c.getContext('2d')!;
    x.fillStyle = '#000000';
    x.fillRect(0, 0, 256, 256);
    for (let y = 12; y < 250; y += 46) {
      for (let xx = 12; xx < 250; xx += 42) {
        if (Math.random() < 0.42) {
          x.fillStyle = Math.random() < 0.7 ? '#ffd27a' : '#bfe3ff';
          x.fillRect(xx + 3, y + 3, 19, 24);
        }
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    disposables.push(t);
    return t;
  })();

  const tileTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const x = c.getContext('2d')!;
    x.fillStyle = '#e3eef0';
    x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#cfe0e5';
    for (let y = 0; y < 256; y += 64) {
      for (let xx = 0; xx < 256; xx += 64) {
        if (((xx + y) / 64) % 2 === 0) x.fillRect(xx, y, 64, 64);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    disposables.push(t);
    return t;
  })();

  const signTex = (text: string, bg: string, fg: string, sub?: string) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 80;
    const x = c.getContext('2d')!;
    x.fillStyle = bg;
    x.fillRect(0, 0, 256, 80);
    x.strokeStyle = fg;
    x.lineWidth = 3;
    x.strokeRect(4, 4, 248, 72);
    x.fillStyle = fg;
    x.font = sub ? 'bold 30px Arial' : 'bold 38px Arial';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(text, 128, sub ? 30 : 42);
    if (sub) {
      x.font = 'bold 18px Arial';
      x.fillText(sub, 128, 59);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    disposables.push(t);
    return t;
  };

  const signM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('МАГАЗИН', '#e6bc43', '#1b1b1b') }));
  const cashM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('КАССА', '#2f7d4f', '#ffffff') }));
  const paintSignM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('ПОКРАСКА', '#8c33cc', '#ffffff', 'ЦВЕТ + ШИНЫ • $80') }));
  const prisonSignM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('ТЮРЬМА', '#32383f', '#f0f4f8', 'ИЗОЛЯТОР') }));
  const hospitalSignM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('БОЛЬНИЦА', '#e8edf2', '#c8202c', 'СКОРАЯ ПОМОЩЬ +') }));
  const clothesSignM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('ОДЕЖДА', '#1c1f26', '#f2e8cf', 'БУТИК • [E]') }));
  const houseSignM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('ДОМ', '#2c4a3e', '#f5f2e6', `ПРОДАЖА • $${HOUSE_PRICE}`) }));
  const houseOwnedSignM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('МОЙ ДОМ', '#1e6b4a', '#ffe680', 'ОТДЫХ • СЕЙФ [E]') }));
  const contactSignM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('СВЯЗНОЙ', '#231d19', '#ffbb33', 'АНОНИМ • [E]') }));

  const cleanerSignM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('УБОРКА', '#1698b3', '#ffffff', 'РАБОТА • $50/ЛУЖА') }));
  const loaderSignM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('СКЛАД', '#d96f16', '#ffffff', 'ГРУЗЧИК • $65/ЯЩИК') }));
  const baristaSignM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('КАФЕ', '#1e6b4a', '#ffffff', 'БАРИСТА • $60/КОФЕ') }));
  const shiftSignM = trackMat(new THREE.MeshBasicMaterial({ map: signTex('СМЕНА', '#243a47', '#ffe27a', 'ФОРМА [E]') }));

  // Deep black American roads with crisp golden-yellow center dashes & bright white zebras
  const roadMat = trackMat(new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.84, metalness: 0.04 }));
  const yellow = trackMat(mat(0xf2be22, 0.62, 0));
  const whitePaint = trackMat(mat(0xf7f9fb, 0.68, 0));
  for (let i = -N; i <= N; i++) {
    const q = i * STEP;
    const r1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8, 0.08, LIM * 2 + 40)), roadMat);
    r1.position.set(q, 0.04, 0);
    r1.receiveShadow = true;
    scene.add(r1);
    const r2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(LIM * 2 + 40, 0.08, 8)), roadMat);
    r2.position.set(0, 0.045, q);
    r2.receiveShadow = true;
    scene.add(r2);
  }

  // Dashes + Zebra crosswalks at intersections
  const dashes: Array<[number, number, number, number]> = [];
  const zebras: Array<[number, number, number, number]> = [];
  for (let i = -N; i <= N; i++) {
    const q = i * STEP;
    for (let p = -LIM; p <= LIM; p += 6) {
      const m = ((p % STEP) + STEP) % STEP;
      if (m > 5 && m < STEP - 5) {
        dashes.push([q, p, 0.16, 2.5]);
        dashes.push([p, q, 2.5, 0.16]);
      }
    }
    for (let j = -N; j <= N; j++) {
      if (Math.abs(i) > 4 || Math.abs(j) > 4) continue;
      const r = j * STEP;
      for (let s = -2.6; s <= 2.7; s += 1.3) {
        zebras.push([q + s, r + 5.2, 0.58, 2.1]);
        zebras.push([q + s, r - 5.2, 0.58, 2.1]);
        zebras.push([q + 5.2, r + s, 2.1, 0.58]);
        zebras.push([q - 5.2, r + s, 2.1, 0.58]);
      }
    }
  }
  const dashM = new THREE.InstancedMesh(unit, yellow, dashes.length);
  dashes.forEach((d, i) => placeInst(dashM, i, d[0], 0.1, d[1], d[2], 0.025, d[3]));
  dashM.computeBoundingSphere();
  scene.add(dashM);

  const zebraM = new THREE.InstancedMesh(unit, whitePaint, zebras.length);
  zebras.forEach((z, i) => placeInst(zebraM, i, z[0], 0.098, z[1], z[2], 0.02, z[3]));
  zebraM.computeBoundingSphere();
  scene.add(zebraM);

  // Streetlamps at intersections
  const lampSpots: Array<[number, number]> = [];
  for (let i = -3; i <= 3; i++) {
    for (let j = -3; j <= 3; j++) {
      lampSpots.push([i * STEP + 4.8, j * STEP + 4.8]);
      lampSpots.push([i * STEP - 4.8, j * STEP - 4.8]);
    }
  }
  const lampPoleMat = trackMat(mat(0x232930, 0.42, 0.65));
  const lampGlobeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xd8d1be }));
  const lampPoles = new THREE.InstancedMesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 5.2, 6)), lampPoleMat, lampSpots.length);
  const lampGlobes = new THREE.InstancedMesh(trackGeo(new THREE.SphereGeometry(0.24, 8, 6)), lampGlobeMat, lampSpots.length);
  lampSpots.forEach((s, i) => {
    placeInst(lampPoles, i, s[0], 2.6, s[1], 1, 1, 1);
    placeInst(lampGlobes, i, s[0], 5.3, s[1], 1, 1, 1);
  });
  lampPoles.computeBoundingSphere();
  lampGlobes.computeBoundingSphere();
  scene.add(lampPoles, lampGlobes);

  // Soft warm additive ground light-pool decals under every streetlamp (1 draw call!)
  const lampPoolTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const x = c.getContext('2d')!;
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0.0, 'rgba(255, 224, 150, 0.95)');
    g.addColorStop(0.32, 'rgba(255, 198, 102, 0.55)');
    g.addColorStop(0.68, 'rgba(255, 170, 72, 0.16)');
    g.addColorStop(1.0, 'rgba(255, 160, 60, 0.0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    disposables.push(t);
    return t;
  })();
  const lampPoolMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: lampPoolTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const lampPoolGeo = trackGeo(new THREE.PlaneGeometry(13.5, 13.5));
  lampPoolGeo.rotateX(-Math.PI / 2);
  const lampPoolIM = new THREE.InstancedMesh(lampPoolGeo, lampPoolMat, lampSpots.length);
  lampSpots.forEach((s, i) => placeInst(lampPoolIM, i, s[0], 0.145, s[1], 1, 1, 1));
  lampPoolIM.computeBoundingSphere();
  lampPoolIM.visible = false;
  scene.add(lampPoolIM);

  // 3 reusable real PointLights that snap to the 3 nearest streetlamps at night (low FPS cost, real car/player illumination!)
  const nightLampLights = [0, 1, 2].map(() => {
    const pl = new THREE.PointLight(0xffcb72, 0, 24, 1.5);
    pl.visible = false;
    scene.add(pl);
    return pl;
  });
  let lampSnapTimer = 0;
  const _lampDayCol = new THREE.Color(0xd2cab4);
  const _lampNightCol = new THREE.Color(0xfff0aa);

  // Traffic lights (INSTANCED: ~15 draw calls instead of 1,764!)
  const TRAFFIC_CYCLE = 14.0;
  function getIntersectionPhase(ix: number, iz: number, tSec: number): { x: 'g' | 'y' | 'r'; z: 'g' | 'y' | 'r' } {
    const offset = (((ix + iz) % 2) + 2) % 2 === 0 ? 0 : TRAFFIC_CYCLE / 2;
    const p = ((tSec + offset) % TRAFFIC_CYCLE + TRAFFIC_CYCLE) % TRAFFIC_CYCLE;
    if (p < 5.5) return { x: 'g', z: 'r' };
    if (p < 7.0) return { x: 'y', z: 'r' };
    if (p < 12.5) return { x: 'r', z: 'g' };
    return { x: 'r', z: 'y' };
  }

  const tlMats = [0, 1].map(() => ({
    xr: trackMat(new THREE.MeshBasicMaterial({ color: 0x3b1212 })),
    xy: trackMat(new THREE.MeshBasicMaterial({ color: 0x3b3112 })),
    xg: trackMat(new THREE.MeshBasicMaterial({ color: 0x123b1e })),
    zr: trackMat(new THREE.MeshBasicMaterial({ color: 0x3b1212 })),
    zy: trackMat(new THREE.MeshBasicMaterial({ color: 0x3b3112 })),
    zg: trackMat(new THREE.MeshBasicMaterial({ color: 0x123b1e })),
  }));
  const tlHousingMat = trackMat(mat(0x1b2026, 0.55, 0.4));
  const tlPoleGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 5.4, 5));
  const tlArmGeo = trackGeo(new THREE.BoxGeometry(2.6, 0.12, 0.12));
  const tlBoxGeo = trackGeo(new THREE.BoxGeometry(0.36, 1.05, 0.34));
  const tlBulbGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.16, 0.16));

  const tlAllCount = 7 * 7 * 4;
  const tlPoleIM = new THREE.InstancedMesh(tlPoleGeo, lampPoleMat, tlAllCount);
  const tlArmIM = new THREE.InstancedMesh(tlArmGeo, lampPoleMat, tlAllCount);
  const tlBoxIM = new THREE.InstancedMesh(tlBoxGeo, tlHousingMat, tlAllCount);
  const tlBulbLists: Array<Array<[number, number, number]>> = Array.from({ length: 12 }, () => []);
  // mapping: grpIdx*6 + (axis==='x'?0:3) + (0=r,1=y,2=g)

  let tlIdx = 0;
  for (let i = -3; i <= 3; i++) {
    for (let j = -3; j <= 3; j++) {
      const ix = i * STEP;
      const iz = j * STEP;
      const grpIdx = (((i + j) % 2) + 2) % 2;
      for (const cfg of [
        { px: ix + 4.9, pz: iz - 4.9, armDx: -1.2, armDz: 0, axis: 'z' as const },
        { px: ix - 4.9, pz: iz + 4.9, armDx: 1.2, armDz: 0, axis: 'z' as const },
        { px: ix + 4.9, pz: iz + 4.9, armDx: 0, armDz: -1.2, axis: 'x' as const },
        { px: ix - 4.9, pz: iz - 4.9, armDx: 0, armDz: 1.2, axis: 'x' as const },
      ]) {
        const ry = cfg.axis === 'x' ? Math.PI / 2 : 0;
        placeInst(tlPoleIM, tlIdx, cfg.px, 2.7, cfg.pz, 1, 1, 1, 0);
        placeInst(tlArmIM, tlIdx, cfg.px + cfg.armDx * 0.5, 5.15, cfg.pz + cfg.armDz * 0.5, 1, 1, 1, ry);
        placeInst(tlBoxIM, tlIdx, cfg.px + cfg.armDx, 4.95, cfg.pz + cfg.armDz, 1, 1, 1, ry);
        tlIdx++;
        const baseSlot = grpIdx * 6 + (cfg.axis === 'x' ? 0 : 3);
        const faceOffset = 0.17;
        for (const side of [-1, 1]) {
          const ox = cfg.px + (cfg.axis === 'x' ? cfg.armDx + side * faceOffset : cfg.armDx);
          const oz = cfg.pz + (cfg.axis === 'x' ? cfg.armDz : cfg.armDz + side * faceOffset);
          tlBulbLists[baseSlot + 0].push([ox, 5.28, oz]);
          tlBulbLists[baseSlot + 1].push([ox, 4.95, oz]);
          tlBulbLists[baseSlot + 2].push([ox, 4.62, oz]);
        }
      }
    }
  }
  tlPoleIM.computeBoundingSphere();
  tlArmIM.computeBoundingSphere();
  tlBoxIM.computeBoundingSphere();
  scene.add(tlPoleIM, tlArmIM, tlBoxIM);
  const tlMatFlat = [
    tlMats[0].xr, tlMats[0].xy, tlMats[0].xg,
    tlMats[0].zr, tlMats[0].zy, tlMats[0].zg,
    tlMats[1].xr, tlMats[1].xy, tlMats[1].xg,
    tlMats[1].zr, tlMats[1].zy, tlMats[1].zg,
  ];
  for (let s = 0; s < 12; s++) {
    const arr = tlBulbLists[s];
    const bm = new THREE.InstancedMesh(tlBulbGeo, tlMatFlat[s], arr.length);
    for (let k = 0; k < arr.length; k++) placeInst(bm, k, arr[k][0], arr[k][1], arr[k][2], 1, 1, 1);
    bm.computeBoundingSphere();
    scene.add(bm);
  }

  let lastTlKey = '';
  function updateTrafficLightVisuals(tSec: number) {
    const p0 = getIntersectionPhase(0, 0, tSec);
    const p1 = getIntersectionPhase(1, 0, tSec);
    const key = p0.x + p0.z + p1.x + p1.z;
    if (key === lastTlKey) return;
    lastTlKey = key;
    for (let gi = 0; gi < 2; gi++) {
      const ph = gi === 0 ? p0 : p1;
      const m = tlMats[gi];
      m.xr.color.setHex(ph.x === 'r' ? 0xff2b2b : 0x3b1212);
      m.xy.color.setHex(ph.x === 'y' ? 0xffcc22 : 0x3b3112);
      m.xg.color.setHex(ph.x === 'g' ? 0x26ee6b : 0x123b1e);
      m.zr.color.setHex(ph.z === 'r' ? 0xff2b2b : 0x3b1212);
      m.zy.color.setHex(ph.z === 'y' ? 0xffcc22 : 0x3b3112);
      m.zg.color.setHex(ph.z === 'g' ? 0x26ee6b : 0x123b1e);
    }
  }

  // Key city blocks near spawn
  const SHOPB = [
    [0, 0],
    [-3, 2],
    [3, -2],
    [-5, -4],
    [4, 4],
    [-2, -5],
    [2, 5],
    [5, -5],
  ];
  const JOBB: Array<{ ix: number; iz: number; id: JobId }> = [
    { ix: -1, iz: -1, id: 'cleaner' },
    { ix: 0, iz: 1, id: 'loader' },
    { ix: 1, iz: 1, id: 'barista' },
  ];
  const PAINTB = [
    [1, 0],
    [-2, 2],
  ];
  const PRISON_BLOCK = [-2, -1]; // center (-45, -15)
  const PRISON_RELEASE = new THREE.Vector3(-45, 0, -2.6);
  const HOSPITAL_BLOCK = [2, -1]; // center (75, -15)
  const HOSPITAL_RELEASE = new THREE.Vector3(75, 0, -2.8);
  const CLOTHES_BLOCK = [1, -2]; // center (45, -45)
  const HOUSE_BLOCK = [-1, 1]; // center (-15, 45)
  const CONTACT_BLOCK = [-2, 0]; // center (-45, 15)
  const CONTACT_POS = { x: -45, z: 16.5 };
  const BOOST_DROP_POS = { x: -45, z: 45 };

  // Realistic American urban architecture palette (concrete, brick, sandstone, slate steel, limestone, granite, dark glass, taupe)
  const palette = ['#9e9e97', '#7b5448', '#ab9d87', '#616d78', '#b8b1a3', '#73777a', '#4d5b68', '#8d7f70'].map((c) => new THREE.Color(c));
  const slabs: Array<[number, number]> = [];
  const parkP: Array<[number, number]> = [];
  const lotP: Array<[number, number]> = [];
  const plazaP: Array<[number, number]> = [];
  const lines: Array<[number, number]> = [];
  const treeSpots: Array<[number, number]> = [];
  const benchSpots: Array<[number, number, number]> = [];
  const bl: Building[] = [];
  const lotInfo: Array<{ cx: number; cz: number; id: string }> = [];

  const R = (a: number, b: number) => a + Math.random() * (b - a);
  const addB = (x: number, z: number, w: number, d: number, h: number) => {
    const b = { x, z, w, d, h };
    bl.push(b);
    buildings.push(b);
  };
  const waterM = trackMat(new THREE.MeshStandardMaterial({ color: 0x4aa3d8, roughness: 0.12, metalness: 0.35 }));
  const stone = trackMat(mat(0x9a9a94, 0.85, 0));

  // Helper ring markers inside job sites (clean static rings, no pulsing)
  function makeFloorMarker(parent: THREE.Group, x: number, z: number, color: number, radius = 0.95) {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(radius - 0.14, radius, 24)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -4,
        })
      )
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.14, z);
    parent.add(ring);
    return ring;
  }

  function makeShop(cx: number, cz: number, id: number) {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz - 2);
    scene.add(g);
    const wm = trackMat(mat(0x9a633e, 0.82, 0));
    const roofM = trackMat(mat(0x3c515a, 0.72, 0.15));
    const floorM = trackMat(mat(0xd2c9b6, 0.85, 0));
    const woodM = trackMat(mat(0x7a5434, 0.78, 0));
    const darkM = trackMat(mat(0x1d2126, 0.4, 0.5));

    const roof = box(12.8, 0.3, 10.8, roofM, 0, 4.15, 0, g);
    box(12, 0.02, 10, floorM, 0, 0.105, 0, g);
    const walls: Array<[number, number, number, number, number, number]> = [
      [12, 4, 0.4, 0, 2, -5],
      [0.4, 4, 10, -6, 2, 0],
      [0.4, 4, 10, 6, 2, 0],
      [3.5, 4, 0.4, -4.25, 2, 5],
      [3.5, 4, 0.4, 4.25, 2, 5],
      [5, 1, 0.4, 0, 3.5, 5],
    ];
    for (const w of walls) {
      box(w[0], w[1], w[2], wm, w[3], w[4], w[5], g);
      if (w[1] === 4 && w[0] < 12.5) buildings.push({ x: cx + w[3], z: cz - 2 + w[5], w: w[0], d: w[2], h: 4 });
    }
    const sg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5, 0.9, 0.15)), signM);
    sg.position.set(0, 4.85, 5.1);
    g.add(sg);

    box(5.2, 1.05, 1, woodM, 0, 0.65, -1, g);
    box(5.4, 0.1, 1.2, trackMat(mat(0xcfcfcf, 0.3, 0.4)), 0, 1.22, -1, g);
    buildings.push({ x: cx, z: cz - 3, w: 5.2, d: 1.0, h: 1.2 });
    box(0.75, 0.3, 0.6, darkM, -1.2, 1.43, -1, g);
    const scr = box(0.6, 0.4, 0.06, trackMat(mat(0x2b8cff, 0.25, 0.1)), -1.2, 1.78, -1.25, g);
    scr.rotation.x = -0.25;
    box(0.35, 0.1, 0.3, trackMat(mat(0x2fbf6a)), -0.2, 1.32, -0.8, g);
    box(0.5, 0.12, 0.3, trackMat(mat(0xd9d9d9)), 1.3, 1.33, -0.9, g);
    const cs = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.6, 0.1)), cashM);
    cs.position.set(0, 3.2, -4.7);
    g.add(cs);

    const prod = [0xd04a3a, 0x3a7fd0, 0xe0c030, 0x4aa860, 0xd07fb0].map((c) => trackMat(mat(c, 0.6, 0.1)));
    for (const s of [-1, 1]) {
      box(0.6, 2.2, 5.2, woodM, s * 5.4, 1.2, 0.3, g);
      for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 4; k++) {
          box(0.35, 0.3, 0.4, prod[(r + k) % 5], s * 4.95, 0.55 + r * 0.65, -1.8 + k * 1.25, g);
        }
      }
    }
    box(2.6, 2.3, 0.8, trackMat(mat(0x9cd6e6, 0.2, 0.3)), -3.2, 1.3, -4.5, g);
    box(2.6, 2.3, 0.8, trackMat(mat(0x9cd6e6, 0.2, 0.3)), 3.2, 1.3, -4.5, g);

    box(0.25, 10, 0.25, trackMat(mat(0x444a50, 0.4, 0.6)), cx + 7.5, 5, cz + 7.5);
    const bc = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 1.1, 0.3)), signM);
    bc.position.set(cx + 7.5, 10.4, cz + 7.5);
    scene.add(bc);

    shops.push({ id, x: cx, z: cz - 2, robbed: false, inside: false, roof, wallMat: wm, respawn: 0 });
  }

  function makePaintShop(cx: number, cz: number) {
    const g = new THREE.Group();
    const pz = cz - 1;
    g.position.set(cx, 0, pz);
    scene.add(g);

    const wm = trackMat(mat(0x4e3566, 0.72, 0.1));
    const roofM = trackMat(mat(0x2f1f40, 0.62, 0.25));
    const floorM = trackMat(mat(0x3a3f46, 0.78, 0.1));
    const accentM = trackMat(mat(0xc05cff, 0.3, 0.3));
    const stripeM = trackMat(mat(0xffbe3d, 0.5, 0.1));

    const roof = box(14.8, 0.32, 13.0, roofM, 0, 4.6, 0, g);
    box(15.0, 0.2, 13.2, accentM, 0, 4.38, 0, g);
    box(14, 0.03, 12.2, floorM, 0, 0.12, 0, g);
    box(6.2, 0.04, 0.22, stripeM, 0, 0.135, -3.2, g);
    box(0.22, 0.04, 7.2, stripeM, -3.1, 0.135, 0.4, g);
    box(0.22, 0.04, 7.2, stripeM, 3.1, 0.135, 0.4, g);

    const walls: Array<[number, number, number, number, number, number]> = [
      [14, 4.4, 0.45, 0, 2.2, -6.1],
      [0.45, 4.4, 12.2, -7, 2.2, 0],
      [0.45, 4.4, 12.2, 7, 2.2, 0],
      [2.8, 4.4, 0.45, -5.6, 2.2, 6.1],
      [2.8, 4.4, 0.45, 5.6, 2.2, 6.1],
      [8.4, 0.9, 0.45, 0, 4.0, 6.1],
    ];
    for (const w of walls) {
      box(w[0], w[1], w[2], wm, w[3], w[4], w[5], g);
      if (w[1] > 2) buildings.push({ x: cx + w[3], z: pz + w[5], w: w[0], d: w[2], h: 4.4 });
    }
    const sg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 1.25, 0.2)), paintSignM);
    sg.position.set(0, 5.35, 6.28);
    g.add(sg);

    const canColors = [0xc91d26, 0xeec41a, 0x2467c9, 0x1e9b64, 0xe04a9a].map((c) => trackMat(mat(c, 0.35, 0.2)));
    for (let i = 0; i < 5; i++) {
      const can = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.7, 10)), canColors[i]);
      can.position.set(-4.5 + i * 2.2, 0.47, -5.2);
      can.castShadow = true;
      g.add(can);
    }

    box(0.28, 11.5, 0.28, trackMat(mat(0x3b2c4d, 0.4, 0.6)), cx - 7.8, 5.75, cz + 7.2);
    const bc = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 1.35, 0.32)), paintSignM);
    bc.position.set(cx - 7.8, 11.8, cz + 7.2);
    scene.add(bc);

    paintShops.push({ x: cx, z: pz, inside: false, roof, wallMat: wm });
  }

  // ---- Prison Building ("ТЮРЬМА") ----
  function makePrison(cx: number, cz: number) {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    scene.add(g);

    const concrete = trackMat(mat(0x5a6168, 0.9, 0.05));
    const darkSteel = trackMat(mat(0x282d33, 0.45, 0.75));
    // Courtyard slab
    box(19, 0.14, 19, trackMat(mat(0x6c7278, 0.92, 0)), 0, 0.07, 0, g);
    // Main cellblock
    box(13.5, 6.8, 8.5, concrete, 0, 3.4, -3.5, g);
    buildings.push({ x: cx, z: cz - 3.5, w: 13.5, d: 8.5, h: 6.8 });
    // Barred cell windows
    for (let wx = -5; wx <= 5; wx += 2.5) {
      box(1.5, 1.2, 0.16, darkSteel, wx, 4.6, 0.78, g);
      box(0.08, 1.2, 0.2, chromeMat, wx - 0.35, 4.6, 0.8, g);
      box(0.08, 1.2, 0.2, chromeMat, wx + 0.35, 4.6, 0.8, g);
    }
    // Perimeter walls + front barred gate
    box(0.6, 3.4, 18, concrete, -9.2, 1.7, 0, g);
    box(0.6, 3.4, 18, concrete, 9.2, 1.7, 0, g);
    box(18.8, 3.4, 0.6, concrete, 0, 1.7, -9.2, g);
    box(6.4, 3.4, 0.6, concrete, -6.1, 1.7, 9.2, g);
    box(6.4, 3.4, 0.6, concrete, 6.1, 1.7, 9.2, g);
    // Prison iron gate bars
    for (let bx = -2.4; bx <= 2.4; bx += 0.6) {
      box(0.08, 3.2, 0.08, darkSteel, bx, 1.6, 9.2, g);
    }
    box(6.2, 0.5, 0.65, concrete, 0, 3.5, 9.2, g);
    buildings.push({ x: cx, z: cz + 9.2, w: 18.8, d: 0.7, h: 3.6 });
    buildings.push({ x: cx - 9.2, z: cz, w: 0.7, d: 18, h: 3.4 });
    buildings.push({ x: cx + 9.2, z: cz, w: 0.7, d: 18, h: 3.4 });

    // Corner watchtowers
    for (const sx of [-1, 1]) {
      box(2.4, 9.2, 2.4, concrete, sx * 8.4, 4.6, 8.2, g);
      box(2.9, 1.6, 2.9, darkSteel, sx * 8.4, 9.5, 8.2, g);
      box(3.2, 0.3, 3.2, concrete, sx * 8.4, 10.4, 8.2, g);
    }

    const sg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 1.4, 0.25)), prisonSignM);
    sg.position.set(0, 4.6, 9.35);
    g.add(sg);
  }

  // ---- Hospital Building ("БОЛЬНИЦА") ----
  const hospitalPos = { x: HOSPITAL_BLOCK[0] * STEP + STEP / 2, z: HOSPITAL_BLOCK[1] * STEP + STEP / 2 };
  function makeHospital(cx: number, cz: number) {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    scene.add(g);

    const hospWall = trackMat(mat(0xdce2e8, 0.72, 0.05));
    const hospTrim = trackMat(mat(0x8fa1b3, 0.55, 0.2));
    const hospRed = trackMat(mat(0xc9252c, 0.35, 0.1));
    const hospGlass = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6680, roughness: 0.15, metalness: 0.55 }));

    // Paved ambulance apron
    box(20, 0.14, 20, trackMat(mat(0x8c9298, 0.9, 0)), 0, 0.07, 0, g);
    // Main hospital wing
    box(15.2, 8.8, 10.6, hospWall, 0, 4.4, -2.6, g);
    buildings.push({ x: cx, z: cz - 2.6, w: 15.2, d: 10.6, h: 8.8 });
    // Roof rim & mechanical penthouse
    box(15.7, 0.42, 11.1, hospTrim, 0, 8.95, -2.6, g);
    box(5.8, 1.5, 4.6, hospTrim, -2.6, 9.8, -3.2, g);
    // Red stripe band
    box(15.4, 0.48, 10.8, hospRed, 0, 7.65, -2.6, g);
    // Windows (2 rows)
    for (let wx = -5.6; wx <= 5.6; wx += 2.24) {
      box(1.5, 1.35, 0.18, hospGlass, wx, 5.7, 2.74, g);
      box(1.5, 1.35, 0.18, hospGlass, wx, 3.3, 2.74, g);
    }
    // Covered entrance canopy & glass doors
    box(6.4, 0.36, 3.4, hospWall, 0, 3.1, 4.3, g);
    box(0.28, 3.1, 0.28, hospTrim, -2.8, 1.55, 5.7, g);
    box(0.28, 3.1, 0.28, hospTrim, 2.8, 1.55, 5.7, g);
    box(3.2, 2.7, 0.2, hospGlass, 0, 1.35, 2.76, g);
    // Red medical cross on facade
    box(0.55, 2.0, 0.22, hospRed, 0, 5.7, 2.82, g);
    box(2.0, 0.55, 0.22, hospRed, 0, 5.7, 2.82, g);
    // Red cross on entrance roof
    box(0.32, 1.0, 0.18, hospRed, 0, 3.6, 5.95, g);
    box(1.0, 0.32, 0.18, hospRed, 0, 3.6, 5.95, g);
    // Signboard
    const sg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 1.3, 0.24)), hospitalSignM);
    sg.position.set(0, 8.2, 2.9);
    g.add(sg);
    // Roadside bollard sign
    box(0.24, 6.2, 0.24, hospTrim, 7.8, 3.1, 7.8, g);
    const poleSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 1.2, 0.26)), hospitalSignM);
    poleSign.position.set(7.8, 6.5, 7.8);
    g.add(poleSign);
  }

  // ---- Clothing Store ("ОДЕЖДА") ----
  const clothingStore: { x: number; z: number; inside: boolean; roof: THREE.Mesh; wallMat: THREE.MeshStandardMaterial } = {
    x: CLOTHES_BLOCK[0] * STEP + STEP / 2,
    z: CLOTHES_BLOCK[1] * STEP + STEP / 2 - 1,
    inside: false,
    roof: new THREE.Mesh(),
    wallMat: trackMat(mat(0xd8d1c5, 0.78, 0)),
  };
  function makeClothingStore(cx: number, cz: number) {
    const g = new THREE.Group();
    const sz = cz - 1;
    g.position.set(cx, 0, sz);
    scene.add(g);

    const wm = clothingStore.wallMat;
    const roofM = trackMat(mat(0x282b30, 0.7, 0.2));
    const floorM = trackMat(mat(0xc9b89c, 0.65, 0.05));
    const rackM = trackMat(mat(0x24282f, 0.35, 0.75));
    const roof = box(13.6, 0.32, 11.4, roofM, 0, 4.4, 0, g);
    clothingStore.roof = roof;
    box(13.8, 0.2, 11.6, rackM, 0, 4.18, 0, g);
    box(12.8, 0.04, 10.6, floorM, 0, 0.12, 0, g);

    const walls: Array<[number, number, number, number, number, number]> = [
      [13.0, 4.2, 0.45, 0, 2.1, -5.3],
      [0.45, 4.2, 10.6, -6.5, 2.1, 0],
      [0.45, 4.2, 10.6, 6.5, 2.1, 0],
      [3.8, 4.2, 0.45, -4.6, 2.1, 5.3],
      [3.8, 4.2, 0.45, 4.6, 2.1, 5.3],
      [5.4, 1.0, 0.45, 0, 3.7, 5.3],
    ];
    for (const w of walls) {
      box(w[0], w[1], w[2], wm, w[3], w[4], w[5], g);
      if (w[1] > 2) buildings.push({ x: cx + w[3], z: sz + w[5], w: w[0], d: w[2], h: 4.2 });
    }
    // Clothing racks with shirts inside
    const displayColors = [0x1b1e24, 0x202630, 0x9e2a2b, 0x3b4d3b, 0xe6e8eb, 0x2d6aa6];
    for (let i = 0; i < 6; i++) {
      const rx = -4.2 + i * 1.65;
      box(0.1, 1.5, 0.1, rackM, rx - 0.5, 0.85, -3.4, g);
      box(0.1, 1.5, 0.1, rackM, rx + 0.5, 0.85, -3.4, g);
      box(1.1, 0.08, 0.08, rackM, rx, 1.55, -3.4, g);
      box(0.7, 0.85, 0.25, trackMat(mat(displayColors[i], 0.8, 0)), rx, 1.1, -3.4, g);
    }
    // Checkout/fitting counter & amber ring marker
    box(3.4, 0.95, 0.9, trackMat(mat(0x523a29, 0.72, 0)), 3.2, 0.58, 1.0, g);
    makeFloorMarker(g, 0, 2.0, 0xf2e8cf, 1.1);
    const sg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 1.25, 0.24)), clothesSignM);
    sg.position.set(0, 5.15, 5.45);
    g.add(sg);
    box(0.24, 7.6, 0.24, rackM, cx - 7.4, 3.8, cz + 6.4);
    const poleSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.0, 1.15, 0.26)), clothesSignM);
    poleSign.position.set(cx - 7.4, 7.8, cz + 6.4);
    scene.add(poleSign);
  }

  // ---- Buyable Residential House ("ДОМ") ----
  const playerHouse: { x: number; z: number; inside: boolean; roof: THREE.Mesh; wallMat: THREE.MeshStandardMaterial; signMesh: THREE.Mesh } = {
    x: HOUSE_BLOCK[0] * STEP + STEP / 2,
    z: HOUSE_BLOCK[1] * STEP + STEP / 2,
    inside: false,
    roof: new THREE.Mesh(),
    wallMat: trackMat(mat(0xd9ccb8, 0.8, 0)),
    signMesh: new THREE.Mesh(),
  };
  function makeHouse(cx: number, cz: number) {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    scene.add(g);

    const yardMat = trackMat(mat(0x4b7d42, 0.95, 0));
    const driveMat = trackMat(mat(0x6e7378, 0.88, 0));
    const woodMat = trackMat(mat(0x7c5c3e, 0.82, 0));
    const roofM = trackMat(mat(0x473933, 0.85, 0.05));
    const floorM = trackMat(mat(0x9b744d, 0.72, 0.05));
    const wm = playerHouse.wallMat;

    // Yard & driveway
    box(19.6, 0.12, 19.6, yardMat, 0, 0.06, 0, g);
    box(4.6, 0.14, 10.0, driveMat, 5.2, 0.07, 4.4, g);
    // Low picket fence segments
    box(11.0, 0.95, 0.2, woodMat, -4.0, 0.55, 9.2, g);
    box(0.2, 0.95, 18.0, woodMat, -9.2, 0.55, 0, g);
    box(18.6, 0.95, 0.2, woodMat, 0, 0.55, -9.2, g);
    box(0.2, 0.95, 18.0, woodMat, 9.2, 0.55, 0, g);

    // House interior floor & openable roof
    const hz = -1.6;
    box(10.8, 0.05, 8.8, floorM, -1.6, 0.14, hz, g);
    const roof = box(11.8, 0.55, 9.8, roofM, -1.6, 4.05, hz, g);
    box(9.8, 0.8, 7.6, roofM, -1.6, 4.65, hz, g);
    playerHouse.roof = roof;

    const walls: Array<[number, number, number, number, number, number]> = [
      [10.8, 3.8, 0.4, -1.6, 1.9, hz - 4.4],
      [0.4, 3.8, 8.8, -7.0, 1.9, hz],
      [0.4, 3.8, 8.8, 3.8, 1.9, hz],
      [3.8, 3.8, 0.4, -5.1, 1.9, hz + 4.4],
      [3.8, 3.8, 0.4, 1.9, 1.9, hz + 4.4],
      [3.2, 0.9, 0.4, -1.6, 3.35, hz + 4.4],
    ];
    for (const w of walls) {
      box(w[0], w[1], w[2], wm, w[3], w[4], w[5], g);
      if (w[1] > 2) buildings.push({ x: cx + w[3], z: cz + w[5], w: w[0], d: w[2], h: 3.8 });
    }
    // Simple bed, couch, table
    box(2.2, 0.6, 2.8, trackMat(mat(0x3a5a78, 0.85, 0)), -4.9, 0.44, hz - 2.4, g);
    box(1.9, 0.25, 0.6, trackMat(mat(0xf2f0eb, 0.85, 0)), -4.9, 0.78, hz - 3.3, g);
    box(2.6, 0.75, 1.0, trackMat(mat(0x523b2c, 0.85, 0)), 1.6, 0.52, hz - 2.8, g);
    box(1.4, 0.52, 0.9, woodMat, 1.6, 0.4, hz - 1.2, g);
    // Steel storage safe & weapon cabinet (back-right corner of the house!)
    const safeMat = trackMat(mat(0x272d36, 0.42, 0.68));
    const safeTrimMat = trackMat(mat(0x88929e, 0.3, 0.85));
    box(1.45, 1.95, 0.85, safeMat, 2.75, 1.12, hz - 3.65, g);
    box(1.25, 1.72, 0.08, trackMat(mat(0x313844, 0.4, 0.7)), 2.75, 1.12, hz - 3.22, g);
    box(0.24, 0.24, 0.08, safeTrimMat, 2.42, 1.12, hz - 3.16, g);
    box(0.16, 0.06, 0.06, trackMat(new THREE.MeshBasicMaterial({ color: 0x3ef095 })), 3.15, 1.78, hz - 3.16, g);
    // Front door marker & yard sign
    makeFloorMarker(g, -1.6, hz + 5.7, 0x3ef095, 1.05);
    box(0.22, 2.4, 0.22, woodMat, -1.6, 1.2, 7.2, g);
    const yardSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 1.15, 0.18)), houseSignM);
    yardSign.position.set(-1.6, 2.55, 7.2);
    g.add(yardSign);
    playerHouse.signMesh = yardSign;
  }

  // ---- Criminal Contact NPC ("Связной Аноним") & Boost Drop-Off Zone ----
  const contactNpcGroup = new THREE.Group();
  const contactRingMesh = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(1.1, 1.38, 28)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xffb336, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }))
  );
  const boostDropRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(3.0, 3.6, 36)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0x3ef095, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }))
  );
  const hitTargetRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.95, 1.25, 28)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }))
  );
  const boostCarRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(2.6, 3.05, 32)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xffb336, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }))
  );
  const shopTargetRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(2.8, 3.3, 32)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xffaa2b, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }))
  );
  for (const rm of [contactRingMesh, boostDropRing, hitTargetRing, boostCarRing, shopTargetRing]) {
    rm.rotation.x = -Math.PI / 2;
    rm.position.y = 0.16;
  }
  boostDropRing.position.set(BOOST_DROP_POS.x, 0.16, BOOST_DROP_POS.z);
  boostDropRing.visible = false;
  hitTargetRing.visible = false;
  boostCarRing.visible = false;
  shopTargetRing.visible = false;
  scene.add(boostDropRing, hitTargetRing, boostCarRing, shopTargetRing);

  function makeContactSpot(cx: number, cz: number) {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    scene.add(g);
    box(18, 0.12, 18, trackMat(mat(0x30343a, 0.92, 0)), 0, 0.06, 0, g);
    // Brick alley backdrop wall
    box(13.5, 4.4, 1.2, trackMat(mat(0x5c3e35, 0.88, 0)), 0, 2.2, -5.8, g);
    buildings.push({ x: cx, z: cz - 5.8, w: 13.5, d: 1.2, h: 4.4 });
    const sg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 1.1, 0.2)), contactSignM);
    sg.position.set(0, 3.8, -5.1);
    g.add(sg);
    // Build Viktor NPC
    const coatM = trackMat(mat(0x1f2228, 0.65, 0.15));
    const shirtM = trackMat(mat(0x8c2828, 0.72, 0));
    const bd = new THREE.Mesh(pg.body, coatM);
    bd.position.y = 1.05;
    bd.castShadow = true;
    contactNpcGroup.add(bd);
    box(0.14, 0.55, 0.31, shirtM, 0, 1.05, 0, contactNpcGroup);
    const ch = new THREE.Mesh(pg.head, skin);
    ch.position.y = 1.58;
    contactNpcGroup.add(ch);
    addEyes(ch, 0.02, 0.168, true);
    const hair = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.2, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      trackMat(mat(0x181412, 0.9, 0))
    );
    hair.position.y = 1.62;
    contactNpcGroup.add(hair);
    for (const s of [-1, 1]) {
      const l = new THREE.Mesh(pg.leg, trackMat(mat(0x17191d, 0.9, 0)));
      l.position.set(s * 0.13, 0.48, 0);
      contactNpcGroup.add(l);
      const a = new THREE.Mesh(pg.arm, coatM);
      a.position.set(s * 0.32, 1.14, 0);
      contactNpcGroup.add(a);
    }
    contactNpcGroup.position.set(CONTACT_POS.x, 0, CONTACT_POS.z);
    scene.add(contactNpcGroup);
    contactRingMesh.position.set(CONTACT_POS.x, 0.16, CONTACT_POS.z);
    scene.add(contactRingMesh);
    // Parked dark sedan beside Viktor
    makeCar(cx + 4.8, cz - 1.2, 0x16191f, 'sedan', false, false, 0.25);
  }

  // ---- 3 Distinct Job Buildings (with Uniform Lockers!) ----
  const puddleDiscGeo = trackGeo(new THREE.CircleGeometry(1, 24));
  const pipGeo = trackGeo(new THREE.SphereGeometry(0.11, 8, 6));
  const pipDirtyMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffb336 }));
  const pipCleanMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x3ef095 }));

  const PUDDLE_SLOTS: Array<[number, number]> = [
    [-3.6, 2.2],
    [0.0, 2.6],
    [3.5, 2.0],
    [-3.4, -1.2],
    [0.4, -0.6],
    [3.2, -1.6],
  ];

  function createPuddle(parent: THREE.Group, slotX: number, slotZ: number, initiallyActive: boolean): Puddle {
    const group = new THREE.Group();
    group.position.set(slotX, 0.135, slotZ);
    parent.add(group);
    const pMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x456b7d,
        roughness: 0.14,
        metalness: 0.28,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
      })
    );
    const baseScale = 0.88 + Math.random() * 0.22;
    const mainDisc = new THREE.Mesh(puddleDiscGeo, pMat);
    mainDisc.rotation.x = -Math.PI / 2;
    mainDisc.scale.set(baseScale * 1.15, baseScale * 0.85, 1);
    group.add(mainDisc);

    const subDisc = new THREE.Mesh(puddleDiscGeo, pMat);
    subDisc.rotation.x = -Math.PI / 2;
    subDisc.position.set(0.45, 0.002, 0.22);
    subDisc.scale.set(baseScale * 0.55, baseScale * 0.42, 1);
    group.add(subDisc);

    const pips: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const pip = new THREE.Mesh(pipGeo, pipDirtyMat);
      pip.position.set((i - 1) * 0.34, 0.38, 0);
      group.add(pip);
      pips.push(pip);
    }
    group.visible = initiallyActive;
    return {
      slotX,
      slotZ,
      active: initiallyActive,
      scrubs: 0,
      respawnT: initiallyActive ? 0 : 4 + Math.random() * 3,
      group,
      mainDisc,
      subDisc,
      mat: pMat,
      pips,
      baseScale,
    };
  }

  function resetPuddleVisual(p: Puddle) {
    const frac = 1 - p.scrubs * 0.28;
    p.mainDisc.scale.set(p.baseScale * 1.15 * frac, p.baseScale * 0.85 * frac, 1);
    p.subDisc.scale.set(p.baseScale * 0.55 * frac, p.baseScale * 0.42 * frac, 1);
    p.mat.opacity = 0.88 - p.scrubs * 0.24;
    for (let i = 0; i < 3; i++) p.pips[i].material = i < p.scrubs ? pipCleanMat : pipDirtyMat;
  }

  function makeJobSite(cx: number, cz: number, id: JobId) {
    const g = new THREE.Group();
    const jz = cz - 1.5;
    g.position.set(cx, 0, jz);
    scene.add(g);

    const wallColor = id === 'cleaner' ? 0x3f7b8e : id === 'loader' ? 0x6e5f50 : 0x7a5743;
    const accentColor = id === 'cleaner' ? 0x1bc4d9 : id === 'loader' ? 0xf58216 : 0x2ca872;
    const signMat = id === 'cleaner' ? cleanerSignM : id === 'loader' ? loaderSignM : baristaSignM;

    const wm = trackMat(mat(wallColor, 0.72, 0.08));
    const roofM = trackMat(mat(0x283238, 0.65, 0.2));
    const floorMat = trackMat(new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.4, metalness: 0.06 }));
    const accentM = trackMat(mat(accentColor, 0.35, 0.25));

    const roof = box(14.8, 0.32, 11.8, roofM, 0, 4.45, 0, g);
    box(15.0, 0.18, 12.0, accentM, 0, 4.25, 0, g);
    box(14, 0.03, 11, floorMat, 0, 0.11, 0, g);

    const walls: Array<[number, number, number, number, number, number]> = [
      [14, 4.3, 0.4, 0, 2.15, -5.5],
      [0.4, 4.3, 11, -7, 2.15, 0],
      [0.4, 4.3, 11, 7, 2.15, 0],
      [4.2, 4.3, 0.4, -4.9, 2.15, 5.5],
      [4.2, 4.3, 0.4, 4.9, 2.15, 5.5],
      [5.6, 1.0, 0.4, 0, 3.8, 5.5],
    ];
    for (const w of walls) {
      box(w[0], w[1], w[2], wm, w[3], w[4], w[5], g);
      if (w[1] > 2) buildings.push({ x: cx + w[3], z: jz + w[5], w: w[0], d: w[2], h: 4.3 });
    }

    const sg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.6, 1.2, 0.2)), signMat);
    sg.position.set(0, 5.25, 5.65);
    g.add(sg);
    box(0.22, 3.3, 0.22, accentM, -2.75, 1.65, 5.75, g);
    box(0.22, 3.3, 0.22, accentM, 2.75, 1.65, 5.75, g);

    // Uniform / shift locker (same corner in every job building!)
    const lx = -5.4;
    const lz = 3.5;
    box(1.15, 2.15, 0.75, trackMat(mat(0x284354, 0.45, 0.45)), lx, 1.15, lz, g);
    const lSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.52, 0.08)), shiftSignM);
    lSign.position.set(lx, 2.6, lz + 0.35);
    g.add(lSign);
    makeFloorMarker(g, lx + 1.1, lz, 0xffd54a, 0.9);

    box(0.28, 11.5, 0.28, trackMat(mat(0x3a4952, 0.4, 0.6)), cx + 8.0, 5.75, cz + 7.2);
    const bc = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 1.35, 0.32)), signMat);
    bc.position.set(cx + 8.0, 11.8, cz + 7.2);
    scene.add(bc);

    const site: JobSite = {
      id,
      name: JOB_LABELS[id],
      x: cx,
      z: jz,
      inside: false,
      roof,
      wallMat: wm,
      lockerPos: { x: cx + lx + 1.1, z: jz + lz },
      puddles: [],
    };

    if (id === 'cleaner') {
      const bucketBody = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.42, 0.34, 0.62, 12)),
        trackMat(mat(0xf2c94c, 0.4, 0.1))
      );
      bucketBody.position.set(-5.7, 0.44, -4.1);
      g.add(bucketBody);
      box(3.4, 2.2, 0.65, trackMat(mat(0x6c7c85, 0.5, 0.4)), 4.6, 1.2, -4.85, g);
      site.puddles = PUDDLE_SLOTS.map((s, idx) => createPuddle(g, s[0], s[1], idx < 5));
    } else if (id === 'loader') {
      // Warehouse shelving with cardboard boxes (Pickup zone)
      const px = -4.2;
      const pz = -3.4;
      box(3.6, 2.4, 1.1, trackMat(mat(0x4b535a, 0.5, 0.5)), px, 1.3, pz - 1.1, g);
      for (let i = 0; i < 3; i++) {
        box(0.85, 0.62, 0.72, carryBoxMat, px - 1.1 + i * 1.1, 0.44, pz - 0.15, g);
        box(0.82, 0.58, 0.7, carryBoxMat, px - 1.0 + i * 1.0, 1.05, pz - 1.05, g);
      }
      makeFloorMarker(g, px, pz + 1.0, 0xffaa33, 1.1);
      site.pickupPos = { x: cx + px, z: jz + pz + 1.0 };

      // Drop-off wooden pallet (Green zone)
      const dx = 4.2;
      const dz = -2.0;
      box(2.8, 0.18, 2.4, trackMat(mat(0x8c6742, 0.9, 0)), dx, 0.2, dz, g);
      makeFloorMarker(g, dx, dz, 0x3ef095, 1.3);
      site.dropoffPos = { x: cx + dx, z: jz + dz };
    } else if (id === 'barista') {
      // Espresso counter & machine (Pickup zone)
      const mx = -3.4;
      const mz = -3.0;
      box(4.8, 1.05, 1.2, trackMat(mat(0x69452d, 0.8, 0)), mx, 0.64, mz, g);
      box(1.3, 0.72, 0.8, chromeMat, mx, 1.5, mz, g);
      box(0.6, 0.3, 0.5, darkTrim, mx, 1.4, mz + 0.18, g);
      makeFloorMarker(g, mx, mz + 1.55, 0xffaa33, 1.05);
      site.pickupPos = { x: cx + mx, z: jz + mz + 1.55 };

      // Customer pickup counter / table (Green zone)
      const tx = 4.0;
      const tz = -1.6;
      box(1.9, 0.9, 1.9, trackMat(mat(0xd9cfc1, 0.65, 0)), tx, 0.55, tz, g);
      makeFloorMarker(g, tx, tz + 1.45, 0x3ef095, 1.1);
      site.dropoffPos = { x: cx + tx, z: jz + tz + 1.45 };
    }

    jobs.push(site);
  }

  for (let i = -N; i < N; i++) {
    for (let j = -N; j < N; j++) {
      const cx = STEP * i + STEP / 2;
      const cz = STEP * j + STEP / 2;
      const key = i + ',' + j;
      slabs.push([cx, cz]);

      const jobMatch = JOBB.find((s) => s.ix === i && s.iz === j);
      let type: string;
      if (i === PRISON_BLOCK[0] && j === PRISON_BLOCK[1]) type = 'prison';
      else if (i === HOSPITAL_BLOCK[0] && j === HOSPITAL_BLOCK[1]) type = 'hospital';
      else if (i === CLOTHES_BLOCK[0] && j === CLOTHES_BLOCK[1]) type = 'clothes';
      else if (i === HOUSE_BLOCK[0] && j === HOUSE_BLOCK[1]) type = 'house';
      else if (i === CONTACT_BLOCK[0] && j === CONTACT_BLOCK[1]) type = 'contact';
      else if (i === -2 && j === 1) type = 'boostlot';
      else if (PAINTB.some((s) => s[0] === i && s[1] === j)) type = 'paint';
      else if (jobMatch) type = 'job';
      else if (SHOPB.some((s) => s[0] === i && s[1] === j)) type = 'shop';
      else if (key === '-1,0' || key === '1,-1') type = 'lot';
      else if (key === '0,-1') type = 'plaza';
      else {
        const r = Math.random();
        type = r < 0.14 ? 'park' : r < 0.21 ? 'lot' : r < 0.3 ? 'plaza' : 'build';
      }

      if (type === 'build') {
        const l = Math.random();
        if (l < 0.5) {
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) addB(cx + sx * 4.4, cz + sz * 4.4, R(6, 6.8), R(6, 6.8), R(9, 32));
          }
        } else if (l < 0.8) {
          addB(cx, cz, R(12, 14), R(12, 14), R(12, 36));
        } else {
          for (const sx of [-1, 1]) addB(cx + sx * 4.4, cz, R(6, 6.8), R(13, 15), R(9, 28));
        }
      } else if (type === 'park') {
        parkP.push([cx, cz]);
        for (let k = 0; k < 9; k++) treeSpots.push([cx + R(-6.5, 6.5), cz + R(-6.5, 6.5)]);
        benchSpots.push([cx - 3.5, cz, Math.PI / 2], [cx + 3.5, cz, -Math.PI / 2]);
      } else if (type === 'plaza') {
        plazaP.push([cx, cz]);
        const fb = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.4, 2.6, 0.6, 20)), stone);
        fb.position.set(cx, 0.4, cz);
        fb.castShadow = true;
        scene.add(fb);
        const w = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.1, 2.1, 0.1, 20)), waterM);
        w.position.set(cx, 0.72, cz);
        scene.add(w);
        box(0.4, 1.8, 0.4, stone, cx, 1.3, cz);
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) treeSpots.push([cx + sx * 6.5, cz + sz * 6.5]);
        }
        benchSpots.push([cx, cz + 4.4, 0], [cx, cz - 4.4, Math.PI]);
      } else if (type === 'lot') {
        lotP.push([cx, cz]);
        for (let s = 0; s < 6; s++) {
          for (const row of [-1, 1]) lines.push([cx - 7 + 2.8 * s, cz + row * 5.4]);
        }
        lotInfo.push({ cx, cz, id: key });
      } else if (type === 'boostlot') {
        lotP.push([cx, cz]);
      } else if (type === 'shop') {
        plazaP.push([cx, cz]);
        makeShop(cx, cz, shops.length);
      } else if (type === 'job' && jobMatch) {
        plazaP.push([cx, cz]);
        makeJobSite(cx, cz, jobMatch.id);
      } else if (type === 'paint') {
        plazaP.push([cx, cz]);
        makePaintShop(cx, cz);
      } else if (type === 'prison') {
        makePrison(cx, cz);
      } else if (type === 'hospital') {
        makeHospital(cx, cz);
      } else if (type === 'clothes') {
        plazaP.push([cx, cz]);
        makeClothingStore(cx, cz);
      } else if (type === 'house') {
        makeHouse(cx, cz);
      } else if (type === 'contact') {
        makeContactSpot(cx, cz);
      }
    }
  }

  const inst = (arr: Array<[number, number]>, m: THREE.Material, y: number, h: number, s: number) => {
    if (!arr.length) return;
    const im = new THREE.InstancedMesh(unit, m, arr.length);
    arr.forEach((p, i) => placeInst(im, i, p[0], y, p[1], s, h, s));
    im.receiveShadow = true;
    im.computeBoundingSphere();
    scene.add(im);
  };
  inst(slabs, trackMat(mat(0xb8bab4, 0.86, 0)), 0.05, 0.1, 22);
  inst(parkP, trackMat(mat(0x3a9a3c, 0.94, 0)), 0.115, 0.03, 16);
  inst(lotP, trackMat(mat(0x23272c, 0.88, 0)), 0.115, 0.03, 16);
  inst(plazaP, trackMat(mat(0xd4cab5, 0.84, 0)), 0.115, 0.03, 16);
  if (lines.length) {
    const lm = new THREE.InstancedMesh(unit, trackMat(mat(0xf5f7fa, 0.75, 0)), lines.length);
    lines.forEach((p, i) => placeInst(lm, i, p[0], 0.14, p[1], 0.12, 0.02, 5.2));
    lm.computeBoundingSphere();
    scene.add(lm);
  }
  const buildingFacadeMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: facadeTex,
      roughness: 0.84,
      emissive: new THREE.Color(0xffe1a8),
      emissiveMap: facadeNightTex,
      emissiveIntensity: 0,
    })
  );
  const bodyM = new THREE.InstancedMesh(unit, buildingFacadeMat, bl.length);
  const roofM2 = new THREE.InstancedMesh(unit, trackMat(mat(0x3a4147, 0.85, 0.14)), bl.length);
  const acUnitM = new THREE.InstancedMesh(unit, trackMat(mat(0x88929a, 0.52, 0.38)), bl.length);
  bl.forEach((b, i) => {
    placeInst(bodyM, i, b.x, b.h / 2, b.z, b.w, b.h, b.d);
    bodyM.setColorAt(i, palette[i % palette.length]);
    placeInst(roofM2, i, b.x, b.h + 0.15, b.z, b.w + 0.32, 0.35, b.d + 0.32);
    placeInst(acUnitM, i, b.x + (i % 2 ? 1.1 : -1.1), b.h + 0.65, b.z, 1.4, 0.7, 1.1);
  });
  bodyM.castShadow = bodyM.receiveShadow = true;
  bodyM.computeBoundingSphere();
  roofM2.computeBoundingSphere();
  acUnitM.computeBoundingSphere();
  scene.add(bodyM, roofM2, acUnitM);

  const trunkM = new THREE.InstancedMesh(
    trackGeo(new THREE.CylinderGeometry(0.16, 0.22, 2.4, 6)),
    trackMat(mat(0x654328, 0.92, 0)),
    treeSpots.length
  );
  const crownM = new THREE.InstancedMesh(
    trackGeo(new THREE.SphereGeometry(1.5, 8, 6)),
    trackMat(mat(0xffffff, 0.86, 0)),
    treeSpots.length
  );
  const foliagePalette = [0x2e8536, 0x3fa042, 0x267532, 0x4fb348].map((c) => new THREE.Color(c));
  treeSpots.forEach((t, i) => {
    const sc = 0.86 + Math.random() * 0.28;
    placeInst(trunkM, i, t[0], 1.2, t[1], 1, 1, 1);
    placeInst(crownM, i, t[0], 3.1, t[1], sc, sc * 1.18, sc);
    crownM.setColorAt(i, foliagePalette[i % foliagePalette.length]);
  });
  trunkM.castShadow = crownM.castShadow = true;
  trunkM.computeBoundingSphere();
  crownM.computeBoundingSphere();
  scene.add(trunkM, crownM);

  if (benchSpots.length) {
    const bm = new THREE.InstancedMesh(unit, trackMat(mat(0x7a5130, 0.85, 0)), benchSpots.length);
    benchSpots.forEach((b, i) => placeInst(bm, i, b[0], 0.42, b[1], 1.8, 0.42, 0.55, b[2]));
    bm.computeBoundingSphere();
    scene.add(bm);
  }

  // Vehicles on parking lots (featuring Ferrari, Lambo, Sedan, AND Truck right next to start!)
  const palC = [0xd62828, 0x1d4ed8, 0xf2b705, 0x16a34a, 0xe85d04, 0x7c3aed, 0xf3f4f6, 0x181c21, 0x0ea5e9, 0xdb2777];
  const sty: CarStyle[] = ['sedan', 'sedan', 'ferrari', 'lambo', 'truck', 'sedan'];
  for (const L of lotInfo) {
    for (let row = 0; row < 2; row++) {
      for (let s = 0; s < 5; s++) {
        const x = L.cx - 5.6 + 2.8 * s;
        const z = L.cz + (row ? 5.4 : -5.4);
        const a = row ? Math.PI : 0;
        if (L.id === '-1,0' && row === 0 && s < 4) {
          if (s === 0) makeCar(x, z, 0xc4121a, 'ferrari', false, false, a);
          else if (s === 1) makeCar(x, z, 0xe8c11a, 'lambo', false, false, a);
          else if (s === 2) makeCar(x, z, 0x3b6ea5, 'sedan', false, false, a);
          else makeCar(x, z, 0xd96b27, 'truck', false, false, a);
          continue;
        }
        if (L.id === '1,-1' && row === 0 && s === 0) {
          makeCar(x, z, 0xe4e7e9, 'sedan', true, false, a);
          continue;
        }
        if (Math.random() < 0.28) {
          makeCar(x, z, palC[Math.floor(Math.random() * palC.length)], sty[Math.floor(Math.random() * sty.length)], false, false, a);
        }
      }
    }
  }
  // Heavy two-way American grid traffic (42 cars concentrated on roads around player!)
  const trafficRoads = [-60, -30, 0, 30, 60, -90, 90];
  for (let i = 0; i < 42; i++) {
    const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
    const road = trafficRoads[i % trafficRoads.length];
    const dir = (Math.floor(i / trafficRoads.length) + i) % 2 === 0 ? 1 : -1;
    const laneOffset = axis === 'x' ? (dir > 0 ? 2.0 : -2.0) : dir > 0 ? -2.0 : 2.0;
    const pos = -95 + ((i * 23) % 190);
    const x = axis === 'x' ? pos : road + laneOffset;
    const z = axis === 'x' ? road + laneOffset : pos;
    const ang = axis === 'x' ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : dir > 0 ? 0 : Math.PI;
    const c = makeCar(x, z, palC[i % palC.length], sty[i % sty.length], false, true, ang);
    c.trafficAxis = axis;
    c.trafficDir = dir;
    c.trafficLane = road + laneOffset;
  }

  // 4 ambient roaming police patrol cruisers (light, atmospheric presence!)
  const patrolDefs: Array<{ axis: 'x' | 'z'; road: number; dir: number; pos: number }> = [
    { axis: 'x', road: 0, dir: 1, pos: -48 },
    { axis: 'z', road: 30, dir: -1, pos: 42 },
    { axis: 'x', road: -30, dir: -1, pos: 52 },
    { axis: 'z', road: -60, dir: 1, pos: -36 },
  ];
  for (const pd of patrolDefs) {
    const laneOffset = pd.axis === 'x' ? (pd.dir > 0 ? 2.0 : -2.0) : pd.dir > 0 ? -2.0 : 2.0;
    const px = pd.axis === 'x' ? pd.pos : pd.road + laneOffset;
    const pz = pd.axis === 'x' ? pd.road + laneOffset : pd.pos;
    const ang = pd.axis === 'x' ? (pd.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : pd.dir > 0 ? 0 : Math.PI;
    const pc = makeCar(px, pz, 0xe4e7e9, 'sedan', true, true, ang);
    pc.patrol = true;
    pc.trafficAxis = pd.axis;
    pc.trafficDir = pd.dir;
    pc.trafficLane = pd.road + laneOffset;
    pc.baseSpeed = 8.5;
    pc.speed = 8.5;
  }

  // ---------------- Pedestrians (dense streaming crowds around player!) ----------------
  const pedestrians: Ped[] = [];
  const pm = {
    coat: [0x2f75b5, 0xc95f3c, 0x3f914f, 0x8d5ea8, 0xc43b49, 0x1c99a6, 0xdba832, 0x3e4f96, 0xd46094, 0x4b5563].map((c) =>
      trackMat(mat(c, 0.82, 0))
    ),
    skin: trackMat(mat(0xb98568, 0.75, 0)),
    dark: trackMat(mat(0x21272e, 0.9, 0)),
  };

  function placePed(n: Ped) {
    if (n.axis === 'x') {
      n.g.position.set(n.pos, 0, n.lane);
      n.g.rotation.y = n.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      n.g.position.set(n.lane, 0, n.pos);
      n.g.rotation.y = n.dir > 0 ? 0 : Math.PI;
    }
  }

  function makePed(
    seg: { axis: 'x' | 'z'; lane: number; a0: number; a1: number; pos: number; dir: number },
    idx: number,
    withEyes = false
  ): Ped {
    const g = new THREE.Group();
    g.rotation.order = 'YXZ';
    const coat = pm.coat[idx % pm.coat.length];
    const bd = new THREE.Mesh(pg.body, coat);
    bd.position.y = 1.05;
    g.add(bd);
    const h = new THREE.Mesh(pg.head, pm.skin);
    h.position.y = 1.58;
    g.add(h);
    if (withEyes) addEyes(h, 0.02, 0.168, false, true);

    const pLegs: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const lp = new THREE.Group();
      lp.position.set(s * 0.13, 0.72, 0);
      const l = new THREE.Mesh(pg.leg, pm.dark);
      l.position.y = -0.26;
      lp.add(l);
      g.add(lp);
      pLegs.push(lp);
    }

    const pArms: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const p = new THREE.Group();
      p.position.set(s * 0.32, 1.36, 0);
      const a = new THREE.Mesh(pg.arm, coat);
      a.position.y = -0.22;
      p.add(a);
      g.add(p);
      pArms.push(p);
    }
    scene.add(g);
    const n: Ped = {
      g,
      phase: Math.random() * 6,
      dead: false,
      t: 0,
      axis: seg.axis,
      lane: seg.lane + R(-0.9, 0.9),
      a0: seg.a0,
      a1: seg.a1,
      pos: seg.pos,
      dir: seg.dir,
      speed: 0.9 + Math.random() * 0.65,
      legs: pLegs,
      arms: pArms,
      pool: null,
    };
    placePed(n);
    pedestrians.push(n);
    return n;
  }

  function randSegNear(px: number, pz: number, maxBlocks = 2) {
    const axis: 'x' | 'z' = Math.random() < 0.5 ? 'x' : 'z';
    const baseRoad = Math.round((axis === 'x' ? pz : px) / STEP);
    const baseAlong = Math.round((axis === 'x' ? px : pz) / STEP);
    const rIdx = Math.max(-N + 1, Math.min(N - 1, baseRoad + Math.floor(R(-maxBlocks, maxBlocks + 0.99))));
    const mIdx = Math.max(-N, Math.min(N - 1, baseAlong + Math.floor(R(-maxBlocks, maxBlocks + 0.99))));
    const r = rIdx * STEP;
    const side = Math.random() < 0.5 ? -1 : 1;
    const a0 = mIdx * STEP + 5;
    const a1 = (mIdx + 1) * STEP - 5;
    return { axis, lane: r + side * 5.5, a0, a1, pos: a0 + Math.random() * (a1 - a0), dir: Math.random() < 0.5 ? -1 : 1 };
  }

  function spawnPed(minD: number) {
    for (let k = 0; k < 18; k++) {
      const s = randSegNear(player.position.x, player.position.z, 2);
      const x = s.axis === 'x' ? s.pos : s.lane;
      const z = s.axis === 'x' ? s.lane : s.pos;
      if (Math.hypot(x - player.position.x, z - player.position.z) > minD) {
        makePed(s, Math.floor(Math.random() * 16), false);
        return;
      }
    }
  }
  for (let i = 0; i < 84; i++) spawnPed(6);

  function spawnCashier(s: Shop) {
    s.respawn = 0;
    const n = makePed({ axis: 'x', lane: s.z - 2.4, a0: s.x, a1: s.x, pos: s.x, dir: 1 }, 1, true);
    n.static = true;
    n.shop = s;
    n.sx = s.x;
    n.sz = s.z - 2.4;
    n.g.position.set(n.sx, 0, n.sz);
    n.g.rotation.y = 0;
    s.cashier = n;
  }
  for (const s of shops) spawnCashier(s);

  // ---------------- Blood & Particles ----------------
  const discGeo = trackGeo(new THREE.CircleGeometry(1, 24));
  const dropGeo = trackGeo(new THREE.SphereGeometry(0.06, 6, 5));
  const smokeGeo = trackGeo(new THREE.SphereGeometry(0.16, 6, 5));
  const dropMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xa3151a }));
  const waterDropMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x8ef2ff }));
  const sparkMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffd35c }));
  const smokeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xd0d6db, transparent: true, opacity: 0.65 }));
  const bloodMat = () =>
    new THREE.MeshStandardMaterial({
      color: 0x7d0f12,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
  const particles: Particle[] = [];

  function spray(
    p: THREE.Vector3,
    dir: { x: number; z: number },
    n = 12,
    useMat: THREE.Material = dropMat,
    isWater = false,
    grow = false
  ) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(grow ? smokeGeo : dropGeo, useMat);
      m.position.copy(p);
      scene.add(m);
      particles.push({
        m,
        v: new THREE.Vector3(
          dir.x * (1.2 + Math.random() * 2.2) + (Math.random() - 0.5) * 2.4,
          (isWater ? 1.5 : grow ? 0.6 : 0.8) + Math.random() * (grow ? 1.2 : 2.2),
          dir.z * (1.2 + Math.random() * 2.2) + (Math.random() - 0.5) * 2.4
        ),
        life: grow ? 0.9 : isWater ? 0.55 : 0.8,
        gravity: grow ? -0.4 : isWater ? 7.0 : 9.8,
        isWater,
        grow,
      });
    }
  }

  function makePool(entity: { g: THREE.Group; pool: BloodPool | null }, dir: { x: number; z: number }) {
    const m = bloodMat();
    const mesh = new THREE.Mesh(discGeo, m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(entity.g.position.x + dir.x * 0.55, 0.13, entity.g.position.z + dir.z * 0.55);
    mesh.scale.setScalar(0.01);
    scene.add(mesh);
    const pool: BloodPool = {
      mat: m,
      main: { mesh, size: 0.95 + Math.random() * 0.4, sx: 1, sz: 0.8 + Math.random() * 0.35 },
      spl: [],
    };
    for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.9 + Math.random() * 0.9;
      const sm = new THREE.Mesh(discGeo, m);
      sm.rotation.x = -Math.PI / 2;
      sm.position.set(mesh.position.x + Math.cos(a) * r, 0.131, mesh.position.z + Math.sin(a) * r);
      sm.scale.setScalar(0.01);
      scene.add(sm);
      pool.spl.push({ mesh: sm, size: 0.1 + Math.random() * 0.16, delay: 0.5 + Math.random() * 1.2 });
    }
    entity.pool = pool;
  }

  function clearPool(entity: { pool: BloodPool | null }) {
    if (!entity.pool) return;
    scene.remove(entity.pool.main.mesh);
    for (const s of entity.pool.spl) scene.remove(s.mesh);
    entity.pool.mat.dispose();
    entity.pool = null;
  }

  function segDist(a: THREE.Vector3, b: THREE.Vector3, px: number, py: number, pz: number) {
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const abz = b.z - a.z;
    const apx = px - a.x;
    const apy = py - a.y;
    const apz = pz - a.z;
    const l2 = abx * abx + aby * aby + abz * abz || 1;
    let t = (apx * abx + apy * aby + apz * abz) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(a.x + abx * t - px, a.y + aby * t - py, a.z + abz * t - pz);
  }
  const PED_PTS: Array<[number, number]> = [
    [0.45, 0.5],
    [1.05, 0.5],
    [1.58, 0.34],
  ];

  // ---------------- Police & SWAT Officers ----------------
  const policeCars: Car[] = [];
  const cops: Cop[] = [];
  const lootDrops: LootDrop[] = [];
  const copPantsMat = trackMat(mat(0x161f2e, 0.85, 0));
  const copCapMat = trackMat(mat(0x152542, 0.5, 0.2));
  const swatArmorMat = trackMat(mat(0x161a1f, 0.62, 0.28));
  const swatVisorMat = trackMat(mat(0x2a5ea8, 0.15, 0.75));
  const copBadgeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffd54a }));
  const copGunMat = trackMat(mat(0x1a1e24, 0.35, 0.7));
  const copFlashMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xff7b36 }));

  function createCop(x: number, z: number, fromCar: Car | null, isSwat = false, weapon: WeaponId = 'glock'): Cop {
    const g = new THREE.Group();
    g.rotation.order = 'YXZ';
    const baseColor = isSwat ? 0x1d232b : 0x1c3d75;
    const uniformMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: isSwat ? 0.62 : 0.7, metalness: isSwat ? 0.18 : 0.1 });
    const bd = new THREE.Mesh(pg.body, uniformMat);
    bd.position.y = 1.05;
    bd.castShadow = true;
    g.add(bd);

    if (isSwat) {
      // Heavy tactical armor vest & shoulder pads
      box(0.56, 0.54, 0.4, swatArmorMat, 0, 1.12, 0, g);
      box(0.68, 0.16, 0.34, swatArmorMat, 0, 1.36, 0, g);
      box(0.28, 0.08, 0.04, copBadgeMat, 0, 1.24, 0.21, g);
    } else {
      box(0.5, 0.44, 0.34, copPantsMat, 0, 1.12, 0, g);
      box(0.11, 0.11, 0.04, copBadgeMat, 0.12, 1.24, 0.18, g);
    }

    const h = new THREE.Mesh(pg.head, pm.skin);
    h.position.y = 1.58;
    g.add(h);
    if (isSwat) {
      const helmet = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.23, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62)),
        swatArmorMat
      );
      helmet.position.y = 1.62;
      g.add(helmet);
      box(0.32, 0.11, 0.1, swatVisorMat, 0, 1.61, 0.18, g);
    } else {
      addEyes(h, 0.02, 0.168, true);
      const hat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.21, 0.2, 0.12, 10)), copCapMat);
      hat.position.y = 1.74;
      g.add(hat);
      box(0.32, 0.04, 0.18, copCapMat, 0, 1.69, 0.15, g);
      box(0.08, 0.07, 0.03, copBadgeMat, 0, 1.75, 0.2, g);
    }

    const l1 = new THREE.Mesh(pg.leg, copPantsMat);
    l1.position.set(-0.13, 0.48, 0);
    g.add(l1);
    const l2 = new THREE.Mesh(pg.leg, copPantsMat);
    l2.position.set(0.13, 0.48, 0);
    g.add(l2);

    const pArms: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const p = new THREE.Group();
      p.position.set(s * 0.32, 1.36, 0);
      const a = new THREE.Mesh(pg.arm, uniformMat);
      a.position.y = -0.26;
      p.add(a);
      g.add(p);
      pArms.push(p);
    }
    const gunLen = weapon === 'm4' ? 0.68 : weapon === 'shotgun' ? 0.72 : 0.3;
    box(0.075, weapon === 'glock' ? 0.1 : 0.12, gunLen, copGunMat, 0, -0.5, gunLen * 0.5, pArms[1]);
    const flash = new THREE.Mesh(flashGeo, copFlashMat);
    flash.position.set(0, -0.49, gunLen + 0.08);
    flash.scale.setScalar(isSwat ? 1.0 : 0.8);
    flash.visible = false;
    pArms[1].add(flash);

    g.position.set(x, 0, z);
    scene.add(g);

    const cop: Cop = {
      g,
      car: fromCar,
      swat: isSwat,
      weapon,
      hp: isSwat ? 78 : 42,
      maxHp: isSwat ? 78 : 42,
      dead: false,
      t: 0,
      phase: Math.random() * 6,
      shootCool: (isSwat ? 0.45 : 0.7) + Math.random() * 0.5,
      flashT: 0,
      hitFlash: 0,
      legs: [l1, l2],
      arms: pArms,
      flash,
      pool: null,
      uniformMat,
    };
    cops.push(cop);
    return cop;
  }

  // ---------------- Dropped Weapon & Ammo Pickups ----------------
  const lootRingGeo = trackGeo(new THREE.RingGeometry(0.42, 0.56, 20));
  const lootMats: Record<WeaponId, THREE.MeshBasicMaterial> = {
    knife: trackMat(new THREE.MeshBasicMaterial({ color: 0xdddddd, side: THREE.DoubleSide })),
    glock: trackMat(new THREE.MeshBasicMaterial({ color: 0xffd54a, side: THREE.DoubleSide })),
    shotgun: trackMat(new THREE.MeshBasicMaterial({ color: 0xff8c33, side: THREE.DoubleSide })),
    m4: trackMat(new THREE.MeshBasicMaterial({ color: 0x36e2ff, side: THREE.DoubleSide })),
  };

  function spawnLootDrop(x: number, z: number, weapon: WeaponId) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const ring = new THREE.Mesh(lootRingGeo, lootMats[weapon]);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.16;
    g.add(ring);

    const gun = new THREE.Group();
    gun.position.y = 0.62;
    if (weapon === 'm4') {
      box(0.08, 0.12, 0.65, copGunMat, 0, 0, 0, gun);
      box(0.06, 0.18, 0.1, copGunMat, 0, -0.1, 0.12, gun);
    } else if (weapon === 'shotgun') {
      box(0.09, 0.11, 0.72, wood, 0, 0, 0, gun);
      box(0.07, 0.09, 0.5, copGunMat, 0, 0.03, 0.12, gun);
    } else {
      box(0.08, 0.12, 0.34, copGunMat, 0, 0, 0, gun);
      box(0.07, 0.16, 0.1, copGunMat, 0, -0.09, -0.08, gun);
    }
    // Small glowing ammo crate next to weapon
    box(0.28, 0.18, 0.2, lootMats[weapon], 0.24, -0.25, 0, gun);
    g.add(gun);
    scene.add(g);

    const dropAmmo = weapon === 'm4' ? 30 : weapon === 'shotgun' ? 8 : 16;
    lootDrops.push({ g, weapon, ammo: dropAmmo, life: 45, phase: Math.random() * 6 });
  }

  function clearAllLoot() {
    for (const d of lootDrops) scene.remove(d.g);
    lootDrops.length = 0;
  }

  // ---------------- Game State ----------------
  const own: Record<WeaponId, boolean> = { knife: true, glock: true, shotgun: false, m4: false };
  const ammo: Record<WeaponId, number> = { knife: 0, glock: 34, shotgun: 0, m4: 0 };
  let cur: WeaponId | null = null;
  let cameraMode: CameraMode = 'mid';

  let started = false;
  let cash = 800;
  let hp = 100;
  const maxHp = 100;
  let regenDelay = 0;
  const STAR_HEAT = 100;
  let wanted = 0;
  let wantedHeat = 0; // 0..600 (GTA SA style gradual escalation)
  let calmT = 0;
  const STAR_DECAY_SECONDS = 14;
  let policeSpawnT = 0;
  let bustT = 0;
  let bustMode: 'none' | 'foot' | 'car' = 'none';
  const BUST_TIME = 1.9;

  // Arrest / Death fade -> prison / hospital teleport state
  let arrestPhase: 'none' | 'fadeIn' | 'hold' | 'fadeOut' = 'none';
  let respawnKind: 'prison' | 'hospital' = 'prison';
  let arrestTimer = 0;
  let arrestFade = 0;
  let arrestText = '';
  let arrestWasInCar = false;

  let inCar: Car | null = null;
  let carLookOffset = 0; // first-person look offset relative to car direction
  let run = false;
  const move = { x: 0, y: 0 };
  const keys: Record<string, boolean> = {};
  let yaw = 0;
  let pitch = 0;
  let look: { id: number; x: number; y: number } | null = null;
  const shots: Bullet[] = [];

  const JUMP_DUR = 0.62;
  let jumpT = 0;

  let wheelOpen = false;
  let wheelSel = 0;
  const wheelV = { x: 0, y: 0 };
  let shopOpen: Shop | null = null;
  let paintShopOpen = false;

  // Clothing, House, Phone, Map & Criminal Contact state
  const ownedOutfits = new Set<string>(['jacket']);
  let activeOutfit = 'jacket';
  let clothingStoreOpen = false;
  let houseOwned = false;
  let houseMenuOpen = false;
  let stashCash = 0;
  const stashOwn: Record<WeaponId, boolean> = { knife: false, glock: false, shotgun: false, m4: false };
  const stashAmmo: Record<WeaponId, number> = { knife: 0, glock: 0, shotgun: 0, m4: 0 };
  let phoneOpen = false;
  let mapOpen = false;
  let fullMapCanvas: HTMLCanvasElement | null = null;
  let waypointScreenEl: HTMLElement | null = null;
  let timeOfDay = 11.2; // 0..24 in-game hours (starts crisp late morning)
  const DAY_CYCLE_SECONDS = 540; // ~9 minutes per full day-night cycle

  interface CustomWaypoint {
    x: number;
    z: number;
    label: string;
    colorHex: number;
    colorCss: string;
  }
  let customWaypoint: CustomWaypoint | null = null;

  // 3D world waypoint beacon (tall vertical beam + rotating diamond + ground ring)
  const waypointGroup = new THREE.Group();
  const wpBeamMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const wpBeam = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.95, 68, 10, 1, true)), wpBeamMat);
  wpBeam.position.y = 34;
  const wpDiamondMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const wpDiamond = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(1.45, 0)), wpDiamondMat);
  wpDiamond.position.y = 18;
  const wpRingMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
  );
  const wpRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(2.1, 2.75, 28)), wpRingMat);
  wpRing.rotation.x = -Math.PI / 2;
  wpRing.position.y = 0.2;
  waypointGroup.add(wpBeam, wpDiamond, wpRing);
  waypointGroup.visible = false;
  scene.add(waypointGroup);

  let contactMenuOpen = false;
  let contactTracked = false;
  let lockpickOpen = false;
  let crimeCompleted = 0;
  let crimeMission: {
    type: CrimeMissionType;
    title: string;
    hint: string;
    reward: number;
    targetPed?: Ped;
    targetShop?: Shop;
    targetCar?: Car;
    unlocked?: boolean;
  } | null = null;

  const releaseCursor = () => {
    if (document.exitPointerLock) document.exitPointerLock();
  };

  const isAnyModalOpen = () =>
    !!(
      shopOpen ||
      paintShopOpen ||
      clothingStoreOpen ||
      houseMenuOpen ||
      contactMenuOpen ||
      phoneOpen ||
      mapOpen ||
      lockpickOpen
    );

  function closeAllModals() {
    shopOpen = null;
    paintShopOpen = false;
    clothingStoreOpen = false;
    houseMenuOpen = false;
    contactMenuOpen = false;
    phoneOpen = false;
    mapOpen = false;
    lockpickOpen = false;
  }

  // Jobs & uniforms
  let activeJobShift: JobId | null = null;
  let carryingItem: 'none' | 'box' | 'coffee' = 'none';
  let jobTasksDone = 0;
  let mopSwingT = 0;
  let mopCool = 0;

  const STAB_DUR = 0.44;
  let stab = 0;
  let stabDidHit = false;
  let stabAlt = false;

  let firing = false;
  let cool = 0;
  let flashT = 0;
  let recoil = 0;
  let hitMarker = 0;
  let damageFlash = 0;
  let spawnT = 0;
  let statusText = 'V — камера · G — ограбить авто · Рядом: УБОРКА, СКЛАД, КАФЕ и ПОКРАСКА';
  let nearShopFlag = false;
  let hudTick = 0;
  let shadowTick = 0;
  let frameId = 0;
  let disposed = false;

  const setStatus = (t: string) => {
    statusText = t;
  };

  function distXZ(a: { x: number; z: number }, b: { x: number; z: number }) {
    return Math.hypot(a.x - b.x, a.z - b.z);
  }

  function nearestShop() {
    let best = shops[0];
    let bd = 1e9;
    for (const s of shops) {
      const d = distXZ(player.position, s);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    return { s: best, d: bd };
  }

  function nearestJobSite() {
    let best = jobs[0];
    let bd = 1e9;
    for (const j of jobs) {
      const d = distXZ(player.position, j);
      if (d < bd) {
        bd = d;
        best = j;
      }
    }
    return { j: best, d: bd };
  }

  function nearestPaintShop() {
    let best = paintShops[0];
    let bd = 1e9;
    for (const p of paintShops) {
      const d = distXZ(player.position, p);
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
    return { p: best, d: bd };
  }

  function findNearestShiftLocker(): JobSite | null {
    if (inCar) return null;
    for (const j of jobs) {
      if (distXZ(player.position, j.lockerPos) < 2.2) return j;
    }
    return null;
  }

  function findNearestLootableCar(): Car | null {
    if (inCar) return null;
    let best: Car | null = null;
    let bd = 4.4;
    for (const c of cars) {
      if (c.police || c.looted) continue;
      if (Math.abs(c.speed) > 4) continue;
      const d = distXZ(player.position, c.g.position);
      if (d < bd) {
        bd = d;
        best = c;
      }
    }
    return best;
  }

  function findNearestPuddle(): { job: JobSite; puddle: Puddle; d: number } | null {
    if (inCar) return null;
    for (const j of jobs) {
      if (j.id !== 'cleaner' || !j.inside) continue;
      let best: Puddle | null = null;
      let bd = 1e9;
      for (const p of j.puddles) {
        if (!p.active) continue;
        const wx = j.x + p.slotX;
        const wz = j.z + p.slotZ;
        const d = Math.hypot(player.position.x - wx, player.position.z - wz);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
      if (best && bd < 2.65) return { job: j, puddle: best, d: bd };
    }
    return null;
  }

  function getJobActionPrompt(): string {
    const locker = findNearestShiftLocker();
    if (locker) {
      return activeJobShift === locker.id
        ? `Закончить смену (${locker.name}) и переодеться [E]`
        : `Начать смену (${locker.name}) — надеть форму [E]`;
    }
    const inside = jobs.find((j) => j.inside);
    if (!inside) return '';
    if (activeJobShift !== inside.id) {
      return `Сначала надень форму у шкафчика СМЕНА [E]`;
    }
    if (inside.id === 'loader' && inside.pickupPos && inside.dropoffPos) {
      if (carryingItem !== 'box' && distXZ(player.position, inside.pickupPos) < 2.4) return 'Взять коробку [E / ЛКМ]';
      if (carryingItem === 'box' && distXZ(player.position, inside.dropoffPos) < 2.5) return 'Сдать коробку (+$65) [E / ЛКМ]';
      return carryingItem === 'box' ? 'Отнеси коробку на зелёный поддон' : 'Подойди к жёлтой зоне погрузки';
    }
    if (inside.id === 'barista' && inside.pickupPos && inside.dropoffPos) {
      if (carryingItem !== 'coffee' && distXZ(player.position, inside.pickupPos) < 2.4) return 'Сварить кофе [E / ЛКМ]';
      if (carryingItem === 'coffee' && distXZ(player.position, inside.dropoffPos) < 2.4) return 'Отдать заказ (+$60) [E / ЛКМ]';
      return carryingItem === 'coffee' ? 'Отнеси кофе к зелёному столику' : 'Подойди к кофемашине';
    }
    return '';
  }

  function addWanted(heatPoints: number) {
    const prev = wanted;
    wantedHeat = Math.min(6 * STAR_HEAT, wantedHeat + heatPoints);
    wanted = Math.min(6, Math.floor(wantedHeat / STAR_HEAT));
    if (wanted > 0) calmT = 0;
    if (wanted > prev) {
      setStatus(`Уровень розыска вырос: ${wanted}★`);
    }
  }

  function popTire(car: Car, wheel: WheelUnit, point: THREE.Vector3) {
    if (wheel.flat) return;
    wheel.flat = true;
    wheel.tire.scale.set(0.66, 0.85, 0.72);
    wheel.pivot.position.y = wheel.baseY - 0.08;
    audio.playTirePop();
    hitMarker = 0.22;
    spray(point, { x: wheel.side * 0.6, z: 0 }, 10, smokeMat, false, true);
    spray(point, { x: wheel.side * 0.4, z: 0 }, 6, sparkMat, true, false);
    if (Math.abs(car.speed) > 2.2 || car.traffic || car.police) {
      car.spinVel = wheel.side * (3.1 + Math.random() * 1.4);
      car.stopPauseT = 1.25;
      car.speed *= 0.22;
      setStatus('Покрышка прострелена! Машину развернуло!');
    } else {
      setStatus('Шина прострелена!');
    }
    emitHud();
  }

  function lootCar() {
    audio.unlock();
    const target = findNearestLootableCar();
    if (!target) {
      setStatus('Подойди ближе к чужой машине, чтобы ограбить её');
      emitHud();
      return;
    }
    target.looted = true;
    const lootCash = 55 + Math.floor(Math.random() * 115);
    cash += lootCash;
    addWanted(42);
    audio.playCarLoot();
    spray(new THREE.Vector3(target.g.position.x, 0.9, target.g.position.z), { x: 0, z: 0 }, 8, sparkMat, true);
    if (Math.random() < 0.55) {
      const choices: WeaponId[] = ['glock', 'shotgun', 'm4'];
      const wId = choices[Math.floor(Math.random() * choices.length)];
      own[wId] = true;
      const bonus = wId === 'shotgun' ? 4 : 16;
      ammo[wId] += bonus;
      setStatus(`Машина ограблена: +$${lootCash} и ${WEAPONS[wId].name} (+${bonus} патр.)!`);
    } else {
      setStatus(`Машина ограблена: найдено $${lootCash}${wanted > 0 ? ` · Розыск ${wanted}★` : ''}`);
    }
    emitHud();
  }

  function openPaintShop() {
    if (!inCar) {
      setStatus('Заедь в ПОКРАСКУ на машине!');
      emitHud();
      return;
    }
    firing = false;
    releaseCursor();
    paintShopOpen = true;
    emitHud();
  }

  function closePaintShop() {
    paintShopOpen = false;
    emitHud();
  }

  function paintCar(hex: number, name: string) {
    audio.unlock();
    if (!inCar) return;
    if (cash < PAINT_PRICE) {
      setStatus(`Нужно $${PAINT_PRICE} для покраски`);
      emitHud();
      return;
    }
    cash -= PAINT_PRICE;
    inCar.color = hex;
    inCar.paintMat.color.setHex(hex);
    cockpitHoodMat.color.setHex(hex);
    inCar.hp = inCar.style === 'truck' ? 160 : 100;
    inCar.disabled = false;
    inCar.spinVel = 0;
    inCar.stopPauseT = 0;
    for (const w of inCar.wheels) {
      w.flat = false;
      w.tire.scale.set(1, 1, 1);
      w.pivot.position.y = w.baseY;
    }
    if (wanted > 0 || wantedHeat > 0) {
      wantedHeat = Math.max(0, wantedHeat - STAR_HEAT);
      wanted = Math.min(6, Math.floor(wantedHeat / STAR_HEAT));
      calmT = 0;
      if (wanted === 0) clearAllPolice();
    }
    audio.playSprayPaint();
    spray(new THREE.Vector3(inCar.g.position.x, 1.1, inCar.g.position.z), { x: 0, z: 0 }, 16, smokeMat, false, true);
    setStatus(`Перекрашено в «${name}»! Шины починены, розыск -1`);
    emitHud();
  }

  function cycleCamera() {
    const idx = CAMERA_MODES.indexOf(cameraMode);
    cameraMode = CAMERA_MODES[(idx + 1) % CAMERA_MODES.length];
    carLookOffset = 0;
    const labelMap: Record<CameraMode, string> = {
      fp: 'От первого лица',
      close: 'Близко',
      mid: 'Средняя',
      far: 'Дальше',
    };
    setStatus(`Камера: ${labelMap[cameraMode]}`);
    emitHud();
  }

  function setWeapon(k: WeaponId | null) {
    cur = k;
    for (const key of WEAPON_ORDER) {
      models[key].g.visible = key === k;
      fpModels[key].g.visible = key === k && cameraMode === 'fp' && !inCar;
      if (key !== 'knife') {
        models[key].g.position.z = 0;
        fpModels[key].g.position.z = 0;
      }
    }
    if (k !== 'knife') {
      slashArc.visible = false;
      arms[1].rotation.set(0, 0, 0);
    }
    setStatus(k ? `${WEAPONS[k].name} в руках` : 'Оружие убрано');
    emitHud();
  }

  function cycleWeapon() {
    if (inCar) {
      setStatus('Сначала выйди из машины');
      emitHud();
      return;
    }
    const list: Array<WeaponId | null> = [null, ...WEAPON_ORDER.filter((k) => own[k])];
    setWeapon(list[(list.indexOf(cur) + 1) % list.length]);
  }

  function blocked(x: number, z: number) {
    if (Math.abs(x) > LIM - 6 || Math.abs(z) > LIM - 6) return true;
    for (const b of buildings) {
      if (Math.abs(x - b.x) < b.w / 2 + 0.72 && Math.abs(z - b.z) < b.d / 2 + 0.72) return true;
    }
    return false;
  }

  function carBlocked(x: number, z: number) {
    if (Math.abs(x) > LIM - 10 || Math.abs(z) > LIM - 10) return true;
    for (const b of buildings) {
      if (Math.abs(x - b.x) < b.w / 2 + 1.5 && Math.abs(z - b.z) < b.d / 2 + 1.5) return true;
    }
    return false;
  }

  function findSafeExitPos(c: Car): THREE.Vector3 {
    const rightX = Math.cos(c.a);
    const rightZ = -Math.sin(c.a);
    const fwdX = Math.sin(c.a);
    const fwdZ = Math.cos(c.a);
    const offsets: Array<[number, number]> = [
      [-rightX * 2.5, -rightZ * 2.5],
      [rightX * 2.5, rightZ * 2.5],
      [-fwdX * 3.4, -fwdZ * 3.4],
      [fwdX * 3.4, fwdZ * 3.4],
    ];
    for (const [ox, oz] of offsets) {
      const tx = c.g.position.x + ox;
      const tz = c.g.position.z + oz;
      if (!blocked(tx, tz)) return new THREE.Vector3(tx, 0, tz);
    }
    return new THREE.Vector3(c.g.position.x + 2.8, 0, c.g.position.z);
  }

  // ---- Job Shift & Tasks ----
  function toggleShift(site: JobSite) {
    audio.playClothesChange();
    if (cur) setWeapon(null);
    carryingItem = 'none';
    if (activeJobShift === site.id) {
      activeJobShift = null;
      applyUniform(null);
      setStatus(`Смена закончена! Ты переоделся в обычную одежду`);
    } else {
      activeJobShift = site.id;
      applyUniform(site.id);
      const hint =
        site.id === 'cleaner'
          ? 'Мой лужи 3 раза (+$50)'
          : site.id === 'loader'
            ? 'Носи коробки с жёлтой зоны на зелёный поддон (+$65)'
            : 'Вари кофе и относи к зелёному столику (+$60)';
      setStatus(`Форма «${site.name}» надета! ${hint}`);
    }
    spray(new THREE.Vector3(player.position.x, 1.1, player.position.z), { x: 0, z: 0 }, 8, sparkMat, true);
    emitHud();
  }

  function tryScrubPuddle(): boolean {
    if (mopCool > 0) return true;
    const hit = findNearestPuddle();
    if (!hit) return false;
    if (activeJobShift !== 'cleaner') {
      setStatus('Сначала надень форму уборщика у шкафчика СМЕНА [E]!');
      emitHud();
      return true;
    }
    const { job, puddle } = hit;
    if (cur) setWeapon(null);

    mopCool = 0.42;
    mopSwingT = 0.42;
    audio.playMopScrub();

    const wx = job.x + puddle.slotX;
    const wz = job.z + puddle.slotZ;
    const dx = wx - player.position.x;
    const dz = wz - player.position.z;
    if (Math.hypot(dx, dz) > 0.1) player.rotation.y = Math.atan2(dx, dz);

    puddle.scrubs += 1;
    spray(new THREE.Vector3(wx, 0.25, wz), { x: 0, z: 0 }, 8, waterDropMat, true);
    if (puddle.scrubs >= 3) {
      puddle.active = false;
      puddle.group.visible = false;
      puddle.scrubs = 0;
      puddle.respawnT = 5.5 + Math.random() * 3.5;
      cash += 50;
      jobTasksDone += 1;
      audio.playCash();
      spray(new THREE.Vector3(wx, 0.35, wz), { x: 0, z: 0 }, 14, sparkMat, true);
      setStatus(`Лужа вымыта! +$50 (Заданий: ${jobTasksDone})`);
    } else {
      resetPuddleVisual(puddle);
      setStatus(`Протираешь пол… ${puddle.scrubs}/3`);
    }
    emitHud();
    return true;
  }

  function tryJobCarryTask(): boolean {
    const inside = jobs.find((j) => j.inside);
    if (!inside || inside.id === 'cleaner') return false;
    if (activeJobShift !== inside.id) {
      setStatus(`Сначала надень форму у шкафчика СМЕНА [E]!`);
      emitHud();
      return true;
    }
    if (cur) setWeapon(null);

    if (inside.id === 'loader' && inside.pickupPos && inside.dropoffPos) {
      if (carryingItem !== 'box' && distXZ(player.position, inside.pickupPos) < 2.4) {
        carryingItem = 'box';
        audio.playBoxPickup();
        setStatus('Коробка взята! Отнеси на зелёный поддон');
        emitHud();
        return true;
      }
      if (carryingItem === 'box' && distXZ(player.position, inside.dropoffPos) < 2.5) {
        carryingItem = 'none';
        cash += 65;
        jobTasksDone += 1;
        audio.playCash();
        spray(new THREE.Vector3(inside.dropoffPos.x, 0.6, inside.dropoffPos.z), { x: 0, z: 0 }, 10, sparkMat, true);
        setStatus(`Коробка разгружена! +$65 (Заданий: ${jobTasksDone})`);
        emitHud();
        return true;
      }
    }

    if (inside.id === 'barista' && inside.pickupPos && inside.dropoffPos) {
      if (carryingItem !== 'coffee' && distXZ(player.position, inside.pickupPos) < 2.4) {
        carryingItem = 'coffee';
        audio.playCoffeeBrew();
        setStatus('Кофе готов! Отнеси к зелёному столику выдачи');
        emitHud();
        return true;
      }
      if (carryingItem === 'coffee' && distXZ(player.position, inside.dropoffPos) < 2.4) {
        carryingItem = 'none';
        cash += 60;
        jobTasksDone += 1;
        audio.playCash();
        spray(new THREE.Vector3(inside.dropoffPos.x, 0.9, inside.dropoffPos.z), { x: 0, z: 0 }, 10, sparkMat, true);
        setStatus(`Кофе выдан клиенту! +$60 (Заданий: ${jobTasksDone})`);
        emitHud();
        return true;
      }
    }
    return false;
  }

  function killPed(npc: Ped, dir: { x: number; z: number }, point: THREE.Vector3) {
    npc.dead = true;
    npc.t = 0;
    const l = Math.hypot(dir.x, dir.z) || 1;
    npc.fd = { x: dir.x / l, z: dir.z / l };
    npc.g.rotation.y = Math.atan2(dir.x, dir.z);
    spray(point, dir);
    makePool(npc, dir);
    if (npc.isHitTarget && crimeMission && crimeMission.type === 'hit' && crimeMission.targetPed === npc) {
      const reward = crimeMission.reward;
      const heatGain = reward <= 1500 ? 120 : reward <= 2800 ? 200 : 310;
      cash += reward;
      crimeCompleted += 1;
      addWanted(heatGain);
      audio.playCash();
      setStatus(`Контракт выполнен! Цель устранена: +$${reward} · Розыск вырос!`);
      crimeMission = null;
      hitTargetRing.visible = false;
    } else if (npc.shop) {
      if (!npc.shop.robbed) {
        npc.shop.robbed = true;
        cash += 150;
        addWanted(108);
        audio.playCash();
        setStatus('Кассир убит: ты забрал $150 из кассы');
      } else {
        addWanted(52);
        setStatus('Кассир убит (касса уже пуста)');
      }
    } else {
      addWanted(36);
      setStatus(wanted > 0 ? `Пешеход упал · Розыск ${wanted}★` : 'Пешеход упал');
    }
    emitHud();
  }

  function bleedMore(npc: Ped, dir: { x: number; z: number }, point: THREE.Vector3) {
    spray(point, dir, 6);
    if (npc.pool) {
      npc.pool.main.size = Math.min(2.3, npc.pool.main.size * 1.1);
      for (const sp of npc.pool.spl) sp.size *= 1.08;
    }
  }

  function damageCop(cop: Cop, dmg: number, dir: { x: number; z: number }, point: THREE.Vector3) {
    if (cop.dead) return;
    cop.hp -= dmg;
    cop.hitFlash = 0.14;
    hitMarker = 0.18;
    audio.playHit();
    spray(point, dir, 8);
    const nx = cop.g.position.x + dir.x * 0.25;
    const nz = cop.g.position.z + dir.z * 0.25;
    if (!blocked(nx, nz)) {
      cop.g.position.x = nx;
      cop.g.position.z = nz;
    }
    if (cop.hp <= 0) {
      cop.dead = true;
      cop.t = 0;
      cop.flash.visible = false;
      const l = Math.hypot(dir.x, dir.z) || 1;
      cop.fd = { x: dir.x / l, z: dir.z / l };
      cop.g.rotation.y = Math.atan2(dir.x, dir.z);
      makePool(cop, dir);
      // Realistic GTA SA style escalation: killing 1 cop adds heat, not an instant full star jump
      addWanted(cop.swat ? 45 : 35);
      cash += cop.swat ? 75 : 35;
      spawnLootDrop(cop.g.position.x, cop.g.position.z, cop.weapon);
      audio.playCash();
      setStatus(
        cop.swat
          ? `Спецназовец ликвидирован (${wanted}★) · Выпало: ${WEAPONS[cop.weapon].name}`
          : `Полицейский убит (${wanted}★) · Выпало: ${WEAPONS[cop.weapon].name}`
      );
      emitHud();
    }
  }

  function hurtPlayer(dmg: number) {
    if (arrestPhase !== 'none') return;
    hp -= dmg;
    damageFlash = 0.28;
    regenDelay = 6.5;
    audio.playHit();
    if (hp <= 0) {
      triggerDeathSequence();
      return;
    }
    emitHud();
  }

  function carjack(c: Car) {
    c.traffic = false;
    const choices: WeaponId[] = ['glock', 'shotgun', 'm4'];
    const k = choices[Math.floor(Math.random() * choices.length)];
    const w = WEAPONS[k];
    own[k] = true;
    ammo[k] += w.pack || 0;
    addWanted(45);
    const sx = Math.cos(c.a);
    const sz = -Math.sin(c.a);
    const n = makePed(randSegNear(c.g.position.x, c.g.position.z, 1), Math.floor(Math.random() * 8));
    n.g.position.set(c.g.position.x + sx * 2.3, 0, c.g.position.z + sz * 2.3);
    n.free = { vx: sx * 3.2 + Math.sin(c.a) * 2, vz: sz * 3.2 + Math.cos(c.a) * 2 };
    n.t = 0;
    return `Водитель выброшен из машины! Забран ${w.name} (+${w.pack} патр.)`;
  }

  function isNearClothingStore() {
    return !inCar && distXZ(player.position, clothingStore) < 8.0;
  }

  function isNearHouse() {
    return !inCar && distXZ(player.position, playerHouse) < 9.5;
  }

  function isNearContact() {
    return !inCar && distXZ(player.position, CONTACT_POS) < 4.5;
  }

  function clearMissionMarkers() {
    hitTargetRing.visible = false;
    boostCarRing.visible = false;
    boostDropRing.visible = false;
    shopTargetRing.visible = false;
  }

  function cancelCrimeMission() {
    if (!crimeMission) return;
    crimeMission = null;
    clearMissionMarkers();
    setStatus('Контракт отменён');
    emitHud();
  }

  function startCrimeMission(type: CrimeMissionType) {
    audio.unlock();
    contactMenuOpen = false;
    clearMissionMarkers();

    if (type === 'hit') {
      const seg = randSegNear(player.position.x, player.position.z, 3);
      const target = makePed(seg, 4, true);
      target.isHitTarget = true;
      target.speed = 1.4;
      // Distinct red jacket for the target
      const redCoat = trackMat(mat(0xd92626, 0.72, 0.05));
      target.g.traverse((obj) => {
        if (obj instanceof THREE.Mesh && (obj.geometry === pg.body || obj.geometry === pg.arm)) {
          obj.material = redCoat;
        }
      });
      crimeMission = {
        type: 'hit',
        title: 'Убрать цель',
        hint: 'Найди цель в красной куртке и ликвидируй',
        reward: 1500,
        targetPed: target,
      };
      hitTargetRing.visible = true;
      setStatus('Аноним: цель отмечена красным кругом на карте ($1 500 · +1★)');
    } else if (type === 'rob') {
      let targetShop = shops.find((s) => !s.robbed);
      if (!targetShop) {
        targetShop = shops[0];
        targetShop.robbed = false;
      }
      crimeMission = {
        type: 'rob',
        title: 'Ограбить магазин',
        hint: 'Доберись до отмеченного магазина и ограбь кассу',
        reward: 2800,
        targetShop,
      };
      shopTargetRing.position.set(targetShop.x, 0.16, targetShop.z);
      shopTargetRing.visible = true;
      setStatus('Аноним: отмеченный магазин ждёт тебя ($2 800 · +2★)');
    } else if (type === 'boost') {
      // Pick a real empty parking bay inside lotInfo (never in the middle of a road!)
      const candidates: Array<{ x: number; z: number; a: number; dist: number }> = [];
      for (const L of lotInfo) {
        const d = Math.hypot(L.cx - player.position.x, L.cz - player.position.z);
        if (d < 22 || d > 130) continue;
        for (let row = 0; row < 2; row++) {
          for (let s = 0; s < 5; s++) {
            const px = L.cx - 5.6 + 2.8 * s;
            const pz = L.cz + (row ? 5.4 : -5.4);
            const occupied = cars.some((v) => Math.abs(v.g.position.x - px) < 2.2 && Math.abs(v.g.position.z - pz) < 3.6);
            if (!occupied) {
              candidates.push({ x: px, z: pz, a: row ? Math.PI : 0, dist: d });
            }
          }
        }
      }
      let sx = -15 - 5.6;
      let sz = 15 - 5.4;
      let sa = 0;
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        sx = pick.x;
        sz = pick.z;
        sa = pick.a;
      } else if (lotInfo.length > 0) {
        const L = lotInfo[Math.floor(Math.random() * lotInfo.length)];
        sx = L.cx;
        sz = L.cz - 5.4;
        sa = 0;
      }
      const style: CarStyle = Math.random() > 0.5 ? 'ferrari' : 'lambo';
      const car = makeCar(sx, sz, style === 'ferrari' ? 0xe01b24 : 0xf5c400, style, false, false, sa);
      crimeMission = {
        type: 'boost',
        title: 'Угнать спорткар',
        hint: 'Подойди к спорткару и нажми E — взломай замок',
        reward: 4500,
        targetCar: car,
        unlocked: false,
      };
      boostCarRing.position.set(sx, 0.16, sz);
      boostCarRing.visible = true;
      boostDropRing.visible = true;
      setStatus('Аноним: спорткар на парковке — подойди и взломай замок [E] ($4 500 · +3★)');
    }
    audio.playPhoneBeep();
    emitHud();
  }

  function isNearBoostCarLocked(): boolean {
    if (inCar || !crimeMission || crimeMission.type !== 'boost' || !crimeMission.targetCar || crimeMission.unlocked) {
      return false;
    }
    return distXZ(player.position, crimeMission.targetCar.g.position) < 5.0;
  }

  function completeLockpick() {
    audio.unlock();
    lockpickOpen = false;
    const car = crimeMission?.type === 'boost' ? crimeMission.targetCar : undefined;
    if (crimeMission && crimeMission.type === 'boost' && car) {
      crimeMission.unlocked = true;
      crimeMission.hint = 'Доставь спорткар в зелёную зону';
      if (cur) setWeapon(null);
      inCar = car;
      car.speed = 0;
      carLookOffset = 0;
      cockpitHoodMat.color.setHex(car.color);
      player.position.copy(car.g.position);
      player.visible = false;
      setStatus('Замок взломан! Доставь спорткар в зелёную зону');
    }
    emitHud();
  }

  function cancelLockpick() {
    lockpickOpen = false;
    emitHud();
  }

  function triggerLockpickAlarm() {
    addWanted(25);
    setStatus('Сработала сигнализация! Внимание полиции выросло');
    emitHud();
  }

  function togglePhone() {
    audio.unlock();
    if (!started || arrestPhase !== 'none') return;
    const next = !phoneOpen;
    closeAllModals();
    phoneOpen = next;
    if (next) {
      firing = false;
      releaseCursor();
      audio.playPhoneBeep();
    }
    emitHud();
  }

  function setWaypointWorld(wx: number, wz: number, label = 'Метка', colorHex = 0x38bdf8, colorCss = '#38bdf8') {
    customWaypoint = {
      x: Math.max(-LIM + 6, Math.min(LIM - 6, wx)),
      z: Math.max(-LIM + 6, Math.min(LIM - 6, wz)),
      label,
      colorHex,
      colorCss,
    };
    audio.playPhoneBeep();
    setStatus(`Маршрут установлен: ${label} (${Math.round(distXZ(player.position, customWaypoint))}м)`);
    drawFullMap();
    emitHud();
  }

  function clearWaypoint() {
    customWaypoint = null;
    drawFullMap();
    emitHud();
  }

  function setWaypointPreset(
    preset: 'viktor' | 'hospital' | 'prison' | 'house' | 'clothes' | 'paint' | 'cleaner' | 'loader' | 'barista' | 'shop'
  ) {
    audio.unlock();
    if (preset === 'viktor') {
      contactTracked = true;
      setWaypointWorld(CONTACT_POS.x, CONTACT_POS.z, 'Аноним', 0xf59e0b, '#f59e0b');
    } else if (preset === 'hospital') {
      setWaypointWorld(hospitalPos.x, hospitalPos.z, 'Больница', 0xef4444, '#f87171');
    } else if (preset === 'prison') {
      setWaypointWorld(PRISON_BLOCK[0] * STEP + STEP / 2, PRISON_BLOCK[1] * STEP + STEP / 2, 'Тюрьма', 0x94a3b8, '#cbd5e1');
    } else if (preset === 'house') {
      setWaypointWorld(playerHouse.x, playerHouse.z, houseOwned ? 'Мой дом' : 'Дом', 0x22c55e, '#4ade80');
    } else if (preset === 'clothes') {
      setWaypointWorld(clothingStore.x, clothingStore.z, 'Одежда', 0xf2e8cf, '#f2e8cf');
    } else if (preset === 'paint') {
      const np = nearestPaintShop();
      setWaypointWorld(np.p.x, np.p.z, 'Покраска', 0xc084fc, '#c084fc');
    } else if (preset === 'cleaner' || preset === 'loader' || preset === 'barista') {
      const j = jobs.find((x) => x.id === preset);
      if (j) setWaypointWorld(j.x, j.z, j.name, preset === 'cleaner' ? 0x22d3ee : preset === 'loader' ? 0xfb923c : 0x34d399, preset === 'cleaner' ? '#22d3ee' : preset === 'loader' ? '#fb923c' : '#34d399');
    } else if (preset === 'shop') {
      const ns = nearestShop();
      setWaypointWorld(ns.s.x, ns.s.z, 'Магазин', 0xfacc15, '#facc15');
    }
  }

  function trackContact() {
    audio.unlock();
    contactTracked = true;
    setWaypointWorld(CONTACT_POS.x, CONTACT_POS.z, 'Аноним', 0xf59e0b, '#f59e0b');
  }

  function closeContactMenu() {
    contactMenuOpen = false;
    emitHud();
  }

  function buyOrWearOutfit(id: string) {
    audio.unlock();
    const def = OUTFITS.find((o) => o.id === id);
    if (!def) return;
    if (!ownedOutfits.has(id)) {
      if (cash < def.price) {
        setStatus(`Нужно $${def.price} для «${def.name}»`);
        emitHud();
        return;
      }
      cash -= def.price;
      ownedOutfits.add(id);
      audio.playCash();
    }
    activeOutfit = id;
    if (!activeJobShift) applyUniform(null);
    setStatus(activeJobShift ? `Куплено: ${def.name} (наденется после смены)` : `Надето: ${def.name}`);
    emitHud();
  }

  function closeClothingStore() {
    clothingStoreOpen = false;
    emitHud();
  }

  function openOutfitMenu() {
    audio.unlock();
    closeAllModals();
    clothingStoreOpen = true;
    firing = false;
    releaseCursor();
    emitHud();
  }

  function buyHouse() {
    audio.unlock();
    if (houseOwned) return;
    if (cash < HOUSE_PRICE) {
      setStatus(`Нужно $${HOUSE_PRICE} для покупки дома`);
      emitHud();
      return;
    }
    cash -= HOUSE_PRICE;
    houseOwned = true;
    playerHouse.signMesh.material = houseOwnedSignM;
    audio.playCash();
    setStatus('Поздравляем! Дом куплен! Теперь тут есть отдых, гардероб и сейф для оружия и денег.');
    emitHud();
  }

  function restAtHouse() {
    audio.unlock();
    if (!houseOwned) return;
    hp = maxHp;
    audio.playCash();
    setStatus('Ты отдохнул дома: здоровье полностью восстановлено!');
    emitHud();
  }

  function layLowAtHouse() {
    audio.unlock();
    if (!houseOwned) return;
    if (wanted <= 0 && wantedHeat <= 0) {
      setStatus('Сейчас розыска нет');
      emitHud();
      return;
    }
    wantedHeat = Math.max(0, wantedHeat - STAR_HEAT);
    wanted = Math.min(6, Math.floor(wantedHeat / STAR_HEAT));
    calmT = 0;
    if (wanted === 0) clearAllPolice();
    setStatus(wanted > 0 ? `Ты залёг на дно: розыск снижен до ${wanted}★` : 'Розыск снят!');
    emitHud();
  }

  function depositCash(amount: number) {
    audio.unlock();
    if (!houseOwned || cash <= 0) return;
    const take = amount < 0 ? cash : Math.min(cash, amount);
    if (take <= 0) return;
    cash -= take;
    stashCash += take;
    audio.playCash();
    setStatus(`В сейф положено $${take} (в сейфе: $${stashCash})`);
    emitHud();
  }

  function withdrawCash(amount: number) {
    audio.unlock();
    if (!houseOwned || stashCash <= 0) return;
    const take = amount < 0 ? stashCash : Math.min(stashCash, amount);
    if (take <= 0) return;
    stashCash -= take;
    cash += take;
    audio.playCash();
    setStatus(`Из сейфа взято $${take} (в сейфе: $${stashCash})`);
    emitHud();
  }

  function depositWeapon(id: WeaponId) {
    audio.unlock();
    if (!houseOwned || !own[id]) return;
    own[id] = false;
    stashOwn[id] = true;
    stashAmmo[id] += ammo[id];
    ammo[id] = 0;
    if (cur === id) setWeapon(null);
    audio.playPhoneBeep();
    setStatus(`${WEAPONS[id].name} убран в сейф (не пропадёт при смерти)`);
    emitHud();
  }

  function withdrawWeapon(id: WeaponId) {
    audio.unlock();
    if (!houseOwned || !stashOwn[id]) return;
    stashOwn[id] = false;
    own[id] = true;
    ammo[id] += stashAmmo[id];
    stashAmmo[id] = 0;
    audio.playAmmoPickup();
    setStatus(`${WEAPONS[id].name} взят из сейфа`);
    emitHud();
  }

  function closeHouseMenu() {
    houseMenuOpen = false;
    emitHud();
  }

  function toggleMap() {
    audio.unlock();
    if (!started || arrestPhase !== 'none') return;
    const next = !mapOpen;
    closeAllModals();
    mapOpen = next;
    if (next) {
      firing = false;
      releaseCursor();
      drawFullMap();
    }
    emitHud();
  }

  function closeMap() {
    mapOpen = false;
    emitHud();
  }

  function action() {
    audio.unlock();
    if (arrestPhase !== 'none') return;
    if (mapOpen) {
      closeMap();
      return;
    }
    if (paintShopOpen) {
      closePaintShop();
      return;
    }
    if (shopOpen) {
      closeShop();
      return;
    }
    if (clothingStoreOpen) {
      closeClothingStore();
      return;
    }
    if (houseMenuOpen) {
      closeHouseMenu();
      return;
    }
    if (contactMenuOpen) {
      closeContactMenu();
      return;
    }
    if (lockpickOpen) {
      cancelLockpick();
      return;
    }
    if (phoneOpen) {
      phoneOpen = false;
      emitHud();
      return;
    }
    if (inCar) {
      const np = nearestPaintShop();
      if (np.p.inside || np.d < 10) {
        openPaintShop();
        return;
      }
      player.position.copy(findSafeExitPos(inCar));
      inCar.speed = 0;
      inCar = null;
      carLookOffset = 0;
      player.visible = true;
      setStatus('Ты вышел из машины');
      emitHud();
      return;
    }
    // Contact NPC takes priority when close
    if (isNearContact()) {
      firing = false;
      releaseCursor();
      contactMenuOpen = true;
      audio.playPhoneBeep();
      emitHud();
      return;
    }
    // Clothing store
    if (isNearClothingStore()) {
      firing = false;
      releaseCursor();
      clothingStoreOpen = true;
      emitHud();
      return;
    }
    // Buyable House
    if (isNearHouse()) {
      firing = false;
      releaseCursor();
      houseMenuOpen = true;
      emitHud();
      return;
    }
    // Shift locker takes priority near locker
    const lockerSite = findNearestShiftLocker();
    if (lockerSite) {
      toggleShift(lockerSite);
      return;
    }
    if (findNearestPuddle()) {
      tryScrubPuddle();
      return;
    }
    if (tryJobCarryTask()) return;

    // Locked boost mission car -> launch lockpicking mini-game!
    if (isNearBoostCarLocked()) {
      firing = false;
      releaseCursor();
      lockpickOpen = true;
      audio.playLockClick();
      emitHud();
      return;
    }

    const c = cars.find((v) => !v.police && distXZ(player.position, v.g.position) < 4.6);
    if (c) {
      if (cur) setWeapon(null);
      const msg = c.traffic ? carjack(c) : null;
      inCar = c;
      c.speed = 0;
      carLookOffset = 0;
      cockpitHoodMat.color.setHex(c.color);
      player.position.copy(c.g.position);
      player.visible = false;
      setStatus(msg || `Ты сел в машину (${CAR_CLASS_LABELS[c.style]})`);
      emitHud();
      return;
    }
    const ns = nearestShop();
    if (ns.d < 10) {
      firing = false;
      releaseCursor();
      shopOpen = ns.s;
      emitHud();
      return;
    }
    setStatus('Подойди к машине, магазину, ОДЕЖДЕ, ДОМУ, СВЯЗНОМУ или шкафчику СМЕНА');
    emitHud();
  }

  function closeShop() {
    shopOpen = null;
    emitHud();
  }

  function buyWeaponOrAmmo(k: WeaponId) {
    audio.unlock();
    const w = WEAPONS[k];
    if (own[k]) {
      if (!w.pack || !w.packPrice) return;
      if (cash < w.packPrice) {
        setStatus('Не хватает денег');
        emitHud();
        return;
      }
      cash -= w.packPrice;
      ammo[k] += w.pack;
      audio.playCash();
      setStatus(`${w.name}: +${w.pack} патронов`);
    } else {
      if (cash < w.gunPrice) {
        setStatus('Не хватает денег');
        emitHud();
        return;
      }
      cash -= w.gunPrice;
      own[k] = true;
      if (w.pack) ammo[k] += w.pack;
      audio.playCash();
      setStatus(`Куплено: ${w.name}`);
    }
    emitHud();
  }

  function robShop() {
    if (!shopOpen || shopOpen.robbed) return;
    shopOpen.robbed = true;
    const isContract = crimeMission && crimeMission.type === 'rob' && crimeMission.targetShop === shopOpen;
    if (isContract && crimeMission) {
      const reward = crimeMission.reward;
      const heatGain = reward <= 1500 ? 120 : reward <= 2800 ? 200 : 310;
      cash += reward;
      crimeCompleted += 1;
      addWanted(heatGain);
      audio.playCash();
      setStatus(`Контракт выполнен! Магазин ограблен: +$${reward} · Розыск вырос!`);
      crimeMission = null;
      shopTargetRing.visible = false;
    } else {
      cash += 250;
      addWanted(115);
      audio.playCash();
      setStatus('Магазин ограблен: +$250. Выехал патруль!');
    }
    emitHud();
  }

  // ---------------- Shooting & Knife ----------------
  const ray = new THREE.Raycaster();
  const bulletGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.05, 0.8));
  const pelletGeo = trackGeo(new THREE.BoxGeometry(0.04, 0.04, 0.3));
  const bulletMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfff0a0 }));
  const copBulletGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.09, 0.65));
  const copBulletMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xff5a36 }));

  function aimPoint(): THREE.Vector3 {
    camera.updateMatrixWorld();
    ray.setFromCamera(new THREE.Vector2(0, cameraMode === 'fp' ? 0 : 0.04), camera);
    const o = ray.ray.origin;
    const d = ray.ray.direction;
    let tMax = 90;
    if (d.y < -1e-4) tMax = Math.min(tMax, -o.y / d.y);
    const oo = [o.x, o.y, o.z];
    const dd = [d.x, d.y, d.z];
    for (const b of buildings) {
      if (Math.abs(b.x - o.x) > 100 || Math.abs(b.z - o.z) > 100) continue;
      const mn = [b.x - b.w / 2, 0, b.z - b.d / 2];
      const mx = [b.x + b.w / 2, b.h, b.z + b.d / 2];
      let t0 = 0;
      let t1 = tMax;
      let hit = true;
      for (let k = 0; k < 3; k++) {
        if (Math.abs(dd[k]) < 1e-6) {
          if (oo[k] < mn[k] || oo[k] > mx[k]) {
            hit = false;
            break;
          }
        } else {
          let a = (mn[k] - oo[k]) / dd[k];
          let c = (mx[k] - oo[k]) / dd[k];
          if (a > c) {
            const s = a;
            a = c;
            c = s;
          }
          t0 = Math.max(t0, a);
          t1 = Math.min(t1, c);
          if (t0 > t1) {
            hit = false;
            break;
          }
        }
      }
      if (hit && t0 < tMax) tMax = t0;
    }

    let best: THREE.Vector3 | null = null;
    let bt = tMax;

    for (const car of cars) {
      if (Math.abs(car.g.position.x - o.x) > 70 || Math.abs(car.g.position.z - o.z) > 70) continue;
      for (const w of car.wheels) {
        if (w.flat) continue;
        w.pivot.getWorldPosition(_vecW);
        _vecB.copy(_vecW).sub(o);
        const t = _vecB.dot(d);
        if (t < 1.2 || t > bt) continue;
        if (_vecB.addScaledVector(d, -t).length() < 0.56) {
          bt = t;
          best = _vecW.clone();
        }
      }
    }

    for (const cop of cops) {
      if (cop.dead) continue;
      for (const [h, r] of PED_PTS) {
        _vecA.set(cop.g.position.x, cop.g.position.y + h, cop.g.position.z);
        _vecB.copy(_vecA).sub(o);
        const t = _vecB.dot(d);
        if (t < 1.2 || t > bt) continue;
        if (_vecB.addScaledVector(d, -t).length() < r + 0.12) {
          bt = t;
          best = _vecA.clone();
        }
      }
    }

    for (const n of pedestrians) {
      if (n.dead) continue;
      for (const [h, r] of PED_PTS) {
        _vecA.set(n.g.position.x, n.g.position.y + h, n.g.position.z);
        _vecB.copy(_vecA).sub(o);
        const t = _vecB.dot(d);
        if (t < 1.5 || t > bt) continue;
        if (_vecB.addScaledVector(d, -t).length() < r) {
          bt = t;
          best = _vecA.clone();
        }
      }
    }
    return best || o.clone().addScaledVector(d, tMax);
  }

  function knifeHit() {
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);

    for (const car of cars) {
      if (distXZ(player.position, car.g.position) > 4.2) continue;
      for (const w of car.wheels) {
        if (w.flat) continue;
        w.pivot.getWorldPosition(_vecW);
        if (Math.hypot(_vecW.x - player.position.x, _vecW.z - player.position.z) < 2.2) {
          popTire(car, w, _vecW.clone());
          return;
        }
      }
    }

    for (const cop of cops) {
      if (cop.dead) continue;
      const px = cop.g.position.x - player.position.x;
      const pz = cop.g.position.z - player.position.z;
      const d = Math.hypot(px, pz);
      if (d > 2.9 || (px * fx + pz * fz) / (d || 1) < 0.05) continue;
      damageCop(cop, WEAPONS.knife.damage, { x: fx, z: fz }, new THREE.Vector3(cop.g.position.x, 1.15, cop.g.position.z));
      return;
    }

    for (const n of pedestrians) {
      const px = n.g.position.x - player.position.x;
      const pz = n.g.position.z - player.position.z;
      const d = Math.hypot(px, pz);
      if (d > 2.8 || (px * fx + pz * fz) / (d || 1) < 0.05) continue;
      if (!n.dead) {
        killPed(n, { x: fx, z: fz }, new THREE.Vector3(n.g.position.x, 1.15, n.g.position.z));
        return;
      }
      if (n.fd && n.t < 11.5) {
        bleedMore(n, { x: fx, z: fz }, new THREE.Vector3(n.g.position.x + n.fd.x, 0.3, n.g.position.z + n.fd.z));
        return;
      }
    }
  }

  function shoot() {
    audio.unlock();
    if (!started || inCar || isAnyModalOpen() || wheelOpen || arrestPhase !== 'none') return;

    if (!cur && findNearestPuddle()) {
      tryScrubPuddle();
      return;
    }
    if (!cur && tryJobCarryTask()) return;

    if (!cur) {
      setStatus('Сначала возьми оружие (Tab / кнопка ОРУЖИЕ)');
      emitHud();
      return;
    }
    if (cool > 0) return;
    const w = WEAPONS[cur];
    if (w.melee) {
      cool = w.rate;
      stab = STAB_DUR;
      stabDidHit = false;
      stabAlt = !stabAlt;
      audio.playKnifeSwing();
      return;
    }
    if (ammo[cur] <= 0) {
      cool = 0.3;
      setStatus('Нет патронов — купи в магазине');
      emitHud();
      return;
    }
    cool = w.rate;
    ammo[cur] -= 1;
    audio.playGunshot(cur === 'shotgun' ? 'shotgun' : cur === 'm4' ? 'm4' : 'glock');

    const target = aimPoint();
    const activeModel = cameraMode === 'fp' ? fpModels[cur] : models[cur];
    activeModel.f.getWorldPosition(_vecM);
    const base = target.sub(_vecM).normalize();
    const n = w.pellets || 1;
    const spread = w.spread || 0;
    for (let i = 0; i < n; i++) {
      const d = base.clone();
      if (n > 1) {
        d.x += (Math.random() - 0.5) * spread * 2;
        d.y += (Math.random() - 0.5) * spread * 2;
        d.z += (Math.random() - 0.5) * spread * 2;
        d.normalize();
      }
      const m = new THREE.Mesh(n > 1 ? pelletGeo : bulletGeo, bulletMat);
      m.position.copy(_vecM);
      m.lookAt(_vecM.clone().add(d));
      scene.add(m);
      shots.push({ mesh: m, dir: d, prev: _vecM.clone(), life: n > 1 ? 0.38 : 1.4, damage: w.damage, fromCop: false, speed: 82 });
    }
    recoil = w.recoil || 0.1;
    flashT = 0.06;
    activeModel.f.visible = true;
    emitHud();
  }

  function jump() {
    if (!inCar && jumpT <= 0 && arrestPhase === 'none') jumpT = JUMP_DUR;
  }

  // ---------------- Police (fair scaling: 1★=1 car/2 cops ... 6★=6 cars/12 cops!) ----------------
  function removePoliceCar(pc: Car) {
    scene.remove(pc.g);
    let i = cars.indexOf(pc);
    if (i >= 0) cars.splice(i, 1);
    i = policeCars.indexOf(pc);
    if (i >= 0) policeCars.splice(i, 1);
  }

  function removeCopAt(idx: number) {
    const cop = cops[idx];
    clearPool(cop);
    scene.remove(cop.g);
    cop.uniformMat.dispose();
    cops.splice(idx, 1);
  }

  function clearAllPolice() {
    while (policeCars.length) removePoliceCar(policeCars[0]);
    while (cops.length) removeCopAt(cops.length - 1);
  }

  function spawnPoliceCar(asSwat = false) {
    const tp = inCar ? inCar.g.position : player.position;
    const lim = LIM - 25;
    for (let k = 0; k < 30; k++) {
      const ang = Math.atan2(-tp.z, -tp.x) + (Math.random() - 0.5) * (k < 15 ? 2.4 : Math.PI * 2);
      const d = 52 + Math.random() * 44;
      let x = Math.max(-lim, Math.min(lim, tp.x + Math.cos(ang) * d));
      let z = Math.max(-lim, Math.min(lim, tp.z + Math.sin(ang) * d));
      if (Math.random() < 0.5) z = Math.round(z / STEP) * STEP + 2;
      else x = Math.round(x / STEP) * STEP + 2;
      if (Math.hypot(x - tp.x, z - tp.z) < 38 || carBlocked(x, z)) continue;
      const c = asSwat
        ? makeCar(x, z, 0x181f29, 'swat', true, false, 0, true)
        : makeCar(x, z, 0xe4e7e9, 'sedan', true, false, 0, false);
      policeCars.push(c);
      if (asSwat) setStatus('На вызов выехал броневик S.W.A.T.!');
      return;
    }
  }

  function deployOfficersFromCar(pc: Car) {
    pc.copsDeployed = true;
    const sx = Math.cos(pc.a);
    const sz = -Math.sin(pc.a);
    const fx = Math.sin(pc.a);
    const fz = Math.cos(pc.a);
    if (pc.swat) {
      // 3-4 armored SWAT troopers jump out from rear/sides with rifles & shotgun
      const spots: Array<[number, number, WeaponId]> = [
        [-sx * 2.25 - fx * 1.2, -sz * 2.25 - fz * 1.2, 'm4'],
        [sx * 2.25 - fx * 1.2, sz * 2.25 - fz * 1.2, 'm4'],
        [-fx * 3.6 - sx * 0.9, -fz * 3.6 - sz * 0.9, 'shotgun'],
        [-fx * 3.6 + sx * 0.9, -fz * 3.6 + sz * 0.9, 'm4'],
      ];
      for (const [ox, oz, wId] of spots) {
        const tx = pc.g.position.x + ox;
        const tz = pc.g.position.z + oz;
        createCop(blocked(tx, tz) ? pc.g.position.x : tx, blocked(tx, tz) ? pc.g.position.z : tz, pc, true, wId);
      }
      setStatus('Высадился отряд S.W.A.T.! Осторожно, автоматы и дробовик!');
    } else {
      for (const side of [-1, 1]) {
        const ox = pc.g.position.x + sx * 2.15 * side;
        const oz = pc.g.position.z + sz * 2.15 * side;
        const spawnX = blocked(ox, oz) ? pc.g.position.x : ox;
        const spawnZ = blocked(ox, oz) ? pc.g.position.z : oz;
        createCop(spawnX, spawnZ, pc, false, 'glock');
      }
      setStatus('Патруль вышел из машины! Отстреливайся или уходи!');
    }
  }

  function triggerArrestSequence() {
    if (arrestPhase !== 'none') return;
    closeAllModals();
    respawnKind = 'prison';
    arrestWasInCar = !!inCar;
    arrestPhase = 'fadeIn';
    arrestTimer = 0;
    arrestText = arrestWasInCar ? 'ВАС ВЫТАЩИЛИ ИЗ МАШИНЫ И АРЕСТОВАЛИ' : 'ВАС АРЕСТОВАЛИ';
    firing = false;
    bustT = 0;
    bustMode = 'none';
    audio.playBusted();
    emitHud();
  }

  function triggerDeathSequence() {
    if (arrestPhase !== 'none') return;
    closeAllModals();
    respawnKind = 'hospital';
    arrestWasInCar = !!inCar;
    arrestPhase = 'fadeIn';
    arrestTimer = 0;
    arrestText = 'ВЫ ПОГИБЛИ';
    firing = false;
    bustT = 0;
    bustMode = 'none';
    audio.playBusted();
    emitHud();
  }

  function finalizeRespawn() {
    if (inCar) {
      inCar.speed = 0;
      inCar = null;
      carLookOffset = 0;
    }
    cash = 0;
    hp = maxHp;
    for (const k of WEAPON_ORDER) {
      own[k] = false;
      ammo[k] = 0;
    }
    cur = null;
    for (const key of WEAPON_ORDER) {
      models[key].g.visible = false;
      fpModels[key].g.visible = false;
    }
    activeJobShift = null;
    carryingItem = 'none';
    applyUniform(null);
    wanted = 0;
    wantedHeat = 0;
    calmT = 0;
    bustT = 0;
    bustMode = 'none';
    clearAllPolice();
    clearAllLoot();
    if (crimeMission) {
      crimeMission = null;
      clearMissionMarkers();
    }

    if (respawnKind === 'hospital') {
      player.position.copy(HOSPITAL_RELEASE);
      player.visible = true;
      yaw = Math.PI;
      pitch = 0;
      arrestText = 'ВЫ ВОЗЛЕ БОЛЬНИЦЫ';
      setStatus('Вы очнулись возле больницы: деньги, оружие и розыск сброшены');
    } else {
      // Teleport right outside the PRISON gate facing the street!
      player.position.copy(PRISON_RELEASE);
      player.visible = true;
      yaw = Math.PI; // looking south away from prison
      pitch = 0;
      arrestText = 'ВЫ ВОЗЛЕ ЗДАНИЯ ТЮРЬМЫ';
      setStatus('Ты вышел из тюрьмы: деньги, оружие и звёзды сброшены');
    }
    emitHud();
  }

  // ---- Solid Line-of-Sight & Bullet Collision Helpers ----
  function segHitsBuilding(a: THREE.Vector3, b: THREE.Vector3): boolean {
    const oo = [a.x, a.y, a.z];
    const dd = [b.x - a.x, b.y - a.y, b.z - a.z];
    const minX = Math.min(a.x, b.x) - 1;
    const maxX = Math.max(a.x, b.x) + 1;
    const minZ = Math.min(a.z, b.z) - 1;
    const maxZ = Math.max(a.z, b.z) + 1;
    for (const bl of buildings) {
      if (bl.x + bl.w / 2 < minX || bl.x - bl.w / 2 > maxX || bl.z + bl.d / 2 < minZ || bl.z - bl.d / 2 > maxZ) {
        continue;
      }
      const mn = [bl.x - bl.w / 2, 0, bl.z - bl.d / 2];
      const mx = [bl.x + bl.w / 2, bl.h, bl.z + bl.d / 2];
      let t0 = 0;
      let t1 = 1;
      let hit = true;
      for (let k = 0; k < 3; k++) {
        if (Math.abs(dd[k]) < 1e-6) {
          if (oo[k] < mn[k] || oo[k] > mx[k]) {
            hit = false;
            break;
          }
        } else {
          let ta = (mn[k] - oo[k]) / dd[k];
          let tb = (mx[k] - oo[k]) / dd[k];
          if (ta > tb) {
            const s = ta;
            ta = tb;
            tb = s;
          }
          t0 = Math.max(t0, ta);
          t1 = Math.min(t1, tb);
          if (t0 > t1) {
            hit = false;
            break;
          }
        }
      }
      if (hit) return true;
    }
    return false;
  }

  function segHitsCar(a: THREE.Vector3, b: THREE.Vector3, ignoreCar: Car | null, ignoreCar2: Car | null = null): Car | null {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    for (const c of cars) {
      if (c === ignoreCar || c === ignoreCar2) continue;
      const cx = c.g.position.x;
      const cz = c.g.position.z;
      const maxR = c.style === 'truck' || c.style === 'swat' ? 3.5 : 2.9;
      if (
        cx + maxR < Math.min(a.x, b.x) ||
        cx - maxR > Math.max(a.x, b.x) ||
        cz + maxR < Math.min(a.z, b.z) ||
        cz - maxR > Math.max(a.z, b.z)
      ) {
        continue;
      }
      const P = PROF[c.style];
      const maxH = c.style === 'truck' ? 2.8 : c.style === 'swat' ? 2.4 : 1.55;
      // Transform segment into car local space for accurate rotated chassis hit test
      const cos = Math.cos(-c.a);
      const sin = Math.sin(-c.a);
      const rax = a.x - cx;
      const raz = a.z - cz;
      const oLx = rax * cos + raz * sin;
      const oLz = -rax * sin + raz * cos;
      const dLx = dx * cos + dz * sin;
      const dLz = -dx * sin + dz * cos;
      const oo = [oLx, a.y, oLz];
      const dd = [dLx, dy, dLz];
      const mn = [-P.w * 0.52, 0.25, -P.len];
      const mx = [P.w * 0.52, maxH, P.len];
      let t0 = 0;
      let t1 = 1;
      let hit = true;
      for (let k = 0; k < 3; k++) {
        if (Math.abs(dd[k]) < 1e-6) {
          if (oo[k] < mn[k] || oo[k] > mx[k]) {
            hit = false;
            break;
          }
        } else {
          let ta = (mn[k] - oo[k]) / dd[k];
          let tb = (mx[k] - oo[k]) / dd[k];
          if (ta > tb) {
            const s = ta;
            ta = tb;
            tb = s;
          }
          t0 = Math.max(t0, ta);
          t1 = Math.min(t1, tb);
          if (t0 > t1) {
            hit = false;
            break;
          }
        }
      }
      if (hit) return c;
    }
    return null;
  }

  function hasLineOfSight(from: THREE.Vector3, to: THREE.Vector3, ignoreCar: Car | null, ignoreCar2: Car | null = null): boolean {
    if (segHitsBuilding(from, to)) return false;
    if (segHitsCar(from, to, ignoreCar, ignoreCar2)) return false;
    return true;
  }

  function updatePolice(dt: number, nowSec: number) {
    if (arrestPhase !== 'none') return;
    if (wanted === 0) {
      if (policeCars.length || cops.length) clearAllPolice();
      bustT = 0;
      bustMode = 'none';
      calmT = 0;
      return;
    }

    // Proportional scaling + SWAT armored trucks at high wanted (4★+)!
    const wantSwat = wanted >= 6 ? 2 : wanted >= 4 ? 1 : 0;
    const wantTotalCars = Math.min(6, Math.max(1, wanted));
    const currentSwat = policeCars.filter((pc) => pc.swat).length;
    const currentRegular = policeCars.length - currentSwat;
    const wantRegular = Math.max(1, wantTotalCars - wantSwat);
    const livingCopCount = cops.filter((c) => !c.dead).length;
    const maxLivingCops = wantRegular * 2 + wantSwat * 4;

    policeSpawnT += dt;
    if (policeSpawnT > 1.15 && livingCopCount < maxLivingCops) {
      if (currentSwat < wantSwat) {
        policeSpawnT = 0;
        spawnPoliceCar(true);
      } else if (currentRegular < wantRegular) {
        policeSpawnT = 0;
        spawnPoliceCar(false);
      }
    }

    const tp = inCar ? inCar.g.position : player.position;
    let minActiveDist = 1e9;
    const flashOn = Math.floor(nowSec * 8) % 2 === 0;

    for (let i = policeCars.length - 1; i >= 0; i--) {
      const pc = policeCars[i];
      if (pc.redLight && pc.blueLight) {
        (pc.redLight.material as THREE.MeshBasicMaterial).color.setHex(flashOn ? 0xff2222 : 0x551111);
        (pc.blueLight.material as THREE.MeshBasicMaterial).color.setHex(flashOn ? 0x112b55 : 0x2299ff);
      }

      const g = pc.g;
      const dx = tp.x - g.position.x;
      const dz = tp.z - g.position.z;
      const d = Math.hypot(dx, dz);
      if (!pc.disabled) minActiveDist = Math.min(minActiveDist, d);

      if (Math.abs(pc.spinVel) > 0.05) {
        pc.a += pc.spinVel * dt;
        pc.spinVel *= Math.exp(-2.8 * dt);
        pc.driftSmokeT -= dt;
        if (pc.driftSmokeT <= 0) {
          pc.driftSmokeT = 0.09;
          spray(new THREE.Vector3(g.position.x, 0.25, g.position.z), { x: 0, z: 0 }, 2, smokeMat, false, true);
        }
      }
      if (pc.stopPauseT > 0) {
        pc.stopPauseT -= dt;
        g.rotation.y = pc.a;
        continue;
      }

      if (pc.copsDeployed && d > 72) {
        removePoliceCar(pc);
        continue;
      }
      if (pc.disabled) {
        g.rotation.y = pc.a;
        continue;
      }

      const flats = flatTireCount(pc);
      if (!pc.copsDeployed) {
        let da = Math.atan2(dx, dz) - pc.a;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        pc.a += Math.max(-2.8 * dt, Math.min(2.8 * dt, da));

        const targetStopDist = inCar ? 13 : 15;
        let maxSp = inCar ? 16.5 : 15.2;
        if (flats === 1) maxSp = 3.8;
        else if (flats >= 2) maxSp = 2.0;

        const speed = d > targetStopDist ? maxSp : Math.max(0, (d - 6) * 1.1);
        const nx = g.position.x + Math.sin(pc.a) * speed * dt;
        const nz = g.position.z + Math.cos(pc.a) * speed * dt;

        if (!carBlocked(nx, nz)) {
          g.position.x = nx;
          g.position.z = nz;
        } else if (!carBlocked(nx, g.position.z)) {
          g.position.x = nx;
        } else if (!carBlocked(g.position.x, nz)) {
          g.position.z = nz;
        } else if (d < 22) {
          deployOfficersFromCar(pc);
        }

        for (const o of policeCars) {
          if (o === pc) continue;
          const ox = g.position.x - o.g.position.x;
          const oz = g.position.z - o.g.position.z;
          const od = Math.hypot(ox, oz);
          if (od < 3.8 && od > 0.01) {
            g.position.x += (ox / od) * dt * 3;
            g.position.z += (oz / od) * dt * 3;
          }
        }
        g.rotation.y = pc.a;
        for (const w of pc.wheels) w.spinGroup.rotation.x += speed * dt * 2.2;

        const playerSlowInCar = inCar ? Math.abs(inCar.speed) < 12 : true;
        if ((d < (inCar ? 14 : 16.5) && (playerSlowInCar || d < 9.5)) || (flats > 0 && d < 28)) {
          deployOfficersFromCar(pc);
        }
      } else if (d > 28 && d < 66 && cops.filter((c) => !c.dead && c.car === pc).length === 0) {
        removePoliceCar(pc);
      }
    }

    let footBustRate = 0;
    let carBustRate = 0;
    for (let i = cops.length - 1; i >= 0; i--) {
      const cop = cops[i];
      if (cop.dead) {
        cop.t += dt;
        const f = Math.min(1, cop.t / 0.55);
        const e = f * f * (3 - 2 * f);
        cop.g.rotation.x = (Math.PI / 2) * e;
        cop.g.position.y = 0.17 * e;
        cop.arms[0].rotation.x = cop.arms[1].rotation.x = -e * 0.5;
        cop.legs[0].rotation.x = cop.legs[1].rotation.x = 0;
        if (cop.pool) {
          const s = Math.max(0, Math.min(1, (cop.t - 0.35) / 3.5));
          const ease = 1 - Math.pow(1 - s, 3);
          cop.pool.main.mesh.scale.set(
            cop.pool.main.size * ease * cop.pool.main.sx + 0.01,
            cop.pool.main.size * ease * cop.pool.main.sz + 0.01,
            1
          );
          for (const sp of cop.pool.spl) {
            const q = Math.max(0, Math.min(1, (cop.t - sp.delay) / 1.2));
            sp.mesh.scale.setScalar(sp.size * q + 0.01);
          }
          if (cop.t > 9) cop.pool.mat.opacity = Math.max(0, (0.95 * (12 - cop.t)) / 3);
        }
        if (cop.t > 12) removeCopAt(i);
        continue;
      }

      if (cop.hitFlash > 0) {
        cop.hitFlash -= dt;
        cop.uniformMat.color.setHex(cop.hitFlash > 0 ? 0xff4444 : cop.swat ? 0x1d232b : 0x1c3d75);
      }

      const dx = tp.x - cop.g.position.x;
      const dz = tp.z - cop.g.position.z;
      const d = Math.hypot(dx, dz);
      minActiveDist = Math.min(minActiveDist, d);

      if (d > 68) {
        removeCopAt(i);
        continue;
      }

      cop.g.rotation.y = Math.atan2(dx, dz);

      const stopD = inCar ? 2.6 : 1.7;
      const moveSp = cop.swat ? (inCar ? 6.9 : 5.9) : inCar ? 6.5 : 5.5;
      let moving = false;
      if (d > stopD) {
        moving = true;
        const nx = cop.g.position.x + (dx / d) * moveSp * dt;
        const nz = cop.g.position.z + (dz / d) * moveSp * dt;
        if (!blocked(nx, nz)) {
          cop.g.position.x = nx;
          cop.g.position.z = nz;
        } else if (!blocked(nx, cop.g.position.z)) {
          cop.g.position.x = nx;
        } else if (!blocked(cop.g.position.x, nz)) {
          cop.g.position.z = nz;
        }
      }

      for (const other of cops) {
        if (other === cop || other.dead) continue;
        const ox = cop.g.position.x - other.g.position.x;
        const oz = cop.g.position.z - other.g.position.z;
        const od = Math.hypot(ox, oz);
        if (od < 1.1 && od > 0.01) {
          cop.g.position.x += (ox / od) * dt * 2.5;
          cop.g.position.z += (oz / od) * dt * 2.5;
        }
      }

      cop.phase += dt;
      const sw = moving ? Math.sin(cop.phase * 10) * 0.68 : 0;
      cop.legs[0].rotation.x = sw;
      cop.legs[1].rotation.x = -sw;
      cop.arms[0].rotation.x = -sw * 0.7;
      cop.arms[1].rotation.x = -Math.PI / 2;

      cop.shootCool -= dt;
      cop.flashT = Math.max(0, cop.flashT - dt);
      cop.flash.visible = cop.flashT > 0;
      if (cop.shootCool <= 0 && d > 4.2 && d < (cop.swat ? 36 : 30) && !isAnyModalOpen()) {
        const origin = new THREE.Vector3(cop.g.position.x, 1.25, cop.g.position.z);
        const losTarget = new THREE.Vector3(tp.x, inCar ? 1.05 : 1.15, tp.z);
        // Officers only shoot if they have a clear line of sight (no firing through buildings or other cars)!
        if (!hasLineOfSight(origin, losTarget, cop.car, inCar)) {
          cop.shootCool = 0.25;
        } else {
          const baseRate = cop.swat
            ? cop.weapon === 'shotgun'
              ? 1.55
              : 0.65
            : Math.max(1.0, 2.0 - wanted * 0.14);
          cop.shootCool = baseRate + Math.random() * 0.35;
          cop.flashT = 0.085;
          cop.flash.visible = true;
          audio.playGunshot(cop.swat ? (cop.weapon === 'shotgun' ? 'shotgun' : 'm4') : 'cop');

          const spread = cop.weapon === 'shotgun' ? 1.9 : cop.swat ? 0.9 : 1.1;
          const target = new THREE.Vector3(
            tp.x + (Math.random() - 0.5) * spread,
            inCar ? 1.0 : 1.12,
            tp.z + (Math.random() - 0.5) * spread
          );
          const dir = target.sub(origin).normalize();
          const m = new THREE.Mesh(copBulletGeo, copBulletMat);
          m.position.copy(origin);
          m.lookAt(origin.clone().add(dir));
          scene.add(m);
          shots.push({
            mesh: m,
            dir,
            prev: origin.clone(),
            life: 1.2,
            damage: cop.swat ? (cop.weapon === 'shotgun' ? 14 : 11) : 9,
            fromCop: true,
            speed: cop.swat ? 42 : 34,
          });
        }
      }

      if (inCar) {
        if (d < 4.3 && Math.abs(inCar.speed) < 7.5) carBustRate += 0.75;
      } else {
        if (d < 2.65) footBustRate += 0.65;
      }
    }

    if (carBustRate > 0) {
      bustMode = 'car';
      bustT += dt * Math.min(1.6, carBustRate);
    } else if (footBustRate > 0) {
      bustMode = 'foot';
      bustT += dt * Math.min(1.6, footBustRate);
    } else {
      bustT = Math.max(0, bustT - dt * 1.2);
      if (bustT <= 0.02) bustMode = 'none';
    }

    if (bustT >= BUST_TIME) {
      triggerArrestSequence();
      return;
    }

    if (minActiveDist > 55) {
      calmT += dt;
      if (calmT >= STAR_DECAY_SECONDS) {
        calmT = 0;
        wanted = Math.max(0, wanted - 1);
        wantedHeat = wanted * STAR_HEAT;
        audio.playStarLost();
        if (wanted === 0) {
          clearAllPolice();
          setStatus('Розыск полностью снят! Полиция отстала.');
        } else {
          setStatus(`Одна звезда снята (осталось: ${wanted})`);
        }
        emitHud();
      }
    } else {
      calmT = Math.max(0, calmT - dt * 0.75);
    }
  }

  // ---------------- Full City Map (North-Up) ----------------
  function drawFullMap() {
    if (!fullMapCanvas) return;
    const ctx = fullMapCanvas.getContext('2d');
    if (!ctx) return;
    const W = fullMapCanvas.width;
    const H = fullMapCanvas.height;
    const span = 210; // -210..210 world units
    const toX = (wx: number) => ((wx + span) / (span * 2)) * W;
    const toY = (wz: number) => ((wz + span) / (span * 2)) * H;

    ctx.fillStyle = '#0c141d';
    ctx.fillRect(0, 0, W, H);

    // City blocks subtle fill
    ctx.fillStyle = '#182433';
    for (let i = -N; i < N; i++) {
      for (let j = -N; j < N; j++) {
        const bx = i * STEP + 4;
        const bz = j * STEP + 4;
        ctx.fillRect(toX(bx), toY(bz), toX(bx + STEP - 8) - toX(bx), toY(bz + STEP - 8) - toY(bz));
      }
    }

    // Building footprints
    ctx.fillStyle = '#263547';
    for (const b of buildings) {
      if (b.w < 1.5 || b.d < 1.5) continue;
      ctx.fillRect(toX(b.x - b.w / 2), toY(b.z - b.d / 2), ((b.w / (span * 2)) * W), ((b.d / (span * 2)) * H));
    }

    // Roads
    ctx.strokeStyle = '#0a0e14';
    ctx.lineWidth = (8 / (span * 2)) * W;
    for (let i = -N; i <= N; i++) {
      const r = i * STEP;
      ctx.beginPath();
      ctx.moveTo(toX(r), toY(-LIM));
      ctx.lineTo(toX(r), toY(LIM));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(toX(-LIM), toY(r));
      ctx.lineTo(toX(LIM), toY(r));
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(242, 190, 34, 0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);
    for (let i = -N; i <= N; i++) {
      const r = i * STEP;
      ctx.beginPath();
      ctx.moveTo(toX(r), toY(-LIM));
      ctx.lineTo(toX(r), toY(LIM));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(toX(-LIM), toY(r));
      ctx.lineTo(toX(LIM), toY(r));
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const drawTag = (wx: number, wz: number, bg: string, fg: string, symbol: string, label: string, r = 10) => {
      const x = toX(wx);
      const y = toY(wz);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = fg;
      ctx.font = 'bold 11px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(symbol, x, y + 0.5);
      if (label) {
        ctx.font = 'bold 9.5px Arial';
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillText(label, x + 1, y + r + 9);
        ctx.fillStyle = '#e6f0f7';
        ctx.fillText(label, x, y + r + 8);
      }
    };

    // Shops
    for (const s of shops) {
      drawTag(s.x, s.z, s.robbed ? '#6f6237' : '#e6b835', '#111', 'М', s.robbed ? '' : 'Магазин', 7);
    }
    // Paint shops
    for (const ps of paintShops) {
      drawTag(ps.x, ps.z, '#a855f7', '#fff', 'П', 'Покраска', 9);
    }
    // Jobs
    for (const j of jobs) {
      const col = j.id === 'cleaner' ? '#06b6d4' : j.id === 'loader' ? '#f97316' : '#10b981';
      const sym = j.id === 'cleaner' ? 'У' : j.id === 'loader' ? 'С' : 'К';
      const lbl = j.id === 'cleaner' ? 'Уборка' : j.id === 'loader' ? 'Склад' : 'Кафе';
      drawTag(j.x, j.z, col, '#111', sym, lbl, 9);
    }
    // Prison, Hospital, Clothing Store, House, Viktor Contact
    drawTag(PRISON_BLOCK[0] * STEP + STEP / 2, PRISON_BLOCK[1] * STEP + STEP / 2, '#64748b', '#fff', 'Т', 'Тюрьма', 10);
    drawTag(hospitalPos.x, hospitalPos.z, '#f8fafc', '#dc2626', '+', 'Больница', 11);
    drawTag(clothingStore.x, clothingStore.z, '#f2e8cf', '#111', 'О', 'Одежда', 10);
    drawTag(playerHouse.x, playerHouse.z, houseOwned ? '#22c55e' : '#cbd5e1', '#111', 'Д', houseOwned ? 'Мой дом' : 'Дом $1500', 10);
    drawTag(CONTACT_POS.x, CONTACT_POS.z, '#f59e0b', '#111', 'А', 'Аноним', 11);

    // Active criminal mission target
    if (crimeMission) {
      if (crimeMission.type === 'hit' && crimeMission.targetPed && !crimeMission.targetPed.dead) {
        drawTag(crimeMission.targetPed.g.position.x, crimeMission.targetPed.g.position.z, '#ef4444', '#fff', '!', 'ЦЕЛЬ', 11);
      } else if (crimeMission.type === 'rob' && crimeMission.targetShop) {
        const tx = toX(crimeMission.targetShop.x);
        const ty = toY(crimeMission.targetShop.z);
        ctx.strokeStyle = '#ff9900';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(tx, ty, 15, 0, Math.PI * 2);
        ctx.stroke();
      } else if (crimeMission.type === 'boost' && crimeMission.targetCar) {
        drawTag(crimeMission.targetCar.g.position.x, crimeMission.targetCar.g.position.z, '#f59e0b', '#111', '★', 'СПОРТКАР', 10);
        drawTag(BOOST_DROP_POS.x, BOOST_DROP_POS.z, '#10b981', '#111', '✓', 'СДАЧА', 11);
      }
    }

    // Custom Waypoint Pin
    if (customWaypoint) {
      drawTag(customWaypoint.x, customWaypoint.z, customWaypoint.colorCss, '#0b1118', '◈', customWaypoint.label, 11);
    }

    // Police & SWAT
    for (const pc of policeCars) {
      ctx.fillStyle = pc.swat ? '#2563eb' : '#ef4444';
      ctx.fillRect(toX(pc.g.position.x) - 4, toY(pc.g.position.z) - 4, 8, 8);
    }

    // Player chevron (north-up)
    const px = toX(player.position.x);
    const py = toY(player.position.z);
    const heading = cameraMode === 'fp' && inCar ? inCar.a + Math.PI + carLookOffset : yaw;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-heading);
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(-7, 8);
    ctx.lineTo(0, 4);
    ctx.lineTo(7, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ---------------- Minimap ----------------
  function drawMinimap() {
    if (!minimapCanvas) return;
    const ctx = minimapCanvas.getContext('2d');
    if (!ctx) return;
    const w = minimapCanvas.width;
    const h = minimapCanvas.height;
    const half = w / 2;
    const scale = 0.85;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(10, 20, 30, 0.84)';
    ctx.fillRect(0, 0, w, h);

    const px = player.position.x;
    const pz = player.position.z;
    const mapYaw = cameraMode === 'fp' && inCar ? inCar.a + Math.PI + carLookOffset : yaw;

    const toMap = (wx: number, wz: number): [number, number] => {
      const dx = wx - px;
      const dz = wz - pz;
      const c = Math.cos(mapYaw);
      const s = Math.sin(mapYaw);
      const rx = dx * c - dz * s;
      const rz = dx * s + dz * c;
      return [half + rx * scale, half + rz * scale];
    };

    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 5;
    for (let i = -N; i <= N; i++) {
      const r = i * STEP;
      const [x1, y1] = toMap(r, -LIM);
      const [x2, y2] = toMap(r, LIM);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const [x3, y3] = toMap(-LIM, r);
      const [x4, y4] = toMap(LIM, r);
      ctx.beginPath();
      ctx.moveTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.stroke();
    }

    // Prison (dark grey square)
    const [prx, pry] = toMap(PRISON_BLOCK[0] * STEP + STEP / 2, PRISON_BLOCK[1] * STEP + STEP / 2);
    ctx.fillStyle = '#9aa3ad';
    ctx.fillRect(prx - 5, pry - 5, 10, 10);
    ctx.fillStyle = '#111';
    ctx.font = 'bold 8px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Т', prx, pry + 3);

    // Hospital (white square with red cross)
    const [hx, hy] = toMap(hospitalPos.x, hospitalPos.z);
    ctx.fillStyle = '#f2f5f8';
    ctx.fillRect(hx - 5, hy - 5, 10, 10);
    ctx.fillStyle = '#d9262c';
    ctx.fillRect(hx - 1.3, hy - 3.6, 2.6, 7.2);
    ctx.fillRect(hx - 3.6, hy - 1.3, 7.2, 2.6);

    // Clothing Store (cream diamond)
    const [clx, cly] = toMap(clothingStore.x, clothingStore.z);
    ctx.fillStyle = '#f2e8cf';
    ctx.beginPath();
    ctx.moveTo(clx, cly - 5);
    ctx.lineTo(clx + 5, cly);
    ctx.lineTo(clx, cly + 5);
    ctx.lineTo(clx - 5, cly);
    ctx.closePath();
    ctx.fill();

    // House (green/gold square if owned, white border otherwise)
    const [hsx, hsy] = toMap(playerHouse.x, playerHouse.z);
    ctx.fillStyle = houseOwned ? '#33d68b' : '#cbd5e1';
    ctx.fillRect(hsx - 5, hsy - 5, 10, 10);
    ctx.fillStyle = '#111';
    ctx.fillText('Д', hsx, hsy + 3);

    // Contact NPC ("Аноним · Связной")
    const [cxm, cym] = toMap(CONTACT_POS.x, CONTACT_POS.z);
    if (contactTracked || distXZ(player.position, CONTACT_POS) < 70) {
      ctx.fillStyle = '#ffbb33';
      ctx.beginPath();
      ctx.arc(cxm, cym, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.fillText('А', cxm, cym + 3);
    }

    // Active criminal mission target blip
    if (crimeMission) {
      if (crimeMission.type === 'hit' && crimeMission.targetPed && !crimeMission.targetPed.dead) {
        const [tx, ty] = toMap(crimeMission.targetPed.g.position.x, crimeMission.targetPed.g.position.z);
        ctx.strokeStyle = '#ff3b3b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tx, ty, 6, 0, Math.PI * 2);
        ctx.stroke();
      } else if (crimeMission.type === 'rob' && crimeMission.targetShop) {
        const [tx, ty] = toMap(crimeMission.targetShop.x, crimeMission.targetShop.z);
        ctx.strokeStyle = '#ffaa2b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tx, ty, 6.5, 0, Math.PI * 2);
        ctx.stroke();
      } else if (crimeMission.type === 'boost' && crimeMission.targetCar) {
        const [tx, ty] = toMap(crimeMission.targetCar.g.position.x, crimeMission.targetCar.g.position.z);
        ctx.strokeStyle = '#ffbb33';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tx, ty, 6, 0, Math.PI * 2);
        ctx.stroke();
        const [dx, dy] = toMap(BOOST_DROP_POS.x, BOOST_DROP_POS.z);
        ctx.strokeStyle = '#3ef095';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(dx, dy, 6.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Paint shops
    for (const ps of paintShops) {
      const [mx, my] = toMap(ps.x, ps.z);
      ctx.fillStyle = '#c86cff';
      ctx.beginPath();
      ctx.moveTo(mx, my - 5);
      ctx.lineTo(mx + 5, my);
      ctx.lineTo(mx, my + 5);
      ctx.lineTo(mx - 5, my);
      ctx.closePath();
      ctx.fill();
    }

    // Jobs (colored by profession)
    for (const j of jobs) {
      const [mx, my] = toMap(j.x, j.z);
      ctx.fillStyle = j.id === 'cleaner' ? '#22e1f5' : j.id === 'loader' ? '#ff9933' : '#33d68b';
      ctx.fillRect(mx - 4, my - 4, 8, 8);
    }

    // Shops
    for (const s of shops) {
      const [mx, my] = toMap(s.x, s.z);
      ctx.fillStyle = s.robbed ? '#8b7a44' : '#ffcf3d';
      ctx.beginPath();
      ctx.arc(mx, my, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Police & SWAT trucks
    const blink = Math.floor(performance.now() / 180) % 2 === 0;
    for (const pc of policeCars) {
      const [mx, my] = toMap(pc.g.position.x, pc.g.position.z);
      if (pc.swat) {
        ctx.fillStyle = blink ? '#ff3a3a' : '#2a6eff';
        ctx.fillRect(mx - 5, my - 5, 10, 10);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(mx - 5, my - 5, 10, 10);
      } else {
        ctx.fillStyle = blink ? '#ff3a3a' : '#3a95ff';
        ctx.beginPath();
        ctx.arc(mx, my, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (const cop of cops) {
      if (cop.dead) continue;
      const [mx, my] = toMap(cop.g.position.x, cop.g.position.z);
      ctx.fillStyle = blink ? '#ff6a6a' : '#70b7ff';
      ctx.beginPath();
      ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (customWaypoint) {
      const [wxm, wym] = toMap(customWaypoint.x, customWaypoint.z);
      ctx.fillStyle = customWaypoint.colorCss;
      ctx.beginPath();
      ctx.arc(wxm, wym, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(half, half - 6);
    ctx.lineTo(half - 4.5, half + 5);
    ctx.lineTo(half, half + 2.5);
    ctx.lineTo(half + 4.5, half + 5);
    ctx.closePath();
    ctx.fill();
  }

  function getCrimeMissionView(): CrimeMissionView | null {
    if (!crimeMission) return null;
    let dist = 0;
    if (crimeMission.type === 'hit' && crimeMission.targetPed) {
      dist = Math.round(distXZ(player.position, crimeMission.targetPed.g.position));
    } else if (crimeMission.type === 'rob' && crimeMission.targetShop) {
      dist = Math.round(distXZ(player.position, crimeMission.targetShop));
    } else if (crimeMission.type === 'boost' && crimeMission.targetCar) {
      dist = Math.round(
        inCar === crimeMission.targetCar
          ? distXZ(player.position, BOOST_DROP_POS)
          : distXZ(player.position, crimeMission.targetCar.g.position)
      );
    }
    return {
      active: true,
      type: crimeMission.type,
      title: crimeMission.title,
      hint:
        crimeMission.type === 'boost' && inCar === crimeMission.targetCar
          ? 'Доставь спорткар в зелёную зону'
          : crimeMission.hint,
      reward: crimeMission.reward,
      dist,
    };
  }

  function emitHud() {
    const ns = nearestShop();
    const nj = nearestJobSite();
    const np = nearestPaintShop();
    const nearP = findNearestPuddle();
    const insideJob = jobs.find((j) => j.inside) || null;
    const cleanerJob = jobs.find((j) => j.id === 'cleaner');
    const lockerSite = findNearestShiftLocker();

    onHudUpdate({
      started,
      isPC,
      pointerLocked: document.pointerLockElement === renderer.domElement,
      cameraMode,
      cash,
      hp: Math.max(0, Math.round(hp)),
      maxHp,
      wanted,
      wantedHeat: Math.round(wantedHeat),
      wantedHeatProgress: wanted >= 6 ? 1 : (wantedHeat % STAR_HEAT) / STAR_HEAT,
      wantedDecayProgress: wanted > 0 ? Math.max(0, Math.min(1, calmT / STAR_DECAY_SECONDS)) : 0,
      wantedDecaySec: wanted > 0 ? Math.max(1, Math.ceil(STAR_DECAY_SECONDS - calmT)) : 0,
      wantedDecayActive: wanted > 0 && calmT > 0.25,
      inCar: !!inCar,
      carClassLabel: inCar ? CAR_CLASS_LABELS[inCar.style] : '',
      carSpeedKmh: inCar ? Math.round(Math.abs(inCar.speed) * 3.6) : 0,
      carFlatTires: inCar ? flatTireCount(inCar) : 0,
      nearLootCar: !!findNearestLootableCar(),
      nearPaintShop: !!inCar && (np.p.inside || np.d < 10),
      paintShopOpen,
      nearestShopDist: Math.round(ns.d),
      nearestJobDist: Math.round(nj.d),
      nearestPaintDist: Math.round(np.d),
      activeJobShift,
      insideJobId: insideJob ? insideJob.id : null,
      nearShiftLocker: lockerSite ? lockerSite.id : null,
      carryingItem,
      jobTasksDone,
      jobPuddlesLeft: cleanerJob ? cleanerJob.puddles.filter((p) => p.active).length : 0,
      nearPuddle: !!nearP && activeJobShift === 'cleaner',
      puddleProgress: nearP ? nearP.puddle.scrubs : 0,
      jobActionPrompt: getJobActionPrompt(),
      curWeapon: cur,
      weaponName: cur ? WEAPONS[cur].name : '',
      weaponIsMelee: cur ? !!WEAPONS[cur].melee : false,
      curAmmo: cur ? ammo[cur] : 0,
      own: { ...own },
      ammo: { ...ammo },
      status: statusText,
      bustProgress: Math.max(0, Math.min(1, bustT / BUST_TIME)),
      bustMode,
      arrestFade,
      arrestText,
      activeCopsOnFoot: cops.filter((c) => !c.dead).length,
      activeCopCars: policeCars.length,
      activeSwatTrucks: policeCars.filter((pc) => pc.swat).length,
      wheelOpen,
      wheelSel,
      shop: shopOpen ? { id: shopOpen.id, robbed: shopOpen.robbed } : null,
      nearClothingStore: isNearClothingStore(),
      clothingStoreOpen,
      ownedOutfits: Array.from(ownedOutfits),
      activeOutfit,
      nearHouse: isNearHouse(),
      houseOwned,
      houseMenuOpen,
      stashCash,
      stashOwn: { ...stashOwn },
      stashAmmo: { ...stashAmmo },
      phoneOpen,
      mapOpen,
      nearContact: isNearContact(),
      contactMenuOpen,
      contactTracked,
      contactDist: Math.round(distXZ(player.position, CONTACT_POS)),
      crimeMission: getCrimeMissionView(),
      crimeCompleted,
      nearBoostCar: isNearBoostCarLocked(),
      lockpickOpen,
      gameTimeText: `${String(Math.floor(timeOfDay)).padStart(2, '0')}:${String(Math.floor((timeOfDay % 1) * 60)).padStart(2, '0')}`,
      waypoint: customWaypoint
        ? {
            label: customWaypoint.label,
            dist: Math.round(distXZ(player.position, customWaypoint)),
            colorCss: customWaypoint.colorCss,
          }
        : null,
      nearestHospitalDist: Math.round(distXZ(player.position, hospitalPos)),
      nearestHouseDist: Math.round(distXZ(player.position, playerHouse)),
      nearestClothesDist: Math.round(distXZ(player.position, clothingStore)),
      hitMarker,
      damageFlash,
      muted: audio.muted,
    });
  }

  // ---------------- Input ----------------
  const cvs = renderer.domElement;

  const pickWheel = () => {
    const l = Math.hypot(wheelV.x, wheelV.y);
    if (l < 28) return;
    const n = WHEEL_ITEMS.length;
    const t = ((Math.atan2(wheelV.y, wheelV.x) + Math.PI / 2) / (2 * Math.PI)) * n;
    wheelSel = ((Math.round(t) % n) + n) % n;
    emitHud();
  };

  const openWheel = () => {
    if (!started || wheelOpen || inCar || isAnyModalOpen() || arrestPhase !== 'none') return;
    wheelOpen = true;
    firing = false;
    wheelV.x = wheelV.y = 0;
    wheelSel = Math.max(0, WHEEL_ITEMS.indexOf(cur));
    emitHud();
  };

  const closeWheel = () => {
    if (!wheelOpen) return;
    wheelOpen = false;
    const k = WHEEL_ITEMS[wheelSel];
    if (k === null || own[k]) setWeapon(k);
    else setStatus(`У тебя нет: ${WEAPONS[k].name} — купи в магазине`);
    emitHud();
  };

  const onCanvasPointerDown = (e: PointerEvent) => {
    audio.unlock();
    if (!started || isAnyModalOpen() || arrestPhase !== 'none') return;
    if (isPC) {
      if (document.pointerLockElement !== cvs) {
        cvs.requestPointerLock?.();
        return;
      }
      if (e.button === 0) {
        firing = true;
        shoot();
      }
      return;
    }
    if (e.clientX > window.innerWidth * 0.3 && e.clientY > window.innerHeight * 0.12) {
      look = { id: e.pointerId, x: e.clientX, y: e.clientY };
      cvs.setPointerCapture(e.pointerId);
    }
  };

  const onCanvasPointerMove = (e: PointerEvent) => {
    if (!isPC && look && look.id === e.pointerId) {
      const dx = e.clientX - look.x;
      const dy = e.clientY - look.y;
      if (inCar && cameraMode === 'fp') {
        carLookOffset = Math.max(-1.05, Math.min(1.05, carLookOffset - dx * 0.006));
      } else {
        yaw -= dx * 0.008;
      }
      const minP = cameraMode === 'fp' ? -0.82 : -0.55;
      pitch = Math.max(minP, Math.min(0.85, pitch - dy * 0.006));
      look.x = e.clientX;
      look.y = e.clientY;
    }
  };

  const onCanvasPointerUp = (e: PointerEvent) => {
    if (isPC) {
      if (e.button === 0) firing = false;
      return;
    }
    if (look && look.id === e.pointerId) look = null;
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!isPC || document.pointerLockElement !== cvs) return;
    if (wheelOpen) {
      wheelV.x += e.movementX;
      wheelV.y += e.movementY;
      const l = Math.hypot(wheelV.x, wheelV.y);
      if (l > 150) {
        wheelV.x *= 150 / l;
        wheelV.y *= 150 / l;
      }
      pickWheel();
      return;
    }
    if (inCar && cameraMode === 'fp') {
      carLookOffset = Math.max(-1.05, Math.min(1.05, carLookOffset - e.movementX * 0.0022));
    } else {
      yaw -= e.movementX * 0.0025;
    }
    const minP = cameraMode === 'fp' ? -0.82 : -0.55;
    pitch = Math.max(minP, Math.min(0.85, pitch - e.movementY * 0.0022));
  };

  const kc = (e: KeyboardEvent) =>
    e.code && e.code.startsWith('Key')
      ? e.code.slice(3).toLowerCase()
      : e.code && e.code.startsWith('Digit')
        ? e.code.slice(5)
        : e.key.toLowerCase();

  function toggleCursor() {
    if (!isPC || !started) return;
    if (document.pointerLockElement === cvs) {
      document.exitPointerLock?.();
    } else if (!isAnyModalOpen() && arrestPhase === 'none') {
      cvs.requestPointerLock?.();
    }
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (lockpickOpen) return;
    const k = kc(e);
    if (k === 'escape' && !e.repeat) {
      closeAllModals();
      emitHud();
      return;
    }
    if ((e.key === 'Alt' || e.code === 'AltLeft' || e.code === 'AltRight') && !e.repeat) {
      e.preventDefault();
      toggleCursor();
      return;
    }
    if (k === 'p' && !e.repeat) {
      togglePhone();
      return;
    }
    if (k === 'tab') {
      e.preventDefault();
      if (!e.repeat) openWheel();
      return;
    }
    keys[k] = true;
    if (k === 'e' && !e.repeat) action();
    if (k === 'g' && !e.repeat) lootCar();
    if (k === 'v' && !e.repeat) cycleCamera();
    if (k === 'c' && !e.repeat) toggleCursor();
    if (k === 'q' && !e.repeat) cycleWeapon();
    if (k === 'f' && !e.repeat) {
      firing = true;
      shoot();
    }
    if (e.code === 'Space') {
      e.preventDefault();
      jump();
    }
    if (k >= '1' && k <= '5' && !inCar && !isAnyModalOpen() && started) {
      const w = WHEEL_ITEMS[+k - 1];
      if (w === null || own[w]) setWeapon(w);
    }
    if (k === 'm' && !e.repeat) {
      toggleMap();
    }
    if (k === 'u' && !e.repeat) {
      audio.toggleMute();
      emitHud();
    }
  };

  const onKeyUp = (e: KeyboardEvent) => {
    const k = kc(e);
    if (k === 'tab') {
      closeWheel();
      return;
    }
    keys[k] = false;
    if (k === 'f') firing = false;
  };

  const onBlur = () => {
    for (const k in keys) keys[k] = false;
    firing = false;
  };

  const onPointerLockChange = () => emitHud();
  const onResize = () => {
    const w = mount.clientWidth || window.innerWidth;
    const h = Math.max(1, mount.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(getPixelRatio());
  };

  cvs.addEventListener('pointerdown', onCanvasPointerDown);
  cvs.addEventListener('pointermove', onCanvasPointerMove);
  cvs.addEventListener('pointerup', onCanvasPointerUp);
  cvs.addEventListener('pointercancel', onCanvasPointerUp);
  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('pointerlockchange', onPointerLockChange);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  window.addEventListener('resize', onResize);

  function clampCameraOutsideWalls(target: THREE.Vector3, desired: THREE.Vector3) {
    const dirX = desired.x - target.x;
    const dirY = desired.y - target.y;
    const dirZ = desired.z - target.z;
    let bestT = 1.0;
    for (const b of buildings) {
      if (b.h < 3.5) continue;
      if (Math.abs(b.x - target.x) > 28 || Math.abs(b.z - target.z) > 28) continue;
      const mn = [b.x - b.w / 2 - 0.25, 0, b.z - b.d / 2 - 0.25];
      const mx = [b.x + b.w / 2 + 0.25, b.h, b.z + b.d / 2 + 0.25];
      const oo = [target.x, target.y, target.z];
      const dd = [dirX, dirY, dirZ];
      let t0 = 0;
      let t1 = bestT;
      let hit = true;
      for (let k = 0; k < 3; k++) {
        if (Math.abs(dd[k]) < 1e-6) {
          if (oo[k] < mn[k] || oo[k] > mx[k]) {
            hit = false;
            break;
          }
        } else {
          let a = (mn[k] - oo[k]) / dd[k];
          let c = (mx[k] - oo[k]) / dd[k];
          if (a > c) {
            const s = a;
            a = c;
            c = s;
          }
          t0 = Math.max(t0, a);
          t1 = Math.min(t1, c);
          if (t0 > t1) {
            hit = false;
            break;
          }
        }
      }
      if (hit && t0 > 0.05 && t0 < bestT) bestT = t0;
    }
    if (bestT < 1.0) desired.set(target.x + dirX * bestT, target.y + dirY * bestT, target.z + dirZ * bestT);
  }

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
      else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  // ---------------- Main Loop ----------------
  let last = performance.now();

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const nowSec = now / 1000;

    // Handle arrest blackout -> prison respawn animation
    if (arrestPhase !== 'none') {
      arrestTimer += dt;
      if (arrestPhase === 'fadeIn') {
        arrestFade = Math.min(1, arrestTimer / 0.65);
        if (arrestTimer >= 0.65) {
          finalizeRespawn();
          arrestPhase = 'hold';
          arrestTimer = 0;
        }
      } else if (arrestPhase === 'hold') {
        arrestFade = 1;
        if (arrestTimer >= 1.35) {
          arrestPhase = 'fadeOut';
          arrestTimer = 0;
        }
      } else if (arrestPhase === 'fadeOut') {
        arrestFade = Math.max(0, 1 - arrestTimer / 0.85);
        if (arrestTimer >= 0.85) {
          arrestFade = 0;
          arrestText = '';
          arrestPhase = 'none';
        }
      }
      emitHud();
    }

    const armedNow = !!cur && !inCar;
    const inJobNow = jobs.some((j) => j.inside);
    const inPaintNow = paintShops.some((ps) => ps.inside);
    const inAnyInterior = inJobNow || shops.some((s) => s.inside) || inPaintNow || clothingStore.inside || playerHouse.inside;

    const canMove = arrestPhase === 'none' && !lockpickOpen;
    let ix = canMove ? move.x + (keys.d ? 1 : 0) - (keys.a ? 1 : 0) : 0;
    let iy = canMove ? move.y + (keys.s ? 1 : 0) - (keys.w ? 1 : 0) : 0;
    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    const isRunning = (run || keys.shift) && len > 0.12 && !inCar;
    const camPitch = cameraMode === 'fp' ? pitch : pitch - (armedNow ? 0.18 : 0.34);

    let headBobY = 0;
    if (inCar) {
      const flats = flatTireCount(inCar);
      const speedCap = flats === 0 ? inCar.maxSpeed : flats === 1 ? 5.2 : 3.2;

      if (Math.abs(inCar.spinVel) > 0.05) {
        inCar.a += inCar.spinVel * dt;
        inCar.spinVel *= Math.exp(-2.8 * dt);
      }

      if (inCar.stopPauseT > 0) {
        inCar.stopPauseT -= dt;
        inCar.speed *= Math.exp(-4 * dt);
      } else {
        const accelInput = arrestPhase === 'none' ? (keys.w || move.y < -0.15 ? 1 : 0) - (keys.s || move.y > 0.15 ? 1 : 0) : 0;
        if (accelInput !== 0) {
          const effAccel = flats > 0 ? 7 : accelInput > 0 ? inCar.accel : inCar.accel * 0.78;
          inCar.speed += accelInput * effAccel * dt;
          inCar.speed = Math.max(-Math.min(9, speedCap), Math.min(speedCap, inCar.speed));
        } else {
          inCar.speed *= Math.exp(-3.2 * dt);
          if (Math.abs(inCar.speed) < 0.08) inCar.speed = 0;
        }
      }

      const steerInput = arrestPhase === 'none' ? (keys.a || move.x < -0.2 ? 1 : 0) - (keys.d || move.x > 0.2 ? 1 : 0) : 0;
      const speedFactor = Math.min(1, Math.abs(inCar.speed) / 4.2);
      let tirePull = 0;
      for (const w of inCar.wheels) if (w.flat) tirePull -= w.side * 0.28;
      const steerRate = inCar.style === 'truck' ? 1.55 : inCar.style === 'sedan' ? 2.05 : 2.35;
      inCar.a += (steerInput + tirePull) * dt * steerRate * speedFactor * (inCar.speed < -0.1 ? -1 : 1);

      // Smooth steering wheel visual in first-person cockpit
      steeringWheel.rotation.z += (steerInput * 0.9 - steeringWheel.rotation.z) * Math.min(1, dt * 10);
      // Gently re-center FPS look offset while driving
      if (Math.abs(inCar.speed) > 1.5) carLookOffset *= Math.exp(-1.5 * dt);

      const nx = inCar.g.position.x + Math.sin(inCar.a) * inCar.speed * dt;
      const nz = inCar.g.position.z + Math.cos(inCar.a) * inCar.speed * dt;
      if (!carBlocked(nx, nz)) {
        inCar.g.position.x = nx;
        inCar.g.position.z = nz;
      } else if (!carBlocked(nx, inCar.g.position.z)) {
        inCar.g.position.x = nx;
        inCar.speed *= 0.65;
      } else if (!carBlocked(inCar.g.position.x, nz)) {
        inCar.g.position.z = nz;
        inCar.speed *= 0.65;
      } else {
        inCar.speed *= -0.25;
      }

      inCar.g.rotation.y = inCar.a;
      for (const w of inCar.wheels) w.spinGroup.rotation.x += inCar.speed * dt * 2.4;
      player.position.copy(inCar.g.position);

      if (Math.abs(inCar.speed) > 5.5) {
        const hitDir = { x: Math.sin(inCar.a) * Math.sign(inCar.speed), z: Math.cos(inCar.a) * Math.sign(inCar.speed) };
        for (const cop of cops) {
          if (cop.dead) continue;
          if (distXZ(inCar.g.position, cop.g.position) < 2.2) {
            damageCop(cop, 100, hitDir, new THREE.Vector3(cop.g.position.x, 1.0, cop.g.position.z));
          }
        }
        for (const npc of pedestrians) {
          if (npc.dead || npc.static) continue;
          if (distXZ(inCar.g.position, npc.g.position) < 2.1) {
            killPed(npc, hitDir, new THREE.Vector3(npc.g.position.x, 1.0, npc.g.position.z));
          }
        }
      }
    } else {
      const speed = isRunning ? 8.9 : 5.1;
      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);
      const rx = Math.cos(yaw);
      const rz = -Math.sin(yaw);
      const dx = (rx * ix + fx * iy) * speed * dt;
      const dz = (rz * ix + fz * iy) * speed * dt;
      const nx = player.position.x + dx;
      const nz = player.position.z + dz;
      if (!blocked(nx, player.position.z)) player.position.x = nx;
      if (!blocked(player.position.x, nz)) player.position.z = nz;

      let inAir = false;
      let jumpAirT = 0;
      let bodySquatY = 0;
      if (jumpT > 0) {
        jumpT = Math.max(0, jumpT - dt);
        const jp = 1 - jumpT / JUMP_DUR;
        if (jp < 0.14) {
          const t = jp / 0.14;
          player.position.y = 0;
          bodySquatY = -Math.sin(t * Math.PI) * 0.14;
        } else if (jp < 0.86) {
          inAir = true;
          jumpAirT = (jp - 0.14) / 0.72;
          player.position.y = Math.sin(jumpAirT * Math.PI) * 1.42;
        } else {
          const t = (jp - 0.86) / 0.14;
          player.position.y = 0;
          bodySquatY = -Math.sin(t * Math.PI) * 0.12;
        }
      } else {
        player.position.y = 0;
      }

      const gaitFreq = isRunning ? 0.0175 : 0.0115;
      const gaitPhase = now * gaitFreq;
      const gaitAmp = len > 0.12 ? (isRunning ? 1.05 : 0.58) : 0;
      const gait = Math.sin(gaitPhase) * gaitAmp;
      const bob = !inAir && len > 0.12 ? Math.abs(Math.sin(gaitPhase)) * (isRunning ? 0.085 : 0.025) : 0;
      headBobY = bob;
      bodyRoot.position.y = bodySquatY + bob;

      if (inAir) {
        legs[0].rotation.x = -0.82 + Math.sin(jumpAirT * Math.PI) * 0.2;
        legs[1].rotation.x = 0.58 - Math.sin(jumpAirT * Math.PI) * 0.15;
        torso.rotation.x = 0.18;
        torso.rotation.y = 0;
      } else {
        legs[0].rotation.x = gait;
        legs[1].rotation.x = -gait;
        torso.rotation.x = isRunning ? 0.24 : len > 0.12 ? 0.06 : 0;
        torso.rotation.y = len > 0.12 ? Math.sin(gaitPhase) * (isRunning ? 0.18 : 0.06) : 0;
      }

      if (armedNow) {
        if (cur === 'knife' && stab > 0) {
          const p = 1 - stab / STAB_DUR;
          const dirSign = stabAlt ? 1 : -1;
          let torsoTwist = 0;
          if (p < 0.22) {
            const t = p / 0.22;
            const e = t * t;
            arms[1].rotation.set(-Math.PI * 0.55 - 0.55 * e, -0.45 - 0.65 * e * dirSign, 0.35 * e * dirSign);
            arms[0].rotation.set(-0.35 * e, 0.35 * e, 0);
            torsoTwist = -0.32 * e * dirSign;
            models.knife.g.rotation.set(0.1 + 0.5 * e, 0, -0.25 * e * dirSign);
            fpModels.knife.g.rotation.set(-0.35 * e, -0.2 * e * dirSign, 0.4 * e * dirSign);
            slashArc.visible = false;
          } else if (p < 0.6) {
            const t = (p - 0.22) / 0.38;
            const e = 1 - Math.pow(1 - t, 3);
            if (!stabDidHit) {
              stabDidHit = true;
              knifeHit();
            }
            arms[1].rotation.set(
              -Math.PI * 0.55 - 0.55 * (1 - e) + 0.9 * e,
              (-1.1 + 2.25 * e) * dirSign,
              (0.35 - 1.1 * e) * dirSign
            );
            arms[0].rotation.set(-0.35 + 0.45 * e, 0.35, 0);
            torsoTwist = (-0.32 + 0.76 * e) * dirSign;
            models.knife.g.rotation.set(0.6 - 0.3 * e, 0.15 * e * dirSign, 0.4 * e * dirSign);
            fpModels.knife.g.rotation.set(-0.35 + 0.9 * e, (-0.2 + 0.95 * e) * dirSign, (0.4 - 1.0 * e) * dirSign);
            slashArc.visible = cameraMode !== 'fp';
            slashArc.rotation.z = stabAlt ? -1.4 + 2.6 * e : 1.4 - 2.6 * e;
            slashArc.rotation.y = stabAlt ? 0 : Math.PI;
            slashMat.opacity = Math.sin(t * Math.PI) * 0.85;
          } else {
            const t = (p - 0.6) / 0.4;
            const e = t * t * (3 - 2 * t);
            arms[1].rotation.set(
              -Math.PI * 0.55 + 0.9 * (1 - e) - camPitch * e,
              1.15 * (1 - e) * dirSign - 0.15 * e,
              -0.75 * (1 - e) * dirSign
            );
            arms[0].rotation.set(-gait * 0.4, 0, 0);
            torsoTwist = 0.44 * (1 - e) * dirSign;
            models.knife.g.rotation.set(0.3 - 0.22 * e, 0, 0);
            fpModels.knife.g.rotation.set(0.55 * (1 - e), 0.75 * (1 - e) * dirSign, -0.6 * (1 - e) * dirSign);
            slashArc.visible = false;
          }
          player.rotation.y = yaw + Math.PI + torsoTwist;
          torso.rotation.y = torsoTwist * 0.35;
        } else {
          slashArc.visible = false;
          player.rotation.y = yaw + Math.PI;
          fpModels.knife.g.rotation.set(0, 0, 0);
          if (cur === 'knife') {
            arms[0].rotation.set(-gait * 0.55, 0, 0);
            arms[1].rotation.set(-Math.PI * 0.42 - camPitch * 0.4, -0.18, 0.08);
            models.knife.g.rotation.set(0.12, 0, 0);
          } else {
            for (let i = 0; i < 2; i++) {
              arms[i].rotation.x = -Math.PI / 2 - camPitch;
              arms[i].rotation.y = (i === 0 ? 1 : -1) * 0.55;
              arms[i].rotation.z = 0;
            }
          }
        }
      } else {
        slashArc.visible = false;
        if (carryingItem !== 'none') {
          arms[0].rotation.set(-1.1, 0.25, 0);
          arms[1].rotation.set(-1.1, -0.25, 0);
          if (len > 0.1 || cameraMode === 'fp') player.rotation.y = cameraMode === 'fp' ? yaw + Math.PI : Math.atan2(dx, dz);
        } else if (mopSwingT > 0) {
          const sp = Math.sin((1 - mopSwingT / 0.42) * Math.PI * 2);
          arms[0].rotation.set(-0.95 + sp * 0.2, 0.35, 0);
          arms[1].rotation.set(-0.95 - sp * 0.2, -0.35, 0);
          mopGroup.position.set(0.2 + sp * 0.24, 0.05, 0.72 + Math.abs(sp) * 0.12);
          mopGroup.rotation.y = sp * 0.24;
        } else if (inAir) {
          arms[0].rotation.set(-1.15, 0.25, 0.25);
          arms[1].rotation.set(-0.85, -0.25, -0.25);
        } else {
          if (len > 0.1 || cameraMode === 'fp') {
            player.rotation.y = cameraMode === 'fp' ? yaw + Math.PI : Math.atan2(dx, dz);
          }
          const armSwing = isRunning ? 1.15 : 0.72;
          arms[0].rotation.set(-gait * armSwing, 0, 0);
          arms[1].rotation.set(gait * armSwing, 0, 0);
          mopGroup.position.set(0.22, 0.06, 0.7);
          mopGroup.rotation.y = 0;
        }
      }
    }

    const isFP = cameraMode === 'fp';
    player.visible = !inCar && !isFP;
    cockpitRig.visible = isFP && !!inCar;
    mopGroup.visible = !inCar && !cur && carryingItem === 'none' && activeJobShift === 'cleaner' && (inJobNow || mopSwingT > 0) && !isFP;
    carryBoxGroup.visible = !inCar && !isFP && carryingItem === 'box';
    carryCoffeeGroup.visible = !inCar && !isFP && carryingItem === 'coffee';
    fpBox.visible = !inCar && isFP && carryingItem === 'box';
    fpCoffee.visible = !inCar && isFP && carryingItem === 'coffee';
    for (const k of WEAPON_ORDER) fpModels[k].g.visible = !inCar && isFP && cur === k;

    aim.rotation.x = -camPitch;
    cool -= dt;
    mopCool = Math.max(0, mopCool - dt);
    mopSwingT = Math.max(0, mopSwingT - dt);
    hitMarker = Math.max(0, hitMarker - dt);
    damageFlash = Math.max(0, damageFlash - dt);

    if (firing && cur && WEAPONS[cur].auto) shoot();
    recoil = Math.max(0, recoil - dt * 0.9);
    stab = Math.max(0, stab - dt);
    if (cur && cur !== 'knife') {
      models[cur].g.position.z = -recoil;
      fpModels[cur].g.position.z = recoil * 0.65;
    }
    flashT -= dt;
    if (flashT <= 0) {
      for (const k of WEAPON_ORDER) {
        models[k].f.visible = false;
        fpModels[k].f.visible = false;
      }
    }

    if (hp < maxHp) {
      if (regenDelay > 0) regenDelay -= dt;
      else hp = Math.min(maxHp, hp + dt * 6);
    }

    updateTrafficLightVisuals(nowSec);

    const patrolFlash = Math.floor(nowSec * (wanted > 0 ? 7 : 2.2)) % 2 === 0;
    // Traffic AI: stop cleanly on red/yellow traffic lights & queue behind vehicles ahead!
    for (const c of cars) {
      if (!c.traffic) continue;
      if (c.patrol && c.redLight && c.blueLight) {
        (c.redLight.material as THREE.MeshBasicMaterial).color.setHex(patrolFlash ? 0xff2222 : 0x551111);
        (c.blueLight.material as THREE.MeshBasicMaterial).color.setHex(patrolFlash ? 0x112b55 : 0x2299ff);
      }
      if (Math.abs(c.spinVel) > 0.05) {
        c.a += c.spinVel * dt;
        c.spinVel *= Math.exp(-2.6 * dt);
        c.driftSmokeT -= dt;
        if (c.driftSmokeT <= 0) {
          c.driftSmokeT = 0.09;
          spray(new THREE.Vector3(c.g.position.x, 0.25, c.g.position.z), { x: 0, z: 0 }, 2, smokeMat, false, true);
        }
      }
      if (c.stopPauseT > 0) {
        c.stopPauseT -= dt;
        c.g.rotation.y = c.a;
        continue;
      }

      let mustStop = false;
      const axis = c.trafficAxis || 'x';
      const dir = c.trafficDir || 1;
      const posAlong = axis === 'x' ? c.g.position.x : c.g.position.z;
      const crossCoord = axis === 'x' ? c.g.position.z : c.g.position.x;

      // Check upcoming traffic light before the zebra crosswalk
      const nextIntIdx = dir > 0 ? Math.ceil((posAlong + 4.8) / STEP) : Math.floor((posAlong - 4.8) / STEP);
      const nextIntPos = nextIntIdx * STEP;
      const distToInt = (nextIntPos - posAlong) * dir;
      if (distToInt > 5.2 && distToInt < 10.6 && Math.abs(nextIntIdx) <= 3) {
        const crossIdx = Math.round(crossCoord / STEP);
        const ph = axis === 'x' ? getIntersectionPhase(nextIntIdx, crossIdx, nowSec) : getIntersectionPhase(crossIdx, nextIntIdx, nowSec);
        const sig = axis === 'x' ? ph.x : ph.z;
        if (sig !== 'g') mustStop = true;
      }

      // Check spacing behind any vehicle (traffic, parked, player, or police) right ahead in the same lane
      const fx = Math.sin(c.a);
      const fz = Math.cos(c.a);
      if (!mustStop) {
        for (const other of cars) {
          if (other === c) continue;
          const ox = other.g.position.x - c.g.position.x;
          if (ox > 10 || ox < -10) continue;
          const oz = other.g.position.z - c.g.position.z;
          if (oz > 10 || oz < -10) continue;
          const fwdDist = ox * fx + oz * fz;
          if (fwdDist > 0.5 && fwdDist < 8.4) {
            const sideDist = Math.abs(ox * fz - oz * fx);
            if (sideDist < 2.2) {
              mustStop = true;
              break;
            }
          }
        }
      }

      const flats = flatTireCount(c);
      const targetSp = mustStop ? 0 : flats === 0 ? c.baseSpeed : flats === 1 ? 2.2 : 1.3;
      c.speed += (targetSp - c.speed) * Math.min(1, dt * (mustStop ? 6.5 : 2.1));
      if (c.speed < 0.08 && mustStop) c.speed = 0;

      if (flats > 0 && c.speed > 0.5) {
        c.driftSmokeT -= dt;
        if (c.driftSmokeT <= 0) {
          c.driftSmokeT = 0.45;
          spray(new THREE.Vector3(c.g.position.x, 0.25, c.g.position.z), { x: 0, z: 0 }, 1, smokeMat, false, true);
        }
      }

      c.g.position.x += Math.sin(c.a) * c.speed * dt;
      c.g.position.z += Math.cos(c.a) * c.speed * dt;
      c.g.rotation.y = c.a;
      if (c.g.visible) {
        for (const w of c.wheels) w.spinGroup.rotation.x += c.speed * dt * 2.2;
      }

      // GTA-style streaming: keep heavy traffic orbiting around the player instead of empty far edges!
      const tdx = c.g.position.x - player.position.x;
      const tdz = c.g.position.z - player.position.z;
      if (tdx * tdx + tdz * tdz > 112 * 112) {
        const ax: 'x' | 'z' = Math.random() < 0.5 ? 'x' : 'z';
        const baseR = Math.round((ax === 'x' ? player.position.z : player.position.x) / STEP);
        const roadIdx = Math.max(-3, Math.min(3, baseR + Math.floor(R(-2, 2.99))));
        const roadCoord = roadIdx * STEP;
        const dr = Math.random() < 0.5 ? 1 : -1;
        const loff = ax === 'x' ? (dr > 0 ? 2.0 : -2.0) : dr > 0 ? -2.0 : 2.0;
        const alongCenter = ax === 'x' ? player.position.x : player.position.z;
        const alongPos = Math.max(-LIM + 20, Math.min(LIM - 20, alongCenter + (Math.random() < 0.5 ? -1 : 1) * R(38, 92)));
        const nx = ax === 'x' ? alongPos : roadCoord + loff;
        const nz = ax === 'x' ? roadCoord + loff : alongPos;
        let blocked = false;
        for (const other of cars) {
          if (other === c) continue;
          if (Math.abs(other.g.position.x - nx) < 9 && Math.abs(other.g.position.z - nz) < 9) {
            blocked = true;
            break;
          }
        }
        if (!blocked) {
          c.trafficAxis = ax;
          c.trafficDir = dr;
          c.trafficLane = roadCoord + loff;
          c.g.position.set(nx, 0, nz);
          c.a = ax === 'x' ? (dr > 0 ? Math.PI / 2 : -Math.PI / 2) : dr > 0 ? 0 : Math.PI;
          c.g.rotation.y = c.a;
        }
      } else {
        if (c.g.position.x > LIM - 8) c.g.position.x = -(LIM - 14);
        else if (c.g.position.x < -(LIM - 8)) c.g.position.x = LIM - 14;
        if (c.g.position.z > LIM - 8) c.g.position.z = -(LIM - 14);
        else if (c.g.position.z < -(LIM - 8)) c.g.position.z = LIM - 14;
      }
    }

    // Distance culling for cars (keep driven, police, and boost mission car visible)
    const boostCar = crimeMission?.type === 'boost' ? crimeMission.targetCar : null;
    for (const c of cars) {
      if (c === inCar || c.police || c === boostCar) {
        c.g.visible = true;
        continue;
      }
      const cdx = c.g.position.x - player.position.x;
      const cdz = c.g.position.z - player.position.z;
      c.g.visible = cdx * cdx + cdz * cdz < 105 * 105;
    }

    // Collect & animate weapon/ammo loot drops from fallen police/SWAT officers
    for (let li = lootDrops.length - 1; li >= 0; li--) {
      const d = lootDrops[li];
      d.life -= dt;
      d.phase += dt;
      const gunChild = d.g.children[1];
      if (gunChild) {
        gunChild.rotation.y = d.phase * 2.2;
        gunChild.position.y = 0.62 + Math.sin(d.phase * 3.5) * 0.08;
      }
      if (!inCar && distXZ(player.position, d.g.position) < 2.2) {
        const wasOwned = own[d.weapon];
        own[d.weapon] = true;
        ammo[d.weapon] += d.ammo;
        audio.playAmmoPickup();
        setStatus(
          wasOwned
            ? `Подобрано: +${d.ammo} патр. (${WEAPONS[d.weapon].name})`
            : `Подобрано оружие: ${WEAPONS[d.weapon].name} (+${d.ammo} патр.)!`
        );
        scene.remove(d.g);
        lootDrops.splice(li, 1);
        emitHud();
        continue;
      }
      if (d.life <= 0) {
        scene.remove(d.g);
        lootDrops.splice(li, 1);
      }
    }

    updatePolice(dt, nowSec);

    for (let pi = pedestrians.length - 1; pi >= 0; pi--) {
      const npc = pedestrians[pi];
      if (npc.dead) {
        npc.t += dt;
        const f = Math.min(1, npc.t / 0.55);
        const e = f * f * (3 - 2 * f);
        npc.g.rotation.x = (Math.PI / 2) * e + Math.sin(f * Math.PI) * 0.12;
        npc.g.position.y = 0.17 * e;
        npc.arms[0].rotation.x = npc.arms[1].rotation.x = -e * 0.5;
        npc.legs[0].rotation.x = npc.legs[1].rotation.x = 0;
        const P = npc.pool;
        if (P) {
          const s = Math.max(0, Math.min(1, (npc.t - 0.35) / 3.5));
          const ease = 1 - Math.pow(1 - s, 3);
          P.main.mesh.scale.set(P.main.size * ease * P.main.sx + 0.01, P.main.size * ease * P.main.sz + 0.01, 1);
          for (const sp of P.spl) {
            const q = Math.max(0, Math.min(1, (npc.t - sp.delay) / 1.2));
            sp.mesh.scale.setScalar(sp.size * q + 0.01);
          }
          if (npc.t > 9) P.mat.opacity = Math.max(0, (0.95 * (12 - npc.t)) / 3);
        }
        if (npc.t > 12) {
          clearPool(npc);
          scene.remove(npc.g);
          pedestrians.splice(pi, 1);
          if (npc.shop) npc.shop.respawn = 45;
        }
        continue;
      }
      if (npc.static && npc.sx !== undefined && npc.sz !== undefined) {
        npc.g.position.set(npc.sx, 0, npc.sz);
        npc.g.rotation.y = 0;
        continue;
      }
      if (npc.free) {
        npc.t += dt;
        npc.phase += dt;
        npc.g.position.x += npc.free.vx * dt;
        npc.g.position.z += npc.free.vz * dt;
        npc.g.rotation.y = Math.atan2(npc.free.vx, npc.free.vz);
        const sw = Math.sin(npc.phase * 9) * 0.7;
        npc.legs[0].rotation.x = sw;
        npc.legs[1].rotation.x = -sw;
        npc.arms[0].rotation.x = -sw;
        npc.arms[1].rotation.x = sw;
        if (npc.t > 7) {
          scene.remove(npc.g);
          pedestrians.splice(pi, 1);
        }
        continue;
      }
      npc.phase += dt;
      npc.pos += npc.dir * npc.speed * dt;
      if (npc.pos > npc.a1) {
        npc.pos = npc.a1;
        npc.dir = -1;
      } else if (npc.pos < npc.a0) {
        npc.pos = npc.a0;
        npc.dir = 1;
      }
      placePed(npc);
      const pdx = npc.g.position.x - player.position.x;
      const pdz = npc.g.position.z - player.position.z;
      const pDistSq = pdx * pdx + pdz * pdz;
      // GTA-style streaming: recycle far pedestrians onto sidewalks near the player!
      if (!npc.isHitTarget && pDistSq > 78 * 78) {
        const s = randSegNear(player.position.x, player.position.z, 2);
        const sx = s.axis === 'x' ? s.pos : s.lane;
        const sz = s.axis === 'x' ? s.lane : s.pos;
        if (Math.hypot(sx - player.position.x, sz - player.position.z) > 16) {
          npc.axis = s.axis;
          npc.lane = s.lane + R(-0.9, 0.9);
          npc.a0 = s.a0;
          npc.a1 = s.a1;
          npc.pos = s.pos;
          npc.dir = s.dir;
          placePed(npc);
        }
      }
      const keepVisible = !!npc.isHitTarget || pDistSq < 72 * 72;
      npc.g.visible = keepVisible;
      if (keepVisible && pDistSq < 46 * 46) {
        const sw = Math.sin(npc.phase * 5) * 0.45;
        npc.legs[0].rotation.x = sw;
        npc.legs[1].rotation.x = -sw;
        npc.arms[0].rotation.x = -sw * 0.8;
        npc.arms[1].rotation.x = sw * 0.8;
      }
    }

    spawnT += dt;
    if (spawnT > 1.6) {
      spawnT = 0;
      if (pedestrians.length < 92) spawnPed(18);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.v.y -= p.gravity * dt;
      p.m.position.addScaledVector(p.v, dt);
      p.life -= dt;
      if (p.grow) p.m.scale.addScalar(dt * 1.4);
      else if (p.m.position.y < 0.12) {
        p.m.position.y = 0.12;
        p.v.set(0, 0, 0);
        if (!p.isWater) p.m.scale.y = 0.3;
      }
      if (p.life <= 0) {
        scene.remove(p.m);
        particles.splice(i, 1);
      }
    }

    for (let i = shots.length - 1; i >= 0; i--) {
      const q = shots[i];
      q.prev.copy(q.mesh.position);
      q.mesh.position.addScaledVector(q.dir, dt * q.speed);
      q.life -= dt;
      const p = q.mesh.position;
      let gone = q.life <= 0 || p.y < 0.05;

      if (!gone && q.fromCop) {
        // Solid building & parked/traffic car blocking for police/SWAT bullets!
        if (segHitsBuilding(q.prev, p)) {
          spray(q.prev.clone(), { x: -q.dir.x, z: -q.dir.z }, 3, sparkMat, true);
          gone = true;
        } else {
          const hitCar = segHitsCar(q.prev, p, inCar);
          if (hitCar) {
            spray(p.clone(), { x: -q.dir.x, z: -q.dir.z }, 4, sparkMat, true);
            gone = true;
          }
        }
        if (!gone) {
          const tp = inCar ? inCar.g.position : player.position;
          if (segDist(q.prev, p, tp.x, inCar ? 1.0 : 1.05, tp.z) < (inCar ? 1.7 : 0.56)) {
            hurtPlayer(inCar ? q.damage * 0.5 : q.damage);
            gone = true;
          }
        }
      } else if (!gone) {
        outerWheel: for (const car of cars) {
          if (Math.abs(car.g.position.x - p.x) > 4.5 || Math.abs(car.g.position.z - p.z) > 4.5) continue;
          for (const w of car.wheels) {
            if (w.flat) continue;
            w.pivot.getWorldPosition(_vecW);
            if (segDist(q.prev, p, _vecW.x, _vecW.y, _vecW.z) < 0.55) {
              popTire(car, w, _vecW.clone());
              gone = true;
              break outerWheel;
            }
          }
        }
        if (!gone) {
          for (const cop of cops) {
            if (cop.dead) continue;
            for (const [h, r] of PED_PTS) {
              const cy = cop.g.position.y + h;
              if (segDist(q.prev, p, cop.g.position.x, cy, cop.g.position.z) < r + 0.08) {
                damageCop(cop, q.damage, { x: q.dir.x, z: q.dir.z }, new THREE.Vector3(cop.g.position.x, cy, cop.g.position.z));
                gone = true;
                break;
              }
            }
            if (gone) break;
          }
        }
        if (!gone) {
          for (const pc of policeCars) {
            if (distXZ(p, pc.g.position) < 2.1 && p.y < 1.65) {
              spray(p.clone(), { x: -q.dir.x, z: -q.dir.z }, 5, sparkMat, true);
              pc.hp -= q.damage;
              if (pc.hp <= 0 && !pc.disabled) {
                pc.disabled = true;
                setStatus('Полицейская машина выведена из строя!');
                if (!pc.copsDeployed) deployOfficersFromCar(pc);
              }
              gone = true;
              break;
            }
          }
        }
        if (!gone) {
          outer: for (const npc of pedestrians) {
            if (npc.dead) continue;
            for (const [h, r] of PED_PTS) {
              const cy = npc.g.position.y + h;
              if (segDist(q.prev, p, npc.g.position.x, cy, npc.g.position.z) < r) {
                killPed(npc, { x: q.dir.x, z: q.dir.z }, new THREE.Vector3(npc.g.position.x, cy, npc.g.position.z));
                gone = true;
                break outer;
              }
            }
          }
        }
        if (!gone) {
          for (const npc of pedestrians) {
            if (!npc.dead || !npc.fd || npc.t > 11.5) continue;
            for (const h of [0.4, 1, 1.55]) {
              const cx = npc.g.position.x + npc.fd.x * h;
              const cz = npc.g.position.z + npc.fd.z * h;
              if (segDist(q.prev, p, cx, 0.22, cz) < 0.5) {
                bleedMore(npc, { x: q.dir.x, z: q.dir.z }, new THREE.Vector3(cx, 0.25, cz));
                gone = true;
                break;
              }
            }
            if (gone) break;
          }
        }
      }

      if (!gone && segHitsBuilding(q.prev, p)) {
        spray(q.prev.clone(), { x: -q.dir.x, z: -q.dir.z }, 3, sparkMat, true);
        gone = true;
      }
      if (gone) {
        scene.remove(q.mesh);
        shots.splice(i, 1);
      }
    }

    for (const s of shops) {
      if (s.respawn > 0) {
        s.respawn -= dt;
        if (s.respawn <= 0) spawnCashier(s);
      }
      const ins = !inCar && Math.abs(player.position.x - s.x) < 6.3 && Math.abs(player.position.z - s.z) < 5.3;
      if (ins !== s.inside) {
        s.inside = ins;
        s.roof.visible = !ins;
        s.wallMat.transparent = ins;
        s.wallMat.opacity = ins ? 0.22 : 1;
        s.wallMat.needsUpdate = true;
      }
    }

    for (const ps of paintShops) {
      const ins = Math.abs(player.position.x - ps.x) < 7.2 && Math.abs(player.position.z - ps.z) < 6.4;
      if (ins !== ps.inside) {
        ps.inside = ins;
        ps.roof.visible = !ins;
        ps.wallMat.transparent = ins;
        ps.wallMat.opacity = ins ? 0.25 : 1;
        ps.wallMat.needsUpdate = true;
        if (ins && inCar) setStatus('Нажми E / ДЕЙСТВИЕ — перекрасить машину ($80)');
      }
    }

    for (const j of jobs) {
      const ins = !inCar && Math.abs(player.position.x - j.x) < 7.2 && Math.abs(player.position.z - j.z) < 5.7;
      if (ins !== j.inside) {
        j.inside = ins;
        j.roof.visible = !ins;
        j.wallMat.transparent = ins;
        j.wallMat.opacity = ins ? 0.22 : 1;
        j.wallMat.needsUpdate = true;
        if (ins) {
          setStatus(
            activeJobShift === j.id
              ? `Работа «${j.name}»: выполняй задания или сдай смену у шкафчика!`
              : `Подойди к шкафчику СМЕНА [E], чтобы надеть форму «${j.name}»`
          );
        }
      }
      for (const p of j.puddles) {
        if (!p.active) {
          p.respawnT -= dt;
          if (p.respawnT <= 0) {
            p.active = true;
            p.scrubs = 0;
            resetPuddleVisual(p);
            p.group.visible = true;
          }
        } else {
          const bob = Math.sin(nowSec * 3.5 + p.slotX) * 0.04;
          for (let i = 0; i < 3; i++) p.pips[i].position.y = 0.38 + bob;
        }
      }
    }

    // Clothing store interior roof toggle
    const inCl = !inCar && Math.abs(player.position.x - clothingStore.x) < 6.4 && Math.abs(player.position.z - clothingStore.z) < 5.2;
    if (inCl !== clothingStore.inside) {
      clothingStore.inside = inCl;
      clothingStore.roof.visible = !inCl;
      clothingStore.wallMat.transparent = inCl;
      clothingStore.wallMat.opacity = inCl ? 0.22 : 1;
      clothingStore.wallMat.needsUpdate = true;
      if (inCl) setStatus('Бутик одежды — нажми [E], чтобы сменить одежду');
    }

    // House interior roof toggle
    const inHo = !inCar && Math.abs(player.position.x - (playerHouse.x - 1.6)) < 5.2 && Math.abs(player.position.z - (playerHouse.z - 1.6)) < 4.2;
    if (inHo !== playerHouse.inside) {
      playerHouse.inside = inHo;
      playerHouse.roof.visible = !inHo;
      playerHouse.wallMat.transparent = inHo;
      playerHouse.wallMat.opacity = inHo ? 0.22 : 1;
      playerHouse.wallMat.needsUpdate = true;
    }

    // Criminal mission dynamic ring markers & boost delivery check
    if (crimeMission) {
      if (crimeMission.type === 'hit' && crimeMission.targetPed && !crimeMission.targetPed.dead) {
        hitTargetRing.position.set(crimeMission.targetPed.g.position.x, 0.16, crimeMission.targetPed.g.position.z);
        hitTargetRing.visible = true;
      } else if (crimeMission.type === 'boost' && crimeMission.targetCar) {
        boostCarRing.position.set(crimeMission.targetCar.g.position.x, 0.16, crimeMission.targetCar.g.position.z);
        boostCarRing.visible = inCar !== crimeMission.targetCar;
        if (inCar === crimeMission.targetCar && distXZ(inCar.g.position, BOOST_DROP_POS) < 5.6) {
          const reward = crimeMission.reward;
          const heatGain = reward <= 1500 ? 120 : reward <= 2800 ? 200 : 310;
          cash += reward;
          crimeCompleted += 1;
          inCar.speed = 0;
          addWanted(heatGain);
          audio.playCash();
          setStatus(`Контракт выполнен! Спорткар доставлен: +$${reward} · Розыск вырос!`);
          crimeMission = null;
          clearMissionMarkers();
          emitHud();
        }
      }
    }

    // ---- 4 Camera Modes: fp (1st person) → close → mid → far ----
    if (isFP) {
      if (inCar) {
        const seatY = inCar.style === 'truck' ? 1.88 : inCar.style === 'swat' ? 1.98 : inCar.style === 'sedan' ? 1.24 : 1.08;
        const viewYaw = inCar.a + Math.PI + carLookOffset;
        _camDir.set(-Math.sin(viewYaw) * Math.cos(pitch * 0.5), Math.sin(pitch * 0.45), -Math.cos(viewYaw) * Math.cos(pitch * 0.5));
        camera.position.set(
          inCar.g.position.x + Math.sin(inCar.a) * (inCar.style === 'truck' || inCar.style === 'swat' ? 1.15 : 0.12),
          seatY,
          inCar.g.position.z + Math.cos(inCar.a) * (inCar.style === 'truck' || inCar.style === 'swat' ? 1.15 : 0.12)
        );
        camera.lookAt(camera.position.x + _camDir.x * 40, camera.position.y + _camDir.y * 40, camera.position.z + _camDir.z * 40);
      } else {
        _camDir.set(-Math.sin(yaw) * Math.cos(camPitch), Math.sin(camPitch), -Math.cos(yaw) * Math.cos(camPitch));
        camera.position.set(player.position.x, player.position.y + 1.56 + headBobY * 0.75, player.position.z);
        camera.lookAt(camera.position.x + _camDir.x * 40, camera.position.y + _camDir.y * 40, camera.position.z + _camDir.z * 40);
      }
    } else {
      _camDir.set(-Math.sin(yaw) * Math.cos(camPitch), Math.sin(camPitch), -Math.cos(yaw) * Math.cos(camPitch));
      const isHeavyCar = inCar && (inCar.style === 'truck' || inCar.style === 'swat');
      const dist =
        cameraMode === 'far'
          ? inCar
            ? isHeavyCar
              ? 18.0
              : 15.2
            : armedNow
              ? 9.2
              : 13.0
          : cameraMode === 'mid'
            ? inCar
              ? isHeavyCar
                ? 10.4
                : 7.8
              : armedNow
                ? 4.7
                : 6.2
            : inCar // 'close'
              ? isHeavyCar
                ? 6.6
                : 5.0
              : armedNow
                ? 2.85
                : 3.45;
      _camTarget.set(
        player.position.x,
        (inCar ? (isHeavyCar ? 2.0 : 1.35) : armedNow ? 1.44 : 1.24) + (player.position.y > 0 ? player.position.y * 0.5 : 0),
        player.position.z
      );
      _camWant.copy(_camTarget).addScaledVector(_camDir, -dist);
      if (armedNow) {
        const shoulder = cameraMode === 'close' ? 0.52 : 0.65;
        _camWant.x += Math.cos(yaw) * shoulder;
        _camWant.z -= Math.sin(yaw) * shoulder;
      }
      _camWant.y = Math.max(_camWant.y, 0.7);
      if (!inAnyInterior) clampCameraOutsideWalls(_camTarget, _camWant);
      camera.position.copy(_camWant);
      camera.lookAt(camera.position.x + _camDir.x * 40, camera.position.y + _camDir.y * 40, camera.position.z + _camDir.z * 40);
    }

    // ---- Smooth Day / Night Cycle (morning -> day -> sunset -> night -> dawn) ----
    timeOfDay = (timeOfDay + dt * (24 / DAY_CYCLE_SECONDS)) % 24;
    let sunFactor = 1; // 1 = bright day, 0 = night
    let duskFactor = 0; // 1 = peak sunrise/sunset
    if (timeOfDay >= 8 && timeOfDay < 17.5) {
      sunFactor = 1;
      duskFactor = 0;
    } else if (timeOfDay >= 17.5 && timeOfDay < 20.5) {
      const t = (timeOfDay - 17.5) / 3.0;
      sunFactor = 1 - t;
      duskFactor = Math.sin(t * Math.PI);
    } else if (timeOfDay >= 5 && timeOfDay < 8) {
      const t = (timeOfDay - 5) / 3.0;
      sunFactor = t;
      duskFactor = Math.sin(t * Math.PI);
    } else {
      sunFactor = 0;
      duskFactor = 0;
    }
    const sunAngle = ((timeOfDay - 6) / 12) * Math.PI;
    const sunElev = Math.max(0.22, Math.sin(sunAngle)) * 88;
    const sunHoriz = Math.cos(sunAngle) * 65;

    _tmpCol.copy(_skyNight).lerp(_skyDay, sunFactor).lerp(_skySunset, duskFactor * 0.65);
    (scene.background as THREE.Color).copy(_tmpCol);
    _tmpCol.copy(_fogNight).lerp(_fogDay, sunFactor).lerp(_fogSunset, duskFactor * 0.55);
    (scene.fog as THREE.Fog).color.copy(_tmpCol);
    skyDomeMat.color.copy(_domeNight).lerp(_domeDay, sunFactor).lerp(_domeSunset, duskFactor * 0.72);
    hemi.color.copy(_hemiSkyNight).lerp(_hemiSkyDay, sunFactor);
    hemi.groundColor.copy(_hemiGroundNight).lerp(_hemiGroundDay, sunFactor);
    hemi.intensity = 1.48 + sunFactor * 0.62 + duskFactor * 0.14;
    sun.color.copy(_sunNight).lerp(_sunDay, sunFactor).lerp(_sunSunset, duskFactor * 0.8);
    sun.intensity = 1.05 + sunFactor * 1.3;
    sun.position.set(player.position.x - sunHoriz, sunElev, player.position.z + 32);
    sun.target.position.copy(player.position);
    skyDome.position.set(player.position.x, 0, player.position.z);
    buildingFacadeMat.emissiveIntensity = Math.max(0, (1 - sunFactor) * 1.18 + duskFactor * 0.35);

    // ---- Night Streetlight Glow Pools, 3 Dynamic Lights & Car Headlights (ONLY at night!) ----
    const nightFactor = Math.max(0, Math.min(1, (1 - sunFactor) * 1.18 + duskFactor * 0.25));
    const isRealNight = timeOfDay >= 20.0 || timeOfDay < 5.5;
    lampGlobeMat.color.copy(_lampDayCol).lerp(_lampNightCol, nightFactor);
    const showLamps = nightFactor > 0.08;
    lampPoolIM.visible = showLamps;
    headlightBeamMat.opacity = isRealNight ? 0.62 : 0;
    headL.color.setHex(isRealNight ? 0xffffff : 0xd9d2be);
    for (const c of cars) {
      if (c.headlightBeam) {
        c.headlightBeam.visible = isRealNight && c.g.visible && (c === inCar || c.traffic || c.police);
      }
    }
    if (isRealNight && inCar) {
      carHeadLight.visible = true;
      carHeadLight.intensity = 72;
      carHeadLight.position.set(
        inCar.g.position.x + Math.sin(inCar.a) * 8.2,
        1.5,
        inCar.g.position.z + Math.cos(inCar.a) * 8.2
      );
    } else {
      carHeadLight.visible = false;
    }

    if (showLamps) {
      lampPoolMat.opacity = nightFactor * 0.72;
      lampSnapTimer -= dt;
      if (lampSnapTimer <= 0) {
        lampSnapTimer = 0.22;
        let b0 = 0, b1 = 0, b2 = 0;
        let d0 = 1e9, d1 = 1e9, d2 = 1e9;
        for (let li = 0; li < lampSpots.length; li++) {
          const lx = lampSpots[li][0] - player.position.x;
          const lz = lampSpots[li][1] - player.position.z;
          const dd = lx * lx + lz * lz;
          if (dd < d0) {
            d2 = d1; b2 = b1; d1 = d0; b1 = b0; d0 = dd; b0 = li;
          } else if (dd < d1) {
            d2 = d1; b2 = b1; d1 = dd; b1 = li;
          } else if (dd < d2) {
            d2 = dd; b2 = li;
          }
        }
        const best = [b0, b1, b2];
        for (let k = 0; k < 3; k++) {
          const s = lampSpots[best[k]];
          nightLampLights[k].position.set(s[0], 5.1, s[1]);
        }
      }
      for (let k = 0; k < 3; k++) {
        nightLampLights[k].visible = true;
        nightLampLights[k].intensity = nightFactor * 62;
        nightLampLights[k].distance = 28;
      }
    } else {
      for (let k = 0; k < 3; k++) nightLampLights[k].visible = false;
    }

    // ---- 3D World Waypoint Beacon & 60 FPS On-Screen Projection ----
    let activeWp: { x: number; z: number; label: string; colorHex: number; colorCss: string } | null = customWaypoint;
    if (customWaypoint && distXZ(player.position, customWaypoint) < 7.5) {
      audio.playCash();
      setStatus(`Вы добрались до точки: ${customWaypoint.label}`);
      customWaypoint = null;
      activeWp = null;
      emitHud();
    }
    if (!activeWp && crimeMission) {
      if (crimeMission.type === 'hit' && crimeMission.targetPed && !crimeMission.targetPed.dead) {
        activeWp = { x: crimeMission.targetPed.g.position.x, z: crimeMission.targetPed.g.position.z, label: 'ЦЕЛЬ', colorHex: 0xff3b3b, colorCss: '#ff5252' };
      } else if (crimeMission.type === 'rob' && crimeMission.targetShop) {
        activeWp = { x: crimeMission.targetShop.x, z: crimeMission.targetShop.z, label: 'МАГАЗИН', colorHex: 0xffaa2b, colorCss: '#ffb336' };
      } else if (crimeMission.type === 'boost' && crimeMission.targetCar) {
        if (inCar === crimeMission.targetCar) {
          activeWp = { x: BOOST_DROP_POS.x, z: BOOST_DROP_POS.z, label: 'СДАЧА', colorHex: 0x3ef095, colorCss: '#3ef095' };
        } else {
          activeWp = { x: crimeMission.targetCar.g.position.x, z: crimeMission.targetCar.g.position.z, label: 'СПОРТКАР', colorHex: 0xf59e0b, colorCss: '#fbbf24' };
        }
      }
    }

    if (activeWp && !mapOpen) {
      waypointGroup.visible = true;
      waypointGroup.position.set(activeWp.x, 0, activeWp.z);
      wpBeamMat.color.setHex(activeWp.colorHex);
      wpDiamondMat.color.setHex(activeWp.colorHex);
      wpRingMat.color.setHex(activeWp.colorHex);
      wpDiamond.rotation.y += dt * 2.1;
      wpDiamond.position.y = 14 + Math.sin(nowSec * 3.0) * 1.4;

      if (waypointScreenEl) {
        const vw = mount.clientWidth || window.innerWidth;
        const vh = mount.clientHeight || window.innerHeight;
        _projVec.set(activeWp.x, 4.5, activeWp.z).project(camera);
        let sx = (_projVec.x * 0.5 + 0.5) * vw;
        let sy = (-_projVec.y * 0.5 + 0.5) * vh;
        const behind = _projVec.z > 1;
        if (behind) {
          sx = vw - sx;
          sy = vh - 58;
        }
        const padX = 56;
        const padTop = 74;
        const padBot = 78;
        sx = Math.max(padX, Math.min(vw - padX, sx));
        sy = Math.max(padTop, Math.min(vh - padBot, sy));
        const dMeters = Math.round(distXZ(player.position, activeWp));
        waypointScreenEl.style.display = 'flex';
        waypointScreenEl.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -50%)`;
        waypointScreenEl.style.borderColor = activeWp.colorCss;
        const lblEl = waypointScreenEl.firstElementChild as HTMLElement | null;
        if (lblEl) {
          lblEl.textContent = `${activeWp.label} · ${dMeters} м`;
          lblEl.style.color = activeWp.colorCss;
        }
      }
    } else {
      waypointGroup.visible = false;
      if (waypointScreenEl) waypointScreenEl.style.display = 'none';
    }

    hudTick += dt;
    if (hudTick > 0.22) {
      hudTick = 0;
      const ns = nearestShop();
      const nf = ns.d < 10 && !inCar;
      if (nf && !nearShopFlag) setStatus('Магазин рядом — нажми E / ДЕЙСТВИЕ');
      nearShopFlag = nf;

      drawMinimap();
      if (mapOpen) drawFullMap();
      if (wanted === 0 && wantedHeat > 0) {
        wantedHeat = Math.max(0, wantedHeat - 0.35);
      }
      emitHud();
    }

    renderer.render(scene, camera);

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);
  }

  emitHud();
  drawMinimap();
  if (!isSoftwareGl) renderer.compile(scene, camera);
  frameId = requestAnimationFrame(tick);

  return {
    startGame: () => {
      audio.unlock();
      started = true;
      emitHud();
      if (isPC) cvs.requestPointerLock?.();
    },
    action,
    lootCar,
    cycleCamera,
    cycleWeapon,
    selectWeapon: (w: WeaponId | null) => {
      if (!inCar && (w === null || own[w])) setWeapon(w);
    },
    jump,
    setFiring: (on: boolean) => {
      firing = on;
      if (on) shoot();
    },
    setRun: (on: boolean) => {
      run = on;
    },
    setStick: (x: number, y: number) => {
      move.x = x;
      move.y = y;
    },
    buyWeaponOrAmmo,
    robShop,
    closeShop,
    openPaintShop,
    paintCar,
    closePaintShop,
    togglePhone,
    toggleMap,
    closeMap,
    setFullMapCanvas: (el: HTMLCanvasElement | null) => {
      fullMapCanvas = el;
      if (el && mapOpen) drawFullMap();
    },
    setWaypointScreenEl: (el: HTMLElement | null) => {
      waypointScreenEl = el;
    },
    setWaypointPreset,
    setWaypointWorld,
    clearWaypoint,
    trackContact,
    closeContactMenu,
    startCrimeMission,
    cancelCrimeMission,
    completeLockpick,
    cancelLockpick,
    triggerLockpickAlarm,
    playLockClickSound: () => audio.playLockClick(),
    playLockFailSound: () => audio.playLockFail(),
    playLockOpenSound: () => audio.playLockOpen(),
    buyOrWearOutfit,
    closeClothingStore,
    openOutfitMenu,
    buyHouse,
    restAtHouse,
    layLowAtHouse,
    depositCash,
    withdrawCash,
    depositWeapon,
    withdrawWeapon,
    closeHouseMenu,
    toggleMute: () => {
      audio.toggleMute();
      emitHud();
    },
    toggleCursor,
    capturePhoto: () => {
      audio.playPhoneBeep();
      renderer.render(scene, camera);
      try {
        return renderer.domElement.toDataURL('image/jpeg', 0.86);
      } catch {
        return '';
      }
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      cvs.removeEventListener('pointerdown', onCanvasPointerDown);
      cvs.removeEventListener('pointermove', onCanvasPointerMove);
      cvs.removeEventListener('pointerup', onCanvasPointerUp);
      cvs.removeEventListener('pointercancel', onCanvasPointerUp);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      clearAllPolice();
      clearAllLoot();
      for (const npc of pedestrians) clearPool(npc);
      for (const d of disposables) d.dispose();
      renderer.dispose();
    },
  };
}
