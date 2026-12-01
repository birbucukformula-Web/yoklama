import { AVATAR_BASE_ASSET } from "@/src/features/avatar/data/starter-items";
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
  { x: 20, y: 56 },
  { x: 35, y: 62 },
  { x: 52, y: 48 },
  { x: 68, y: 66 },
  { x: 82, y: 58 },
  { x: 28, y: 80 },
  { x: 56, y: 82 },
  { x: 78, y: 82 },
  { x: 44, y: 74 },
  { x: 88, y: 72 },
  { x: 14, y: 70 },
  { x: 66, y: 46 },
];

export function getWorkshopMemberPosition(
  index: number,
  explicitPosition?: WorkshopCoordinate
): WorkshopCoordinate {
  if (explicitPosition) {
    return explicitPosition;
  }

  if (index < WORKSHOP_ANCHOR_SLOTS.length) {
    return WORKSHOP_ANCHOR_SLOTS[index];
  }

  const overflowIndex = index - WORKSHOP_ANCHOR_SLOTS.length;
  const columns = 10;
  const col = overflowIndex % columns;
  const row = Math.floor(overflowIndex / columns);

  return {
    x: 10 + col * 8.8,
    y: Math.min(88, 38 + (row % 6) * 9),
  };
}

/**
 * Shared mock list of currently active workshop members.
 * Member-facing only: contains displayName, avatar configuration, and scene position.
 */
export const MOCK_ACTIVE_WORKSHOP_MEMBERS: ActiveWorkshopMember[] = [
  {
    id: "member-lidya",
    displayName: "Lidya Su",
    avatar: MOCK_CURRENT_MEMBER.avatar,
    position: WORKSHOP_ANCHOR_SLOTS[0],
  },
  {
    id: "member-arda",
    displayName: "Arda K.",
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
