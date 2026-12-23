import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DeliveryWeeklyPoint, NexusInsight, QualityMetric, Build } from '@/src/types/engineering';
import { Integration } from '@/src/types/integration';
import { Report } from '@/src/types/report';
import { Risk } from '@/src/types/risk';

interface Rgb {
  r: number;
  g: number;
  b: number;
}

const COLORS = {
  primary: { r: 124, g: 58, b: 237 },   // Violet #7C3AED
  coral: { r: 238, g: 116, b: 68 },    // Coral #EE7444
  emerald: { r: 21, g: 155, b: 104 },  // Green #159B68
  amber: { r: 217, g: 154, b: 36 },    // Amber #D99A24
  rose: { r: 225, g: 29, b: 72 },      // Red #E11D48
  ink: { r: 17, g: 17, b: 19 },        // #111113
  text: { r: 51, g: 55, b: 69 },       // Body text
  muted: { r: 115, g: 118, b: 136 },   // Muted label
  border: { r: 228, g: 226, b: 236 },  // Soft border
  surface: { r: 249, g: 248, b: 252 }, // Card bg
  white: { r: 255, g: 255, b: 255 },
};

function setFill(doc: jsPDF, c: Rgb) {
  doc.setFillColor(c.r, c.g, c.b);
}
function setDraw(doc: jsPDF, c: Rgb) {
  doc.setDrawColor(c.r, c.g, c.b);
}
function setText(doc: jsPDF, c: Rgb) {
  doc.setTextColor(c.r, c.g, c.b);
}

function hexToRgb(hex: string, fallback: Rgb = COLORS.primary): Rgb {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return fallback;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return fallback;
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function addFooterAllPages(doc: jsPDF, title: string) {
  const totalPages = doc.getNumberOfPages();
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const stamp = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    setDraw(doc, COLORS.border);
    doc.setLineWidth(0.3);
    doc.line(14, pageH - 11, pageW - 14, pageH - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    setText(doc, COLORS.muted);
    doc.text(`NexusIQ · ${title} · Generated ${stamp}`, 14, pageH - 6.5);
    doc.text(`Page ${i} of ${totalPages}`, pageW - 14, pageH - 6.5, { align: 'right' });
  }
}

function drawHeaderBanner(doc: jsPDF, title: string, subtitle: string, metaLine: string) {
  const pageW = doc.internal.pageSize.getWidth();
  // Clean executive dark-violet gradient-inspired top banner
  setFill(doc, { r: 24, g: 18, b: 42 });
  doc.rect(0, 0, pageW, 30, 'F');
  // Accent stripe
  setFill(doc, COLORS.primary);
  doc.rect(0, 30, pageW * 0.55, 1.8, 'F');
  setFill(doc, COLORS.coral);
  doc.rect(pageW * 0.55, 30, pageW * 0.45, 1.8, 'F');

  // Infinity mark pill
  doc.setLineWidth(1.1);
  setDraw(doc, { r: 120, g: 132, b: 248 });
  doc.circle(19, 13, 3.2, 'S');
  setDraw(doc, { r: 192, g: 108, b: 238 });
  doc.circle(24.2, 13, 3.2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  setText(doc, COLORS.white);
  doc.text('Nexus', 31, 14.5);
  setText(doc, { r: 238, g: 138, b: 98 });
  doc.text('IQ', 43, 14.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  setText(doc, { r: 196, g: 192, b: 214 });
  doc.text(metaLine, pageW - 14, 14, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  setText(doc, COLORS.white);
  doc.text(title, 14, 22.8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, { r: 210, g: 206, b: 224 });
  doc.text(subtitle, 14, 27.6);
}

function drawSectionTitle(doc: jsPDF, x: number, y: number, title: string, subtitle?: string): number {
  setFill(doc, COLORS.primary);
  doc.roundedRect(x, y - 3.6, 2, 4.6, 0.8, 0.8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  setText(doc, COLORS.ink);
  doc.text(title, x + 4.2, y);
  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    setText(doc, COLORS.muted);
    doc.text(subtitle, x + 4.2, y + 4.2);
    return y + 7.5;
  }
  return y + 4.2;
}

function drawKpiCards(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  cols: number,
  items: Array<{ label: string; value: string; delta?: string; accent?: Rgb }>
): number {
  const gap = 3.5;
  const cardW = (w - gap * (cols - 1)) / cols;
  const cardH = 19;
  const rows = Math.ceil(items.length / cols);

  items.forEach((item, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const cx = x + c * (cardW + gap);
    const cy = y + r * (cardH + gap);

    setFill(doc, COLORS.surface);
    setDraw(doc, COLORS.border);
    doc.setLineWidth(0.25);
    doc.roundedRect(cx, cy, cardW, cardH, 2.2, 2.2, 'FD');

    setFill(doc, item.accent || COLORS.primary);
    doc.roundedRect(cx, cy, cardW, 1.5, 0.8, 0.8, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    setText(doc, COLORS.muted);
    doc.text(item.label, cx + 3, cy + 6.2, { maxWidth: cardW - 6 });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    setText(doc, COLORS.ink);
    doc.text(item.value, cx + 3, cy + 12.6, { maxWidth: cardW - 6 });

    if (item.delta) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.6);
      setText(doc, item.accent || COLORS.muted);
      doc.text(item.delta, cx + 3, cy + 16.8, { maxWidth: cardW - 6 });
    }
  });

  return y + rows * cardH + (rows - 1) * gap;
}

function drawStackedAllocationBar(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  categories: Array<{ label: string; percentage: number; fte: number; color: string }>
): number {
  const barH = 10;
  setFill(doc, COLORS.surface);
  setDraw(doc, COLORS.border);
  doc.setLineWidth(0.25);
  doc.roundedRect(x, y, w, 28, 2.5, 2.5, 'FD');

  let curX = x + 4;
  const innerW = w - 8;
  categories.forEach((cat) => {
    const segW = Math.max(4, (cat.percentage / 100) * innerW);
    setFill(doc, hexToRgb(cat.color));
    doc.rect(curX, y + 4.5, segW, barH, 'F');
    if (segW > 14) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      setText(doc, COLORS.white);
      doc.text(`${cat.percentage}%`, curX + segW / 2, y + 10.6, { align: 'center' });
    }
    curX += segW;
  });

  // Legend
  const legendY = y + 20.5;
  const colW = innerW / Math.max(1, categories.length);
  categories.forEach((cat, idx) => {
    const lx = x + 4 + idx * colW;
    setFill(doc, hexToRgb(cat.color));
    doc.circle(lx + 1.6, legendY - 1, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    setText(doc, COLORS.ink);
    doc.text(`${cat.label}`, lx + 4.5, legendY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.6);
    setText(doc, COLORS.muted);
    doc.text(`${cat.percentage}% · ${cat.fte.toFixed(1)} FTE`, lx + 4.5, legendY + 3.6);
  });

  return y + 28;
}

function drawSdlcDiagram(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  stages: Array<{ label: string; hours: number; slaHours: number; status: string; color: string }>
): number {
  const arrowW = 6;
  const count = stages.length;
  const boxW = (w - arrowW * (count - 1)) / count;
  const boxH = 26;

  stages.forEach((st, idx) => {
    const bx = x + idx * (boxW + arrowW);
    setFill(doc, COLORS.surface);
    setDraw(doc, st.status === 'Bottleneck' ? COLORS.rose : COLORS.border);
    doc.setLineWidth(st.status === 'Bottleneck' ? 0.5 : 0.25);
    doc.roundedRect(bx, y, boxW, boxH, 2.2, 2.2, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    setText(doc, COLORS.muted);
    doc.text(`0${idx + 1}`, bx + 3, y + 5.2);

    const statusColor =
      st.status === 'Bottleneck' ? COLORS.rose : st.status === 'Elevated' ? COLORS.amber : COLORS.emerald;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    setText(doc, statusColor);
    doc.text(st.status, bx + boxW - 3, y + 5.2, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, COLORS.ink);
    doc.text(st.label, bx + 3, y + 10.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    setText(doc, COLORS.ink);
    doc.text(`${st.hours}h`, bx + 3, y + 17.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.3);
    setText(doc, COLORS.muted);
    doc.text(`Target <= ${st.slaHours}h`, bx + boxW - 3, y + 17.2, { align: 'right' });

    // SLA bar
    const ratio = Math.min(1, st.hours / Math.max(1, st.slaHours * 1.25));
    setFill(doc, { r: 229, g: 227, b: 238 });
    doc.roundedRect(bx + 3, y + 20.6, boxW - 6, 2.3, 1, 1, 'F');
    setFill(doc, statusColor);
    doc.roundedRect(bx + 3, y + 20.6, Math.max(3, (boxW - 6) * ratio), 2.3, 1, 1, 'F');

    // Connector arrow
    if (idx < count - 1) {
      const ax1 = bx + boxW + 1;
      const ax2 = bx + boxW + arrowW - 1;
      const ay = y + boxH / 2;
      setDraw(doc, COLORS.muted);
      doc.setLineWidth(0.4);
      doc.line(ax1, ay, ax2, ay);
      doc.line(ax2 - 1.4, ay - 1.2, ax2, ay);
      doc.line(ax2 - 1.4, ay + 1.2, ax2, ay);
    }
  });

  return y + boxH;
}

function drawLineChart(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  labels: string[],
  series: Array<{ name: string; color: string; values: number[]; dashed?: boolean }>
): number {
  setFill(doc, COLORS.white);
  setDraw(doc, COLORS.border);
  doc.setLineWidth(0.25);
  doc.roundedRect(x, y, w, h, 2.2, 2.2, 'FD');

  const padL = 12;
  const padR = 6;
  const padT = 11;
  const padB = 11;
  const plotX = x + padL;
  const plotY = y + padT;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const allVals = series.flatMap((s) => s.values);
  const maxVal = Math.max(10, ...allVals) * 1.15;

  // Legend at top
  let legX = x + 4;
  series.forEach((s) => {
    setFill(doc, hexToRgb(s.color));
    doc.circle(legX + 1.2, y + 4.8, 1.3, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.6);
    setText(doc, COLORS.text);
    doc.text(s.name, legX + 3.5, y + 5.7);
    legX += doc.getTextWidth(s.name) + 9;
  });

  // Gridlines & Y labels
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const gy = plotY + plotH - (i / steps) * plotH;
    const val = Math.round((i / steps) * maxVal);
    setDraw(doc, { r: 238, g: 236, b: 244 });
    doc.setLineWidth(0.2);
    doc.line(plotX, gy, plotX + plotW, gy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.1);
    setText(doc, COLORS.muted);
    doc.text(`${val}`, plotX - 2, gy + 1.8, { align: 'right' });
  }

  // X labels
  const n = Math.max(2, labels.length);
  labels.forEach((lbl, idx) => {
    const px = plotX + (idx / (n - 1)) * plotW;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.1);
    setText(doc, COLORS.muted);
    doc.text(lbl, px, plotY + plotH + 4.8, { align: 'center' });
  });

  // Series lines & markers
  series.forEach((s) => {
    const rgb = hexToRgb(s.color);
    setDraw(doc, rgb);
    setFill(doc, rgb);
    doc.setLineWidth(0.65);
    if (s.dashed) {
      doc.setLineDashPattern([1.5, 1.2], 0);
    } else {
      doc.setLineDashPattern([], 0);
    }

    const pts = s.values.map((v, idx) => ({
      px: plotX + (idx / Math.max(1, s.values.length - 1)) * plotW,
      py: plotY + plotH - (v / maxVal) * plotH,
    }));

    for (let i = 0; i < pts.length - 1; i++) {
      doc.line(pts[i].px, pts[i].py, pts[i + 1].px, pts[i + 1].py);
    }
    doc.setLineDashPattern([], 0);
    pts.forEach((p) => {
      doc.circle(p.px, p.py, 0.9, 'F');
    });
  });

  return y + h;
}

function drawBarChart(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  items: Array<{ label: string; value: number; color?: string }>,
  unit = ''
): number {
  setFill(doc, COLORS.white);
  setDraw(doc, COLORS.border);
  doc.setLineWidth(0.25);
  doc.roundedRect(x, y, w, h, 2.2, 2.2, 'FD');

  const padL = 11;
  const padR = 5;
  const padT = 8;
  const padB = 11;
  const plotX = x + padL;
  const plotY = y + padT;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxVal = Math.max(4, ...items.map((i) => i.value)) * 1.18;

  for (let i = 0; i <= 3; i++) {
    const gy = plotY + plotH - (i / 3) * plotH;
    setDraw(doc, { r: 238, g: 236, b: 244 });
    doc.setLineWidth(0.2);
    doc.line(plotX, gy, plotX + plotW, gy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    setText(doc, COLORS.muted);
    doc.text(`${Math.round((i / 3) * maxVal)}`, plotX - 1.8, gy + 1.6, { align: 'right' });
  }

  const slot = plotW / Math.max(1, items.length);
  const barW = Math.min(12, slot * 0.56);

  items.forEach((item, idx) => {
    const bx = plotX + idx * slot + (slot - barW) / 2;
    const bh = Math.max(1.2, (item.value / maxVal) * plotH);
    const by = plotY + plotH - bh;
    setFill(doc, item.color ? hexToRgb(item.color) : COLORS.primary);
    doc.roundedRect(bx, by, barW, bh, 1, 1, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    setText(doc, COLORS.ink);
    doc.text(`${item.value}${unit}`, bx + barW / 2, by - 1.4, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.9);
    setText(doc, COLORS.muted);
    doc.text(item.label, bx + barW / 2, plotY + plotH + 4.4, { align: 'center', maxWidth: slot });
  });

  return y + h;
}

function drawDonutChart(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  slices: Array<{ label: string; value: number; color: string }>,
  centerLabel: string
): number {
  setFill(doc, COLORS.white);
  setDraw(doc, COLORS.border);
  doc.setLineWidth(0.25);
  doc.roundedRect(x, y, w, h, 2.2, 2.2, 'FD');

  const total = Math.max(1, slices.reduce((a, s) => a + s.value, 0));
  const cx = x + 22;
  const cy = y + h / 2;
  const outerR = Math.min(15, h * 0.36);
  const innerR = outerR * 0.58;

  let startAngle = -Math.PI / 2;
  slices.forEach((s) => {
    if (s.value <= 0) return;
    const sweep = (s.value / total) * Math.PI * 2;
    const steps = Math.max(6, Math.ceil(sweep / 0.14));
    const rgb = hexToRgb(s.color);
    setFill(doc, rgb);
    setDraw(doc, rgb);
    doc.setLineWidth(0.1);

    const pts: Array<[number, number]> = [[cx, cy]];
    for (let i = 0; i <= steps; i++) {
      const a = startAngle + (i / steps) * sweep;
      pts.push([cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR]);
    }
    // Fill polygon wedge with triangles from center
    for (let i = 1; i < pts.length - 1; i++) {
      doc.triangle(pts[0][0], pts[0][1], pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'F');
    }
    startAngle += sweep;
  });

  // Donut inner hole
  setFill(doc, COLORS.white);
  doc.circle(cx, cy, innerR, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, COLORS.ink);
  doc.text(`${total}`, cx, cy + 0.5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.4);
  setText(doc, COLORS.muted);
  doc.text(centerLabel, cx, cy + 3.8, { align: 'center' });

  // Legend
  const lx = cx + outerR + 7;
  const rowH = Math.min(7.5, (h - 10) / Math.max(1, slices.length));
  let ly = y + (h - rowH * slices.length) / 2 + 3.2;
  slices.forEach((s) => {
    const pct = Math.round((s.value / total) * 100);
    setFill(doc, hexToRgb(s.color));
    doc.circle(lx + 1.5, ly - 1.1, 1.4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    setText(doc, COLORS.ink);
    doc.text(s.label, lx + 4.5, ly);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    setText(doc, COLORS.muted);
    doc.text(`${s.value} (${pct}%)`, x + w - 4, ly, { align: 'right' });
    ly += rowH;
  });

  return y + h;
}

export interface DashboardPdfPayload {
  scopeLabel: string;
  dateRangeLabel: string;
  kpis: Array<{ label: string; value: string; delta: string; accent?: 'primary' | 'coral' | 'emerald' | 'amber' | 'rose' }>;
  investmentCategories: Array<{ label: string; percentage: number; fte: number; color: string }>;
  sdlcStages: Array<{ label: string; hours: number; slaHours: number; status: string; color: string }>;
  deliverySeries: DeliveryWeeklyPoint[];
  prBreakdown: Array<{ label: string; value: number; color: string }>;
  risks: Risk[];
  integrations: Integration[];
  qualityMetrics: QualityMetric[];
  builds: Build[];
  insights: NexusInsight[];
  healthScore: number;
  buildPassRate: string;
  avgCoverage: string;
  avgReviewHours: string;
}

export function exportDashboardPdf(data: DashboardPdfPayload): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const contentW = pageW - 28;

  // PAGE 1 — Executive Summary, KPIs, Investment Mix, SDLC Flow Diagram
  drawHeaderBanner(
    doc,
    'Engineering Overview Report',
    'Visual delivery metrics, team effort breakdown, workflow bottlenecks, and plain-English analysis.',
    `Scope: ${data.scopeLabel} · ${data.dateRangeLabel}`
  );

  let y = 40;
  y = drawSectionTitle(doc, 14, y, 'Key Performance Summary', 'Snapshot across your selected projects and time window.');
  const accentMap = {
    primary: COLORS.primary,
    coral: COLORS.coral,
    emerald: COLORS.emerald,
    amber: COLORS.amber,
    rose: COLORS.rose,
  };
  y = drawKpiCards(
    doc,
    14,
    y,
    contentW,
    3,
    data.kpis.map((k) => ({
      label: k.label,
      value: k.value,
      delta: k.delta,
      accent: k.accent ? accentMap[k.accent] : COLORS.primary,
    }))
  );

  y += 8;
  y = drawSectionTitle(doc, 14, y, 'Where Team Effort Goes', 'Visual split of engineering time across work types (FTE allocation).');
  y = drawStackedAllocationBar(doc, 14, y, contentW, data.investmentCategories);

  y += 8;
  y = drawSectionTitle(doc, 14, y, 'Where Code Gets Stuck (SDLC Flow Diagram)', 'Average hours spent at each step compared against target SLA.');
  y = drawSdlcDiagram(doc, 14, y, contentW, data.sdlcStages);

  y += 8;
  y = drawSectionTitle(doc, 14, y, 'Executive Analysis', 'Plain-language summary of what is going well and what needs attention.');
  const bottleneck = data.sdlcStages.find((s) => s.status === 'Bottleneck') || data.sdlcStages[2];
  const criticalCount = data.risks.filter((r) => r.severity === 'Critical' && r.status !== 'Resolved').length;
  const analysisText = [
    `• Overall engineering health stands at ${data.healthScore}/100 with a ${data.buildPassRate}% Jenkins build pass rate and ${data.avgCoverage}% average automated test coverage.`,
    `• The slowest step in the delivery flow is currently "${bottleneck?.label || 'Review'}" averaging ${bottleneck?.hours ?? data.avgReviewHours}h (target <= ${bottleneck?.slaHours ?? 8}h).`,
    `• There are ${data.risks.filter((r) => r.status !== 'Resolved').length} open risks (${criticalCount} marked Critical) across the selected scope that should be tracked during sprint planning.`,
  ];

  setFill(doc, { r: 245, g: 242, b: 255 });
  setDraw(doc, { r: 216, g: 204, b: 248 });
  doc.setLineWidth(0.3);
  doc.roundedRect(14, y, contentW, 27, 2.2, 2.2, 'FD');
  setFill(doc, COLORS.primary);
  doc.roundedRect(14, y, 2.2, 27, 0.8, 0.8, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, COLORS.text);
  let ay = y + 6;
  analysisText.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, contentW - 10);
    doc.text(wrapped, 20, ay);
    ay += wrapped.length * 4 + 1.8;
  });

  // PAGE 2 — Visual Charts & Diagrams
  doc.addPage();
  drawHeaderBanner(
    doc,
    'Trends, Flow & Quality Diagrams',
    'Weekly delivery trends, completed work volume, Pull Request flow, and risk distribution.',
    `Scope: ${data.scopeLabel}`
  );

  y = 40;
  y = drawSectionTitle(doc, 14, y, 'Delivery Trends & Lead Time', 'Deployments vs Lead Time (hrs) vs PR Cycle Time (hrs).');
  y = drawLineChart(
    doc,
    14,
    y,
    contentW,
    56,
    data.deliverySeries.map((d) => d.week),
    [
      { name: 'Deployments', color: '#EE7444', values: data.deliverySeries.map((d) => d.deployments) },
      { name: 'Lead Time (hrs)', color: '#7C3AED', values: data.deliverySeries.map((d) => d.leadTimeHours) },
      { name: 'PR Cycle (hrs)', color: '#64748B', values: data.deliverySeries.map((d) => d.cycleTimeHours), dashed: true },
    ]
  );

  y += 8;
  const halfW = (contentW - 6) / 2;
  drawSectionTitle(doc, 14, y, 'Weekly Completed Work', 'Finished tasks each week.');
  drawSectionTitle(doc, 14 + halfW + 6, y, 'Pull Request Status Mix', 'Share of open, reviewed, and merged PRs.');
  y += 7.5;

  drawBarChart(
    doc,
    14,
    y,
    halfW,
    52,
    data.deliverySeries.map((d) => ({ label: d.week, value: d.throughput, color: '#7C3AED' }))
  );
  drawDonutChart(doc, 14 + halfW + 6, y, halfW, 52, data.prBreakdown, 'PRs');
  y += 60;

  // Risk Severity Bar + Tools Health Table
  const riskCounts = [
    { label: 'Critical', value: data.risks.filter((r) => r.severity === 'Critical' && r.status !== 'Resolved').length, color: '#E11D48' },
    { label: 'High', value: data.risks.filter((r) => r.severity === 'High' && r.status !== 'Resolved').length, color: '#D99A24' },
    { label: 'Medium', value: data.risks.filter((r) => r.severity === 'Medium' && r.status !== 'Resolved').length, color: '#7C3AED' },
    { label: 'Resolved', value: data.risks.filter((r) => r.status === 'Resolved').length, color: '#159B68' },
  ];
  y = drawSectionTitle(doc, 14, y, 'Risk Breakdown by Priority', 'Open risks grouped by priority alongside resolved risks.');
  y = drawBarChart(doc, 14, y, contentW, 44, riskCounts);

  y += 8;
  y = drawSectionTitle(doc, 14, y, 'Connected Engineering Tools Summary', 'Current status across your integrated tools.');
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [['Tool', 'Status', 'Display Name', 'Summary']],
    body: data.integrations.map((it) => [it.name, it.status, it.displayName, it.description]),
    styles: { fontSize: 7.5, cellPadding: 2.8, textColor: [51, 55, 69] },
    headStyles: { fillColor: [24, 18, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [249, 248, 252] },
  });

  // PAGE 3 — Insights, Metrics Table & Action Plan
  doc.addPage();
  drawHeaderBanner(
    doc,
    'Detailed Metrics & Recommendations',
    'Complete KPI data table, key risks, and actionable next steps for your team.',
    `Scope: ${data.scopeLabel}`
  );

  y = 40;
  y = drawSectionTitle(doc, 14, y, 'Full Metrics Snapshot Table', 'Exact figures captured at export time.');
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [['Metric', 'Value', 'Comparison / Note']],
    body: [
      ...data.kpis.map((k) => [k.label, k.value, k.delta]),
      ['Build Success Rate', `${data.buildPassRate}%`, `${data.builds.length} CI/CD runs tracked`],
      ['Average Code Coverage', `${data.avgCoverage}%`, `${data.qualityMetrics.length} scanned repositories`],
      ['Average PR Review Wait', `${data.avgReviewHours} hrs`, 'Target <= 8 hrs'],
      ['Open Risks', `${data.risks.filter((r) => r.status !== 'Resolved').length}`, `${criticalCount} critical priority`],
    ],
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [124, 58, 237], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [249, 248, 252] },
  });

  const afterMetricsY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 115;
  y = afterMetricsY + 10;
  y = drawSectionTitle(doc, 14, y, 'Key Findings & Recommended Actions', 'Plain-English guidance derived from your engineering data.');
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [['Priority', 'Affected Area', 'Finding & Analysis', 'Supporting Metric']],
    body: data.insights.map((ins) => [ins.severity, ins.affectedProjectName, `${ins.title} — ${ins.explanation}`, ins.supportingMetric]),
    styles: { fontSize: 7.5, cellPadding: 3, textColor: [51, 55, 69] },
    headStyles: { fillColor: [238, 116, 68], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [255, 248, 245] },
    columnStyles: {
      0: { cellWidth: 20 },
      1: { cellWidth: 32 },
      3: { cellWidth: 34 },
    },
  });

  const afterInsightsY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 185;
  if (data.risks.length > 0 && afterInsightsY < 235) {
    y = afterInsightsY + 10;
    y = drawSectionTitle(doc, 14, y, 'Top Tracked Risks', 'Active items that may delay upcoming releases.');
    autoTable(doc, {
      startY: y,
      margin: { left: 14, right: 14 },
      head: [['ID', 'Risk', 'Priority', 'Status', 'Suggested Fix Plan']],
      body: data.risks.slice(0, 6).map((r) => [r.id, r.title, r.severity, r.status, r.mitigation]),
      styles: { fontSize: 7.2, cellPadding: 2.5 },
      headStyles: { fillColor: [24, 18, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [249, 248, 252] },
    });
  }

  addFooterAllPages(doc, 'Engineering Overview Report');
  const safeSlug = data.scopeLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'overview';
  doc.save(`nexusiq-${safeSlug}-report.pdf`);
}

export function exportReportPdf(report: Report, deliverySeries: DeliveryWeeklyPoint[]): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const contentW = pageW - 28;

  drawHeaderBanner(
    doc,
    report.name,
    `${report.category} · ${report.projectName} · Period: ${report.period}`,
    `Owner: ${report.owner} · Status: ${report.status}`
  );

  let y = 40;
  y = drawSectionTitle(doc, 14, y, 'Executive Summary', `Prepared by ${report.owner} for ${report.period}.`);
  setFill(doc, { r: 245, g: 242, b: 255 });
  setDraw(doc, { r: 216, g: 204, b: 248 });
  doc.setLineWidth(0.3);
  const summaryLines = doc.splitTextToSize(report.summary, contentW - 10);
  const summaryH = Math.max(16, summaryLines.length * 4.5 + 8);
  doc.roundedRect(14, y, contentW, summaryH, 2.2, 2.2, 'FD');
  setFill(doc, COLORS.primary);
  doc.roundedRect(14, y, 2.2, summaryH, 0.8, 0.8, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  setText(doc, COLORS.text);
  doc.text(summaryLines, 20, y + 6.5);
  y += summaryH + 8;

  // KPI Cards
  y = drawSectionTitle(doc, 14, y, 'Key Report Metrics', 'Headline numbers captured in this report.');
  y = drawKpiCards(
    doc,
    14,
    y,
    contentW,
    Math.min(4, Math.max(2, report.kpis.length)),
    report.kpis.map((k, i) => ({
      label: k.label,
      value: String(k.value),
      delta: k.delta,
      accent: [COLORS.primary, COLORS.coral, COLORS.emerald, COLORS.amber][i % 4],
    }))
  );
  y += 8;

  // Delivery Trend Chart
  y = drawSectionTitle(doc, 14, y, 'Delivery & Lead Time Trend', 'Weekly releases compared to average lead time (hrs).');
  y = drawLineChart(
    doc,
    14,
    y,
    contentW,
    54,
    deliverySeries.map((d) => d.week),
    [
      { name: 'Deployments', color: '#EE7444', values: deliverySeries.map((d) => d.deployments) },
      { name: 'Lead Time (hrs)', color: '#7C3AED', values: deliverySeries.map((d) => d.leadTimeHours) },
    ]
  );
  y += 8;

  // Bar Chart of Weekly Completed Work
  y = drawSectionTitle(doc, 14, y, 'Weekly Completed Work', 'Finished tasks per week over the reporting window.');
  y = drawBarChart(
    doc,
    14,
    y,
    contentW,
    46,
    deliverySeries.map((d) => ({ label: d.week, value: d.throughput, color: '#7C3AED' }))
  );

  // Page 2: KPI Data Table + Takeaways + Recommendations
  doc.addPage();
  drawHeaderBanner(
    doc,
    `${report.name} — Analysis`,
    'Structured metrics table, main takeaways, and recommended next steps.',
    `${report.projectName} · ${report.period}`
  );

  y = 40;
  y = drawSectionTitle(doc, 14, y, 'KPI Data Table', 'Complete numeric breakdown.');
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [['Metric', 'Value', 'Change / Trend']],
    body: report.kpis.map((k) => [k.label, String(k.value), k.delta]),
    styles: { fontSize: 8.5, cellPadding: 3.2 },
    headStyles: { fillColor: [24, 18, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [249, 248, 252] },
  });

  const afterTableY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 100;
  y = afterTableY + 10;

  y = drawSectionTitle(doc, 14, y, 'Main Takeaways (Analysis)', 'What the numbers tell us.');
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [['#', 'Observation']],
    body: report.observations.map((o, idx) => [`${idx + 1}`, o]),
    styles: { fontSize: 8.2, cellPadding: 3.2, textColor: [51, 55, 69] },
    headStyles: { fillColor: [124, 58, 237], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [249, 248, 252] },
    columnStyles: { 0: { cellWidth: 10, halign: 'center' } },
  });

  const afterObsY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 160;
  y = afterObsY + 10;

  y = drawSectionTitle(doc, 14, y, 'Recommended Next Steps', 'Actionable improvements suggested for the team.');
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [['#', 'Recommendation']],
    body: report.recommendations.map((rec, idx) => [`${idx + 1}`, rec]),
    styles: { fontSize: 8.2, cellPadding: 3.2, textColor: [51, 55, 69] },
    headStyles: { fillColor: [21, 155, 104], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [242, 251, 247] },
    columnStyles: { 0: { cellWidth: 10, halign: 'center' } },
  });

  addFooterAllPages(doc, report.name);
  const slug = report.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'report';
  doc.save(`${slug}.pdf`);
}
