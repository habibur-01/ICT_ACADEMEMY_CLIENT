import { useState } from "react";
import { Loader2, Pencil, Plus, Tag, Trash2, X } from "lucide-react";
import { useAdminCoupons } from "../../hooks/admin/useAdminCoupons";
import { FormInput, SelectField } from "../../components/ui";
import { confirmAction } from "../../utils/alert";

const toDateInput = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toISOString().slice(0, 10) : "";
};

const EMPTY_FORM = {
  code: "",
  discount_type: "percentage",
  discount_value: "15",
  min_order_amount: "0",
  usage_limit: "100",
  starts_at: "",
  expires_at: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
  status: "active",
};

export function AdminCouponsPage() {
  const { couponsQuery, createCoupon, updateCoupon, deleteCoupon } =
    useAdminCoupons();

  const coupons = Array.isArray(couponsQuery.data) ? couponsQuery.data : [];

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (coupon) => {
    setEditing(coupon);
    setForm({
      code: coupon.code || "",
      discount_type: coupon.discount_type || "percentage",
      discount_value: String(coupon.discount_value ?? 15),
      min_order_amount: String(coupon.min_order_amount ?? 0),
      usage_limit: coupon.usage_limit === null ? "" : String(coupon.usage_limit),
      starts_at: toDateInput(coupon.starts_at),
      expires_at: toDateInput(coupon.expires_at),
      status: coupon.status || "active",
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanCode = form.code.trim().toUpperCase().replace(/\s+/g, "");
    if (!cleanCode) return;

    const payload = {
      code: cleanCode,
      discount_type: form.discount_type,
      discount_value: Math.max(1, Math.round(Number(form.discount_value) || 1)),
      min_order_amount: Math.max(
        0,
        Math.round(Number(form.min_order_amount) || 0)
      ),
      usage_limit:
        form.usage_limit === "" ? null : Math.max(1, Number(form.usage_limit)),
      starts_at: form.starts_at || null,
      expires_at: form.expires_at || null,
      status: form.status,
    };

    if (editing) {
      updateCoupon.mutate(
        { id: editing.id, data: payload },
        {
          onSuccess: () => {
            setModalOpen(false);
            setEditing(null);
          },
        }
      );
    } else {
      createCoupon.mutate(payload, {
        onSuccess: () => {
          setModalOpen(false);
        },
      });
    }
  };

  const handleToggleStatus = (coupon) => {
    const nextStatus = coupon.status === "active" ? "inactive" : "active";
    updateCoupon.mutate({
      id: coupon.id,
      data: { status: nextStatus },
    });
  };

  const handleDelete = async (coupon) => {
    const res = await confirmAction({
      title: `Delete coupon "${coupon.code}"?`,
      text: "This coupon will no longer be usable at checkout.",
      confirmButtonText: "Delete",
    });
    if (res.isConfirmed) {
      deleteCoupon.mutate(coupon.id);
    }
  };

  const isSaving = createCoupon.isPending || updateCoupon.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Coupons & Promo Codes
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Create percentage or fixed-amount discount codes applied directly in
            student checkout.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Coupon
        </button>
      </div>

      {couponsQuery.isLoading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
          Loading coupons…
        </div>
      ) : coupons.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
          <Tag className="mx-auto mb-2 h-8 w-8 text-[var(--mu)]" />
          <p className="text-sm font-semibold text-[var(--tx)]">
            No promo codes created yet
          </p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            Create a promo code like ICT15 for festival or admission discounts.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                <th className="px-5 py-3.5">Code</th>
                <th className="px-4 py-3.5">Discount</th>
                <th className="px-4 py-3.5">Min Order</th>
                <th className="px-4 py-3.5">Usage</th>
                <th className="px-4 py-3.5">Validity</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bd)]">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--bg)]/50">
                  <td className="px-5 py-3.5 font-mono font-bold text-[var(--tx)]">
                    {c.code}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[var(--ok)] tabular-nums">
                    {c.discount_type === "percentage"
                      ? `${c.discount_value}%`
                      : `৳${Number(c.discount_value || 0).toLocaleString()}`}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[var(--tx)] tabular-nums">
                    ৳{Number(c.min_order_amount || 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[var(--mu)] tabular-nums">
                    {c.used_count ?? 0} / {c.usage_limit ?? "∞"}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[var(--mu)] tabular-nums">
                    {c.starts_at || c.expires_at
                      ? `${toDateInput(c.starts_at) || "Now"} → ${toDateInput(c.expires_at) || "No expiry"}`
                      : "No expiry"}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(c)}
                      disabled={updateCoupon.isPending}
                      className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        c.status === "active"
                          ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]"
                          : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"
                      }`}
                    >
                      {c.status}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        aria-label="Edit coupon"
                        className="rounded-lg p-1.5 text-[var(--mu)] hover:bg-[var(--bg)] hover:text-[var(--tx)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        disabled={deleteCoupon.isPending}
                        aria-label="Delete coupon"
                        className="rounded-lg p-1.5 text-[var(--mu)] hover:bg-[var(--pr)]/10 hover:text-[var(--pr)] disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setModalOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--bd)] px-5 py-4">
              <h3 className="text-base font-bold text-[var(--tx)]">
                {editing ? `Edit Coupon ${editing.code}` : "Create Promo Coupon"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-[var(--mu)] hover:text-[var(--tx)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 p-5">
              <div className="grid grid-cols-2 gap-3">
                <FormInput
                  label="Code"
                  required
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }
                  placeholder="ICT15"
                  className="font-mono uppercase"
                />
                <SelectField
                  label="Status"
                  value={form.status}
                  onChange={(val) => setForm({ ...form, status: val })}
                  options={[
                    { value: "active", label: "Active" },
                    { value: "inactive", label: "Inactive" },
                  ]}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <SelectField
                  label="Discount Type"
                  value={form.discount_type}
                  onChange={(val) => setForm({ ...form, discount_type: val })}
                  options={[
                    { value: "percentage", label: "Percentage (%)" },
                    { value: "fixed", label: "Fixed (৳)" },
                  ]}
                />
                <FormInput
                  label="Discount Value"
                  type="number"
                  min={1}
                  max={form.discount_type === "percentage" ? 100 : 500000}
                  required
                  value={form.discount_value}
                  onChange={(e) =>
                    setForm({ ...form, discount_value: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FormInput
                  label="Min Order (৳)"
                  type="number"
                  min={0}
                  value={form.min_order_amount}
                  onChange={(e) =>
                    setForm({ ...form, min_order_amount: e.target.value })
                  }
                />
                <FormInput
                  label="Usage Limit (Optional)"
                  type="number"
                  min={1}
                  placeholder="Unlimited"
                  value={form.usage_limit}
                  onChange={(e) =>
                    setForm({ ...form, usage_limit: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FormInput
                  label="Start Date (Optional)"
                  type="date"
                  value={form.starts_at}
                  onChange={(e) =>
                    setForm({ ...form, starts_at: e.target.value })
                  }
                />
                <FormInput
                  label="Expiry Date (Optional)"
                  type="date"
                  value={form.expires_at}
                  onChange={(e) =>
                    setForm({ ...form, expires_at: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[var(--bd)] bg-[var(--bg)] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-lg bg-[var(--pr)] px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
              >
                {isSaving
                  ? "Saving..."
                  : editing
                    ? "Save Changes"
                    : "Create Coupon"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
