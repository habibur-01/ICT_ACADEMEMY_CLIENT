import { CheckCircle2, Loader2, Tag } from 'lucide-react';
import { useCourses } from '../../hooks/useCourses';
import { LV } from '../../data/constants';

export function FeesPage() {
  const { data: courses = [], isLoading, isFetching, isError, error } = useCourses();
  const loading = (isLoading || isFetching) && courses.length === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#6D286B] dark:text-[#E879F9]">
          Course Fees & Plans
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Transparent one-time course fees with current offers and discounts.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834]">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#EE3B2B]" />
            Loading course fees...
          </div>
        ) : isError ? (
          <p className="py-12 text-center text-sm text-red-500">
            {error?.response?.data?.message || error?.message || 'Failed to load courses from server.'}
          </p>
        ) : courses.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            No courses available right now.
          </p>
        ) : (
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182246] text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="px-6 py-4">Course Name</th>
                <th className="px-4 py-4">Track</th>
                <th className="px-4 py-4">Mode</th>
                <th className="px-4 py-4">Included</th>
                <th className="px-4 py-4">Offer</th>
                <th className="px-6 py-4 text-right">Course Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {courses.map((course) => {
                const price = Number(course.price || 0);
                const oldPrice = Number(course.old || 0);
                const hasDiscount = oldPrice > price && oldPrice > 0;
                const discountPct = hasDiscount
                  ? Math.round(((oldPrice - price) / oldPrice) * 100)
                  : 0;

                return (
                  <tr
                    key={course.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                      <div>{course.title}</div>
                      {course.batches?.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {course.batches.map((b) => (
                            <span
                              key={b.id}
                              className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300"
                            >
                              {b.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-slate-600 dark:text-slate-300">
                      {course.category?.name || LV[course.level] || (course.level || '—').toUpperCase()}
                    </td>
                    <td className="px-4 py-4 capitalize text-slate-600 dark:text-slate-300">
                      {course.delivery_mode || 'recorded'}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-300 max-w-xs">
                      <p className="line-clamp-2">{course.about || 'Full course access'}</p>
                      {course.qn > 0 && (
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {course.qn} MCQs · {course.minutes || 10} min exam
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {price === 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <Tag className="h-3 w-3" />
                          100% Free
                        </span>
                      ) : hasDiscount ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                          <Tag className="h-3 w-3" />
                          {discountPct}% OFF
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                        {price === 0 ? 'Free' : `৳${price.toLocaleString()}`}
                      </div>
                      {hasDiscount && (
                        <div className="text-xs text-slate-400 line-through tabular-nums">
                          ৳{oldPrice.toLocaleString()}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            title: 'Free Starter Course Included',
            body: 'Create a student account to enroll in our free HSC Foundation Starter with zero payment.',
          },
          {
            title: 'Simple bKash / Reference Verification',
            body: 'Submit your payment reference in the enrollment cart. Admins verify invoices right inside the Admin Console.',
          },
          {
            title: 'Printable Student Receipts',
            body: 'Track paid and pending invoices anytime from the Fees & Invoices section of your Student Portal.',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5"
          >
            <CheckCircle2 className="h-5 w-5 text-emerald-500 mb-2" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {item.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
