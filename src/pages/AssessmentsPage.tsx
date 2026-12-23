import React from 'react';
import { CheckSquare, Award, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Card, Badge, Button, PageHeader } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { formatDate } from '../lib/utils';

export function AssessmentsPage() {
  const { courses, tenantAssessmentResults, currentUser, setSelectedCourseId, setActiveView } = useApp();
  const empId = currentUser?.employeeId || 'emp-001';

  return (
    <div>
      <PageHeader
        title="Assessments & Quizzes"
        description="Track knowledge checks across assigned POSH courses and review passing criteria."
      />

      <div className="grid gap-4 md:grid-cols-2">
        {courses.map((course) => {
          const attempts = tenantAssessmentResults.filter(
            (r) => r.courseId === course.id && r.employeeId === empId,
          );
          const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;
          const passed = attempts.some((a) => a.passed);

          return (
            <Card key={course.id} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={passed ? 'green' : 'blue'}>
                    {passed ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> Passed
                      </>
                    ) : (
                      'Pending'
                    )}
                  </Badge>
                  <span className="text-[11px] text-ink-muted">
                    {course.assessment.questions.length} Qs • Pass {course.assessment.passingScore}%
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-navy">{course.assessment.title}</h3>
                <p className="mt-1 text-xs text-ink-secondary">{course.title}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-surface-border pt-3">
                <div className="text-xs text-ink-muted">
                  {best !== null ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-navy">
                      <Award className="h-3.5 w-3.5 text-success" /> Best Score: {best}% ({formatDate(attempts[0].submittedAt)})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <CheckSquare className="h-3.5 w-3.5" /> Not attempted yet
                    </span>
                  )}
                </div>
                <Button
                  size="sm"
                  variant={passed ? 'outline' : 'primary'}
                  onClick={() => {
                    setSelectedCourseId(course.id);
                    setActiveView('course_player');
                  }}
                >
                  {passed ? 'Review' : 'Take Quiz'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
