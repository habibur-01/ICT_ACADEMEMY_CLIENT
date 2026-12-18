
import { Link } from "react-router-dom";
import {
  Users,
  UserRound,
  BookOpen,
  GraduationCap,
  Wallet,
  ClipboardList,
  Clock,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Eye,
  MoreHorizontal,
  Activity,
  TrendingUp,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  FileText,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { useAdminStats } from "../../hooks/admin/useAdminStats";
import { tkn } from "../../utils/format";

// Demo analytics data.
// Replace with API response when backend analytics is ready.
const demoRevenue = [
  { month: "Jan", revenue: 32000 },
  { month: "Feb", revenue: 45000 },
  { month: "Mar", revenue: 38000 },
  { month: "Apr", revenue: 62000 },
  { month: "May", revenue: 55000 },
  { month: "Jun", revenue: 78000 },
  { month: "Jul", revenue: 68000 },
  { month: "Aug", revenue: 95000 },
  { month: "Sep", revenue: 82000 },
  { month: "Oct", revenue: 110000 },
  { month: "Nov", revenue: 98000 },
  { month: "Dec", revenue: 135000 },
];

const demoEnrollments = [
  { name: "Physics", enrollments: 420 },
  { name: "Chemistry", enrollments: 350 },
  { name: "Mathematics", enrollments: 310 },
  { name: "Biology", enrollments: 260 },
  { name: "English", enrollments: 190 },
];

const demoRecentStudents = [
  {
    id: 1,
    name: "Rahim Ahmed",
    email: "rahim@example.com",
    date: "Today",
    status: "Active",
  },
  {
    id: 2,
    name: "Nusrat Jahan",
    email: "nusrat@example.com",
    date: "Today",
    status: "Active",
  },
  {
    id: 3,
    name: "Sakib Hasan",
    email: "sakib@example.com",
    date: "Yesterday",
    status: "Pending",
  },
  {
    id: 4,
    name: "Ayesha Akter",
    email: "ayesha@example.com",
    date: "Yesterday",
    status: "Active",
  },
];

const demoRecentEnrollments = [
  {
    id: 1,
    student: "Rahim Ahmed",
    course: "Complete Physics",
    amount: 1200,
    date: "Today",
  },
  {
    id: 2,
    student: "Nusrat Jahan",
    course: "Higher Mathematics",
    amount: 1500,
    date: "Today",
  },
  {
    id: 3,
    student: "Sakib Hasan",
    course: "Chemistry Masterclass",
    amount: 1000,
    date: "Yesterday",
  },
];

const demoActivities = [
  {
    id: 1,
    title: "New course submitted",
    description: "Advanced Physics by Hasan Mahmud",
    time: "10 minutes ago",
    icon: BookOpen,
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    id: 2,
    title: "New student registered",
    description: "Nusrat Jahan joined the platform",
    time: "35 minutes ago",
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    id: 3,
    title: "Payment received",
    description: "Payment of ৳1,500 completed",
    time: "1 hour ago",
    icon: CreditCard,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    id: 4,
    title: "New enrollment",
    description: "Rahim enrolled in Complete Physics",
    time: "2 hours ago",
    icon: GraduationCap,
    color: "bg-violet-50 text-violet-600",
  },
];

const demoInstructors = [
  {
    id: 1,
    name: "Hasan Mahmud",
    subject: "Physics",
    courses: 8,
    students: 1250,
    initials: "HM",
  },
  {
    id: 2,
    name: "Sarah Ahmed",
    subject: "Mathematics",
    courses: 6,
    students: 980,
    initials: "SA",
  },
  {
    id: 3,
    name: "Tanvir Hasan",
    subject: "Chemistry",
    courses: 5,
    students: 850,
    initials: "TH",
  },
  {
    id: 4,
    name: "Nadia Rahman",
    subject: "Biology",
    courses: 4,
    students: 720,
    initials: "NR",
  },
];

const demoCourseDistribution = [
  { name: "SSC", value: 45, color: "#6366f1" },
  { name: "HSC", value: 35, color: "#10b981" },
  { name: "Admission", value: 20, color: "#f59e0b" },
];

const statCards = [
  {
    key: "students",
    title: "Total Students",
    icon: Users,
    color: "blue",
    path: "/admin/students",
  },
  {
    key: "instructors",
    title: "Total Instructors",
    icon: UserRound,
    color: "violet",
    path: "/admin/team",
  },
  {
    key: "courses",
    title: "Total Courses",
    icon: BookOpen,
    color: "emerald",
    path: "/admin/courses",
  },
  {
    key: "enrollments",
    title: "Total Enrollments",
    icon: GraduationCap,
    color: "amber",
    path: "/admin/enrollments",
  },
  {
    key: "revenue",
    title: "Total Revenue",
    icon: Wallet,
    color: "pink",
    path: "/admin/payments",
    format: (value) => tkn(value ?? 0),
  },
  {
    key: "exams",
    title: "Total Exams",
    icon: ClipboardList,
    color: "cyan",
    path: "/admin/exams",
  },
];

const statColors = {
  blue: "bg-blue-50 text-blue-600",
  violet: "bg-violet-50 text-violet-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  pink: "bg-pink-50 text-pink-600",
  cyan: "bg-cyan-50 text-cyan-600",
};

function SectionHeading({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-bold text-slate-800">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500">
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

function ViewAll({ to }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
    >
      View all <ArrowUpRight size={14} />
    </Link>
  );
}

function StatSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-5 h-11 w-11 rounded-xl bg-slate-100" />
      <div className="mb-2 h-7 w-24 rounded bg-slate-100" />
      <div className="h-4 w-28 rounded bg-slate-100" />
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center text-center">
      <FileText size={28} className="text-slate-300" />
      <p className="mt-3 text-sm text-slate-500">{message}</p>
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-100 bg-white px-4 py-3 shadow-lg">
      <p className="mb-1 text-xs text-slate-500">{label}</p>
      <p className="text-sm font-bold text-slate-800">
        {tkn(payload[0].value)}
      </p>
    </div>
  );
}

function RevenueChart({ data }) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
        >
          <defs>
            <linearGradient
              id="revenueGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="4 4"
            vertical={false}
            stroke="#e2e8f0"
          />

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            dy={10}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            tickFormatter={(value) => `${value / 1000}k`}
          />

          <Tooltip content={<ChartTooltip />} />

          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#6366f1"
            strokeWidth={3}
            fill="url(#revenueGradient)"
            activeDot={{
              r: 6,
              stroke: "#fff",
              strokeWidth: 3,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function EnrollmentChart({ data }) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 5, left: -20, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="4 4"
            vertical={false}
            stroke="#e2e8f0"
          />

          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#94a3b8", fontSize: 10 }}
            interval={0}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
          />

          <Tooltip />

          <Bar
            dataKey="enrollments"
            fill="#6366f1"
            radius={[6, 6, 0, 0]}
            barSize={30}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function AdminOverviewPage() {
  const { data: stats, isLoading, isError } = useAdminStats();

  // Support both direct stats and nested overview response.
  const overview = stats?.overview ?? stats ?? {};

  const pending = overview.pending ?? {};

  // These sample datasets are used until the analytics API is connected.
  const revenueData = stats?.monthlyRevenue ?? demoRevenue;
  const enrollmentData = stats?.courseAnalytics ?? demoEnrollments;
  const students = stats?.recentStudents ?? demoRecentStudents;
  const enrollments = stats?.recentEnrollments ?? demoRecentEnrollments;
  const activities = stats?.recentActivities ?? demoActivities;
  const instructors = stats?.topInstructors ?? demoInstructors;
  const distribution =
    stats?.courseDistribution ?? demoCourseDistribution;

  const pendingItems = [
    {
      title: "Course Approvals",
      count: pending.courseApprovals ?? overview.pendingCourses ?? 0,
      description: "Courses waiting for review",
      icon: BookOpen,
      color: "text-amber-600 bg-amber-50",
      link: "/admin/courses",
    },
    {
      title: "Pending Payments",
      count: pending.payments ?? overview.pendingPayments ?? 0,
      description: "Payments awaiting confirmation",
      icon: CreditCard,
      color: "text-rose-600 bg-rose-50",
      link: "/admin/payments",
    },
  ];

  const metrics = [
    ...statCards.map((item) => ({
      ...item,
      value: item.format
        ? item.format(overview[item.key])
        : (overview[item.key] ?? 0).toLocaleString(),
    })),
  ];

  return (
    <div className="space-y-8 pb-8">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-indigo-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            LMS ADMINISTRATION
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor your platform performance and learning activities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-600">
            <CalendarDays size={15} />
            <span>Annual Overview</span>
          </div>

          <Link
            to="/admin/courses"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white! shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
          >
            <Plus size={16} />
            Add Course
          </Link>
        </div>
      </div>

      {isError && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          <AlertCircle size={19} />
          Failed to load dashboard statistics.
        </div>
      )}

      {/* MAIN STATISTICS */}
      <section>
        {/* <SectionHeading
          title="Platform Overview"
          subtitle="Key performance indicators of your LMS"
        /> */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metrics.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                to={item.path}
                key={item.key}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-200/50"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${statColors[item.color]}`}>
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-300 transition group-hover:text-indigo-600"
                  />
                </div>

                <div className="mt-5">
                  {isLoading ? (
                    <div className="h-7 w-24 animate-pulse rounded bg-slate-100" />
                  ) : (
                    <h3 className="text-2xl font-bold tracking-tight text-slate-800">
                      {item.value}
                    </h3>
                  )}

                  <p className="mt-1 text-sm font-medium text-slate-500">
                    {item.title}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* PENDING APPROVALS */}
      <section>
        <SectionHeading
          title="Needs Your Attention"
          subtitle="Items that require administrator action"
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pendingItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                to={item.link}
                key={item.title}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon size={22} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-800">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-2xl font-bold text-slate-800">
                    {isLoading ? "—" : item.count}
                  </span>
                  <ArrowUpRight size={17} className="text-slate-400" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ANALYTICS */}
      <section>
        <SectionHeading
          title="Performance Analytics"
          subtitle="Track revenue and course enrollment trends"
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">

          {/* REVENUE AREA CHART */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-3">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-800">
                    Monthly Revenue
                  </h3>
                  <TrendingUp size={17} className="text-emerald-500" />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Revenue generated throughout the year
                </p>
              </div>

              <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
                Last 12 months
              </span>
            </div>

            <RevenueChart data={revenueData} />
          </div>

          {/* COURSE ENROLLMENT BAR CHART */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-2">
            <div className="mb-5">
              <h3 className="font-bold text-slate-800">
                Course Enrollments
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Enrollment comparison by course
              </p>
            </div>

            <EnrollmentChart data={enrollmentData} />
          </div>
        </div>
      </section>

      {/* COURSE DISTRIBUTION & TOP INSTRUCTORS */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">

        {/* COURSE DISTRIBUTION */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-2">
          <SectionHeading
            title="Course Distribution"
            subtitle="Courses by academic level"
          />

          <div className="relative h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={85}
                  paddingAngle={4}
                  stroke="none"
                >
                  {distribution.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={entry.color}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 space-y-3">
            {distribution.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-slate-600">
                    {item.name}
                  </span>
                </div>
                <span className="text-sm font-bold text-slate-800">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* TOP INSTRUCTORS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-3">
          <SectionHeading
            title="Top Instructors"
            subtitle="Instructors ranked by enrolled students"
            action={<ViewAll to="/admin/team" />}
          />

          <div className="space-y-4">
            {instructors.map((instructor, index) => (
              <div
                key={instructor.id}
                className="flex items-center gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <span className="w-5 text-sm font-bold text-slate-400">
                  #{index + 1}
                </span>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600">
                  {instructor.initials ??
                    instructor.name?.slice(0, 2).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="truncate text-sm font-bold text-slate-800">
                    {instructor.name}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {instructor.subject}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-slate-800">
                    {(instructor.students ?? 0).toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {instructor.courses} courses
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RECENT TABLES */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* RECENT STUDENTS */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between p-5">
            <div>
              <h3 className="font-bold text-slate-800">
                Recent Registrations
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Recently joined students
              </p>
            </div>
            <ViewAll to="/admin/students" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Student</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {!students.length ? (
                  <tr>
                    <td colSpan={3}>
                      <EmptyState message="No recent registrations" />
                    </td>
                  </tr>
                ) : (
                  students.slice(0, 5).map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-700">
                          {student.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {student.email}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                        {student.date}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          student.status === "Active"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-amber-50 text-amber-600"
                        }`}>
                          {student.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* RECENT ENROLLMENTS */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between p-5">
            <div>
              <h3 className="font-bold text-slate-800">
                Recent Enrollments
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Latest course enrollments
              </p>
            </div>
            <ViewAll to="/admin/enrollments" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Student / Course</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {!enrollments.length ? (
                  <tr>
                    <td colSpan={3}>
                      <EmptyState message="No recent enrollments" />
                    </td>
                  </tr>
                ) : (
                  enrollments.slice(0, 5).map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-700">
                          {item.student}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {item.course}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                        {item.date}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs font-bold text-slate-700">
                        {tkn(item.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* RECENT ACTIVITIES */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <SectionHeading
          title="Recent Activities"
          subtitle="Latest events happening on your platform"
          action={<MoreHorizontal size={20} className="text-slate-400" />}
        />

        {activities.length === 0 ? (
          <EmptyState message="No recent activities" />
        ) : (
          <div className="space-y-5">
            {activities.slice(0, 6).map((activity) => {
              const Icon = activity.icon ?? Activity;

              return (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {activity.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {activity.description}
                    </p>
                  </div>

                  <span className="shrink-0 text-[11px] text-slate-400">
                    {activity.time}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}
