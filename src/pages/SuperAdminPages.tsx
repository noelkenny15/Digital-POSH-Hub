import React, { useState } from 'react';
import {
  Building2,
  Plus,
  CreditCard,
  ShieldAlert,
  Cpu,
  MessageSquareText,
  Sparkles,
  Languages,
  FileEdit,
  Compass,
  FileBarChart,
} from 'lucide-react';
import { Card, Badge, Button, PageHeader, Modal } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { Organization } from '../types';
import { formatDate, formatDateTime } from '../lib/utils';

/* ==================== ORGANIZATIONS ==================== */
export function OrganizationsPage() {
  const { store, addOrganization, toggleOrganizationStatus } = useApp();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    industry: 'Technology & SaaS',
    employeeCountLabel: 120,
    locationsText: 'Mumbai, Bengaluru',
    plan: 'Growth' as Organization['plan'],
    domain: '',
    hrContactName: '',
    hrContactEmail: '',
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.hrContactEmail) return;
    addOrganization({
      name: form.name,
      industry: form.industry,
      employeeCountLabel: Number(form.employeeCountLabel),
      locations: form.locationsText.split(',').map((s) => s.trim()).filter(Boolean),
      plan: form.plan,
      status: 'active',
      domain: form.domain || 'company.in',
      hrContactName: form.hrContactName || 'HR Admin',
      hrContactEmail: form.hrContactEmail,
      poshPolicyVersion: 'v1.0',
      subscriptionRenewal: '2027-12-20T00:00:00Z',
    });
    setOpen(false);
    setForm({
      name: '',
      industry: 'Technology & SaaS',
      employeeCountLabel: 120,
      locationsText: 'Mumbai, Bengaluru',
      plan: 'Growth',
      domain: '',
      hrContactName: '',
      hrContactEmail: '',
    });
  };

  return (
    <div>
      <PageHeader
        title="Organization Management"
        description="Onboard, activate, or deactivate multi-tenant organization workspaces."
        badge={<Badge tone="navy">{store.organizations.length} Tenants</Badge>}
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Organization
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-bg text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Organization</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Seats</th>
                <th className="px-4 py-3 font-semibold">HR Admin Contact</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {store.organizations.map((org) => (
                <tr key={org.id} className="hover:bg-surface-bg/60">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-navy">{org.name}</p>
                    <p className="text-[11px] text-ink-muted">{org.industry} • {org.locations.join(', ')}</p>
                  </td>
                  <td className="px-4 py-3.5"><Badge tone="blue">{org.plan}</Badge></td>
                  <td className="px-4 py-3.5 tabular-nums font-medium text-navy">{org.employeeCountLabel}</td>
                  <td className="px-4 py-3.5 text-ink-secondary">
                    <p className="font-medium text-navy">{org.hrContactName}</p>
                    <p className="text-[11px] text-ink-muted">{org.hrContactEmail}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={org.status === 'active' ? 'green' : org.status === 'trial' ? 'cyan' : 'red'}>
                      {org.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Button size="sm" variant="outline" onClick={() => toggleOrganizationStatus(org.id)}>
                      {org.status === 'active' ? 'Deactivate' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Onboard New Organization">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Organization Legal Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Horizon Labs India Pvt. Ltd."
              className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Subscription Plan</label>
              <select
                value={form.plan}
                onChange={(e) => setForm({ ...form, plan: e.target.value as Organization['plan'] })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              >
                <option>Starter</option>
                <option>Growth</option>
                <option>Enterprise</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Licensed Seats</label>
              <input
                type="number"
                value={form.employeeCountLabel}
                onChange={(e) => setForm({ ...form, employeeCountLabel: Number(e.target.value) })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">HR Admin Name *</label>
              <input
                required
                value={form.hrContactName}
                onChange={(e) => setForm({ ...form, hrContactName: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">HR Admin Email *</label>
              <input
                required
                type="email"
                value={form.hrContactEmail}
                onChange={(e) => setForm({ ...form, hrContactEmail: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Locations (comma separated)</label>
            <input
              value={form.locationsText}
              onChange={(e) => setForm({ ...form, locationsText: e.target.value })}
              className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">
              <Building2 className="h-4 w-4" />
              Create Tenant
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ==================== PLATFORM USERS ==================== */
export function PlatformUsersPage() {
  const { store } = useApp();
  return (
    <div>
      <PageHeader title="Platform Users" description="All authenticated tenant administrators, employees, and IC accounts." />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-bg text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Tenant</th>
                <th className="px-4 py-3 font-semibold">IC Auth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {store.users.map((u) => {
                const org = store.organizations.find((o) => o.id === u.organizationId);
                return (
                  <tr key={u.id}>
                    <td className="px-5 py-3 font-semibold text-navy">{u.name}</td>
                    <td className="px-4 py-3 text-ink-secondary">{u.email}</td>
                    <td className="px-4 py-3"><Badge tone="blue">{u.role.replace('_', ' ')}</Badge></td>
                    <td className="px-4 py-3 text-ink-secondary">{org?.name || 'Platform Operations'}</td>
                    <td className="px-4 py-3">
                      <Badge tone={u.icAuthorized ? 'navy' : 'neutral'}>{u.icAuthorized ? 'Authorized' : 'No'}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ==================== SUBSCRIPTIONS ==================== */
export function SubscriptionsPage() {
  const { store } = useApp();
  return (
    <div>
      <PageHeader title="Subscriptions & Renewals" description="Commercial tier overview across registered tenants." />
      <div className="grid gap-5 md:grid-cols-3">
        {store.organizations.map((org) => (
          <Card key={org.id} className="p-5">
            <div className="flex items-center justify-between">
              <CreditCard className="h-5 w-5 text-royal" />
              <Badge tone={org.status === 'active' ? 'green' : 'cyan'}>{org.status}</Badge>
            </div>
            <h3 className="mt-3 text-base font-bold text-navy">{org.name}</h3>
            <p className="mt-1 text-xs text-ink-secondary">{org.plan} Plan • {org.employeeCountLabel} seats</p>
            <p className="mt-4 border-t border-surface-border pt-3 text-[11px] text-ink-muted">
              Next Renewal: <strong className="text-navy">{formatDate(org.subscriptionRenewal)}</strong>
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ==================== AUDIT LOGS ==================== */
export function AuditLogsPage() {
  const { store } = useApp();
  return (
    <div>
      <PageHeader title="System Activity & Audit Logs" description="Traceable log of tenant onboarding, policy publications, assignments, and restricted IC document access." />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-bg text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Timestamp</th>
                <th className="px-4 py-3 font-semibold">Actor</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Resource</th>
                <th className="px-4 py-3 font-semibold">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {store.auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-bg/60">
                  <td className="px-5 py-3 text-ink-muted whitespace-nowrap">{formatDateTime(log.timestamp)}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy">{log.actorName}</p>
                    <p className="text-[10px] text-ink-muted">{log.actorRole}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-royal">{log.action}</td>
                  <td className="px-4 py-3 text-ink-secondary">{log.resource}</td>
                  <td className="px-4 py-3">
                    <Badge tone={log.severity === 'security' ? 'navy' : log.severity === 'warning' ? 'amber' : 'neutral'}>
                      {log.severity}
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

/* ==================== FUTURE AI CAPABILITIES ==================== */
export function AiRoadmapPage() {
  const { setActiveView } = useApp();
  const capabilities = [
    {
      icon: MessageSquareText,
      title: 'POSH Knowledge Assistant',
      status: 'Planned • Q2',
      desc: 'Answers general POSH awareness questions strictly from organization-approved policies and learning guides — never providing legal advice.',
    },
    {
      icon: Sparkles,
      title: 'AI Quiz Generation',
      status: 'Planned • Q2',
      desc: 'Helps HR administrators draft knowledge-check questions directly from approved course content for human review.',
    },
    {
      icon: Languages,
      title: 'Multilingual Learning',
      status: 'Planned • Q3',
      desc: 'Localizes POSH training modules and awareness summaries across Hindi, Marathi, Tamil, Telugu, Kannada, and Bengali.',
    },
    {
      icon: FileEdit,
      title: 'AI Content Assistant',
      status: 'Planned • Q3',
      desc: 'Assists People teams in drafting respectful workplace posters, reminders, and townhall announcements.',
    },
    {
      icon: Compass,
      title: 'Learning Recommendations',
      status: 'Planned • Q4',
      desc: 'Suggests relevant refresher modules based on employee role (individual contributor, manager, or IC member) and progress.',
    },
    {
      icon: FileBarChart,
      title: 'AI Report Assistant',
      status: 'Planned • Q4',
      desc: 'Summarizes non-sensitive completion and participation statistics for executive governance reviews.',
    },
  ];

  return (
    <div>
      <PageHeader
        title="AI Architecture & Future Capabilities"
        description="Responsible AI roadmap layered onto Digital POSH Hub’s controlled rubric and approved-content architecture."
        badge={<Badge tone="cyan"><Cpu className="h-3 w-3" /> LLM-Ready Architecture</Badge>}
        actions={
          <Button variant="navy" size="sm" onClick={() => setActiveView('simulator')}>
            Try Live Scenario Simulator
          </Button>
        }
      />

      <div className="mb-6 flex items-start gap-3 rounded-card border border-royal-100 bg-royal-50/70 p-4 text-xs text-navy">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-royal" />
        <p className="leading-relaxed">
          <strong>Responsible AI Guardrails:</strong> All AI capabilities are scoped to education, drafting assistance,
          and non-sensitive analytics. AI will never provide definitive legal advice, evaluate real workplace complaints,
          or produce employee misconduct/credibility scores.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {capabilities.map((cap) => (
          <Card key={cap.title} className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-royal-50 text-royal">
                <cap.icon className="h-5 w-5" />
              </div>
              <Badge tone="neutral">{cap.status}</Badge>
            </div>
            <h3 className="mt-4 text-sm font-bold text-navy">{cap.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{cap.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
