import React, { useMemo, useState } from 'react';
import {
  Search,
  Clock,
  BookOpen,
  UserPlus,
  PlayCircle,
  CheckCircle2,
  Award,
  Sparkles,
} from 'lucide-react';
import { Card, Badge, Button, PageHeader, Modal, ProgressBar } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';

export function CoursesPage() {
  const {
    currentUser,
    courses,
    tenantEmployees,
    tenantAssignments,
    tenantProgress,
    setSelectedCourseId,
    setActiveView,
    assignCourse,
  } = useApp();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [assignModalCourseId, setAssignModalCourseId] = useState<string | null>(null);
  const [selectedEmpIds, setSelectedEmpIds] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState('2027-01-31');

  const isHrOrSuper = currentUser?.role === 'hr_admin' || currentUser?.role === 'super_admin';
  const empId = currentUser?.employeeId || 'emp-001';

  const categories = ['All', 'Core Awareness', 'Leadership', 'Compliance', 'Internal Committee'];

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchCat = category === 'All' || c.category === category;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [courses, category, query]);

  const toggleEmployee = (id: string) => {
    setSelectedEmpIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectDepartment = (dept: string) => {
    const deptIds = tenantEmployees.filter((e) => e.department === dept).map((e) => e.id);
    setSelectedEmpIds((prev) => Array.from(new Set([...prev, ...deptIds])));
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModalCourseId || selectedEmpIds.length === 0) return;
    assignCourse(assignModalCourseId, selectedEmpIds, dueDate);
    setAssignModalCourseId(null);
    setSelectedEmpIds([]);
  };

  const modalCourse = courses.find((c) => c.id === assignModalCourseId);
  const deptNames = Array.from(new Set(tenantEmployees.map((e) => e.department)));

  return (
    <div>
      <PageHeader
        title={isHrOrSuper ? 'POSH Course Catalogue & Assignments' : 'My Learning Catalogue'}
        description={
          isHrOrSuper
            ? 'Browse curated POSH awareness programs and assign mandatory courses to departments or individuals.'
            : 'Complete assigned courses, explore recorded modules, and earn verified certificates.'
        }
        badge={<Badge tone="blue">{courses.length} Courses</Badge>}
      />

      {/* Search & Filter */}
      <Card className="mb-6 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, instructors, or topics..."
              className="h-9 w-full rounded-control border border-surface-border pl-9 pr-3 text-sm focus:border-royal focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-control px-3 py-1.5 text-xs font-medium transition-colors ${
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

      {/* Course Cards */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredCourses.map((course) => {
          const myAsg = tenantAssignments.find((a) => a.courseId === course.id && a.employeeId === empId);
          const myProg = tenantProgress.find((p) => p.courseId === course.id && p.employeeId === empId);
          const pct = myAsg?.status === 'completed' ? 100 : myProg?.progressPct || 0;
          const totalAssigned = tenantAssignments.filter((a) => a.courseId === course.id).length;
          const totalCompleted = tenantAssignments.filter(
            (a) => a.courseId === course.id && a.status === 'completed',
          ).length;

          return (
            <Card key={course.id} className="flex flex-col overflow-hidden">
              <div className="h-1.5 w-full" style={{ backgroundColor: course.accentColor }} />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={course.category === 'Internal Committee' ? 'navy' : course.category === 'Leadership' ? 'amber' : 'blue'}>
                    {course.category}
                  </Badge>
                  {course.mandatory && <Badge tone="cyan">Mandatory</Badge>}
                </div>

                <h3 className="mt-3 text-base font-semibold leading-snug text-navy">{course.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                  {course.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {course.durationMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" /> {course.modules.length} modules
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" /> {course.audience}
                  </span>
                </div>

                <p className="mt-3 text-[11px] font-medium text-ink-secondary">
                  Instructor: <span className="text-navy">{course.instructor}</span>
                </p>

                {/* Progress / Stats */}
                <div className="mt-auto pt-4">
                  {isHrOrSuper ? (
                    <div className="mb-3 rounded-lg bg-surface-bg px-3 py-2 text-[11px] text-ink-secondary flex items-center justify-between">
                      <span>Assigned: <strong className="text-navy">{totalAssigned}</strong></span>
                      <span>Completed: <strong className="text-success-dark">{totalCompleted}</strong></span>
                    </div>
                  ) : (
                    <div className="mb-3 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-ink-muted">{myAsg ? `Assigned (${myAsg.status.replace('_', ' ')})` : 'Optional learning'}</span>
                        <span className="font-semibold text-navy tabular-nums">{pct}%</span>
                      </div>
                      <ProgressBar value={pct} color={pct === 100 ? 'bg-success' : 'bg-royal'} />
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant={pct === 100 && !isHrOrSuper ? 'outline' : 'primary'}
                      className="flex-1"
                      onClick={() => {
                        setSelectedCourseId(course.id);
                        setActiveView('course_player');
                      }}
                    >
                      {pct === 100 && !isHrOrSuper ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-success" /> Review
                        </>
                      ) : (
                        <>
                          <PlayCircle className="h-3.5 w-3.5" /> {isHrOrSuper ? 'Preview' : pct > 0 ? 'Continue' : 'Start'}
                        </>
                      )}
                    </Button>
                    {currentUser?.role === 'hr_admin' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setAssignModalCourseId(course.id);
                          setSelectedEmpIds([]);
                        }}
                      >
                        <UserPlus className="h-3.5 w-3.5" /> Assign
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Assign Course Modal (HR Admin) */}
      <Modal
        open={Boolean(assignModalCourseId)}
        onClose={() => setAssignModalCourseId(null)}
        title="Assign POSH Training"
        subtitle={modalCourse?.title}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy">Quick Select by Department</label>
            <div className="flex flex-wrap gap-1.5">
              {deptNames.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => selectDepartment(dept)}
                  className="rounded-md border border-surface-border bg-surface-bg px-2.5 py-1 text-xs font-medium text-ink-secondary hover:border-royal hover:text-royal"
                >
                  + {dept}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedEmpIds(tenantEmployees.map((e) => e.id))}
                className="rounded-md border border-royal-100 bg-royal-50 px-2.5 py-1 text-xs font-semibold text-royal"
              >
                Select All ({tenantEmployees.length})
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy">
              Select Employees ({selectedEmpIds.length} selected)
            </label>
            <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border border-surface-border p-2">
              {tenantEmployees.map((emp) => {
                const checked = selectedEmpIds.includes(emp.id);
                return (
                  <label
                    key={emp.id}
                    className={`flex cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-xs ${
                      checked ? 'bg-royal-50' : 'hover:bg-surface-bg'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleEmployee(emp.id)}
                        className="rounded border-slate-300 text-royal"
                      />
                      <span className="font-medium text-navy">{emp.name}</span>
                    </span>
                    <span className="text-ink-muted">
                      {emp.department} • {emp.location}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Completion Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-9 w-full rounded-control border border-surface-border px-3 text-sm focus:border-royal focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAssignModalCourseId(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={selectedEmpIds.length === 0}>
              <Award className="h-4 w-4" />
              Assign to {selectedEmpIds.length} Employee{selectedEmpIds.length === 1 ? '' : 's'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
