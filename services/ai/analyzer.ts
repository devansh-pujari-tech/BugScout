import { GitHubIssue } from '@/types/github';
import { AIAnalysisResponse } from '@/types/ai';
import { buildAnalysisSystemPrompt, buildAnalysisUserPrompt } from './prompts';
import { validateAIResponse } from './schemas';
import { fetchRepositoryContext } from '../github/files';
import { generateAIText } from './provider';

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fencedMatch?.[1]) return fencedMatch[1].trim();
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export async function analyzeIssueWithAI(issue: GitHubIssue): Promise<AIAnalysisResponse> {
  const repositoryContext = await fetchRepositoryContext(issue);
  const warnings: string[] = [];
  if (repositoryContext.warning) warnings.push(repositoryContext.warning);

  try {
    const output = await generateAIText(
      [{ role: 'user', parts: [{ text: buildAnalysisUserPrompt(issue, repositoryContext.files) }] }],
      { responseMimeType: 'application/json', temperature: 0.2, maxOutputTokens: 4096 },
      buildAnalysisSystemPrompt()
    );
    const analysis = validateAIResponse(JSON.parse(extractJsonObject(output)) as unknown);
    const availableFiles = new Set(repositoryContext.files.map(file => file.path));
    analysis.affectedFiles = analysis.affectedFiles.filter(file => availableFiles.has(file.path));
    analysis.affectedFunctions = analysis.affectedFunctions.filter(fn => availableFiles.has(fn.file));
    analysis.implementationPlan = analysis.implementationPlan.map(step => ({
      ...step,
      files: step.files.filter(path => availableFiles.has(path)),
      functions: repositoryContext.files.some(file => step.files.includes(file.path))
        ? step.functions
        : [],
    }));
    if (availableFiles.size === 0) {
      analysis.rootCause.description = `Issue-text hypothesis only; repository source was not verified. ${analysis.rootCause.description}`;
      analysis.rootCause.confidence = Math.min(35, analysis.rootCause.confidence);
      analysis.overallConfidence = Math.min(45, analysis.overallConfidence);
    }
    const aiWarnings = [...warnings, ...(analysis.aiWarning ? [analysis.aiWarning] : [])];
    return {
      ...analysis,
      aiMode: 'live',
      ...(aiWarnings.length ? { aiWarning: aiWarnings.join(' ') } : {}),
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown provider or response error.';
    warnings.unshift(reason);
    console.warn('Live AI analysis unavailable; returning clearly marked limited analysis:', reason);
    return generateLimitedAnalysis(issue, warnings.join(' '));
  }
}

function generateLimitedAnalysis(issue: GitHubIssue, warning: string): AIAnalysisResponse {
  const text = `${issue.title} ${issue.body}`.toLowerCase();
  const classification: AIAnalysisResponse['classification'] =
    /\b(slow|latency|memory|performance|throughput)\b/.test(text) ? 'PERFORMANCE'
      : /\b(add|feature|support for|request)\b/.test(text) ? 'FEATURE'
        : /\b(refactor|improve|cleanup|clean up)\b/.test(text) ? 'ENHANCEMENT'
          : 'BUG';
  const priority: AIAnalysisResponse['priority'] =
    /\b(critical|security|crash|urgent|data loss)\b/.test(text) ? 'HIGH'
      : /\b(minor|typo|low priority)\b/.test(text) ? 'LOW'
        : 'MEDIUM';

  return {
    aiMode: 'fallback',
    aiWarning: warning,
    classification,
    classificationConfidence: 35,
    priority,
    priorityConfidence: 25,
    problemSummary: `The issue reports: ${issue.title}. The live AI provider could not produce a verified analysis, so this summary is based only on the submitted issue text.`,
    simpleExplanation: 'This is a limited issue-text classification, not a verified investigation of the repository.',
    rootCause: {
      description: 'The root cause could not be verified. Review the issue reproduction steps and inspect relevant repository code before implementing a fix.',
      confidence: 10,
      evidence: [`Issue title and description for ${issue.repository.fullName}#${issue.number}`],
    },
    affectedFiles: [],
    affectedFunctions: [],
    implementationPlan: [
      {
        stepNumber: 1,
        title: 'Reproduce and investigate the issue',
        description: 'Confirm the reported behavior, inspect the relevant source code, and identify a cause before changing code.',
        files: [],
        functions: [],
        expectedResult: 'A reproducible failure and evidence-backed root cause are documented.',
      },
      {
        stepNumber: 2,
        title: 'Add a regression test',
        description: 'Create a test that captures the reported behavior before implementing a fix.',
        files: [],
        functions: [],
        expectedResult: 'The test fails for the reported behavior and can pass after a targeted fix.',
      },
    ],
    checklist: [
      'Reproduce the issue using the supplied steps.',
      'Inspect relevant repository code and confirm the root cause.',
      'Add a regression test before implementing a fix.',
      'Run the focused tests and relevant project checks.',
    ],
    testingStrategy: {
      unitTests: [],
      integrationTests: [],
      edgeCases: ['Use the exact reproduction steps and inputs described in the issue.'],
    },
    risks: {
      level: 'MEDIUM',
      items: ['No source-code inspection or verified root-cause analysis was available.'],
    },
    relatedIssues: [],
    overallConfidence: 15,
  };
}
