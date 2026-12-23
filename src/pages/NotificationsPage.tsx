import React from 'react';
import { Bell, CheckCheck, BookOpen, FileText, CalendarClock, Award, AlertTriangle, ArrowRight } from 'lucide-react';
import { Card, Badge, Button, PageHeader, EmptyState } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { ActiveView } from '../types';
import { formatDateTime } from '../lib/utils';

export function NotificationsPage() {
  const { tenantNotifications, markNotificationRead, markAllNotificationsRead, setActiveView } = useApp();
  const unread = tenantNotifications.filter((n) => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'course_assigned':
        return <BookOpen className="h-4 w-4 text-royal" />;
      case 'policy_request':
      case 'policy_published':
        return <FileText className="h-4 w-4 text-cyan-dark" />;
      case 'live_session':
        return <CalendarClock className="h-4 w-4 text-navy" />;
      case 'certificate':
      case 'completion':
        return <Award className="h-4 w-4 text-success" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-warning-dark" />;
    }
  };

  return (
    <div>
      <PageHeader
        title="Notifications & Reminders"
        description="Automated internal alerts for course assignments, live sessions, pending completions, and policy acknowledgements."
        badge={<Badge tone={unread > 0 ? 'blue' : 'green'}>{unread} Unread</Badge>}
        actions={
          unread > 0 && (
            <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
              <CheckCheck className="h-4 w-4" />
              Mark all as read
            </Button>
          )
        }
      />

      {tenantNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You are all caught up on courses, sessions, and policy reminders."
        />
      ) : (
        <Card className="divide-y divide-surface-border overflow-hidden">
          {tenantNotifications.map((n) => (
            <div
              key={n.id}
              className={`flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                n.read ? 'bg-white' : 'bg-royal-50/40'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-bg border border-surface-border">
                  {getIcon(n.type)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-navy">{n.title}</p>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-royal" />}
                  </div>
                  <p className="mt-0.5 text-xs text-ink-secondary">{n.message}</p>
                  <p className="mt-1 text-[11px] text-ink-muted">{formatDateTime(n.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!n.read && (
                  <Button variant="ghost" size="sm" onClick={() => markNotificationRead(n.id)}>
                    Mark read
                  </Button>
                )}
                {n.actionView && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      markNotificationRead(n.id);
                      setActiveView(n.actionView as ActiveView);
                    }}
                  >
                    Open <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
