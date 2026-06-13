/**
 * PDF export for DreamTale AI stories.
 * Uses jsPDF (client-side, no paid API) to generate a beautifully formatted story book PDF.
 */
import jsPDF from "jspdf";

const LANG_NAMES: Record<string, string> = {
  en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil",
  kn: "Kannada", ml: "Malayalam", es: "Spanish", fr: "French",
  de: "German", ja: "Japanese", zh: "Chinese", ar: "Arabic",
};

const UNIVERSE_LABELS: Record<string, string> = {
  adventure: "Adventure", princess: "Princess & Fairy Tales",
  disney: "Disney Magic", animals: "Animal Kingdom",
  fantasy: "Fantasy", "space-science": "Space & Science",
  "hindu-mythology": "Hindu Mythology", bible: "Bible Stories",
  "moral-educational": "Educational",
};

export interface PDFStoryData {
  id: number;
  title: string;
  content: string;
  universe: string;
  language?: string | null;
  characterName?: string | null;
  moralLesson?: string | null;
  createdAt: string;
}

const PRIMARY = [108, 40, 217] as [number, number, number]; // purple
const ACCENT  = [251, 191, 36] as [number, number, number];  // amber
const DARK    = [15, 10, 30] as [number, number, number];
const SOFT    = [243, 237, 255] as [number, number, number];

/** Wrap text into lines that fit within maxWidth */
function wrapText(pdf: jsPDF, text: string, maxWidth: number): string[] {
  return pdf.splitTextToSize(text, maxWidth);
}

/** Draw a rounded rect (jsPDF doesn't have rounded rects natively pre-v2.5) */
function roundedRect(pdf: jsPDF, x: number, y: number, w: number, h: number, r: number, fill = true) {
  pdf.roundedRect(x, y, w, h, r, r, fill ? "F" : "S");
}

export async function downloadStoryPDF(story: PDFStoryData): Promise<void> {
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const W = pdf.internal.pageSize.getWidth();   // 210
  const H = pdf.internal.pageSize.getHeight();  // 297
  const margin = 20;
  const contentWidth = W - margin * 2;

  // ── PAGE 1: Cover ──────────────────────────────────────────────────────────
  // Background gradient simulation via filled rects
  pdf.setFillColor(...DARK);
  pdf.rect(0, 0, W, H, "F");

  // Star dots (decorative)
  pdf.setFillColor(255, 255, 255);
  const starPositions = [
    [30, 20], [80, 15], [150, 35], [190, 12], [20, 80],
    [170, 90], [50, 120], [190, 150], [30, 200], [160, 220],
  ];
  starPositions.forEach(([sx, sy]) => {
    pdf.circle(sx, sy, 0.5, "F");
    pdf.circle(sx + 5, sy + 8, 0.3, "F");
  });

  // Top glowing orb
  pdf.setFillColor(108, 40, 217, 0.3 as any);
  pdf.circle(W / 2, 80, 45, "F");
  pdf.setFillColor(...PRIMARY);
  pdf.circle(W / 2, 80, 28, "F");
  pdf.setFillColor(168, 85, 247);
  pdf.circle(W / 2, 80, 16, "F");
  pdf.setFillColor(255, 255, 255);
  pdf.circle(W / 2, 80, 6, "F");

  // Brand name
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.setTextColor(168, 85, 247);
  pdf.text("✦ DREAMTALE AI", W / 2, 135, { align: "center" });

  // Title
  const titleLines = wrapText(pdf, story.title, contentWidth - 10);
  pdf.setFontSize(titleLines.length > 1 ? 22 : 26);
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  let titleY = 150;
  titleLines.forEach((line) => {
    pdf.text(line, W / 2, titleY, { align: "center" });
    titleY += 10;
  });

  // Decorative divider
  pdf.setDrawColor(...ACCENT);
  pdf.setLineWidth(0.5);
  pdf.line(margin + 30, titleY + 4, W - margin - 30, titleY + 4);

  // Meta info box
  const boxY = titleY + 12;
  pdf.setFillColor(255, 255, 255, 0.06 as any);
  roundedRect(pdf, margin + 15, boxY, contentWidth - 30, 40, 4);

  pdf.setFontSize(9);
  pdf.setTextColor(200, 180, 255);
  pdf.setFont("helvetica", "normal");
  const universe = UNIVERSE_LABELS[story.universe] ?? story.universe;
  const lang = LANG_NAMES[story.language ?? "en"] ?? "English";
  const dateStr = new Date(story.createdAt).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  pdf.text(`📚 ${universe}`, W / 2, boxY + 10, { align: "center" });
  pdf.text(`🌍 ${lang}`, W / 2, boxY + 19, { align: "center" });
  pdf.text(`📅 ${dateStr}`, W / 2, boxY + 28, { align: "center" });
  if (story.characterName) {
    pdf.text(`🌟 Hero: ${story.characterName}`, W / 2, boxY + 37, { align: "center" });
  }

  // Footer on cover
  pdf.setFontSize(8);
  pdf.setTextColor(100, 80, 140);
  pdf.text("Crafted with love by DreamTale AI — dreamtale.app", W / 2, H - 12, { align: "center" });

  // ── PAGE 2+: Story content ─────────────────────────────────────────────────
  pdf.addPage();

  const addStoryPage = () => {
    // Light background
    pdf.setFillColor(...SOFT);
    pdf.rect(0, 0, W, H, "F");
    // Left purple bar
    pdf.setFillColor(...PRIMARY);
    pdf.rect(0, 0, 5, H, "F");
    // Header strip
    pdf.setFillColor(232, 220, 255);
    pdf.rect(5, 0, W - 5, 14, "F");
    // Story title in header
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.setTextColor(...PRIMARY);
    const shortTitle = story.title.length > 60 ? story.title.slice(0, 57) + "..." : story.title;
    pdf.text(`✦ ${shortTitle}`, 14, 9);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(120, 100, 160);
    pdf.text("DreamTale AI", W - margin, 9, { align: "right" });
  };

  addStoryPage();

  let curY = 24;

  // "Once upon a time..." header
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(18);
  pdf.setTextColor(...PRIMARY);
  pdf.text(story.title, margin, curY + 6);
  curY += 16;

  pdf.setDrawColor(...ACCENT);
  pdf.setLineWidth(0.8);
  pdf.line(margin, curY, W - margin, curY);
  curY += 8;

  // Story paragraphs
  const paragraphs = story.content.split("\n\n").filter((p) => p.trim().length > 0);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);
  pdf.setTextColor(40, 20, 60);

  const lineHeight = 6;
  const pageBottomY = H - 20;

  for (let pi = 0; pi < paragraphs.length; pi++) {
    const para = paragraphs[pi].replace(/\*\*/g, "").trim();
    // Skip divider lines
    if (para === "---") { curY += 4; continue; }

    const lines = wrapText(pdf, para, contentWidth);

    // Check if we need a new page
    const neededHeight = lines.length * lineHeight + 6;
    if (curY + neededHeight > pageBottomY) {
      // Add page number to previous page
      pdf.setFontSize(8);
      pdf.setTextColor(150, 120, 200);
      pdf.text(`— ${pdf.getNumberOfPages() - 1} —`, W / 2, H - 8, { align: "center" });

      pdf.addPage();
      addStoryPage();
      curY = 24;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(11);
      pdf.setTextColor(40, 20, 60);
    }

    // Drop cap for first paragraph
    if (pi === 0 && lines.length > 0) {
      const firstChar = lines[0].charAt(0);
      const restOfLine = lines[0].slice(1);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(28);
      pdf.setTextColor(...PRIMARY);
      pdf.text(firstChar, margin, curY + 8);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(11);
      pdf.setTextColor(40, 20, 60);
      pdf.text(restOfLine, margin + 10, curY + 4);
      for (let li = 1; li < lines.length; li++) {
        pdf.text(lines[li], margin, curY + 4 + li * lineHeight);
      }
      curY += lines.length * lineHeight + 4;
    } else {
      lines.forEach((line, li) => {
        pdf.text(line, margin, curY + li * lineHeight);
      });
      curY += lines.length * lineHeight + 4;
    }
  }

  // ── Moral lesson box ───────────────────────────────────────────────────────
  if (story.moralLesson) {
    const moralLines = wrapText(pdf, story.moralLesson, contentWidth - 20);
    const boxH = moralLines.length * lineHeight + 20;

    if (curY + boxH > pageBottomY) {
      pdf.addPage();
      addStoryPage();
      curY = 24;
    }

    curY += 6;
    pdf.setFillColor(...PRIMARY);
    roundedRect(pdf, margin, curY, contentWidth, boxH, 4);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.setTextColor(...ACCENT);
    pdf.text("✨ Moral of the Story", margin + 10, curY + 10);

    pdf.setFont("helvetica", "italic");
    pdf.setFontSize(10);
    pdf.setTextColor(240, 230, 255);
    moralLines.forEach((line, li) => {
      pdf.text(line, margin + 10, curY + 18 + li * lineHeight);
    });
    curY += boxH + 8;
  }

  // ── Final page number ──────────────────────────────────────────────────────
  const totalPages = pdf.getNumberOfPages();
  for (let page = 2; page <= totalPages; page++) {
    pdf.setPage(page);
    pdf.setFontSize(8);
    pdf.setTextColor(150, 120, 200);
    pdf.text(`— ${page - 1} —`, W / 2, H - 8, { align: "center" });
    // Footer
    pdf.setTextColor(180, 160, 220);
    pdf.text("Crafted with love by DreamTale AI", W / 2, H - 3, { align: "center" });
  }

  // Save
  const safeTitle = story.title.replace(/[^a-zA-Z0-9\s]/g, "").trim().replace(/\s+/g, "-").slice(0, 40);
  pdf.save(`DreamTale-${safeTitle}.pdf`);
}
