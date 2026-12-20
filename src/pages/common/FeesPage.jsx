import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { FEE_COMPARISON } from '../../data/catalog';

export function FeesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#6D286B] dark:text-[#E879F9]">
          Course Fees & Batch Plans
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Transparent one-time batch fees with 25% early admission discount for the first 100
          students.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834]">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182246] text-xs font-semibold text-slate-600 dark:text-slate-300">
              <th className="px-6 py-4">Batch Name</th>
              <th className="px-4 py-4">Track</th>
              <th className="px-4 py-4">Duration</th>
              <th className="px-4 py-4">Included</th>
              <th className="px-4 py-4 text-right">Discounted Fee</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {FEE_COMPARISON.map((row) => (
              <tr
                key={row.courseId}
                className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
              >
                <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                  {row.name}
                </td>
                <td className="px-4 py-4 text-slate-600 dark:text-slate-300">{row.track}</td>
                <td className="px-4 py-4 text-slate-600 dark:text-slate-300">{row.duration}</td>
                <td className="px-4 py-4 text-slate-600 dark:text-slate-300">{row.highlights}</td>
                <td className="px-4 py-4 text-right">
                  <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                    ৳{row.discountFee.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-400 line-through tabular-nums">
                    ৳{row.regularFee.toLocaleString()}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <Link
                    to={`/courses/${row.courseId}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
                  >
                    Enroll
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
