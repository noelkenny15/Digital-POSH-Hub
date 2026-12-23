import React, { useMemo, useState } from 'react';
import {
  Users,
  CheckCircle2,
  Clock,
  Award,
  FileCheck2,
  Sparkles,
  CalendarClock,
  Download,
  Building2,
  ArrowRight,
  Lock,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Card, StatCard, Badge, Button, PageHeader, ProgressBar } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { MONTHLY_COMPLIANCE_TRENDS, PLATFORM_USAGE_TRENDS } from '../data/seedData';
import { downloadCsv, formatDate } from '../lib/utils';

export function DashboardPage() {
  const { currentUser } = useApp();
  if (!currentUser) return null;
  if (currentUser.role === 'super_admin') return <SuperAdminDashboard />;
  if (currentUser.role === 'employee') return <EmployeeDashboard />;
  if (currentUser.role === 'ic_member') return <IcDashboard />;
  return <HrAdminDashboard />;
}

/* ==================== HR ADMIN DASHBOARD ==================== */
function HrAdminDashboard() {
  const {
    currentOrg,
    tenantEmployees,
    tenantAssignments,
    tenantAssessmentResults,
    tenantAcknowledgements,
    tenantPolicies,
    tenantSessions,
    tenantSimulatorAttempts,
    courses,
    setActiveView,
    sendReminder,
    pushToast,
  } = useApp();

  const [deptFilter, setDeptFilter] = useState('All');
  const [locFilter, setLocFilter] = useState('All');
  const [courseFilter, setCourseFilter] = useState('All');
  const [rangeFilter, setRangeFilter] = useState('6M');

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(tenantEmployees.map((e) => e.department)))],
    [tenantEmployees],
  );
  const locations = useMemo(
    () => ['All', ...Array.from(new Set(tenantEmployees.map((e) => e.location)))],
    [tenantEmployees],
  );

  const filteredEmployees = useMemo(() => {
    return tenantEmployees.filter(
      (e) => (deptFilter === 'All' || e.department === deptFilter) && (locFilter === 'All' || e.location === locFilter),
    );
  }, [tenantEmployees, deptFilter, locFilter]);

  const filteredEmpIds = useMemo(() => new Set(filteredEmployees.map((e) => e.id)), [filteredEmployees]);

  const filteredAssignments = useMemo(() => {
    return tenantAssignments.filter(
      (a) =>
        filteredEmpIds.has(a.employeeId) && (courseFilter === 'All' || a.courseId === courseFilter),
    );
  }, [tenantAssignments, filteredEmpIds, courseFilter]);

  const completedCount = filteredAssignments.filter((a) => a.status === 'completed').length;
  const pendingCount = filteredAssignments.filter((a) => a.status !== 'completed').length;
  const completionPct =
    filteredAssignments.length > 0 ? Math.round((completedCount / filteredAssignments.length) * 100) : 0;

  const avgScore = useMemo(() => {
    const relevant = tenantAssessmentResults.filter((r) => filteredEmpIds.has(r.employeeId));
    if (relevant.length === 0) return 0;
    return Math.round(relevant.reduce((s, r) => s + r.score, 0) / relevant.length);
  }, [tenantAssessmentResults, filteredEmpIds]);

  const mainPolicy = tenantPolicies.find((p) => p.requiresAcknowledgement);
  const ackCount = mainPolicy
    ? tenantAcknowledgements.filter(
        (a) => a.policyId === mainPolicy.id && filteredEmpIds.has(a.employeeId),
      ).length
    : 0;
  const ackPct =
    filteredEmployees.length > 0 ? Math.round((ackCount / filteredEmployees.length) * 100) : 0;

  const deptChartData = useMemo(() => {
    const names = Array.from(new Set(tenantEmployees.map((e) => e.department)));
    return names.map((name) => {
      const empIds = new Set(tenantEmployees.filter((e) => e.department === name).map((e) => e.id));
      const asgs = tenantAssignments.filter(
        (a) => empIds.has(a.employeeId) && (courseFilter === 'All' || a.courseId === courseFilter),
      );
      const done = asgs.filter((a) => a.status === 'completed').length;
      const pct = asgs.length ? Math.round((done / asgs.length) * 100) : 0;
      return { department: name, completion: pct, assigned: asgs.length, completed: done };
    });
  }, [tenantEmployees, tenantAssignments, courseFilter]);

  const trendData = useMemo(() => {
    if (rangeFilter === '3M') return MONTHLY_COMPLIANCE_TRENDS.slice(-3);
    return MONTHLY_COMPLIANCE_TRENDS;
  }, [rangeFilter]);

  const pendingRows = useMemo(() => {
    return filteredAssignments
      .filter((a) => a.status !== 'completed')
      .slice(0, 6)
      .map((a) => {
        const emp = tenantEmployees.find((e) => e.id === a.employeeId);
        const course = courses.find((c) => c.id === a.courseId);
        return { ...a, empName: emp?.name || 'Unknown', dept: emp?.department || '—', loc: emp?.location || '—', courseTitle: course?.title || a.courseId };
      });
  }, [filteredAssignments, tenantEmployees, courses]);

  const handleExport = () => {
    downloadCsv(
      `${(currentOrg?.name || 'org').replace(/\s+/g, '_')}_POSH_Compliance_Summary.csv`,
      ['Employee', 'Department', 'Location', 'Course', 'Status', 'Due Date'],
      filteredAssignments.map((a) => {
        const emp = tenantEmployees.find((e) => e.id === a.employeeId);
        const course = courses.find((c) => c.id === a.courseId);
        return [emp?.name || '', emp?.department || '', emp?.location || '', course?.title || '', a.status, a.dueDate];
      }),
    );
    pushToast('Report exported', 'Downloaded filtered POSH compliance CSV summary.');
  };

  return (
    <div>
      <PageHeader
        title="Compliance & Awareness Dashboard"
        description={`${currentOrg?.name || 'Organization'} • ${currentOrg?.locations.join(', ') || 'All Locations'}`}
        badge={<Badge tone="green">Tenant Isolated</Badge>}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setActiveView('courses')}>
              Assign Training
            </Button>
            <Button variant="primary" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4" />
              Export Report
            </Button>
          </>
        }
      />

      {/* Interactive Filters */}
      <Card className="mb-6 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Date Range
            </label>
            <select
              value={rangeFilter}
              onChange={(e) => setRangeFilter(e.target.value)}
              className="h-9 w-full rounded-control border border-surface-border bg-white px-3 text-sm focus:border-royal focus:outline-none"
            >
              <option value="6M">Last 6 Months</option>
              <option value="3M">Last 3 Months</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Department
            </label>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="h-9 w-full rounded-control border border-surface-border bg-white px-3 text-sm focus:border-royal focus:outline-none"
            >
              {departments.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Location
            </label>
            <select
              value={locFilter}
              onChange={(e) => setLocFilter(e.target.value)}
              className="h-9 w-full rounded-control border border-surface-border bg-white px-3 text-sm focus:border-royal focus:outline-none"
            >
              {locations.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Course
            </label>
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="h-9 w-full rounded-control border border-surface-border bg-white px-3 text-sm focus:border-royal focus:outline-none"
            >
              <option value="All">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active Employees (Sample)"
          value={filteredEmployees.length}
          subtitle={`${currentOrg?.employeeCountLabel || filteredEmployees.length} total org seats`}
          icon={Users}
          accent="navy"
        />
        <StatCard
          label="Training Completion"
          value={`${completionPct}%`}
          subtitle={`${completedCount} of ${filteredAssignments.length} assignments`}
          trend="+8% MoM"
          icon={CheckCircle2}
          accent="green"
        />
        <StatCard
          label="Avg. Assessment Score"
          value={`${avgScore}%`}
          subtitle={`${pendingCount} pending assignments`}
          icon={Award}
          accent="blue"
        />
        <StatCard
          label="Policy Acknowledgement"
          value={`${ackPct}%`}
          subtitle={`${tenantSimulatorAttempts.length} simulator completions`}
          icon={FileCheck2}
          accent="cyan"
        />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-navy">Monthly Awareness & Compliance Trends</h3>
              <p className="text-xs text-ink-muted">Training completion, policy acknowledgement, and AI simulator usage (%)</p>
            </div>
            <Badge tone="blue">{rangeFilter}</Badge>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="compGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3157C8" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#3157C8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ackGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#42C9D5" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#42C9D5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF4" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#667085' }} />
                <YAxis unit="%" tick={{ fontSize: 12, fill: '#667085' }} />
                <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#E8EDF4', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="completion" name="Training Completion" stroke="#3157C8" strokeWidth={2} fill="url(#compGrad)" />
                <Area type="monotone" dataKey="acknowledgement" name="Policy Ack." stroke="#42C9D5" strokeWidth={2} fill="url(#ackGrad)" />
                <Area type="monotone" dataKey="simulator" name="Simulator Usage" stroke="#239B72" strokeWidth={2} fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 lg:col-span-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-navy">Department-wise Completion</h3>
            <p className="text-xs text-ink-muted">Live percentage across filtered course selection</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF4" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#667085' }} />
                <YAxis type="category" dataKey="department" width={85} tick={{ fontSize: 12, fill: '#1D2939' }} />
                <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#E8EDF4', fontSize: 12 }} />
                <Bar dataKey="completion" name="Completion %" fill="#3157C8" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Pending Employees + Upcoming Sessions */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <Card className="overflow-hidden lg:col-span-8">
          <div className="flex items-center justify-between border-b border-surface-border px-5 py-3.5">
            <div>
              <h3 className="text-sm font-semibold text-navy">Pending & Overdue Assignments</h3>
              <p className="text-xs text-ink-muted">Send instant awareness reminders directly from this table</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setActiveView('reports')}>
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-bg text-ink-muted">
                <tr>
                  <th className="px-5 py-2.5 font-semibold">Employee</th>
                  <th className="px-4 py-2.5 font-semibold">Department</th>
                  <th className="px-4 py-2.5 font-semibold">Course</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {pendingRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-6 text-center text-ink-muted">
                      All filtered assignments are complete.
                    </td>
                  </tr>
                ) : (
                  pendingRows.map((row) => (
                    <tr key={row.id} className="hover:bg-surface-bg/60">
                      <td className="px-5 py-3 font-medium text-navy">{row.empName}</td>
                      <td className="px-4 py-3 text-ink-secondary">{row.dept}</td>
                      <td className="px-4 py-3 text-ink-secondary max-w-[180px] truncate">{row.courseTitle}</td>
                      <td className="px-4 py-3">
                        <Badge tone={row.status === 'overdue' ? 'red' : row.status === 'in_progress' ? 'amber' : 'blue'}>
                          {row.status.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => sendReminder(row.employeeId, row.courseTitle)}
                        >
                          Remind
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5 lg:col-span-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-navy">Upcoming Sessions</h3>
            <CalendarClock className="h-4 w-4 text-royal" />
          </div>
          <div className="space-y-3">
            {tenantSessions.slice(0, 3).map((ses) => (
              <div key={ses.id} className="rounded-lg border border-surface-border bg-surface-bg/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={ses.type === 'IC Orientation' ? 'navy' : ses.status === 'recorded' ? 'cyan' : 'blue'}>
                    {ses.type}
                  </Badge>
                  <span className="text-[11px] text-ink-muted">{ses.durationMinutes} min</span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-navy">{ses.title}</p>
                <p className="mt-0.5 text-[11px] text-ink-secondary">{formatDate(ses.scheduledAt)} • {ses.registeredCount} registered</p>
              </div>
            ))}
          </div>
          <Button variant="secondary" size="sm" className="mt-4 w-full" onClick={() => setActiveView('sessions')}>
            Manage Training Calendar
          </Button>
        </Card>
      </div>
    </div>
  );
}

/* ==================== EMPLOYEE DASHBOARD ==================== */
function EmployeeDashboard() {
  const {
    currentUser,
    courses,
    tenantAssignments,
    tenantProgress,
    tenantCertificates,
    tenantPolicies,
    tenantAcknowledgements,
    tenantSimulatorAttempts,
    tenantSessions,
    setSelectedCourseId,
    setActiveView,
  } = useApp();

  const empId = currentUser?.employeeId || 'emp-001';
  const myAssignments = tenantAssignments.filter((a) => a.employeeId === empId);
  const myCompleted = myAssignments.filter((a) => a.status === 'completed').length;
  const myCerts = tenantCertificates.filter((c) => c.employeeId === empId);
  const mySims = tenantSimulatorAttempts.filter((s) => s.employeeId === empId);
  const pendingPolicies = tenantPolicies.filter(
    (p) =>
      p.requiresAcknowledgement &&
      !tenantAcknowledgements.some((a) => a.policyId === p.id && a.employeeId === empId),
  );

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${currentUser?.name.split(' ')[0]}`}
        description="Complete your assigned POSH awareness courses, practice fictional workplace scenarios, and keep policy acknowledgements current."
        actions={
          <Button variant="navy" onClick={() => setActiveView('simulator')}>
            <Sparkles className="h-4 w-4 text-cyan-brand" />
            Launch AI Simulator
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Assigned Courses"
          value={myAssignments.length}
          subtitle={`${myCompleted} completed`}
          icon={Clock}
          accent="blue"
        />
        <StatCard
          label="Certificates Earned"
          value={myCerts.length}
          subtitle="Downloadable anytime"
          icon={Award}
          accent="green"
        />
        <StatCard
          label="AI Simulator Runs"
          value={mySims.length}
          subtitle="8 fictional scenarios available"
          icon={Sparkles}
          accent="cyan"
        />
        <StatCard
          label="Pending Policies"
          value={pendingPolicies.length}
          subtitle={pendingPolicies.length === 0 ? 'All acknowledged' : 'Action requested'}
          icon={FileCheck2}
          accent={pendingPolicies.length > 0 ? 'amber' : 'green'}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-navy">My Assigned Learning</h2>
            <Button variant="ghost" size="sm" onClick={() => setActiveView('courses')}>
              Browse all courses <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {myAssignments.map((asg) => {
              const course = courses.find((c) => c.id === asg.courseId);
              if (!course) return null;
              const prog = tenantProgress.find((p) => p.employeeId === empId && p.courseId === course.id);
              const pct = asg.status === 'completed' ? 100 : prog?.progressPct || 0;
              return (
                <Card key={asg.id} className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={asg.status === 'completed' ? 'green' : asg.status === 'overdue' ? 'red' : 'blue'}>
                        {asg.status.replace('_', ' ')}
                      </Badge>
                      <span className="text-[11px] text-ink-muted">{course.durationMinutes} min</span>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-navy">{course.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">{course.description}</p>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-medium text-ink-muted">
                      <span>Progress</span>
                      <span className="tabular-nums text-navy">{pct}%</span>
                    </div>
                    <ProgressBar value={pct} color={pct === 100 ? 'bg-success' : 'bg-royal'} />
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[11px] text-ink-muted">Due {formatDate(asg.dueDate)}</span>
                      <Button
                        size="sm"
                        variant={pct === 100 ? 'outline' : 'primary'}
                        onClick={() => {
                          setSelectedCourseId(course.id);
                          setActiveView('course_player');
                        }}
                      >
                        {pct === 100 ? 'Review' : pct > 0 ? 'Continue' : 'Start Course'}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-4">
          {/* AI Simulator CTA */}
          <Card className="bg-navy p-5 text-white">
            <Badge tone="cyan" className="border-cyan-brand/40 bg-cyan-brand/15 text-cyan-brand">
              Interactive Learning
            </Badge>
            <h3 className="mt-3 text-base font-semibold">AI Workplace Scenario Simulator</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Practice responding calmly to realistic, fictional workplace situations with guided rubric-based feedback.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4 w-full bg-white text-navy hover:bg-slate-100"
              onClick={() => setActiveView('simulator')}
            >
              Start a Scenario
            </Button>
          </Card>

          {/* Pending Policy Acknowledgement */}
          {pendingPolicies.length > 0 && (
            <Card className="border-warning/40 bg-warning-soft/50 p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning-dark" />
                <div>
                  <p className="text-xs font-semibold text-navy">Policy Acknowledgement Needed</p>
                  <p className="mt-0.5 text-xs text-ink-secondary">{pendingPolicies[0].title}</p>
                  <Button size="sm" variant="primary" className="mt-3" onClick={() => setActiveView('policies')}>
                    Review & Acknowledge
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Upcoming Session */}
          <Card className="p-4">
            <h3 className="text-sm font-semibold text-navy">Next Live Awareness Session</h3>
            {tenantSessions.filter((s) => s.status === 'upcoming').slice(0, 1).map((ses) => (
              <div key={ses.id} className="mt-2.5">
                <p className="text-xs font-semibold text-royal">{ses.title}</p>
                <p className="mt-1 text-[11px] text-ink-secondary">
                  {formatDate(ses.scheduledAt)} • {ses.durationMinutes} min • {ses.facilitator}
                </p>
                <Button size="sm" variant="outline" className="mt-3 w-full" onClick={() => setActiveView('sessions')}>
                  View Session Details
                </Button>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ==================== IC MEMBER DASHBOARD ==================== */
function IcDashboard() {
  const { tenantIcMembers, tenantPolicies, tenantSessions, setActiveView, setSelectedCourseId } = useApp();
  const restrictedDocs = tenantPolicies.filter((p) => p.restrictedToIc);

  return (
    <div>
      <PageHeader
        title="Internal Committee Workspace"
        description="Restricted portal for authorized IC members — directory, orientation training, and authorized governance records."
        badge={<Badge tone="navy"><Lock className="h-3 w-3" /> Restricted IC Access</Badge>}
      />

      <div className="mb-6 rounded-card border border-royal-100 bg-royal-50/70 p-4 text-xs text-navy">
        <strong>Confidentiality & Scope Notice:</strong> This prototype does not store real complaint or investigation
        records. Restricted governance templates shown below are strictly isolated from standard employee and HR Admin roles.
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="IC Committee Members" value={tenantIcMembers.length} subtitle="Presiding, Internal & External" icon={Users} accent="navy" />
        <StatCard label="Orientation Completed" value={`${tenantIcMembers.filter((m) => m.orientationCompleted).length}/${tenantIcMembers.length}`} subtitle="Current tenure cycle" icon={CheckCircle2} accent="green" />
        <StatCard label="Restricted Documents" value={restrictedDocs.length} subtitle="Authorized IC access only" icon={Lock} accent="cyan" />
        <StatCard label="Upcoming IC Sessions" value={tenantSessions.filter((s) => s.type === 'IC Orientation').length} subtitle="Quarterly refreshers" icon={CalendarClock} accent="blue" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-navy">Restricted IC Documentation</h3>
            <Button size="sm" variant="ghost" onClick={() => setActiveView('policies')}>
              Open repository
            </Button>
          </div>
          <div className="space-y-2.5">
            {restrictedDocs.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between rounded-lg border border-surface-border bg-surface-bg p-3">
                <div>
                  <p className="text-xs font-semibold text-navy">{doc.title}</p>
                  <p className="text-[11px] text-ink-muted">Version {doc.version} • Updated {formatDate(doc.updatedAt)}</p>
                </div>
                <Badge tone="navy">Authorized</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold text-navy mb-2">Recommended IC Orientation Course</h3>
          <p className="text-xs text-ink-secondary">
            Stay aligned on procedural fairness, conflict-of-interest checks, and information security hygiene.
          </p>
          <div className="mt-4 rounded-lg border border-surface-border bg-surface-bg p-4">
            <Badge tone="cyan">Specialized • 60 min</Badge>
            <p className="mt-2 text-sm font-semibold text-navy">POSH Training for Internal Committee Members</p>
            <Button
              size="sm"
              variant="primary"
              className="mt-3"
              onClick={() => {
                setSelectedCourseId('crs-ic-orientation');
                setActiveView('course_player');
              }}
            >
              Open Course Player
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ==================== SUPER ADMIN DASHBOARD ==================== */
function SuperAdminDashboard() {
  const { store, courses, setActiveView } = useApp();
  const activeOrgs = store.organizations.filter((o) => o.status === 'active').length;
  const totalSeats = store.organizations.reduce((sum, o) => sum + o.employeeCountLabel, 0);

  return (
    <div>
      <PageHeader
        title="Platform Overview Console"
        description="Multi-tenant SaaS operations across registered Indian organizations."
        badge={<Badge tone="navy">Super Admin</Badge>}
        actions={
          <Button variant="primary" size="sm" onClick={() => setActiveView('organizations')}>
            <Building2 className="h-4 w-4" />
            Manage Organizations
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Registered Organizations" value={store.organizations.length} subtitle={`${activeOrgs} active`} icon={Building2} accent="navy" />
        <StatCard label="Licensed Seats" value={totalSeats} subtitle="Across 3 plans" icon={Users} accent="blue" />
        <StatCard label="Global Courses" value={courses.length} subtitle="Shared learning catalogue" icon={TrendingUp} accent="green" />
        <StatCard label="Audit Log Events" value={store.auditLogs.length} subtitle="Cross-tenant governance" icon={Lock} accent="cyan" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <h3 className="text-sm font-semibold text-navy mb-1">Platform Active Learners & Completions</h3>
          <p className="text-xs text-ink-muted mb-4">Aggregate non-sensitive SaaS usage metrics</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PLATFORM_USAGE_TRENDS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF4" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#667085' }} />
                <YAxis tick={{ fontSize: 12, fill: '#667085' }} />
                <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#E8EDF4', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="activeLearners" name="Active Learners" stroke="#101B35" fill="#101B35" fillOpacity={0.1} strokeWidth={2} />
                <Area type="monotone" dataKey="completions" name="Course Completions" stroke="#42C9D5" fill="#42C9D5" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 lg:col-span-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-navy">Recent Tenants</h3>
            <Button size="sm" variant="ghost" onClick={() => setActiveView('organizations')}>
              Manage all
            </Button>
          </div>
          <div className="space-y-3">
            {store.organizations.map((org) => (
              <div key={org.id} className="flex items-center justify-between rounded-lg border border-surface-border p-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-navy">{org.name}</p>
                  <p className="text-[11px] text-ink-muted">
                    {org.plan} • {org.employeeCountLabel} seats
                  </p>
                </div>
                <Badge tone={org.status === 'active' ? 'green' : org.status === 'trial' ? 'cyan' : 'red'}>
                  {org.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
