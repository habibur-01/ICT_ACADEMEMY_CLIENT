
import { useState } from "react";
import {
  ClipboardList,
  BookOpen,
  Plus,
  HelpCircle,
  ChevronDown,
  GraduationCap,
  AlertCircle,
  FileQuestion,
} from "lucide-react";

import { useCourses } from "../../hooks/useCourses";
import {
  useAdminQuestions,
  useAdminExamMutations,
} from "../../hooks/admin/useAdminExams";

import QuestionForm from "../../components/question/QuestionForm";
import QuestionList from "../../components/question/QuestionList";

function LoadingCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-4 h-10 w-10 rounded-xl bg-slate-100" />
      <div className="mb-2 h-5 w-32 rounded bg-slate-100" />
      <div className="h-4 w-48 rounded bg-slate-100" />
    </div>
  );
}

export function AdminExamsPage() {
  const [courseId, setCourseId] = useState("");

  const {
    data: courses = [],
    isLoading: coursesLoading,
    isError: coursesError,
  } = useCourses();

  const {
    data: questions = [],
    isLoading: questionsLoading,
    isError,
  } = useAdminQuestions(courseId);

  const { createQuestion, deleteQuestion } =
    useAdminExamMutations(courseId);

  const selectedCourse = courses.find(
    (course) => String(course.id) === String(courseId)
  );

  return (
    <div className="space-y-7 pb-8">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-indigo-600">
            <ClipboardList size={15} />
            LMS EXAM MANAGEMENT
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            MCQ Exams
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create, manage and organize course examination questions.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-2.5">
          <HelpCircle size={17} className="text-indigo-600" />
          <span className="text-xs font-semibold text-indigo-700">
            Question Management
          </span>
        </div>
      </div>

      {/* COURSE SELECTOR */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <BookOpen size={21} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Select Course
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Choose a course to manage its MCQ questions.
            </p>
          </div>
        </div>

        {coursesLoading ? (
          <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
        ) : coursesError ? (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle size={18} />
            Failed to load courses. Please try again.
          </div>
        ) : courses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <BookOpen size={30} className="mx-auto text-slate-300" />
            <h3 className="mt-3 font-semibold text-slate-700">
              No courses available
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Create a course first before adding exam questions.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="relative">
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 pr-11 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              >
                <option value="">Choose a course</option>

                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={18}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {selectedCourse ? (
              <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3">
                <GraduationCap
                  size={22}
                  className="shrink-0 text-indigo-600"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {selectedCourse.title}
                  </p>
                  <p className="mt-0.5 text-xs uppercase text-indigo-600">
                    {selectedCourse.level ?? "Course"} · Selected
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-400">
                <BookOpen size={18} />
                Course information will appear here.
              </div>
            )}
          </div>
        )}
      </section>

      {/* SELECTED COURSE CONTENT */}
      {!coursesLoading && !coursesError && courses.length > 0 && (
        <>
          {!courseId ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                <FileQuestion size={30} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-800">
                Select a course to get started
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Choose a course from the dropdown above to add new MCQ
                questions and manage existing exam questions.
              </p>
            </div>
          ) : (
            <>
              {/* QUESTION OVERVIEW */}
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <ClipboardList size={23} />
                  </div>

                  <div>
                    <p className="text-2xl font-bold text-slate-800">
                      {questionsLoading ? "—" : questions.length}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Total Questions
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <BookOpen size={23} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-base font-bold text-slate-800">
                      {selectedCourse?.title}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Selected Course
                    </p>
                  </div>
                </div>
              </section>

              {/* QUESTION FORM */}
              <QuestionForm
                courseId={courseId}
                onSubmit={createQuestion.mutate}
                isPending={createQuestion.isPending}
              />

              {/* QUESTION LIST */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="border m-0!">
                    <h2 className="m-0! text-lg font-bold text-slate-800">
                      Exam Questions
                    </h2>
                    <p className="mt-1! text-xs text-slate-500">
                      Manage all questions for this course.
                    </p>
                  </div>

                  <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
                    {questionsLoading ? "Loading..." : `${questions.length} Questions`}
                  </span>
                </div>

                {questionsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="animate-pulse rounded-xl border border-slate-100 p-5"
                      >
                        <div className="mb-4 h-4 w-3/4 rounded bg-slate-100" />
                        <div className="grid grid-cols-2 gap-3">
                          <div className="h-10 rounded-lg bg-slate-100" />
                          <div className="h-10 rounded-lg bg-slate-100" />
                          <div className="h-10 rounded-lg bg-slate-100" />
                          <div className="h-10 rounded-lg bg-slate-100" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : questions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-12 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                      <FileQuestion size={27} />
                    </div>

                    <h3 className="mt-4 font-bold text-slate-800">
                      No questions found
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                      This course doesn't have any exam questions yet.
                      Use the form above to create your first MCQ question.
                    </p>
                  </div>
                ) : (
                  <QuestionList
                    questions={questions}
                    onDelete={deleteQuestion.mutate}
                    isDeleting={deleteQuestion.isPending}
                  />
                )}
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default AdminExamsPage;
