export type AttendanceAction = "check_in" | "check_out";

export type AttendanceResultState =
  | "check_in_success"
  | "check_out_success"
  | "invalid_qr"
  | "expired_qr"
  | "location_failed"
  | "camera_permission"
  | "workshop_closed"
  | "network_error";

export type AttendanceScannerViewState =
  | "scanner"
  | "processing"
  | AttendanceResultState;

export type AttendanceResultTone = "success" | "error";

export interface AttendanceResultContent {
  state: AttendanceResultState;
  tone: AttendanceResultTone;
  title: string;
  description: string;
  action?: AttendanceAction;
  primaryActionLabel: "Tamam" | "Tekrar Dene";
  primaryActionType: "done" | "retry";
  showSecondaryRetry?: boolean;
}
