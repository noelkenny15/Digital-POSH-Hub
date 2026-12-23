import React, { useMemo, useState } from 'react';
import {
  Search,
  UserPlus,
  Download,
  Building2,
  ShieldCheck,
  Bell,
  CheckCircle2,
  UserCircle,
  Mail,
  MapPin,
} from 'lucide-react';
import { Card, Badge, Button, PageHeader, Modal, ProgressBar } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { downloadCsv, formatDate, getInitials } from '../lib/utils';

/* ==================== EMPLOYEES ==================== */
export function EmployeesPage() {
  const { tenantEmployees, tenantAssignments, tenantDepartments, addEmployee, sendReminder, courses } = useApp();
  const [query, setQuery] = useState('');
  const [dept, setDept] = useState('All');
  const [loc, setLoc] = useState('All');
  const [addOpen, setAddOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    employeeCode: `ABC-${Math.floor(120 + Math.random() * 800)}`,
    department: tenantDepartments[0]?.name || 'Engineering',
    location: 'Mumbai',
    designation: '',
    managerName: '',
    isManager: false,
  });

  const depts = ['All', ...Array.from(new Set(tenantEmployees.map((e) => e.department)))];
  const locs = ['All', ...Array.from(new Set(tenantEmployees.map((e) => e.location)))];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tenantEmployees.filter(
      (e) =>
        (dept === 'All' || e.department === dept) &&
        (loc === 'All' || e.location === loc) &&
        (!q || e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.employeeCode.toLowerCase().includes(q)),
    );
  }, [tenantEmployees, dept, loc, query]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    addEmployee({
      ...form,
      joinDate: new Date().toISOString().slice(0, 10),
      status: 'active',
    });
    setAddOpen(false);
    setForm({
      name: '',
      email: '',
      employeeCode: `ABC-${Math.floor(120 + Math.random() * 800)}`,
      department: tenantDepartments[0]?.name || 'Engineering',
      location: 'Mumbai',
      designation: '',
      managerName: '',
      isManager: false,
    });
  };

  return (
    <div>
      <PageHeader
        title="Employee Directory"
        description="Tenant-isolated employee roster with live POSH training status."
        badge={<Badge tone="blue">{filtered.length} Employees</Badge>}
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Add Employee
          </Button>
        }
      />

      <Card className="mb-5 p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email, or employee ID..."
              className="h-9 w-full rounded-control border border-surface-border pl-9 pr-3 text-sm focus:border-royal focus:outline-none"
            />
          </div>
          <select
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            className="h-9 rounded-control border border-surface-border bg-white px-3 text-sm focus:border-royal focus:outline-none"
          >
            {depts.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select
            value={loc}
            onChange={(e) => setLoc(e.target.value)}
            className="h-9 rounded-control border border-surface-border bg-white px-3 text-sm focus:border-royal focus:outline-none"
          >
            {locs.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-bg text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Employee</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Training Progress</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filtered.map((emp) => {
                const asgs = tenantAssignments.filter((a) => a.employeeId === emp.id);
                const done = asgs.filter((a) => a.status === 'completed').length;
                const pendingAsg = asgs.find((a) => a.status !== 'completed');
                return (
                  <tr key={emp.id} className="hover:bg-surface-bg/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white">
                          {getInitials(emp.name)}
                        </div>
                        <div>
                          <p className="font-semibold text-navy">{emp.name}</p>
                          <p className="text-[11px] text-ink-muted">{emp.employeeCode} • {emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-secondary">{emp.department}</td>
                    <td className="px-4 py-3 text-ink-secondary">{emp.location}</td>
                    <td className="px-4 py-3 font-medium text-navy tabular-nums">
                      {done} / {asgs.length} completed
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={emp.status === 'active' ? 'green' : 'amber'}>{emp.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {pendingAsg ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const c = courses.find((x) => x.id === pendingAsg.courseId);
                            sendReminder(emp.id, c?.title || 'POSH Awareness Training');
                          }}
                        >
                          <Bell className="h-3 w-3" /> Remind
                        </Button>
                      ) : (
                        <span className="text-[11px] text-success-dark inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Up to date
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Employee to Organization">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Work Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Department</label>
              <input
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Location</label>
              <select
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              >
                <option>Mumbai</option>
                <option>Bengaluru</option>
                <option>Hyderabad</option>
                <option>Pune</option>
                <option>Delhi NCR</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Designation</label>
            <input
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Add Employee</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ==================== DEPARTMENTS ==================== */
export function DepartmentsPage() {
  const { tenantDepartments, tenantEmployees, tenantAssignments } = useApp();

  return (
    <div>
      <PageHeader
        title="Departments & Locations"
        description="Department-level headcount and POSH training completion targets."
      />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {tenantDepartments.map((dept) => {
          const emps = tenantEmployees.filter((e) => e.department === dept.name);
          const empIds = new Set(emps.map((e) => e.id));
          const asgs = tenantAssignments.filter((a) => empIds.has(a.employeeId));
          const done = asgs.filter((a) => a.status === 'completed').length;
          const pct = asgs.length ? Math.round((done / asgs.length) * 100) : 0;

          return (
            <Card key={dept.id} className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-royal-50 text-royal">
                  <Building2 className="h-5 w-5" />
                </div>
                <Badge tone={pct >= 80 ? 'green' : pct >= 50 ? 'amber' : 'blue'}>{pct}% Complete</Badge>
              </div>
              <h3 className="mt-4 text-base font-bold text-navy">{dept.name}</h3>
              <p className="text-xs text-ink-secondary">Department Head: {dept.headName}</p>
              <p className="mt-1 text-[11px] text-ink-muted">{dept.headcount} org seats • {emps.length} sampled records</p>
              <div className="mt-4">
                <ProgressBar value={pct} color={pct >= 80 ? 'bg-success' : 'bg-royal'} />
                <p className="mt-1.5 text-[11px] text-ink-muted">
                  Target: {dept.targetCompletionPct}% completion • {done}/{asgs.length} assignments done
                </p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== REPORTS ==================== */
export function ReportsPage() {
  const { currentOrg, tenantEmployees, tenantAssignments, tenantAcknowledgements, tenantPolicies, courses, pushToast } = useApp();
  const [statusFilter, setStatusFilter] = useState('All');

  const rows = tenantAssignments
    .filter((a) => statusFilter === 'All' || a.status === statusFilter)
    .map((a) => {
      const emp = tenantEmployees.find((e) => e.id === a.employeeId);
      const course = courses.find((c) => c.id === a.courseId);
      return {
        id: a.id,
        employee: emp?.name || 'Unknown',
        department: emp?.department || '—',
        location: emp?.location || '—',
        course: course?.title || a.courseId,
        status: a.status,
        dueDate: a.dueDate,
      };
    });

  const exportTrainingCsv = () => {
    downloadCsv(
      `${(currentOrg?.name || 'org').replace(/\s+/g, '_')}_Training_Report.csv`,
      ['Employee', 'Department', 'Location', 'Course', 'Status', 'Due Date'],
      rows.map((r) => [r.employee, r.department, r.location, r.course, r.status, r.dueDate]),
    );
    pushToast('Training report exported', `Downloaded ${rows.length} rows as CSV.`);
  };

  const exportPolicyCsv = () => {
    const policy = tenantPolicies.find((p) => p.requiresAcknowledgement);
    if (!policy) return;
    downloadCsv(
      `${(currentOrg?.name || 'org').replace(/\s+/g, '_')}_Policy_Acknowledgement_Report.csv`,
      ['Employee', 'Department', 'Location', 'Policy', 'Version', 'Status'],
      tenantEmployees.map((emp) => {
        const ack = tenantAcknowledgements.find((a) => a.policyId === policy.id && a.employeeId === emp.id);
        return [
          emp.name,
          emp.department,
          emp.location,
          policy.title,
          policy.version,
          ack ? `Acknowledged (${formatDate(ack.acknowledgedAt)})` : 'Pending',
        ];
      }),
    );
    pushToast('Policy report exported', 'Downloaded acknowledgement summary as CSV.');
  };

  return (
    <div>
      <PageHeader
        title="Compliance Reports & Exports"
        description="Download non-sensitive training completion and policy acknowledgement records for management reviews."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={exportPolicyCsv}>
              <Download className="h-4 w-4" />
              Policy Ack. CSV
            </Button>
            <Button size="sm" onClick={exportTrainingCsv}>
              <Download className="h-4 w-4" />
              Training CSV
            </Button>
          </>
        }
      />

      <Card className="mb-5 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'completed', 'in_progress', 'assigned', 'overdue'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-control px-3 py-1.5 text-xs font-medium capitalize ${
                statusFilter === st
                  ? 'bg-navy text-white'
                  : 'border border-surface-border bg-white text-ink-secondary hover:bg-surface-bg'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
        <span className="text-xs text-ink-muted">{rows.length} matching records</span>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-bg text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Employee</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Due Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-surface-bg/60">
                  <td className="px-5 py-3 font-medium text-navy">{r.employee}</td>
                  <td className="px-4 py-3 text-ink-secondary">{r.department}</td>
                  <td className="px-4 py-3 text-ink-secondary">{r.location}</td>
                  <td className="px-4 py-3 text-ink-secondary">{r.course}</td>
                  <td className="px-4 py-3 text-ink-secondary">{formatDate(r.dueDate)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={r.status === 'completed' ? 'green' : r.status === 'overdue' ? 'red' : r.status === 'in_progress' ? 'amber' : 'blue'}>
                      {r.status.replace('_', ' ')}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ==================== SETTINGS ==================== */
export function SettingsPage() {
  const { currentOrg, pushToast } = useApp();
  return (
    <div>
      <PageHeader
        title="Organization Settings"
        description="Privacy, retention, and awareness workspace configuration."
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-semibold text-navy flex items-center gap-2">
            <Building2 className="h-4 w-4 text-royal" /> Organization Profile
          </h3>
          <div className="grid gap-3 text-xs">
            <div className="flex justify-between border-b border-surface-border pb-2">
              <span className="text-ink-muted">Legal Name</span>
              <span className="font-semibold text-navy">{currentOrg?.name || '—'}</span>
            </div>
            <div className="flex justify-between border-b border-surface-border pb-2">
              <span className="text-ink-muted">Domain</span>
              <span className="font-semibold text-navy">{currentOrg?.domain || '—'}</span>
            </div>
            <div className="flex justify-between border-b border-surface-border pb-2">
              <span className="text-ink-muted">Locations</span>
              <span className="font-semibold text-navy">{currentOrg?.locations.join(', ') || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Active Policy Version</span>
              <Badge tone="cyan">{currentOrg?.poshPolicyVersion || 'v3.2'}</Badge>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-semibold text-navy flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-success" /> Data Privacy & DPDP Controls
          </h3>
          <p className="text-xs leading-relaxed text-ink-secondary">
            Digital POSH Hub follows data minimization principles aligned with India’s Digital Personal Data Protection
            framework. Training logs contain only essential awareness metadata; restricted IC documents require explicit
            role authorization.
          </p>
          <Button variant="outline" size="sm" onClick={() => pushToast('Preferences saved', 'Organization security settings updated.', 'info')}>
            Save Security Preferences
          </Button>
        </Card>
      </div>
    </div>
  );
}

/* ==================== PROFILE ==================== */
export function ProfilePage() {
  const { currentUser, currentOrg, tenantCertificates, tenantSimulatorAttempts } = useApp();
  if (!currentUser) return null;
  const myCerts = tenantCertificates.filter((c) => c.employeeId === currentUser.employeeId);
  const mySims = tenantSimulatorAttempts.filter((s) => s.employeeId === currentUser.employeeId);

  return (
    <div>
      <PageHeader title="My Profile" description="Your account details and personal learning summary." />
      <Card className="p-6 max-w-2xl">
        <div className="flex items-center gap-4 border-b border-surface-border pb-5">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold text-white"
            style={{ backgroundColor: currentUser.avatarColor }}
          >
            {getInitials(currentUser.name)}
          </div>
          <div>
            <h2 className="text-lg font-bold text-navy">{currentUser.name}</h2>
            <p className="text-xs text-ink-secondary">{currentUser.title} • {currentUser.department}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <Badge tone="blue">{currentUser.role.replace('_', ' ').toUpperCase()}</Badge>
              {currentUser.icAuthorized && <Badge tone="navy">IC Authorized</Badge>}
            </div>
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 text-xs text-ink-secondary">
          <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-ink-muted" /> {currentUser.email}</p>
          <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-ink-muted" /> {currentUser.location}</p>
          <p className="flex items-center gap-2"><Building2 className="h-4 w-4 text-ink-muted" /> {currentOrg?.name || 'Platform Operations'}</p>
          <p className="flex items-center gap-2"><UserCircle className="h-4 w-4 text-ink-muted" /> {myCerts.length} Certificates • {mySims.length} Simulator Runs</p>
        </div>
      </Card>
    </div>
  );
}
