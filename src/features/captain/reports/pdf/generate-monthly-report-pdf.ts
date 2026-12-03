import type { PDFFont, PDFPage } from "pdf-lib";
import type { ReportPdfDocumentData } from "@/src/features/captain/reports/types/report";
import { formatTotalDuration } from "@/src/features/captain/reports/utils/report-calculations";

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

// Column widths summing strictly to CONTENT_WIDTH (511.28 pt)
const COL_NAME_WIDTH = 221.28;
const COL_SESSIONS_WIDTH = 92;
const COL_DURATION_WIDTH = 104;
const COL_UNRESOLVED_WIDTH = 94;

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
 * Generates an A4 portrait Monthly Attendance Report PDF following Yoklama Design v1.0.
 *
 * Pure, framework-agnostic implementation accepting report data and raw Geist TTF font bytes,
 * allowing reuse in both browser preview and future server-side API routes / background jobs.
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

  // Full font embedding (subset: false) guarantees reliable ToUnicode CMap extraction
  // and crisp rendering for all Turkish glyphs (ğ, Ğ, ı, İ, ş, Ş, ö, Ö, ü, Ü, ç, Ç).
  const fonts: EmbeddedFonts = {
    regular: await pdfDoc.embedFont(fontBytes.regular, { subset: false }),
    semiBold: await pdfDoc.embedFont(fontBytes.semiBold, { subset: false }),
    bold: await pdfDoc.embedFont(fontBytes.bold, { subset: false }),
  };

  pdfDoc.setTitle(`${payload.title} — Yoklama (Demo)`);
  pdfDoc.setAuthor("Yoklama");
  pdfDoc.setSubject(
    `Aylık Atölye Katılım Raporu — ${payload.periodLabel} (${payload.periodStartLabel} – ${payload.periodEndLabel}) — Kaptanlara Özel — Gizli`
  );
  pdfDoc.setKeywords([
    "Yoklama",
    "Aylık Rapor",
    payload.periodLabel,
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
    const headerSize = 8;

    page.drawText("Üye Adı Soyadı", {
      x: MARGIN_X + 10,
      y: textY,
      size: headerSize,
      font: fonts.semiBold,
      color: COLORS.secondaryInk,
    });

    drawRightAlignedText(
      page,
      "Tamamlanan Oturum",
      MARGIN_X + COL_NAME_WIDTH + COL_SESSIONS_WIDTH - 8,
      textY,
      fonts.semiBold,
      headerSize,
      COLORS.secondaryInk
    );

    drawRightAlignedText(
      page,
      "Toplam Süre",
      MARGIN_X + COL_NAME_WIDTH + COL_SESSIONS_WIDTH + COL_DURATION_WIDTH - 8,
      textY,
      fonts.semiBold,
      headerSize,
      COLORS.secondaryInk
    );

    drawRightAlignedText(
      page,
      "İnceleme Bekleyen",
      MARGIN_X +
        COL_NAME_WIDTH +
        COL_SESSIONS_WIDTH +
        COL_DURATION_WIDTH +
        COL_UNRESOLVED_WIDTH -
        10,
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
      `  ·  Aylık Atölye Katılım Raporu — ${payload.periodLabel} (${payload.periodStartLabel} – ${payload.periodEndLabel})`,
      {
        x: MARGIN_X + wordmarkWidth,
        y: headerY + 1,
        size: 8.25,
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
      : "ÖRNEK / DEMO RAPOR — Sentetik verilerle oluşturulan geçici önizleme belgesi";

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

  // 2. Document Header (Left: YOKLAMA wordmark + report title; Right: metadata)
  const headerTopY = cursorY;

  currentPage.drawText("YOKLAMA", {
    x: MARGIN_X,
    y: headerTopY - 12,
    size: 20,
    font: fonts.bold,
    color: COLORS.ink,
  });

  currentPage.drawText("Aylık Atölye Katılım Raporu", {
    x: MARGIN_X,
    y: headerTopY - 30,
    size: 11.5,
    font: fonts.semiBold,
    color: COLORS.secondaryInk,
  });

  currentPage.drawText(
    `${payload.periodLabel} (${payload.periodStartLabel} – ${payload.periodEndLabel})`,
    {
      x: MARGIN_X,
      y: headerTopY - 45,
      size: 9.25,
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
    const lineY = headerTopY - 4 - index * 13.5;
    const valueFont = meta.accent ? fonts.bold : fonts.semiBold;
    const valueColor = meta.accent ? COLORS.primary : COLORS.ink;
    const valueWidth = valueFont.widthOfTextAtSize(meta.value, 8.25);

    currentPage.drawText(meta.value, {
      x: metaRightX - valueWidth,
      y: lineY,
      size: 8.25,
      font: valueFont,
      color: valueColor,
    });

    const labelText = `${meta.label} `;
    const labelWidth = fonts.regular.widthOfTextAtSize(labelText, 8.25);
    currentPage.drawText(labelText, {
      x: metaRightX - valueWidth - labelWidth,
      y: lineY,
      size: 8.25,
      font: fonts.regular,
      color: COLORS.mutedInk,
    });
  });

  const headerDividerY = headerTopY - 58;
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

  cursorY = headerDividerY - 16;

  // 3. Three Summary Cards
  const cardGap = 12;
  const cardWidth = (CONTENT_WIDTH - cardGap * 2) / 3;
  const cardHeight = 66;
  const cardBottomY = cursorY - cardHeight;

  const summaryCards = [
    {
      label: "TAMAMLANAN OTURUM",
      value: String(payload.totalCompletedSessions),
      subtext: "Geçerli giriş ve çıkış kayıtları",
      highlight: false,
    },
    {
      label: "KATILAN ÜYE",
      value: `${payload.participatingMemberCount} / ${payload.totalMembers}`,
      subtext: "En az 1 tamamlanan oturum",
      highlight: false,
    },
    {
      label: "TOPLAM KATILIM SÜRESİ",
      value: formatTotalDuration(payload.totalCompletedDurationMinutes),
      subtext: "Yalnızca tamamlanan oturumlar",
      highlight: true,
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
      y: cardBottomY + cardHeight - 17,
      size: 7.25,
      font: fonts.semiBold,
      color: COLORS.mutedInk,
    });

    currentPage.drawText(card.value, {
      x: cardX + 12,
      y: cardBottomY + 25,
      size: 18,
      font: fonts.bold,
      color: card.highlight ? COLORS.primary : COLORS.ink,
    });

    currentPage.drawText(card.subtext, {
      x: cardX + 12,
      y: cardBottomY + 10,
      size: 7.5,
      font: fonts.regular,
      color: COLORS.secondaryInk,
    });
  });

  cursorY = cardBottomY - 14;

  // 4. Unresolved / Active Session Exclusion Notice (when applicable)
  if (payload.activeSessionCount > 0 || payload.unresolvedSessionCount > 0) {
    const noticeParts: string[] = [];
    if (payload.activeSessionCount > 0) {
      noticeParts.push(
        `${payload.activeSessionCount} devam eden aktif oturum tamamlanan süre toplamlarına dahil edilmemiştir.`
      );
    }
    if (payload.unresolvedSessionCount > 0) {
      noticeParts.push(
        `Çıkış taraması eksik ${payload.unresolvedSessionCount} kayıt tamamlanan sürelere dahil edilmemiş ve tabloda ayrıca işaretlenmiştir.`
      );
    }

    const noticeText = `Katılım Hesaplama Notu: ${noticeParts.join(" ")}`;
    const wrappedNoticeLines = wrapTextToLines(
      noticeText,
      fonts.regular,
      8.25,
      CONTENT_WIDTH - 24
    );

    const lineHeight = 12;
    const noticeBoxHeight = Math.max(
      28,
      wrappedNoticeLines.length * lineHeight + 14
    );
    const noticeBottomY = cursorY - noticeBoxHeight;

    currentPage.drawRectangle({
      x: MARGIN_X,
      y: noticeBottomY,
      width: CONTENT_WIDTH,
      height: noticeBoxHeight,
      color: COLORS.accentFill,
      borderColor: COLORS.accentBorder,
      borderWidth: 0.75,
    });
    currentPage.drawRectangle({
      x: MARGIN_X,
      y: noticeBottomY,
      width: 3,
      height: noticeBoxHeight,
      color: COLORS.primary,
    });

    wrappedNoticeLines.forEach((line, idx) => {
      currentPage.drawText(line, {
        x: MARGIN_X + 12,
        y: cursorY - 15 - idx * lineHeight,
        size: 8.25,
        font: idx === 0 ? fonts.semiBold : fonts.regular,
        color: COLORS.primaryDark,
      });
    });

    cursorY = noticeBottomY - 16;
  } else {
    cursorY -= 4;
  }

  // 5. Member Attendance Table Section Header
  const sortedMemberRows = [...payload.memberRows].sort((a, b) =>
    a.fullName.localeCompare(b.fullName, "tr-TR")
  );

  currentPage.drawText("Üye Bazlı Katılım Özeti", {
    x: MARGIN_X,
    y: cursorY - 10,
    size: 11,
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

  // Draw initial table header on Page 1
  cursorY = drawTableHeader(currentPage, cursorY);

  // 6. Table Rows with Automatic Pagination & Repeated Headers
  const sessionsRightX = MARGIN_X + COL_NAME_WIDTH + COL_SESSIONS_WIDTH - 8;
  const durationRightX =
    MARGIN_X + COL_NAME_WIDTH + COL_SESSIONS_WIDTH + COL_DURATION_WIDTH - 8;
  const unresolvedRightX =
    MARGIN_X +
    COL_NAME_WIDTH +
    COL_SESSIONS_WIDTH +
    COL_DURATION_WIDTH +
    COL_UNRESOLVED_WIDTH -
    10;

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

      // Row horizontal hairline and side borders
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
        8.75,
        COL_NAME_WIDTH - 20
      );

      currentPage.drawText(safeName, {
        x: MARGIN_X + 10,
        y: textY,
        size: 8.75,
        font: fonts.semiBold,
        color: COLORS.ink,
      });

      drawRightAlignedText(
        currentPage,
        String(row.completedSessions),
        sessionsRightX,
        textY,
        fonts.regular,
        8.75,
        row.completedSessions > 0 ? COLORS.ink : COLORS.mutedInk
      );

      drawRightAlignedText(
        currentPage,
        row.completedDurationMinutes > 0
          ? formatTotalDuration(row.completedDurationMinutes)
          : "—",
        durationRightX,
        textY,
        fonts.regular,
        8.75,
        row.completedDurationMinutes > 0 ? COLORS.ink : COLORS.mutedInk
      );

      const unresolvedText =
        row.unresolvedSessions > 0
          ? `${row.unresolvedSessions} çıkış eksik`
          : "—";

      drawRightAlignedText(
        currentPage,
        unresolvedText,
        unresolvedRightX,
        textY,
        row.unresolvedSessions > 0 ? fonts.semiBold : fonts.regular,
        8.25,
        row.unresolvedSessions > 0 ? COLORS.primary : COLORS.mutedInk
      );

      cursorY = rowBottomY;
    });

    // 7. Table Total Row (starts a continuation page with header if it would collide with footer)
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
      `Genel Toplam (${payload.participatingMemberCount} katılan üye)`,
      {
        x: MARGIN_X + 10,
        y: totalTextY,
        size: 8.5,
        font: fonts.bold,
        color: COLORS.ink,
      }
    );

    drawRightAlignedText(
      currentPage,
      String(payload.totalCompletedSessions),
      sessionsRightX,
      totalTextY,
      fonts.bold,
      8.5,
      COLORS.ink
    );

    drawRightAlignedText(
      currentPage,
      formatTotalDuration(payload.totalCompletedDurationMinutes),
      durationRightX,
      totalTextY,
      fonts.bold,
      8.5,
      COLORS.primary
    );

    drawRightAlignedText(
      currentPage,
      payload.unresolvedSessionCount > 0
        ? `${payload.unresolvedSessionCount} çıkış eksik`
        : "—",
      unresolvedRightX,
      totalTextY,
      fonts.bold,
      8.25,
      payload.unresolvedSessionCount > 0 ? COLORS.primary : COLORS.mutedInk
    );

    cursorY = totalBottomY;
  }

  // 8. Closing Governance Footnote (only place on current page if comfortably above footer)
  const footnoteText =
    "Not: Bu belge yalnızca tamamlanmış atölye katılım özetlerini içerir. Sıralama, liderlik tablosu, XP, seviye veya üye coin bakiyesi yer almaz. Örnek/demo verilerle oluşturulmuştur.";
  const footnoteLines = wrapTextToLines(
    footnoteText,
    fonts.regular,
    7.5,
    CONTENT_WIDTH
  );
  const footnoteNeededHeight = footnoteLines.length * 10.5 + 14;

  if (cursorY - footnoteNeededHeight < FOOTER_RESERVE_Y) {
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    currentPage = page;
    cursorY = PAGE_HEIGHT - MARGIN_TOP - 10;
  }

  footnoteLines.forEach((line, index) => {
    currentPage.drawText(line, {
      x: MARGIN_X,
      y: cursorY - 16 - index * 10.5,
      size: 7.5,
      font: fonts.regular,
      color: COLORS.mutedInk,
    });
  });

  // 9. Second Pass: Draw Persistent Footer & Page Numbers on EVERY Page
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
