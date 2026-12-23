import React, { useState } from 'react';
import { ShieldCheck, ArrowLeft, Building2, Lock, Mail, ArrowRight } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { Button, Badge, Card } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

export function LoginPage() {
  const { setActiveView, loginAsRole, loginWithEmail, store } = useApp();
  const [email, setEmail] = useState('priya.sharma@abctech.in');
  const [selectedOrg, setSelectedOrg] = useState('org-abc');
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const ok = loginWithEmail(email);
    if (!ok) {
      setError('Email not found in demo directory. Use one of the quick-access role cards below.');
    }
  };

  const quickRoles: { role: UserRole; name: string; email: string; subtitle: string; badge: string }[] = [
    {
      role: 'hr_admin',
      name: 'Priya Sharma',
      email: 'priya.sharma@abctech.in',
      subtitle: 'HR Admin • ABC Technologies (Tenant Isolated)',
      badge: 'HR Admin',
    },
    {
      role: 'employee',
      name: 'Aarav Mehta',
      email: 'aarav.mehta@abctech.in',
      subtitle: 'Employee • Engineering, Bengaluru',
      badge: 'Employee',
    },
    {
      role: 'ic_member',
      name: 'Dr. Kavita Joshi',
      email: 'kavita.joshi@abctech.in',
      subtitle: 'Presiding Officer • Authorized IC Access',
      badge: 'IC Member',
    },
    {
      role: 'super_admin',
      name: 'Rajeshwari Menon',
      email: 'admin@digitalposhhub.in',
      subtitle: 'SaaS Super Admin • All Organizations',
      badge: 'Super Admin',
    },
  ];

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col">
      <div className="flex h-16 items-center justify-between border-b border-surface-border bg-white px-4 sm:px-8">
        <button onClick={() => setActiveView('public_home')} className="hover:opacity-90">
          <BrandLogo />
        </button>
        <Button variant="ghost" size="sm" onClick={() => setActiveView('public_home')}>
          <ArrowLeft className="h-4 w-4" />
          Back to overview
        </Button>
      </div>

      <div className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 px-4 py-10 lg:grid-cols-12">
        {/* Left Auth Card */}
        <Card className="p-6 sm:p-8 lg:col-span-5">
          <Badge tone="cyan">Demo Mode Authentication</Badge>
          <h1 className="mt-3 text-xl font-bold text-navy">Sign in to Digital POSH Hub</h1>
          <p className="mt-1 text-xs text-ink-secondary">
            Select your organization tenant or sign in directly using a synthetic demo role.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Organization Workspace</label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
                <select
                  value={selectedOrg}
                  onChange={(e) => setSelectedOrg(e.target.value)}
                  className="h-9 w-full rounded-control border border-surface-border bg-white pl-9 pr-3 text-sm focus:border-royal focus:outline-none"
                >
                  {store.organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                  <option value="platform">Platform Operations (Super Admin)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Work Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-9 w-full rounded-control border border-surface-border pl-9 pr-3 text-sm focus:border-royal focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-ink">Password</label>
                <button
                  type="button"
                  onClick={() => setResetSent(true)}
                  className="text-[11px] font-medium text-royal hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
                <input
                  type="password"
                  defaultValue="••••••••••"
                  className="h-9 w-full rounded-control border border-surface-border pl-9 pr-3 text-sm focus:border-royal focus:outline-none"
                />
              </div>
            </div>

            {error && <p className="rounded-md bg-danger-soft px-3 py-2 text-xs text-danger">{error}</p>}
            {resetSent && (
              <p className="rounded-md bg-success-soft px-3 py-2 text-xs text-success-dark">
                Demo mode: Password reset link simulated for {email}.
              </p>
            )}

            <Button type="submit" className="w-full" size="lg">
              Continue to Workspace
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </Card>

        {/* Right Quick Role Selector */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-navy">Quick Role Selection (Stakeholder Demo)</h2>
              <p className="text-xs text-ink-secondary">
                Click any persona to test RBAC permissions and tenant data isolation instantly.
              </p>
            </div>
            <ShieldCheck className="h-6 w-6 text-royal hidden sm:block" />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {quickRoles.map((r) => (
              <Card
                key={r.role}
                onClick={() => loginAsRole(r.role, 'org-abc')}
                className="p-4 hover:shadow-elevated"
              >
                <div className="flex items-center justify-between">
                  <Badge tone={r.role === 'ic_member' ? 'cyan' : r.role === 'super_admin' ? 'navy' : 'blue'}>
                    {r.badge}
                  </Badge>
                  <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
                </div>
                <p className="mt-2.5 text-sm font-semibold text-navy">{r.name}</p>
                <p className="text-[11px] font-medium text-royal">{r.email}</p>
                <p className="mt-1 text-xs text-ink-secondary">{r.subtitle}</p>
              </Card>
            ))}
          </div>

          <Card className="border-royal-100 bg-royal-50/50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-navy">Verify Multi-Tenant Isolation</p>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Switch to Meridian FinServ’s HR Admin (Siddharth Verma) and confirm ABC Technologies records are
                  completely inaccessible.
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => loginAsRole('hr_admin', 'org-meridian')}
                className="shrink-0"
              >
                Meridian HR
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
