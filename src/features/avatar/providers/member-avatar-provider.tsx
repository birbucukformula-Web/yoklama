"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import {
  INITIAL_OWNED_SHOP_ITEM_IDS,
  canEquipItem,
  getAvatarItemById,
} from "@/src/features/avatar/data/mock-ownership";
import {
  DEFAULT_AVATAR_CONFIG,
  STARTER_ITEMS,
} from "@/src/features/avatar/data/starter-items";
import type {
  AvatarCategory,
  AvatarConfiguration,
} from "@/src/features/avatar/types/avatar";
import {
  ENRICHED_MOCK_ATTENDANCE_RECORDS,
  calculateDurationMinutes,
  enrichAttendanceRecord,
} from "@/src/features/captain/attendance/data/mock-attendance-records";
import type { EnrichedAttendanceRecord } from "@/src/features/captain/attendance/types/attendance-record";
import {
  correctAttendanceRecordInState,
  createInitialDemoCorrectionRequests,
  inspectMemberDateAttendance,
  resolveAttendanceCorrectionRequestInState,
  type AttendanceInspectionData,
} from "@/src/features/captain/attendance/utils/attendance-governance";
import { MOCK_AUDIT_LOGS } from "@/src/features/captain/audit-logs/data/mock-audit-logs";
import type { AuditLogRecord } from "@/src/features/captain/audit-logs/types/audit-log";
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import type { CaptainMemberRecord } from "@/src/features/captain/members/types/member";
import {
  getReportingDateKey,
  qualifiesForProvisionalAttendanceDay,
} from "@/src/features/captain/reports/utils/report-calculations";
import { createInitialDemoNotifications } from "@/src/features/notifications/data/mock-notifications";
import type { DemoNotification } from "@/src/features/notifications/types/notification";
import {
  getDepartmentName,
  getMemberAssignment,
  getRoleLabel,
} from "@/src/features/organization/data/mock-organization";
import type {
  AccessViewer,
  MemberOrganizationAssignment,
  MemberRole,
} from "@/src/features/organization/types/organization";
import type {
  AttendanceCorrectionRequest,
  CorrectAttendanceRecordInput,
  CreateRosterMemberInput,
  InspectAttendanceDetailsInput,
  ResolveCorrectionRequestInput,
  RosterMutationOutcome,
  UpdateMemberStatusInput,
  UpdateMemberUnitsInput,
  WorkshopVisibilityPreference,
} from "@/src/features/organization/types/shared-foundation";
import {
  canViewDepartmentManageableMember,
  canViewMemberInRoster,
  resolveEffectiveCaptainViewer,
} from "@/src/features/organization/utils/access-scope";
import {
  addMemberToRoster,
  buildMemberAssignmentMap,
  memberRecordToAssignment,
  updateMemberRoleInRoster,
  updateMemberStatusInRoster,
  updateMemberUnitsInRoster,
} from "@/src/features/organization/utils/roster-state-helpers";
import { INITIAL_NOTIFICATION_PREFERENCES } from "@/src/features/settings/data/mock-settings";
import type {
  NotificationPreferenceId,
  NotificationPreferencesState,
} from "@/src/features/settings/types/settings";
import { getShopItemById } from "@/src/features/shop/data/mock-shop-items";
import type { PurchaseOutcome } from "@/src/features/shop/types/shop";
import {
  MOCK_ACTIVE_WORKSHOP_MEMBERS,
  MOCK_CURRENT_MEMBER,
  MOCK_WORKSHOP_SESSIONS,
  getWorkshopMemberPosition,
} from "@/src/features/workshop/data/mock-workshop";
import type { ActiveWorkshopMember } from "@/src/features/workshop/types/workshop";
import { selectVisibleWorkshopParticipants } from "@/src/features/workshop/utils/workshop-visibility";

export type DemoAccountId =
  | "member-lidya"
  | "member-mert"
  | "member-zeynep"
  | "member-ayse";

export interface DemoAccountProfile extends AccessViewer {
  readonly id: DemoAccountId;
  readonly fullName: string;
  readonly firstName: string;
  readonly initials: string;
  readonly email: string;
  readonly role: MemberRole;
  readonly roleLabel: string;
  readonly departmentName: string;
  readonly scopeSubtitle: string;
}

interface DemoAccountPrivateSlice {
  readonly id: DemoAccountId;
  readonly firstName: string;
  readonly initials: string;
  readonly savedAvatar: AvatarConfiguration;
  readonly coinBalance: number;
  readonly ownedItemIds: readonly string[];
  readonly notifications: readonly DemoNotification[];
  readonly notificationPreferences: NotificationPreferencesState;
}

export interface DemoAttendanceActionResult {
  readonly ok: boolean;
  readonly action: "check_in" | "check_out";
  readonly record?: EnrichedAttendanceRecord;
}

export interface PersonalAttendanceSummary {
  readonly completedSessions: number;
  readonly completedDurationMinutes: number;
  readonly attendanceDayCount: number;
  readonly unresolvedSessions: number;
}

interface UnifiedDemoState {
  readonly activeAccountId: DemoAccountId;
  readonly accounts: Record<DemoAccountId, DemoAccountPrivateSlice>;
  readonly members: readonly CaptainMemberRecord[];
  readonly attendanceRecords: readonly EnrichedAttendanceRecord[];
  readonly auditLogs: readonly AuditLogRecord[];
  /**
   * Private per-member workshop visibility map.
   * Never exposed directly to components; accessed only for the owning account
   * and internal derivation of visible workshop participants.
   */
  readonly visibilityByMemberId: Readonly<
    Record<string, WorkshopVisibilityPreference>
  >;
  readonly correctionRequests: readonly AttendanceCorrectionRequest[];
}

export interface MemberAvatarContextValue {
  // Active viewer identity, role & scope (null when unauthenticated / production mode)
  activeAccount: DemoAccountProfile | null;
  availableDemoAccounts: readonly DemoAccountProfile[];
  selectDemoAccount: (accountId: DemoAccountId) => void;

  // Active account cosmetic & coin state (strictly isolated per account)
  savedAvatar: AvatarConfiguration;
  coinBalance: number;
  ownedItemIds: readonly string[];
  saveAvatar: (nextConfig: AvatarConfiguration) => void;
  completeOnboardingAvatar: (nextConfig: AvatarConfiguration) => boolean;
  equipItem: (category: AvatarCategory, itemId: string) => boolean;
  purchaseItem: (itemId: string) => PurchaseOutcome;

  // Own private workshop visibility preference (never exposed for other accounts)
  workshopVisibility: WorkshopVisibilityPreference;
  setOwnWorkshopVisibility: (
    preference: Exclude<WorkshopVisibilityPreference, "unset">
  ) => void;
  /**
   * Safe synthetic demo helper to preview first-login onboarding for an account
   * by setting ONLY that account's visibility to "unset" without resetting coins,
   * inventory, avatar, attendance, or other accounts. No-op outside Demo Mode.
   */
  prepareDemoFirstLoginPreview: (accountId: DemoAccountId) => void;

  // Shared live workshop (visible participants only) & attendance state
  attendanceRecords: readonly EnrichedAttendanceRecord[];
  activeWorkshopMembers: readonly ActiveWorkshopMember[];
  isCurrentUserCheckedIn: boolean;
  currentActiveSession: EnrichedAttendanceRecord | null;
  personalAttendanceSummary: PersonalAttendanceSummary;
  performDemoCheckIn: () => DemoAttendanceActionResult;
  performDemoCheckOut: () => DemoAttendanceActionResult;

  // Canonical roster (scoped to active viewer's authority) & guarded mutations
  authorizedRoster: readonly CaptainMemberRecord[];
  departmentManageableRoster: readonly CaptainMemberRecord[];
  getCanonicalAssignment: (memberId: string) => MemberOrganizationAssignment;
  addRosterMember: (
    input: CreateRosterMemberInput
  ) => RosterMutationOutcome<CaptainMemberRecord>;
  updateRosterMemberRole: (
    targetMemberId: string,
    nextRole: MemberRole
  ) => RosterMutationOutcome;
  updateRosterMemberUnits: (
    targetMemberId: string,
    input: UpdateMemberUnitsInput
  ) => RosterMutationOutcome;
  updateRosterMemberStatus: (
    targetMemberId: string,
    input: UpdateMemberStatusInput
  ) => RosterMutationOutcome;

  // Scoped append-only audit logs (team_captain only; empty for all other roles)
  auditLogs: readonly AuditLogRecord[];

  // Team Captain attendance inspection (optional note, automatic audit), reason-gated corrections & request resolution
  inspectAttendanceDetails: (
    input: InspectAttendanceDetailsInput
  ) => RosterMutationOutcome<AttendanceInspectionData>;
  correctAttendanceRecord: (
    input: CorrectAttendanceRecordInput
  ) => RosterMutationOutcome<EnrichedAttendanceRecord>;
  resolveCorrectionRequest: (
    input: ResolveCorrectionRequestInput
  ) => RosterMutationOutcome<AttendanceCorrectionRequest>;

  // Scoped attendance records & correction requests
  ownAttendanceRecords: readonly EnrichedAttendanceRecord[];
  ownCorrectionRequests: readonly AttendanceCorrectionRequest[];
  teamCorrectionRequests: readonly AttendanceCorrectionRequest[];

  // Per-account synthetic demo notifications & preferences (isolated per account)
  notifications: readonly DemoNotification[];
  unreadNotificationCount: number;
  notificationPreferences: NotificationPreferencesState;
  toggleNotificationPreference: (id: NotificationPreferenceId) => void;
  markNotificationAsRead: (notificationId: string) => void;
  markAllNotificationsAsRead: () => void;
}

const DEMO_ACCOUNT_ORDER: readonly DemoAccountId[] = [
  "member-lidya",
  "member-mert",
  "member-zeynep",
  "member-ayse",
];

function cloneAvatar(config: AvatarConfiguration): AvatarConfiguration {
  return {
    baseId: config.baseId,
    items: { ...config.items },
    colors: { ...config.colors },
  };
}

function buildScopeSubtitle(assignment: MemberOrganizationAssignment): string {
  const deptName = getDepartmentName(assignment.departmentId);

  if (assignment.role === "team_captain") {
    return "Tüm Takım";
  }
  if (
    assignment.role === "department_captain" &&
    assignment.managedDepartmentId
  ) {
    return `${getDepartmentName(assignment.managedDepartmentId)} Departmanı`;
  }
  return deptName;
}

function deriveDemoProfile(
  slice: DemoAccountPrivateSlice,
  rosterMember: CaptainMemberRecord | undefined
): DemoAccountProfile {
  const assignment = rosterMember
    ? memberRecordToAssignment(rosterMember)
    : getMemberAssignment(slice.id);
  const departmentName = getDepartmentName(assignment.departmentId);

  return {
    id: slice.id,
    fullName: rosterMember?.fullName ?? slice.firstName,
    firstName: slice.firstName,
    initials: slice.initials,
    email: rosterMember?.email ?? `${slice.id}@example.com`,
    role: assignment.role,
    roleLabel: getRoleLabel(assignment.role),
    departmentId: assignment.departmentId,
    departmentName,
    unitIds: assignment.unitIds,
    managedDepartmentId: assignment.managedDepartmentId,
    accountStatus: rosterMember?.accountStatus ?? "active",
    scopeSubtitle: buildScopeSubtitle(assignment),
  };
}

function buildDemoPrivateSlice(
  memberId: DemoAccountId,
  firstName: string,
  initials: string,
  ownedItemIds: readonly string[]
): DemoAccountPrivateSlice {
  const member = MOCK_CAPTAIN_MEMBERS.find((m) => m.id === memberId);

  return {
    id: memberId,
    firstName,
    initials,
    savedAvatar: cloneAvatar(member?.avatar ?? MOCK_CURRENT_MEMBER.avatar),
    // Equal baseline demo coin balance across all roles (no captain coin privilege)
    coinBalance: MOCK_CURRENT_MEMBER.coinBalance,
    ownedItemIds: [...ownedItemIds],
    notifications: IS_DEMO_MODE ? createInitialDemoNotifications() : [],
    notificationPreferences: { ...INITIAL_NOTIFICATION_PREFERENCES },
  };
}

function buildInitialAccounts(): Record<DemoAccountId, DemoAccountPrivateSlice> {
  return {
    "member-lidya": buildDemoPrivateSlice(
      "member-lidya",
      "Lidya",
      "LS",
      INITIAL_OWNED_SHOP_ITEM_IDS
    ),
    "member-mert": buildDemoPrivateSlice("member-mert", "Mert", "MD", []),
    "member-zeynep": buildDemoPrivateSlice("member-zeynep", "Zeynep", "ZT", []),
    "member-ayse": buildDemoPrivateSlice("member-ayse", "Ayşe", "AM", []),
  };
}

/**
 * Explicitly seeded demonstration workshop visibility defaults ONLY for
 * pre-existing synthetic demo accounts. New accounts and onboarding flows
 * start as "unset" and are never publicly visible until explicitly opted in.
 */
function buildSeededDemoVisibilityMap(): Readonly<
  Record<string, WorkshopVisibilityPreference>
> {
  const map: Record<string, WorkshopVisibilityPreference> = {};
  for (const member of MOCK_ACTIVE_WORKSHOP_MEMBERS) {
    map[member.id] = "visible";
  }
  for (const accountId of DEMO_ACCOUNT_ORDER) {
    if (!map[accountId]) {
      map[accountId] = "visible";
    }
  }
  return map;
}

const INITIAL_ACCOUNTS = buildInitialAccounts();

const INITIAL_UNIFIED_STATE: UnifiedDemoState = {
  activeAccountId: "member-lidya",
  accounts: INITIAL_ACCOUNTS,
  members: MOCK_CAPTAIN_MEMBERS,
  attendanceRecords: ENRICHED_MOCK_ATTENDANCE_RECORDS,
  auditLogs: MOCK_AUDIT_LOGS,
  visibilityByMemberId: buildSeededDemoVisibilityMap(),
  correctionRequests: IS_DEMO_MODE ? createInitialDemoCorrectionRequests() : [],
};

const WORKSHOP_SLOTS_BY_MEMBER_ID = new Map(
  MOCK_ACTIVE_WORKSHOP_MEMBERS.map((member) => [member.id, member.position])
);

const DEMO_TODAY_DATE = "2026-12-02";

const EMPTY_PERSONAL_SUMMARY: PersonalAttendanceSummary = {
  completedSessions: 0,
  completedDurationMinutes: 0,
  attendanceDayCount: 0,
  unresolvedSessions: 0,
};

function formatClockTime(totalMinutesFromMidnight: number): string {
  const clamped = ((totalMinutesFromMidnight % 1440) + 1440) % 1440;
  const hh = String(Math.floor(clamped / 60)).padStart(2, "0");
  const mm = String(clamped % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

function parseClockMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) {
    return 18 * 60;
  }
  return h * 60 + m;
}

function computePersonalSummary(
  memberId: string,
  records: readonly EnrichedAttendanceRecord[]
): PersonalAttendanceSummary {
  const seenSessionIds = new Set<string>();
  const attendedDays = new Set<string>();
  let completedSessions = 0;
  let completedDurationMinutes = 0;
  let unresolvedSessions = 0;

  for (const record of records) {
    if (record.memberId !== memberId || seenSessionIds.has(record.id)) {
      continue;
    }

    seenSessionIds.add(record.id);

    if (record.status === "needs_review") {
      unresolvedSessions += 1;
      continue;
    }

    if (!qualifiesForProvisionalAttendanceDay(record)) {
      continue;
    }

    attendedDays.add(getReportingDateKey(record));
    completedSessions += 1;
    completedDurationMinutes += record.durationMinutes ?? 0;
  }

  return {
    completedSessions,
    completedDurationMinutes,
    attendanceDayCount: attendedDays.size,
    unresolvedSessions,
  };
}

const MemberAvatarContext = createContext<MemberAvatarContextValue | null>(
  null
);

/**
 * Unified root-level in-memory frontend prototype state provider.
 *
 * - Supports the 3-role model (member, department_captain, team_captain).
 * - Maintains a single canonical member roster synced across dependent views.
 * - Fails closed in normal production builds (IS_DEMO_MODE === false): activeAccount
 *   is null, management views receive zero privileges, and activeWorkshopMembers is empty.
 * - Keeps per-account avatar, coins, inventory, notifications, and workshop visibility
 *   strictly isolated.
 * - NOTE: Client-side state is strictly a temporary prototype and NOT a security boundary.
 */
export function MemberAvatarProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UnifiedDemoState>(INITIAL_UNIFIED_STATE);
  const sessionSeqRef = useRef(1);
  const mutationSeqRef = useRef(1);

  const syncedMembers = useMemo<readonly CaptainMemberRecord[]>(
    () =>
      state.members.map((member) => {
        const demoSlice = state.accounts[member.id as DemoAccountId];
        if (demoSlice) {
          return {
            ...member,
            avatar: demoSlice.savedAvatar,
          };
        }
        return member;
      }),
    [state.accounts, state.members]
  );

  const rosterById = useMemo(() => {
    const map = new Map<string, CaptainMemberRecord>();
    for (const member of syncedMembers) {
      map.set(member.id, member);
    }
    return map;
  }, [syncedMembers]);

  const assignmentMap = useMemo(
    () => buildMemberAssignmentMap(syncedMembers),
    [syncedMembers]
  );

  const getCanonicalAssignment = useCallback(
    (memberId: string): MemberOrganizationAssignment =>
      assignmentMap.get(memberId) ?? getMemberAssignment(memberId),
    [assignmentMap]
  );

  const activeAccountSlice = state.accounts[state.activeAccountId];

  const activeAccount = useMemo<DemoAccountProfile | null>(() => {
    if (!IS_DEMO_MODE) {
      return null;
    }
    return deriveDemoProfile(
      activeAccountSlice,
      rosterById.get(activeAccountSlice.id)
    );
  }, [activeAccountSlice, rosterById]);

  const availableDemoAccounts = useMemo<readonly DemoAccountProfile[]>(() => {
    if (!IS_DEMO_MODE) {
      return [];
    }
    return DEMO_ACCOUNT_ORDER.map((accountId) =>
      deriveDemoProfile(state.accounts[accountId], rosterById.get(accountId))
    );
  }, [rosterById, state.accounts]);

  const selectDemoAccount = useCallback((accountId: DemoAccountId) => {
    if (!IS_DEMO_MODE) {
      return;
    }
    setState((previous) => {
      if (
        previous.activeAccountId === accountId ||
        !previous.accounts[accountId]
      ) {
        return previous;
      }
      return {
        ...previous,
        activeAccountId: accountId,
      };
    });
  }, []);

  const saveAvatar = useCallback((nextConfig: AvatarConfiguration) => {
    if (!IS_DEMO_MODE) {
      return;
    }
    setState((previous) => {
      const accountId = previous.activeAccountId;
      const account = previous.accounts[accountId];
      const categories: AvatarCategory[] = [
        "hair",
        "top",
        "bottom",
        "accessory",
      ];

      const allItemsAllowed = categories.every((category) => {
        const item = getAvatarItemById(category, nextConfig.items[category]);
        return item ? canEquipItem(item, account.ownedItemIds) : false;
      });

      if (!allItemsAllowed) {
        return previous;
      }

      return {
        ...previous,
        accounts: {
          ...previous.accounts,
          [accountId]: {
            ...account,
            savedAvatar: cloneAvatar(nextConfig),
          },
        },
      };
    });
  }, []);

  const completeOnboardingAvatar = useCallback(
    (nextConfig: AvatarConfiguration): boolean => {
      if (!IS_DEMO_MODE) {
        return false;
      }
      const categories: AvatarCategory[] = [
        "hair",
        "top",
        "bottom",
        "accessory",
      ];

      const allStarterItems = categories.every((category) =>
        STARTER_ITEMS[category].some(
          (item) => item.id === nextConfig.items[category]
        )
      );

      if (!allStarterItems) {
        return false;
      }

      setState((previous) => {
        const accountId = previous.activeAccountId;
        const account = previous.accounts[accountId];

        return {
          ...previous,
          accounts: {
            ...previous.accounts,
            [accountId]: {
              ...account,
              savedAvatar: cloneAvatar(nextConfig),
            },
          },
        };
      });

      return true;
    },
    []
  );

  const equipItem = useCallback(
    (category: AvatarCategory, itemId: string): boolean => {
      if (!IS_DEMO_MODE) {
        return false;
      }
      const item = getAvatarItemById(category, itemId);
      if (!item || !canEquipItem(item, activeAccountSlice.ownedItemIds)) {
        return false;
      }

      setState((previous) => {
        const accountId = previous.activeAccountId;
        const account = previous.accounts[accountId];
        if (!canEquipItem(item, account.ownedItemIds)) {
          return previous;
        }

        return {
          ...previous,
          accounts: {
            ...previous.accounts,
            [accountId]: {
              ...account,
              savedAvatar: {
                ...account.savedAvatar,
                items: {
                  ...account.savedAvatar.items,
                  [category]: itemId,
                },
              },
            },
          },
        };
      });

      return true;
    },
    [activeAccountSlice.ownedItemIds]
  );

  const purchaseItem = useCallback(
    (itemId: string): PurchaseOutcome => {
      if (!IS_DEMO_MODE) {
        return { ok: false, reason: "invalid_item" };
      }
      const item = getShopItemById(itemId);
      if (!item || !Number.isFinite(item.price) || item.price < 0) {
        return { ok: false, reason: "invalid_item" };
      }

      if (activeAccountSlice.ownedItemIds.includes(item.id)) {
        return { ok: false, reason: "already_owned" };
      }

      if (activeAccountSlice.coinBalance < item.price) {
        return { ok: false, reason: "insufficient_balance" };
      }

      const nextBalance = activeAccountSlice.coinBalance - item.price;

      setState((previous) => {
        const accountId = previous.activeAccountId;
        const account = previous.accounts[accountId];
        if (
          account.ownedItemIds.includes(item.id) ||
          account.coinBalance < item.price
        ) {
          return previous;
        }

        return {
          ...previous,
          accounts: {
            ...previous.accounts,
            [accountId]: {
              ...account,
              coinBalance: account.coinBalance - item.price,
              ownedItemIds: [...account.ownedItemIds, item.id],
            },
          },
        };
      });

      return {
        ok: true,
        item,
        remainingBalance: nextBalance,
      };
    },
    [activeAccountSlice.coinBalance, activeAccountSlice.ownedItemIds]
  );

  const workshopVisibility: WorkshopVisibilityPreference = activeAccount
    ? (state.visibilityByMemberId[activeAccount.id] ?? "unset")
    : "unset";

  const setOwnWorkshopVisibility = useCallback(
    (preference: Exclude<WorkshopVisibilityPreference, "unset">) => {
      if (!IS_DEMO_MODE) {
        return;
      }
      setState((previous) => ({
        ...previous,
        visibilityByMemberId: {
          ...previous.visibilityByMemberId,
          [previous.activeAccountId]: preference,
        },
      }));
    },
    []
  );

  const prepareDemoFirstLoginPreview = useCallback(
    (accountId: DemoAccountId) => {
      if (!IS_DEMO_MODE) {
        return;
      }
      setState((previous) => {
        if (!previous.accounts[accountId]) {
          return previous;
        }
        return {
          ...previous,
          activeAccountId: accountId,
          visibilityByMemberId: {
            ...previous.visibilityByMemberId,
            [accountId]: "unset",
          },
        };
      });
    },
    []
  );

  const syncedAttendanceRecords = useMemo<readonly EnrichedAttendanceRecord[]>(
    () => {
      if (!IS_DEMO_MODE) {
        return [];
      }
      return state.attendanceRecords.map((record) => {
        const rosterMember = rosterById.get(record.memberId);
        if (rosterMember) {
          return {
            ...record,
            memberFullName: rosterMember.fullName,
            memberAvatar: rosterMember.avatar,
          };
        }
        return record;
      });
    },
    [rosterById, state.attendanceRecords]
  );

  const currentActiveSession = useMemo<EnrichedAttendanceRecord | null>(() => {
    if (!activeAccount) {
      return null;
    }
    return (
      syncedAttendanceRecords.find(
        (record) =>
          record.memberId === activeAccount.id && record.status === "active"
      ) ?? null
    );
  }, [activeAccount, syncedAttendanceRecords]);

  const isCurrentUserCheckedIn = currentActiveSession !== null;

  const personalAttendanceSummary = useMemo<PersonalAttendanceSummary>(() => {
    if (!activeAccount) {
      return EMPTY_PERSONAL_SUMMARY;
    }
    return computePersonalSummary(activeAccount.id, syncedAttendanceRecords);
  }, [activeAccount, syncedAttendanceRecords]);

  /**
   * Public live workshop participants derived strictly from active sessions:
   * - Returns empty list when unauthenticated (!IS_DEMO_MODE / no activeAccount).
   * - Includes ONLY active accounts with explicit workshopVisibility === "visible".
   * - Deduplicated by memberId (multi-unit members appear exactly once).
   * - Uses live canonical roster for department name & captain role shield.
   */
  const activeWorkshopMembers = useMemo<readonly ActiveWorkshopMember[]>(
    () =>
      selectVisibleWorkshopParticipants({
        viewer: activeAccount,
        attendanceRecords: syncedAttendanceRecords,
        rosterById,
        visibilityByMemberId: state.visibilityByMemberId,
        lookupAssignment: getCanonicalAssignment,
        presetSlotsByMemberId: WORKSHOP_SLOTS_BY_MEMBER_ID,
        getFallbackPosition: (slotIndex) =>
          getWorkshopMemberPosition(slotIndex),
      }),
    [
      activeAccount,
      getCanonicalAssignment,
      rosterById,
      state.visibilityByMemberId,
      syncedAttendanceRecords,
    ]
  );

  const performDemoCheckIn = useCallback((): DemoAttendanceActionResult => {
    if (
      !IS_DEMO_MODE ||
      !activeAccount ||
      activeAccount.accountStatus !== "active"
    ) {
      return { ok: false, action: "check_in" };
    }
    const accountId = activeAccount.id;
    const alreadyActive = state.attendanceRecords.some(
      (record) => record.memberId === accountId && record.status === "active"
    );

    if (alreadyActive) {
      return { ok: false, action: "check_in" };
    }

    const seq = sessionSeqRef.current;
    sessionSeqRef.current += 1;

    const checkInMinutes = Math.min(20 * 60 + 50, 18 * 60 + 30 + seq * 2);
    const checkInClock = formatClockTime(checkInMinutes);
    const checkInIso = `${DEMO_TODAY_DATE}T${checkInClock}:00+03:00`;

    const newRecord = enrichAttendanceRecord({
      id: `att-${DEMO_TODAY_DATE}-demo-${accountId}-${seq}`,
      memberId: accountId,
      sessionTitle: MOCK_WORKSHOP_SESSIONS.active.title,
      checkInAt: checkInIso,
      checkOutAt: null,
      status: "active",
    });

    setState((previous) => {
      const stillNotActive = !previous.attendanceRecords.some(
        (record) =>
          record.memberId === previous.activeAccountId &&
          record.status === "active"
      );

      if (!stillNotActive || previous.activeAccountId !== accountId) {
        return previous;
      }

      return {
        ...previous,
        attendanceRecords: [newRecord, ...previous.attendanceRecords],
      };
    });

    return { ok: true, action: "check_in", record: newRecord };
  }, [activeAccount, state.attendanceRecords]);

  const performDemoCheckOut = useCallback((): DemoAttendanceActionResult => {
    if (
      !IS_DEMO_MODE ||
      !activeAccount ||
      activeAccount.accountStatus !== "active"
    ) {
      return { ok: false, action: "check_out" };
    }
    const accountId = activeAccount.id;
    const activeRecord = state.attendanceRecords.find(
      (record) => record.memberId === accountId && record.status === "active"
    );

    if (!activeRecord) {
      return { ok: false, action: "check_out" };
    }

    const checkInMinutes = parseClockMinutes(activeRecord.checkInTime);
    const checkOutMinutes = Math.min(
      22 * 60 + 55,
      Math.max(checkInMinutes + 45, 19 * 60 + 15)
    );
    const checkOutClock = formatClockTime(checkOutMinutes);
    const checkOutIso = `${activeRecord.dateKey}T${checkOutClock}:00+03:00`;
    const durationMinutes =
      calculateDurationMinutes(activeRecord.checkInAt, checkOutIso) ?? 45;

    const completedRecord: EnrichedAttendanceRecord = {
      ...activeRecord,
      checkOutAt: checkOutIso,
      checkOutTime: checkOutClock,
      durationMinutes,
      status: "completed",
    };

    setState((previous) => {
      const hasTarget = previous.attendanceRecords.some(
        (record) =>
          record.id === activeRecord.id && record.status === "active"
      );
      if (!hasTarget) {
        return previous;
      }

      return {
        ...previous,
        attendanceRecords: previous.attendanceRecords.map((record) =>
          record.id === activeRecord.id ? completedRecord : record
        ),
      };
    });

    return { ok: true, action: "check_out", record: completedRecord };
  }, [activeAccount, state.attendanceRecords]);

  // Scoped canonical roster & guarded mutations
  const authorizedRoster = useMemo<readonly CaptainMemberRecord[]>(() => {
    const viewer = resolveEffectiveCaptainViewer(activeAccount);
    if (!viewer) {
      return [];
    }
    return syncedMembers.filter((member) =>
      canViewMemberInRoster(viewer, memberRecordToAssignment(member))
    );
  }, [activeAccount, syncedMembers]);

  // Manageable ordinary-member roster exclusively for department_captain (/department)
  const departmentManageableRoster = useMemo<readonly CaptainMemberRecord[]>(
    () => {
      const viewer = resolveEffectiveCaptainViewer(activeAccount);
      if (!viewer) {
        return [];
      }
      return syncedMembers
        .filter((member) =>
          canViewDepartmentManageableMember(
            viewer,
            memberRecordToAssignment(member)
          )
        )
        .sort((a, b) => a.fullName.localeCompare(b.fullName, "tr-TR"));
    },
    [activeAccount, syncedMembers]
  );

  const addRosterMember = useCallback(
    (
      input: CreateRosterMemberInput
    ): RosterMutationOutcome<CaptainMemberRecord> => {
      const viewer = resolveEffectiveCaptainViewer(activeAccount);
      if (!viewer || !activeAccount) {
        return { ok: false, error: "Yetkisiz işlem." };
      }

      const seq = mutationSeqRef.current;
      const result = addMemberToRoster({
        roster: state.members,
        actor: viewer,
        actorName: activeAccount.fullName,
        input,
        nextSequence: seq,
      });

      if (!result.ok || !result.createdMember) {
        return { ok: false, error: result.error };
      }

      mutationSeqRef.current += 1;
      const createdId = result.createdMember.id;
      const auditEntry = result.auditEntry;

      setState((previous) => ({
        ...previous,
        members: [result.createdMember as CaptainMemberRecord, ...previous.members],
        // New accounts start as "unset" until they explicitly choose during onboarding
        visibilityByMemberId: {
          ...previous.visibilityByMemberId,
          [createdId]: "unset",
        },
        auditLogs: auditEntry
          ? [auditEntry, ...previous.auditLogs]
          : previous.auditLogs,
      }));

      return { ok: true, data: result.createdMember };
    },
    [activeAccount, state.members]
  );

  const updateRosterMemberRole = useCallback(
    (targetMemberId: string, nextRole: MemberRole): RosterMutationOutcome => {
      const viewer = resolveEffectiveCaptainViewer(activeAccount);
      if (!viewer || !activeAccount) {
        return { ok: false, error: "Yetkisiz işlem." };
      }

      const seq = mutationSeqRef.current;
      const result = updateMemberRoleInRoster({
        roster: state.members,
        actor: viewer,
        actorName: activeAccount.fullName,
        targetMemberId,
        nextRole,
        nextSequence: seq,
      });

      if (!result.ok) {
        return { ok: false, error: result.error };
      }

      if (result.auditEntry) {
        mutationSeqRef.current += 1;
      }

      setState((previous) => ({
        ...previous,
        members: result.nextRoster,
        auditLogs: result.auditEntry
          ? [result.auditEntry, ...previous.auditLogs]
          : previous.auditLogs,
      }));

      return { ok: true };
    },
    [activeAccount, state.members]
  );

  const updateRosterMemberUnits = useCallback(
    (
      targetMemberId: string,
      input: UpdateMemberUnitsInput
    ): RosterMutationOutcome => {
      const viewer = resolveEffectiveCaptainViewer(activeAccount);
      if (!viewer || !activeAccount) {
        return { ok: false, error: "Yetkisiz işlem." };
      }

      const seq = mutationSeqRef.current;
      const result = updateMemberUnitsInRoster({
        roster: state.members,
        actor: viewer,
        actorName: activeAccount.fullName,
        targetMemberId,
        input,
        nextSequence: seq,
      });

      if (!result.ok) {
        return { ok: false, error: result.error };
      }

      mutationSeqRef.current += 1;

      setState((previous) => ({
        ...previous,
        members: result.nextRoster,
        auditLogs: result.auditEntry
          ? [result.auditEntry, ...previous.auditLogs]
          : previous.auditLogs,
      }));

      return { ok: true };
    },
    [activeAccount, state.members]
  );

  const updateRosterMemberStatus = useCallback(
    (
      targetMemberId: string,
      input: UpdateMemberStatusInput
    ): RosterMutationOutcome => {
      const viewer = resolveEffectiveCaptainViewer(activeAccount);
      if (!viewer || !activeAccount) {
        return { ok: false, error: "Yetkisiz işlem." };
      }

      const seq = mutationSeqRef.current;
      const result = updateMemberStatusInRoster({
        roster: state.members,
        actor: viewer,
        actorName: activeAccount.fullName,
        targetMemberId,
        input,
        nextSequence: seq,
      });

      if (!result.ok) {
        return { ok: false, error: result.error };
      }

      mutationSeqRef.current += 1;

      setState((previous) => ({
        ...previous,
        members: result.nextRoster,
        auditLogs: result.auditEntry
          ? [result.auditEntry, ...previous.auditLogs]
          : previous.auditLogs,
      }));

      return { ok: true };
    },
    [activeAccount, state.members]
  );

  const inspectAttendanceDetails = useCallback(
    (
      input: InspectAttendanceDetailsInput
    ): RosterMutationOutcome<AttendanceInspectionData> => {
      const viewer = resolveEffectiveCaptainViewer(activeAccount);
      if (!viewer || !activeAccount) {
        return { ok: false, error: "Yetkisiz işlem." };
      }

      const seq = mutationSeqRef.current;
      const result = inspectMemberDateAttendance({
        actor: viewer,
        actorName: activeAccount.fullName,
        roster: syncedMembers,
        attendanceRecords: syncedAttendanceRecords,
        input,
        nextSequence: seq,
      });

      if (!result.ok || !result.data) {
        return { ok: false, error: result.error };
      }

      mutationSeqRef.current += 1;

      if (result.auditEntry) {
        const entry = result.auditEntry;
        setState((previous) => ({
          ...previous,
          auditLogs: [entry, ...previous.auditLogs],
        }));
      }

      return { ok: true, data: result.data };
    },
    [activeAccount, syncedAttendanceRecords, syncedMembers]
  );

  const correctAttendanceRecord = useCallback(
    (
      input: CorrectAttendanceRecordInput
    ): RosterMutationOutcome<EnrichedAttendanceRecord> => {
      const viewer = resolveEffectiveCaptainViewer(activeAccount);
      if (!viewer || !activeAccount) {
        return { ok: false, error: "Yetkisiz işlem." };
      }

      const seq = mutationSeqRef.current;
      const result = correctAttendanceRecordInState({
        actor: viewer,
        actorName: activeAccount.fullName,
        roster: syncedMembers,
        attendanceRecords: state.attendanceRecords,
        input,
        nextSequence: seq,
      });

      if (!result.ok || !result.updatedRecord) {
        return { ok: false, error: result.error };
      }

      mutationSeqRef.current += 1;

      setState((previous) => {
        let nextAccounts = previous.accounts;
        if (result.notification) {
          const targetId = result.notification.memberId as DemoAccountId;
          const existingSlice = previous.accounts[targetId];
          if (existingSlice) {
            nextAccounts = {
              ...previous.accounts,
              [targetId]: {
                ...existingSlice,
                notifications: [
                  result.notification.item,
                  ...existingSlice.notifications,
                ],
              },
            };
          }
        }

        return {
          ...previous,
          accounts: nextAccounts,
          attendanceRecords: result.nextRecords,
          auditLogs: result.auditEntry
            ? [result.auditEntry, ...previous.auditLogs]
            : previous.auditLogs,
        };
      });

      return { ok: true, data: result.updatedRecord };
    },
    [activeAccount, state.attendanceRecords, syncedMembers]
  );

  const resolveCorrectionRequest = useCallback(
    (
      input: ResolveCorrectionRequestInput
    ): RosterMutationOutcome<AttendanceCorrectionRequest> => {
      const viewer = resolveEffectiveCaptainViewer(activeAccount);
      if (!viewer || !activeAccount) {
        return { ok: false, error: "Yetkisiz işlem." };
      }

      const seq = mutationSeqRef.current;
      const result = resolveAttendanceCorrectionRequestInState({
        actor: viewer,
        actorName: activeAccount.fullName,
        roster: syncedMembers,
        attendanceRecords: state.attendanceRecords,
        requests: state.correctionRequests,
        input,
        nextSequence: seq,
      });

      if (!result.ok || !result.resolvedRequest) {
        return { ok: false, error: result.error };
      }

      mutationSeqRef.current += 1;

      setState((previous) => {
        let nextAccounts = previous.accounts;
        if (result.notification) {
          const targetId = result.notification.memberId as DemoAccountId;
          const existingSlice = previous.accounts[targetId];
          if (existingSlice) {
            nextAccounts = {
              ...previous.accounts,
              [targetId]: {
                ...existingSlice,
                notifications: [
                  result.notification.item,
                  ...existingSlice.notifications,
                ],
              },
            };
          }
        }

        return {
          ...previous,
          accounts: nextAccounts,
          attendanceRecords: result.nextRecords,
          correctionRequests: result.nextRequests,
          auditLogs: result.auditEntry
            ? [result.auditEntry, ...previous.auditLogs]
            : previous.auditLogs,
        };
      });

      return { ok: true, data: result.resolvedRequest };
    },
    [
      activeAccount,
      state.attendanceRecords,
      state.correctionRequests,
      syncedMembers,
    ]
  );

  const scopedAuditLogs = useMemo<readonly AuditLogRecord[]>(() => {
    const viewer = resolveEffectiveCaptainViewer(activeAccount);
    if (!viewer || viewer.role !== "team_captain") {
      return [];
    }
    return state.auditLogs;
  }, [activeAccount, state.auditLogs]);

  const ownAttendanceRecords = useMemo<readonly EnrichedAttendanceRecord[]>(
    () => {
      if (!activeAccount) {
        return [];
      }
      return syncedAttendanceRecords.filter(
        (record) => record.memberId === activeAccount.id
      );
    },
    [activeAccount, syncedAttendanceRecords]
  );

  const ownCorrectionRequests = useMemo<readonly AttendanceCorrectionRequest[]>(
    () => {
      if (!activeAccount) {
        return [];
      }
      return state.correctionRequests.filter(
        (req) => req.memberId === activeAccount.id
      );
    },
    [activeAccount, state.correctionRequests]
  );

  const teamCorrectionRequests = useMemo<
    readonly AttendanceCorrectionRequest[]
  >(() => {
    const viewer = resolveEffectiveCaptainViewer(activeAccount);
    if (!viewer || viewer.role !== "team_captain") {
      return [];
    }
    return state.correctionRequests;
  }, [activeAccount, state.correctionRequests]);

  const visibleNotifications = useMemo<readonly DemoNotification[]>(() => {
    if (!activeAccount) {
      return [];
    }
    return activeAccountSlice.notifications.filter(
      (item) =>
        item.category === "attendance_updates" ||
        activeAccountSlice.notificationPreferences[item.category]
    );
  }, [
    activeAccount,
    activeAccountSlice.notificationPreferences,
    activeAccountSlice.notifications,
  ]);

  const unreadNotificationCount = useMemo(
    () => visibleNotifications.filter((item) => !item.read).length,
    [visibleNotifications]
  );

  const toggleNotificationPreference = useCallback(
    (id: NotificationPreferenceId) => {
      if (!IS_DEMO_MODE) {
        return;
      }
      setState((previous) => {
        const accountId = previous.activeAccountId;
        const account = previous.accounts[accountId];
        return {
          ...previous,
          accounts: {
            ...previous.accounts,
            [accountId]: {
              ...account,
              notificationPreferences: {
                ...account.notificationPreferences,
                [id]: !account.notificationPreferences[id],
              },
            },
          },
        };
      });
    },
    []
  );

  const markNotificationAsRead = useCallback((notificationId: string) => {
    if (!IS_DEMO_MODE) {
      return;
    }
    setState((previous) => {
      const accountId = previous.activeAccountId;
      const account = previous.accounts[accountId];
      return {
        ...previous,
        accounts: {
          ...previous.accounts,
          [accountId]: {
            ...account,
            notifications: account.notifications.map((item) =>
              item.id === notificationId ? { ...item, read: true } : item
            ),
          },
        },
      };
    });
  }, []);

  const markAllNotificationsAsRead = useCallback(() => {
    if (!IS_DEMO_MODE) {
      return;
    }
    setState((previous) => {
      const accountId = previous.activeAccountId;
      const account = previous.accounts[accountId];
      return {
        ...previous,
        accounts: {
          ...previous.accounts,
          [accountId]: {
            ...account,
            notifications: account.notifications.map((item) => ({
              ...item,
              read: true,
            })),
          },
        },
      };
    });
  }, []);

  const value = useMemo<MemberAvatarContextValue>(
    () => ({
      activeAccount,
      availableDemoAccounts,
      selectDemoAccount,
      savedAvatar: activeAccount
        ? activeAccountSlice.savedAvatar
        : DEFAULT_AVATAR_CONFIG,
      coinBalance: activeAccount ? activeAccountSlice.coinBalance : 0,
      ownedItemIds: activeAccount ? activeAccountSlice.ownedItemIds : [],
      saveAvatar,
      completeOnboardingAvatar,
      equipItem,
      purchaseItem,
      workshopVisibility,
      setOwnWorkshopVisibility,
      prepareDemoFirstLoginPreview,
      attendanceRecords: syncedAttendanceRecords,
      activeWorkshopMembers,
      isCurrentUserCheckedIn,
      currentActiveSession,
      personalAttendanceSummary,
      performDemoCheckIn,
      performDemoCheckOut,
      authorizedRoster,
      departmentManageableRoster,
      getCanonicalAssignment,
      addRosterMember,
      updateRosterMemberRole,
      updateRosterMemberUnits,
      updateRosterMemberStatus,
      auditLogs: scopedAuditLogs,
      inspectAttendanceDetails,
      correctAttendanceRecord,
      resolveCorrectionRequest,
      ownAttendanceRecords,
      ownCorrectionRequests,
      teamCorrectionRequests,
      notifications: visibleNotifications,
      unreadNotificationCount,
      notificationPreferences: activeAccount
        ? activeAccountSlice.notificationPreferences
        : INITIAL_NOTIFICATION_PREFERENCES,
      toggleNotificationPreference,
      markNotificationAsRead,
      markAllNotificationsAsRead,
    }),
    [
      activeAccount,
      activeAccountSlice.coinBalance,
      activeAccountSlice.notificationPreferences,
      activeAccountSlice.ownedItemIds,
      activeAccountSlice.savedAvatar,
      activeWorkshopMembers,
      addRosterMember,
      authorizedRoster,
      availableDemoAccounts,
      completeOnboardingAvatar,
      correctAttendanceRecord,
      currentActiveSession,
      departmentManageableRoster,
      equipItem,
      getCanonicalAssignment,
      inspectAttendanceDetails,
      isCurrentUserCheckedIn,
      markAllNotificationsAsRead,
      markNotificationAsRead,
      ownAttendanceRecords,
      ownCorrectionRequests,
      performDemoCheckIn,
      performDemoCheckOut,
      personalAttendanceSummary,
      prepareDemoFirstLoginPreview,
      purchaseItem,
      resolveCorrectionRequest,
      saveAvatar,
      scopedAuditLogs,
      selectDemoAccount,
      setOwnWorkshopVisibility,
      syncedAttendanceRecords,
      teamCorrectionRequests,
      toggleNotificationPreference,
      unreadNotificationCount,
      updateRosterMemberRole,
      updateRosterMemberStatus,
      updateRosterMemberUnits,
      visibleNotifications,
      workshopVisibility,
    ]
  );

  return (
    <MemberAvatarContext.Provider value={value}>
      {children}
    </MemberAvatarContext.Provider>
  );
}

const FAIL_CLOSED_FALLBACK: MemberAvatarContextValue = {
  activeAccount: null,
  availableDemoAccounts: [],
  selectDemoAccount: () => {},
  savedAvatar: DEFAULT_AVATAR_CONFIG,
  coinBalance: 0,
  ownedItemIds: [],
  saveAvatar: () => {},
  completeOnboardingAvatar: () => false,
  equipItem: () => false,
  purchaseItem: () => ({ ok: false, reason: "invalid_item" }),
  workshopVisibility: "unset",
  setOwnWorkshopVisibility: () => {},
  prepareDemoFirstLoginPreview: () => {},
  attendanceRecords: [],
  activeWorkshopMembers: [],
  isCurrentUserCheckedIn: false,
  currentActiveSession: null,
  personalAttendanceSummary: EMPTY_PERSONAL_SUMMARY,
  performDemoCheckIn: () => ({ ok: false, action: "check_in" }),
  performDemoCheckOut: () => ({ ok: false, action: "check_out" }),
  authorizedRoster: [],
  departmentManageableRoster: [],
  getCanonicalAssignment: getMemberAssignment,
  addRosterMember: () => ({ ok: false, error: "Yetkisiz işlem." }),
  updateRosterMemberRole: () => ({ ok: false, error: "Yetkisiz işlem." }),
  updateRosterMemberUnits: () => ({ ok: false, error: "Yetkisiz işlem." }),
  updateRosterMemberStatus: () => ({ ok: false, error: "Yetkisiz işlem." }),
  auditLogs: [],
  inspectAttendanceDetails: () => ({ ok: false, error: "Yetkisiz işlem." }),
  correctAttendanceRecord: () => ({ ok: false, error: "Yetkisiz işlem." }),
  resolveCorrectionRequest: () => ({ ok: false, error: "Yetkisiz işlem." }),
  ownAttendanceRecords: [],
  ownCorrectionRequests: [],
  teamCorrectionRequests: [],
  notifications: [],
  unreadNotificationCount: 0,
  notificationPreferences: INITIAL_NOTIFICATION_PREFERENCES,
  toggleNotificationPreference: () => {},
  markNotificationAsRead: () => {},
  markAllNotificationsAsRead: () => {},
};

/**
 * Returns the unified frontend prototype context.
 * Outside the provider, fails closed with null activeAccount, zero privileges,
 * and empty workshop/roster/audit datasets.
 */
export function useMemberAvatar(): MemberAvatarContextValue {
  const context = useContext(MemberAvatarContext);
  return context ?? FAIL_CLOSED_FALLBACK;
}
