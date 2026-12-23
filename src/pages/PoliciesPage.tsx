import React, { useMemo, useState } from 'react';
import {
  FileText,
  Lock,
  CheckCircle2,
  Plus,
  Download,
  Eye,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { Card, Badge, Button, PageHeader, Modal, ProgressBar } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { PolicyDocument } from '../types';
import { formatDate } from '../lib/utils';

export function PoliciesPage() {
  const {
    currentUser,
    tenantPolicies,
    tenantAcknowledgements,
    tenantEmployees,
    canAccessRestrictedIcDocs,
    acknowledgePolicy,
    publishPolicy,
    pushToast,
    addAuditLog,
  } = useApp();

  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [viewingPolicy, setViewingPolicy] = useState<PolicyDocument | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);

  const [newPolicy, setNewPolicy] = useState({
    title: '',
    category: 'POSH Policy' as PolicyDocument['category'],
    version: 'v3.3',
    requiresAcknowledgement: true,
    restrictedToIc: false,
    summary: '',
  });

  const empId = currentUser?.employeeId || 'emp-001';
  const canPublish = currentUser?.role === 'hr_admin' || currentUser?.role === 'ic_member';

  const categories = ['All', 'POSH Policy', 'Employee Handbook', 'IC Charter', 'Training Material', ...(canAccessRestrictedIcDocs ? ['Restricted IC Record'] : [])];

  const filtered = useMemo(() => {
    return tenantPolicies.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const q = query.trim().toLowerCase();
      const matchQ = !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [tenantPolicies, category, query]);

  const handleOpenPolicy = (doc: PolicyDocument) => {
    setViewingPolicy(doc);
    if (doc.restrictedToIc) {
      addAuditLog('VIEWED_RESTRICTED_DOC', doc.title, 'security');
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPolicy.title || !newPolicy.summary) return;
    publishPolicy({
      title: newPolicy.title,
      category: newPolicy.category,
      version: newPolicy.version,
      status: 'published',
      restrictedToIc: newPolicy.restrictedToIc,
      requiresAcknowledgement: newPolicy.requiresAcknowledgement,
      effectiveDate: new Date().toISOString().slice(0, 10),
      fileSize: '940 KB',
      summary: newPolicy.summary,
      sections: [
        { heading: '1. Overview', body: newPolicy.summary },
        {
          heading: '2. Applicability',
          body: 'Effective across all registered organization offices, remote work environments, and extended workplace channels.',
        },
      ],
    });
    setPublishOpen(false);
    setNewPolicy({
      title: '',
      category: 'POSH Policy',
      version: 'v3.3',
      requiresAcknowledgement: true,
      restrictedToIc: false,
      summary: '',
    });
  };

  return (
    <div>
      <PageHeader
        title="POSH Policy & Document Repository"
        description="Versioned workplace policies, employee acknowledgements, training decks, and role-restricted IC documentation."
        badge={
          canAccessRestrictedIcDocs ? (
            <Badge tone="navy"><Lock className="h-3 w-3" /> Restricted IC Access Enabled</Badge>
          ) : (
            <Badge tone="blue">{filtered.length} Documents</Badge>
          )
        }
        actions={
          canPublish && (
            <Button onClick={() => setPublishOpen(true)}>
              <Plus className="h-4 w-4" />
              Publish Policy
            </Button>
          )
        }
      />

      {!canAccessRestrictedIcDocs && (
        <div className="mb-5 flex items-center gap-2.5 rounded-card border border-surface-border bg-white px-4 py-3 text-xs text-ink-secondary">
          <ShieldAlert className="h-4 w-4 shrink-0 text-royal" />
          <span>
            <strong>RBAC Protection Active:</strong> Restricted Internal Committee documents are hidden for your current
            role ({currentUser?.role.replace('_', ' ')}). Only explicitly authorized IC members can access them.
          </span>
        </div>
      )}

      <Card className="mb-6 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search policies or documents..."
              className="h-9 w-full rounded-control border border-surface-border pl-9 pr-3 text-sm focus:border-royal focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-control px-3 py-1.5 text-xs font-medium ${
                  category === cat
                    ? 'bg-navy text-white'
                    : 'border border-surface-border bg-white text-ink-secondary hover:bg-surface-bg'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((doc) => {
          const isAcked = tenantAcknowledgements.some(
            (a) => a.policyId === doc.id && a.employeeId === empId,
          );
          const totalAcks = tenantAcknowledgements.filter((a) => a.policyId === doc.id).length;
          const ackPct =
            tenantEmployees.length > 0 ? Math.round((totalAcks / tenantEmployees.length) * 100) : 0;

          return (
            <Card key={doc.id} className="flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge tone={doc.restrictedToIc ? 'navy' : doc.category === 'POSH Policy' ? 'blue' : 'neutral'}>
                      {doc.restrictedToIc && <Lock className="h-3 w-3" />}
                      {doc.category}
                    </Badge>
                    <Badge tone="cyan">{doc.version}</Badge>
                  </div>
                  <span className="text-[11px] text-ink-muted">{doc.fileSize}</span>
                </div>

                <h3 className="mt-3 text-base font-semibold text-navy">{doc.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{doc.summary}</p>
                <p className="mt-2 text-[11px] text-ink-muted">
                  Updated {formatDate(doc.updatedAt)} by {doc.updatedBy}
                </p>

                {/* Acknowledgement Progress for HR */}
                {doc.requiresAcknowledgement && (currentUser?.role === 'hr_admin' || currentUser?.role === 'super_admin') && (
                  <div className="mt-4 rounded-lg bg-surface-bg p-3">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="font-medium text-ink-secondary">Employee Acknowledgement</span>
                      <span className="font-semibold text-navy tabular-nums">
                        {totalAcks} / {tenantEmployees.length} ({ackPct}%)
                      </span>
                    </div>
                    <ProgressBar value={ackPct} color={ackPct >= 80 ? 'bg-success' : 'bg-royal'} />
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-surface-border pt-3.5">
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleOpenPolicy(doc)}>
                    <Eye className="h-3.5 w-3.5" /> View
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => pushToast('Download started', `${doc.title} (${doc.version})`, 'info')}
                  >
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {doc.requiresAcknowledgement && (currentUser?.role === 'employee' || currentUser?.role === 'ic_member') && (
                  isAcked ? (
                    <Badge tone="green">
                      <CheckCircle2 className="h-3 w-3" /> Acknowledged
                    </Badge>
                  ) : (
                    <Button size="sm" onClick={() => acknowledgePolicy(doc.id)}>
                      Acknowledge Policy
                    </Button>
                  )
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* View Policy Modal */}
      <Modal
        open={Boolean(viewingPolicy)}
        onClose={() => setViewingPolicy(null)}
        title={viewingPolicy?.title || ''}
        subtitle={
          viewingPolicy
            ? `${viewingPolicy.category} • Version ${viewingPolicy.version} • Effective ${formatDate(viewingPolicy.effectiveDate)}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {viewingPolicy && (
          <div className="space-y-4">
            {viewingPolicy.restrictedToIc && (
              <div className="rounded-lg bg-navy px-4 py-2.5 text-xs text-cyan-brand flex items-center gap-2">
                <Lock className="h-4 w-4 shrink-0" />
                Confidential IC Governance Document — Access audited.
              </div>
            )}
            <div className="space-y-4 text-sm text-ink-secondary">
              {viewingPolicy.sections.map((sec) => (
                <div key={sec.heading}>
                  <h4 className="font-semibold text-navy">{sec.heading}</h4>
                  <p className="mt-1 text-xs leading-relaxed">{sec.body}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-surface-border pt-4">
              <Button variant="outline" onClick={() => setViewingPolicy(null)}>
                Close
              </Button>
              {viewingPolicy.requiresAcknowledgement &&
                (currentUser?.role === 'employee' || currentUser?.role === 'ic_member') &&
                !tenantAcknowledgements.some((a) => a.policyId === viewingPolicy.id && a.employeeId === empId) && (
                  <Button
                    onClick={() => {
                      acknowledgePolicy(viewingPolicy.id);
                      setViewingPolicy(null);
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    I Have Read & Acknowledge
                  </Button>
                )}
            </div>
          </div>
        )}
      </Modal>

      {/* Publish New Policy Modal */}
      <Modal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        title="Publish New Policy Document"
        subtitle="Published documents trigger in-app notifications for employees."
      >
        <form onSubmit={handlePublish} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Document Title *</label>
            <input
              required
              value={newPolicy.title}
              onChange={(e) => setNewPolicy({ ...newPolicy, title: e.target.value })}
              placeholder="e.g., POSH Policy Addendum — Remote Offsites"
              className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Category</label>
              <select
                value={newPolicy.category}
                onChange={(e) =>
                  setNewPolicy({ ...newPolicy, category: e.target.value as PolicyDocument['category'] })
                }
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              >
                <option>POSH Policy</option>
                <option>Employee Handbook</option>
                <option>IC Charter</option>
                <option>Training Material</option>
                {canAccessRestrictedIcDocs && <option>Restricted IC Record</option>}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Version</label>
              <input
                value={newPolicy.version}
                onChange={(e) => setNewPolicy({ ...newPolicy, version: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Summary *</label>
            <textarea
              required
              rows={3}
              value={newPolicy.summary}
              onChange={(e) => setNewPolicy({ ...newPolicy, summary: e.target.value })}
              placeholder="Brief overview of what changed and who should read this policy..."
              className="w-full rounded-control border border-surface-border px-3 py-2 text-sm focus:border-royal focus:outline-none"
            />
          </div>
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newPolicy.requiresAcknowledgement}
                onChange={(e) => setNewPolicy({ ...newPolicy, requiresAcknowledgement: e.target.checked })}
              />
              <span>Require employee acknowledgement</span>
            </label>
            {canAccessRestrictedIcDocs && (
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={newPolicy.restrictedToIc}
                  onChange={(e) => setNewPolicy({ ...newPolicy, restrictedToIc: e.target.checked })}
                />
                <span>Restrict access exclusively to authorized IC members</span>
              </label>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setPublishOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              <FileText className="h-4 w-4" />
              Publish Document
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
