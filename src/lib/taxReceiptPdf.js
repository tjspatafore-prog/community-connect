// Builds the donor tax-receipt PDF entirely in the browser with jsPDF.
import { jsPDF } from "jspdf";
import { orgAddressLines, GOODS_SERVICES_STATEMENT, TAX_STATUS_STATEMENT, RECEIPT_DISCLAIMER } from "./degcaOrg";
import { categoryLabel, categoryOf, formatDate, isoDate, donationDate } from "./donorLedger";
import { formatCurrencyCents } from "./impact";

const MARGIN = 54;
const INK = 40;
const MUTED = 110;
const ACCENT = [230, 116, 40];

function receiptNumber(donor, year) {
  const seed = `${donor.email || donor.name || "donor"}-${year}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) % 999983;
  return `DEGCA-${year}-${String(hash).padStart(6, "0")}`;
}

/**
 * @param {object} args
 * @param {object} args.donor   { name, email, total, count, donations }
 * @param {number} args.year
 * @param {object} args.profile { address_line1, address_line2, city, state, postal_code, country, phone }
 * @param {object} args.org     merged organization details
 */
export function buildDonorReceiptPdf({ donor, year, profile = {}, org, issuedOn = new Date() }) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const right = pageWidth - MARGIN;
  const donations = [...donor.donations].sort((a, b) =>
    String(donationDate(a)).localeCompare(String(donationDate(b)))
  );

  let y = MARGIN;

  // ---- Letterhead ----
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(...[INK, INK, INK]);
  doc.text(org.legalName.toUpperCase(), MARGIN, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...[MUTED, MUTED, MUTED]);
  y += 15;
  let leftY = y;
  doc.text(org.programName, MARGIN, leftY);
  orgAddressLines(org).forEach((line) => {
    leftY += 12;
    doc.text(line, MARGIN, leftY);
  });
  leftY += 12;
  doc.text(org.ein ? `EIN: ${org.ein}` : "EIN: not on file", MARGIN, leftY);

  // Receipt label block, right aligned
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...ACCENT);
  doc.text("DONATION RECEIPT", right, y, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...[MUTED, MUTED, MUTED]);
  doc.text(`Tax year ${year}`, right, y + 15, { align: "right" });
  doc.text(`Receipt ${receiptNumber(donor, year)}`, right, y + 28, { align: "right" });
  doc.text(`Issued ${formatDate(issuedOn)}`, right, y + 41, { align: "right" });

  y = Math.max(leftY, y + 41) + 18;
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(1.2);
  doc.line(MARGIN, y, right, y);
  y += 26;

  // ---- Donor block ----
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...[MUTED, MUTED, MUTED]);
  doc.text("DONOR", MARGIN, y);
  y += 15;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(...[INK, INK, INK]);
  doc.text(donor.name || "Anonymous donor", MARGIN, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...[70, 70, 70]);
  const addressLines = [
    profile.address_line1,
    profile.address_line2,
    [profile.city, profile.state, profile.postal_code].filter(Boolean).join(", "),
    profile.country && profile.country !== "United States" ? profile.country : "",
  ].filter(Boolean);
  addressLines.forEach((line) => {
    y += 13;
    doc.text(line, MARGIN, y);
  });
  if (donor.email) {
    y += 13;
    doc.text(donor.email, MARGIN, y);
  }
  if (!addressLines.length) {
    y += 13;
    doc.setTextColor(200, 80, 60);
    doc.text("Mailing address not on file — add it in Accounting for a complete receipt.", MARGIN, y);
  }

  // ---- Detail table ----
  y += 28;
  const colDate = MARGIN;
  const colType = MARGIN + 76;
  const colDetail = MARGIN + 210;
  const colAmount = right;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...[MUTED, MUTED, MUTED]);
  doc.text("DATE", colDate, y);
  doc.text("TYPE", colType, y);
  doc.text("DETAILS", colDetail, y);
  doc.text("AMOUNT", colAmount, y, { align: "right" });
  y += 7;
  doc.setDrawColor(215, 205, 195);
  doc.setLineWidth(0.7);
  doc.line(MARGIN, y, right, y);
  y += 17;

  doc.setFontSize(10);
  donations.forEach((d) => {
    if (y > pageHeight - 190) {
      doc.addPage();
      y = MARGIN + 10;
    }
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...[70, 70, 70]);
    doc.text(isoDate(donationDate(d)), colDate, y);
    doc.text(categoryLabel(categoryOf(d)), colType, y);
    const detail = [
      d.frequency === "monthly" ? "Monthly" : "One-time",
      d.message ? `"${String(d.message).slice(0, 42)}"` : "",
    ]
      .filter(Boolean)
      .join(" · ");
    if (detail) doc.text(doc.splitTextToSize(detail, colAmount - colDetail - 96)[0], colDetail, y);
    doc.setTextColor(...[INK, INK, INK]);
    const netGift = Math.max(0, (Number(d.amount) || 0) - (Number(d.refunded_amount) || 0));
    doc.text(formatCurrencyCents(netGift), colAmount, y, { align: "right" });
    y += 16;
  });

  y += 2;
  doc.setDrawColor(215, 205, 195);
  doc.line(MARGIN, y, right, y);
  y += 18;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(...[INK, INK, INK]);
  doc.text(`Total contributions in ${year}`, colDetail, y);
  doc.text(formatCurrencyCents(donor.total), colAmount, y, { align: "right" });

  // ---- Statements ----
  y += 32;
  const goods = donations.filter((d) => d.goods_services_provided);
  const statements = [
    goods.length
      ? "Goods or services were provided for the gifts noted above. The deductible amount is the total contribution less the value of the goods or services received."
      : GOODS_SERVICES_STATEMENT,
    TAX_STATUS_STATEMENT(org.ein),
  ];

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...[70, 70, 70]);
  statements.forEach((text) => {
    const lines = doc.splitTextToSize(text, right - MARGIN);
    lines.forEach((line) => {
      if (y > pageHeight - 130) {
        doc.addPage();
        y = MARGIN + 10;
      }
      doc.text(line, MARGIN, y);
      y += 13;
    });
    y += 6;
  });

  // ---- Signature ----
  if (y > pageHeight - 120) {
    doc.addPage();
    y = MARGIN + 10;
  }
  y += 14;
  doc.setDrawColor(120, 110, 100);
  doc.line(MARGIN, y + 16, MARGIN + 210, y + 16);
  doc.setFontSize(9);
  doc.setTextColor(...[MUTED, MUTED, MUTED]);
  doc.text(`${org.signerName || org.legalName}, ${org.signerTitle}`, MARGIN, y + 29);
  doc.text(formatDate(issuedOn), MARGIN + 230, y + 29);

  // ---- Disclaimer footer ----
  y += 46;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.6);
  doc.setTextColor(...[140, 130, 120]);
  doc
    .splitTextToSize(RECEIPT_DISCLAIMER, right - MARGIN)
    .forEach((line) => {
      doc.text(line, MARGIN, y);
      y += 10;
    });

  const pageCount = doc.internal.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(...[160, 150, 140]);
    doc.text(
      `${org.legalName} · ${receiptNumber(donor, year)} · Page ${p} of ${pageCount}`,
      pageWidth / 2,
      pageHeight - 28,
      { align: "center" }
    );
  }

  return doc;
}

export function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function receiptFileName(donor, year) {
  const slug = (donor.name || "donor").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `DEGCA-Tax-Receipt-${year}-${slug || "donor"}.pdf`;
}