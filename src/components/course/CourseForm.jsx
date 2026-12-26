import { useRef } from "react";
import { Formik } from "formik";
import {
  BookOpen,
  ImagePlus,
  Upload,
  X,
  Banknote,
  Clock,
  FileText,
  CheckCircle2,
  Tag,
  CalendarDays,
  Sparkles,
} from "lucide-react";

import { courseSchema } from "../../utils/validation";
import { pick } from "../../utils/image";
import { FormInput, SelectField } from "../ui";

const defaultValues = {
  title: "",
  level: "ssc",
  price: "",
  old: "",
  about: "",
  minutes: "10",
  pass: "40",
  category_id: "",
  delivery_mode: "recorded",
  live_classes_per_week: "3",
  image: "",
};

export default function CourseForm({
  initialData = null,
  categories = [],
  onSubmit,
  onCancel,
  isPending = false,
  inModal = false,
}) {
  const fileRef = useRef(null);
  const isEdit = Boolean(initialData);

  const initialValues = initialData
    ? {
        title: initialData.title || "",
        level: initialData.level || "ssc",
        price: initialData.price ?? "",
        old: initialData.old ?? "",
        about: initialData.about || "",
        minutes: initialData.minutes ?? "10",
        pass: initialData.pass ?? "40",
        category_id: initialData.category_id ?? initialData.category?.id ?? "",
        delivery_mode: initialData.delivery_mode || "recorded",
        live_classes_per_week: initialData.live_classes_per_week ?? "3",
        image: initialData.image || "",
      }
    : defaultValues;

  return (
    <Formik
      initialValues={initialValues}
      enableReinitialize
      validationSchema={courseSchema}
      onSubmit={(values, { resetForm }) => {
        const payload = {
          title: values.title.trim(),
          level: values.level,
          price: Math.round(Number(values.price)),
          old:
            values.old !== "" && values.old !== null && values.old !== undefined
              ? Math.round(Number(values.old))
              : null,
          about: (values.about || "").trim(),
          minutes: values.minutes ? Number(values.minutes) : 10,
          pass: values.pass ? Number(values.pass) : 40,
          delivery_mode: values.delivery_mode || "recorded",
          live_classes_per_week: values.live_classes_per_week
            ? Number(values.live_classes_per_week)
            : 3,
          image: values.image || "",
          category_id: values.category_id ? Number(values.category_id) : null,
        };

        if (!isEdit && payload.category_id === null) {
          delete payload.category_id;
        }
        if (!isEdit && payload.old === null) {
          delete payload.old;
        }

        onSubmit(payload, {
          onSuccess: () => {
            if (!isEdit) resetForm();
          },
        });
      }}
    >
      {({ values, handleSubmit, setFieldValue, resetForm }) => {
        const levelOptions = [
          { value: "ssc", label: "SSC" },
          { value: "hsc", label: "HSC" },
          { value: "adm", label: "Admission" },
        ];

        const categoryOptions = [
          { value: "", label: "Select Category (Optional)" },
          ...categories.map((cat) => ({
            value: cat.id,
            label: cat.name,
          })),
        ];

        const deliveryModeOptions = [
          { value: "recorded", label: "Recorded" },
          { value: "live", label: "Live" },
          { value: "mixed", label: "Mixed (Live + Recorded)" },
        ];

        const priceNum = Number(values.price);
        const isFree = values.price !== "" && Number.isFinite(priceNum) && priceNum === 0;

        const detailsCard = (
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
            <div className="mb-5 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <BookOpen size={18} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800">
                  Course Details
                </h4>
                <p className="text-xs text-slate-500">
                  Core title, academic level, and category
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FormInput
                  name="title"
                  label="Course Title"
                  placeholder="e.g. HSC ICT Regular Batch"
                  icon={BookOpen}
                />
              </div>

              <SelectField
                name="level"
                label="Course Level"
                options={levelOptions}
              />

              <SelectField
                name="category_id"
                label="Category (Optional)"
                options={categoryOptions}
                searchable
                searchPlaceholder="Search category..."
              />

              <div className="sm:col-span-2">
                <FormInput
                  as="textarea"
                  name="about"
                  label="Course Description (Optional)"
                  rows={4}
                  placeholder="Write a short overview of what students will learn..."
                  className="resize-none"
                />
              </div>
            </div>
          </section>
        );

        const deliveryExamCard = (
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
            <div className="mb-5 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Clock size={18} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800">
                  Delivery & Exam Settings
                </h4>
                <p className="text-xs text-slate-500">
                  Choose live or recorded format and default exam rules
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SelectField
                name="delivery_mode"
                label="Delivery Mode"
                options={deliveryModeOptions}
              />

              {["live", "mixed"].includes(values.delivery_mode) ? (
                <FormInput
                  name="live_classes_per_week"
                  label="Live Classes / Week (Optional)"
                  placeholder="3"
                  icon={CalendarDays}
                  type="number"
                />
              ) : (
                <div className="hidden sm:block" />
              )}

              <FormInput
                name="minutes"
                label="Exam Duration (Minutes, Optional)"
                placeholder="10"
                icon={Clock}
                type="number"
              />

              <FormInput
                name="pass"
                label="Pass Mark (%, Optional)"
                placeholder="40"
                icon={CheckCircle2}
                type="number"
              />
            </div>
          </section>
        );

        const pricingCard = (
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Banknote size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Pricing</h4>
                  <p className="text-xs text-slate-500">Set 0 for free course</p>
                </div>
              </div>
              {isFree && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600">
                  FREE
                </span>
              )}
            </div>

            <div className="space-y-4">
              <FormInput
                name="price"
                label="Course Price (BDT)"
                placeholder="e.g. 1500 or 0 for Free"
                icon={Banknote}
                type="number"
              />

              <FormInput
                name="old"
                label="Regular / Old Price (Optional)"
                placeholder="Strike-through price"
                icon={Tag}
                type="number"
              />
            </div>
          </section>
        );

        const thumbnailCard = (
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <ImagePlus size={18} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800">
                  Thumbnail{" "}
                  <span className="text-xs font-medium text-slate-400">
                    (Optional)
                  </span>
                </h4>
                <p className="text-xs text-slate-500">Recommended 16:9 image</p>
              </div>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={pick((image) => setFieldValue("image", image))}
            />

            {values.image ? (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <img
                  src={values.image}
                  alt="Course preview"
                  className="aspect-video w-full rounded-lg object-cover"
                />
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-emerald-600">
                    Thumbnail ready
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setFieldValue("image", "");
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50"
                  >
                    <X size={13} />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="group flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-7 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40"
              >
                <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 transition group-hover:scale-105">
                  <Upload size={20} />
                </div>
                <p className="text-xs font-bold text-slate-700">
                  Click to upload image
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  PNG, JPG, or WEBP
                </p>
              </button>
            )}
          </section>
        );

        const actionsBar = (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              disabled={isPending}
              onClick={() => {
                resetForm();
                onCancel?.();
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  {isEdit ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  {isEdit ? "Update Course" : "Publish Course"}
                </>
              )}
            </button>
          </div>
        );

        if (inModal) {
          return (
            <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
              {detailsCard}
              {pricingCard}
              {deliveryExamCard}
              {thumbnailCard}
              <div className="border-t border-slate-100 pt-4">{actionsBar}</div>
            </form>
          );
        }

        return (
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                {detailsCard}
                {deliveryExamCard}
              </div>
              <div className="space-y-6">
                {pricingCard}
                {thumbnailCard}
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Level</span>
                    <span className="font-bold uppercase text-slate-800">
                      {values.level}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Mode</span>
                    <span className="font-bold capitalize text-slate-800">
                      {values.delivery_mode}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Price</span>
                    <span className="font-bold text-slate-800">
                      {isFree
                        ? "Free"
                        : values.price
                          ? `৳${Number(values.price).toLocaleString()}`
                          : "—"}
                    </span>
                  </div>
                  <div className="border-t border-slate-100 pt-4">
                    {actionsBar}
                  </div>
                </section>
              </div>
            </div>
          </form>
        );
      }}
    </Formik>
  );
}
