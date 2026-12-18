/**
 * Параметры постройки (BuildingSpec) — один формат для страницы генератора, библиотеки схем, MCP и режима «по фото».
 * Здесь полные параметры: стиль и тип здания уже развёрнуты в значения (makeSpec), поэтому сохранённая схема не
 * меняется, если потом поправят стиль.
 */
import type { Role } from './grid.js';

/** Шедовая — ряд односкатных зубцов с остеклённой вертикальной гранью (цеха); конус — у круглых объёмов */
export type RoofKind = 'gable' | 'hip' | 'shed' | 'flat' | 'sawtooth' | 'cone';
/** Уклон: 1 — 45° (ступени), 0.5 — пологий (плита и целый блок через ряд), 2 — крутой (подъём 2 на клетку) */
export type Pitch = 1 | 0.5 | 2;
/** Вдоль какой оси конёк (у односкатной — вдоль высокой стороны); auto — вдоль длинной стороны */
export type RidgeAxis = 'x' | 'z' | 'auto';

export interface RoofSpec {
  kind: RoofKind;
  pitch: Pitch;
  /** Свес за стены, 0–2 блока */
  overhang: number;
  axis: RidgeAxis;
  /** Шедовая: ширина зубца в клетках (по умолчанию 5) */
  tooth?: number;
  /** Подъём углов свеса (японский): углы контура крыши загибаются вверх; есть смысл при свесе ≥ 1 */
  upturned?: boolean;
}

/** Объём — прямоугольник (или вписанный в него круг) в плане; здание сложной формы = несколько объёмов */
export interface Volume {
  id: string;
  /** Угол объёма (минимальные x и z), размеры вместе со стенами */
  x: number;
  z: number;
  w: number;
  d: number;
  /** Высота основания (фундамента) */
  y: number;
  floors: number;
  /** Высота этажа: пол + воздух */
  floorH: number;
  roof: RoofSpec;
  /** Круг/овал, вписанный в прямоугольник w×d (силос, башня); крыша у круга — плоская или конус */
  shape?: 'rect' | 'round';
}

export type Side = 'north' | 'east' | 'south' | 'west';

export interface OpeningsSpec {
  /** Окна: ширина, высота, расстояние между центрами, высота подоконника над полом */
  windowW: number;
  windowH: number;
  windowEvery: number;
  sillH: number;
  /** Вход: сторона главного (первого) объёма, ширина и высота проёма */
  door: { side: Side; w: number; h: number };
}

export type FillPattern = 'patches' | 'mix' | 'rows';

export interface RoleFill {
  /** Выбранные блоки, первый — основной; w — вес вручную (нет — по степени текстурирования) */
  blocks: { id: string; w?: number }[];
  pattern?: FillPattern;
  /** Своя степень текстурирования для роли */
  degree?: number;
}

export interface RoleSpec {
  /** false — роль выключена, клетки берут блоки родителя */
  on?: boolean;
  fill?: RoleFill;
}

/** Отделка копикатами (Create / Copycats+): материал — любой целый блок роли, семейство со ступенями не нужно */
export interface TrimSpec {
  /** Плавные скаты: ступени крыши → copycat_slope, плиты пологого ската → copycat_slope_layer */
  slopes?: boolean;
  /** Наличники: панели снаружи вокруг окон и двери (материал — блок перемычки/подоконника/откоса) */
  surround?: boolean;
  /** Карниз: балка под краем свеса (материал — блок свеса) */
  cornice?: boolean;
  /** Переплёт: решётка вместо стекла (роль «lattice» — только когда у неё выбраны блоки) */
  lattice?: boolean;
}

/** Отделка, которую задаёт стиль */
export interface DetailSpec {
  /** Рядов цоколя (0 — нет) */
  plinthH: number;
  /** Русты: угол заходит на соседнюю клетку через ряд то на один фасад, то на другой */
  quoins: boolean;
  /** Перемычка и подоконник шире проёма на клетку с каждой стороны */
  openingExt: boolean;
  /** Фахверк: стойки каркаса через столько клеток (0 — без каркаса) */
  frameEvery: number;
  /** Простенки: сплошные столбы стены между колоннами окон берут роль каркаса (индустриальный кирпич) */
  piers?: boolean;
  /** Труба */
  chimney: boolean;
  /** Труба: на сколько выше крыши (по умолчанию 2) и сечение 1 или 2 клетки (промышленная) */
  chimneyH?: number;
  chimneySize?: number;
  /** Отделка копикатами */
  trim?: TrimSpec;
  /** Воздух внутри (очистить место под постройку) */
  clearInside: boolean;
}

export interface Override {
  pos: [number, number, number];
  role?: Role;
  block?: string;
}

export interface BuildingSpec {
  v: 1;
  seed: number;
  /** Подписи пресетов — для интерфейса; генератор их не читает */
  form: string;
  style: string;
  type: string;
  /** Палитра материалов (подпись; пусто — блоки стиля или выбранные вручную) */
  palette?: string;
  volumes: Volume[];
  openings: OpeningsSpec;
  details: DetailSpec;
  /** Степень текстурирования 0–4: насколько смешан материал внутри роли */
  texture: { degree: number };
  roles: Partial<Record<Role, RoleSpec>>;
  overrides: Override[];
}

export const MAX_SIDE = 96;
export const MAX_HEIGHT = 96;
