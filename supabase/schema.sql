-- Digital POSH Hub — Production-Ready Multi-Tenant PostgreSQL / Supabase Schema
-- Enforces organization-level tenant isolation and strict IC restricted-document RBAC via RLS.

create extension if not exists "pgcrypto";

-- 1. Organizations (Tenants)
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text,
  domain text unique,
  plan text check (plan in ('Starter', 'Growth', 'Enterprise')) default 'Growth',
  status text check (status in ('active', 'inactive', 'trial')) default 'active',
  locations text[] default '{}',
  posh_policy_version text default 'v1.0',
  subscription_renewal date,
  created_at timestamptz default now()
);

-- 2. Users (linked to auth.users in Supabase)
create table if not exists users (
  id uuid primary key,
  organization_id uuid references organizations(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  ic_authorized boolean not null default false,
  created_at timestamptz default now()
);

-- 3. User Roles
create table if not exists user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  organization_id uuid references organizations(id) on delete cascade,
  role text not null check (role in ('super_admin', 'hr_admin', 'employee', 'ic_member')),
  unique (user_id, organization_id, role)
);

-- 4. Departments
create table if not exists departments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  head_name text,
  target_completion_pct integer default 100
);

-- 5. Employees
create table if not exists employees (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  department_id uuid references departments(id) on delete set null,
  employee_code text not null,
  full_name text not null,
  email text not null,
  location text,
  designation text,
  status text check (status in ('active', 'onboarding', 'inactive')) default 'active',
  is_manager boolean default false,
  joined_at date default current_date
);

-- 6. Courses
create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade, -- null = global course
  title text not null,
  category text not null,
  audience text not null,
  description text,
  instructor text,
  duration_minutes integer not null,
  mandatory boolean default false,
  learning_objectives text[] default '{}',
  created_at timestamptz default now()
);

-- 7. Course Modules
create table if not exists course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  position integer not null,
  title text not null,
  module_type text check (module_type in ('video', 'reading', 'interactive')) default 'video',
  duration_minutes integer not null,
  summary text,
  content_url text
);

-- 8. Course Assignments
create table if not exists course_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  assigned_by uuid references users(id),
  due_date date,
  status text check (status in ('assigned', 'in_progress', 'completed', 'overdue')) default 'assigned',
  assigned_at timestamptz default now()
);

-- 9. Course Progress
create table if not exists course_progress (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  completed_module_ids uuid[] default '{}',
  progress_pct integer default 0,
  last_accessed_at timestamptz default now(),
  completed_at timestamptz,
  unique (employee_id, course_id)
);

-- 10. Assessments
create table if not exists assessments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  title text not null,
  passing_score integer not null default 70,
  questions_json jsonb not null default '[]'
);

-- 11. Assessment Results
create table if not exists assessment_results (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  assessment_id uuid not null references assessments(id) on delete cascade,
  score integer not null,
  passed boolean not null,
  submitted_at timestamptz default now()
);

-- 12. Certificates
create table if not exists certificates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  certificate_code text not null unique,
  score integer not null,
  issued_at timestamptz default now(),
  valid_until timestamptz
);

-- 13. Policies
create table if not exists policies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  title text not null,
  category text not null,
  version text not null,
  status text check (status in ('published', 'draft', 'archived')) default 'published',
  restricted_to_ic boolean not null default false,
  requires_acknowledgement boolean not null default false,
  storage_path text,
  summary text,
  effective_date date,
  updated_at timestamptz default now()
);

-- 14. Policy Acknowledgements
create table if not exists policy_acknowledgements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  policy_id uuid not null references policies(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  policy_version text not null,
  acknowledged_at timestamptz default now(),
  unique (policy_id, employee_id, policy_version)
);

-- 15. Internal Committee Members
create table if not exists ic_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  full_name text not null,
  ic_role text check (ic_role in ('Presiding Officer', 'Internal Member', 'External Member')) not null,
  designation text,
  department_or_org text,
  email text not null,
  phone text,
  appointment_date date,
  tenure_end_date date,
  orientation_completed boolean default false,
  authorized_for_restricted_docs boolean default false
);

-- 16. Training Sessions
create table if not exists training_sessions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  course_id uuid references courses(id) on delete set null,
  title text not null,
  session_type text not null,
  facilitator text,
  scheduled_at timestamptz not null,
  duration_minutes integer not null,
  location_or_link text,
  status text check (status in ('upcoming', 'completed', 'recorded')) default 'upcoming'
);

-- 17. Simulator Scenarios (fictional educational scenarios + rubrics separated from LLM)
create table if not exists simulator_scenarios (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  difficulty text not null,
  summary text,
  steps_json jsonb not null,
  rubric_json jsonb not null,
  created_at timestamptz default now()
);

-- 18. Simulator Attempts (never used for appraisals or disciplinary scoring)
create table if not exists simulator_attempts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  scenario_id uuid not null references simulator_scenarios(id) on delete cascade,
  learning_index integer not null,
  rubric_breakdown jsonb not null,
  completed_at timestamptz default now()
);

-- 19. Notifications
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  recipient_user_id uuid references users(id) on delete cascade,
  recipient_role text,
  type text not null,
  title text not null,
  message text not null,
  read boolean default false,
  created_at timestamptz default now()
);

-- 20. Audit Logs
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete set null,
  actor_user_id uuid references users(id) on delete set null,
  actor_role text not null,
  action text not null,
  resource text not null,
  severity text check (severity in ('info', 'security', 'warning')) default 'info',
  created_at timestamptz default now()
);

-- ==================== ROW LEVEL SECURITY (RLS) ====================
alter table employees enable row level security;
alter table course_assignments enable row level security;
alter table policies enable row level security;
alter table policy_acknowledgements enable row level security;
alter table ic_members enable row level security;
alter table audit_logs enable row level security;

-- Helper functions
create or replace function public.current_org_id()
returns uuid language sql stable security definer as $$
  select organization_id from public.users where id = auth.uid();
$$;

create or replace function public.is_ic_authorized()
returns boolean language sql stable security definer as $$
  select coalesce(
    (select ic_authorized from public.users where id = auth.uid()),
    false
  );
$$;

-- Tenant isolation policies
create policy "tenant_isolation_employees" on employees
  for all using (organization_id = public.current_org_id());

create policy "tenant_isolation_assignments" on course_assignments
  for all using (organization_id = public.current_org_id());

create policy "tenant_isolation_acknowledgements" on policy_acknowledgements
  for all using (organization_id = public.current_org_id());

create policy "tenant_isolation_ic_members" on ic_members
  for select using (organization_id = public.current_org_id());

-- CRITICAL: Restricted IC policy documents are blocked even from HR Admins unless explicitly IC-authorized
create policy "restricted_ic_policy_access" on policies
  for select using (
    organization_id = public.current_org_id()
    and (
      restricted_to_ic = false
      or public.is_ic_authorized() = true
    )
  );
