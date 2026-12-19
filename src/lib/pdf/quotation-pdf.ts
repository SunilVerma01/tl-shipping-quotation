import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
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

interface PdfLogo {
  dataUrl: string;
  width: number;
  height: number;
}

let pdfLogoPromise: Promise<PdfLogo> | null = null;

function loadPdfLogo(): Promise<PdfLogo> {
  if (!pdfLogoPromise) {
    pdfLogoPromise = (async () => {
      const response = await fetch("/logo.png");
      if (!response.ok) {
        throw new Error("The Team Leader logo could not be loaded.");
      }

      const imageUrl = URL.createObjectURL(await response.blob());
      try {
        const image = new Image();
        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = () =>
            reject(new Error("The Team Leader logo could not be loaded."));
          image.src = imageUrl;
        });

        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");
        if (!context) {
          throw new Error("The Team Leader logo could not be prepared for PDF.");
        }
        context.drawImage(image, 0, 0);

        const pixels = context.getImageData(
          0,
          0,
          canvas.width,
          canvas.height,
        ).data;
        let left = canvas.width;
        let top = canvas.height;
        let right = -1;
        let bottom = -1;
        for (let y = 0; y < canvas.height; y += 1) {
          for (let x = 0; x < canvas.width; x += 1) {
            if (pixels[(y * canvas.width + x) * 4 + 3] === 0) continue;
            left = Math.min(left, x);
            top = Math.min(top, y);
            right = Math.max(right, x);
            bottom = Math.max(bottom, y);
          }
        }
        if (right < left || bottom < top) {
          throw new Error("The Team Leader logo is empty.");
        }

        const width = right - left + 1;
        const height = bottom - top + 1;
        const croppedCanvas = document.createElement("canvas");
        croppedCanvas.width = width;
        croppedCanvas.height = height;
        const croppedContext = croppedCanvas.getContext("2d");
        if (!croppedContext) {
          throw new Error("The Team Leader logo could not be prepared for PDF.");
        }
        croppedContext.drawImage(
          canvas,
          left,
          top,
          width,
          height,
          0,
          0,
          width,
          height,
        );
        return {
          dataUrl: croppedCanvas.toDataURL("image/png"),
          width,
          height,
        };
      } finally {
        URL.revokeObjectURL(imageUrl);
      }
    })().catch((error: unknown) => {
      pdfLogoPromise = null;
      throw error;
    });
  }
  return pdfLogoPromise;
}

function drawHeader(
  doc: jsPDF,
  quotation: Quotation,
  company: CompanySettings,
  settings: AppSettings,
  logo: PdfLogo,
): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const leftMargin = 10;
  const rightMargin = 10;
  const contactColumnWidth = 64;
  const logoHeight = settings.pdfLogoSize * (logo.height / logo.width);
  doc.addImage(
    logo.dataUrl,
    "PNG",
    leftMargin,
    8,
    settings.pdfLogoSize,
    logoHeight,
    undefined,
    "FAST",
  );

  const textStart = leftMargin + settings.pdfLogoSize + 3;
  const contactStart = pageWidth - rightMargin - contactColumnWidth;
  const companyTextWidth = contactStart - textStart - 4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(
    company.companyName || "TEAM LEADER LOGISTICS PVT LTD",
    textStart,
    8,
    { baseline: "top", maxWidth: companyTextWidth },
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const address = [
    company.addressLine1,
    company.addressLine2,
    [company.city, company.pinCode].filter(Boolean).join(" "),
  ].filter(Boolean);
  doc.text(address, textStart, 14, {
    baseline: "top",
    maxWidth: companyTextWidth,
  });
  doc.text(
    [`Mb: ${company.mobile}`, `Email: ${company.email}`, company.website].filter(
      Boolean,
    ),
    pageWidth - rightMargin,
    8,
    { align: "right", baseline: "top", maxWidth: contactColumnWidth },
  );

  doc.setDrawColor(31, 51, 74);
  doc.line(
    leftMargin,
    settings.pdfHeaderSpacing,
    pageWidth - rightMargin,
    settings.pdfHeaderSpacing,
  );
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(
    `${quotation.quotationType} QUOTATION FORM`,
    pageWidth / 2,
    settings.pdfHeaderSpacing + 5,
    { align: "center" },
  );
}

export async function generateQuotationPdf(
  quotation: Quotation,
  company: CompanySettings,
  settings: AppSettings,
): Promise<jsPDF> {
  const logo = await loadPdfLogo();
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
      drawHeader(doc, quotation, company, settings, logo);
    },
  });

  const tableDoc = doc as jsPDF & { lastAutoTable?: { finalY: number } };
  const chargesStartY = (tableDoc.lastAutoTable?.finalY ?? pageTop) + 4;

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
    columnStyles: {
      0: { cellWidth: 8, halign: "center" },
      1: { cellWidth: "auto", halign: "left" },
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
    didDrawPage() {
      drawHeader(doc, quotation, company, settings, logo);
    },
  });

  const notesAndTerms = [
    `NOTES\n${quotation.notes.trim() || "—"}`,
    `TERMS & CONDITIONS\n${quotation.terms.trim() || "—"}`,
  ].join("\n\n");
  autoTable(doc, {
    startY: (tableDoc.lastAutoTable?.finalY ?? chargesStartY) + 4,
    body: [
      [
        {
          content: notesAndTerms,
          rowSpan: 3,
          styles: {
            valign: "top",
            cellPadding: 3,
            textColor: [30, 41, 59],
          },
        },
        {
          content: "TOTAL TAXABLE AMOUNT (INR)",
          styles: { fontStyle: "bold", halign: "left" },
        },
        {
          content: amount(calculatedQuotation.totalTaxableAmount),
          styles: { halign: "right" },
        },
      ],
      [
        {
          content: "GST AS PER LAW: TOTAL",
          styles: { fontStyle: "bold", halign: "left" },
        },
        {
          content: amount(calculatedQuotation.totalGstAmount),
          styles: { halign: "right" },
        },
      ],
      [
        {
          content: "GRAND TOTAL (INR)",
          styles: {
            fillColor: hexToRgb(settings.pdfHighlightColor),
            fontStyle: "bold",
            halign: "left",
          },
        },
        {
          content: amount(calculatedQuotation.grandTotal),
          styles: {
            fillColor: hexToRgb(settings.pdfHighlightColor),
            fontStyle: "bold",
            halign: "right",
          },
        },
      ],
    ],
    theme: "grid",
    rowPageBreak: "avoid",
    margin: { top: pageTop, right: 10, bottom: 30, left: 10 },
    styles: {
      font: "helvetica",
      fontSize: settings.pdfFontSize,
      cellPadding: 2,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.15,
      overflow: "linebreak",
      valign: "middle",
    },
    columnStyles: {
      0: { cellWidth: 104, valign: "top" },
      1: { cellWidth: 56 },
      2: { cellWidth: 30 },
    },
    didDrawPage() {
      drawHeader(doc, quotation, company, settings, logo);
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

export async function downloadQuotationPdf(
  quotation: Quotation,
  company: CompanySettings,
  settings: AppSettings,
): Promise<void> {
  const doc = await generateQuotationPdf(quotation, company, settings);
  doc.save(quotationPdfFilename(quotation));
}

export async function quotationPdfBlob(
  quotation: Quotation,
  company: CompanySettings,
  settings: AppSettings,
): Promise<Blob> {
  const doc = await generateQuotationPdf(quotation, company, settings);
  return doc.output("blob");
}
