import React, { useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  ShieldAlert,
  BookOpen,
  CalendarClock,
  Sparkles,
  FileText,
  UserCheck,
  BarChart3,
  Bell,
  Settings,
  Award,
  CheckSquare,
  LogOut,
  Menu,
  X,
  RotateCcw,
  Cpu,
  UserCircle,
  Lock,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { Badge } from '../ui/Primitives';
import { useApp } from '../../context/AppContext';
import { ActiveView, UserRole } from '../../types';
import { cn, getInitials } from '../../lib/utils';

interface NavItem {
  id: ActiveView;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  super_admin: [
    { id: 'dashboard', label: 'Platform Overview', icon: LayoutDashboard },
    { id: 'organizations', label: 'Organizations', icon: Building2 },
    { id: 'platform_users', label: 'Platform Users', icon: Users },
    { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
    { id: 'courses', label: 'Global Content', icon: BookOpen },
    { id: 'audit_logs', label: 'Audit Logs', icon: ShieldAlert },
    { id: 'ai_roadmap', label: 'AI Capabilities', icon: Cpu, badge: 'Future' },
  ],
  hr_admin: [
    { id: 'dashboard', label: 'Compliance Dashboard', icon: LayoutDashboard },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'departments', label: 'Departments', icon: Building2 },
    { id: 'courses', label: 'Courses & Assign', icon: BookOpen },
    { id: 'sessions', label: 'Live Sessions', icon: CalendarClock },
    { id: 'policies', label: 'Policies & Docs', icon: FileText },
    { id: 'ic_management', label: 'IC Directory', icon: UserCheck },
    { id: 'reports', label: 'Reports & Export', icon: BarChart3 },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'ai_roadmap', label: 'AI Capabilities', icon: Cpu },
    { id: 'settings', label: 'Org Settings', icon: Settings },
  ],
  employee: [
    { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    { id: 'courses', label: 'My Learning', icon: BookOpen },
    { id: 'sessions', label: 'Sessions & Webinars', icon: CalendarClock },
    { id: 'assessments', label: 'Assessments', icon: CheckSquare },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'simulator', label: 'AI Scenario Simulator', icon: Sparkles, badge: 'AI' },
    { id: 'policies', label: 'Policy Documents', icon: FileText },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'My Profile', icon: UserCircle },
  ],
  ic_member: [
    { id: 'dashboard', label: 'IC Dashboard', icon: LayoutDashboard },
    { id: 'ic_management', label: 'Member Directory', icon: UserCheck },
    { id: 'policies', label: 'Restricted & Policies', icon: Lock, badge: 'IC' },
    { id: 'courses', label: 'IC Orientation', icon: BookOpen },
    { id: 'sessions', label: 'Training Schedule', icon: CalendarClock },
    { id: 'simulator', label: 'Scenario Simulator', icon: Sparkles },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'My Profile', icon: UserCircle },
  ],
};

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  hr_admin: 'HR Admin',
  employee: 'Employee',
  ic_member: 'IC Member',
};

export function AppLayout({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    currentOrg,
    activeView,
    setActiveView,
    loginAsRole,
    logout,
    tenantNotifications,
    resetDemoData,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const navItems = NAV_BY_ROLE[currentUser.role];
  const unreadCount = tenantNotifications.filter((n) => !n.read).length;

  const handleNav = (id: ActiveView) => {
    setActiveView(id);
    setMobileOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-surface-bg text-ink">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col bg-navy text-slate-200 lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <BrandLogo variant="light" />
        </div>

        {/* Tenant badge */}
        <div className="mx-3 mt-4 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-cyan-brand">
            {currentUser.role === 'super_admin' ? 'Platform Scope' : 'Active Tenant'}
          </p>
          <p className="mt-0.5 truncate text-xs font-semibold text-white">
            {currentOrg ? currentOrg.name : 'Digital POSH Hub SaaS'}
          </p>
          {currentOrg && (
            <p className="text-[10px] text-slate-400">
              {currentOrg.plan} Plan • {currentOrg.employeeCountLabel} seats
            </p>
          )}
        </div>

        <nav className="mt-4 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              activeView === item.id || (item.id === 'courses' && activeView === 'course_player');
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={cn(
                  'flex w-full items-center justify-between rounded-control px-3 py-2 text-left text-[13px] font-medium transition-colors',
                  active
                    ? 'bg-royal text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white',
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'notifications' && unreadCount > 0 ? (
                  <span className="rounded-full bg-cyan-brand px-1.5 py-0.5 text-[10px] font-bold text-navy">
                    {unreadCount}
                  </span>
                ) : item.badge ? (
                  <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-brand">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-2">
          <button
            onClick={resetDemoData}
            className="flex w-full items-center gap-2 rounded-control px-3 py-1.5 text-xs text-slate-400 hover:bg-white/5 hover:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
          <button
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-control px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out to Landing
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col bg-navy text-slate-200">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <BrandLogo variant="light" />
              <button onClick={() => setMobileOpen(false)} className="text-slate-300">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-sm font-medium',
                      active ? 'bg-royal text-white' : 'text-slate-300 hover:bg-white/10',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-white/10 p-3">
              <button
                onClick={logout}
                className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-sm text-slate-300 hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-surface-border bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-ink-secondary hover:bg-surface-muted lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <Badge tone="cyan" className="font-medium">
                Demo Prototype Mode
              </Badge>
              {currentUser.role === 'ic_member' && (
                <Badge tone="navy">Restricted IC Authorized</Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Role Switcher for Demo Presentations */}
            <div className="hidden items-center gap-1.5 rounded-control border border-surface-border bg-surface-bg p-1 md:flex">
              {(['super_admin', 'hr_admin', 'employee', 'ic_member'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  onClick={() => loginAsRole(role, currentUser.organizationId === 'org-meridian' && role === 'hr_admin' ? 'org-meridian' : 'org-abc')}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors',
                    currentUser.role === role
                      ? 'bg-navy text-white'
                      : 'text-ink-secondary hover:bg-white hover:text-navy',
                  )}
                >
                  {ROLE_LABELS[role]}
                </button>
              ))}
            </div>

            <button
              onClick={() => setActiveView('notifications')}
              className="relative rounded-control p-2 text-ink-secondary hover:bg-surface-muted hover:text-navy"
              aria-label="Notifications"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger ring-2 ring-white" />
              )}
            </button>

            <div className="flex items-center gap-2.5 border-l border-surface-border pl-3">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: currentUser.avatarColor }}
              >
                {getInitials(currentUser.name)}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-tight text-navy">{currentUser.name}</p>
                <p className="text-[11px] text-ink-muted">{ROLE_LABELS[currentUser.role]}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
