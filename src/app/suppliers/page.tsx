"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Truck,
  Edit2,
  Trash2,
  RefreshCw,
  X,
  AlertTriangle,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Building2,
} from "lucide-react";

import type { ISupplier } from "@/types";

type SupplierForm = {
  name: string;
  code: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
  paymentTerms: string;
  notes: string;
};

const EMPTY_FORM: SupplierForm = {
  name: "",
  code: "",
  contactPerson: "",
  email: "",
  phone: "",
  address: "",
  taxId: "",
  paymentTerms: "Net 30",
  notes: "",
};

const PAYMENT_TERMS = [
  "Net 7",
  "Net 15",
  "Net 30",
  "Net 60",
  "Cash on Delivery",
  "Advance Payment",
  "Weekly",
  "Monthly",
];

async function fetchSuppliers(): Promise<ISupplier[]> {
  const response = await fetch("/api/suppliers");

  if (!response.ok) {
    throw new Error("Failed to fetch suppliers.");
  }

  const data = await response.json();

  return Array.isArray(data.suppliers) ? data.suppliers : [];
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<ISupplier | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [form, setForm] = useState<SupplierForm>(EMPTY_FORM);

  // Fetch suppliers for initial load and subsequent refreshes.
  const load = useCallback(async () => {
    setIsLoading(true);
    setPageError(null);

    try {
      const data = await fetchSuppliers();
      setSuppliers(data);
    } catch (error: unknown) {
      console.error("Failed to load suppliers:", error);
      setPageError(
        error instanceof Error
          ? error.message
          : "Unable to load suppliers."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial API request. The cancellation flag prevents updates after unmount.
  useEffect(() => {
    let cancelled = false;

    async function initializeSuppliers() {
      try {
        const data = await fetchSuppliers();

        if (!cancelled) {
          setSuppliers(data);
          setPageError(null);
        }
      } catch (error: unknown) {
        console.error("Failed to load suppliers:", error);

        if (!cancelled) {
          setPageError(
            error instanceof Error
              ? error.message
              : "Unable to load suppliers."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void initializeSuppliers();

    return () => {
      cancelled = true;
    };
  }, []);

  // Open the form for creating a supplier.
  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setErrorMsg(null);
    setShowModal(true);
  };

  // Open the form with existing supplier data.
  const openEdit = (supplier: ISupplier) => {
    setEditing(supplier);

    setForm({
      name: supplier.name ?? "",
      code: supplier.code ?? "",
      contactPerson: supplier.contactPerson ?? "",
      email: supplier.email ?? "",
      phone: supplier.phone ?? "",
      address: supplier.address ?? "",
      taxId: supplier.taxId ?? "",
      paymentTerms: supplier.paymentTerms || "Net 30",
      notes: supplier.notes ?? "",
    });

    setErrorMsg(null);
    setShowModal(true);
  };

  // Update a single form field.
  const updateForm = (field: keyof SupplierForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Create or update a supplier.
  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanedForm: SupplierForm = {
      ...form,
      name: form.name.trim(),
      code: form.code.trim(),
      contactPerson: form.contactPerson.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      taxId: form.taxId.trim(),
      notes: form.notes.trim(),
    };

    if (
      !cleanedForm.name ||
      !cleanedForm.code ||
      !cleanedForm.contactPerson ||
      !cleanedForm.email ||
      !cleanedForm.phone
    ) {
      setErrorMsg(
        "Name, Code, Contact Person, Email and Phone are required."
      );
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);

    try {
      const url = editing
        ? `/api/suppliers/${editing._id}`
        : "/api/suppliers";

      const method = editing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(cleanedForm),
      });

      if (!response.ok) {
        let message = "Failed to save supplier.";

        try {
          const data = await response.json();
          message = data.error || data.message || message;
        } catch {
          // Keep the default message if the response isn't JSON.
        }

        throw new Error(message);
      }

      setShowModal(false);
      setEditing(null);
      setForm({ ...EMPTY_FORM });

      await load();
    } catch (error: unknown) {
      console.error("Failed to save supplier:", error);

      setErrorMsg(
        error instanceof Error ? error.message : "Failed to save supplier."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Delete a supplier.
  const handleDelete = async (id: string, name: string) => {
    const confirmed = window.confirm(
      `Remove supplier "${name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/suppliers/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        let message = "Failed to delete supplier.";

        try {
          const data = await response.json();
          message = data.error || data.message || message;
        } catch {
          // Use the default error message.
        }

        throw new Error(message);
      }

      await load();
    } catch (error: unknown) {
      console.error("Failed to delete supplier:", error);

      setPageError(
        error instanceof Error ? error.message : "Failed to delete supplier."
      );
    }
  };

  // Search by supplier name, code, contact person, email, or phone.
  const query = search.trim().toLowerCase();

  const filtered = suppliers.filter((supplier) => {
    return (
      (supplier.name ?? "").toLowerCase().includes(query) ||
      (supplier.code ?? "").toLowerCase().includes(query) ||
      (supplier.contactPerson ?? "").toLowerCase().includes(query) ||
      (supplier.email ?? "").toLowerCase().includes(query) ||
      (supplier.phone ?? "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-black text-white">
              <Truck className="h-5 w-5 text-emerald-400" />
              SUPPLIER MANAGEMENT
            </h1>

            <p className="mt-1 text-xs text-slate-400">
              Manage vendors, distributors, and their payment terms for
              procurement.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void load()}
              disabled={isLoading}
              aria-label="Refresh suppliers"
              title="Refresh suppliers"
              className="rounded-xl border border-slate-800 bg-slate-900 p-2.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={openAdd}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" />
              Add Supplier
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search suppliers by name, code, or contact..."
            aria-label="Search suppliers"
            className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pl-10 pr-4 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </div>

        {/* API error */}
        {pageError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-rose-800 bg-rose-950/70 p-3 text-sm text-rose-200"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{pageError}</span>
            </div>

            <button
              type="button"
              onClick={() => void load()}
              className="shrink-0 font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Supplier Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {isLoading ? (
            <div className="col-span-full py-12 text-center text-sm text-slate-500">
              Loading suppliers...
            </div>
          ) : filtered.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-slate-500">
              {search
                ? "No suppliers match your search."
                : "No suppliers found. Add your first supplier to get started."}
            </div>
          ) : (
            filtered.map((supplier) => (
              <div
                key={supplier._id}
                className="group flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 transition-all hover:border-slate-700"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <span className="mb-2 inline-block rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                      {supplier.code}
                    </span>

                    <h3 className="text-sm font-bold leading-snug text-white">
                      {supplier.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 opacity-80 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => openEdit(supplier)}
                      aria-label={`Edit ${supplier.name}`}
                      title="Edit supplier"
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-emerald-400"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void handleDelete(
                          String(supplier._id),
                          supplier.name
                        )
                      }
                      aria-label={`Delete ${supplier.name}`}
                      title="Delete supplier"
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Contact Details */}
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    <span>{supplier.contactPerson}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-400">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    <span className="truncate">{supplier.email}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-400">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    <span>{supplier.phone}</span>
                  </div>

                  {supplier.address && (
                    <div className="flex items-center gap-2 text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="line-clamp-1">{supplier.address}</span>
                    </div>
                  )}

                  {supplier.taxId && (
                    <div className="text-slate-500">
                      Tax ID: {supplier.taxId}
                    </div>
                  )}
                </div>

                {/* Payment Terms */}
                <div className="mt-1 flex items-center justify-between border-t border-slate-800 pt-3 text-[11px]">
                  <span className="flex items-center gap-1 text-slate-500">
                    <CreditCard className="h-3 w-3" />
                    Terms:
                  </span>

                  <span className="font-semibold text-amber-400">
                    {supplier.paymentTerms || "Net 30"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 p-4">
              <h3 className="text-sm font-black text-white">
                {editing ? "EDIT SUPPLIER" : "NEW SUPPLIER"}
              </h3>

              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setErrorMsg(null);
                }}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="space-y-4 p-5 text-xs">
              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-rose-800 bg-rose-950/80 p-3 text-rose-200"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {/* Company Name */}
                <div className="col-span-2">
                  <label
                    htmlFor="supplier-name"
                    className="mb-1 block font-semibold text-slate-300"
                  >
                    Supplier Company Name *
                  </label>

                  <input
                    id="supplier-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(event) =>
                      updateForm("name", event.target.value)
                    }
                    placeholder="e.g. Coca-Cola Bottling Co."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Supplier Code */}
                <div>
                  <label
                    htmlFor="supplier-code"
                    className="mb-1 block font-semibold text-slate-300"
                  >
                    Code / Prefix *
                  </label>

                  <input
                    id="supplier-code"
                    type="text"
                    required
                    value={form.code}
                    onChange={(event) =>
                      updateForm("code", event.target.value)
                    }
                    placeholder="SUP-COCACOLA"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono uppercase text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Payment Terms */}
                <div>
                  <label
                    htmlFor="supplier-payment-terms"
                    className="mb-1 block font-semibold text-slate-300"
                  >
                    Payment Terms
                  </label>

                  <select
                    id="supplier-payment-terms"
                    value={form.paymentTerms}
                    onChange={(event) =>
                      updateForm("paymentTerms", event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  >
                    {PAYMENT_TERMS.map((term) => (
                      <option key={term} value={term}>
                        {term}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Contact Person */}
                <div>
                  <label
                    htmlFor="supplier-contact"
                    className="mb-1 block font-semibold text-slate-300"
                  >
                    Contact Person *
                  </label>

                  <input
                    id="supplier-contact"
                    type="text"
                    required
                    value={form.contactPerson}
                    onChange={(event) =>
                      updateForm("contactPerson", event.target.value)
                    }
                    placeholder="e.g. David Miller"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="supplier-phone"
                    className="mb-1 block font-semibold text-slate-300"
                  >
                    Phone *
                  </label>

                  <input
                    id="supplier-phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(event) =>
                      updateForm("phone", event.target.value)
                    }
                    placeholder="+92 300 1234567"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Email */}
                <div className="col-span-2">
                  <label
                    htmlFor="supplier-email"
                    className="mb-1 block font-semibold text-slate-300"
                  >
                    Email Address *
                  </label>

                  <input
                    id="supplier-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(event) =>
                      updateForm("email", event.target.value)
                    }
                    placeholder="orders@supplier.com"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Address */}
                <div className="col-span-2">
                  <label
                    htmlFor="supplier-address"
                    className="mb-1 block font-semibold text-slate-300"
                  >
                    Address
                  </label>

                  <input
                    id="supplier-address"
                    type="text"
                    value={form.address}
                    onChange={(event) =>
                      updateForm("address", event.target.value)
                    }
                    placeholder="Street, City, State"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Tax ID */}
                <div>
                  <label
                    htmlFor="supplier-tax-id"
                    className="mb-1 block font-semibold text-slate-300"
                  >
                    GST / Tax ID
                  </label>

                  <input
                    id="supplier-tax-id"
                    type="text"
                    value={form.taxId}
                    onChange={(event) =>
                      updateForm("taxId", event.target.value)
                    }
                    placeholder="TAX-XXXXX"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label
                    htmlFor="supplier-notes"
                    className="mb-1 block font-semibold text-slate-300"
                  >
                    Notes
                  </label>

                  <input
                    id="supplier-notes"
                    type="text"
                    value={form.notes}
                    onChange={(event) =>
                      updateForm("notes", event.target.value)
                    }
                    placeholder="Optional remarks..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setErrorMsg(null);
                  }}
                  disabled={isSaving}
                  className="rounded-xl bg-slate-800 px-4 py-2 text-slate-300 transition-colors hover:bg-slate-700 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-xl bg-emerald-500 px-5 py-2 font-black text-slate-950 shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving..."
                    : editing
                      ? "Update Supplier"
                      : "Create Supplier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}