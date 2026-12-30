import { useEffect, useMemo, useState } from "react";
import { Formik } from "formik";
import * as Yup from "yup";
import {
  Camera,
  GraduationCap,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { api } from "../../api/client";
import { FormInput, SelectField } from "../../components/ui";
import { pick } from "../../utils/image";
import { confirmAction, errorToast, successToast } from "../../utils/alert";

const createInstructorSchema = Yup.object({
  name: Yup.string().trim().required("Instructor name is required"),
  email: Yup.string()
    .trim()
    .email("Enter a valid email")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  role: Yup.string().trim().optional().nullable(),
  phone: Yup.string().trim().optional().nullable(),
  expertise: Yup.string().trim().optional().nullable(),
  bio: Yup.string().trim().optional().nullable(),
  track: Yup.string().oneOf(["SSC", "HSC", "Admission"]).optional(),
});

const editInstructorSchema = Yup.object({
  name: Yup.string().trim().required("Instructor name is required"),
  email: Yup.string()
    .trim()
    .email("Enter a valid email")
    .optional()
    .nullable(),
  role: Yup.string().trim().optional().nullable(),
  phone: Yup.string().trim().optional().nullable(),
  expertise: Yup.string().trim().optional().nullable(),
  bio: Yup.string().trim().optional().nullable(),
  status: Yup.string().oneOf(["active", "inactive"]).optional(),
  track: Yup.string().oneOf(["SSC", "HSC", "Admission"]).optional(),
});

export function AdminInstructorsPage() {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadInstructors = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/all-instructors");
      const list = res.data?.data ?? res.data ?? [];
      setInstructors(Array.isArray(list) ? list : []);
    } catch {
      setInstructors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInstructors();
  }, []);

  const visibleInstructors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return instructors;
    return instructors.filter(
      (i) =>
        i.name?.toLowerCase().includes(q) ||
        i.email?.toLowerCase().includes(q) ||
        i.expertise?.toLowerCase().includes(q) ||
        i.role?.toLowerCase().includes(q),
    );
  }, [instructors, searchQuery]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (inst) => {
    setEditing(inst);
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      if (editing) {
        const res = await api.patch(`/api/admin/instructors/${editing.id}`, {
          name: values.name.trim(),
          email: values.email?.trim() || null,
          role: values.role?.trim() || null,
          phone: values.phone?.trim() || null,
          expertise: values.expertise?.trim() || null,
          bio: values.bio?.trim() || null,
          status: values.status || "active",
          track: values.track || "HSC",
          photo: values.photo || null,
        });
        const updated = res.data?.data ?? res.data;
        if (updated) {
          setInstructors((prev) =>
            prev.map((i) => (i.id === editing.id ? updated : i)),
          );
        }
        successToast("Instructor updated successfully");
      } else {
        const res = await api.post("/api/admin/instructors", {
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
          role: values.role?.trim() || "Instructor",
          phone: values.phone?.trim() || null,
          expertise: values.expertise?.trim() || null,
          bio: values.bio?.trim() || null,
          track: values.track || "HSC",
          photo: values.photo || null,
        });
        const created = res.data?.data ?? res.data;
        if (created) {
          setInstructors((prev) => [created, ...prev]);
        }
        successToast("Instructor account created");
      }
      setModalOpen(false);
      setEditing(null);
    } catch (err) {
      errorToast(err?.response?.data?.message || "Failed to save instructor.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (inst) => {
    const res = await confirmAction({
      title: "Delete instructor?",
      text: `Remove "${inst.name}" from instructors?`,
      confirmButtonText: "Delete",
    });
    if (!res.isConfirmed) return;
    try {
      await api.delete(`/api/admin/instructors/${inst.id}`);
      setInstructors((prev) => prev.filter((i) => i.id !== inst.id));
      successToast("Instructor deleted");
    } catch (err) {
      errorToast(err?.response?.data?.message || "Failed to delete instructor.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--bd)] bg-[var(--cd)] px-5 py-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            All Instructors
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Create instructor accounts and manage faculty profiles, expertise, and status.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition"
        >
          <Plus className="h-4 w-4" />
          Add Instructor
        </button>
      </div>

      {/* Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FormInput
          type="search"
          icon={Search}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search instructors by name, email, or expertise…"
          containerClassName="w-full max-w-sm"
          className="h-10 rounded-xl"
        />
        <p className="text-xs font-medium text-[var(--mu)]">
          Showing {visibleInstructors.length} of {instructors.length} instructors
        </p>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
          Loading instructors…
        </div>
      ) : visibleInstructors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-12 text-center">
          <GraduationCap className="mx-auto mb-2 h-9 w-9 text-[var(--mu)]" />
          <p className="text-sm font-bold text-[var(--tx)]">
            No instructors found
          </p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            Click &ldquo;Add Instructor&rdquo; to create a new instructor account.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                <th className="px-5 py-3.5">Instructor</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Expertise</th>
                <th className="px-4 py-3.5">Assigned</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bd)]">
              {visibleInstructors.map((inst) => (
                <tr key={inst.id} className="hover:bg-[var(--bg)]/50">
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-[var(--tx)]">{inst.name}</p>
                    <p className="text-xs text-[var(--mu)]">
                      {inst.role || "Instructor"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[var(--mu)] space-y-0.5">
                    <p className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5" />
                      {inst.email || "—"}
                    </p>
                    {inst.phone && (
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5" />
                        {inst.phone}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[var(--tx)]">
                    {inst.expertise || "—"}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[var(--mu)] tabular-nums">
                    {inst._count?.courses ?? 0} courses · {inst._count?.batches ?? 0} batches
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        inst.status === "active"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {inst.status || "active"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(inst)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--bd)] px-2.5 py-1.5 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(inst)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete instructor"
                      >
                        <Trash2 className="h-4 w-4" />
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
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--bd)] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <UserPlus className="h-5 w-5 text-indigo-600" />
                <div>
                  <h2 className="text-base font-bold text-[var(--tx)]">
                    {editing ? "Edit Instructor" : "Create New Instructor"}
                  </h2>
                  <p className="text-xs text-[var(--mu)]">
                    {editing
                      ? "Update faculty profile and status."
                      : "Creates a teacher login account and links an instructor profile."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[var(--mu)] hover:bg-[var(--bg)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <Formik
              enableReinitialize
              initialValues={{
                name: editing?.name || "",
                email: editing?.email || "",
                password: "",
                role: editing?.role || "Instructor",
                phone: editing?.phone || "",
                expertise: editing?.expertise || "",
                bio: editing?.bio || "",
                photo: editing?.photo || "",
                status: editing?.status || "active",
                track: editing?.user?.track || "HSC",
              }}
              validationSchema={
                editing ? editInstructorSchema : createInstructorSchema
              }
              onSubmit={handleSubmit}
            >
              {({ handleSubmit: onFormSubmit, values, setFieldValue }) => (
                <form onSubmit={onFormSubmit} noValidate className="p-6 space-y-4">
                  {/* Photo Upload */}
                  <div className="flex items-center gap-4 rounded-xl border border-[var(--bd)] bg-[var(--bg)] p-3.5">
                    {values.photo ? (
                      <img
                        src={values.photo}
                        alt="Instructor preview"
                        className="h-16 w-16 rounded-full object-cover border-2 border-[var(--bd)] shrink-0"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 shrink-0">
                        <Camera className="h-6 w-6" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xs font-bold text-[var(--tx)]">
                        Instructor Photo (Optional)
                      </p>
                      <p className="text-[11px] text-[var(--mu)]">
                        Upload a square portrait (PNG/JPG). Shown on the homepage faculty slider.
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--ac)] px-3 py-1.5 text-[11px] font-semibold text-white hover:opacity-90">
                          <Camera className="h-3.5 w-3.5" />
                          {values.photo ? "Change Photo" : "Upload Photo"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={pick((dataUrl) => {
                              setFieldValue("photo", dataUrl);
                            })}
                          />
                        </label>
                        {values.photo && (
                          <button
                            type="button"
                            onClick={() => setFieldValue("photo", "")}
                            className="rounded-lg border border-[var(--bd)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--mu)] hover:text-rose-600"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                      name="name"
                      label="Full Name"
                      required
                      placeholder="e.g. Rakib Hasan"
                    />
                    <FormInput
                      name="email"
                      label="Email"
                      type="email"
                      required={!editing}
                      placeholder="instructor@example.com"
                    />
                    {!editing && (
                      <FormInput
                        name="password"
                        label="Login Password"
                        type="password"
                        required
                        placeholder="Min 6 characters"
                      />
                    )}
                    <FormInput
                      name="role"
                      label="Designation (Optional)"
                      placeholder="e.g. Senior ICT Lecturer"
                    />
                    <FormInput
                      name="phone"
                      label="Phone (Optional)"
                      placeholder="017XX-XXXXXX"
                    />
                    <FormInput
                      name="expertise"
                      label="Expertise (Optional)"
                      placeholder="e.g. C Programming, SQL, HTML"
                    />
                    <SelectField
                      name="track"
                      label="Primary Track (Optional)"
                      options={[
                        { value: "SSC", label: "SSC" },
                        { value: "HSC", label: "HSC" },
                        { value: "Admission", label: "Admission" },
                      ]}
                    />
                    {editing && (
                      <SelectField
                        name="status"
                        label="Status"
                        options={[
                          { value: "active", label: "Active" },
                          { value: "inactive", label: "Inactive" },
                        ]}
                      />
                    )}
                  </div>

                  <FormInput
                    as="textarea"
                    name="bio"
                    label="Bio (Optional)"
                    rows={3}
                    placeholder="Short faculty bio..."
                  />

                  <div className="flex justify-end gap-2 border-t border-[var(--bd)] pt-4">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="rounded-xl border border-[var(--bd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-5 py-2 text-xs font-semibold text-white"
                    >
                      {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {editing ? "Save Changes" : "Create Instructor"}
                    </button>
                  </div>
                </form>
              )}
            </Formik>
          </div>
        </div>
      )}
    </div>
  );
}
