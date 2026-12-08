import { AVATAR_BASE_ASSET } from "@/src/features/avatar/data/starter-items";
import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";
import type { CaptainMemberRecord } from "@/src/features/captain/members/types/member";
import { getMemberAssignment } from "@/src/features/organization/data/mock-organization";
import { MOCK_ACTIVE_WORKSHOP_MEMBERS } from "@/src/features/workshop/data/mock-workshop";

function createSyntheticAvatar(
  hair: string,
  top: string,
  bottom: string,
  accessory: string,
  hairColor: string,
  topColor: string,
  bottomColor: string,
  accessoryColor = "#27272A"
): AvatarConfiguration {
  return {
    baseId: AVATAR_BASE_ASSET.id,
    items: { hair, top, bottom, accessory },
    colors: {
      hair: hairColor,
      top: topColor,
      bottom: bottomColor,
      accessory: accessoryColor,
    },
  };
}

const ACTIVE_MEMBER_EMAILS: Record<string, string> = {
  "member-lidya": "lidya.su@example.com",
  "member-arda": "arda.k@example.com",
  "member-ece": "ece.y@example.com",
  "member-mert": "mert.d@example.com",
  "member-selin": "selin.a@example.com",
  "member-kerem": "kerem.b@example.com",
  "member-zeynep": "zeynep.t@example.com",
  "member-can": "can.o@example.com",
};

const WORKSHOP_LINKED_MEMBERS: CaptainMemberRecord[] =
  MOCK_ACTIVE_WORKSHOP_MEMBERS.map((member) => {
    const assignment = getMemberAssignment(member.id);
    return {
      id: member.id,
      fullName: member.displayName,
      email: ACTIVE_MEMBER_EMAILS[member.id] ?? `${member.id}@example.com`,
      departmentId: assignment.departmentId,
      unitIds: assignment.unitIds,
      role: assignment.role,
      managedDepartmentId: assignment.managedDepartmentId,
      accountStatus: "active",
      deactivationSource: "none",
      deactivationReason: null,
      avatar: member.avatar,
    };
  });

type RawSyntheticMember = Omit<
  CaptainMemberRecord,
  | "departmentId"
  | "unitIds"
  | "role"
  | "managedDepartmentId"
  | "deactivationSource"
  | "deactivationReason"
>;

const RAW_ADDITIONAL_SYNTHETIC_MEMBERS: RawSyntheticMember[] = [
  {
    id: "member-deniz",
    fullName: "Deniz S.",
    email: "deniz.s@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-bob",
      "top-tshirt",
      "bottom-pants",
      "accessory-none",
      "#4A3222",
      "#3F3F46",
      "#1E3A5F"
    ),
  },
  {
    id: "member-burak",
    fullName: "Burak K.",
    email: "burak.k@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-short",
      "top-hoodie",
      "bottom-cargo",
      "accessory-glasses",
      "#27272A",
      "#15803D",
      "#27272A"
    ),
  },
  {
    id: "member-elif",
    fullName: "Elif N.",
    email: "elif.n@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-medium",
      "top-sweater",
      "bottom-pants",
      "accessory-none",
      "#8B5E3C",
      "#DC2626",
      "#27272A"
    ),
  },
  {
    id: "member-emre",
    fullName: "Emre C.",
    email: "emre.c@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-short",
      "top-tshirt",
      "bottom-shorts",
      "accessory-none",
      "#27272A",
      "#2563EB",
      "#52525B"
    ),
  },
  {
    id: "member-ayse",
    fullName: "Ayşe M.",
    email: "ayse.m@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-curly",
      "top-jacket",
      "bottom-pants",
      "accessory-glasses",
      "#4A3222",
      "#3F3F46",
      "#1E3A5F"
    ),
  },
  {
    id: "member-yusuf",
    fullName: "Yusuf E.",
    email: "yusuf.e@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-short",
      "top-hoodie",
      "bottom-pants",
      "accessory-headphones",
      "#4A3222",
      "#3F3F46",
      "#27272A"
    ),
  },
  {
    id: "member-defne",
    fullName: "Defne R.",
    email: "defne.r@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-bob",
      "top-sweater",
      "bottom-cargo",
      "accessory-none",
      "#A63A2B",
      "#15803D",
      "#A89F91"
    ),
  },
  {
    id: "member-kaan",
    fullName: "Kaan U.",
    email: "kaan.u@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-curly",
      "top-tshirt",
      "bottom-pants",
      "accessory-beanie",
      "#27272A",
      "#DC2626",
      "#1E3A5F",
      "#27272A"
    ),
  },
  {
    id: "member-melis",
    fullName: "Melis V.",
    email: "melis.v@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-medium",
      "top-jacket",
      "bottom-pants",
      "accessory-none",
      "#D4A359",
      "#2563EB",
      "#27272A"
    ),
  },
  {
    id: "member-onur",
    fullName: "Onur G.",
    email: "onur.g@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-short",
      "top-sweater",
      "bottom-cargo",
      "accessory-glasses",
      "#8B5E3C",
      "#3F3F46",
      "#52525B"
    ),
  },
  {
    id: "member-sude",
    fullName: "Sude H.",
    email: "sude.h@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-bob",
      "top-hoodie",
      "bottom-pants",
      "accessory-none",
      "#4A3222",
      "#E4E4E7",
      "#1E3A5F"
    ),
  },
  {
    id: "member-baris",
    fullName: "Barış P.",
    email: "baris.p@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-short",
      "top-tshirt",
      "bottom-pants",
      "accessory-none",
      "#27272A",
      "#15803D",
      "#27272A"
    ),
  },
  {
    id: "member-irem",
    fullName: "İrem L.",
    email: "irem.l@example.com",
    accountStatus: "active",
    avatar: createSyntheticAvatar(
      "hair-curly",
      "top-sweater",
      "bottom-pants",
      "accessory-none",
      "#8B5E3C",
      "#DC2626",
      "#52525B"
    ),
  },
  {
    id: "member-tarik",
    fullName: "Tarık F.",
    email: "tarik.f@example.com",
    accountStatus: "inactive",
    avatar: createSyntheticAvatar(
      "hair-short",
      "top-hoodie",
      "bottom-cargo",
      "accessory-none",
      "#27272A",
      "#3F3F46",
      "#27272A"
    ),
  },
  {
    id: "member-naz",
    fullName: "Naz B.",
    email: "naz.b@example.com",
    accountStatus: "inactive",
    avatar: createSyntheticAvatar(
      "hair-medium",
      "top-tshirt",
      "bottom-pants",
      "accessory-glasses",
      "#4A3222",
      "#2563EB",
      "#1E3A5F"
    ),
  },
  {
    id: "member-tolga",
    fullName: "Tolga Ç.",
    email: "tolga.c@example.com",
    accountStatus: "inactive",
    avatar: createSyntheticAvatar(
      "hair-short",
      "top-jacket",
      "bottom-pants",
      "accessory-none",
      "#8B5E3C",
      "#3F3F46",
      "#52525B"
    ),
  },
];

const ADDITIONAL_SYNTHETIC_MEMBERS: CaptainMemberRecord[] =
  RAW_ADDITIONAL_SYNTHETIC_MEMBERS.map((member) => {
    const assignment = getMemberAssignment(member.id);
    const isInactive = member.accountStatus === "inactive";
    return {
      ...member,
      departmentId: assignment.departmentId,
      unitIds: assignment.unitIds,
      role: assignment.role,
      managedDepartmentId: assignment.managedDepartmentId,
      deactivationSource: isInactive ? "team_captain_standard" : "none",
      deactivationReason: isInactive
        ? "Sentetik demo verisi: pasif hesap örneği."
        : null,
    };
  });

/**
 * 24 synthetic registered team members matching Captain Dashboard totalMembers (24).
 * Top rows match Screen #10 (Lidya Su, Arda K., Ece Y.) and reuse the exact
 * member IDs and avatar configurations from shared workshop mock data.
 */
export const MOCK_CAPTAIN_MEMBERS: CaptainMemberRecord[] = [
  ...WORKSHOP_LINKED_MEMBERS,
  ...ADDITIONAL_SYNTHETIC_MEMBERS,
];
