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
import {
  INITIAL_OWNED_SHOP_ITEM_IDS,
  canEquipItem,
  getAvatarItemById,
} from "@/src/features/avatar/data/mock-ownership";
import { STARTER_ITEMS } from "@/src/features/avatar/data/starter-items";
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
import { MOCK_CAPTAIN_MEMBERS } from "@/src/features/captain/members/data/mock-members";
import {
  getReportingDateKey,
  qualifiesForProvisionalAttendanceDay,
} from "@/src/features/captain/reports/utils/report-calculations";
import { IS_DEMO_MODE } from "@/src/config/demo-mode";
import { createInitialDemoNotifications } from "@/src/features/notifications/data/mock-notifications";
import type { DemoNotification } from "@/src/features/notifications/types/notification";
import { INITIAL_NOTIFICATION_PREFERENCES } from "@/src/features/settings/data/mock-settings";
import type {
  NotificationPreferenceId,
  NotificationPreferencesState,
} from "@/src/features/settings/types/settings";
import {
  getDepartmentName,
  getMemberAssignment,
  getRoleLabel,
  getUnitName,
} from "@/src/features/organization/data/mock-organization";
import type {
  AccessViewer,
  MemberRole,
} from "@/src/features/organization/types/organization";
import { getShopItemById } from "@/src/features/shop/data/mock-shop-items";
import type { PurchaseOutcome } from "@/src/features/shop/types/shop";
import {
  MOCK_ACTIVE_WORKSHOP_MEMBERS,
  MOCK_CURRENT_MEMBER,
  MOCK_WORKSHOP_SESSIONS,
  getWorkshopMemberPosition,
} from "@/src/features/workshop/data/mock-workshop";
import type { ActiveWorkshopMember } from "@/src/features/workshop/types/workshop";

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

export interface DemoAccountState {
  readonly profile: DemoAccountProfile;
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
  readonly accounts: Record<DemoAccountId, DemoAccountState>;
  readonly attendanceRecords: readonly EnrichedAttendanceRecord[];
}

export interface MemberAvatarContextValue {
  // Active demo account identity, role & organizational scope
  activeAccount: DemoAccountProfile;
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

  // Shared live workshop & attendance session state
  attendanceRecords: readonly EnrichedAttendanceRecord[];
  activeWorkshopMembers: readonly ActiveWorkshopMember[];
  isCurrentUserCheckedIn: boolean;
  currentActiveSession: EnrichedAttendanceRecord | null;
  personalAttendanceSummary: PersonalAttendanceSummary;
  performDemoCheckIn: () => DemoAttendanceActionResult;
  performDemoCheckOut: () => DemoAttendanceActionResult;

  // Per-account synthetic demo notifications & preferences (isolated per account)
  notifications: readonly DemoNotification[];
  unreadNotificationCount: number;
  notificationPreferences: NotificationPreferencesState;
  toggleNotificationPreference: (id: NotificationPreferenceId) => void;
  markNotificationAsRead: (notificationId: string) => void;
  markAllNotificationsAsRead: () => void;
}

function cloneAvatar(config: AvatarConfiguration): AvatarConfiguration {
  return {
    baseId: config.baseId,
    items: { ...config.items },
    colors: { ...config.colors },
  };
}

function buildScopeSubtitle(memberId: string): string {
  const assignment = getMemberAssignment(memberId);
  const deptName = getDepartmentName(assignment.departmentId);

  if (assignment.role === "team_captain") {
    return "Tüm Takım";
  }
  if (assignment.role === "department_captain" && assignment.managedDepartmentId) {
    return `${getDepartmentName(assignment.managedDepartmentId)} Departmanı`;
  }
  if (assignment.role === "unit_captain" && assignment.managedUnitId) {
    return `${deptName} / ${getUnitName(assignment.managedUnitId)} Birimi`;
  }
  return deptName;
}

function buildDemoAccount(
  memberId: DemoAccountId,
  firstName: string,
  initials: string,
  ownedItemIds: readonly string[]
): DemoAccountState {
  const member = MOCK_CAPTAIN_MEMBERS.find((m) => m.id === memberId);
  const assignment = getMemberAssignment(memberId);
  const departmentName = getDepartmentName(assignment.departmentId);

  return {
    profile: {
      id: memberId,
      fullName: member?.fullName ?? firstName,
      firstName,
      initials,
      email: member?.email ?? `${memberId}@example.com`,
      role: assignment.role,
      roleLabel: getRoleLabel(assignment.role),
      departmentId: assignment.departmentId,
      departmentName,
      unitIds: assignment.unitIds,
      managedUnitId: assignment.managedUnitId,
      managedDepartmentId: assignment.managedDepartmentId,
      scopeSubtitle: buildScopeSubtitle(memberId),
    },
    savedAvatar: cloneAvatar(member?.avatar ?? MOCK_CURRENT_MEMBER.avatar),
    // Equal baseline demo coin balance across all roles (no captain coin privilege)
    coinBalance: MOCK_CURRENT_MEMBER.coinBalance,
    ownedItemIds: [...ownedItemIds],
    notifications: IS_DEMO_MODE ? createInitialDemoNotifications() : [],
    notificationPreferences: { ...INITIAL_NOTIFICATION_PREFERENCES },
  };
}

function buildInitialAccounts(): Record<DemoAccountId, DemoAccountState> {
  return {
    "member-lidya": buildDemoAccount(
      "member-lidya",
      "Lidya",
      "LS",
      INITIAL_OWNED_SHOP_ITEM_IDS
    ),
    "member-mert": buildDemoAccount("member-mert", "Mert", "MD", []),
    "member-zeynep": buildDemoAccount("member-zeynep", "Zeynep", "ZT", []),
    "member-ayse": buildDemoAccount("member-ayse", "Ayşe", "AM", []),
  };
}

const INITIAL_ACCOUNTS = buildInitialAccounts();

const INITIAL_UNIFIED_STATE: UnifiedDemoState = {
  activeAccountId: "member-lidya",
  accounts: INITIAL_ACCOUNTS,
  attendanceRecords: ENRICHED_MOCK_ATTENDANCE_RECORDS,
};

const WORKSHOP_SLOTS_BY_MEMBER_ID = new Map(
  MOCK_ACTIVE_WORKSHOP_MEMBERS.map((member) => [member.id, member.position])
);

const DEMO_TODAY_DATE = "2026-12-02";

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
 * Unified root-level in-memory demo state provider across auth, onboarding,
 * member, and management routes.
 *
 * - Supports all 4 organizational roles (member, unit_captain, department_captain, team_captain).
 * - Maintains strictly isolated per-account avatar, coin wallet, and inventory.
 * - Enforces single-session attendance per person (multi-unit memberships never duplicate sessions or coins).
 * - Uses React state only (no localStorage or backend persistence); resets on full browser reload.
 */
export function MemberAvatarProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UnifiedDemoState>(INITIAL_UNIFIED_STATE);
  const sessionSeqRef = useRef(1);

  const activeAccountState = state.accounts[state.activeAccountId];

  const availableDemoAccounts = useMemo<readonly DemoAccountProfile[]>(
    () => [
      state.accounts["member-lidya"].profile,
      state.accounts["member-mert"].profile,
      state.accounts["member-zeynep"].profile,
      state.accounts["member-ayse"].profile,
    ],
    [state.accounts]
  );

  const selectDemoAccount = useCallback((accountId: DemoAccountId) => {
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
      const item = getAvatarItemById(category, itemId);
      if (!item || !canEquipItem(item, activeAccountState.ownedItemIds)) {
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
    [activeAccountState.ownedItemIds]
  );

  const purchaseItem = useCallback(
    (itemId: string): PurchaseOutcome => {
      const item = getShopItemById(itemId);
      if (!item || !Number.isFinite(item.price) || item.price < 0) {
        return { ok: false, reason: "invalid_item" };
      }

      if (activeAccountState.ownedItemIds.includes(item.id)) {
        return { ok: false, reason: "already_owned" };
      }

      if (activeAccountState.coinBalance < item.price) {
        return { ok: false, reason: "insufficient_balance" };
      }

      const nextBalance = activeAccountState.coinBalance - item.price;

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
    [activeAccountState.coinBalance, activeAccountState.ownedItemIds]
  );

  /**
   * Attendance records enriched with live avatars for all 4 demo accounts.
   */
  const syncedAttendanceRecords = useMemo<readonly EnrichedAttendanceRecord[]>(
    () =>
      state.attendanceRecords.map((record) => {
        const demoSlice =
          state.accounts[record.memberId as DemoAccountId];
        if (demoSlice) {
          return {
            ...record,
            memberAvatar: demoSlice.savedAvatar,
          };
        }
        return record;
      }),
    [state.accounts, state.attendanceRecords]
  );

  const currentActiveSession = useMemo<EnrichedAttendanceRecord | null>(
    () =>
      syncedAttendanceRecords.find(
        (record) =>
          record.memberId === state.activeAccountId &&
          record.status === "active"
      ) ?? null,
    [state.activeAccountId, syncedAttendanceRecords]
  );

  const isCurrentUserCheckedIn = currentActiveSession !== null;

  const personalAttendanceSummary = useMemo<PersonalAttendanceSummary>(
    () => computePersonalSummary(state.activeAccountId, syncedAttendanceRecords),
    [state.activeAccountId, syncedAttendanceRecords]
  );

  /**
   * Public live workshop participants derived strictly from active sessions:
   * - Deduplicated by memberId (multi-unit members appear exactly once).
   * - Public fields ONLY: id, displayName, departmentName, role, avatar, position.
   * - Zero unit memberships, timestamps, coin balances, or seniority labels.
   */
  const activeWorkshopMembers = useMemo<readonly ActiveWorkshopMember[]>(() => {
    const seen = new Set<string>();
    const active: ActiveWorkshopMember[] = [];
    let dynamicSlotOffset = 0;

    for (const record of syncedAttendanceRecords) {
      if (record.status !== "active" || seen.has(record.memberId)) {
        continue;
      }
      seen.add(record.memberId);

      const assignment = getMemberAssignment(record.memberId);
      const presetPosition = WORKSHOP_SLOTS_BY_MEMBER_ID.get(record.memberId);
      const fallbackPosition =
        presetPosition ??
        getWorkshopMemberPosition(
          WORKSHOP_SLOTS_BY_MEMBER_ID.size + dynamicSlotOffset++
        );

      active.push({
        id: record.memberId,
        displayName: record.memberFullName,
        departmentName: getDepartmentName(assignment.departmentId),
        role: assignment.role,
        avatar: record.memberAvatar,
        position: fallbackPosition,
      });
    }

    return active;
  }, [syncedAttendanceRecords]);

  const performDemoCheckIn = useCallback((): DemoAttendanceActionResult => {
    const accountId = state.activeAccountId;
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
  }, [state.activeAccountId, state.attendanceRecords]);

  const performDemoCheckOut = useCallback((): DemoAttendanceActionResult => {
    const accountId = state.activeAccountId;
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
  }, [state.activeAccountId, state.attendanceRecords]);

  const visibleNotifications = useMemo<readonly DemoNotification[]>(
    () =>
      activeAccountState.notifications.filter(
        (item) => activeAccountState.notificationPreferences[item.category]
      ),
    [
      activeAccountState.notificationPreferences,
      activeAccountState.notifications,
    ]
  );

  const unreadNotificationCount = useMemo(
    () => visibleNotifications.filter((item) => !item.read).length,
    [visibleNotifications]
  );

  const toggleNotificationPreference = useCallback(
    (id: NotificationPreferenceId) => {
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
      activeAccount: activeAccountState.profile,
      availableDemoAccounts,
      selectDemoAccount,
      savedAvatar: activeAccountState.savedAvatar,
      coinBalance: activeAccountState.coinBalance,
      ownedItemIds: activeAccountState.ownedItemIds,
      saveAvatar,
      completeOnboardingAvatar,
      equipItem,
      purchaseItem,
      attendanceRecords: syncedAttendanceRecords,
      activeWorkshopMembers,
      isCurrentUserCheckedIn,
      currentActiveSession,
      personalAttendanceSummary,
      performDemoCheckIn,
      performDemoCheckOut,
      notifications: visibleNotifications,
      unreadNotificationCount,
      notificationPreferences: activeAccountState.notificationPreferences,
      toggleNotificationPreference,
      markNotificationAsRead,
      markAllNotificationsAsRead,
    }),
    [
      activeAccountState.coinBalance,
      activeAccountState.notificationPreferences,
      activeAccountState.ownedItemIds,
      activeAccountState.profile,
      activeAccountState.savedAvatar,
      activeWorkshopMembers,
      availableDemoAccounts,
      completeOnboardingAvatar,
      currentActiveSession,
      equipItem,
      isCurrentUserCheckedIn,
      markAllNotificationsAsRead,
      markNotificationAsRead,
      performDemoCheckIn,
      performDemoCheckOut,
      personalAttendanceSummary,
      purchaseItem,
      saveAvatar,
      selectDemoAccount,
      syncedAttendanceRecords,
      toggleNotificationPreference,
      unreadNotificationCount,
      visibleNotifications,
    ]
  );

  return (
    <MemberAvatarContext.Provider value={value}>
      {children}
    </MemberAvatarContext.Provider>
  );
}

export function useMemberAvatar(): MemberAvatarContextValue {
  const context = useContext(MemberAvatarContext);

  if (!context) {
    const fallbackAccount = INITIAL_ACCOUNTS["member-lidya"];
    const fallbackNotifications = fallbackAccount.notifications.filter(
      (item) => fallbackAccount.notificationPreferences[item.category]
    );
    return {
      activeAccount: fallbackAccount.profile,
      availableDemoAccounts: [
        INITIAL_ACCOUNTS["member-lidya"].profile,
        INITIAL_ACCOUNTS["member-mert"].profile,
        INITIAL_ACCOUNTS["member-zeynep"].profile,
        INITIAL_ACCOUNTS["member-ayse"].profile,
      ],
      selectDemoAccount: () => {},
      savedAvatar: fallbackAccount.savedAvatar,
      coinBalance: fallbackAccount.coinBalance,
      ownedItemIds: fallbackAccount.ownedItemIds,
      saveAvatar: () => {},
      completeOnboardingAvatar: () => false,
      equipItem: () => false,
      purchaseItem: () => ({ ok: false, reason: "invalid_item" }),
      attendanceRecords: ENRICHED_MOCK_ATTENDANCE_RECORDS,
      activeWorkshopMembers: MOCK_ACTIVE_WORKSHOP_MEMBERS,
      isCurrentUserCheckedIn: true,
      currentActiveSession: null,
      personalAttendanceSummary: computePersonalSummary(
        "member-lidya",
        ENRICHED_MOCK_ATTENDANCE_RECORDS
      ),
      performDemoCheckIn: () => ({ ok: false, action: "check_in" }),
      performDemoCheckOut: () => ({ ok: false, action: "check_out" }),
      notifications: fallbackNotifications,
      unreadNotificationCount: fallbackNotifications.filter((n) => !n.read)
        .length,
      notificationPreferences: fallbackAccount.notificationPreferences,
      toggleNotificationPreference: () => {},
      markNotificationAsRead: () => {},
      markAllNotificationsAsRead: () => {},
    };
  }

  return context;
}
