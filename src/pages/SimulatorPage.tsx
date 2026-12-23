import React, { useState } from 'react';
import {
  Sparkles,
  ShieldAlert,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Clock,
  Award,
  ArrowLeft,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Card, Badge, Button, PageHeader, ProgressBar } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { RUBRIC_LABELS } from '../data/scenarios';
import { AiFeedbackResponse, AiSummaryResult, buildLearningSummary, evaluateScenarioChoice } from '../services/aiService';
import { RubricCriterionKey, ScenarioChoice, SimulatorScenario } from '../types';
import { formatDate } from '../lib/utils';

export function SimulatorPage() {
  const { scenarios, tenantSimulatorAttempts, currentUser, recordSimulatorAttempt } = useApp();
  const [selectedScenario, setSelectedScenario] = useState<SimulatorScenario | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<ScenarioChoice | null>(null);
  const [feedback, setFeedback] = useState<AiFeedbackResponse | null>(null);
  const [historyChoices, setHistoryChoices] = useState<ScenarioChoice[]>([]);
  const [choiceLog, setChoiceLog] = useState<{ stepId: string; choiceId: string; quality: ScenarioChoice['quality'] }[]>([]);
  const [summary, setSummary] = useState<AiSummaryResult | null>(null);

  const empId = currentUser?.employeeId || 'emp-001';
  const myAttempts = tenantSimulatorAttempts.filter((a) => a.employeeId === empId);

  const startScenario = (scn: SimulatorScenario) => {
    setSelectedScenario(scn);
    setStepIndex(0);
    setSelectedChoice(null);
    setFeedback(null);
    setHistoryChoices([]);
    setChoiceLog([]);
    setSummary(null);
  };

  const handleChoose = (choice: ScenarioChoice) => {
    if (!selectedScenario || selectedChoice) return;
    setSelectedChoice(choice);
    const fb = evaluateScenarioChoice(choice);
    setFeedback(fb);
    setHistoryChoices((prev) => [...prev, choice]);
    setChoiceLog((prev) => [
      ...prev,
      { stepId: selectedScenario.steps[stepIndex].id, choiceId: choice.id, quality: choice.quality },
    ]);
  };

  const handleNext = () => {
    if (!selectedScenario) return;
    if (stepIndex < selectedScenario.steps.length - 1) {
      setStepIndex((i) => i + 1);
      setSelectedChoice(null);
      setFeedback(null);
    } else {
      const result = buildLearningSummary(selectedScenario, historyChoices);
      setSummary(result);
      recordSimulatorAttempt(
        selectedScenario.id,
        selectedScenario.title,
        result.overallScore,
        result.rubricBreakdown,
        choiceLog,
      );
    }
  };

  // Gallery View
  if (!selectedScenario) {
    return (
      <div>
        <PageHeader
          title="AI Workplace Scenario Simulator"
          description="Practice navigating realistic, fictional workplace situations with guided, rubric-based educational feedback."
          badge={<Badge tone="cyan"><Sparkles className="h-3 w-3" /> Responsible AI Prototype</Badge>}
        />

        {/* Mandatory AI Safety Notice */}
        <div className="mb-6 flex items-start gap-3 rounded-card border border-royal-100 bg-royal-50/70 p-4 text-xs text-navy">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-royal" />
          <div className="space-y-1">
            <p className="font-semibold">Educational Tool & Responsible AI Notice</p>
            <p className="text-ink-secondary leading-relaxed">
              All scenarios below are <strong>100% fictional</strong>. Do <strong>not</strong> enter real incident
              details. This simulator is <strong>not</strong> an official complaint submission channel, does not make
              legal determinations, and learning scores are <strong>never</strong> used for employee appraisals or
              disciplinary decisions.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {scenarios.map((scn) => {
            const doneAttempt = myAttempts.find((a) => a.scenarioId === scn.id);
            return (
              <Card key={scn.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={scn.difficulty === 'Managerial' ? 'navy' : scn.difficulty === 'Intermediate' ? 'amber' : 'blue'}>
                      {scn.difficulty}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                      <Clock className="h-3.5 w-3.5" /> {scn.durationMinutes} min
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-navy">{scn.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{scn.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {scn.contextTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-surface-bg px-2 py-0.5 text-[10px] font-medium text-ink-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-surface-border pt-3.5">
                  {doneAttempt ? (
                    <span className="text-[11px] font-semibold text-success-dark inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Practiced ({doneAttempt.score}%)
                    </span>
                  ) : (
                    <span className="text-[11px] text-ink-muted">{scn.steps.length} interactive stages</span>
                  )}
                  <Button size="sm" onClick={() => startScenario(scn)}>
                    {doneAttempt ? 'Retry' : 'Start'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Recent Attempts */}
        {myAttempts.length > 0 && (
          <Card className="mt-6 p-5">
            <h3 className="text-sm font-semibold text-navy mb-3">Your Recent Practice History</h3>
            <div className="divide-y divide-surface-border text-xs">
              {myAttempts.slice(0, 5).map((att) => (
                <div key={att.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <p className="font-semibold text-navy">{att.scenarioTitle}</p>
                    <p className="text-[11px] text-ink-muted">Completed {formatDate(att.completedAt)}</p>
                  </div>
                  <Badge tone={att.score >= 85 ? 'green' : 'blue'}>Learning Index: {att.score}%</Badge>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  // Summary View
  if (summary) {
    const chartData = (Object.keys(summary.rubricBreakdown) as RubricCriterionKey[]).map((key) => ({
      criterion: RUBRIC_LABELS[key].label.replace('Appropriate ', '').replace('Professional ', '').replace('Respectful ', ''),
      score: summary.rubricBreakdown[key],
    }));

    return (
      <div>
        <Button variant="ghost" size="sm" className="mb-4" onClick={() => setSelectedScenario(null)}>
          <ArrowLeft className="h-4 w-4" />
          Back to Scenarios
        </Button>

        <Card className="overflow-hidden border-navy-100">
          <div className="bg-navy px-6 py-5 text-white flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge tone="cyan" className="border-cyan-brand/40 bg-cyan-brand/15 text-cyan-brand">
                Simulation Complete
              </Badge>
              <h1 className="mt-2 text-xl font-bold">{selectedScenario.title}</h1>
              <p className="mt-1 text-xs text-slate-300">Fictional Learning Summary • Not used for appraisal</p>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/10 px-5 py-3 text-center">
              <p className="text-[10px] uppercase tracking-wider text-cyan-brand">Learning Index</p>
              <p className="text-3xl font-bold tabular-nums">{summary.overallScore}%</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <p className="text-sm leading-relaxed text-ink-secondary">{summary.narrativeSummary}</p>

            <div className="grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h3 className="text-sm font-semibold text-navy mb-3">Rubric Breakdown (Educational Criteria)</h3>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF4" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#667085' }} />
                      <YAxis type="category" dataKey="criterion" width={115} tick={{ fontSize: 11, fill: '#1D2939' }} />
                      <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#E8EDF4', fontSize: 12 }} />
                      <Bar dataKey="score" fill="#3157C8" radius={[0, 4, 4, 0]} barSize={18} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-lg border border-success/30 bg-success-soft/60 p-4">
                  <p className="text-xs font-semibold text-success-dark flex items-center gap-1.5">
                    <Award className="h-4 w-4" /> Strengths Demonstrated
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-navy">
                    {summary.strengths.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-royal-100 bg-royal-50/70 p-4">
                  <p className="text-xs font-semibold text-royal">Suggested Areas to Reinforce</p>
                  <ul className="mt-2 space-y-1 text-xs text-navy">
                    {summary.growthAreas.map((g) => (
                      <li key={g}>• {g}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-surface-bg p-3.5 text-[11px] text-ink-muted">
              {summary.disclaimer}
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => setSelectedScenario(null)}>
                Choose Another Scenario
              </Button>
              <Button variant="primary" onClick={() => startScenario(selectedScenario)}>
                <RotateCcw className="h-4 w-4" />
                Retry Scenario
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Active Interactive Conversation View
  const currentStep = selectedScenario.steps[stepIndex];
  const progressPct = Math.round(((stepIndex + (selectedChoice ? 1 : 0)) / selectedScenario.steps.length) * 100);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={() => setSelectedScenario(null)}>
          <ArrowLeft className="h-4 w-4" />
          Exit Scenario
        </Button>
        <Badge tone="cyan">Fictional Simulation • Step {stepIndex + 1} of {selectedScenario.steps.length}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Conversation & Choices */}
        <div className="space-y-4 lg:col-span-7">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-3">
              <h1 className="text-lg font-bold text-navy">{selectedScenario.title}</h1>
              <span className="text-xs font-semibold text-royal tabular-nums">{progressPct}%</span>
            </div>
            <ProgressBar value={progressPct} />

            {/* Narrative Bubble */}
            <div className="mt-5 rounded-card border border-surface-border bg-surface-bg p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-navy">
                <MessageSquare className="h-4 w-4 text-royal" />
                <span>{currentStep.speaker}</span>
                <span className="font-normal text-ink-muted">• {currentStep.speakerRole}</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink">{currentStep.narrative}</p>
            </div>

            {/* Prompt & Choices */}
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted mb-3">
                {currentStep.prompt}
              </p>
              <div className="space-y-2.5">
                {currentStep.choices.map((choice, idx) => {
                  const isPicked = selectedChoice?.id === choice.id;
                  const letter = String.fromCharCode(65 + idx);
                  let style = 'border-surface-border bg-white hover:border-royal hover:bg-royal-50/40';
                  if (selectedChoice) {
                    if (isPicked && choice.quality === 'optimal') {
                      style = 'border-success bg-success-soft/70 text-success-dark';
                    } else if (isPicked && choice.quality === 'partial') {
                      style = 'border-warning bg-warning-soft/70 text-warning-dark';
                    } else if (isPicked) {
                      style = 'border-danger bg-danger-soft/70 text-danger';
                    } else {
                      style = 'border-surface-border bg-surface-bg/50 opacity-65';
                    }
                  }
                  return (
                    <button
                      key={choice.id}
                      disabled={Boolean(selectedChoice)}
                      onClick={() => handleChoose(choice)}
                      className={`flex w-full items-start gap-3 rounded-card border px-4 py-3 text-left text-xs leading-relaxed transition-all ${style}`}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-bold">
                        {letter}
                      </span>
                      <span className="font-medium">{choice.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>

        {/* AI Rubric Feedback Panel */}
        <div className="lg:col-span-5">
          <Card className="p-5 sticky top-20">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-royal" />
                <h2 className="text-sm font-semibold text-navy">AI Rubric Feedback</h2>
              </div>
              <Badge tone="neutral">Mock Rubric Engine</Badge>
            </div>

            {!feedback ? (
              <div className="py-10 text-center">
                <p className="text-xs font-medium text-navy">Select a response on the left</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Feedback will evaluate your choice against expert-reviewed workplace safety criteria.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                  {selectedScenario.learningFocus.map((k) => (
                    <Badge key={k} tone="blue">
                      {RUBRIC_LABELS[k].label}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div
                  className={`flex items-start gap-2.5 rounded-lg p-3 text-xs ${
                    selectedChoice?.quality === 'optimal'
                      ? 'bg-success-soft text-success-dark'
                      : selectedChoice?.quality === 'partial'
                      ? 'bg-warning-soft text-warning-dark'
                      : 'bg-danger-soft text-danger'
                  }`}
                >
                  {selectedChoice?.quality === 'optimal' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span className="font-semibold">{feedback.headline}</span>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                    Potential Implications
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{feedback.implication}</p>
                </div>

                <div className="rounded-lg border border-royal-100 bg-royal-50/70 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-royal">
                    Recommended Perspective
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-navy">{feedback.recommendation}</p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted mb-2">
                    Criteria Evaluated
                  </p>
                  <div className="space-y-2">
                    {feedback.criteriaImpacted.map((c) => (
                      <div key={c.key}>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-ink-secondary">{c.label}</span>
                          <span className="font-semibold text-navy tabular-nums">{c.score}%</span>
                        </div>
                        <ProgressBar
                          value={c.score}
                          color={c.score >= 80 ? 'bg-success' : c.score >= 55 ? 'bg-warning' : 'bg-danger'}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Button className="w-full" onClick={handleNext}>
                  {stepIndex < selectedScenario.steps.length - 1 ? 'Proceed to Next Stage' : 'View Learning Summary'}
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <p className="text-[10px] leading-relaxed text-ink-muted">{feedback.disclaimer}</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
