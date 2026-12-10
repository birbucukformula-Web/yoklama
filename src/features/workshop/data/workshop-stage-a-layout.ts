import type {
  WorkshopDepartmentZoneId,
  WorkshopSeatAnchor,
  WorkshopWorldDimensions,
  WorkshopWorldRect,
  WorkshopZoneLabelSpec,
} from "@/src/features/workshop/types/scene-layout";
import type { ActiveWorkshopMember } from "@/src/features/workshop/types/workshop";

/**
 * Base physical workshop world dimensions matching the approved
 * Workshop Design v1.0 reference proportions (5:3 / 1600x960).
 * Stage B directional expansion will extend left/right/up from these coordinates
 * without stretching any furniture module.
 */
export const BASE_WORKSHOP_WORLD: WorkshopWorldDimensions = Object.freeze({
  width: 1600,
  height: 960,
});

/**
 * Reserved keep-out areas in the base workshop layout that must never receive
 * department desks or overflow avatars (balcony door access, lounge, vehicle).
 */
export const BASE_WORKSHOP_KEEPOUT_ZONES: readonly (WorkshopWorldRect & {
  readonly id: string;
  readonly label: string;
})[] = Object.freeze([
  {
    id: "keepout-balcony-door",
    label: "Balkon Kapısı Erişim Alanı",
    x: 68,
    y: 120,
    width: 124,
    height: 112,
  },
  {
    id: "keepout-sosyal-alan",
    label: "Sosyal Alan",
    x: 428,
    y: 292,
    width: 286,
    height: 224,
  },
  {
    id: "keepout-arac-alani",
    label: "Araç Alanı",
    x: 646,
    y: 576,
    width: 486,
    height: 186,
  },
]);

/**
 * Approved Stage A.1/A.2 minimalist zone labels positioned in open floor
 * corridors so they never overlap furniture, avatars, or member nameplates.
 */
export const BASE_WORKSHOP_ZONE_LABELS: readonly WorkshopZoneLabelSpec[] =
  Object.freeze([
    {
      id: "bando",
      label: "BANDO",
      isDepartment: true,
      x: 578,
      y: 274,
    },
    {
      id: "mekanik",
      label: "Mekanik",
      isDepartment: true,
      x: 244,
      y: 576,
    },
    {
      id: "sosyal_alan",
      label: "Sosyal Alan",
      isDepartment: false,
      x: 574,
      y: 514,
    },
    {
      id: "yazilim",
      label: "Yazılım",
      isDepartment: true,
      x: 1130,
      y: 294,
    },
    {
      id: "elektronik",
      label: "Elektronik",
      isDepartment: true,
      x: 1138,
      y: 468,
    },
    {
      id: "arac_alani",
      label: "Araç Alanı",
      isDepartment: false,
      x: 916,
      y: 736,
    },
  ]);

/**
 * Reusable workstation seats aligned pixel-for-pixel to our modular PNG chairs,
 * tables, and oriented laptops across all four physical workshop departments.
 */
export const BASE_WORKSHOP_SEATS: readonly WorkshopSeatAnchor[] = Object.freeze([
  // --- Mekanik (Left Side: oval top table + middle bench + bottom 3-bay bench) ---
  // Top oval table (left: 134, top: 242, width: 198)
  {
    id: "mekanik-1",
    zoneId: "mekanik",
    chairX: 188,
    chairY: 230,
    x: 188,
    y: 232,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 168, y: 254, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "mekanik-2",
    zoneId: "mekanik",
    chairX: 276,
    chairY: 230,
    x: 276,
    y: 232,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 256, y: 254, facing: "down" },
    nameplatePlacement: "above",
  },
  // Middle rectangular workbench (left: 126, top: 432, width: 246)
  {
    id: "mekanik-3",
    zoneId: "mekanik",
    chairX: 188,
    chairY: 422,
    x: 188,
    y: 424,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 168, y: 444, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "mekanik-4",
    zoneId: "mekanik",
    chairX: 306,
    chairY: 422,
    x: 306,
    y: 424,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 286, y: 444, facing: "down" },
    nameplatePlacement: "above",
  },
  // Bottom 3-bay connected bench (left: 124, top: 618, width: 346)
  {
    id: "mekanik-5",
    zoneId: "mekanik",
    chairX: 182,
    chairY: 708,
    x: 182,
    y: 696,
    facing: "up",
    chairVariant: "burgundy",
    seatDepth: "front",
    laptop: { x: 164, y: 650, facing: "up" },
    nameplatePlacement: "below",
  },
  {
    id: "mekanik-6",
    zoneId: "mekanik",
    chairX: 294,
    chairY: 708,
    x: 294,
    y: 696,
    facing: "up",
    chairVariant: "burgundy",
    seatDepth: "front",
    laptop: { x: 276, y: 650, facing: "up" },
    nameplatePlacement: "below",
  },
  {
    id: "mekanik-7",
    zoneId: "mekanik",
    chairX: 406,
    chairY: 708,
    x: 406,
    y: 696,
    facing: "up",
    chairVariant: "burgundy",
    seatDepth: "front",
    laptop: { x: 388, y: 650, facing: "up" },
    nameplatePlacement: "below",
  },
  {
    id: "mekanik-8",
    zoneId: "mekanik",
    chairX: 182,
    chairY: 614,
    x: 182,
    y: 614,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 164, y: 632, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "mekanik-9",
    zoneId: "mekanik",
    chairX: 294,
    chairY: 614,
    x: 294,
    y: 614,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 276, y: 632, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "mekanik-10",
    zoneId: "mekanik",
    chairX: 406,
    chairY: 614,
    x: 406,
    y: 614,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 406, y: 630, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "mekanik-11",
    zoneId: "mekanik",
    chairX: 352,
    chairY: 300,
    x: 348,
    y: 296,
    facing: "left",
    chairVariant: "burgundy",
    seatDepth: "side",
    laptop: { x: 296, y: 274, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "mekanik-12",
    zoneId: "mekanik",
    chairX: 394,
    chairY: 492,
    x: 390,
    y: 488,
    facing: "left",
    chairVariant: "burgundy",
    seatDepth: "side",
    laptop: { x: 332, y: 462, facing: "down" },
    nameplatePlacement: "above",
  },

  // --- BANDO (Upper-center glass-partitioned white desks, left: 448/534/620, top: 184) ---
  {
    id: "bando-1",
    zoneId: "bando",
    chairX: 491,
    chairY: 170,
    x: 491,
    y: 174,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 472, y: 190, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "bando-2",
    zoneId: "bando",
    chairX: 663,
    chairY: 170,
    x: 663,
    y: 174,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 644, y: 190, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "bando-3",
    zoneId: "bando",
    chairX: 577,
    chairY: 170,
    x: 577,
    y: 174,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 558, y: 190, facing: "down" },
    nameplatePlacement: "above",
  },

  // --- Yazılım (Refined slightly compact oval wooden table: left: 974, top: 312, width: 312) ---
  {
    id: "yazilim-1",
    zoneId: "yazilim",
    chairX: 1044,
    chairY: 298,
    x: 1044,
    y: 300,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 1024, y: 326, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "yazilim-2",
    zoneId: "yazilim",
    chairX: 1216,
    chairY: 298,
    x: 1216,
    y: 300,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 1196, y: 326, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "yazilim-3",
    zoneId: "yazilim",
    chairX: 1054,
    chairY: 422,
    x: 1054,
    y: 406,
    facing: "up",
    chairVariant: "burgundy",
    seatDepth: "front",
    laptop: { x: 1035, y: 364, facing: "up" },
    nameplatePlacement: "below",
  },
  {
    id: "yazilim-4",
    zoneId: "yazilim",
    chairX: 1206,
    chairY: 422,
    x: 1206,
    y: 406,
    facing: "up",
    chairVariant: "burgundy",
    seatDepth: "front",
    laptop: { x: 1187, y: 364, facing: "up" },
    nameplatePlacement: "below",
  },
  {
    id: "yazilim-5",
    zoneId: "yazilim",
    chairX: 1130,
    chairY: 428,
    x: 1130,
    y: 412,
    facing: "up",
    chairVariant: "burgundy",
    seatDepth: "front",
    laptop: { x: 1111, y: 368, facing: "up" },
    nameplatePlacement: "below",
  },
  {
    id: "yazilim-6",
    zoneId: "yazilim",
    chairX: 952,
    chairY: 368,
    x: 956,
    y: 364,
    facing: "right",
    chairVariant: "burgundy",
    seatDepth: "side",
    laptop: { x: 990, y: 350, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "yazilim-7",
    zoneId: "yazilim",
    chairX: 1308,
    chairY: 368,
    x: 1304,
    y: 364,
    facing: "left",
    chairVariant: "burgundy",
    seatDepth: "side",
    laptop: { x: 1236, y: 350, facing: "down" },
    nameplatePlacement: "above",
  },

  // --- Elektronik (Red-framed table left: 896 + 3-bay wood bench left: 1024, top: 492) ---
  {
    id: "elektronik-1",
    zoneId: "elektronik",
    chairX: 1094,
    chairY: 596,
    x: 1094,
    y: 574,
    facing: "up",
    chairVariant: "burgundy",
    seatDepth: "front",
    laptop: { x: 1075, y: 528, facing: "up" },
    nameplatePlacement: "below",
  },
  {
    id: "elektronik-2",
    zoneId: "elektronik",
    chairX: 1212,
    chairY: 596,
    x: 1212,
    y: 574,
    facing: "up",
    chairVariant: "burgundy",
    seatDepth: "front",
    laptop: { x: 1193, y: 528, facing: "up" },
    nameplatePlacement: "below",
  },
  {
    id: "elektronik-3",
    zoneId: "elektronik",
    chairX: 1326,
    chairY: 596,
    x: 1326,
    y: 574,
    facing: "up",
    chairVariant: "blue",
    seatDepth: "front",
    laptop: { x: 1307, y: 528, facing: "up" },
    nameplatePlacement: "below",
  },
  {
    id: "elektronik-4",
    zoneId: "elektronik",
    chairX: 1078,
    chairY: 484,
    x: 1078,
    y: 486,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 1058, y: 500, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "elektronik-5",
    zoneId: "elektronik",
    chairX: 958,
    chairY: 484,
    x: 958,
    y: 486,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 938, y: 500, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "elektronik-6",
    zoneId: "elektronik",
    chairX: 1198,
    chairY: 484,
    x: 1198,
    y: 486,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 1178, y: 500, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "elektronik-7",
    zoneId: "elektronik",
    chairX: 1318,
    chairY: 484,
    x: 1318,
    y: 486,
    facing: "down",
    chairVariant: "burgundy",
    seatDepth: "behind",
    laptop: { x: 1298, y: 500, facing: "down" },
    nameplatePlacement: "above",
  },
  {
    id: "elektronik-8",
    zoneId: "elektronik",
    chairX: 1414,
    chairY: 562,
    x: 1410,
    y: 558,
    facing: "left",
    chairVariant: "blue",
    seatDepth: "side",
    laptop: { x: 1344, y: 530, facing: "up" },
    nameplatePlacement: "above",
  },
]);

/**
 * Unoccupied decorative-only chairs that complete the real workshop's physical
 * seating visual (e.g., extra front chairs at Mekanik top/middle tables, BANDO
 * front chairs, and Elektronik's upper side blue chair).
 */
export const EXTRA_UNOCCUPIED_CHAIRS: readonly {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly facing: WorkshopSeatAnchor["facing"];
  readonly variant: WorkshopSeatAnchor["chairVariant"];
}[] = Object.freeze([
  { id: "extra-mek-1", x: 188, y: 356, facing: "up", variant: "burgundy" },
  { id: "extra-mek-2", x: 276, y: 356, facing: "up", variant: "burgundy" },
  { id: "extra-mek-3", x: 188, y: 534, facing: "up", variant: "burgundy" },
  { id: "extra-mek-4", x: 306, y: 534, facing: "up", variant: "burgundy" },
  { id: "extra-bando-1", x: 491, y: 236, facing: "up", variant: "burgundy" },
  { id: "extra-bando-2", x: 577, y: 236, facing: "up", variant: "burgundy" },
  { id: "extra-bando-3", x: 663, y: 236, facing: "up", variant: "burgundy" },
  { id: "extra-elek-side", x: 1408, y: 516, facing: "left", variant: "blue" },
]);

/**
 * Stage A/A.2 temporary visual prototype placement table.
 * Global MOCK_DEPARTMENTS remains unmodified until separate taxonomy approval.
 */
const STAGE_A_PROTOTYPE_ZONE_FIXTURES: Readonly<
  Record<string, WorkshopDepartmentZoneId>
> = Object.freeze({
  "member-lidya": "yazilim",
  "member-arda": "bando",
  "member-ece": "mekanik",
  "member-mert": "mekanik",
  "member-selin": "elektronik",
  "member-kerem": "bando",
  "member-zeynep": "yazilim",
  "member-can": "elektronik",
  "member-deniz": "mekanik",
  "member-burak": "elektronik",
  "member-ayse": "bando",
  "member-irem": "bando",
  "member-tolga": "bando",
});

const STAGE_A_ZONE_CYCLE: readonly WorkshopDepartmentZoneId[] = Object.freeze([
  "mekanik",
  "yazilim",
  "elektronik",
  "bando",
]);

function resolveStageAPrototypeZone(
  member: ActiveWorkshopMember,
  fallbackIndex: number
): WorkshopDepartmentZoneId {
  const normalizedDept = member.departmentName.trim().toLocaleLowerCase("tr-TR");
  if (normalizedDept === "mekanik") return "mekanik";
  if (normalizedDept === "elektronik") return "elektronik";
  if (normalizedDept === "bando") return "bando";

  const fixtureZone = STAGE_A_PROTOTYPE_ZONE_FIXTURES[member.id];
  if (fixtureZone) {
    return fixtureZone;
  }

  if (normalizedDept === "yazılım") return "yazilim";
  return STAGE_A_ZONE_CYCLE[fallbackIndex % STAGE_A_ZONE_CYCLE.length];
}

export interface PlacedStageAMember {
  readonly member: ActiveWorkshopMember;
  readonly seat: WorkshopSeatAnchor;
}

/**
 * Deterministically assigns REV.06-filtered visible workshop participants to
 * workstation seats around the physical department tables.
 */
export function placeStageAPrototypeMembers(
  members: readonly ActiveWorkshopMember[]
): {
  readonly placed: readonly PlacedStageAMember[];
  readonly occupiedSeatIds: ReadonlySet<string>;
  readonly countsByZone: Readonly<Record<WorkshopDepartmentZoneId, number>>;
} {
  const seatsByZone: Record<WorkshopDepartmentZoneId, WorkshopSeatAnchor[]> = {
    mekanik: [],
    yazilim: [],
    elektronik: [],
    bando: [],
  };

  for (const seat of BASE_WORKSHOP_SEATS) {
    seatsByZone[seat.zoneId].push(seat);
  }

  const usedCountByZone: Record<WorkshopDepartmentZoneId, number> = {
    mekanik: 0,
    yazilim: 0,
    elektronik: 0,
    bando: 0,
  };

  const placed: PlacedStageAMember[] = [];
  const occupiedSeatIds = new Set<string>();

  members.forEach((member, index) => {
    const zoneId = resolveStageAPrototypeZone(member, index);
    const zoneSeats = seatsByZone[zoneId];
    const usedIdx = usedCountByZone[zoneId];
    usedCountByZone[zoneId] = usedIdx + 1;

    if (usedIdx < zoneSeats.length) {
      const seat = zoneSeats[usedIdx];
      occupiedSeatIds.add(seat.id);
      placed.push({ member, seat });
      return;
    }

    // Stage A graceful overflow fallback (full directional expansion is Stage B)
    const overflowIdx = usedIdx - zoneSeats.length;
    const baseSeat = zoneSeats[overflowIdx % zoneSeats.length];
    const colOffset = ((overflowIdx % 3) - 1) * 24;
    const rowOffset = (Math.floor(overflowIdx / 3) + 1) * 20;

    placed.push({
      member,
      seat: {
        ...baseSeat,
        id: `${zoneId}-overflow-${overflowIdx + 1}`,
        x: Math.max(
          92,
          Math.min(BASE_WORKSHOP_WORLD.width - 92, baseSeat.x + colOffset)
        ),
        y: Math.max(
          150,
          Math.min(BASE_WORKSHOP_WORLD.height - 140, baseSeat.y + rowOffset)
        ),
      },
    });
  });

  return {
    placed,
    occupiedSeatIds,
    countsByZone: usedCountByZone,
  };
}
