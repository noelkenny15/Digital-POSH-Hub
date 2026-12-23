export type UserRole = 'super_admin' | 'hr_admin' | 'employee' | 'ic_member';

export interface Organization {
  id: string;
  name: string;
  industry: string;
  employeeCountLabel: number;
  locations: string[];
  plan: 'Starter' | 'Growth' | 'Enterprise';
  status: 'active' | 'inactive' | 'trial';
  domain: string;
  hrContactName: string;
  hrContactEmail: string;
  poshPolicyVersion: string;
  createdAt: string;
  subscriptionRenewal: string;
}

export interface UserAccount {
  id: string;
  organizationId: string; // 'platform' for super_admin
  employeeId?: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  department: string;
  location: string;
  avatarColor: string;
  icAuthorized?: boolean;
  lastActiveAt: string;
}

export interface Department {
  id: string;
  organizationId: string;
  name: string;
  headName: string;
  headcount: number;
  targetCompletionPct: number;
}

export interface Employee {
  id: string;
  organizationId: string;
  employeeCode: string;
  name: string;
  email: string;
  department: string;
  location: string;
  designation: string;
  managerName: string;
  joinDate: string;
  status: 'active' | 'onboarding' | 'inactive';
  isManager: boolean;
  isIcMember?: boolean;
}

export interface CourseModule {
  id: string;
  title: string;
  durationMinutes: number;
  type: 'video' | 'reading' | 'interactive';
  summary: string;
  keyPoints: string[];
}

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Course {
  id: string;
  title: string;
  category: 'Core Awareness' | 'Leadership' | 'Internal Committee' | 'Compliance';
  audience: 'All Employees' | 'Managers' | 'IC Members' | 'New Hires';
  description: string;
  instructor: string;
  instructorRole: string;
  durationMinutes: number;
  level: 'Foundation' | 'Intermediate' | 'Specialized';
  mandatory: boolean;
  learningObjectives: string[];
  modules: CourseModule[];
  assessment: {
    id: string;
    title: string;
    passingScore: number;
    questions: AssessmentQuestion[];
  };
  accentColor: string;
}

export interface CourseAssignment {
  id: string;
  organizationId: string;
  courseId: string;
  employeeId: string;
  assignedBy: string;
  assignedAt: string;
  dueDate: string;
  status: 'assigned' | 'in_progress' | 'completed' | 'overdue';
}

export interface CourseProgress {
  id: string;
  organizationId: string;
  employeeId: string;
  courseId: string;
  completedModuleIds: string[];
  progressPct: number;
  lastAccessedAt: string;
  completedAt?: string;
}

export interface AssessmentResult {
  id: string;
  organizationId: string;
  employeeId: string;
  courseId: string;
  assessmentId: string;
  score: number;
  passed: boolean;
  answers: number[];
  submittedAt: string;
}

export interface Certificate {
  id: string;
  organizationId: string;
  employeeId: string;
  employeeName: string;
  organizationName: string;
  courseId: string;
  courseTitle: string;
  score: number;
  issuedAt: string;
  certificateCode: string;
  validUntil: string;
}

export interface PolicyDocument {
  id: string;
  organizationId: string;
  title: string;
  category: 'POSH Policy' | 'IC Charter' | 'Employee Handbook' | 'Training Material' | 'Restricted IC Record';
  version: string;
  status: 'published' | 'draft' | 'archived';
  restrictedToIc: boolean;
  requiresAcknowledgement: boolean;
  effectiveDate: string;
  updatedAt: string;
  updatedBy: string;
  fileSize: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

export interface PolicyAcknowledgement {
  id: string;
  organizationId: string;
  policyId: string;
  employeeId: string;
  acknowledgedAt: string;
  policyVersion: string;
}

export interface IcMember {
  id: string;
  organizationId: string;
  name: string;
  role: 'Presiding Officer' | 'Internal Member' | 'External Member';
  designation: string;
  departmentOrOrg: string;
  email: string;
  phone: string;
  appointmentDate: string;
  tenureEndDate: string;
  orientationCompleted: boolean;
  orientationDate?: string;
  location: string;
  authorizedForRestrictedDocs: boolean;
}

export interface TrainingSession {
  id: string;
  organizationId: string;
  title: string;
  type: 'Live Webinar' | 'In-Person Workshop' | 'IC Orientation' | 'Recorded Session';
  courseId?: string;
  facilitator: string;
  scheduledAt: string;
  durationMinutes: number;
  locationOrLink: string;
  targetAudience: string;
  registeredCount: number;
  status: 'upcoming' | 'completed' | 'recorded';
  description: string;
}

export type RubricCriterionKey =
  | 'boundaries'
  | 'communication'
  | 'policyAwareness'
  | 'reportingChannels'
  | 'escalation'
  | 'confidentiality';

export interface ScenarioChoice {
  id: string;
  label: string;
  quality: 'optimal' | 'partial' | 'needs_improvement';
  implicationExplanation: string;
  betterResponse?: string;
  whyBetter: string;
  rubricScores: Partial<Record<RubricCriterionKey, number>>;
  nextStepId?: string;
}

export interface ScenarioStep {
  id: string;
  speaker: string;
  speakerRole: string;
  narrative: string;
  prompt: string;
  choices: ScenarioChoice[];
}

export interface SimulatorScenario {
  id: string;
  title: string;
  category: string;
  difficulty: 'Foundation' | 'Intermediate' | 'Managerial';
  durationMinutes: number;
  summary: string;
  contextTags: string[];
  learningFocus: RubricCriterionKey[];
  steps: ScenarioStep[];
}

export interface SimulatorAttempt {
  id: string;
  organizationId: string;
  employeeId: string;
  scenarioId: string;
  scenarioTitle: string;
  score: number;
  rubricBreakdown: Record<RubricCriterionKey, number>;
  completedAt: string;
  choicesSelected: { stepId: string; choiceId: string; quality: ScenarioChoice['quality'] }[];
}

export interface AppNotification {
  id: string;
  organizationId: string;
  recipientRole: UserRole | 'all';
  recipientEmployeeId?: string;
  type:
    | 'course_assigned'
    | 'pending_reminder'
    | 'live_session'
    | 'assessment_deadline'
    | 'policy_request'
    | 'policy_published'
    | 'completion'
    | 'certificate';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  actionView?: string;
}

export interface AuditLog {
  id: string;
  organizationId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  resource: string;
  severity: 'info' | 'security' | 'warning';
  timestamp: string;
}

export interface DemoRequest {
  id: string;
  name: string;
  email: string;
  organization: string;
  employeeSize: string;
  message: string;
  submittedAt: string;
}

export type ActiveView =
  | 'public_home'
  | 'login'
  | 'dashboard'
  | 'organizations'
  | 'platform_users'
  | 'subscriptions'
  | 'audit_logs'
  | 'employees'
  | 'departments'
  | 'courses'
  | 'course_player'
  | 'assessments'
  | 'certificates'
  | 'sessions'
  | 'simulator'
  | 'policies'
  | 'ic_management'
  | 'reports'
  | 'notifications'
  | 'ai_roadmap'
  | 'settings'
  | 'profile';
