import React, { useState } from 'react';
import {
  ArrowLeft,
  Play,
  Pause,
  CheckCircle2,
  Circle,
  BookOpen,
  FileText,
  Award,
  Volume2,
  Maximize2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { Card, Badge, Button, ProgressBar } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { AssessmentResult } from '../types';

export function CoursePlayerPage() {
  const {
    courses,
    selectedCourseId,
    setActiveView,
    currentUser,
    tenantProgress,
    toggleModuleComplete,
    submitAssessment,
  } = useApp();

  const course = courses.find((c) => c.id === selectedCourseId) || courses[0];
  const empId = currentUser?.employeeId || 'emp-001';
  const progress = tenantProgress.find((p) => p.employeeId === empId && p.courseId === course.id);
  const completedIds = progress?.completedModuleIds || [];

  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mode, setMode] = useState<'content' | 'assessment'>('content');
  const [answers, setAnswers] = useState<number[]>(new Array(course.assessment.questions.length).fill(-1));
  const [lastResult, setLastResult] = useState<AssessmentResult | null>(null);

  const activeModule = course.modules[activeModuleIndex];
  const pct = Math.round((completedIds.length / course.modules.length) * 100);
  const isModuleDone = completedIds.includes(activeModule.id);

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitAssessment(course.id, answers);
    if (res) setLastResult(res);
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => setActiveView('courses')}>
          <ArrowLeft className="h-4 w-4" />
          Back to Catalogue
        </Button>
        <div className="flex items-center gap-2">
          <Badge tone="blue">{course.category}</Badge>
          <Badge tone="cyan">{course.durationMinutes} min</Badge>
        </div>
      </div>

      <div className="mb-5">
        <h1 className="text-xl font-bold text-navy sm:text-2xl">{course.title}</h1>
        <p className="mt-1 text-xs text-ink-secondary">
          Instructor: <span className="font-semibold text-navy">{course.instructor}</span> • {course.instructorRole}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Player / Assessment Column */}
        <div className="space-y-5 lg:col-span-8">
          {mode === 'content' ? (
            <>
              {/* Simulated Video Player */}
              <Card className="overflow-hidden border-navy-100">
                <div className="relative flex aspect-video flex-col justify-between bg-gradient-to-br from-navy via-[#17284E] to-[#1E3B7A] p-6 text-white">
                  <div className="flex items-center justify-between">
                    <Badge tone="cyan" className="border-cyan-brand/40 bg-cyan-brand/15 text-cyan-brand">
                      {activeModule.type.toUpperCase()} • MODULE {activeModuleIndex + 1}
                    </Badge>
                    <span className="text-xs text-slate-300">Demo Video Player Placeholder</span>
                  </div>

                  <div className="text-center my-auto px-4">
                    <button
                      onClick={() => setIsPlaying((p) => !p)}
                      className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-2 ring-white/40 transition-transform hover:scale-105 hover:bg-royal"
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? <Pause className="h-7 w-7 text-white" /> : <Play className="h-7 w-7 text-white ml-0.5" />}
                    </button>
                    <h2 className="mt-4 text-lg font-semibold">{activeModule.title}</h2>
                    <p className="mt-1 text-xs text-slate-300 max-w-lg mx-auto">
                      {isPlaying
                        ? 'Simulated playback active — captions and HD streaming ready for production video host.'
                        : 'Click play to preview how recorded POSH awareness modules render in Digital POSH Hub.'}
                    </p>
                  </div>

                  {/* Playback Controls */}
                  <div className="space-y-2">
                    <div className="h-1 w-full rounded-full bg-white/20 overflow-hidden">
                      <div
                        className="h-full bg-cyan-brand transition-all duration-500"
                        style={{ width: isPlaying ? '62%' : isModuleDone ? '100%' : '22%' }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-300">
                      <span className="flex items-center gap-3">
                        <span>{isPlaying ? '06:14' : '02:05'} / {activeModule.durationMinutes}:00</span>
                        <Volume2 className="h-3.5 w-3.5" />
                      </span>
                      <Maximize2 className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>

                {/* Module Summary */}
                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-surface-border">
                    <div>
                      <h3 className="text-base font-semibold text-navy">{activeModule.title}</h3>
                      <p className="mt-0.5 text-xs text-ink-secondary">{activeModule.summary}</p>
                    </div>
                    <Button
                      variant={isModuleDone ? 'outline' : 'primary'}
                      size="sm"
                      onClick={() => toggleModuleComplete(course.id, activeModule.id)}
                    >
                      <CheckCircle2 className={`h-4 w-4 ${isModuleDone ? 'text-success' : ''}`} />
                      {isModuleDone ? 'Completed' : 'Mark Complete'}
                    </Button>
                  </div>

                  <div className="mt-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Key Takeaways</h4>
                    <ul className="mt-2.5 space-y-2">
                      {activeModule.keyPoints.map((kp) => (
                        <li key={kp} className="flex items-start gap-2 text-xs text-ink-secondary">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-royal" />
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-surface-border pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={activeModuleIndex === 0}
                      onClick={() => {
                        setActiveModuleIndex((i) => Math.max(0, i - 1));
                        setIsPlaying(false);
                      }}
                    >
                      Previous Module
                    </Button>
                    {activeModuleIndex < course.modules.length - 1 ? (
                      <Button
                        variant="navy"
                        size="sm"
                        onClick={() => {
                          if (!isModuleDone) toggleModuleComplete(course.id, activeModule.id);
                          setActiveModuleIndex((i) => i + 1);
                          setIsPlaying(false);
                        }}
                      >
                        Next Module
                      </Button>
                    ) : (
                      <Button variant="primary" size="sm" onClick={() => setMode('assessment')}>
                        <Award className="h-4 w-4" />
                        Proceed to Assessment
                      </Button>
                    )}
                  </div>
                </div>
              </Card>

              {/* Learning Objectives */}
              <Card className="p-5">
                <h3 className="text-sm font-semibold text-navy mb-2.5">Course Learning Objectives</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {course.learningObjectives.map((obj) => (
                    <div key={obj} className="flex items-start gap-2 rounded-lg bg-surface-bg p-3 text-xs text-ink-secondary">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-royal" />
                      <span>{obj}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          ) : (
            /* Assessment Mode */
            <Card className="p-6">
              <div className="flex items-start justify-between border-b border-surface-border pb-4">
                <div>
                  <Badge tone="blue">Knowledge Assessment</Badge>
                  <h2 className="mt-2 text-lg font-bold text-navy">{course.assessment.title}</h2>
                  <p className="text-xs text-ink-secondary">
                    Minimum passing score: <strong>{course.assessment.passingScore}%</strong> • Certificate issued automatically upon passing.
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setMode('content')}>
                  Back to Modules
                </Button>
              </div>

              {lastResult && (
                <div
                  className={`mt-5 rounded-lg border p-4 ${
                    lastResult.passed
                      ? 'border-success/30 bg-success-soft text-success-dark'
                      : 'border-warning/40 bg-warning-soft text-warning-dark'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {lastResult.passed ? <Award className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                      <div>
                        <p className="text-sm font-bold">
                          {lastResult.passed ? 'Assessment Passed!' : 'Additional Review Needed'} — Score: {lastResult.score}%
                        </p>
                        <p className="text-xs">
                          {lastResult.passed
                            ? 'Your completion certificate has been generated and added to your profile.'
                            : `Please review the highlighted explanations and aim for at least ${course.assessment.passingScore}%.`}
                        </p>
                      </div>
                    </div>
                    {lastResult.passed && (
                      <Button size="sm" variant="navy" onClick={() => setActiveView('certificates')}>
                        View Certificate
                      </Button>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmitQuiz} className="mt-5 space-y-5">
                {course.assessment.questions.map((q, qIdx) => {
                  const selected = answers[qIdx];
                  const showFeedback = lastResult !== null;
                  const isCorrect = selected === q.correctIndex;
                  return (
                    <div key={q.id} className="rounded-lg border border-surface-border p-4">
                      <p className="text-sm font-semibold text-navy">
                        {qIdx + 1}. {q.prompt}
                      </p>
                      <div className="mt-3 space-y-2">
                        {q.options.map((opt, optIdx) => (
                          <label
                            key={optIdx}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-control border px-3 py-2 text-xs transition-colors ${
                              selected === optIdx
                                ? 'border-royal bg-royal-50 text-navy font-medium'
                                : 'border-surface-border hover:bg-surface-bg text-ink-secondary'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`q-${qIdx}`}
                              checked={selected === optIdx}
                              onChange={() => {
                                const next = [...answers];
                                next[qIdx] = optIdx;
                                setAnswers(next);
                              }}
                              className="text-royal"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                      {showFeedback && (
                        <div
                          className={`mt-3 rounded-md px-3 py-2 text-xs ${
                            isCorrect ? 'bg-success-soft text-success-dark' : 'bg-danger-soft text-danger'
                          }`}
                        >
                          <strong>{isCorrect ? 'Correct:' : 'Explanation:'}</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setMode('content')}>
                    Review Course
                  </Button>
                  <Button type="submit" disabled={answers.some((a) => a === -1)}>
                    Submit Assessment
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>

        {/* Right Curriculum Sidebar */}
        <div className="space-y-4 lg:col-span-4">
          <Card className="p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-navy">
              <span>Course Progress</span>
              <span className="tabular-nums">{pct}%</span>
            </div>
            <ProgressBar value={pct} color={pct === 100 ? 'bg-success' : 'bg-royal'} className="mt-2" />
            <p className="mt-1.5 text-[11px] text-ink-muted">
              {completedIds.length} of {course.modules.length} modules completed
            </p>

            <div className="mt-4 space-y-1.5">
              {course.modules.map((mod, idx) => {
                const done = completedIds.includes(mod.id);
                const active = mode === 'content' && activeModuleIndex === idx;
                return (
                  <button
                    key={mod.id}
                    onClick={() => {
                      setMode('content');
                      setActiveModuleIndex(idx);
                      setIsPlaying(false);
                    }}
                    className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-royal bg-royal-50'
                        : 'border-transparent hover:bg-surface-bg'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-medium ${active ? 'text-navy' : 'text-ink-secondary'}`}>
                        {idx + 1}. {mod.title}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-ink-muted">
                        {mod.type === 'video' ? <BookOpen className="h-3 w-3" /> : <FileText className="h-3 w-3" />}
                        {mod.type} • {mod.durationMinutes} min
                      </p>
                    </div>
                  </button>
                );
              })}

              <button
                onClick={() => setMode('assessment')}
                className={`mt-2 flex w-full items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  mode === 'assessment'
                    ? 'border-royal bg-royal-50'
                    : 'border-surface-border bg-surface-bg hover:border-royal-200'
                }`}
              >
                <Award className="h-4 w-4 shrink-0 text-royal" />
                <div>
                  <p className="text-xs font-semibold text-navy">Final Assessment</p>
                  <p className="text-[10px] text-ink-muted">
                    {course.assessment.questions.length} questions • Pass {course.assessment.passingScore}%
                  </p>
                </div>
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
