"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Save, Trash2 } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/PageHeader";
import { getCompanySettings, saveCompanySettings } from "@/lib/storage/local-storage";
import type { CompanySettings } from "@/types/company";

const fieldClass =
  "mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function readImage(file: File): Promise<string> {
  if (!["image/png", "image/jpeg"].includes(file.type)) {
    return Promise.reject(new Error("Choose a PNG or JPEG image."));
  }
  if (file.size > 1_000_000) {
    return Promise.reject(
      new Error("Images must be smaller than 1 MB to fit browser storage."),
    );
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The selected image could not be read."));
    };
    reader.onerror = () => reject(new Error("The selected image could not be read."));
    reader.readAsDataURL(file);
  });
}

export default function CompanySettingsPage() {
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setSettings(getCompanySettings());
        setError(null);
      } catch (caught) {
        setError(
          caught instanceof Error
            ? caught.message
            : "Company profile could not be loaded.",
        );
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const update = (patch: Partial<CompanySettings>) =>
    setSettings((current) => (current ? { ...current, ...patch } : current));

  const handleImage = async (
    event: React.ChangeEvent<HTMLInputElement>,
    field: "logo" | "signature" | "companyStamp",
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      update({ [field]: await readImage(file) });
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Image could not be loaded.",
      );
    } finally {
      event.target.value = "";
    }
  };

  const save = () => {
    if (!settings) return;
    if (!settings.companyName.trim()) {
      toast.error("Company name is required.");
      return;
    }
    try {
      saveCompanySettings({
        ...settings,
        branches: settings.branches.map((branch) => branch.trim()).filter(Boolean),
      });
      toast.success("Company profile saved in this browser.");
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Company profile could not be saved.",
      );
    }
  };

  const imageField = (
    title: string,
    field: "logo" | "signature" | "companyStamp",
  ) => (
    <div>
      <p className="text-xs font-medium text-slate-600">{title}</p>
      <div className="mt-1.5 flex min-h-24 items-center gap-4 rounded-lg border border-dashed border-slate-300 p-3">
        {settings?.[field] ? (
          <Image
            src={settings[field]}
            alt={title}
            width={144}
            height={72}
            unoptimized
            className="max-h-16 max-w-36 object-contain"
          />
        ) : (
          <span className="flex size-12 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
            <ImagePlus size={20} />
          </span>
        )}
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex h-8 cursor-pointer items-center rounded-md border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Upload PNG/JPEG
            <input
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={(event) => void handleImage(event, field)}
            />
          </label>
          {settings?.[field] && (
            <button
              type="button"
              onClick={() => update({ [field]: "" })}
              className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-red-600 hover:bg-red-50"
            >
              <Trash2 size={13} />
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader
        eyebrow="Branding"
        title="Company profile"
        description="These details are applied to the header and footer of every generated quotation PDF."
        actions={
          <button
            type="button"
            onClick={save}
            disabled={!settings}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#153b62] px-4 text-sm font-semibold text-white hover:bg-[#0f2d4d] disabled:opacity-50"
          >
            <Save size={16} />
            Save profile
          </button>
        }
      />

      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {!settings ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading company profile…
        </div>
      ) : (
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">Company header</h2>
            <p className="mt-1 text-xs text-slate-500">
              Shown above the quotation heading.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <label className="text-xs font-medium text-slate-600">
                Company name
                <input
                  value={settings.companyName}
                  onChange={(event) => update({ companyName: event.target.value })}
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Address line 1
                <input
                  value={settings.addressLine1}
                  onChange={(event) =>
                    update({ addressLine1: event.target.value })
                  }
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Address line 2
                <input
                  value={settings.addressLine2}
                  onChange={(event) =>
                    update({ addressLine2: event.target.value })
                  }
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                City
                <input
                  value={settings.city}
                  onChange={(event) => update({ city: event.target.value })}
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                PIN code
                <input
                  value={settings.pinCode}
                  onChange={(event) => update({ pinCode: event.target.value })}
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Mobile number
                <input
                  value={settings.mobile}
                  onChange={(event) => update({ mobile: event.target.value })}
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Email address
                <input
                  type="email"
                  value={settings.email}
                  onChange={(event) => update({ email: event.target.value })}
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Website
                <input
                  value={settings.website}
                  onChange={(event) => update({ website: event.target.value })}
                  className={fieldClass}
                  placeholder="https://"
                />
              </label>
              <div>{imageField("Company logo", "logo")}</div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">Company footer</h2>
            <p className="mt-1 text-xs text-slate-500">
              Printed on the final page of each quotation PDF.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <label className="text-xs font-medium text-slate-600">
                Footer company name
                <input
                  value={settings.footerName}
                  onChange={(event) => update({ footerName: event.target.value })}
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Head office
                <input
                  value={settings.headOffice}
                  onChange={(event) => update({ headOffice: event.target.value })}
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Branch locations (comma separated)
                <input
                  value={settings.branches.join(", ")}
                  onChange={(event) =>
                    update({ branches: event.target.value.split(",") })
                  }
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Authorized person
                <input
                  value={settings.authorizedPerson}
                  onChange={(event) =>
                    update({ authorizedPerson: event.target.value })
                  }
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Designation
                <input
                  value={settings.designation}
                  onChange={(event) =>
                    update({ designation: event.target.value })
                  }
                  className={fieldClass}
                />
              </label>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {imageField("Authorized signature", "signature")}
              {imageField("Company stamp", "companyStamp")}
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={save}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#153b62] px-4 text-sm font-semibold text-white hover:bg-[#0f2d4d]"
            >
              <Save size={16} />
              Save company profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
