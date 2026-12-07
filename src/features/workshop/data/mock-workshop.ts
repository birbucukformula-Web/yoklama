import { AVATAR_BASE_ASSET } from "@/src/features/avatar/data/starter-items";
import {
  MOCK_DEPARTMENTS,
  getDepartmentName,
  getMemberAssignment,
} from "@/src/features/organization/data/mock-organization";
import type {
  ActiveWorkshopMember,
  CurrentMemberSummary,
  UpcomingWorkshopActivity,
  WorkshopCoordinate,
  WorkshopSessionInfo,
  WorkshopStatus,
} from "@/src/features/workshop/types/workshop";

/**
 * Temporary workshop scene placeholder asset.
 * Replace this path once the approved final pixel-art background is ready.
 */
export const WORKSHOP_BACKGROUND_ASSET = {
  path: "/assets/workshop/placeholders/workshop-scene.svg",
  alt: "Atölye çalışma alanı piksel-art önizlemesi (geçici yer tutucu)",
  isPlaceholder: true,
} as const;

/**
 * Shared mock user data used across AppNavbar, AppSidebar, Dashboard and Workshop
 * to keep personal coin balance and profile display consistent.
 */
export const MOCK_CURRENT_MEMBER: CurrentMemberSummary = {
  id: "member-lidya",
  displayName: "Lidya Su",
  firstName: "Lidya",
  initials: "LS",
  roleLabel: "Üye",
  coinBalance: 240,
  avatar: {
    baseId: AVATAR_BASE_ASSET.id,
    items: {
      hair: "hair-medium",
      top: "top-jacket",
      bottom: "bottom-pants",
      accessory: "accessory-glasses",
    },
    colors: {
      hair: "#4A3222",
      top: "#DC2626",
      bottom: "#1E3A5F",
      accessory: "#27272A",
    },
  },
};

/**
 * Predefined responsive anchor points (percentage coordinates inside the 16:10 scene).
 * Additional members beyond this anchor list receive deterministic grid positions
 * via getWorkshopMemberPosition so ~100 members can be placed without a game engine.
 */
const WORKSHOP_ANCHOR_SLOTS: WorkshopCoordinate[] = [
  { x: 16, y: 46 },
  { x: 35, y: 50 },
  { x: 54, y: 40 },
  { x: 72, y: 52 },
  { x: 86, y: 44 },
  { x: 24, y: 80 },
  { x: 52, y: 82 },
  { x: 80, y: 80 },
  { x: 40, y: 68 },
  { x: 88, y: 66 },
  { x: 14, y: 66 },
  { x: 64, y: 66 },
];

export function getWorkshopMemberPosition(
  index: number,
  explicitPosition?: WorkshopCoordinate,
  totalCount = WORKSHOP_ANCHOR_SLOTS.length
): WorkshopCoordinate {
  // For large active crowds (>12 members), distribute all members evenly across
  // a collision-free floor grid so up to ~100 members never share duplicate coordinates.
  if (totalCount > WORKSHOP_ANCHOR_SLOTS.length) {
    const columns = Math.min(12, Math.max(5, Math.ceil(Math.sqrt(totalCount * 1.55))));
    const rows = Math.max(1, Math.ceil(totalCount / columns));
    const col = index % columns;
    const row = Math.floor(index / columns);
    const xMin = 7;
    const xMax = 93;
    const yMin = 28;
    const yMax = 90;

    const xStep = columns > 1 ? (xMax - xMin) / (columns - 1) : 0;
    const yStep = rows > 1 ? (yMax - yMin) / (rows - 1) : 0;
    const stagger = row % 2 === 1 && columns > 2 ? xStep * 0.18 : 0;

    return {
      x: Number(Math.min(xMax, xMin + col * xStep + stagger).toFixed(2)),
      y: Number((yMin + row * yStep).toFixed(2)),
    };
  }

  if (explicitPosition) {
    return explicitPosition;
  }

  if (index < WORKSHOP_ANCHOR_SLOTS.length) {
    return WORKSHOP_ANCHOR_SLOTS[index];
  }

  return WORKSHOP_ANCHOR_SLOTS[index % WORKSHOP_ANCHOR_SLOTS.length];
}

/**
 * Shared mock list of currently active workshop members.
 * Member-facing only: contains displayName, avatar configuration, and scene position.
 */
function getPublicOrgFields(memberId: string) {
  const assignment = getMemberAssignment(memberId);
  return {
    departmentName: getDepartmentName(assignment.departmentId),
    role: assignment.role,
  };
}

export const MOCK_ACTIVE_WORKSHOP_MEMBERS: ActiveWorkshopMember[] = [
  {
    id: "member-lidya",
    displayName: "Lidya Su",
    ...getPublicOrgFields("member-lidya"),
    avatar: MOCK_CURRENT_MEMBER.avatar,
    position: WORKSHOP_ANCHOR_SLOTS[0],
  },
  {
    id: "member-arda",
    displayName: "Arda K.",
    ...getPublicOrgFields("member-arda"),
    avatar: {
      baseId: AVATAR_BASE_ASSET.id,
      items: {
        hair: "hair-short",
        top: "top-hoodie",
        bottom: "bottom-cargo",
        accessory: "accessory-headphones",
      },
      colors: {
        hair: "#27272A",
        top: "#2563EB",
        bottom: "#27272A",
        accessory: "#27272A",
      },
    },
    position: WORKSHOP_ANCHOR_SLOTS[1],
  },
  {
    id: "member-ece",
    displayName: "Ece Y.",
    ...getPublicOrgFields("member-ece"),
    avatar: {
      baseId: AVATAR_BASE_ASSET.id,
      items: {
        hair: "hair-bob",
        top: "top-sweater",
        bottom: "bottom-pants",
        accessory: "accessory-none",
      },
      colors: {
        hair: "#8B5E3C",
        top: "#15803D",
        bottom: "#52525B",
        accessory: "#27272A",
      },
    },
    position: WORKSHOP_ANCHOR_SLOTS[2],
  },
  {
    id: "member-mert",
    displayName: "Mert D.",
    ...getPublicOrgFields("member-mert"),
    avatar: {
      baseId: AVATAR_BASE_ASSET.id,
      items: {
        hair: "hair-curly",
        top: "top-tshirt",
        bottom: "bottom-shorts",
        accessory: "accessory-beanie",
      },
      colors: {
        hair: "#4A3222",
        top: "#3F3F46",
        bottom: "#A89F91",
        accessory: "#DC2626",
      },
    },
    position: WORKSHOP_ANCHOR_SLOTS[3],
  },
  {
    id: "member-selin",
    displayName: "Selin A.",
    ...getPublicOrgFields("member-selin"),
    avatar: {
      baseId: AVATAR_BASE_ASSET.id,
      items: {
        hair: "hair-medium",
        top: "top-hoodie",
        bottom: "bottom-pants",
        accessory: "accessory-glasses",
      },
      colors: {
        hair: "#A63A2B",
        top: "#E4E4E7",
        bottom: "#1E3A5F",
        accessory: "#1D4ED8",
      },
    },
    position: WORKSHOP_ANCHOR_SLOTS[4],
  },
  {
    id: "member-kerem",
    displayName: "Kerem B.",
    ...getPublicOrgFields("member-kerem"),
    avatar: {
      baseId: AVATAR_BASE_ASSET.id,
      items: {
        hair: "hair-short",
        top: "top-tshirt",
        bottom: "bottom-cargo",
        accessory: "accessory-none",
      },
      colors: {
        hair: "#D4A359",
        top: "#DC2626",
        bottom: "#27272A",
        accessory: "#27272A",
      },
    },
    position: WORKSHOP_ANCHOR_SLOTS[5],
  },
  {
    id: "member-zeynep",
    displayName: "Zeynep T.",
    ...getPublicOrgFields("member-zeynep"),
    avatar: {
      baseId: AVATAR_BASE_ASSET.id,
      items: {
        hair: "hair-curly",
        top: "top-jacket",
        bottom: "bottom-pants",
        accessory: "accessory-headphones",
      },
      colors: {
        hair: "#27272A",
        top: "#3F3F46",
        bottom: "#1E3A5F",
        accessory: "#71717A",
      },
    },
    position: WORKSHOP_ANCHOR_SLOTS[6],
  },
  {
    id: "member-can",
    displayName: "Can Ö.",
    ...getPublicOrgFields("member-can"),
    avatar: {
      baseId: AVATAR_BASE_ASSET.id,
      items: {
        hair: "hair-short",
        top: "top-sweater",
        bottom: "bottom-pants",
        accessory: "accessory-none",
      },
      colors: {
        hair: "#8B5E3C",
        top: "#2563EB",
        bottom: "#52525B",
        accessory: "#27272A",
      },
    },
    position: WORKSHOP_ANCHOR_SLOTS[7],
  },
];

export const MOCK_WORKSHOP_SESSIONS: Record<
  WorkshopStatus,
  WorkshopSessionInfo
> = {
  active: {
    status: "active",
    title: "Tasarım ve Planlama Çalışması",
    timeRange: "18:00 – 21:00",
    summary: "Atölye şu anda açık. QR kodu tarayarak yoklamanı alabilirsin.",
  },
  planned: {
    status: "planned",
    title: "Prototipleme ve Donanım Oturumu",
    timeRange: "14:00 – 17:00",
    summary:
      "Yaklaşan atölye oturumu planlandı. Oturum başladığında QR yoklama aktif olur.",
  },
  closed: {
    status: "closed",
    title: "Aktif Oturum Bulunmuyor",
    timeRange: null,
    summary:
      "Atölye şu anda kapalı. Yaklaşan çalışmalar takviminden sonraki oturumları görebilirsin.",
  },
};

/**
 * Neutral team workshop activities (no motorsport or racing references).
 */
export const MOCK_UPCOMING_WORKSHOPS: UpcomingWorkshopActivity[] = [
  {
    id: "workshop-1",
    dateLabel: "2 Ara, Salı",
    timeRange: "18:00 – 21:00",
    title: "Tasarım ve Planlama Çalışması",
    status: "active",
  },
  {
    id: "workshop-2",
    dateLabel: "5 Ara, Cuma",
    timeRange: "10:00 – 16:00",
    title: "Prototipleme ve Donanım Oturumu",
    status: "planned",
  },
  {
    id: "workshop-3",
    dateLabel: "9 Ara, Salı",
    timeRange: "17:30 – 20:30",
    title: "Yazılım ve Arayüz Geliştirme Çalışması",
    status: "planned",
  },
];

const CROWD_FIRST_NAMES = [
  "Deniz",
  "Emir",
  "Beren",
  "Kuzey",
  "Mira",
  "Yaren",
  "Alp",
  "İdil",
  "Ege",
  "Nehir",
  "Kaan",
  "Duru",
  "Tuna",
  "Ada",
  "Rüzgar",
  "Lara",
  "Uras",
  "Nil",
  "Poyraz",
  "Ceylin",
] as const;

const CROWD_LAST_INITIALS = [
  "A.",
  "B.",
  "C.",
  "Ç.",
  "D.",
  "E.",
  "G.",
  "K.",
  "M.",
  "Ö.",
  "S.",
  "Ş.",
  "T.",
  "Ü.",
  "Y.",
] as const;

const CROWD_HAIR_IDS = [
  "hair-short",
  "hair-medium",
  "hair-curly",
  "hair-bob",
] as const;
const CROWD_TOP_IDS = [
  "top-tshirt",
  "top-hoodie",
  "top-sweater",
  "top-jacket",
] as const;
const CROWD_BOTTOM_IDS = [
  "bottom-pants",
  "bottom-shorts",
  "bottom-cargo",
] as const;
const CROWD_ACCESSORY_IDS = [
  "accessory-none",
  "accessory-none",
  "accessory-glasses",
  "accessory-beanie",
  "accessory-headphones",
] as const;
const CROWD_TOP_COLORS = [
  "#DC2626",
  "#2563EB",
  "#15803D",
  "#3F3F46",
  "#71717A",
] as const;
const CROWD_HAIR_COLORS = ["#27272A", "#4A3222", "#8B5E3C", "#D4A359"] as const;

/**
 * Deterministically builds a synthetic active crowd (e.g., 25, 50, or 100 active members)
 * for demo stress-testing without mutating real attendance state or duplicating members.
 * Real active members are always preserved first in their existing order.
 */
export function buildSyntheticWorkshopCrowd(
  baseMembers: readonly ActiveWorkshopMember[],
  targetCount: number
): ActiveWorkshopMember[] {
  if (targetCount <= baseMembers.length) {
    return [...baseMembers];
  }

  const result: ActiveWorkshopMember[] = [...baseMembers];
  const extraNeeded = targetCount - baseMembers.length;

  for (let i = 0; i < extraNeeded; i += 1) {
    const firstName = CROWD_FIRST_NAMES[i % CROWD_FIRST_NAMES.length];
    const lastInitial =
      CROWD_LAST_INITIALS[(i * 3 + Math.floor(i / 5)) % CROWD_LAST_INITIALS.length];
    const dept = MOCK_DEPARTMENTS[i % MOCK_DEPARTMENTS.length];

    result.push({
      id: `demo-crowd-member-${i + 1}`,
      displayName: `${firstName} ${lastInitial}`,
      departmentName: dept.name,
      role: "member",
      avatar: {
        baseId: AVATAR_BASE_ASSET.id,
        items: {
          hair: CROWD_HAIR_IDS[i % CROWD_HAIR_IDS.length],
          top: CROWD_TOP_IDS[(i * 2) % CROWD_TOP_IDS.length],
          bottom: CROWD_BOTTOM_IDS[i % CROWD_BOTTOM_IDS.length],
          accessory: CROWD_ACCESSORY_IDS[i % CROWD_ACCESSORY_IDS.length],
        },
        colors: {
          hair: CROWD_HAIR_COLORS[i % CROWD_HAIR_COLORS.length],
          top: CROWD_TOP_COLORS[i % CROWD_TOP_COLORS.length],
          bottom: "#1E3A5F",
          accessory: "#27272A",
        },
      },
      position: getWorkshopMemberPosition(
        baseMembers.length + i,
        undefined,
        targetCount
      ),
    });
  }

  return result;
}
