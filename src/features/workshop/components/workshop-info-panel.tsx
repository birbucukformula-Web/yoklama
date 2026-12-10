"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Clock,
  EyeOff,
  LocateFixed,
  QrCode,
  Search,
  Shield,
  Users,
  X,
} from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import {
  MOCK_DEPARTMENTS,
  isCaptainRole,
} from "@/src/features/organization/data/mock-organization";
import { WorkshopStatusBadge } from "@/src/features/workshop/components/workshop-status";
import type {
  ActiveWorkshopMember,
  WorkshopSessionInfo,
} from "@/src/features/workshop/types/workshop";
import {
  filterVisibleWorkshopMembers,
  type FindSelfStatus,
} from "@/src/features/workshop/utils/workshop-visibility";

interface WorkshopInfoPanelProps {
  session: WorkshopSessionInfo;
  members: readonly ActiveWorkshopMember[];
  currentUserId?: string;
  findSelfStatus: FindSelfStatus;
  onLocateMyAvatar?: () => void;
  locateFeedback?: string | null;
}

export function WorkshopInfoPanel({
  session,
  members,
  currentUserId,
  findSelfStatus,
  onLocateMyAvatar,
  locateFeedback,
}: WorkshopInfoPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");

  // Defensively deduplicate active members by ID so multi-unit members never appear twice
  const uniqueActiveMembers = useMemo(() => {
    const seen = new Set<string>();
    const list: ActiveWorkshopMember[] = [];
    for (const member of members) {
      if (seen.has(member.id)) continue;
      seen.add(member.id);
      list.push(member);
    }
    return list;
  }, [members]);

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const hasFilters = normalizedQuery.length > 0 || departmentFilter !== "all";

  // Filter ONLY currently visible workshop participants (hidden/unset are never present)
  const filteredMembers = useMemo(
    () =>
      filterVisibleWorkshopMembers(uniqueActiveMembers, {
        searchQuery,
        departmentName: departmentFilter,
      }),
    [departmentFilter, searchQuery, uniqueActiveMembers]
  );

  function handleClearFilters() {
    setSearchQuery("");
    setDepartmentFilter("all");
  }

  return (
    <Card className="border border-border bg-card ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-foreground">
          Atölye Bilgisi
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <WorkshopStatusBadge status={session.status} />
            {session.timeRange && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Clock className="size-3.5" aria-hidden="true" />
                {session.timeRange}
              </span>
            )}
          </div>

          <p className="text-sm font-medium text-foreground">{session.title}</p>
          <p className="text-xs text-muted-foreground">{session.summary}</p>
        </div>

        {/* Visible participant count only — never reflects hidden/unset members */}
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2.5">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Users className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>Atölyede görünen üyeler</span>
          </span>
          <span
            data-workshop-visible-count={uniqueActiveMembers.length}
            className="shrink-0 text-xs font-bold text-foreground tabular-nums"
          >
            {uniqueActiveMembers.length} görünür üye
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <Link
            href="/attendance/scan"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-10 w-full gap-2 text-sm font-medium"
            )}
          >
            <QrCode className="size-4" aria-hidden="true" />
            <span>QR Kodu Tara</span>
          </Link>

          {findSelfStatus.canLocate && onLocateMyAvatar && (
            <Button
              type="button"
              variant="outline"
              onClick={onLocateMyAvatar}
              className="h-9 w-full gap-2 text-xs font-medium"
            >
              <LocateFixed className="size-3.5 text-primary" aria-hidden="true" />
              <span>Karakterimi Bul</span>
            </Button>
          )}

          {findSelfStatus.reason === "visibility_off" && (
            <div
              data-private-visibility-notice="true"
              className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs text-muted-foreground"
            >
              <span className="inline-flex items-center gap-1.5">
                <EyeOff className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Atölye görünürlüğün kapalı.</span>
              </span>
              <Link
                href="/settings"
                className="shrink-0 font-medium text-primary hover:underline"
              >
                Ayarlar
              </Link>
            </div>
          )}

          {locateFeedback && (
            <p
              role="status"
              aria-live="polite"
              className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-[11px] text-muted-foreground"
            >
              {locateFeedback}
            </p>
          )}
        </div>

        <Separator />

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-foreground">
              {hasFilters
                ? `Görünür Üyeler (${filteredMembers.length} / ${uniqueActiveMembers.length})`
                : `Görünür Üyeler (${uniqueActiveMembers.length})`}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-[11px] font-medium text-primary transition-opacity hover:opacity-80 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
              >
                Temizle
              </button>
            )}
          </div>

          {uniqueActiveMembers.length > 0 && (
            <div className="space-y-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Görünür üye ara..."
                  aria-label="Atölyede görünen üyelerde ara"
                  className="h-8 bg-background pr-7 pl-8 text-xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Aramayı temizle"
                    className="absolute top-1/2 right-1.5 inline-flex size-5 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="relative">
                <label htmlFor="workshop-dept-filter" className="sr-only">
                  Departmana göre filtrele
                </label>
                <select
                  id="workshop-dept-filter"
                  value={departmentFilter}
                  onChange={(event) => setDepartmentFilter(event.target.value)}
                  className="h-8 w-full appearance-none rounded-md border border-border bg-background pr-7 pl-2.5 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <option value="all">Tüm Departmanlar</option>
                  {MOCK_DEPARTMENTS.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
              </div>
            </div>
          )}

          {uniqueActiveMembers.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Şu anda atölyede görünen üye bulunmuyor.
            </p>
          ) : filteredMembers.length === 0 ? (
            <div className="space-y-2 rounded-lg border border-border bg-background px-3 py-4 text-center">
              <p className="text-xs text-muted-foreground">
                Aramanızla eşleşen görünür üye bulunamadı.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClearFilters}
                className="h-7 text-[11px]"
              >
                Aramayı Temizle
              </Button>
            </div>
          ) : (
            <ul className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {filteredMembers.map((member) => {
                const isCaptain = isCaptainRole(member.role);
                const isSelf =
                  Boolean(currentUserId) && member.id === currentUserId;

                return (
                  <li
                    key={member.id}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-lg border bg-background px-2.5 py-1.5",
                      isSelf ? "border-primary/45" : "border-border"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="size-7 shrink-0">
                        <AvatarPreview config={member.avatar} frameless />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-xs font-medium text-foreground">
                            {member.displayName}
                          </p>
                          {isSelf && (
                            <span className="shrink-0 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-semibold leading-none text-primary-foreground">
                              Sen
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[10px] text-muted-foreground">
                          {member.departmentName}
                        </p>
                      </div>
                    </div>

                    {isCaptain && (
                      <span
                        aria-label={`${member.displayName} — Kaptan`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/25 bg-accent px-2 py-0.5 text-[10px] font-medium text-primary"
                      >
                        <Shield className="size-2.5" aria-hidden="true" />
                        <span>Kaptan</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
