import { useEffect, useMemo, useState } from 'react';
import { Award, Download, Loader2, Search } from 'lucide-react';
import { fetchAllTestAttempts, fetchAllUsers } from '../../services/lmsService';
import { downloadCsv } from '../../lib/csv';
import { SelectField } from '../../components/ui';

export function AdminExamResultsPage() {
  const [attempts, setAttempts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState('all');

  useEffect(() => {
    let active = true;
    Promise.all([fetchAllTestAttempts(), fetchAllUsers().catch(() => [])])
      .then(([attemptList, userList]) => {
        if (!active) return;
        setAttempts(attemptList);
        setUsers(userList);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const userMap = useMemo(() => new Map(users.map((u) => [u.uid, u])), [users]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return attempts.filter((t) => {
      if (trackFilter !== 'all' && t.track !== trackFilter) return false;
      if (!q) return true;
      const st = userMap.get(t.studentId);
      return (
        t.testTitle.toLowerCase().includes(q) ||
        (st?.displayName ?? '').toLowerCase().includes(q) ||
        (st?.email ?? '').toLowerCase().includes(q)
      );
    });
  }, [attempts, trackFilter, searchQuery, userMap]);

  const summary = useMemo(() => {
    if (filtered.length === 0) return { avgPct: 0, passed: 0, failed: 0 };
    let totalPct = 0;
    let passed = 0;
    for (const t of filtered) {
      const pct = (t.score / Math.max(1, t.totalMarks)) * 100;
      totalPct += pct;
      if (pct >= 40) passed += 1;
    }
    return {
      avgPct: Math.round(totalPct / filtered.length),
      passed,
      failed: filtered.length - passed,
    };
  }, [filtered]);

  const handleExportCsv = () => {
    downloadCsv(
      'ictacademyyy-exam-results.csv',
      ['Student', 'Email', 'Exam', 'Track', 'Score', 'Total Marks', 'Percentage', 'Correct', 'Wrong', 'Time (s)', 'Result'],
      filtered.map((t) => {
        const st = userMap.get(t.studentId);
        const pct = Math.round((t.score / Math.max(1, t.totalMarks)) * 100);
        return [
          st?.displayName ?? t.studentId,
          st?.email ?? '',
          t.testTitle,
          t.track,
          t.score,
          t.totalMarks,
          `${pct}%`,
          t.correctCount,
          t.wrongCount,
          t.timeTakenSeconds,
          pct >= 40 ? 'Pass' : 'Needs Review',
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Exam Results
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Track student scores, accuracy, pass rate, and time taken across all submitted exams.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Submissions</p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--tx)] tabular-nums">
            {filtered.length}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Average Score</p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--ac)] tabular-nums">
            {summary.avgPct}%
          </p>
        </div>
        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Passed (≥40%)</p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--ok)] tabular-nums">
            {summary.passed}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Needs Review</p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--pr)] tabular-nums">
            {summary.failed}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-3.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-[var(--mu)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student or exam title…"
            className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] pl-9 pr-3 py-2 text-sm text-[var(--tx)] placeholder:text-[var(--mu)] focus:outline-none focus:ring-2 focus:ring-[var(--ac)]/40"
          />
        </div>

        <SelectField
          value={trackFilter}
          onChange={setTrackFilter}
          aria-label="Filter by track"
          className="min-w-[140px]"
          buttonClassName="py-2 text-xs font-semibold"
          options={[
            { value: 'all', label: 'All Tracks' },
            { value: 'SSC', label: 'SSC' },
            { value: 'HSC', label: 'HSC' },
            { value: 'Admission', label: 'Admission' },
          ]}
        />
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
          Loading exam results…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
          <Award className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--tx)]">No exam submissions yet</p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            Results appear here automatically as students submit MCQ exams.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                <th className="px-5 py-3.5">Student</th>
                <th className="px-4 py-3.5">Exam</th>
                <th className="px-4 py-3.5">Track</th>
                <th className="px-4 py-3.5 text-right">Score</th>
                <th className="px-4 py-3.5 text-right">Correct / Wrong</th>
                <th className="px-4 py-3.5 text-right">Time</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bd)]">
              {filtered.map((t) => {
                const st = userMap.get(t.studentId);
                const pct = Math.round((t.score / Math.max(1, t.totalMarks)) * 100);
                const passed = pct >= 40;
                return (
                  <tr key={t.id} className="hover:bg-[var(--bg)]/50">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[var(--tx)]">
                        {st?.displayName ?? 'Student'}
                      </p>
                      <p className="text-[11px] text-[var(--mu)]">{st?.email ?? t.studentId}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-[var(--tx)]">
                      {t.testTitle}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[var(--mu)]">{t.track}</td>
                    <td className="px-4 py-3.5 text-right font-bold text-[var(--tx)] tabular-nums">
                      {t.score}/{t.totalMarks}{' '}
                      <span className="text-[11px] font-medium text-[var(--mu)]">({pct}%)</span>
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs tabular-nums">
                      <span className="text-[var(--ok)] font-semibold">{t.correctCount}</span> /{' '}
                      <span className="text-[var(--pr)] font-semibold">{t.wrongCount}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs text-[var(--mu)] tabular-nums">
                      {Math.floor(t.timeTakenSeconds / 60)}m {t.timeTakenSeconds % 60}s
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${passed
                            ? 'border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]'
                            : 'border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]'
                          }`}
                      >
                        {passed ? 'Pass' : 'Review'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
