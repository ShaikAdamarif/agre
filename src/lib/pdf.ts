import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';

type StampKind = 'cancellation' | 'reagreement' | 'payment';

export async function stampPdf(input: Uint8Array, kind: StampKind, amount?: number): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(input);
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pages = pdf.getPages();

  for (const page of pages) {
    const { width, height } = page.getSize();
    if (kind === 'cancellation') {
      drawDiagonalTextStamp(page, 'AGREEMENT HAS BEEN CANCELLED', font, rgb(0.85, 0.1, 0.1), width, height);
    } else if (kind === 'reagreement') {
      drawDiagonalTextStamp(page, 'RE-AGREEMENT', font, rgb(0.1, 0.55, 0.2), width, height);
    } else if (kind === 'payment') {
      drawCircularPaymentStamp(page, amount ?? 0, font, width, height);
    }
  }
  return await pdf.save();
}

function drawDiagonalTextStamp(page: any, text: string, font: any, color: any, w: number, h: number) {
  const fontSize = Math.min(w, h) * 0.06;
  const textWidth = font.widthOfTextAtSize(text, fontSize);
  const padX = 24, padY = 14;
  const boxW = textWidth + padX * 2;
  const boxH = fontSize + padY * 2;
  const cx = w / 2, cy = h / 2;
  // border box, rotated
  page.drawRectangle({
    x: cx - boxW / 2, y: cy - boxH / 2,
    width: boxW, height: boxH,
    borderColor: color, borderWidth: 4,
    rotate: degrees(-25), opacity: 0.85,
  });
  page.drawRectangle({
    x: cx - boxW / 2 + 8, y: cy - boxH / 2 + 8,
    width: boxW - 16, height: boxH - 16,
    borderColor: color, borderWidth: 1.5,
    rotate: degrees(-25), opacity: 0.85,
  });
  // text — pdf-lib draws text with origin at baseline; rotate around center is hard,
  // so we compute the rotated offset for the text origin.
  const angle = -25 * Math.PI / 180;
  const tx = cx - (textWidth / 2) * Math.cos(angle) - (-fontSize / 3) * Math.sin(angle);
  const ty = cy - (textWidth / 2) * Math.sin(angle) + (-fontSize / 3) * Math.cos(angle);
  page.drawText(text, {
    x: tx, y: ty, size: fontSize, font, color,
    rotate: degrees(-25), opacity: 0.95,
  });
}

function drawCircularPaymentStamp(page: any, amount: number, font: any, w: number, h: number) {
  const color = rgb(0.85, 0.1, 0.1);
  const radius = Math.min(w, h) * 0.13;
  const cx = w - radius - 60;
  const cy = radius + 60;
  // outer circle
  page.drawCircle({ x: cx, y: cy, size: radius, borderColor: color, borderWidth: 4, opacity: 0.9 });
  page.drawCircle({ x: cx, y: cy, size: radius - 8, borderColor: color, borderWidth: 1.5, opacity: 0.9 });

  // top text
  const topText = 'PAYMENT';
  const topSize = radius * 0.28;
  const topW = font.widthOfTextAtSize(topText, topSize);
  page.drawText(topText, { x: cx - topW / 2, y: cy + radius * 0.30, size: topSize, font, color, opacity: 0.95 });

  // second line
  const midText = 'SUCCESSFUL';
  const midSize = radius * 0.22;
  const midW = font.widthOfTextAtSize(midText, midSize);
  page.drawText(midText, { x: cx - midW / 2, y: cy + radius * 0.05, size: midSize, font, color, opacity: 0.95 });

  // amount
  const amt = formatAmount(amount);
  const amtSize = radius * 0.25;
  const amtW = font.widthOfTextAtSize(amt, amtSize);
  page.drawText(amt, { x: cx - amtW / 2, y: cy - radius * 0.30, size: amtSize, font, color, opacity: 0.95 });

  // divider line
  page.drawLine({
    start: { x: cx - radius * 0.65, y: cy - radius * 0.05 },
    end:   { x: cx + radius * 0.65, y: cy - radius * 0.05 },
    thickness: 1.5, color, opacity: 0.9,
  });
}

function formatAmount(n: number) {
  if (!n || isNaN(n)) return 'INR';
  return 'INR ' + Number(n).toLocaleString('en-IN');
}
