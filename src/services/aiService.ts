import { RubricCriterionKey, ScenarioChoice, SimulatorScenario } from '../types';
import { RUBRIC_LABELS } from '../data/scenarios';

/**
 * Future-ready AI Integration Layer for Digital POSH Hub.
 *
 * Design principles:
 * - Scenario content and expert-reviewed rubrics remain separated from the LLM provider.
 * - Uses deterministic rubric-based mock feedback when no live API key is configured.
 * - Never submits real incident details, never provides legal determinations, and never
 *   produces employee misconduct, credibility, or disciplinary risk scores.
 */

export interface AiFeedbackResponse {
  provider: 'rubric_mock' | 'live_llm';
  headline: string;
  implication: string;
  recommendation: string;
  disclaimer: string;
  criteriaImpacted: { key: RubricCriterionKey; label: string; score: number }[];
}

export interface AiSummaryResult {
  overallScore: number;
  strengths: string[];
  growthAreas: string[];
  rubricBreakdown: Record<RubricCriterionKey, number>;
  narrativeSummary: string;
  disclaimer: string;
}

const EDUCATIONAL_DISCLAIMER =
  'Educational simulation only — not legal advice, not an official complaint channel, and not used for appraisal or disciplinary decisions.';

export function evaluateScenarioChoice(choice: ScenarioChoice): AiFeedbackResponse {
  const headline =
    choice.quality === 'optimal'
      ? 'Strong, Respectful Response'
      : choice.quality === 'partial'
      ? 'Constructive — With Opportunities to Strengthen'
      : 'Consider a More Supportive & Policy-Aligned Approach';

  const criteriaImpacted = Object.entries(choice.rubricScores).map(([k, v]) => {
    const key = k as RubricCriterionKey;
    return {
      key,
      label: RUBRIC_LABELS[key].label,
      score: v ?? 0,
    };
  });

  // Note: When VITE_AI_API_ENDPOINT is configured, this layer can invoke the approved LLM proxy
  // while constraining output strictly to the expert-reviewed rubric above.
  return {
    provider: 'rubric_mock',
    headline,
    implication: choice.implicationExplanation,
    recommendation: choice.betterResponse
      ? `${choice.betterResponse} — ${choice.whyBetter}`
      : choice.whyBetter,
    disclaimer: EDUCATIONAL_DISCLAIMER,
    criteriaImpacted,
  };
}

export function buildLearningSummary(
  scenario: SimulatorScenario,
  selectedChoices: ScenarioChoice[],
): AiSummaryResult {
  const totals: Partial<Record<RubricCriterionKey, number[]>> = {};
  const allKeys: RubricCriterionKey[] = [
    'boundaries',
    'communication',
    'policyAwareness',
    'reportingChannels',
    'escalation',
    'confidentiality',
  ];

  selectedChoices.forEach((choice) => {
    Object.entries(choice.rubricScores).forEach(([k, val]) => {
      const key = k as RubricCriterionKey;
      if (typeof val === 'number') {
        if (!totals[key]) totals[key] = [];
        totals[key]!.push(val);
      }
    });
  });

  const rubricBreakdown: Record<RubricCriterionKey, number> = {
    boundaries: 75,
    communication: 75,
    policyAwareness: 75,
    reportingChannels: 75,
    escalation: 75,
    confidentiality: 75,
  };

  allKeys.forEach((key) => {
    const arr = totals[key];
    if (arr && arr.length > 0) {
      rubricBreakdown[key] = Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
    }
  });

  const scoredValues = allKeys.map((k) => rubricBreakdown[k]);
  const overallScore = Math.round(scoredValues.reduce((a, b) => a + b, 0) / scoredValues.length);

  const sorted = [...allKeys].sort((a, b) => rubricBreakdown[b] - rubricBreakdown[a]);
  const strengths = sorted.slice(0, 2).map((k) => `${RUBRIC_LABELS[k].label} (${rubricBreakdown[k]}%)`);
  const growthAreas = sorted
    .slice(-2)
    .reverse()
    .map((k) => `${RUBRIC_LABELS[k].label} (${rubricBreakdown[k]}%)`);

  const narrativeSummary =
    overallScore >= 85
      ? `Across "${scenario.title}", your choices consistently demonstrated respectful boundary-setting, awareness of official support pathways, and strong privacy habits.`
      : overallScore >= 65
      ? `You completed "${scenario.title}" with solid foundational judgement. Reviewing the suggested phrasing for your growth areas will further strengthen confidence in real workplace situations.`
      : `Thank you for practicing "${scenario.title}". Use the feedback above to review official policy resources, respectful communication phrasing, and confidentiality norms, then retry the scenario.`;

  return {
    overallScore,
    strengths,
    growthAreas,
    rubricBreakdown,
    narrativeSummary,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  };
}
