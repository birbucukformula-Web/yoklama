"use client";

import type { ReportPdfFontBytes } from "@/src/features/captain/reports/pdf/generate-monthly-report-pdf";
import type { ReportPdfDocumentData } from "@/src/features/captain/reports/types/report";

const GEIST_FONT_PATHS = {
  regular: "/fonts/geist/Geist-Regular.ttf",
  semiBold: "/fonts/geist/Geist-SemiBold.ttf",
  bold: "/fonts/geist/Geist-Bold.ttf",
} as const;

let cachedFontsPromise: Promise<ReportPdfFontBytes> | null = null;

async function fetchFontBytes(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Yazı tipi dosyası yüklenemedi (${url}: HTTP ${response.status}).`);
  }
  const buffer = await response.arrayBuffer();
  return new Uint8Array(buffer);
}

/**
 * Lazily fetches and caches official Geist TTF fonts only when a PDF action is triggered.
 */
function loadGeistFonts(): Promise<ReportPdfFontBytes> {
  if (!cachedFontsPromise) {
    cachedFontsPromise = Promise.all([
      fetchFontBytes(GEIST_FONT_PATHS.regular),
      fetchFontBytes(GEIST_FONT_PATHS.semiBold),
      fetchFontBytes(GEIST_FONT_PATHS.bold),
    ])
      .then(([regular, semiBold, bold]) => ({
        regular,
        semiBold,
        bold,
      }))
      .catch((error) => {
        cachedFontsPromise = null;
        throw error;
      });
  }

  return cachedFontsPromise;
}

/**
 * Builds clean, deterministic Turkish demo PDF filenames.
 */
export function buildReportPdfFilename(payload: ReportPdfDocumentData): string {
  const prefix =
    payload.documentOrigin === "archived_snapshot"
      ? "yoklama-arsiv"
      : "yoklama-rapor";
  const safePeriod = payload.periodKey.replace(/[^0-9a-zA-Z_-]/g, "");
  return `${prefix}-${safePeriod}-demo.pdf`;
}

/**
 * Generates an application/pdf Blob on demand, lazily importing the PDF generator
 * and its pdf-lib / fontkit dependencies.
 */
export async function createReportPdfBlob(
  payload: ReportPdfDocumentData
): Promise<{ blob: Blob; filename: string }> {
  const [fonts, { generateMonthlyReportPdfBytes }] = await Promise.all([
    loadGeistFonts(),
    import(
      "@/src/features/captain/reports/pdf/generate-monthly-report-pdf"
    ),
  ]);

  const pdfBytes = await generateMonthlyReportPdfBytes(payload, fonts);
  const pdfBuffer = pdfBytes.slice().buffer;
  const blob = new Blob([pdfBuffer], { type: "application/pdf" });
  const filename = buildReportPdfFilename(payload);

  return { blob, filename };
}

interface TrackedPreviewEntry {
  url: string;
  windowRef: Window | null;
}

const DOWNLOAD_REVOKE_DELAY_MS = 60_000;
const MAX_TRACKED_PREVIEW_URLS = 8;

/**
 * Tracks created Blob URLs and revokes them safely without interrupting
 * active browser PDF tabs or ongoing downloads.
 */
export class PdfBlobUrlRegistry {
  private readonly downloadTimers = new Map<string, number>();
  private readonly previewEntries: TrackedPreviewEntry[] = [];

  createDownloadUrl(blob: Blob): string {
    const url = URL.createObjectURL(blob);
    const timerId = window.setTimeout(() => {
      URL.revokeObjectURL(url);
      this.downloadTimers.delete(url);
    }, DOWNLOAD_REVOKE_DELAY_MS);
    this.downloadTimers.set(url, timerId);
    return url;
  }

  createPreviewUrl(blob: Blob, windowRef: Window | null): string {
    this.pruneClosedPreviews();

    const url = URL.createObjectURL(blob);
    this.previewEntries.push({ url, windowRef });

    while (this.previewEntries.length > MAX_TRACKED_PREVIEW_URLS) {
      const oldest = this.previewEntries.shift();
      if (oldest && (!oldest.windowRef || oldest.windowRef.closed)) {
        URL.revokeObjectURL(oldest.url);
      }
    }

    return url;
  }

  private pruneClosedPreviews(): void {
    for (let i = this.previewEntries.length - 1; i >= 0; i -= 1) {
      const entry = this.previewEntries[i];
      if (entry.windowRef && entry.windowRef.closed) {
        URL.revokeObjectURL(entry.url);
        this.previewEntries.splice(i, 1);
      }
    }
  }

  dispose(): void {
    for (const [url, timerId] of this.downloadTimers.entries()) {
      window.clearTimeout(timerId);
      URL.revokeObjectURL(url);
    }
    this.downloadTimers.clear();

    for (const entry of this.previewEntries) {
      if (!entry.windowRef || entry.windowRef.closed) {
        URL.revokeObjectURL(entry.url);
      }
    }
    this.previewEntries.length = 0;
  }
}

export interface OpenReportPdfResult {
  readonly openedInNewTab: boolean;
  readonly popupBlocked: boolean;
  readonly blobUrl: string;
  readonly filename: string;
}

/**
 * Generates a report PDF and opens it in a new browser tab.
 * Opens the tab synchronously before async generation to avoid browser popup blockers,
 * and falls back gracefully with a direct Blob URL if the browser still blocks popups.
 */
export async function openReportPdfInNewTab(
  payload: ReportPdfDocumentData,
  registry: PdfBlobUrlRegistry
): Promise<OpenReportPdfResult> {
  // Open synchronously within user click gesture to preserve popup allowance
  const previewWindow = window.open("", "_blank");

  if (previewWindow) {
    try {
      const doc = previewWindow.document;
      doc.title = `${payload.title} — PDF Hazırlanıyor`;
      doc.body.style.margin = "0";
      doc.body.style.padding = "32px";
      doc.body.style.fontFamily = "system-ui, -apple-system, sans-serif";
      doc.body.style.backgroundColor = "#F5F5F7";
      doc.body.style.color = "#18181B";

      const brand = doc.createElement("p");
      brand.textContent = "YOKLAMA";
      brand.style.fontSize = "14px";
      brand.style.fontWeight = "700";
      brand.style.margin = "0 0 6px 0";

      const status = doc.createElement("p");
      status.textContent = "Örnek / demo PDF raporu hazırlanıyor, lütfen bekleyin…";
      status.style.fontSize = "13px";
      status.style.color = "#52525B";
      status.style.margin = "0";

      doc.body.replaceChildren(brand, status);
      previewWindow.opener = null;
    } catch {
      // Ignore cross-context document write errors if restricted by browser
    }
  }

  try {
    const { blob, filename } = await createReportPdfBlob(payload);
    const blobUrl = registry.createPreviewUrl(blob, previewWindow);

    if (previewWindow && !previewWindow.closed) {
      previewWindow.location.replace(blobUrl);
      return {
        openedInNewTab: true,
        popupBlocked: false,
        blobUrl,
        filename,
      };
    }

    return {
      openedInNewTab: false,
      popupBlocked: true,
      blobUrl,
      filename,
    };
  } catch (error) {
    if (previewWindow && !previewWindow.closed) {
      previewWindow.close();
    }
    throw error;
  }
}

/**
 * Generates and downloads a report PDF directly via a temporary Blob anchor.
 */
export async function downloadReportPdf(
  payload: ReportPdfDocumentData,
  registry: PdfBlobUrlRegistry
): Promise<{ filename: string }> {
  const { blob, filename } = await createReportPdfBlob(payload);
  const blobUrl = registry.createDownloadUrl(blob);

  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = filename;
  link.rel = "noopener";
  link.style.display = "none";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return { filename };
}
