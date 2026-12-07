import type { PDFFont, PDFPage } from "pdf-lib";
import type { ReportPdfDocumentData } from "@/src/features/captain/reports/types/report";
import {
  ATTENDANCE_NON_EVALUATIVE_NOTE,
  PROVISIONAL_DAY_CALCULATION_NOTE,
} from "@/src/features/organization/utils/access-scope";

export interface ReportPdfFontBytes {
  readonly regular: Uint8Array;
  readonly semiBold: Uint8Array;
  readonly bold: Uint8Array;
}

// A4 Portrait dimensions in PDF points (210mm x 297mm at 72 DPI)
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 42;
const MARGIN_TOP = 40;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2; // 511.28 pt
const FOOTER_RESERVE_Y = 70; // Minimum Y coordinate for body content above footer

const TABLE_HEADER_HEIGHT = 24;
const TABLE_ROW_HEIGHT = 21;
const TABLE_TOTAL_ROW_HEIGHT = 24;

interface EmbeddedFonts {
  regular: PDFFont;
  semiBold: PDFFont;
  bold: PDFFont;
}

function truncateTextToWidth(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string {
  if (font.widthOfTextAtSize(text, fontSize) <= maxWidth) {
    return text;
  }

  const ellipsis = "…";
  const ellipsisWidth = font.widthOfTextAtSize(ellipsis, fontSize);
  const available = Math.max(0, maxWidth - ellipsisWidth);

  let low = 0;
  let high = text.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const candidate = text.slice(0, mid);
    if (font.widthOfTextAtSize(candidate, fontSize) <= available) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }

  return `${text.slice(0, low).trimEnd()}${ellipsis}`;
}

function wrapTextToLines(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const word = words[i];
    const candidate = `${currentLine} ${word}`;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }

  lines.push(currentLine);
  return lines;
}

/**
 * Generates an A4 portrait Day-Based Monthly Attendance Report PDF following Yoklama Design v1.0.
 *
 * - Displays member name, attendance days per calendar week (supporting 4–6 weeks including
 *   partial weeks), total distinct attendance days, and neutral unresolved count.
 * - Never includes individual attendance durations, session counts, rankings, XP, levels,
 *   red absence indicators, or coin balances.
 * - Pure, framework-agnostic implementation accepting report data and raw Geist TTF font bytes.
 */
export async function generateMonthlyReportPdfBytes(
  payload: ReportPdfDocumentData,
  fontBytes: ReportPdfFontBytes
): Promise<Uint8Array> {
  const [{ PDFDocument, rgb }, fontkitModule] = await Promise.all([
    import("pdf-lib"),
    import("@pdf-lib/fontkit"),
  ]);

  const fontkit =
    "default" in fontkitModule ? fontkitModule.default : fontkitModule;

  // Yoklama Design v1.0 color palette (Light document theme)
  const COLORS = {
    primary: rgb(220 / 255, 38 / 255, 38 / 255), // #DC2626
    primaryDark: rgb(153 / 255, 27 / 255, 27 / 255), // #991B1B
    accentFill: rgb(252 / 255, 232 / 255, 232 / 255), // #FCE8E8
    accentBorder: rgb(245 / 255, 189 / 255, 189 / 255), // #F5BDBD
    ink: rgb(24 / 255, 24 / 255, 27 / 255), // #18181B
    secondaryInk: rgb(82 / 255, 82 / 255, 91 / 255), // #52525B
    mutedInk: rgb(113 / 255, 113 / 255, 122 / 255), // #71717A
    border: rgb(228 / 255, 228 / 255, 231 / 255), // #E4E4E7
    subtleSurface: rgb(245 / 255, 245 / 255, 247 / 255), // #F5F5F7
    zebraRow: rgb(250 / 255, 250 / 255, 251 / 255), // #FAFAFB
    white: rgb(1, 1, 1),
  };

  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  const fonts: EmbeddedFonts = {
    regular: await pdfDoc.embedFont(fontBytes.regular, { subset: false }),
    semiBold: await pdfDoc.embedFont(fontBytes.semiBold, { subset: false }),
    bold: await pdfDoc.embedFont(fontBytes.bold, { subset: false }),
  };

  const weekCount = Math.max(1, payload.calendarWeeks.length);
  const colWeekWidth = weekCount >= 6 ? 38 : weekCount === 5 ? 44 : 52;
  const colTotalWidth = 64;
  const colUnresolvedWidth = 62;
  const colNameWidth =
    CONTENT_WIDTH - weekCount * colWeekWidth - colTotalWidth - colUnresolvedWidth;

  pdfDoc.setTitle(`${payload.title} — Yoklama (Demo)`);
  pdfDoc.setAuthor("Yoklama");
  pdfDoc.setSubject(
    `Gün Bazlı Aylık Atölye Katılım Raporu — ${payload.periodLabel} (${payload.periodStartLabel} – ${payload.periodEndLabel}) — Kaptanlara Özel — Gizli`
  );
  pdfDoc.setKeywords([
    "Yoklama",
    "Gün Bazlı Rapor",
    payload.periodLabel,
    payload.timezoneLabel,
    "Kaptanlara Özel",
    "Demo",
  ]);
  pdfDoc.setCreator("Yoklama PDF Report Generator");
  pdfDoc.setProducer("pdf-lib");
  pdfDoc.setCreationDate(new Date());

  const drawRightAlignedText = (
    page: PDFPage,
    text: string,
    rightX: number,
    y: number,
    font: PDFFont,
    size: number,
    color: ReturnType<typeof rgb>
  ) => {
    const width = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: rightX - width,
      y,
      size,
      font,
      color,
    });
  };

  const drawCenteredText = (
    page: PDFPage,
    text: string,
    centerX: number,
    y: number,
    font: PDFFont,
    size: number,
    color: ReturnType<typeof rgb>
  ) => {
    const width = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: centerX - width / 2,
      y,
      size,
      font,
      color,
    });
  };

  const getWeekCenterX = (weekIndexZeroBased: number): number =>
    MARGIN_X +
    colNameWidth +
    weekIndexZeroBased * colWeekWidth +
    colWeekWidth / 2;

  const totalRightX =
    MARGIN_X + colNameWidth + weekCount * colWeekWidth + colTotalWidth - 8;
  const unresolvedRightX = MARGIN_X + CONTENT_WIDTH - 10;

  const drawTableHeader = (page: PDFPage, topY: number): number => {
    const rowBottomY = topY - TABLE_HEADER_HEIGHT;

    page.drawRectangle({
      x: MARGIN_X,
      y: rowBottomY,
      width: CONTENT_WIDTH,
      height: TABLE_HEADER_HEIGHT,
      color: COLORS.subtleSurface,
      borderColor: COLORS.border,
      borderWidth: 0.75,
    });

    const textY = rowBottomY + 8.5;
    const headerSize = 7.75;

    page.drawText("Üye Adı Soyadı", {
      x: MARGIN_X + 10,
      y: textY,
      size: headerSize,
      font: fonts.semiBold,
      color: COLORS.secondaryInk,
    });

    payload.calendarWeeks.forEach((week, idx) => {
      drawCenteredText(
        page,
        week.shortLabel,
        getWeekCenterX(idx),
        textY,
        fonts.semiBold,
        headerSize,
        COLORS.secondaryInk
      );
    });

    drawRightAlignedText(
      page,
      "Toplam Gün",
      totalRightX,
      textY,
      fonts.semiBold,
      headerSize,
      COLORS.secondaryInk
    );

    drawRightAlignedText(
      page,
      "İnceleme",
      unresolvedRightX,
      textY,
      fonts.semiBold,
      headerSize,
      COLORS.secondaryInk
    );

    return rowBottomY;
  };

  const startContinuationPage = (): { page: PDFPage; cursorY: number } => {
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    const headerY = PAGE_HEIGHT - MARGIN_TOP - 10;

    page.drawText("YOKLAMA", {
      x: MARGIN_X,
      y: headerY,
      size: 11,
      font: fonts.bold,
      color: COLORS.ink,
    });

    const wordmarkWidth = fonts.bold.widthOfTextAtSize("YOKLAMA", 11);
    page.drawText(
      `  ·  Gün Bazlı Aylık Katılım Raporu — ${payload.periodLabel} (${payload.periodStartLabel} – ${payload.periodEndLabel})`,
      {
        x: MARGIN_X + wordmarkWidth,
        y: headerY + 1,
        size: 8,
        font: fonts.regular,
        color: COLORS.secondaryInk,
      }
    );

    drawRightAlignedText(
      page,
      "Kaptanlara Özel — Gizli",
      MARGIN_X + CONTENT_WIDTH,
      headerY + 1,
      fonts.semiBold,
      8,
      COLORS.primary
    );

    const dividerY = headerY - 9;
    page.drawLine({
      start: { x: MARGIN_X, y: dividerY },
      end: { x: MARGIN_X + 68, y: dividerY },
      thickness: 1.5,
      color: COLORS.primary,
    });
    page.drawLine({
      start: { x: MARGIN_X + 68, y: dividerY },
      end: { x: MARGIN_X + CONTENT_WIDTH, y: dividerY },
      thickness: 0.75,
      color: COLORS.border,
    });

    const tableTopY = dividerY - 14;
    const afterHeaderY = drawTableHeader(page, tableTopY);
    return { page, cursorY: afterHeaderY };
  };

  // --- PAGE 1 ---
  let currentPage = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let cursorY = PAGE_HEIGHT - MARGIN_TOP;

  // 1. Top Demo & Confidentiality Banner
  const bannerHeight = 26;
  const bannerBottomY = cursorY - bannerHeight;
  currentPage.drawRectangle({
    x: MARGIN_X,
    y: bannerBottomY,
    width: CONTENT_WIDTH,
    height: bannerHeight,
    color: COLORS.accentFill,
    borderColor: COLORS.accentBorder,
    borderWidth: 0.75,
  });
  currentPage.drawRectangle({
    x: MARGIN_X,
    y: bannerBottomY,
    width: 3,
    height: bannerHeight,
    color: COLORS.primary,
  });

  const demoBannerText =
    payload.documentOrigin === "archived_snapshot"
      ? "ÖRNEK / DEMO ARŞİV RAPORU — Sabit geçmiş dönem anlık görüntüsü (geçici önizleme)"
      : "ÖRNEK / DEMO RAPOR — Sentetik verilerle oluşturulan geçici gün bazlı önizleme";

  currentPage.drawText(demoBannerText, {
    x: MARGIN_X + 10,
    y: bannerBottomY + 9.5,
    size: 7.75,
    font: fonts.semiBold,
    color: COLORS.primaryDark,
  });

  const confidentialBadgeText = "Kaptanlara Özel — Gizli";
  const badgeTextWidth = fonts.bold.widthOfTextAtSize(
    confidentialBadgeText,
    7.5
  );
  const badgeWidth = badgeTextWidth + 12;
  const badgeHeight = 16;
  const badgeX = MARGIN_X + CONTENT_WIDTH - badgeWidth - 6;
  const badgeY = bannerBottomY + (bannerHeight - badgeHeight) / 2;

  currentPage.drawRectangle({
    x: badgeX,
    y: badgeY,
    width: badgeWidth,
    height: badgeHeight,
    color: COLORS.white,
    borderColor: COLORS.primary,
    borderWidth: 0.75,
  });
  currentPage.drawText(confidentialBadgeText, {
    x: badgeX + 6,
    y: badgeY + 5,
    size: 7.5,
    font: fonts.bold,
    color: COLORS.primary,
  });

  cursorY = bannerBottomY - 22;

  // 2. Document Header
  const headerTopY = cursorY;

  currentPage.drawText("YOKLAMA", {
    x: MARGIN_X,
    y: headerTopY - 12,
    size: 20,
    font: fonts.bold,
    color: COLORS.ink,
  });

  currentPage.drawText("Gün Bazlı Aylık Atölye Katılım Raporu", {
    x: MARGIN_X,
    y: headerTopY - 30,
    size: 11.25,
    font: fonts.semiBold,
    color: COLORS.secondaryInk,
  });

  currentPage.drawText(
    `${payload.periodLabel} (${payload.periodStartLabel} – ${payload.periodEndLabel})${payload.scopeLabel ? ` · ${payload.scopeLabel}` : ""}`,
    {
      x: MARGIN_X,
      y: headerTopY - 45,
      size: 9,
      font: fonts.regular,
      color: COLORS.mutedInk,
    }
  );

  // Right-aligned metadata stack
  const metaRightX = MARGIN_X + CONTENT_WIDTH;
  const metaRows: Array<{
    label: string;
    value: string;
    accent?: boolean;
  }> = [
    {
      label: "Dönem:",
      value: `${payload.periodStartLabel} – ${payload.periodEndLabel}`,
    },
    {
      label: "Saat Dilimi:",
      value: payload.timezoneLabel,
    },
    {
      label: "Oluşturulma Tarihi:",
      value: payload.createdAtLabel,
    },
    {
      label: "Belge Kodu:",
      value: payload.documentId,
    },
    {
      label: "Gizlilik:",
      value: "Kaptanlara Özel — Gizli",
      accent: true,
    },
  ];

  metaRows.forEach((meta, index) => {
    const lineY = headerTopY - 2 - index * 12;
    const valueFont = meta.accent ? fonts.bold : fonts.semiBold;
    const valueColor = meta.accent ? COLORS.primary : COLORS.ink;
    const valueWidth = valueFont.widthOfTextAtSize(meta.value, 8);

    currentPage.drawText(meta.value, {
      x: metaRightX - valueWidth,
      y: lineY,
      size: 8,
      font: valueFont,
      color: valueColor,
    });

    const labelText = `${meta.label} `;
    const labelWidth = fonts.regular.widthOfTextAtSize(labelText, 8);
    currentPage.drawText(labelText, {
      x: metaRightX - valueWidth - labelWidth,
      y: lineY,
      size: 8,
      font: fonts.regular,
      color: COLORS.mutedInk,
    });
  });

  const headerDividerY = headerTopY - 62;
  currentPage.drawLine({
    start: { x: MARGIN_X, y: headerDividerY },
    end: { x: MARGIN_X + 86, y: headerDividerY },
    thickness: 2,
    color: COLORS.primary,
  });
  currentPage.drawLine({
    start: { x: MARGIN_X + 86, y: headerDividerY },
    end: { x: MARGIN_X + CONTENT_WIDTH, y: headerDividerY },
    thickness: 0.75,
    color: COLORS.border,
  });

  cursorY = headerDividerY - 14;

  // 3. Three Day-Based Summary Cards (no durations, no session counts)
  const cardGap = 12;
  const cardWidth = (CONTENT_WIDTH - cardGap * 2) / 3;
  const cardHeight = 64;
  const cardBottomY = cursorY - cardHeight;

  const summaryCards = [
    {
      label: "TOPLAM KATILIM GÜNÜ",
      value: `${payload.totalAttendanceDays} gün`,
      subtext: "Ayrık üye katılım günü toplamı",
      highlight: true,
    },
    {
      label: "KATILAN ÜYE",
      value: `${payload.participatingMemberCount} / ${payload.totalMembers}`,
      subtext: "En az 1 tamamlanan katılım günü",
      highlight: false,
    },
    {
      label: "AKTİF ATÖLYE GÜNÜ",
      value: `${payload.activeWorkshopDayCount} gün`,
      subtext: "Katılım kaydedilen takvim günü",
      highlight: false,
    },
  ];

  summaryCards.forEach((card, index) => {
    const cardX = MARGIN_X + index * (cardWidth + cardGap);

    currentPage.drawRectangle({
      x: cardX,
      y: cardBottomY,
      width: cardWidth,
      height: cardHeight,
      color: COLORS.subtleSurface,
      borderColor: COLORS.border,
      borderWidth: 0.75,
    });

    if (card.highlight) {
      currentPage.drawRectangle({
        x: cardX,
        y: cardBottomY + cardHeight - 2.5,
        width: cardWidth,
        height: 2.5,
        color: COLORS.primary,
      });
    }

    currentPage.drawText(card.label, {
      x: cardX + 12,
      y: cardBottomY + cardHeight - 16,
      size: 7.25,
      font: fonts.semiBold,
      color: COLORS.mutedInk,
    });

    currentPage.drawText(card.value, {
      x: cardX + 12,
      y: cardBottomY + 24,
      size: 17.5,
      font: fonts.bold,
      color: card.highlight ? COLORS.primary : COLORS.ink,
    });

    currentPage.drawText(card.subtext, {
      x: cardX + 12,
      y: cardBottomY + 9.5,
      size: 7.25,
      font: fonts.regular,
      color: COLORS.secondaryInk,
    });
  });

  cursorY = cardBottomY - 12;

  // 4. Neutral Unresolved / Active Notice (no red warning / no disciplinary framing)
  if (payload.activeSessionCount > 0 || payload.unresolvedSessionCount > 0) {
    const noticeParts: string[] = [];
    if (payload.activeSessionCount > 0) {
      noticeParts.push(
        `${payload.activeSessionCount} devam eden aktif oturum tamamlanan gün toplamlarına dahil edilmemiştir.`
      );
    }
    if (payload.unresolvedSessionCount > 0) {
      noticeParts.push(
        `Çıkış taraması eksik ${payload.unresolvedSessionCount} kayıt tamamlanan günlere dahil edilmemiş ve İnceleme sütununda ayrıca belirtilmiştir.`
      );
    }

    const noticeText = `Katılım Hesaplama Notu: ${noticeParts.join(" ")}`;
    const wrappedNoticeLines = wrapTextToLines(
      noticeText,
      fonts.regular,
      8,
      CONTENT_WIDTH - 24
    );

    const lineHeight = 11.5;
    const noticeBoxHeight = Math.max(
      26,
      wrappedNoticeLines.length * lineHeight + 12
    );
    const noticeBottomY = cursorY - noticeBoxHeight;

    currentPage.drawRectangle({
      x: MARGIN_X,
      y: noticeBottomY,
      width: CONTENT_WIDTH,
      height: noticeBoxHeight,
      color: COLORS.subtleSurface,
      borderColor: COLORS.border,
      borderWidth: 0.75,
    });
    currentPage.drawRectangle({
      x: MARGIN_X,
      y: noticeBottomY,
      width: 3,
      height: noticeBoxHeight,
      color: COLORS.secondaryInk,
    });

    wrappedNoticeLines.forEach((line, idx) => {
      currentPage.drawText(line, {
        x: MARGIN_X + 12,
        y: cursorY - 14 - idx * lineHeight,
        size: 8,
        font: idx === 0 ? fonts.semiBold : fonts.regular,
        color: COLORS.secondaryInk,
      });
    });

    cursorY = noticeBottomY - 12;
  }

  // 5. Calendar Weeks Legend Strip (clarifies partial & 4-6 calendar week boundaries)
  const weekLegendText = `Takvim Haftaları (${payload.calendarWeeks.length} hafta): ${payload.calendarWeeks
    .map(
      (week) =>
        `${week.shortLabel}: ${week.rangeLabel}${week.isPartial ? " (kısmi)" : ""}`
    )
    .join("  ·  ")}`;

  const legendLines = wrapTextToLines(
    weekLegendText,
    fonts.regular,
    7.5,
    CONTENT_WIDTH - 16
  );
  const legendHeight = legendLines.length * 10.5 + 10;
  const legendBottomY = cursorY - legendHeight;

  currentPage.drawRectangle({
    x: MARGIN_X,
    y: legendBottomY,
    width: CONTENT_WIDTH,
    height: legendHeight,
    color: COLORS.white,
    borderColor: COLORS.border,
    borderWidth: 0.6,
  });

  legendLines.forEach((line, idx) => {
    currentPage.drawText(line, {
      x: MARGIN_X + 8,
      y: cursorY - 11.5 - idx * 10.5,
      size: 7.5,
      font: idx === 0 ? fonts.semiBold : fonts.regular,
      color: COLORS.secondaryInk,
    });
  });

  cursorY = legendBottomY - 14;

  // 6. Member Attendance Table Section Header
  const sortedMemberRows = [...payload.memberRows].sort((a, b) =>
    a.fullName.localeCompare(b.fullName, "tr-TR")
  );

  currentPage.drawText("Üye Bazlı Haftalık & Aylık Katılım Günü Özeti", {
    x: MARGIN_X,
    y: cursorY - 10,
    size: 10.75,
    font: fonts.semiBold,
    color: COLORS.ink,
  });

  drawRightAlignedText(
    currentPage,
    `Alfabetik sıralama (A–Z) · ${sortedMemberRows.length} üye kaydı`,
    MARGIN_X + CONTENT_WIDTH,
    cursorY - 9,
    fonts.regular,
    8,
    COLORS.mutedInk
  );

  cursorY -= 18;

  // Initial table header on Page 1
  cursorY = drawTableHeader(currentPage, cursorY);

  // 7. Table Rows with Automatic Pagination & Repeated Headers
  if (sortedMemberRows.length === 0) {
    const emptyRowBottomY = cursorY - 34;
    currentPage.drawRectangle({
      x: MARGIN_X,
      y: emptyRowBottomY,
      width: CONTENT_WIDTH,
      height: 34,
      color: COLORS.white,
      borderColor: COLORS.border,
      borderWidth: 0.5,
    });
    currentPage.drawText(
      `${payload.periodLabel} dönemine ait tamamlanmış veya inceleme bekleyen üye kaydı bulunmamaktadır.`,
      {
        x: MARGIN_X + 10,
        y: emptyRowBottomY + 13,
        size: 8.5,
        font: fonts.regular,
        color: COLORS.mutedInk,
      }
    );
    cursorY = emptyRowBottomY;
  } else {
    sortedMemberRows.forEach((row, index) => {
      if (cursorY - TABLE_ROW_HEIGHT < FOOTER_RESERVE_Y) {
        const next = startContinuationPage();
        currentPage = next.page;
        cursorY = next.cursorY;
      }

      const rowBottomY = cursorY - TABLE_ROW_HEIGHT;
      const isZebra = index % 2 === 1;

      currentPage.drawRectangle({
        x: MARGIN_X,
        y: rowBottomY,
        width: CONTENT_WIDTH,
        height: TABLE_ROW_HEIGHT,
        color: isZebra ? COLORS.zebraRow : COLORS.white,
      });

      currentPage.drawLine({
        start: { x: MARGIN_X, y: rowBottomY },
        end: { x: MARGIN_X + CONTENT_WIDTH, y: rowBottomY },
        thickness: 0.5,
        color: COLORS.border,
      });
      currentPage.drawLine({
        start: { x: MARGIN_X, y: rowBottomY },
        end: { x: MARGIN_X, y: cursorY },
        thickness: 0.5,
        color: COLORS.border,
      });
      currentPage.drawLine({
        start: { x: MARGIN_X + CONTENT_WIDTH, y: rowBottomY },
        end: { x: MARGIN_X + CONTENT_WIDTH, y: cursorY },
        thickness: 0.5,
        color: COLORS.border,
      });

      const textY = rowBottomY + 7;
      const safeName = truncateTextToWidth(
        row.fullName,
        fonts.semiBold,
        8.5,
        colNameWidth - 16
      );

      currentPage.drawText(safeName, {
        x: MARGIN_X + 10,
        y: textY,
        size: 8.5,
        font: fonts.semiBold,
        color: COLORS.ink,
      });

      payload.calendarWeeks.forEach((_week, weekIdx) => {
        const dayCount = row.weeklyAttendanceDays[weekIdx] ?? 0;
        drawCenteredText(
          currentPage,
          dayCount > 0 ? String(dayCount) : "—",
          getWeekCenterX(weekIdx),
          textY,
          dayCount > 0 ? fonts.semiBold : fonts.regular,
          8.5,
          dayCount > 0 ? COLORS.ink : COLORS.mutedInk
        );
      });

      drawRightAlignedText(
        currentPage,
        `${row.totalAttendanceDays} gün`,
        totalRightX,
        textY,
        row.totalAttendanceDays > 0 ? fonts.semiBold : fonts.regular,
        8.5,
        row.totalAttendanceDays > 0 ? COLORS.ink : COLORS.mutedInk
      );

      const unresolvedText =
        row.unresolvedSessions > 0 ? `${row.unresolvedSessions} eksik` : "—";

      drawRightAlignedText(
        currentPage,
        unresolvedText,
        unresolvedRightX,
        textY,
        row.unresolvedSessions > 0 ? fonts.semiBold : fonts.regular,
        8,
        row.unresolvedSessions > 0 ? COLORS.secondaryInk : COLORS.mutedInk
      );

      cursorY = rowBottomY;
    });

    // 8. Table Total Row
    if (cursorY - TABLE_TOTAL_ROW_HEIGHT < FOOTER_RESERVE_Y) {
      const next = startContinuationPage();
      currentPage = next.page;
      cursorY = next.cursorY;
    }

    const totalBottomY = cursorY - TABLE_TOTAL_ROW_HEIGHT;
    currentPage.drawRectangle({
      x: MARGIN_X,
      y: totalBottomY,
      width: CONTENT_WIDTH,
      height: TABLE_TOTAL_ROW_HEIGHT,
      color: COLORS.subtleSurface,
      borderColor: COLORS.border,
      borderWidth: 0.75,
    });
    currentPage.drawLine({
      start: { x: MARGIN_X, y: cursorY },
      end: { x: MARGIN_X + CONTENT_WIDTH, y: cursorY },
      thickness: 1,
      color: COLORS.ink,
    });

    const totalTextY = totalBottomY + 8.5;
    currentPage.drawText(
      truncateTextToWidth(
        `Toplam (${payload.participatingMemberCount} üye)`,
        fonts.bold,
        8.25,
        colNameWidth - 14
      ),
      {
        x: MARGIN_X + 10,
        y: totalTextY,
        size: 8.25,
        font: fonts.bold,
        color: COLORS.ink,
      }
    );

    payload.calendarWeeks.forEach((_week, weekIdx) => {
      const weekSum = sortedMemberRows.reduce(
        (sum, row) => sum + (row.weeklyAttendanceDays[weekIdx] ?? 0),
        0
      );
      drawCenteredText(
        currentPage,
        weekSum > 0 ? String(weekSum) : "—",
        getWeekCenterX(weekIdx),
        totalTextY,
        fonts.bold,
        8.25,
        weekSum > 0 ? COLORS.ink : COLORS.mutedInk
      );
    });

    drawRightAlignedText(
      currentPage,
      `${payload.totalAttendanceDays} gün`,
      totalRightX,
      totalTextY,
      fonts.bold,
      8.25,
      COLORS.primary
    );

    drawRightAlignedText(
      currentPage,
      payload.unresolvedSessionCount > 0
        ? `${payload.unresolvedSessionCount} eksik`
        : "—",
      unresolvedRightX,
      totalTextY,
      fonts.bold,
      8,
      payload.unresolvedSessionCount > 0 ? COLORS.secondaryInk : COLORS.mutedInk
    );

    cursorY = totalBottomY;
  }

  // 9. Closing Governance & Provisional Rule Footnote
  const footnoteText = `Not: ${ATTENDANCE_NON_EVALUATIVE_NOTE} ${PROVISIONAL_DAY_CALCULATION_NOTE} Bu belgede bireysel süreler, sıralamalar, liderlik tablosu, XP, seviye veya coin bakiyesi yer almaz. Örnek/demo verilerle oluşturulmuştur.`;
  const footnoteLines = wrapTextToLines(
    footnoteText,
    fonts.regular,
    7.35,
    CONTENT_WIDTH
  );
  const footnoteNeededHeight = footnoteLines.length * 10 + 16;

  if (cursorY - footnoteNeededHeight < FOOTER_RESERVE_Y) {
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    currentPage = page;
    cursorY = PAGE_HEIGHT - MARGIN_TOP - 10;
  }

  footnoteLines.forEach((line, index) => {
    currentPage.drawText(line, {
      x: MARGIN_X,
      y: cursorY - 15 - index * 10,
      size: 7.35,
      font: fonts.regular,
      color: COLORS.mutedInk,
    });
  });

  // 10. Second Pass: Persistent Footer & Page Numbers on EVERY Page
  const allPages = pdfDoc.getPages();
  const totalPages = allPages.length;

  allPages.forEach((page, pageIndex) => {
    const footerLineY = 52;
    const footerTextY = 38;

    page.drawLine({
      start: { x: MARGIN_X, y: footerLineY },
      end: { x: MARGIN_X + CONTENT_WIDTH, y: footerLineY },
      thickness: 0.6,
      color: COLORS.border,
    });

    page.drawText(
      `YOKLAMA  ·  ÖRNEK / DEMO RAPOR  ·  Kaptanlara Özel — Gizli  ·  ${payload.documentId}`,
      {
        x: MARGIN_X,
        y: footerTextY,
        size: 7.5,
        font: fonts.regular,
        color: COLORS.mutedInk,
      }
    );

    drawRightAlignedText(
      page,
      `Sayfa ${pageIndex + 1} / ${totalPages}`,
      MARGIN_X + CONTENT_WIDTH,
      footerTextY,
      fonts.semiBold,
      8,
      COLORS.secondaryInk
    );
  });

  return pdfDoc.save();
}
