import type { SeatFacing } from "@/src/features/workshop/types/scene-layout";

export type WorkshopSpriteDepthLayer =
  | "architecture"
  | "floor_decor"
  | "chair_base"
  | "tabletop"
  | "laptop"
  | "chair_backrest";

export interface WorkshopSpriteSeatOffset {
  readonly id: string;
  readonly dx: number;
  readonly dy: number;
  readonly facing: SeatFacing;
  readonly laptopDx: number;
  readonly laptopDy: number;
}

export interface WorkshopSpriteMetadata {
  readonly id: string;
  readonly path: string;
  readonly category:
    | "table"
    | "seating"
    | "lounge"
    | "workstation"
    | "plant"
    | "vehicle"
    | "storage"
    | "decor"
    | "architecture";
  readonly naturalWidth: number;
  readonly naturalHeight: number;
  readonly worldWidth: number;
  readonly worldHeight: number;
  readonly origin: { readonly x: number; readonly y: number };
  readonly depthLayer: WorkshopSpriteDepthLayer;
  readonly pairedForegroundSpritePath?: string;
  readonly seatOffsets?: readonly WorkshopSpriteSeatOffset[];
  readonly provenance: string;
}

const PROVENANCE =
  "Generated for Yoklama Workshop Design v1.0 (Stage A.2) against docs/design/workshop-v1.0/workshop-reference.png; extracted via deterministic border BFS chroma-key with boundary de-fringing and crisp pixel-art normalization.";

/**
 * Canonical registry of all modular pixel-art PNG sprites under
 * public/assets/workshop/sprites/. Every sprite carries fixed unstretched
 * world-space dimensions and depth metadata for Stage A.2 and Stage B expansion.
 */
export const WORKSHOP_SPRITES = Object.freeze({
  // Department Tables
  tableMekanikOval: "/assets/workshop/sprites/table-mekanik-oval.png",
  tableMekanikWorkbench: "/assets/workshop/sprites/table-mekanik-workbench.png",
  tableMekanikBottom: "/assets/workshop/sprites/table-mekanik-bottom.png",
  deskBandoWhite: "/assets/workshop/sprites/desk-bando-white.png",
  tableYazilimOval: "/assets/workshop/sprites/table-yazilim-oval.png",
  tableElektronikRed: "/assets/workshop/sprites/table-elektronik-red.png",
  tableElektronikWood: "/assets/workshop/sprites/table-elektronik-wood.png",

  // Seating & Foreground Backrest Splits
  chairBurgundyDown: "/assets/workshop/sprites/chair-burgundy-down.png",
  chairBurgundyUp: "/assets/workshop/sprites/chair-burgundy-up.png",
  chairBurgundyUpBackrest:
    "/assets/workshop/sprites/chair-burgundy-up-backrest.png",
  chairBurgundyLeft: "/assets/workshop/sprites/chair-burgundy-left.png",
  chairBurgundyRight: "/assets/workshop/sprites/chair-burgundy-right.png",
  chairBlueUp: "/assets/workshop/sprites/chair-blue-up.png",
  chairBlueUpBackrest: "/assets/workshop/sprites/chair-blue-up-backrest.png",
  chairBlueLeft: "/assets/workshop/sprites/chair-blue-left.png",

  // Workstations
  laptopDown: "/assets/workshop/sprites/laptop-down.png",
  laptopUp: "/assets/workshop/sprites/laptop-up.png",

  // Lounge & Shared Zones
  rugSosyalAlan: "/assets/workshop/sprites/rug-sosyal-alan.png",
  sofaGray: "/assets/workshop/sprites/sofa-gray.png",
  armchairYellow: "/assets/workshop/sprites/armchair-yellow.png",
  armchairBurgundy: "/assets/workshop/sprites/armchair-burgundy.png",
  tableCoffeeSosyal: "/assets/workshop/sprites/table-coffee-sosyal.png",
  sofaBlueWindow: "/assets/workshop/sprites/sofa-blue-window.png",

  // Vehicle Area
  carFst: "/assets/workshop/sprites/car-fst.png",
  tiresStack: "/assets/workshop/sprites/tires-stack.png",
  conesPair: "/assets/workshop/sprites/cones-pair.png",
  toolCart: "/assets/workshop/sprites/tool-cart.png",

  // Storage & Shelving
  rackMekanikLeft: "/assets/workshop/sprites/rack-mekanik-left.png",
  shelvesBackYazilim: "/assets/workshop/sprites/shelves-back-yazilim.png",
  cabinetElektronikRight:
    "/assets/workshop/sprites/cabinet-elektronik-right.png",

  // Fixed Decor & Organic Plants
  decorFstBanner: "/assets/workshop/sprites/decor-fst-banner.png",
  decorButterflyMirror: "/assets/workshop/sprites/decor-butterfly-mirror.png",
  decorWaterDispenser: "/assets/workshop/sprites/decor-water-dispenser.png",
  decorBoxesPair: "/assets/workshop/sprites/decor-boxes-pair.png",
  decorWallPosters: "/assets/workshop/sprites/decor-wall-posters.png",
  decorPrinterStation: "/assets/workshop/sprites/decor-printer-station.png",
  plantPalm: "/assets/workshop/sprites/plant-palm.png",
  plantFicus: "/assets/workshop/sprites/plant-ficus.png",
  plantTropical: "/assets/workshop/sprites/plant-tropical.png",

  // Architectural Doors & Varied Window Bays
  doorBalcony: "/assets/workshop/sprites/door-balcony.png",
  windowStaircase: "/assets/workshop/sprites/window-staircase.png",
  doorEntranceDouble: "/assets/workshop/sprites/door-entrance-double.png",
  windowBayA: "/assets/workshop/sprites/window-bay-a.png",
  windowBayB: "/assets/workshop/sprites/window-bay-b.png",
  windowBayC: "/assets/workshop/sprites/window-bay-c.png",
} as const);

export const WORKSHOP_SPRITE_MANIFEST: readonly WorkshopSpriteMetadata[] =
  Object.freeze([
    {
      id: "table-yazilim-oval",
      path: WORKSHOP_SPRITES.tableYazilimOval,
      category: "table",
      naturalWidth: 360,
      naturalHeight: 146,
      worldWidth: 312,
      worldHeight: 127,
      origin: { x: 0.5, y: 0.5 },
      depthLayer: "tabletop",
      seatOffsets: [
        { id: "top-left", dx: 82, dy: -4, facing: "down", laptopDx: 62, laptopDy: 16 },
        { id: "top-right", dx: 230, dy: -4, facing: "down", laptopDx: 210, laptopDy: 16 },
        { id: "bottom-left", dx: 86, dy: 102, facing: "up", laptopDx: 66, laptopDy: 52 },
        { id: "bottom-center", dx: 156, dy: 108, facing: "up", laptopDx: 136, laptopDy: 56 },
        { id: "bottom-right", dx: 226, dy: 102, facing: "up", laptopDx: 206, laptopDy: 52 },
      ],
      provenance: PROVENANCE,
    },
    {
      id: "table-mekanik-oval",
      path: WORKSHOP_SPRITES.tableMekanikOval,
      category: "table",
      naturalWidth: 250,
      naturalHeight: 170,
      worldWidth: 198,
      worldHeight: 135,
      origin: { x: 0.5, y: 0.5 },
      depthLayer: "tabletop",
      provenance: PROVENANCE,
    },
    {
      id: "table-mekanik-workbench",
      path: WORKSHOP_SPRITES.tableMekanikWorkbench,
      category: "table",
      naturalWidth: 260,
      naturalHeight: 146,
      worldWidth: 246,
      worldHeight: 138,
      origin: { x: 0.5, y: 0.5 },
      depthLayer: "tabletop",
      provenance: PROVENANCE,
    },
    {
      id: "table-mekanik-bottom",
      path: WORKSHOP_SPRITES.tableMekanikBottom,
      category: "table",
      naturalWidth: 380,
      naturalHeight: 118,
      worldWidth: 346,
      worldHeight: 107,
      origin: { x: 0.5, y: 0.5 },
      depthLayer: "tabletop",
      provenance: PROVENANCE,
    },
    {
      id: "desk-bando-white",
      path: WORKSHOP_SPRITES.deskBandoWhite,
      category: "table",
      naturalWidth: 180,
      naturalHeight: 100,
      worldWidth: 86,
      worldHeight: 48,
      origin: { x: 0.5, y: 0.5 },
      depthLayer: "tabletop",
      provenance: PROVENANCE,
    },
    {
      id: "table-elektronik-red",
      path: WORKSHOP_SPRITES.tableElektronikRed,
      category: "table",
      naturalWidth: 180,
      naturalHeight: 114,
      worldWidth: 130,
      worldHeight: 82,
      origin: { x: 0.5, y: 0.5 },
      depthLayer: "tabletop",
      provenance: PROVENANCE,
    },
    {
      id: "table-elektronik-wood",
      path: WORKSHOP_SPRITES.tableElektronikWood,
      category: "table",
      naturalWidth: 380,
      naturalHeight: 119,
      worldWidth: 360,
      worldHeight: 113,
      origin: { x: 0.5, y: 0.5 },
      depthLayer: "tabletop",
      provenance: PROVENANCE,
    },
    {
      id: "chair-burgundy-down",
      path: WORKSHOP_SPRITES.chairBurgundyDown,
      category: "seating",
      naturalWidth: 72,
      naturalHeight: 124,
      worldWidth: 40,
      worldHeight: 69,
      origin: { x: 0.5, y: 0.65 },
      depthLayer: "chair_base",
      provenance: PROVENANCE,
    },
    {
      id: "chair-burgundy-up",
      path: WORKSHOP_SPRITES.chairBurgundyUp,
      category: "seating",
      naturalWidth: 72,
      naturalHeight: 105,
      worldWidth: 40,
      worldHeight: 58,
      origin: { x: 0.5, y: 0.65 },
      depthLayer: "chair_base",
      pairedForegroundSpritePath: WORKSHOP_SPRITES.chairBurgundyUpBackrest,
      provenance: PROVENANCE,
    },
    {
      id: "chair-blue-up",
      path: WORKSHOP_SPRITES.chairBlueUp,
      category: "seating",
      naturalWidth: 72,
      naturalHeight: 105,
      worldWidth: 40,
      worldHeight: 58,
      origin: { x: 0.5, y: 0.65 },
      depthLayer: "chair_base",
      pairedForegroundSpritePath: WORKSHOP_SPRITES.chairBlueUpBackrest,
      provenance: PROVENANCE,
    },
    {
      id: "laptop-down",
      path: WORKSHOP_SPRITES.laptopDown,
      category: "workstation",
      naturalWidth: 64,
      naturalHeight: 40,
      worldWidth: 40,
      worldHeight: 25,
      origin: { x: 0.5, y: 0.5 },
      depthLayer: "laptop",
      provenance: PROVENANCE,
    },
    {
      id: "laptop-up",
      path: WORKSHOP_SPRITES.laptopUp,
      category: "workstation",
      naturalWidth: 64,
      naturalHeight: 64,
      worldWidth: 38,
      worldHeight: 38,
      origin: { x: 0.5, y: 0.5 },
      depthLayer: "laptop",
      provenance: PROVENANCE,
    },
    {
      id: "car-fst",
      path: WORKSHOP_SPRITES.carFst,
      category: "vehicle",
      naturalWidth: 320,
      naturalHeight: 152,
      worldWidth: 266,
      worldHeight: 126,
      origin: { x: 0.5, y: 0.8 },
      depthLayer: "floor_decor",
      provenance: PROVENANCE,
    },
    {
      id: "sofa-gray",
      path: WORKSHOP_SPRITES.sofaGray,
      category: "lounge",
      naturalWidth: 240,
      naturalHeight: 121,
      worldWidth: 194,
      worldHeight: 98,
      origin: { x: 0.5, y: 0.7 },
      depthLayer: "floor_decor",
      provenance: PROVENANCE,
    },
    {
      id: "sofa-blue-window",
      path: WORKSHOP_SPRITES.sofaBlueWindow,
      category: "lounge",
      naturalWidth: 180,
      naturalHeight: 111,
      worldWidth: 124,
      worldHeight: 76,
      origin: { x: 0.5, y: 0.8 },
      depthLayer: "floor_decor",
      provenance: PROVENANCE,
    },
    {
      id: "plant-palm",
      path: WORKSHOP_SPRITES.plantPalm,
      category: "plant",
      naturalWidth: 110,
      naturalHeight: 151,
      worldWidth: 52,
      worldHeight: 71,
      origin: { x: 0.5, y: 0.85 },
      depthLayer: "floor_decor",
      provenance: PROVENANCE,
    },
    {
      id: "plant-ficus",
      path: WORKSHOP_SPRITES.plantFicus,
      category: "plant",
      naturalWidth: 100,
      naturalHeight: 148,
      worldWidth: 46,
      worldHeight: 68,
      origin: { x: 0.5, y: 0.85 },
      depthLayer: "floor_decor",
      provenance: PROVENANCE,
    },
    {
      id: "plant-tropical",
      path: WORKSHOP_SPRITES.plantTropical,
      category: "plant",
      naturalWidth: 105,
      naturalHeight: 180,
      worldWidth: 50,
      worldHeight: 86,
      origin: { x: 0.5, y: 0.85 },
      depthLayer: "floor_decor",
      provenance: PROVENANCE,
    },
  ]);
