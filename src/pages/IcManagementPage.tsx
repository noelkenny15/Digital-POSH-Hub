import React, { useState } from 'react';
import { UserCheck, Mail, Phone, MapPin, Calendar, CheckCircle2, Lock, Plus } from 'lucide-react';
import { Card, Badge, Button, PageHeader, Modal } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { IcMember } from '../types';
import { formatDate, getInitials } from '../lib/utils';

export function IcManagementPage() {
  const { currentUser, tenantIcMembers, canAccessRestrictedIcDocs, addIcMember, setActiveView } = useApp();
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    role: 'Internal Member' as IcMember['role'],
    designation: '',
    departmentOrOrg: '',
    email: '',
    phone: '',
    location: 'Mumbai',
    appointmentDate: '2026-12-01',
    tenureEndDate: '2029-11-30',
  });

  const canManage = currentUser?.role === 'hr_admin' || currentUser?.role === 'ic_member';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    addIcMember({
      ...form,
      orientationCompleted: false,
      authorizedForRestrictedDocs: true,
    });
    setAddOpen(false);
    setForm({
      name: '',
      role: 'Internal Member',
      designation: '',
      departmentOrOrg: '',
      email: '',
      phone: '',
      location: 'Mumbai',
      appointmentDate: '2026-12-01',
      tenureEndDate: '2029-11-30',
    });
  };

  return (
    <div>
      <PageHeader
        title="Internal Committee (IC) Management"
        description="Official directory, tenure tracking, orientation records, and role-gated access governance."
        badge={
          <Badge tone={canAccessRestrictedIcDocs ? 'navy' : 'cyan'}>
            {canAccessRestrictedIcDocs ? 'Restricted IC Authorized' : 'Directory View'}
          </Badge>
        }
        actions={
          canManage && (
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Add IC Member
            </Button>
          )
        }
      />

      <div className="mb-6 flex flex-col gap-3 rounded-card border border-royal-100 bg-royal-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs text-navy">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-royal" />
          <p className="leading-relaxed">
            <strong>Strict Access Boundary:</strong> This module displays IC composition, tenure, and orientation
            readiness only. It intentionally excludes complaint investigation or case management records. Restricted IC
            governance documents are accessible only to explicitly authorized IC members.
          </p>
        </div>
        {canAccessRestrictedIcDocs && (
          <Button size="sm" variant="navy" className="shrink-0" onClick={() => setActiveView('policies')}>
            Restricted Docs
          </Button>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {tenantIcMembers.map((member) => (
          <Card key={member.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-cyan-brand">
                  {getInitials(member.name)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-navy">{member.name}</h3>
                  <p className="text-xs text-ink-secondary">{member.designation}</p>
                  <p className="text-[11px] text-ink-muted">{member.departmentOrOrg}</p>
                </div>
              </div>
              <Badge
                tone={
                  member.role === 'Presiding Officer'
                    ? 'navy'
                    : member.role === 'External Member'
                    ? 'cyan'
                    : 'blue'
                }
              >
                {member.role}
              </Badge>
            </div>

            <div className="mt-4 grid gap-2 border-t border-surface-border pt-4 text-xs text-ink-secondary sm:grid-cols-2">
              <span className="inline-flex items-center gap-1.5 truncate">
                <Mail className="h-3.5 w-3.5 text-ink-muted shrink-0" /> {member.email}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-ink-muted shrink-0" /> {member.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-ink-muted shrink-0" /> {member.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-ink-muted shrink-0" /> Tenure: {formatDate(member.tenureEndDate)}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-bg px-3 py-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-navy">
                <CheckCircle2
                  className={`h-3.5 w-3.5 ${member.orientationCompleted ? 'text-success' : 'text-warning-dark'}`}
                />
                {member.orientationCompleted
                  ? `Orientation Completed (${formatDate(member.orientationDate || '')})`
                  : 'Orientation Pending'}
              </span>
              <span className="text-ink-muted">Appointed {formatDate(member.appointmentDate)}</span>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Internal Committee Member">
        <form onSubmit={handleSubmit} className="space-y-3.5">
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
              <label className="mb-1 block text-xs font-medium text-ink">IC Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as IcMember['role'] })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              >
                <option>Presiding Officer</option>
                <option>Internal Member</option>
                <option>External Member</option>
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Designation</label>
              <input
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Department / External Org</label>
              <input
                value={form.departmentOrOrg}
                onChange={(e) => setForm({ ...form, departmentOrOrg: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Location</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Appointment Date</label>
              <input
                type="date"
                value={form.appointmentDate}
                onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Tenure End Date</label>
              <input
                type="date"
                value={form.tenureEndDate}
                onChange={(e) => setForm({ ...form, tenureEndDate: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              <UserCheck className="h-4 w-4" />
              Save Member
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
