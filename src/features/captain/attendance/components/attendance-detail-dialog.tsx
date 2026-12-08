"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  FileEdit,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import { AttendanceStatusLabel } from "@/src/features/captain/attendance/components/attendance-status-label";
import {
  formatAttendanceDuration,
  formatIsoDateLabel,
} from "@/src/features/captain/attendance/data/mock-attendance-records";
import type { EnrichedAttendanceRecord } from "@/src/features/captain/attendance/types/attendance-record";
import type { AttendanceInspectionData } from "@/src/features/captain/attendance/utils/attendance-governance";
import type { CaptainMemberRecord } from "@/src/features/captain/members/types/member";
import type {
  CorrectAttendanceRecordInput,
  InspectAttendanceDetailsInput,
  RosterMutationOutcome,
} from "@/src/features/organization/types/shared-foundation";

interface AttendanceDetailDialogProps {
  open: boolean;
  initialMemberId: string;
  initialDateKey: string;
  selectableMembers: readonly CaptainMemberRecord[];
  selectableDates: readonly { dateKey: string; label: string }[];
  canonicalAttendanceRecords: readonly EnrichedAttendanceRecord[];
  activeAccountId: string | null;
  isAuthorizedTeamCaptain: boolean;
  onClose: () => void;
  onInspect: (
    input: InspectAttendanceDetailsInput
  ) => RosterMutationOutcome<AttendanceInspectionData>;
  onCorrectRecord: (
    input: CorrectAttendanceRecordInput
  ) => RosterMutationOutcome<EnrichedAttendanceRecord>;
}

/**
 * Compact targeted "Yoklama Detayları" dialog for active Team Captains (REV.05 amended).
 *
 * - Never reveals session timestamps or durations before `onInspect` succeeds.
 * - Optional note field ("Not (İsteğe bağlı)") — works with or without a note.
 * - Automatically clears inspection state whenever the dialog closes, the selected
 *   member or date changes, the active account changes, or authorization is lost.
 * - Provides inline reason-gated attendance correction for completed/needs_review
 *   sessions revealed in the current scoped inspection.
 */
export function AttendanceDetailDialog({
  open,
  initialMemberId,
  initialDateKey,
  selectableMembers,
  selectableDates,
  canonicalAttendanceRecords,
  activeAccountId,
  isAuthorizedTeamCaptain,
  onClose,
  onInspect,
  onCorrectRecord,
}: AttendanceDetailDialogProps) {
  const [selectedMemberId, setSelectedMemberId] = useState(initialMemberId);
  const [selectedDateKey, setSelectedDateKey] = useState(initialDateKey);
  const [note, setNote] = useState("");
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [inspection, setInspection] = useState<AttendanceInspectionData | null>(
    null
  );

  // Inline reason-gated correction state (strictly scoped to one revealed record)
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<"completed" | "needs_review">(
    "completed"
  );
  const [editCheckInTime, setEditCheckInTime] = useState("");
  const [editCheckOutTime, setEditCheckOutTime] = useState("");
  const [editCheckOutNextDay, setEditCheckOutNextDay] = useState(false);
  const [correctionReason, setCorrectionReason] = useState("");
  const [correctionError, setCorrectionError] = useState<string | null>(null);
  const [correctionFeedback, setCorrectionFeedback] = useState<string | null>(
    null
  );

  // Clear inspection state on Escape
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  // Defensive auto-clear whenever active account changes or authorization is lost
  useEffect(() => {
    if (!isAuthorizedTeamCaptain) {
      onClose();
    }
  }, [activeAccountId, isAuthorizedTeamCaptain, onClose]);

  if (!open || !isAuthorizedTeamCaptain) {
    return null;
  }

  const selectedMember = selectableMembers.find(
    (m) => m.id === selectedMemberId
  );

  const inspectionMatchesTarget =
    inspection !== null &&
    inspection.targetMemberId === selectedMemberId &&
    inspection.dateKey === selectedDateKey;

  // Keep revealed records in sync if a correction was just saved for the SAME inspected target
  const revealedRecords: readonly EnrichedAttendanceRecord[] =
    inspectionMatchesTarget && inspection
      ? inspection.records.map(
          (inspectedRec) =>
            canonicalAttendanceRecords.find((r) => r.id === inspectedRec.id) ??
            inspectedRec
        )
      : [];

  function clearInspectionState() {
    setInspection(null);
    setInspectError(null);
    setEditingRecordId(null);
    setCorrectionError(null);
    setCorrectionFeedback(null);
  }

  function handleMemberChange(nextMemberId: string) {
    setSelectedMemberId(nextMemberId);
    clearInspectionState();
  }

  function handleDateChange(nextDateKey: string) {
    setSelectedDateKey(nextDateKey);
    clearInspectionState();
  }

  function handleInspectSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInspectError(null);
    setCorrectionFeedback(null);

    const outcome = onInspect({
      targetMemberId: selectedMemberId,
      dateKey: selectedDateKey,
      note,
    });

    if (!outcome.ok || !outcome.data) {
      setInspection(null);
      setInspectError(outcome.error ?? "Yoklama detayları görüntülenemedi.");
      return;
    }

    setInspection(outcome.data);
    setEditingRecordId(null);
    setCorrectionError(null);
  }

  function handleStartEdit(record: EnrichedAttendanceRecord) {
    const crossesMidnight =
      record.checkOutAt !== null &&
      record.checkInAt.slice(0, 10) !== record.checkOutAt.slice(0, 10);

    setEditingRecordId(record.id);
    setEditStatus(
      record.status === "needs_review" ? "completed" : "completed"
    );
    setEditCheckInTime(record.checkInTime);
    setEditCheckOutTime(record.checkOutTime ?? "");
    setEditCheckOutNextDay(crossesMidnight);
    setCorrectionReason("");
    setCorrectionError(null);
    setCorrectionFeedback(null);
  }

  function handleSaveCorrection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingRecordId) return;
    setCorrectionError(null);
    setCorrectionFeedback(null);

    const outcome = onCorrectRecord({
      recordId: editingRecordId,
      checkInTime: editCheckInTime,
      checkOutTime: editStatus === "completed" ? editCheckOutTime : null,
      checkOutNextDay: editStatus === "completed" ? editCheckOutNextDay : false,
      nextStatus: editStatus,
      reason: correctionReason,
    });

    if (!outcome.ok || !outcome.data) {
      setCorrectionError(outcome.error ?? "Yoklama kaydı düzeltilemedi.");
      return;
    }

    const updated = outcome.data;
    setInspection((prev) =>
      prev
        ? {
            ...prev,
            records: prev.records.map((r) =>
              r.id === updated.id ? updated : r
            ),
          }
        : prev
    );
    setEditingRecordId(null);
    setCorrectionReason("");
    setCorrectionFeedback(
      "Yoklama kaydı düzeltildi, işlem loguna kaydedildi ve ilgili üyeye bildirim gönderildi."
    );
  }

  const selectedDateLabel =
    selectableDates.find((d) => d.dateKey === selectedDateKey)?.label ??
    (selectedDateKey
      ? formatIsoDateLabel(`${selectedDateKey}T12:00:00+03:00`)
      : "Tarih seçin");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="attendance-detail-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Pencereyi kapat"
        onClick={onClose}
        className="fixed inset-0 bg-foreground/45"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-card p-5 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="attendance-detail-dialog-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Yoklama Detayları
            </h2>
            <p className="text-xs text-muted-foreground">
              Yalnızca seçilen üye ve tarih için oturum ayrıntıları görüntülenir.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Kapat"
            className="size-8 shrink-0"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Target member & date selectors (changing either clears any revealed state) */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="inspect-target-member" className="text-xs">
              Üye
            </Label>
            <div className="relative">
              <select
                id="inspect-target-member"
                value={selectedMemberId}
                onChange={(event) => handleMemberChange(event.target.value)}
                className="h-9 w-full appearance-none rounded-lg border border-input bg-background pr-8 pl-3 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                {selectableMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.fullName}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="inspect-target-date" className="text-xs">
              Tarih
            </Label>
            <div className="relative">
              <select
                id="inspect-target-date"
                value={selectedDateKey}
                onChange={(event) => handleDateChange(event.target.value)}
                className="h-9 w-full appearance-none rounded-lg border border-input bg-background pr-8 pl-3 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                {selectableDates.map((date) => (
                  <option key={date.dateKey} value={date.dateKey}>
                    {date.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {!inspectionMatchesTarget ? (
          <form
            onSubmit={handleInspectSubmit}
            noValidate
            className="mt-4 space-y-4"
          >
            {selectedMember && (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-3">
                <div className="size-9 shrink-0">
                  <AvatarPreview config={selectedMember.avatar} frameless />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {selectedMember.fullName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Seçili tarih: {selectedDateLabel}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="inspect-optional-note">Not (İsteğe bağlı)</Label>
              <Input
                id="inspect-optional-note"
                type="text"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Eklemek istediğiniz bir not varsa..."
                className="h-9 bg-background"
              />
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs text-muted-foreground">
              <ShieldCheck
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>Bu inceleme denetim kayıtlarına eklenir.</span>
            </div>

            {inspectError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-accent px-3 py-2 text-xs text-destructive"
              >
                <AlertCircle
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{inspectError}</span>
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-9 w-full sm:w-auto"
              >
                İptal
              </Button>
              <Button type="submit" className="h-9 w-full gap-1.5 sm:w-auto">
                <Eye className="size-4" aria-hidden="true" />
                <span>Detayları Gör</span>
              </Button>
            </div>
          </form>
        ) : (
          <div
            data-inspection-revealed={`${inspection.targetMemberId}::${inspection.dateKey}`}
            className="mt-4 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background p-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="size-9 shrink-0">
                  <AvatarPreview
                    config={inspection.targetMemberAvatar}
                    frameless
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {inspection.targetMemberName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {inspection.departmentName} · {inspection.dateLabel}
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                Denetim kaydı oluşturuldu
              </span>
            </div>

            {correctionFeedback && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-emerald-600/25 bg-emerald-600/10 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300"
              >
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{correctionFeedback}</span>
              </div>
            )}

            {revealedRecords.length === 0 ? (
              <div className="rounded-lg border border-border bg-background p-4 text-center text-xs text-muted-foreground">
                Seçilen üye için {inspection.dateLabel} tarihinde kayıtlı oturum
                bulunamadı.
              </div>
            ) : (
              <div className="space-y-3">
                {revealedRecords.map((record) => {
                  const isEditingThis = editingRecordId === record.id;
                  const crossesMidnight =
                    record.checkOutAt !== null &&
                    record.checkInAt.slice(0, 10) !==
                      record.checkOutAt.slice(0, 10);

                  return (
                    <div
                      key={record.id}
                      data-inspected-record-id={record.id}
                      className="space-y-3 rounded-lg border border-border bg-background p-3.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground">
                            {record.sessionTitle}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Clock className="size-3" aria-hidden="true" />
                            <span>
                              {formatAttendanceDuration(
                                record.durationMinutes,
                                record.status
                              )}
                            </span>
                          </p>
                        </div>
                        <AttendanceStatusLabel status={record.status} />
                      </div>

                      <div className="grid grid-cols-2 gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs">
                        <div>
                          <span className="block text-[11px] text-muted-foreground">
                            Giriş
                          </span>
                          <span className="font-medium text-foreground tabular-nums">
                            {record.checkInTime}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11px] text-muted-foreground">
                            Çıkış
                          </span>
                          <span className="font-medium text-foreground tabular-nums">
                            {record.checkOutTime ?? "—"}
                            {crossesMidnight && " (+1 gün)"}
                          </span>
                        </div>
                      </div>

                      {record.status === "active" ? (
                        <p className="text-[11px] text-muted-foreground">
                          Devam eden aktif atölye oturumu doğrudan düzeltilemez;
                          önce çıkış işlemi tamamlanmalıdır.
                        </p>
                      ) : !isEditingThis ? (
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleStartEdit(record)}
                            className="h-8 gap-1.5 px-3 text-xs"
                          >
                            <FileEdit className="size-3.5" aria-hidden="true" />
                            <span>Kaydı Düzelt</span>
                          </Button>
                        </div>
                      ) : (
                        <form
                          onSubmit={handleSaveCorrection}
                          noValidate
                          className="space-y-3 border-t border-border pt-3"
                        >
                          <p className="text-xs font-semibold text-foreground">
                            Yoklama Kaydını Düzelt
                          </p>

                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            <div className="space-y-1">
                              <Label
                                htmlFor="correction-status-select"
                                className="text-[11px]"
                              >
                                Durum
                              </Label>
                              <select
                                id="correction-status-select"
                                value={editStatus}
                                onChange={(event) =>
                                  setEditStatus(
                                    event.target.value as
                                      | "completed"
                                      | "needs_review"
                                  )
                                }
                                className="h-8 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
                              >
                                <option value="completed">Tamamlandı</option>
                                <option value="needs_review">Çıkış Eksik</option>
                              </select>
                            </div>

                            <div className="space-y-1">
                              <Label
                                htmlFor="correction-checkin-time"
                                className="text-[11px]"
                              >
                                Giriş (SS:DD)
                              </Label>
                              <Input
                                id="correction-checkin-time"
                                type="text"
                                inputMode="numeric"
                                value={editCheckInTime}
                                onChange={(event) => {
                                  setEditCheckInTime(event.target.value);
                                  if (correctionError) setCorrectionError(null);
                                }}
                                placeholder="18:00"
                                className="h-8 bg-card text-xs tabular-nums"
                              />
                            </div>

                            <div className="space-y-1">
                              <Label
                                htmlFor="correction-checkout-time"
                                className="text-[11px]"
                              >
                                Çıkış (SS:DD)
                              </Label>
                              <Input
                                id="correction-checkout-time"
                                type="text"
                                inputMode="numeric"
                                disabled={editStatus !== "completed"}
                                value={
                                  editStatus === "completed"
                                    ? editCheckOutTime
                                    : ""
                                }
                                onChange={(event) => {
                                  setEditCheckOutTime(event.target.value);
                                  if (correctionError) setCorrectionError(null);
                                }}
                                placeholder={
                                  editStatus === "completed" ? "20:30" : "—"
                                }
                                className="h-8 bg-card text-xs tabular-nums"
                              />
                            </div>
                          </div>

                          {editStatus === "completed" && (
                            <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
                              <input
                                type="checkbox"
                                checked={editCheckOutNextDay}
                                onChange={(event) =>
                                  setEditCheckOutNextDay(event.target.checked)
                                }
                                className="size-3.5 rounded border-border accent-primary"
                              />
                              <span>
                                Gece yarısını aşan oturum (çıkış ertesi gün)
                              </span>
                            </label>
                          )}

                          <div className="space-y-1">
                            <Label
                              htmlFor="correction-mandatory-reason"
                              className="text-[11px]"
                            >
                              Düzeltme Gerekçesi (Zorunlu)
                            </Label>
                            <Input
                              id="correction-mandatory-reason"
                              type="text"
                              value={correctionReason}
                              onChange={(event) => {
                                setCorrectionReason(event.target.value);
                                if (correctionError) setCorrectionError(null);
                              }}
                              placeholder="Örn. Unutulan çıkış taraması doğrulandı"
                              className="h-8 bg-card text-xs"
                            />
                          </div>

                          {correctionError && (
                            <div
                              role="alert"
                              className="flex items-start gap-2 rounded-md border border-destructive/30 bg-accent px-2.5 py-2 text-xs text-destructive"
                            >
                              <AlertCircle
                                className="mt-0.5 size-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{correctionError}</span>
                            </div>
                          )}

                          <p className="text-[11px] text-muted-foreground">
                            Düzeltme yalnızca ilgili üyeye bildirilir; geçmiş
                            arşiv raporları değiştirilmez. Coin düzenleme
                            politikası Faz 09 aşamasında ele alınacaktır.
                          </p>

                          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingRecordId(null);
                                setCorrectionError(null);
                              }}
                              className="h-8 w-full text-xs sm:w-auto"
                            >
                              Vazgeç
                            </Button>
                            <Button
                              type="submit"
                              size="sm"
                              className="h-8 w-full text-xs sm:w-auto"
                            >
                              Düzeltmeyi Kaydet
                            </Button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex justify-end pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-9 w-full sm:w-auto"
              >
                Kapat
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
