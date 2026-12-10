"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  X,
  XCircle,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import {
  formatIsoDateLabel,
  formatIsoTime,
} from "@/src/features/captain/attendance/data/mock-attendance-records";
import type { EnrichedAttendanceRecord } from "@/src/features/captain/attendance/types/attendance-record";
import type { CaptainMemberRecord } from "@/src/features/captain/members/types/member";
import type {
  AttendanceCorrectionRequest,
  ResolveCorrectionRequestInput,
  RosterMutationOutcome,
} from "@/src/features/organization/types/shared-foundation";

interface CorrectionRequestsPanelProps {
  requests: readonly AttendanceCorrectionRequest[];
  roster: readonly CaptainMemberRecord[];
  attendanceRecords: readonly EnrichedAttendanceRecord[];
  onResolve: (
    input: ResolveCorrectionRequestInput
  ) => RosterMutationOutcome<AttendanceCorrectionRequest>;
}

const REQUEST_STATUS_STYLES: Record<
  AttendanceCorrectionRequest["status"],
  { label: string; className: string }
> = {
  pending: {
    label: "İnceleme Bekliyor",
    className:
      "border-amber-600/25 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300",
  },
  approved: {
    label: "Onaylandı",
    className:
      "border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300",
  },
  rejected: {
    label: "Reddedildi",
    className:
      "border-border bg-muted text-muted-foreground",
  },
};

export function CorrectionRequestsPanel({
  requests,
  roster,
  attendanceRecords,
  onResolve,
}: CorrectionRequestsPanelProps) {
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const rosterById = new Map(roster.map((m) => [m.id, m]));
  const activeRequest =
    requests.find((r) => r.id === activeRequestId) ?? null;

  const sortedRequests = [...requests].sort((a, b) => {
    if (a.status === "pending" && b.status !== "pending") return -1;
    if (a.status !== "pending" && b.status === "pending") return 1;
    return b.createdAt.localeCompare(a.createdAt);
  });

  if (sortedRequests.length === 0) {
    return (
      <Card className="border border-border bg-card ring-0">
        <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ClipboardList className="size-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-foreground">
            Bekleyen veya sonuçlanan düzeltme talebi bulunmuyor.
          </p>
          <p className="max-w-md text-xs text-muted-foreground">
            Üyeler tarafından iletilen yoklama düzeltme talepleri burada Takım
            Kaptanı incelemesine sunulur.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-600/25 bg-emerald-600/10 px-4 py-3 text-xs text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>{feedback}</span>
        </div>
      )}

      <div className="space-y-3">
        {sortedRequests.map((req) => {
          const member = rosterById.get(req.memberId);
          const dateLabel = formatIsoDateLabel(`${req.dateKey}T12:00:00+03:00`);
          const statusStyle = REQUEST_STATUS_STYLES[req.status];

          return (
            <Card
              key={req.id}
              data-correction-request-id={req.id}
              className="border border-border bg-card ring-0"
            >
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {member && (
                      <div className="size-7 shrink-0">
                        <AvatarPreview config={member.avatar} frameless />
                      </div>
                    )}
                    <span className="text-sm font-semibold text-foreground">
                      {member?.fullName ?? req.memberId}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      · {dateLabel}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                        statusStyle.className
                      )}
                    >
                      {statusStyle.label}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-foreground">
                    {req.memberReason}
                  </p>

                  {req.resolutionReason && (
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        Karar gerekçesi:
                      </span>{" "}
                      {req.resolutionReason}
                    </p>
                  )}
                </div>

                {req.status === "pending" && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setFeedback(null);
                      setActiveRequestId(req.id);
                    }}
                    className="h-8 w-full shrink-0 text-xs sm:w-auto"
                  >
                    Talebi İncele
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {activeRequest && (
        <ResolveCorrectionRequestDialog
          key={activeRequest.id}
          request={activeRequest}
          member={rosterById.get(activeRequest.memberId)}
          linkedRecord={
            attendanceRecords.find(
              (r) => r.id === activeRequest.attendanceRecordId
            ) ?? null
          }
          onClose={() => setActiveRequestId(null)}
          onResolve={onResolve}
          onSuccess={(message) => {
            setFeedback(message);
            setActiveRequestId(null);
          }}
        />
      )}
    </div>
  );
}

interface ResolveCorrectionRequestDialogProps {
  request: AttendanceCorrectionRequest;
  member: CaptainMemberRecord | undefined;
  linkedRecord: EnrichedAttendanceRecord | null;
  onClose: () => void;
  onResolve: (
    input: ResolveCorrectionRequestInput
  ) => RosterMutationOutcome<AttendanceCorrectionRequest>;
  onSuccess: (message: string) => void;
}

function ResolveCorrectionRequestDialog({
  request,
  member,
  linkedRecord,
  onClose,
  onResolve,
  onSuccess,
}: ResolveCorrectionRequestDialogProps) {
  const [decision, setDecision] = useState<"approved" | "rejected">("approved");
  const [checkInTime, setCheckInTime] = useState(
    linkedRecord?.checkInTime ??
      (request.originalSnapshot
        ? formatIsoTime(request.originalSnapshot.checkInAt)
        : "18:00")
  );
  const [checkOutTime, setCheckOutTime] = useState(
    linkedRecord?.checkOutTime ??
      (request.originalSnapshot?.checkOutAt
        ? formatIsoTime(request.originalSnapshot.checkOutAt)
        : "")
  );
  const [checkOutNextDay, setCheckOutNextDay] = useState(false);
  const [resolutionReason, setResolutionReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const dateLabel = formatIsoDateLabel(`${request.dateKey}T12:00:00+03:00`);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const outcome = onResolve({
      requestId: request.id,
      decision,
      resolutionReason,
      correction:
        decision === "approved" && linkedRecord
          ? {
              recordId: linkedRecord.id,
              checkInTime,
              checkOutTime,
              checkOutNextDay,
              nextStatus: "completed",
            }
          : undefined,
    });

    if (!outcome.ok) {
      setError(outcome.error ?? "Talep sonuçlandırılamadı.");
      return;
    }

    onSuccess(
      decision === "approved"
        ? `${member?.fullName ?? request.memberId} (${dateLabel}) düzeltme talebi onaylandı, yoklama kaydı güncellendi ve üyeye tek bildirim gönderildi.`
        : `${member?.fullName ?? request.memberId} (${dateLabel}) düzeltme talebi reddedildi ve üyeye bildirim gönderildi.`
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resolve-correction-request-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Pencereyi kapat"
        onClick={onClose}
        className="fixed inset-0 bg-foreground/45"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-card p-5 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="resolve-correction-request-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Düzeltme Talebini Sonuçlandır
            </h2>
            <p className="text-xs text-muted-foreground">
              {member?.fullName ?? request.memberId} · {dateLabel}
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

        <div className="mt-4 space-y-2 rounded-lg border border-border bg-background p-3 text-xs">
          <p className="font-medium text-foreground">Üye Açıklaması</p>
          <p className="text-muted-foreground">{request.memberReason}</p>
          {linkedRecord && (
            <p className="pt-1 text-[11px] text-muted-foreground tabular-nums">
              Mevcut kayıt: {linkedRecord.checkInTime} –{" "}
              {linkedRecord.checkOutTime ?? "Çıkış eksik"}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={decision === "approved"}
              onClick={() => {
                setDecision("approved");
                setError(null);
              }}
              className={cn(
                "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors",
                decision === "approved"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              <span>Onayla</span>
            </button>

            <button
              type="button"
              aria-pressed={decision === "rejected"}
              onClick={() => {
                setDecision("rejected");
                setError(null);
              }}
              className={cn(
                "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors",
                decision === "rejected"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              <XCircle className="size-3.5" aria-hidden="true" />
              <span>Reddet</span>
            </button>
          </div>

          {decision === "approved" && (
            <div className="space-y-2.5 rounded-lg border border-border bg-background p-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <Label htmlFor="req-checkin-time" className="text-[11px]">
                    Giriş (SS:DD)
                  </Label>
                  <Input
                    id="req-checkin-time"
                    type="text"
                    inputMode="numeric"
                    value={checkInTime}
                    onChange={(event) => {
                      setCheckInTime(event.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="18:00"
                    className="h-8 bg-card text-xs tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="req-checkout-time" className="text-[11px]">
                    Çıkış (SS:DD)
                  </Label>
                  <Input
                    id="req-checkout-time"
                    type="text"
                    inputMode="numeric"
                    value={checkOutTime}
                    onChange={(event) => {
                      setCheckOutTime(event.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="20:30"
                    className="h-8 bg-card text-xs tabular-nums"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <input
                  type="checkbox"
                  checked={checkOutNextDay}
                  onChange={(event) =>
                    setCheckOutNextDay(event.target.checked)
                  }
                  className="size-3.5 rounded border-border accent-primary"
                />
                <span>Gece yarısını aşan oturum (çıkış ertesi gün)</span>
              </label>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="req-resolution-reason">
              Karar Gerekçesi (Zorunlu)
            </Label>
            <Input
              id="req-resolution-reason"
              type="text"
              value={resolutionReason}
              onChange={(event) => {
                setResolutionReason(event.target.value);
                if (error) setError(null);
              }}
              placeholder="Karar gerekçesini kısaca yazın..."
              className="h-9 bg-background"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-accent px-3 py-2 text-xs text-destructive"
            >
              <AlertCircle
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{error}</span>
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
            <Button type="submit" className="h-9 w-full sm:w-auto">
              {decision === "approved" ? "Talebi Onayla" : "Talebi Reddet"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
