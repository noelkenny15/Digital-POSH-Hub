import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActiveView,
  AppNotification,
  AssessmentResult,
  AuditLog,
  Certificate,
  CourseAssignment,
  CourseProgress,
  DemoRequest,
  Employee,
  IcMember,
  Organization,
  PolicyDocument,
  RubricCriterionKey,
  ScenarioChoice,
  TrainingSession,
  UserAccount,
  UserRole,
} from '../types';
import { DemoStoreState, INITIAL_SEED_STATE } from '../data/seedData';
import { SEED_COURSES } from '../data/courses';
import { SEED_SCENARIOS } from '../data/scenarios';
import { generateId } from '../lib/utils';

const STORAGE_KEY = 'digital_posh_hub_demo_state_v1';

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextValue {
  // Navigation & Auth
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  currentUser: UserAccount | null;
  currentOrg: Organization | null;
  selectedCourseId: string | null;
  setSelectedCourseId: (id: string | null) => void;
  loginAsRole: (role: UserRole, orgId?: string) => void;
  loginWithEmail: (email: string) => boolean;
  logout: () => void;

  // Global Catalogues (shared)
  courses: typeof SEED_COURSES;
  scenarios: typeof SEED_SCENARIOS;

  // Full store (Super Admin) & Tenant-scoped views (RBAC enforced)
  store: DemoStoreState;
  tenantEmployees: Employee[];
  tenantDepartments: DemoStoreState['departments'];
  tenantAssignments: CourseAssignment[];
  tenantProgress: CourseProgress[];
  tenantAssessmentResults: AssessmentResult[];
  tenantCertificates: Certificate[];
  tenantPolicies: PolicyDocument[]; // Restricted IC records filtered by authorization!
  tenantAcknowledgements: DemoStoreState['acknowledgements'];
  tenantIcMembers: IcMember[];
  tenantSessions: TrainingSession[];
  tenantSimulatorAttempts: DemoStoreState['simulatorAttempts'];
  tenantNotifications: AppNotification[];
  tenantAuditLogs: AuditLog[];
  canAccessRestrictedIcDocs: boolean;

  // Mutations
  addOrganization: (org: Omit<Organization, 'id' | 'createdAt'>) => void;
  toggleOrganizationStatus: (orgId: string) => void;
  addEmployee: (emp: Omit<Employee, 'id' | 'organizationId'>) => void;
  assignCourse: (courseId: string, targetEmployeeIds: string[], dueDate: string) => void;
  toggleModuleComplete: (courseId: string, moduleId: string) => void;
  submitAssessment: (courseId: string, answers: number[]) => AssessmentResult | null;
  publishPolicy: (policy: Omit<PolicyDocument, 'id' | 'organizationId' | 'updatedAt' | 'updatedBy'>) => void;
  acknowledgePolicy: (policyId: string) => void;
  recordSimulatorAttempt: (
    scenarioId: string,
    scenarioTitle: string,
    score: number,
    rubricBreakdown: Record<RubricCriterionKey, number>,
    choicesSelected: { stepId: string; choiceId: string; quality: ScenarioChoice['quality'] }[],
  ) => void;
  scheduleSession: (session: Omit<TrainingSession, 'id' | 'organizationId' | 'registeredCount'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addAuditLog: (action: string, resource: string, severity?: AuditLog['severity']) => void;
  submitDemoRequest: (req: Omit<DemoRequest, 'id' | 'submittedAt'>) => void;
  addIcMember: (member: Omit<IcMember, 'id' | 'organizationId'>) => void;
  sendReminder: (employeeId: string, courseTitle: string) => void;
  resetDemoData: () => void;

  // Notifications UI
  toasts: ToastMessage[];
  pushToast: (title: string, description?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function loadInitialStore(): DemoStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as DemoStoreState;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_SEED_STATE;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<DemoStoreState>(loadInitialStore);
  const [activeView, setActiveView] = useState<ActiveView>('public_home');
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore quota errors
    }
  }, [store]);

  const pushToast = (title: string, description?: string, tone: ToastMessage['tone'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, title, description, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const addAuditLog = (action: string, resource: string, severity: AuditLog['severity'] = 'info') => {
    const entry: AuditLog = {
      id: generateId('aud'),
      organizationId: currentUser?.organizationId || 'platform',
      actorName: currentUser?.name || 'System',
      actorRole: currentUser?.role || 'super_admin',
      action,
      resource,
      severity,
      timestamp: new Date().toISOString(),
    };
    setStore((prev) => ({
      ...prev,
      auditLogs: [entry, ...prev.auditLogs].slice(0, 80),
    }));
  };

  const loginAsRole = (role: UserRole, orgId = 'org-abc') => {
    const match =
      store.users.find((u) => u.role === role && (role === 'super_admin' || u.organizationId === orgId)) ||
      store.users.find((u) => u.role === role);
    if (!match) return;
    setCurrentUser(match);
    setActiveView('dashboard');
    pushToast(
      `Signed in as ${match.name}`,
      `${role.replace('_', ' ').toUpperCase()} workspace activated`,
      'info',
    );
  };

  const loginWithEmail = (email: string): boolean => {
    const normalized = email.trim().toLowerCase();
    const match = store.users.find((u) => u.email.toLowerCase() === normalized);
    if (match) {
      setCurrentUser(match);
      setActiveView('dashboard');
      pushToast(`Welcome back, ${match.name}`, 'Demo session authenticated.', 'success');
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    setSelectedCourseId(null);
    setActiveView('public_home');
  };

  const currentOrg = useMemo(() => {
    if (!currentUser || currentUser.role === 'super_admin') return null;
    return store.organizations.find((o) => o.id === currentUser.organizationId) || null;
  }, [currentUser, store.organizations]);

  // Strict authorization rule: Only IC members with explicit authorization may view restricted IC records
  const canAccessRestrictedIcDocs = useMemo(() => {
    return Boolean(currentUser?.role === 'ic_member' && currentUser?.icAuthorized);
  }, [currentUser]);

  // Tenant-isolated selectors
  const activeOrgId = currentUser?.role === 'super_admin' ? null : currentUser?.organizationId || null;

  const tenantEmployees = useMemo(
    () => (activeOrgId ? store.employees.filter((e) => e.organizationId === activeOrgId) : store.employees),
    [store.employees, activeOrgId],
  );

  const tenantDepartments = useMemo(
    () => (activeOrgId ? store.departments.filter((d) => d.organizationId === activeOrgId) : store.departments),
    [store.departments, activeOrgId],
  );

  const tenantAssignments = useMemo(
    () => (activeOrgId ? store.assignments.filter((a) => a.organizationId === activeOrgId) : store.assignments),
    [store.assignments, activeOrgId],
  );

  const tenantProgress = useMemo(
    () => (activeOrgId ? store.progress.filter((p) => p.organizationId === activeOrgId) : store.progress),
    [store.progress, activeOrgId],
  );

  const tenantAssessmentResults = useMemo(
    () =>
      activeOrgId
        ? store.assessmentResults.filter((r) => r.organizationId === activeOrgId)
        : store.assessmentResults,
    [store.assessmentResults, activeOrgId],
  );

  const tenantCertificates = useMemo(
    () => (activeOrgId ? store.certificates.filter((c) => c.organizationId === activeOrgId) : store.certificates),
    [store.certificates, activeOrgId],
  );

  // Policies filter out restricted IC docs for anyone without explicit IC authorization
  const tenantPolicies = useMemo(() => {
    const byOrg = activeOrgId ? store.policies.filter((p) => p.organizationId === activeOrgId) : store.policies;
    return byOrg.filter((p) => !p.restrictedToIc || canAccessRestrictedIcDocs);
  }, [store.policies, activeOrgId, canAccessRestrictedIcDocs]);

  const tenantAcknowledgements = useMemo(
    () =>
      activeOrgId
        ? store.acknowledgements.filter((a) => a.organizationId === activeOrgId)
        : store.acknowledgements,
    [store.acknowledgements, activeOrgId],
  );

  const tenantIcMembers = useMemo(
    () => (activeOrgId ? store.icMembers.filter((m) => m.organizationId === activeOrgId) : store.icMembers),
    [store.icMembers, activeOrgId],
  );

  const tenantSessions = useMemo(
    () => (activeOrgId ? store.sessions.filter((s) => s.organizationId === activeOrgId) : store.sessions),
    [store.sessions, activeOrgId],
  );

  const tenantSimulatorAttempts = useMemo(
    () =>
      activeOrgId
        ? store.simulatorAttempts.filter((a) => a.organizationId === activeOrgId)
        : store.simulatorAttempts,
    [store.simulatorAttempts, activeOrgId],
  );

  const tenantNotifications = useMemo(() => {
    if (!currentUser) return [];
    return store.notifications.filter((n) => {
      if (currentUser.role === 'super_admin') return true;
      if (n.organizationId !== currentUser.organizationId) return false;
      if (n.recipientRole === 'all') return true;
      if (n.recipientRole !== currentUser.role) return false;
      if (n.recipientEmployeeId && currentUser.employeeId && n.recipientEmployeeId !== currentUser.employeeId) {
        return false;
      }
      return true;
    });
  }, [store.notifications, currentUser]);

  const tenantAuditLogs = useMemo(
    () => (activeOrgId ? store.auditLogs.filter((l) => l.organizationId === activeOrgId) : store.auditLogs),
    [store.auditLogs, activeOrgId],
  );

  // --- Mutations ---
  const addOrganization = (org: Omit<Organization, 'id' | 'createdAt'>) => {
    const newOrg: Organization = {
      ...org,
      id: generateId('org'),
      createdAt: new Date().toISOString(),
    };
    const hrUser: UserAccount = {
      id: generateId('usr'),
      organizationId: newOrg.id,
      name: newOrg.hrContactName,
      email: newOrg.hrContactEmail,
      role: 'hr_admin',
      title: 'HR Administrator',
      department: 'HR',
      location: newOrg.locations[0] || 'Mumbai',
      avatarColor: '#3157C8',
      icAuthorized: false,
      lastActiveAt: new Date().toISOString(),
    };
    setStore((prev) => ({
      ...prev,
      organizations: [newOrg, ...prev.organizations],
      users: [...prev.users, hrUser],
    }));
    addAuditLog('CREATED_ORGANIZATION', `${newOrg.name} (${newOrg.plan})`, 'info');
    pushToast('Organization created', `${newOrg.name} is now onboarded with HR Admin ${newOrg.hrContactName}.`);
  };

  const toggleOrganizationStatus = (orgId: string) => {
    setStore((prev) => ({
      ...prev,
      organizations: prev.organizations.map((o) =>
        o.id === orgId ? { ...o, status: o.status === 'active' ? 'inactive' : 'active' } : o,
      ),
    }));
    const org = store.organizations.find((o) => o.id === orgId);
    addAuditLog('UPDATED_ORG_STATUS', `${org?.name || orgId} status toggled`, 'warning');
    pushToast('Subscription status updated', org?.name, 'info');
  };

  const addEmployee = (emp: Omit<Employee, 'id' | 'organizationId'>) => {
    const orgId = currentUser?.organizationId || 'org-abc';
    const newEmp: Employee = {
      ...emp,
      id: generateId('emp'),
      organizationId: orgId,
    };
    setStore((prev) => ({
      ...prev,
      employees: [newEmp, ...prev.employees],
    }));
    addAuditLog('ADDED_EMPLOYEE', `${newEmp.name} (${newEmp.department})`, 'info');
    pushToast('Employee added', `${newEmp.name} added to ${newEmp.department}.`);
  };

  const assignCourse = (courseId: string, targetEmployeeIds: string[], dueDate: string) => {
    const orgId = currentUser?.organizationId || 'org-abc';
    const course = SEED_COURSES.find((c) => c.id === courseId);
    if (!course) return;
    const newAssignments: CourseAssignment[] = [];
    const newNotifications: AppNotification[] = [];
    const existingSet = new Set(
      store.assignments
        .filter((a) => a.organizationId === orgId && a.courseId === courseId)
        .map((a) => a.employeeId),
    );
    targetEmployeeIds.forEach((empId) => {
      if (existingSet.has(empId)) return;
      newAssignments.push({
        id: generateId('asg'),
        organizationId: orgId,
        courseId,
        employeeId: empId,
        assignedBy: currentUser?.name || 'HR Admin',
        assignedAt: new Date().toISOString(),
        dueDate,
        status: 'assigned',
      });
      newNotifications.push({
        id: generateId('ntf'),
        organizationId: orgId,
        recipientRole: 'employee',
        recipientEmployeeId: empId,
        type: 'course_assigned',
        title: `New Course Assigned: ${course.title}`,
        message: `${currentUser?.name || 'HR Admin'} assigned this training. Due by ${dueDate}.`,
        createdAt: new Date().toISOString(),
        read: false,
        actionView: 'courses',
      });
    });

    if (newAssignments.length === 0) {
      pushToast('Already assigned', 'Selected employees already have this course assigned.', 'warning');
      return;
    }

    setStore((prev) => ({
      ...prev,
      assignments: [...newAssignments, ...prev.assignments],
      notifications: [...newNotifications, ...prev.notifications],
    }));
    addAuditLog('ASSIGNED_COURSE', `${course.title} → ${newAssignments.length} employee(s)`, 'info');
    pushToast('Training assigned', `Assigned "${course.title}" to ${newAssignments.length} employee(s).`);
  };

  const toggleModuleComplete = (courseId: string, moduleId: string) => {
    const empId = currentUser?.employeeId || 'emp-001';
    const orgId = currentUser?.organizationId || 'org-abc';
    const course = SEED_COURSES.find((c) => c.id === courseId);
    if (!course) return;

    setStore((prev) => {
      const existing = prev.progress.find((p) => p.employeeId === empId && p.courseId === courseId);
      let completedModuleIds: string[];
      if (existing) {
        completedModuleIds = existing.completedModuleIds.includes(moduleId)
          ? existing.completedModuleIds.filter((id) => id !== moduleId)
          : [...existing.completedModuleIds, moduleId];
      } else {
        completedModuleIds = [moduleId];
      }
      const pct = Math.round((completedModuleIds.length / course.modules.length) * 100);
      const updatedProgress: CourseProgress = existing
        ? {
            ...existing,
            completedModuleIds,
            progressPct: pct,
            lastAccessedAt: new Date().toISOString(),
            completedAt: pct === 100 ? new Date().toISOString() : undefined,
          }
        : {
            id: generateId('prg'),
            organizationId: orgId,
            employeeId: empId,
            courseId,
            completedModuleIds,
            progressPct: pct,
            lastAccessedAt: new Date().toISOString(),
            completedAt: pct === 100 ? new Date().toISOString() : undefined,
          };

      const nextProgress = existing
        ? prev.progress.map((p) => (p.id === existing.id ? updatedProgress : p))
        : [...prev.progress, updatedProgress];

      const nextAssignments = prev.assignments.map((a) =>
        a.employeeId === empId && a.courseId === courseId && a.status !== 'completed'
          ? { ...a, status: pct > 0 ? ('in_progress' as const) : ('assigned' as const) }
          : a,
      );

      return { ...prev, progress: nextProgress, assignments: nextAssignments };
    });
  };

  const submitAssessment = (courseId: string, answers: number[]): AssessmentResult | null => {
    const course = SEED_COURSES.find((c) => c.id === courseId);
    if (!course || !currentUser) return null;
    const empId = currentUser.employeeId || 'emp-001';
    const orgId = currentUser.organizationId === 'platform' ? 'org-abc' : currentUser.organizationId;
    const total = course.assessment.questions.length;
    const correct = course.assessment.questions.reduce(
      (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
      0,
    );
    const score = Math.round((correct / total) * 100);
    const passed = score >= course.assessment.passingScore;

    const result: AssessmentResult = {
      id: generateId('res'),
      organizationId: orgId,
      employeeId: empId,
      courseId,
      assessmentId: course.assessment.id,
      score,
      passed,
      answers,
      submittedAt: new Date().toISOString(),
    };

    const orgName =
      store.organizations.find((o) => o.id === orgId)?.name || 'ABC Technologies Pvt. Ltd.';

    setStore((prev) => {
      const nextCertificates = [...prev.certificates];
      const nextNotifications = [...prev.notifications];
      const nextAssignments = prev.assignments.map((a) =>
        a.employeeId === empId && a.courseId === courseId && passed
          ? { ...a, status: 'completed' as const }
          : a,
      );

      if (passed) {
        const alreadyCertified = nextCertificates.some(
          (c) => c.employeeId === empId && c.courseId === courseId,
        );
        if (!alreadyCertified) {
          const certCode = `DPH-${orgId.replace('org-', '').toUpperCase().slice(0, 3)}-2026-${Math.floor(
            1000 + Math.random() * 8999,
          )}`;
          const valid = new Date();
          valid.setFullYear(valid.getFullYear() + 1);
          nextCertificates.unshift({
            id: generateId('cert'),
            organizationId: orgId,
            employeeId: empId,
            employeeName: currentUser.name,
            organizationName: orgName,
            courseId,
            courseTitle: course.title,
            score,
            issuedAt: new Date().toISOString(),
            certificateCode: certCode,
            validUntil: valid.toISOString(),
          });
          nextNotifications.unshift({
            id: generateId('ntf'),
            organizationId: orgId,
            recipientRole: 'employee',
            recipientEmployeeId: empId,
            type: 'certificate',
            title: `Certificate Issued: ${course.title}`,
            message: `Congratulations! You scored ${score}% and earned certificate ${certCode}.`,
            createdAt: new Date().toISOString(),
            read: false,
            actionView: 'certificates',
          });
        }
      }

      const existingProg = prev.progress.find((p) => p.employeeId === empId && p.courseId === courseId);
      const allModIds = course.modules.map((m) => m.id);
      const nextProgress = passed
        ? existingProg
          ? prev.progress.map((p) =>
              p.id === existingProg.id
                ? { ...p, completedModuleIds: allModIds, progressPct: 100, completedAt: new Date().toISOString() }
                : p,
            )
          : [
              ...prev.progress,
              {
                id: generateId('prg'),
                organizationId: orgId,
                employeeId: empId,
                courseId,
                completedModuleIds: allModIds,
                progressPct: 100,
                lastAccessedAt: new Date().toISOString(),
                completedAt: new Date().toISOString(),
              },
            ]
        : prev.progress;

      return {
        ...prev,
        assessmentResults: [result, ...prev.assessmentResults],
        certificates: nextCertificates,
        notifications: nextNotifications,
        assignments: nextAssignments,
        progress: nextProgress,
      };
    });

    if (passed) {
      addAuditLog('ISSUED_CERTIFICATE', `${currentUser.name} passed ${course.title} (${score}%)`, 'info');
      pushToast(`Assessment Passed (${score}%)`, 'Your certificate has been generated.', 'success');
    } else {
      pushToast(
        `Score: ${score}%`,
        `Passing score is ${course.assessment.passingScore}%. Review feedback and retry.`,
        'warning',
      );
    }
    return result;
  };

  const publishPolicy = (
    policy: Omit<PolicyDocument, 'id' | 'organizationId' | 'updatedAt' | 'updatedBy'>,
  ) => {
    const orgId = currentUser?.organizationId || 'org-abc';
    const newPolicy: PolicyDocument = {
      ...policy,
      id: generateId('pol'),
      organizationId: orgId,
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser?.name || 'HR Admin',
    };
    const notif: AppNotification = {
      id: generateId('ntf'),
      organizationId: orgId,
      recipientRole: policy.restrictedToIc ? 'ic_member' : 'all',
      type: 'policy_published',
      title: `New Policy Published: ${policy.title}`,
      message: policy.requiresAcknowledgement
        ? `Version ${policy.version} requires employee acknowledgement.`
        : `Version ${policy.version} is now available in the Policy Repository.`,
      createdAt: new Date().toISOString(),
      read: false,
      actionView: 'policies',
    };
    setStore((prev) => ({
      ...prev,
      policies: [newPolicy, ...prev.policies],
      notifications: [notif, ...prev.notifications],
    }));
    addAuditLog('PUBLISHED_POLICY', `${newPolicy.title} (${newPolicy.version})`, policy.restrictedToIc ? 'security' : 'info');
    pushToast('Policy published', `${newPolicy.title} (${newPolicy.version}) is live.`);
  };

  const acknowledgePolicy = (policyId: string) => {
    const empId = currentUser?.employeeId || 'emp-001';
    const orgId = currentUser?.organizationId || 'org-abc';
    const policy = store.policies.find((p) => p.id === policyId);
    if (!policy) return;
    const exists = store.acknowledgements.some(
      (a) => a.policyId === policyId && a.employeeId === empId,
    );
    if (exists) {
      pushToast('Already acknowledged', policy.title, 'info');
      return;
    }
    const ack = {
      id: generateId('ack'),
      organizationId: orgId,
      policyId,
      employeeId: empId,
      acknowledgedAt: new Date().toISOString(),
      policyVersion: policy.version,
    };
    setStore((prev) => ({
      ...prev,
      acknowledgements: [ack, ...prev.acknowledgements],
    }));
    addAuditLog('ACKNOWLEDGED_POLICY', `${currentUser?.name} acknowledged ${policy.title}`, 'info');
    pushToast('Policy acknowledged', `Recorded acknowledgement for ${policy.title} (${policy.version}).`);
  };

  const recordSimulatorAttempt = (
    scenarioId: string,
    scenarioTitle: string,
    score: number,
    rubricBreakdown: Record<RubricCriterionKey, number>,
    choicesSelected: { stepId: string; choiceId: string; quality: ScenarioChoice['quality'] }[],
  ) => {
    const empId = currentUser?.employeeId || 'emp-001';
    const orgId = currentUser?.organizationId === 'platform' ? 'org-abc' : currentUser?.organizationId || 'org-abc';
    const attempt = {
      id: generateId('sim'),
      organizationId: orgId,
      employeeId: empId,
      scenarioId,
      scenarioTitle,
      score,
      rubricBreakdown,
      completedAt: new Date().toISOString(),
      choicesSelected,
    };
    setStore((prev) => ({
      ...prev,
      simulatorAttempts: [attempt, ...prev.simulatorAttempts],
    }));
    addAuditLog('COMPLETED_SIMULATION', `${scenarioTitle} (Learning Index: ${score}%)`, 'info');
  };

  const scheduleSession = (session: Omit<TrainingSession, 'id' | 'organizationId' | 'registeredCount'>) => {
    const orgId = currentUser?.organizationId || 'org-abc';
    const newSession: TrainingSession = {
      ...session,
      id: generateId('ses'),
      organizationId: orgId,
      registeredCount: 1,
    };
    const notif: AppNotification = {
      id: generateId('ntf'),
      organizationId: orgId,
      recipientRole: session.type === 'IC Orientation' ? 'ic_member' : 'all',
      type: 'live_session',
      title: `New Session Scheduled: ${session.title}`,
      message: `${session.type} facilitated by ${session.facilitator}.`,
      createdAt: new Date().toISOString(),
      read: false,
      actionView: 'sessions',
    };
    setStore((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions],
      notifications: [notif, ...prev.notifications],
    }));
    addAuditLog('SCHEDULED_SESSION', newSession.title, 'info');
    pushToast('Session scheduled', newSession.title);
  };

  const addIcMember = (member: Omit<IcMember, 'id' | 'organizationId'>) => {
    const orgId = currentUser?.organizationId || 'org-abc';
    const newMember: IcMember = {
      ...member,
      id: generateId('ic'),
      organizationId: orgId,
    };
    setStore((prev) => ({
      ...prev,
      icMembers: [...prev.icMembers, newMember],
    }));
    addAuditLog('ADDED_IC_MEMBER', `${newMember.name} (${newMember.role})`, 'security');
    pushToast('IC member added', `${newMember.name} added to the Internal Committee directory.`);
  };

  const sendReminder = (employeeId: string, courseTitle: string) => {
    const orgId = currentUser?.organizationId || 'org-abc';
    const emp = store.employees.find((e) => e.id === employeeId);
    const notif: AppNotification = {
      id: generateId('ntf'),
      organizationId: orgId,
      recipientRole: 'employee',
      recipientEmployeeId: employeeId,
      type: 'pending_reminder',
      title: `Reminder: Pending POSH Training`,
      message: `Please complete "${courseTitle}" at your earliest convenience.`,
      createdAt: new Date().toISOString(),
      read: false,
      actionView: 'courses',
    };
    setStore((prev) => ({
      ...prev,
      notifications: [notif, ...prev.notifications],
    }));
    addAuditLog('SENT_REMINDER', `${emp?.name || employeeId} — ${courseTitle}`, 'info');
    pushToast('Reminder sent', `Notification queued for ${emp?.name || 'employee'}.`);
  };

  const markNotificationRead = (id: string) => {
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    pushToast('All caught up', 'All notifications marked as read.', 'info');
  };

  const submitDemoRequest = (req: Omit<DemoRequest, 'id' | 'submittedAt'>) => {
    pushToast(
      'Demo request received',
      `Thank you, ${req.name}. Our enterprise team will reach out to ${req.email}.`,
      'success',
    );
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStore(INITIAL_SEED_STATE);
    pushToast('Demo data reset', 'Restored initial synthetic dataset.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        activeView,
        setActiveView,
        currentUser,
        currentOrg,
        selectedCourseId,
        setSelectedCourseId,
        loginAsRole,
        loginWithEmail,
        logout,
        courses: SEED_COURSES,
        scenarios: SEED_SCENARIOS,
        store,
        tenantEmployees,
        tenantDepartments,
        tenantAssignments,
        tenantProgress,
        tenantAssessmentResults,
        tenantCertificates,
        tenantPolicies,
        tenantAcknowledgements,
        tenantIcMembers,
        tenantSessions,
        tenantSimulatorAttempts,
        tenantNotifications,
        tenantAuditLogs,
        canAccessRestrictedIcDocs,
        addOrganization,
        toggleOrganizationStatus,
        addEmployee,
        assignCourse,
        toggleModuleComplete,
        submitAssessment,
        publishPolicy,
        acknowledgePolicy,
        recordSimulatorAttempt,
        scheduleSession,
        markNotificationRead,
        markAllNotificationsRead,
        addAuditLog,
        submitDemoRequest,
        addIcMember,
        sendReminder,
        resetDemoData,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
