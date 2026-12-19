import jsPDF from "jspdf";
import autoTable, { type CellInput } from "jspdf-autotable";
import { format } from "date-fns";
import { recalculateQuotation } from "@/lib/calculations/quotation-calculator";
import type { AppSettings, CompanySettings } from "@/types/company";
import type { Quotation } from "@/types/quotation";

function displayDate(value: string): string {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : format(date, "dd MMM yyyy");
}

function amount(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function hexToRgb(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function drawHeader(
  doc: jsPDF,
  quotation: Quotation,
  company: CompanySettings,
  settings: AppSettings,
): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const logoHeight = settings.pdfLogoSize * 0.75;
  if (company.logo) {
    const format = company.logo.startsWith("data:image/jpeg") ? "JPEG" : "PNG";
    doc.addImage(
      company.logo,
      format,
      10,
      8,
      settings.pdfLogoSize,
      logoHeight,
      undefined,
      "FAST",
    );
  }

  const textStart = company.logo ? 15 + settings.pdfLogoSize : 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(company.companyName || "TEAM LEADER LOGISTICS PVT LTD", textStart, 13);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const address = [
    company.addressLine1,
    company.addressLine2,
    [company.city, company.pinCode].filter(Boolean).join(" "),
  ].filter(Boolean);
  doc.text(address, textStart, 18);
  doc.text(
    [`Mb: ${company.mobile}`, `Email: ${company.email}`, company.website].filter(
      Boolean,
    ),
    pageWidth - 10,
    18,
    { align: "right" },
  );

  doc.setDrawColor(31, 51, 74);
  doc.line(10, settings.pdfHeaderSpacing, pageWidth - 10, settings.pdfHeaderSpacing);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(
    `${quotation.quotationType} QUOTATION FORM`,
    pageWidth / 2,
    settings.pdfHeaderSpacing + 5,
    { align: "center" },
  );
}

export function generateQuotationPdf(
  quotation: Quotation,
  company: CompanySettings,
  settings: AppSettings,
): jsPDF {
  const doc = new jsPDF("portrait", "mm", "a4");
  const pageWidth = doc.internal.pageSize.getWidth();
  const calculatedQuotation = recalculateQuotation(quotation);
  const rows = calculatedQuotation.charges.map((charge) => [
    String(charge.serialNumber),
    charge.particular || "—",
    amount(charge.basedOn),
    charge.currency,
    amount(charge.exchangeRate),
    amount(charge.quantity),
    `${amount(charge.gstPercentage)}%`,
    amount(charge.taxableAmount),
    amount(charge.gstAmount),
  ]);
  const summary: CellInput[] = [
    {
      content: "GST AS PER LAW: TOTAL",
      colSpan: 7,
      styles: { halign: "right" },
    },
    amount(calculatedQuotation.totalTaxableAmount),
    amount(calculatedQuotation.totalGstAmount),
  ];
  const grandTotal: CellInput[] = [
    {
      content: "GRAND TOTAL (INR)",
      colSpan: 8,
      styles: { halign: "right" },
    },
    amount(calculatedQuotation.grandTotal),
  ];

  const containerSummary = quotation.shipment.containers
    .map((container) => `${container.type} × ${container.quantity}`)
    .filter(Boolean)
    .join(", ");
  const metadata: [string, string][] = [
    ["Quotation No.", quotation.quotationNumber],
    ["Date", displayDate(quotation.quotationDate)],
    ["Valid Until", displayDate(quotation.validUntil)],
    ["Shipment Type", quotation.shipmentType],
    ["Quotation Type", quotation.quotationType],
    ["Reference", quotation.referenceNumber || "—"],
    ["Shipper", quotation.shipper || "—"],
    ["Consignee", quotation.consignee || "—"],
    ["POR", quotation.shipment.por || "—"],
    ["POL", quotation.shipment.pol || "—"],
    ["POD", quotation.shipment.pod || "—"],
  ];
  const optionalMetadata: [string, string | undefined][] = [
    ["Sales Person", quotation.salesPerson || undefined],
    [
      "Containers",
      containerSummary || quotation.shipment.container || undefined,
    ],
    ["Vessel", quotation.shipment.vessel || undefined],
    [
      "Vessel Date",
      quotation.shipment.vesselDate
        ? displayDate(quotation.shipment.vesselDate)
        : undefined,
    ],
    ["Routing", quotation.shipment.routing || undefined],
    [
      "Gross Weight",
      quotation.shipment.grossWeight !== undefined
        ? `${quotation.shipment.grossWeight} ${quotation.shipment.weightUnit}`
        : undefined,
    ],
    [
      "Volume",
      quotation.shipment.volume !== undefined
        ? `${quotation.shipment.volume} CBM`
        : undefined,
    ],
    [
      "Chargeable Weight",
      quotation.shipment.chargeableWeight !== undefined
        ? `${quotation.shipment.chargeableWeight} ${quotation.shipment.weightUnit}`
        : undefined,
    ],
    ["Cargo", quotation.shipment.cargoDescription || undefined],
    [
      "Packages",
      quotation.shipment.packages !== undefined
        ? `${quotation.shipment.packages} ${quotation.shipment.packageType}`
        : undefined,
    ],
    ["Airport Departure", quotation.shipment.airportDeparture || undefined],
    ["Airport Destination", quotation.shipment.airportDestination || undefined],
    ["Airline", quotation.shipment.airline || undefined],
    [
      "UN Number",
      quotation.shipmentType === "HAZ"
        ? quotation.shipment.hazDetails.unNumber || "—"
        : undefined,
    ],
    [
      "IMO Class",
      quotation.shipmentType === "HAZ"
        ? quotation.shipment.hazDetails.imoClass || "—"
        : undefined,
    ],
    [
      "Packing Group",
      quotation.shipmentType === "HAZ"
        ? quotation.shipment.hazDetails.packingGroup || "—"
        : undefined,
    ],
    [
      "MSDS",
      quotation.shipmentType === "HAZ"
        ? quotation.shipment.hazDetails.msdsAvailable
          ? "Available"
          : "Not available"
        : undefined,
    ],
    [
      "Special Handling",
      quotation.shipmentType === "HAZ"
        ? quotation.shipment.hazDetails.specialHandling || undefined
        : undefined,
    ],
  ];
  metadata.push(
    ...optionalMetadata.filter(
      (item): item is [string, string] => Boolean(item[1]),
    ),
  );
  const metadataRows: string[][] = [];
  for (let index = 0; index < metadata.length; index += 2) {
    const first = metadata[index];
    const second = metadata[index + 1];
    metadataRows.push([
      first[0],
      first[1],
      second?.[0] ?? "",
      second?.[1] ?? "",
    ]);
  }

  const pageTop = settings.pdfHeaderSpacing + 12;
  autoTable(doc, {
    startY: pageTop,
    body: metadataRows,
    theme: "grid",
    margin: { top: pageTop, right: 10, bottom: 30, left: 10 },
    styles: {
      font: "helvetica",
      fontSize: settings.pdfFontSize,
      cellPadding: 2,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.15,
      overflow: "linebreak",
    },
    columnStyles: {
      0: { cellWidth: 24, fontStyle: "bold" },
      1: { cellWidth: "auto" },
      2: { cellWidth: 24, fontStyle: "bold" },
      3: { cellWidth: "auto" },
    },
    didParseCell(data) {
      if (
        data.section === "body" &&
        (data.column.index === 0 || data.column.index === 2)
      ) {
        data.cell.styles.fillColor = [241, 245, 249];
      }
    },
    didDrawPage() {
      drawHeader(doc, quotation, company, settings);
    },
  });

  const tableDoc = doc as jsPDF & { lastAutoTable?: { finalY: number } };
  let chargesStartY = (tableDoc.lastAutoTable?.finalY ?? pageTop) + 4;

  if (quotation.notes) {
    autoTable(doc, {
      startY: chargesStartY,
      body: [[{ content: "Notes" }, quotation.notes]],
      theme: "grid",
      margin: { top: pageTop, right: 10, bottom: 30, left: 10 },
      styles: {
        font: "helvetica",
        fontSize: settings.pdfFontSize,
        cellPadding: 2,
        textColor: [30, 41, 59],
        lineColor: [203, 213, 225],
        lineWidth: 0.15,
        overflow: "linebreak",
      },
      columnStyles: {
        0: { cellWidth: 24, fontStyle: "bold", fillColor: [241, 245, 249] },
        1: { cellWidth: "auto" },
      },
      didDrawPage() {
        drawHeader(doc, quotation, company, settings);
      },
    });
    chargesStartY = (tableDoc.lastAutoTable?.finalY ?? chargesStartY) + 4;
  }

  autoTable(doc, {
    startY: chargesStartY,
    head: [
      [
        "S.No.",
        "Particular",
        "Based On",
        "Currency",
        "Ex. Rate",
        "Qty.",
        "GST %",
        "Taxable Amount (INR)",
        "GST Amount (INR)",
      ],
    ],
    body: rows,
    foot: [summary, grandTotal],
    showFoot: "lastPage",
    theme: "grid",
    margin: {
      top: settings.pdfHeaderSpacing + 30,
      right: 10,
      bottom: 30,
      left: 10,
    },
    styles: {
      font: "helvetica",
      fontSize: settings.pdfFontSize,
      cellPadding: 1.8,
      textColor: [30, 41, 59],
      lineColor: [148, 163, 184],
      lineWidth: 0.15,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [226, 232, 240],
      textColor: [15, 23, 42],
      fontStyle: "bold",
    },
    footStyles: {
      fillColor: [248, 250, 252],
      textColor: [15, 23, 42],
      fontStyle: "bold",
    },
    columnStyles: {
      0: { cellWidth: 8, halign: "center" },
      1: { cellWidth: "auto" },
      2: { cellWidth: 24, halign: "right" },
      3: { cellWidth: 20, halign: "center" },
      4: { cellWidth: 14, halign: "right" },
      5: { cellWidth: 10, halign: "right" },
      6: {
        cellWidth: 18,
        halign: "right",
        overflow: "ellipsize",
        cellPadding: { top: 1.8, right: 1, bottom: 1.8, left: 1 },
      },
      7: { cellWidth: 26, halign: "right" },
      8: { cellWidth: 26, halign: "right" },
    },
    didParseCell(data) {
      if (data.section === "foot" && data.row.index === 1) {
        data.cell.styles.fillColor = hexToRgb(settings.pdfHighlightColor);
        data.cell.styles.fontStyle = "bold";
      }
    },
    didDrawPage() {
      drawHeader(doc, quotation, company, settings);
    },
  });

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.text(
      `Page ${page} of ${pageCount}`,
      pageWidth - 10,
      doc.internal.pageSize.getHeight() - 3,
      { align: "right" },
    );
  }
  const finalPage = pageCount;
  doc.setPage(finalPage);
  const pageHeight = doc.internal.pageSize.getHeight();
  const footerY = pageHeight - 22;
  doc.setDrawColor(148, 163, 184);
  doc.line(10, footerY - 2, pageWidth - 10, footerY - 2);
  if (company.companyStamp) {
    const format = company.companyStamp.startsWith("data:image/jpeg")
      ? "JPEG"
      : "PNG";
    doc.addImage(company.companyStamp, format, pageWidth - 72, footerY - 12, 12, 9);
  }
  if (company.signature) {
    const format = company.signature.startsWith("data:image/jpeg")
      ? "JPEG"
      : "PNG";
    doc.addImage(company.signature, format, pageWidth - 54, footerY - 12, 24, 9);
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text(company.footerName || company.companyName, 10, footerY + 2);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Head Office: ${company.headOffice || "—"}  |  Branches: ${company.branches.join(" – ") || "—"}`,
    10,
    footerY + 6,
    { maxWidth: pageWidth - 80 },
  );
  doc.setFont("helvetica", "bold");
  doc.text(
    `For ${company.companyName || "TEAM LEADER Logistics Private Limited"}`,
    pageWidth - 10,
    footerY + 2,
    { align: "right" },
  );
  doc.setFont("helvetica", "normal");
  doc.text(
    `${company.authorizedPerson || "AUTH. SIGN."}${company.designation ? `, ${company.designation}` : ""}`,
    pageWidth - 10,
    footerY + 7,
    { align: "right" },
  );

  return doc;
}

export function quotationPdfFilename(quotation: Quotation): string {
  return `${quotation.quotationNumber.replace(/[\\/]/g, "_")}_${quotation.quotationType}.pdf`;
}

export function downloadQuotationPdf(
  quotation: Quotation,
  company: CompanySettings,
  settings: AppSettings,
): void {
  generateQuotationPdf(quotation, company, settings).save(
    quotationPdfFilename(quotation),
  );
}

export function quotationPdfBlob(
  quotation: Quotation,
  company: CompanySettings,
  settings: AppSettings,
): Blob {
  return generateQuotationPdf(quotation, company, settings).output("blob");
}
