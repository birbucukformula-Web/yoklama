import type {
  AttendanceResultContent,
  AttendanceResultState,
  AttendanceScannerViewState,
} from "@/src/features/attendance/types/attendance";

/**
 * UI-only presentation definitions for QR attendance result states.
 * Independent of future QR decoding, location verification, and backend APIs.
 */
export const MOCK_ATTENDANCE_RESULTS: Record<
  AttendanceResultState,
  AttendanceResultContent
> = {
  check_in_success: {
    state: "check_in_success",
    tone: "success",
    action: "check_in",
    title: "Giriş Başarılı!",
    description: "Atölyeye giriş kaydın alındı.",
    primaryActionLabel: "Tamam",
    primaryActionType: "done",
  },
  check_out_success: {
    state: "check_out_success",
    tone: "success",
    action: "check_out",
    title: "Çıkış Başarılı!",
    description: "Atölyeden çıkış kaydın alındı.",
    primaryActionLabel: "Tamam",
    primaryActionType: "done",
  },
  invalid_qr: {
    state: "invalid_qr",
    tone: "error",
    title: "Geçersiz QR!",
    description:
      "Bu QR kodu geçerli değil. Lütfen atölyedeki güncel yoklama kodunu tara.",
    primaryActionLabel: "Tekrar Dene",
    primaryActionType: "retry",
  },
  expired_qr: {
    state: "expired_qr",
    tone: "error",
    title: "QR Süresi Dolmuş!",
    description:
      "Bu QR kodunun süresi dolmuş. Lütfen atölyedeki güncel QR kodunu tara.",
    primaryActionLabel: "Tekrar Dene",
    primaryActionType: "retry",
  },
  location_failed: {
    state: "location_failed",
    tone: "error",
    title: "Konum Doğrulanamadı",
    description:
      "Atölye konum doğrulaması başarısız oldu. Atölye alanında olduğundan emin olup tekrar dene.",
    primaryActionLabel: "Tekrar Dene",
    primaryActionType: "retry",
  },
  camera_permission: {
    state: "camera_permission",
    tone: "error",
    title: "Kamera İzni Gerekli",
    description:
      "QR kodu taramak için tarayıcı kamera izni gerekiyor. İzin verdikten sonra tekrar dene.",
    primaryActionLabel: "Tekrar Dene",
    primaryActionType: "retry",
  },
  workshop_closed: {
    state: "workshop_closed",
    tone: "error",
    title: "Atölye Kapalı",
    description:
      "Şu anda aktif bir atölye oturumu bulunmuyor. Çalışma açıldığında yoklama alabilirsin.",
    primaryActionLabel: "Tamam",
    primaryActionType: "done",
    showSecondaryRetry: true,
  },
  network_error: {
    state: "network_error",
    tone: "error",
    title: "Bağlantı Hatası",
    description:
      "Yoklama işlemi sırasında beklenmeyen bir hata oluştu. Lütfen bağlantını kontrol edip tekrar dene.",
    primaryActionLabel: "Tekrar Dene",
    primaryActionType: "retry",
  },
};

export const ATTENDANCE_PREVIEW_STATES: {
  value: AttendanceScannerViewState;
  label: string;
}[] = [
  { value: "scanner", label: "Tarayıcı" },
  { value: "processing", label: "İşleniyor" },
  { value: "check_in_success", label: "Giriş Başarılı" },
  { value: "check_out_success", label: "Çıkış Başarılı" },
  { value: "invalid_qr", label: "Geçersiz QR" },
  { value: "expired_qr", label: "Süresi Dolmuş" },
  { value: "location_failed", label: "Konum Hatası" },
  { value: "camera_permission", label: "Kamera İzni" },
  { value: "workshop_closed", label: "Atölye Kapalı" },
  { value: "network_error", label: "Ağ Hatası" },
];
