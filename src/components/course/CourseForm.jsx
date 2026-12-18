import { useRef } from "react";
import { Formik } from "formik";
import {
  BookOpen,
  ImagePlus,
  Upload,
  X,
  IndianRupee,
  UserRound,
  Clock,
  FileText,
  GraduationCap,
  CheckCircle2,
} from "lucide-react";

import { courseSchema } from "../../utils/validation";
import { pick } from "../../utils/image";

const initialValues = {
  title: "",
  level: "ssc",
  price: "",
  teacher: "",
  about: "",
  minutes: "10",
  pass: "40",
  image: "",
};

export default function CourseForm({ onSubmit, isPending }) {
  const fileRef = useRef(null);

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={courseSchema}
      onSubmit={(values, { resetForm }) => {
        onSubmit(values, {
          onSuccess: () => resetForm(),
        });
      }}
    >
      {({
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        handleSubmit,
        setFieldValue,
      }) => {
        const fields = [
          {
            name: "title",
            label: "Course Title",
            placeholder: "e.g. Complete Physics Course",
            icon: BookOpen,
          },
          {
            name: "price",
            label: "Course Price",
            placeholder: "Enter price in BDT",
            icon: IndianRupee,
            type: "number",
          },
          {
            name: "teacher",
            label: "Instructor",
            placeholder: "Enter instructor name",
            icon: UserRound,
          },
          {
            name: "minutes",
            label: "Exam Duration",
            placeholder: "Minutes",
            icon: Clock,
            type: "number",
          },
          {
            name: "pass",
            label: "Pass Mark",
            placeholder: "Percentage",
            icon: CheckCircle2,
            type: "number",
          },
        ];

        const Field = ({
          name,
          label,
          placeholder,
          icon: Icon,
          type = "text",
        }) => (
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">
              {label}
            </label>

            <div className="relative">
              <Icon
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type={type}
                name={name}
                placeholder={placeholder}
                value={values[name]}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`h-12 w-full rounded-xl border bg-slate-50 pl-11! pr-4 text-sm leading-normal text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 ${
                  touched[name] && errors[name]
                    ? "border-red-400 focus:ring-red-100"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"
                }`}
              />
            </div>

            {touched[name] && errors[name] && (
              <p className="text-xs font-medium text-red-500">{errors[name]}</p>
            )}
          </div>
        );

        return (
          <form onSubmit={handleSubmit} noValidate>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {/* Header */}
              <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white px-6 py-6 sm:px-8">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                    <GraduationCap size={25} />
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-slate-800">
                      Add New Course
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Create and publish a new course for students.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-7 p-6 sm:p-8">
                {/* Basic Information */}
                <section>
                  <div className="mb-5 flex items-center gap-2">
                    <BookOpen size={18} className="text-indigo-600" />
                    <h4 className="font-bold text-slate-800">
                      Basic Information
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {fields.slice(0, 2).map((field) => (
                      <Field key={field.name} {...field} />
                    ))}

                    <Field {...fields[2]} />

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">
                        Course Level
                      </label>

                      <select
                        name="level"
                        value={values.level}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                      >
                        <option value="ssc">SSC</option>
                        <option value="hsc">HSC</option>
                        <option value="adm">Admission</option>
                      </select>
                    </div>
                  </div>
                </section>

                {/* Course Description */}
                <section>
                  <div className="mb-5 flex items-center gap-2">
                    <FileText size={18} className="text-indigo-600" />
                    <h4 className="font-bold text-slate-800">
                      Course Description
                    </h4>
                  </div>

                  <textarea
                    name="about"
                    rows={4}
                    placeholder="Write a short description about this course..."
                    value={values.about}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />

                  {touched.about && errors.about && (
                    <p className="mt-1 text-xs text-red-500">{errors.about}</p>
                  )}
                </section>

                {/* Exam Settings */}
                <section>
                  <div className="mb-5 flex items-center gap-2">
                    <Clock size={18} className="text-indigo-600" />
                    <h4 className="font-bold text-slate-800">Exam Settings</h4>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {fields.slice(3).map((field) => (
                      <Field key={field.name} {...field} />
                    ))}
                  </div>
                </section>

                {/* Image Upload */}
                <section>
                  <div className="mb-5 flex items-center gap-2">
                    <ImagePlus size={18} className="text-indigo-600" />
                    <h4 className="font-bold text-slate-800">
                      Course Thumbnail
                    </h4>
                  </div>

                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={pick((image) => setFieldValue("image", image))}
                  />

                  {values.image ? (
                    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-3">
                      <img
                        src={values.image}
                        alt="Course preview"
                        className="h-52 w-full rounded-xl object-cover"
                      />

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-700">
                            Course thumbnail
                          </p>
                          <p className="text-xs text-emerald-600">
                            Image uploaded successfully
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setFieldValue("image", "");
                            if (fileRef.current) {
                              fileRef.current.value = "";
                            }
                          }}
                          className="flex shrink-0 items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                        >
                          <X size={15} />
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="group flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50! px-5 py-10! text-center transition hover:border-indigo-400 hover:bg-indigo-50/50"
                    >
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 transition group-hover:scale-110">
                        <Upload size={25} />
                      </div>

                      <p className="text-sm font-bold text-slate-700">
                        Click to upload course image
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        PNG, JPG or WEBP (Recommended 16:9)
                      </p>
                    </button>
                  )}
                </section>

                {/* Submit */}
                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-900! transition bg-slate-100! hover:bg-slate-50"
                    disabled={isPending}
                    onClick={() => {
                      // Reset handled through resetForm
                      resetForm();
                    }}
                  >
                    Course Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isPending ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Creating Course...
                      </>
                    ) : (
                      <>
                        <BookOpen size={17} />
                        Create Course
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        );
      }}
    </Formik>
  );
}
