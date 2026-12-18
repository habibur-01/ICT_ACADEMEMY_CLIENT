
import { Formik } from "formik";
import {
  FileQuestion,
  CheckCircle2,
  Circle,
  Plus,
  Save,
  ListChecks,
} from "lucide-react";

import { questionSchema } from "../../utils/validation";

const initialValues = {
  q: "",
  o0: "",
  o1: "",
  o2: "",
  o3: "",
  ans: "0",
};

const optionLabels = ["A", "B", "C", "D"];

export default function QuestionForm({
  courseId,
  onSubmit,
  isPending,
}) {
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={questionSchema}
      onSubmit={(values, { resetForm }) => {
        onSubmit(
          {
            course_id: courseId,
            q: values.q,
            opts: [
              values.o0,
              values.o1,
              values.o2,
              values.o3,
            ],
            ans: Number(values.ans),
          },
          {
            onSuccess: () => resetForm(),
          }
        );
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
      }) => (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          {/* HEADER */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                <Plus size={22} />
              </div>

              <div>
                <h2 className="font-bold text-slate-800">
                  Add New Question
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Create a multiple-choice exam question.
                </p>
              </div>
            </div>

            <span className="rounded-lg bg-indigo-100 px-3 py-1.5 text-xs font-semibold text-indigo-700">
              MCQ Question
            </span>
          </div>

          <div className="space-y-7 p-5 sm:p-6">

            {/* QUESTION */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <FileQuestion
                  size={18}
                  className="text-indigo-600"
                />
                <label
                  htmlFor="question"
                  className="text-sm font-bold text-slate-700"
                >
                  Question
                </label>
                <span className="text-xs text-red-500">*</span>
              </div>

              <textarea
                id="question"
                name="q"
                rows={3}
                placeholder="Write your question here..."
                value={values.q}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`w-full resize-y rounded-xl border bg-slate-50 px-4 py-3.5 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 ${
                  touched.q && errors.q
                    ? "border-red-400 focus:border-red-400 focus:ring-red-100"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100"
                }`}
              />

              {touched.q && errors.q && (
                <p className="mt-1.5 text-xs font-medium text-red-500">
                  {errors.q}
                </p>
              )}
            </section>

            {/* OPTIONS */}
            <section>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ListChecks
                    size={18}
                    className="text-indigo-600"
                  />
                  <h3 className="text-sm font-bold text-slate-700">
                    Answer Options
                  </h3>
                  <span className="text-xs text-red-500">*</span>
                </div>

                <span className="text-xs text-slate-400">
                  Select the correct answer
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[0, 1, 2, 3].map((i) => {
                  const name = `o${i}`;
                  const selected = values.ans === String(i);

                  return (
                    <div key={name}>
                      <div
                        className={`rounded-xl border p-3 transition ${
                          selected
                            ? "border-emerald-400 bg-emerald-50/50 ring-2 ring-emerald-100"
                            : "border-slate-200 bg-white hover:border-indigo-200"
                        } ${
                          touched[name] && errors[name]
                            ? "border-red-300"
                            : ""
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                                selected
                                  ? "bg-emerald-600 text-white"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {optionLabels[i]}
                            </span>

                            <span className="text-xs font-semibold text-slate-600">
                              Option {i + 1}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setFieldValue("ans", String(i))
                            }
                            className={`flex items-center gap-1.5 text-xs font-semibold transition ${
                              selected
                                ? "text-emerald-600"
                                : "text-slate-400 hover:text-indigo-600"
                            }`}
                          >
                            {selected ? (
                              <CheckCircle2 size={17} />
                            ) : (
                              <Circle size={17} />
                            )}
                            {selected ? "Correct" : "Set correct"}
                          </button>
                        </div>

                        <input
                          name={name}
                          placeholder={`Enter option ${i + 1}`}
                          value={values[name]}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                        />
                      </div>

                      {touched[name] && errors[name] && (
                        <p className="mt-1.5 text-xs text-red-500">
                          {errors[name]}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* CORRECT ANSWER SUMMARY */}
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <CheckCircle2
                size={21}
                className="shrink-0 text-emerald-600"
              />

              <div>
                <p className="text-xs font-bold text-emerald-700">
                  Correct Answer Selected
                </p>
                <p className="mt-1 text-sm text-emerald-800">
                  Option {optionLabels[Number(values.ans)]}:{" "}
                  {values[`o${values.ans}`] || "No answer entered yet"}
                </p>
              </div>
            </div>

            {/* SUBMIT */}
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
              <button
                type="submit"
                disabled={isPending}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Adding Question...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Add Question
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </Formik>
  );
}
