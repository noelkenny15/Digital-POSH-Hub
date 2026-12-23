import React, { useState } from 'react';
import { CalendarClock, Video, Users, MapPin, Plus, PlayCircle } from 'lucide-react';
import { Card, Badge, Button, PageHeader, Modal } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { TrainingSession } from '../types';
import { formatDateTime } from '../lib/utils';

export function SessionsPage() {
  const { currentUser, tenantSessions, scheduleSession, pushToast } = useApp();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    type: 'Live Webinar' as TrainingSession['type'],
    facilitator: 'Ananya Deshmukh',
    scheduledAt: '2027-01-22T10:30',
    durationMinutes: 60,
    locationOrLink: 'Microsoft Teams / Zoom Enterprise',
    targetAudience: 'All Employees',
    description: '',
  });

  const canSchedule = currentUser?.role === 'hr_admin' || currentUser?.role === 'ic_member';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) return;
    scheduleSession({
      ...form,
      status: form.type === 'Recorded Session' ? 'recorded' : 'upcoming',
    });
    setOpen(false);
    setForm({
      title: '',
      type: 'Live Webinar',
      facilitator: 'Ananya Deshmukh',
      scheduledAt: '2027-01-22T10:30',
      durationMinutes: 60,
      locationOrLink: 'Microsoft Teams / Zoom Enterprise',
      targetAudience: 'All Employees',
      description: '',
    });
  };

  return (
    <div>
      <PageHeader
        title="Live & Recorded Training Sessions"
        description="Coordinate interactive townhalls, manager workshops, IC orientation refreshers, and on-demand recordings."
        actions={
          canSchedule && (
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              Schedule Session
            </Button>
          )
        }
      />

      <div className="grid gap-5 md:grid-cols-2">
        {tenantSessions.map((ses) => (
          <Card key={ses.id} className="p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge tone={ses.type === 'IC Orientation' ? 'navy' : ses.status === 'recorded' ? 'cyan' : 'blue'}>
                  {ses.type}
                </Badge>
                <span className="text-[11px] font-medium text-ink-muted">{ses.durationMinutes} min</span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-navy">{ses.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{ses.description}</p>

              <div className="mt-4 space-y-1.5 text-xs text-ink-secondary">
                <p className="flex items-center gap-2">
                  <CalendarClock className="h-3.5 w-3.5 text-royal" />
                  <span>{formatDateTime(ses.scheduledAt)}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-royal" />
                  <span>{ses.locationOrLink}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 text-royal" />
                  <span>{ses.targetAudience} • {ses.registeredCount} registered</span>
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-surface-border pt-3.5">
              <span className="text-[11px] text-ink-muted">Facilitator: <strong className="text-navy">{ses.facilitator}</strong></span>
              <Button
                size="sm"
                variant={ses.status === 'recorded' ? 'primary' : 'outline'}
                onClick={() =>
                  pushToast(
                    ses.status === 'recorded' ? 'Opening recording preview' : 'RSVP recorded',
                    ses.title,
                    'info',
                  )
                }
              >
                {ses.status === 'recorded' ? (
                  <>
                    <PlayCircle className="h-3.5 w-3.5" /> Watch Recording
                  </>
                ) : (
                  <>
                    <Video className="h-3.5 w-3.5" /> Register / Join
                  </>
                )}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Schedule POSH Training Session">
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Session Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Q1 Bystander Awareness Live Workshop"
              className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Format</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as TrainingSession['type'] })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              >
                <option>Live Webinar</option>
                <option>In-Person Workshop</option>
                <option>IC Orientation</option>
                <option>Recorded Session</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Duration (minutes)</label>
              <input
                type="number"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Date & Time</label>
              <input
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Facilitator</label>
              <input
                value={form.facilitator}
                onChange={(e) => setForm({ ...form, facilitator: e.target.value })}
                className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-control border border-surface-border px-3 py-2 text-sm focus:border-royal focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Schedule Session</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
