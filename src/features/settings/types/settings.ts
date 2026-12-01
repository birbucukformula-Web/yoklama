export type NotificationPreferenceId =
  | "workshop_reminders"
  | "checkout_reminders"
  | "team_announcements";

export interface NotificationPreferenceItem {
  id: NotificationPreferenceId;
  title: string;
  description: string;
  defaultEnabled: boolean;
}

export type NotificationPreferencesState = Record<
  NotificationPreferenceId,
  boolean
>;

export interface MockMemberAccountInfo {
  fullName: string;
  email: string;
  roleLabel: string;
}
