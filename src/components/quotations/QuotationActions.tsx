"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Download,
  Eye,
  Mail,
  MessageCircle,
  Pencil,
  Printer,
} from "lucide-react";
import { toast } from "sonner";
import {
  getAppSettings,
} from "@/lib/storage/local-storage";
import { QuotationPreview } from "@/components/quotations/QuotationPreview";
import {
  downloadQuotationPdf,
  generateQuotationPdf,
  quotationPdfFilename,
} from "@/lib/pdf/quotation-pdf";
import { getMissingRequiredQuotationFields } from "@/features/quotations/validations/quotation-validation";
import { createQuotationEmailLink } from "@/lib/sharing/email";
import { createWhatsAppLink } from "@/lib/sharing/whatsapp";
import type { AppSettings, CompanySettings } from "@/types/company";
import type { Quotation } from "@/types/quotation";

const buttonClass =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50";

export function QuotationActions({
  quotation,
  company,
  compact = false,
}: {
  quotation: Quotation;
  company: CompanySettings;
  compact?: boolean;
}) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewSettings, setPreviewSettings] = useState<AppSettings | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [working, setWorking] = useState(false);

  const ensureRequiredFields = () => {
    const missing = getMissingRequiredQuotationFields(quotation);
    if (missing.length === 0) return true;
    toast.error(
      `Complete these required fields before previewing, downloading, printing, or sending: ${missing.join(", ")}.`,
    );
    return false;
  };

  const handleDownload = async () => {
    if (!ensureRequiredFields()) return;
    try {
      await downloadQuotationPdf(quotation, company, getAppSettings());
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "PDF could not be generated.",
      );
    }
  };

  const handlePreview = () => {
    if (!ensureRequiredFields()) return;
    try {
      setPreviewSettings(getAppSettings());
      setPreviewOpen(true);
    } catch (caught) {
      toast.error(
        caught instanceof Error
          ? caught.message
          : "PDF settings could not be loaded.",
      );
    }
  };

  const handlePrint = async () => {
    if (!ensureRequiredFields()) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Allow pop-ups to open the printable quotation.");
      return;
    }

    let url: string | null = null;
    try {
      const doc = await generateQuotationPdf(
        quotation,
        company,
        getAppSettings(),
      );
      url = URL.createObjectURL(doc.output("blob"));
      printWindow.addEventListener(
        "load",
        () => {
          printWindow.print();
          if (url) URL.revokeObjectURL(url);
        },
        { once: true },
      );
      printWindow.location.href = url;
    } catch (caught) {
      printWindow.close();
      toast.error(
        caught instanceof Error ? caught.message : "Print preview could not be opened.",
      );
    }
  };

  const handleEmail = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    if (!ensureRequiredFields()) return;
    try {
      await downloadQuotationPdf(quotation, company, getAppSettings());
      window.location.href = createQuotationEmailLink(quotation, email.trim());
      setEmailOpen(false);
      toast.success("PDF downloaded. Attach it to the email before sending.");
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Email could not be prepared.",
      );
    }
  };

  const handleWhatsApp = async () => {
    if (!ensureRequiredFields()) return;
    setWorking(true);
    try {
      const doc = await generateQuotationPdf(
        quotation,
        company,
        getAppSettings(),
      );
      const blob = doc.output("blob");
      const file = new File([blob], quotationPdfFilename(quotation), {
        type: "application/pdf",
      });

      if (
        navigator.share &&
        navigator.canShare?.({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: quotation.quotationNumber,
          text: `Shipping quotation ${quotation.quotationNumber}`,
        });
        return;
      }

      await downloadQuotationPdf(quotation, company, getAppSettings());
      window.open(createWhatsAppLink(quotation), "_blank", "noopener,noreferrer");
      toast.success("PDF downloaded. Attach it to your WhatsApp message.");
    } catch (caught) {
      if (caught instanceof Error && caught.name === "AbortError") return;
      toast.error(
        caught instanceof Error
          ? caught.message
          : "WhatsApp sharing could not be prepared.",
      );
    } finally {
      setWorking(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {!compact && (
          <button
            type="button"
            className={buttonClass}
            onClick={handlePreview}
          >
            <Eye size={15} />
            Preview
          </button>
        )}
        {!compact && (
          <button type="button" className={buttonClass} onClick={handlePrint}>
            <Printer size={15} />
            Print
          </button>
        )}
        {compact && (
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            onClick={handlePrint}
            aria-label="Print quotation"
            title="Print quotation"
          >
            <Printer size={15} />
          </button>
        )}
        <button type="button" className={buttonClass} onClick={handleDownload}>
          <Download size={15} />
          {compact ? "PDF" : "Download PDF"}
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => {
            if (ensureRequiredFields()) setEmailOpen(true);
          }}
          aria-label="Share by email"
        >
          <Mail size={15} />
          {!compact && "Email"}
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={handleWhatsApp}
          disabled={working}
          aria-label="Share by WhatsApp"
        >
          <MessageCircle size={15} />
          {!compact && (working ? "Preparing…" : "WhatsApp")}
        </button>
        {!compact && (
          <Link
            href={`/quotations/${quotation.id}/edit`}
            className={buttonClass}
          >
            <Pencil size={15} />
            Edit
          </Link>
        )}
      </div>

      {emailOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-4">
          <form
            onSubmit={handleEmail}
            className="max-h-[calc(100vh-24px)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              Share by email
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your email app will open with a prepared message. Attach the PDF
              that is downloaded first.
            </p>
            <label className="mt-5 block text-sm font-medium text-slate-700">
              Customer email
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="customer@example.com"
              />
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                className={buttonClass}
                onClick={() => setEmailOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#153b62] px-4 text-sm font-semibold text-white hover:bg-[#0f2d4d]"
              >
                <Mail size={15} />
                Prepare email
              </button>
            </div>
          </form>
        </div>
      )}
      {previewOpen && previewSettings && (
        <QuotationPreview
          quotation={quotation}
          company={company}
          settings={previewSettings}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </>
  );
}
