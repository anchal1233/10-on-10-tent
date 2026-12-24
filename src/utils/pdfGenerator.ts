import { jsPDF } from 'jspdf';
import { SECTION_METADATA, TentConfiguration } from '../types/configurator';

export async function generateProductionPDF(
  config: TentConfiguration,
  screenshot3D?: string | null
): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = 16;

  // Header
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('PRODUCTION SUMMARY — 10x10 CUSTOM CANOPY TENT', 14, y);
  y += 7;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text(`Configuration ID: ${config.configurationId}`, 14, y);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 120, y);
  y += 5;
  doc.text(`Product: ${config.productName} (${config.dimensions})`, 14, y);
  y += 8;

  // 3D Preview Screenshot
  if (screenshot3D) {
    try {
      doc.setDrawColor(220);
      doc.rect(14, y, 182, 72);
      doc.addImage(screenshot3D, 'PNG', 15, y + 1, 180, 70, undefined, 'FAST');
      y += 78;
    } catch {
      // Skip if image fails
    }
  }

  // Hardware & Wall Selections
  doc.setTextColor(20);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Hardware & Wall Configuration', 14, y);
  y += 5;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`• Frame Option: ${config.frameOption} (Finish: ${config.frameFinish})`, 16, y);
  y += 5;
  doc.text(`• Side Walls: ${config.sideWallOption}`, 16, y);
  y += 5;
  doc.text(`• Half Walls: ${config.halfWallOption}`, 16, y);
  y += 8;

  // Panel Customizations
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Panel Designs & Positioning', 14, y);
  y += 5;

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  for (const meta of SECTION_METADATA) {
    if (!meta.supports2DEditor) continue;
    const sec = config.sections[meta.id];
    if (y > 265) {
      doc.addPage();
      y = 16;
    }

    const elSummary =
      sec.elements.length === 0
        ? 'No custom graphics/text'
        : sec.elements
            .map((el) =>
              el.type === 'text'
                ? `Text("${el.text}", x:${Math.round(el.x)}, y:${Math.round(el.y)}, ${el.fill})`
                : `Logo("${el.name}", x:${Math.round(el.x)}, y:${Math.round(el.y)}, scale:${el.scaleX.toFixed(2)})`
            )
            .join(' | ');

    doc.text(
      `• ${sec.label}: Bg ${sec.backgroundColor} — ${elSummary}`,
      16,
      y,
      { maxWidth: 178 }
    );
    y += sec.elements.length > 0 ? 7 : 5;
  }

  // 2D Panel Previews (for customized panels)
  const customizedPreviews = SECTION_METADATA.filter(
    (m) => m.supports2DEditor && config.sections[m.id].previewDataUrl
  );
  if (customizedPreviews.length > 0) {
    if (y > 230) {
      doc.addPage();
      y = 16;
    }
    y += 3;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('2D Panel Artwork Previews', 14, y);
    y += 5;

    let x = 14;
    for (const meta of customizedPreviews.slice(0, 4)) {
      const url = config.sections[meta.id].previewDataUrl;
      if (!url) continue;
      try {
        doc.addImage(url, 'PNG', x, y, 42, 29, undefined, 'FAST');
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'normal');
        doc.text(meta.shortLabel, x, y + 33);
        x += 46;
      } catch {
        // Ignore
      }
    }
    y += 38;
  }

  // Pricing Summary
  if (config.pricing) {
    if (y > 250) {
      doc.addPage();
      y = 16;
    }
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Pricing Breakdown (USD)', 14, y);
    y += 5;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    for (const item of config.pricing.lineItems) {
      doc.text(`${item.label}`, 16, y);
      doc.text(`$${item.amount.toFixed(2)}`, 175, y, { align: 'right' });
      y += 5;
    }
    doc.setFont('helvetica', 'bold');
    doc.text('Total', 16, y + 1);
    doc.text(`$${config.pricing.totalPrice.toFixed(2)} ${config.pricing.currency}`, 175, y + 1, {
      align: 'right',
    });
  }

  doc.save(`${config.configurationId}-production-summary.pdf`);
}
