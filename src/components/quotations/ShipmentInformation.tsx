"use client";

import { Plus, Trash2 } from "lucide-react";
import type {
  Quotation,
  ShipmentInformation as ShipmentInfo,
} from "@/types/quotation";

const fieldClass =
  "mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs font-medium text-slate-600">
      {label}
      {required && (
        <span className="ml-1 text-red-600" aria-hidden="true">
          *
        </span>
      )}
      {children}
    </label>
  );
}

function numberOrUndefined(value: string): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export function ShipmentInformation({
  quotation,
  onChange,
}: {
  quotation: Quotation;
  onChange: (quotation: Quotation) => void;
}) {
  const shipment = quotation.shipment;
  const update = (patch: Partial<ShipmentInfo>) =>
    onChange({
      ...quotation,
      shipment: { ...shipment, ...patch },
    });
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-5">
        <h2 className="font-semibold text-slate-900">Shipment information</h2>
        <p className="mt-1 text-xs text-slate-500">
          Shipment fields adapt to the selected {quotation.shipmentType} mode
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {quotation.shipmentType === "FCL" || quotation.shipmentType === "HAZ" ? (
          <>
            <div className="sm:col-span-2 xl:col-span-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-medium text-slate-600">
                  Container types and quantities
                  <span className="ml-1 text-red-600" aria-hidden="true">
                    *
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() =>
                    update({
                      containers: [
                        ...shipment.containers,
                        { type: "", quantity: 1 },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
                >
                  <Plus size={14} />
                  Add container
                </button>
              </div>
              {shipment.containers.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-xs text-slate-500">
                  No container rows yet. Add a type and quantity if applicable.
                </div>
              ) : (
                <div className="space-y-2">
                  {shipment.containers.map((container, index) => (
                    <div className="grid gap-2 sm:flex" key={index}>
                      <input
                        required
                        value={container.type}
                        onChange={(event) =>
                          update({
                            containers: shipment.containers.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, type: event.target.value }
                                : item,
                            ),
                          })
                        }
                        className={fieldClass}
                        placeholder="Container type (e.g. 40 HC)"
                        aria-label={`Container type ${index + 1}`}
                      />
                      <input
                        type="number"
                        required
                        min="1"
                        step="1"
                        value={container.quantity}
                        onChange={(event) =>
                          update({
                            containers: shipment.containers.map((item, itemIndex) =>
                              itemIndex === index
                                ? {
                                    ...item,
                                    quantity: numberOrUndefined(event.target.value) ?? 0,
                                  }
                                : item,
                            ),
                          })
                        }
                        className={`${fieldClass} sm:max-w-28`}
                        placeholder="Qty"
                        aria-label={`Container quantity ${index + 1}`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          update({
                            containers: shipment.containers.filter(
                              (_, itemIndex) => itemIndex !== index,
                            ),
                          })
                        }
                        className="my-1 h-10 rounded-lg px-3 text-slate-400 hover:bg-red-50 hover:text-red-600 sm:h-auto"
                        aria-label={`Remove container ${index + 1}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Field label="Gross weight" required>
              <input
                type="number"
                required
                min="0.01"
                step="any"
                value={shipment.grossWeight ?? ""}
                onChange={(event) =>
                  update({ grossWeight: numberOrUndefined(event.target.value) })
                }
                className={fieldClass}
                placeholder="0.00"
              />
            </Field>
            <Field label="Weight unit">
              <select
                value={shipment.weightUnit}
                onChange={(event) => update({ weightUnit: event.target.value })}
                className={fieldClass}
              >
                <option>KGS</option>
                <option>MT</option>
                <option>LBS</option>
              </select>
            </Field>
          </>
        ) : null}

        {quotation.shipmentType === "LCL" && (
          <>
            <Field label="Number of packages">
              <input
                type="number"
                min="0"
                step="1"
                value={shipment.packages ?? ""}
                onChange={(event) =>
                  update({ packages: numberOrUndefined(event.target.value) })
                }
                className={fieldClass}
              />
            </Field>
            <Field label="Package type">
              <input
                value={shipment.packageType}
                onChange={(event) => update({ packageType: event.target.value })}
                className={fieldClass}
                placeholder="Pallets, cartons…"
              />
            </Field>
            <Field label="Gross weight" required>
              <div className="flex gap-2">
                <input
                  type="number"
                  required
                  min="0.01"
                  step="any"
                  value={shipment.grossWeight ?? ""}
                  onChange={(event) =>
                    update({ grossWeight: numberOrUndefined(event.target.value) })
                  }
                  className={fieldClass}
                  placeholder="0.00"
                />
                <select
                  value={shipment.weightUnit}
                  onChange={(event) => update({ weightUnit: event.target.value })}
                  className="mt-1.5 h-10 rounded-lg border border-slate-200 bg-white px-2 text-sm"
                  aria-label="Weight unit"
                >
                  <option>KGS</option>
                  <option>MT</option>
                </select>
              </div>
            </Field>
            <Field label="Volume (CBM)">
              <input
                type="number"
                min="0"
                step="any"
                value={shipment.volume ?? ""}
                onChange={(event) =>
                  update({ volume: numberOrUndefined(event.target.value) })
                }
                className={fieldClass}
              />
            </Field>
            <Field label="Chargeable W/M">
              <input
                type="number"
                min="0"
                step="any"
                value={shipment.chargeableWeight ?? ""}
                onChange={(event) =>
                  update({
                    chargeableWeight: numberOrUndefined(event.target.value),
                  })
                }
                className={fieldClass}
              />
            </Field>
          </>
        )}

        {quotation.shipmentType === "AIR" && (
          <>
            <Field label="Airport of departure">
              <input
                value={shipment.airportDeparture}
                onChange={(event) =>
                  update({ airportDeparture: event.target.value })
                }
                className={fieldClass}
                placeholder="Origin airport"
              />
            </Field>
            <Field label="Airport of destination">
              <input
                value={shipment.airportDestination}
                onChange={(event) =>
                  update({ airportDestination: event.target.value })
                }
                className={fieldClass}
                placeholder="Destination airport"
              />
            </Field>
            <Field label="Number of packages">
              <input
                type="number"
                min="0"
                step="1"
                value={shipment.packages ?? ""}
                onChange={(event) =>
                  update({ packages: numberOrUndefined(event.target.value) })
                }
                className={fieldClass}
              />
            </Field>
            <Field label="Gross weight" required>
              <input
                type="number"
                required
                min="0.01"
                step="any"
                value={shipment.grossWeight ?? ""}
                onChange={(event) =>
                  update({ grossWeight: numberOrUndefined(event.target.value) })
                }
                className={fieldClass}
              />
            </Field>
            <Field label="Volumetric weight">
              <input
                type="number"
                min="0"
                step="any"
                value={shipment.volume ?? ""}
                onChange={(event) =>
                  update({ volume: numberOrUndefined(event.target.value) })
                }
                className={fieldClass}
              />
            </Field>
            <Field label="Chargeable weight">
              <input
                type="number"
                min="0"
                step="any"
                value={shipment.chargeableWeight ?? ""}
                onChange={(event) =>
                  update({
                    chargeableWeight: numberOrUndefined(event.target.value),
                  })
                }
                className={fieldClass}
              />
            </Field>
            <Field label="Airline">
              <input
                value={shipment.airline}
                onChange={(event) => update({ airline: event.target.value })}
                className={fieldClass}
              />
            </Field>
          </>
        )}

        {quotation.shipmentType !== "AIR" && (
          <>
            <Field label="Shipping line" required>
              <input
                required
                value={shipment.shippingLine}
                onChange={(event) => update({ shippingLine: event.target.value })}
                className={fieldClass}
                placeholder="Shipping line"
              />
            </Field>
            <Field label="Vessel name / information">
              <input
                value={shipment.vessel}
                onChange={(event) => update({ vessel: event.target.value })}
                className={fieldClass}
              />
            </Field>
            <Field label="Vessel date" required>
              <input
                type="date"
                required
                value={shipment.vesselDate}
                onChange={(event) => update({ vesselDate: event.target.value })}
                className={fieldClass}
              />
            </Field>
            <Field label="Port of receipt (POR)" required>
              <input
                required
                value={shipment.por}
                onChange={(event) => update({ por: event.target.value })}
                className={fieldClass}
              />
            </Field>
            <Field label="Port of loading (POL)" required>
              <input
                required
                value={shipment.pol}
                onChange={(event) => update({ pol: event.target.value })}
                className={fieldClass}
              />
            </Field>
            <Field label="Port of discharge (POD)" required>
              <input
                required
                value={shipment.pod}
                onChange={(event) => update({ pod: event.target.value })}
                className={fieldClass}
              />
            </Field>
            <Field label="Routing">
              <input
                value={shipment.routing}
                onChange={(event) => update({ routing: event.target.value })}
                className={fieldClass}
                placeholder="Routing / transshipment"
              />
            </Field>
          </>
        )}

        {quotation.shipmentType === "AIR" && (
          <Field label="Routing">
            <input
              value={shipment.routing}
              onChange={(event) => update({ routing: event.target.value })}
              className={fieldClass}
              placeholder="Routing / transit"
            />
          </Field>
        )}

        {quotation.shipmentType === "HAZ" && (
          <div className="sm:col-span-2 xl:col-span-3">
            <div className="mb-3 rounded-lg bg-orange-50 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-orange-800">
              Hazardous cargo details
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <Field label="UN number">
                <input
                  value={shipment.hazDetails.unNumber}
                  onChange={(event) =>
                    update({
                      hazDetails: {
                        ...shipment.hazDetails,
                        unNumber: event.target.value,
                      },
                    })
                  }
                  className={fieldClass}
                />
              </Field>
              <Field label="IMO class">
                <input
                  value={shipment.hazDetails.imoClass}
                  onChange={(event) =>
                    update({
                      hazDetails: {
                        ...shipment.hazDetails,
                        imoClass: event.target.value,
                      },
                    })
                  }
                  className={fieldClass}
                />
              </Field>
              <Field label="Packing group">
                <input
                  value={shipment.hazDetails.packingGroup}
                  onChange={(event) =>
                    update({
                      hazDetails: {
                        ...shipment.hazDetails,
                        packingGroup: event.target.value,
                      },
                    })
                  }
                  className={fieldClass}
                />
              </Field>
              <Field label="Cargo description">
                <input
                  value={shipment.cargoDescription}
                  onChange={(event) =>
                    update({ cargoDescription: event.target.value })
                  }
                  className={fieldClass}
                />
              </Field>
              <Field label="MSDS availability">
                <select
                  value={shipment.hazDetails.msdsAvailable ? "yes" : "no"}
                  onChange={(event) =>
                    update({
                      hazDetails: {
                        ...shipment.hazDetails,
                        msdsAvailable: event.target.value === "yes",
                      },
                    })
                  }
                  className={fieldClass}
                >
                  <option value="yes">Available</option>
                  <option value="no">Not available</option>
                </select>
              </Field>
              <Field label="Special handling information">
                <input
                  value={shipment.hazDetails.specialHandling}
                  onChange={(event) =>
                    update({
                      hazDetails: {
                        ...shipment.hazDetails,
                        specialHandling: event.target.value,
                      },
                    })
                  }
                  className={fieldClass}
                />
              </Field>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
