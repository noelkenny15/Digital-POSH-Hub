import React, { useState } from 'react';
import {
  ShieldCheck,
  BookOpen,
  Sparkles,
  Users,
  FileCheck2,
  BarChart3,
  Lock,
  ArrowRight,
  CheckCircle2,
  Building2,
  PlayCircle,
  ChevronRight,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { Button, Badge, Card, Modal } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

export function LandingPage() {
  const { setActiveView, loginAsRole, submitDemoRequest } = useApp();
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    organization: '',
    employeeSize: '100–500',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.organization) return;
    submitDemoRequest(form);
    setSubmitted(true);
    setTimeout(() => {
      setDemoModalOpen(false);
      setSubmitted(false);
      setForm({ name: '', email: '', organization: '', employeeSize: '100–500', message: '' });
    }, 1200);
  };

  const roles: { role: UserRole; label: string; desc: string; tag: string }[] = [
    { role: 'hr_admin', label: 'HR Admin', desc: 'ABC Technologies (250 employees) • Analytics, assignments & policies', tag: 'Tenant Admin' },
    { role: 'employee', label: 'Employee', desc: 'Aarav Mehta • Courses, quizzes, certificates & AI simulator', tag: 'Learner View' },
    { role: 'ic_member', label: 'IC Member', desc: 'Dr. Kavita Joshi • Restricted IC docs, directory & orientation', tag: 'Restricted Access' },
    { role: 'super_admin', label: 'Super Admin', desc: 'Platform Console • Multi-tenant orgs, subscriptions & audit logs', tag: 'SaaS Owner' },
  ];

  return (
    <div className="min-h-screen bg-surface-bg text-ink">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-surface-border bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo variant="dark" />
          <nav className="hidden items-center gap-7 text-sm font-medium text-ink-secondary md:flex">
            <a href="#features" className="hover:text-navy transition-colors">Features</a>
            <a href="#simulator" className="hover:text-navy transition-colors">AI Simulator</a>
            <a href="#how-it-works" className="hover:text-navy transition-colors">How It Works</a>
            <a href="#roles" className="hover:text-navy transition-colors">Role Views</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Button variant="ghost" size="sm" onClick={() => setActiveView('login')}>
              Sign in
            </Button>
            <Button variant="primary" size="sm" onClick={() => setDemoModalOpen(true)}>
              Request Demo
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-surface-border bg-navy text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 20%, #42C9D5 0%, transparent 40%), radial-gradient(circle at 15% 85%, #3157C8 0%, transparent 45%)',
          }}
        />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-brand/30 bg-white/5 px-3 py-1 text-xs font-medium text-cyan-brand">
              <ShieldCheck className="h-3.5 w-3.5" />
              Built for Indian Workplaces • POSH Act, 2013 Aligned
            </div>
            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Modern Digital POSH Awareness & Governance, Built for Enterprise Teams
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
              Centralize employee POSH training, live sessions, assessments, policy acknowledgements, Internal Committee
              directories, and an AI-powered Workplace Scenario Simulator in one secure, multi-tenant SaaS platform.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" variant="primary" onClick={() => loginAsRole('hr_admin')}>
                Launch Interactive Demo
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 bg-white/5 text-white hover:bg-white/10"
                onClick={() => setActiveView('login')}
              >
                Explore All 4 Roles
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-brand" /> Multi-tenant isolation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-brand" /> Strict IC access controls
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-brand" /> Responsible AI guardrails
              </span>
            </div>
          </div>

          {/* Right Preview Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-card border border-white/15 bg-white/5 p-5 shadow-panel backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-cyan-brand">
                    Live Tenant Preview
                  </p>
                  <p className="text-sm font-semibold text-white">ABC Technologies Pvt. Ltd.</p>
                </div>
                <Badge tone="cyan" className="border-cyan-brand/40 bg-cyan-brand/15 text-cyan-brand">
                  250 Employees
                </Badge>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                  <p className="text-[11px] text-slate-300">Training Completion</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-white">84%</p>
                  <p className="mt-1 text-[11px] text-emerald-300">+12% this quarter</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                  <p className="text-[11px] text-slate-300">Policy Acknowledgement</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-white">86%</p>
                  <p className="mt-1 text-[11px] text-cyan-brand">v3.2 Active</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                  <p className="text-[11px] text-slate-300">Avg. Assessment Score</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-white">91%</p>
                  <p className="mt-1 text-[11px] text-slate-300">8 courses live</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                  <p className="text-[11px] text-slate-300">AI Simulator Usage</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-white">71%</p>
                  <p className="mt-1 text-[11px] text-slate-300">8 fictional scenarios</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-lg bg-royal/30 px-3.5 py-2.5 text-xs text-slate-200">
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5 text-cyan-brand" />
                  Restricted IC docs isolated from HR & Staff
                </span>
                <ChevronRight className="h-4 w-4 text-cyan-brand" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <Badge tone="blue">Enterprise Platform Capabilities</Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            Everything HR, Employees & Internal Committees Need
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">
            Designed as a complete workplace safety governance platform — not just a basic video LMS.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: BookOpen,
              title: 'Structured POSH Learning',
              desc: '8 curated courses for all employees, managers, and IC members with chapter tracking, graded assessments, and verifiable certificates.',
            },
            {
              icon: Sparkles,
              title: 'AI Workplace Scenario Simulator',
              desc: 'Interactive fictional situations evaluated against expert-reviewed rubrics covering boundaries, communication, escalation, and privacy.',
            },
            {
              icon: Users,
              title: 'Internal Committee Directory',
              desc: 'Manage Presiding Officer, Internal Members, and External Member details, tenures, orientation records, and restricted IC files.',
            },
            {
              icon: FileCheck2,
              title: 'Policy & Acknowledgement Hub',
              desc: 'Publish versioned POSH policies, collect timestamped employee acknowledgements, and keep documentation audit-ready.',
            },
            {
              icon: BarChart3,
              title: 'HR Compliance Analytics',
              desc: 'Interactive charts filterable by department, location, course, and status with instant CSV report exports for leadership reviews.',
            },
            {
              icon: Lock,
              title: 'Multi-Tenant Security & RBAC',
              desc: 'Strict organization-level data isolation, role-based access control, DPDP-mindful data minimization, and immutable audit logs.',
            },
          ].map((item) => (
            <Card key={item.title} className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-royal-50 text-royal">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-navy">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* AI Simulator Spotlight */}
      <section id="simulator" className="border-y border-surface-border bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-6">
            <Badge tone="cyan">Differentiating Module • Responsible AI</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Interactive AI Workplace Scenario Simulator
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              Move beyond passive slide decks. Employees practice navigating realistic, fictional workplace dilemmas —
              from inappropriate jokes and after-hours messaging to bystander intervention and non-retaliation.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-ink-secondary">
              {[
                '100% fictional scenarios — never asks for real incident details',
                'Evaluated against 6 expert-reviewed learning criteria',
                'Clear disclaimers: never acts as a complaint channel or legal advisor',
                'Learning scores are never used for appraisals or disciplinary action',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Button variant="navy" onClick={() => loginAsRole('employee')}>
                <PlayCircle className="h-4 w-4" />
                Try the Simulator as an Employee
              </Button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <Card className="overflow-hidden border-navy-100">
              <div className="flex items-center justify-between bg-navy px-5 py-3 text-white">
                <span className="text-xs font-semibold">Scenario Preview • Step 1 of 2</span>
                <Badge tone="cyan" className="border-cyan-brand/30 bg-cyan-brand/15 text-cyan-brand">
                  Fictional Simulation
                </Badge>
              </div>
              <div className="p-5 space-y-4">
                <div className="rounded-lg bg-surface-bg p-4 text-sm text-ink-secondary">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-royal">
                    Uncomfortable After-Hours Messages
                  </p>
                  <p className="mt-1.5 leading-relaxed">
                    A fictional colleague repeatedly sends late-night personal messages unrelated to work despite neutral replies.
                    How do you uphold professional boundaries?
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="rounded-lg border border-surface-border px-4 py-2.5 text-xs text-ink-secondary">
                    A. Reply with friendly emojis so things don’t feel awkward
                  </div>
                  <div className="rounded-lg border border-success bg-success-soft/60 px-4 py-2.5 text-xs font-medium text-success-dark">
                    B. Politely ask to keep project messages on official work channels during business hours
                  </div>
                </div>
                <div className="rounded-lg border border-royal-100 bg-royal-50/70 p-3.5 text-xs text-navy">
                  <span className="font-semibold">Feedback Rubric:</span> Professional Boundaries (96%) • Respectful
                  Communication (90%) • Policy Awareness (88%)
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <Badge tone="navy">End-to-End Workflows</Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            From Onboarding to Audit-Ready Awareness Records
          </h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-4">
          {[
            { step: '01', title: 'Onboard Organization', desc: 'Super Admin provisions the tenant workspace, HR Admin, departments, and office locations.' },
            { step: '02', title: 'Assign Learning & Policies', desc: 'HR assigns mandatory POSH courses, schedules live sessions, and publishes versioned policies.' },
            { step: '03', title: 'Learn, Simulate & Acknowledge', desc: 'Employees complete modules, pass quizzes, practice AI scenarios, and acknowledge policies.' },
            { step: '04', title: 'Monitor & Export Reports', desc: 'Track completion rates, send reminders, and export leadership-ready CSV summaries.' },
          ].map((item) => (
            <Card key={item.step} className="p-5">
              <span className="text-xs font-bold tracking-wider text-royal">{item.step}</span>
              <h3 className="mt-2 text-sm font-semibold text-navy">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Interactive Demo Role Switcher */}
      <section id="roles" className="border-t border-surface-border bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge tone="blue">Interactive Prototype Mode</Badge>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy">
                Explore Every Role Perspective Instantly
              </h2>
            </div>
            <p className="text-xs text-ink-muted">Synthetic demo data • No external credentials required</p>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {roles.map((r) => (
              <Card
                key={r.role}
                onClick={() => loginAsRole(r.role)}
                className="flex flex-col justify-between p-5 hover:shadow-elevated"
              >
                <div>
                  <Badge tone={r.role === 'ic_member' ? 'cyan' : r.role === 'super_admin' ? 'navy' : 'blue'}>
                    {r.tag}
                  </Badge>
                  <h3 className="mt-3 text-base font-semibold text-navy">{r.label}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{r.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-royal">
                  Enter workspace <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Legal & Prototype Footer */}
      <footer className="border-t border-surface-border bg-navy text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="space-y-2 max-w-2xl">
            <BrandLogo variant="light" />
            <p className="text-xs leading-relaxed text-slate-400">
              Disclaimer: Digital POSH Hub supports workplace awareness training, policy acknowledgement, and
              documentation administration. Using this platform does not by itself guarantee legal compliance.
              Organizations remain responsible for their statutory obligations under the POSH Act, 2013 and applicable
              data protection frameworks, and should obtain independent legal counsel.
            </p>
          </div>
          <div className="text-xs text-slate-400 shrink-0">
            <p className="font-medium text-slate-200">Prototype Demonstration</p>
            <p className="mt-1">All employee records & scenarios are synthetic.</p>
          </div>
        </div>
      </footer>

      {/* Demo Request Modal */}
      <Modal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        title="Request an Enterprise Demo"
        subtitle="See how Digital POSH Hub scales awareness across your Indian offices."
      >
        {submitted ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
            <p className="mt-3 text-sm font-semibold text-navy">Thank you! Request submitted.</p>
            <p className="mt-1 text-xs text-ink-secondary">Our team will follow up shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleDemoSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Ananya Sharma"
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
                  placeholder="name@company.in"
                  className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Organization *</label>
                <input
                  required
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  placeholder="Company Pvt. Ltd."
                  className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">Employee Count</label>
                <select
                  value={form.employeeSize}
                  onChange={(e) => setForm({ ...form, employeeSize: e.target.value })}
                  className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
                >
                  <option>10–99</option>
                  <option>100–500</option>
                  <option>501–2,000</option>
                  <option>2,000+</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">Goals / Notes</label>
              <textarea
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us about your POSH training and policy rollout timeline..."
                className="w-full rounded-control border border-surface-border px-3 py-2 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDemoModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                <Building2 className="h-4 w-4" />
                Submit Request
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
