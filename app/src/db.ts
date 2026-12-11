import Dexie, { type Table } from 'dexie';
import type { Occasion, Season } from './taxonomy';
import type { BodyShape, CutSet, FaceShape, Measurements, Neck, Shoulders, Torso } from './knowledge/body';
import type { ModestyLevel } from './knowledge/israel';
import type { Season as SeasonKey } from './knowledge/colors';
import type { Destination, Place, TripWx } from './knowledge/weather';
import type { Outfit, TripPlan } from './knowledge/pack';

export interface ItemColor { hex: string; name: string; share: number }

export interface Item {
  id: string;
  createdAt: number;
  updatedAt: number;
  image: Blob;          // what the closet shows (background removed, or the original)
  original?: Blob;      // kept small, so the user can switch back if the cut-out failed
  cutout: boolean;
  name: string;
  category: string;     // key in CATEGORIES
  colors: ItemColor[];
  pattern: string;
  fabric?: string;      // key in FABRICS, optional
  occasions: Occasion[];
  seasons: Season[];
  inLaundry: boolean;
  favorite: boolean;
  wornDates: string[];  // yyyy-mm-dd, filled in phase 3
}

export type Address = 'm' | 'f' | 'p';

export interface Settings {
  id: 'me';
  onboarded: boolean;
  address: Address;
  goal: number;          // how many items the user chose to photograph first
  theme: 'auto' | 'light' | 'dark';
  place?: Place;         // for today's weather; rounded coordinates or a city
}

export interface Look {
  id: string;
  createdAt: number;
  date: string;          // yyyy-mm-dd the look was suggested for
  occasion: Occasion;
  itemIds: string[];
  liked: 0 | 1 | -1;     // 1 saved, -1 "not for me"
  worn: boolean;
}

export interface Profile {
  id: 'me';
  cuts: CutSet[];                     // which cuts the user wears: women's, men's or both
  fit: 'fitted' | 'regular' | 'loose';
  heightCm?: number;
  measurements: Measurements;
  bodyShape?: BodyShape;
  bodyShapeSource?: 'measured' | 'chosen';
  photo?: Blob;                       // a daylight selfie, kept only on the phone
  samples: { skin?: string; hair?: string; eyes?: string };
  quiz: Record<string, string>;
  season?: SeasonKey;
  seasonSource?: 'analysed' | 'chosen';
  bodyPhoto?: Blob;                   // full-body photo for try-on, kept only on the phone
  bodyPose?: { x: number; y: number; v: number }[]; // 33 landmarks found on the phone
  bodyMask?: Blob;                    // hair/face/skin/clothes map of bodyPhoto, made on the phone
  avatarHead?: Blob;                  // head cut out of bodyPhoto, for the look-alike avatar
  avatar?: { skin?: string; hair?: string; hairStyle?: 'short' | 'long'; ownFace?: boolean };
  faceShape?: FaceShape;
  torso?: Torso;
  shoulders?: Shoulders;
  neck?: Neck;
  plus?: boolean;
  fullBust?: boolean;
  modesty?: ModestyLevel;           // opt-in; occasions can raise it
  styles: string[];
  loveColors: string[];
  avoidColors: string[];
  updatedAt: number;
}

export const EMPTY_PROFILE: Profile = {
  id: 'me', cuts: [], fit: 'regular', measurements: {}, samples: {}, quiz: {}, styles: [], loveColors: [], avoidColors: [], updatedAt: 0
};

export interface Trip {
  id: string;
  createdAt: number;
  place: Destination;
  start: string;
  days: number;
  plan: TripPlan;
  wx: TripWx;
  outfits: Outfit[];
  itemIds: string[];
  essentials: string[];
  missing: string[];
  checked: string[];     // item ids and essential texts already in the suitcase
}

class VicDB extends Dexie {
  items!: Table<Item, string>;
  settings!: Table<Settings, string>;
  profile!: Table<Profile, string>;
  looks!: Table<Look, string>;
  trips!: Table<Trip, string>;
  constructor() {
    super('vicloset');
    this.version(1).stores({
      items: 'id, createdAt, category, inLaundry',
      settings: 'id'
    });
    this.version(2).stores({ profile: 'id' });
    this.version(3).stores({ looks: 'id, createdAt, date, liked' });
    this.version(4).stores({ trips: 'id, createdAt' });
  }
}

export async function getProfile(): Promise<Profile> {
  return { ...EMPTY_PROFILE, ...((await db.profile.get('me')) ?? {}) };
}

export async function saveProfile(patch: Partial<Profile>) {
  const cur = await getProfile();
  await db.profile.put({ ...cur, ...patch, id: 'me', updatedAt: Date.now() });
}

export const db = new VicDB();

export const DEFAULT_SETTINGS: Settings = { id: 'me', onboarded: false, address: 'p', goal: 15, theme: 'auto' };

export async function getSettings(): Promise<Settings> {
  return (await db.settings.get('me')) ?? DEFAULT_SETTINGS;
}

export async function saveSettings(patch: Partial<Settings>) {
  const cur = await getSettings();
  await db.settings.put({ ...cur, ...patch, id: 'me' });
}

export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const newId = () =>
  (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36));

// ---- backup: a single JSON file with images as data URLs ----

const blobToDataUrl = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });

const dataUrlToBlob = async (u: string) => (await fetch(u)).blob();

/** Photos of the person (selfie, full-body photo) are left out unless asked for. */
export async function exportBackup(withBodyPhotos = false): Promise<Blob> {
  const items = await db.items.toArray();
  const out = [];
  for (const it of items) {
    out.push({
      ...it,
      image: await blobToDataUrl(it.image),
      original: it.original ? await blobToDataUrl(it.original) : undefined
    });
  }
  const prof = await getProfile();
  const profile = {
    ...prof,
    photo: withBodyPhotos && prof.photo ? await blobToDataUrl(prof.photo) : undefined,
    bodyPhoto: withBodyPhotos && prof.bodyPhoto ? await blobToDataUrl(prof.bodyPhoto) : undefined,
    bodyPose: withBodyPhotos ? prof.bodyPose : undefined,
    bodyMask: undefined, avatarHead: undefined // derived from bodyPhoto; rebuilt on the phone
  };
  const payload = { app: 'vicloset', version: 4, exportedAt: new Date().toISOString(), settings: await getSettings(), profile, looks: await db.looks.toArray(), trips: await db.trips.toArray(), items: out };
  return new Blob([JSON.stringify(payload)], { type: 'application/json' });
}

export async function importBackup(file: File): Promise<number> {
  const data = JSON.parse(await file.text());
  if (data?.app !== 'vicloset' || !Array.isArray(data.items)) throw new Error('הקובץ הזה הוא לא גיבוי של ViCloset');
  const items: Item[] = [];
  for (const it of data.items) {
    items.push({
      ...it,
      image: await dataUrlToBlob(it.image),
      original: it.original ? await dataUrlToBlob(it.original) : undefined
    });
  }
  const profile = data.profile ? {
    ...data.profile, id: 'me',
    photo: data.profile.photo ? await dataUrlToBlob(data.profile.photo) : undefined,
    bodyPhoto: data.profile.bodyPhoto ? await dataUrlToBlob(data.profile.bodyPhoto) : undefined
  } : null;
  await db.transaction('rw', [db.items, db.settings, db.profile, db.looks, db.trips], async () => {
    if (Array.isArray(data.trips)) await db.trips.bulkPut(data.trips);
    await db.items.bulkPut(items);
    if (Array.isArray(data.looks)) await db.looks.bulkPut(data.looks);
    if (data.settings) await db.settings.put({ ...data.settings, id: 'me' });
    if (profile) await db.profile.put(profile);
  });
  return items.length;
}
