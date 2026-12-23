import React, { useState } from 'react';
import { Award, Download, Printer, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Card, Badge, Button, PageHeader, Modal, EmptyState } from '../components/ui/Primitives';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { Certificate } from '../types';
import { formatDate } from '../lib/utils';

export function CertificatesPage() {
  const { currentUser, tenantCertificates, setActiveView, pushToast } = useApp();
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  const visibleCerts =
    currentUser?.role === 'employee'
      ? tenantCertificates.filter((c) => c.employeeId === currentUser.employeeId)
      : tenantCertificates;

  return (
    <div>
      <PageHeader
        title="Completion Certificates"
        description="Verified certificates generated automatically upon passing POSH awareness assessments."
        badge={<Badge tone="green">{visibleCerts.length} Issued</Badge>}
      />

      {visibleCerts.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates earned yet"
          description="Complete a course module and pass its knowledge assessment to receive your certificate."
          action={
            <Button onClick={() => setActiveView('courses')}>Browse Courses</Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleCerts.map((cert) => (
            <Card key={cert.id} className="overflow-hidden">
              <div className="bg-navy px-5 py-4 text-white flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-brand">
                  <ShieldCheck className="h-4 w-4" /> Verified Record
                </span>
                <Badge tone="green" className="border-success/40 bg-success/20 text-emerald-200">
                  Score {cert.score}%
                </Badge>
              </div>
              <div className="p-5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                  {cert.certificateCode}
                </p>
                <h3 className="mt-1.5 text-sm font-bold text-navy">{cert.courseTitle}</h3>
                <p className="mt-1 text-xs text-ink-secondary">Awarded to {cert.employeeName}</p>
                <div className="mt-4 flex items-center justify-between border-t border-surface-border pt-3 text-[11px] text-ink-muted">
                  <span>Issued: {formatDate(cert.issuedAt)}</span>
                  <span>Valid: {formatDate(cert.validUntil)}</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" className="flex-1" onClick={() => setSelectedCert(cert)}>
                    Preview Certificate
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => pushToast('Certificate ready', `Prepared printable copy for ${cert.certificateCode}.`, 'info')}
                  >
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Certificate Preview Modal */}
      <Modal
        open={Boolean(selectedCert)}
        onClose={() => setSelectedCert(null)}
        title="Certificate Preview"
        maxWidth="max-w-2xl"
      >
        {selectedCert && (
          <div className="space-y-4">
            <div className="rounded-card border-2 border-navy/15 bg-gradient-to-b from-white to-surface-bg p-8 text-center shadow-inner">
              <div className="flex justify-center">
                <BrandLogo />
              </div>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-royal">
                Certificate of Completion
              </p>
              <p className="mt-3 text-xs text-ink-secondary">This certifies that</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy">{selectedCert.employeeName}</h2>
              <p className="mt-1 text-xs font-medium text-ink-muted">{selectedCert.organizationName}</p>
              <p className="mt-4 text-xs text-ink-secondary">has successfully completed the awareness program</p>
              <h3 className="mt-1 text-base font-bold text-navy">{selectedCert.courseTitle}</h3>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-6 border-t border-surface-border pt-5 text-xs">
                <div>
                  <p className="text-ink-muted">Assessment Score</p>
                  <p className="font-bold text-success-dark tabular-nums">{selectedCert.score}%</p>
                </div>
                <div>
                  <p className="text-ink-muted">Issued Date</p>
                  <p className="font-semibold text-navy">{formatDate(selectedCert.issuedAt)}</p>
                </div>
                <div>
                  <p className="text-ink-muted">Credential ID</p>
                  <p className="font-mono text-[11px] font-semibold text-navy">{selectedCert.certificateCode}</p>
                </div>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-[11px] text-success-dark">
                <CheckCircle2 className="h-3.5 w-3.5" /> Educational awareness record • Digital POSH Hub
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelectedCert(null)}>
                Close
              </Button>
              <Button variant="navy" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Print / Save PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
