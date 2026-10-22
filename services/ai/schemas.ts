import { AIAnalysisResponse } from '@/types/ai';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Invalid AI response: ${field} must be a non-empty string`);
  }
  return value.trim();
}

function stringArray(value: unknown, field: string): string[] {
  if (!Array.isArray(value) || !value.every(item => typeof item === 'string')) {
    throw new Error(`Invalid AI response: ${field} must be an array of strings`);
  }
  return value;
}

function confidence(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 1 || value > 100) {
    throw new Error(`Invalid AI response: ${field} must be a number from 1 to 100`);
  }
  return Math.round(value);
}

function enumValue<T extends string>(value: unknown, allowed: readonly T[], field: string): T {
  if (typeof value !== 'string') {
    throw new Error(`Invalid AI response: ${field} is missing`);
  }
  const normalized = value.toUpperCase();
  if (!allowed.includes(normalized as T)) {
    throw new Error(`Invalid AI response: ${field} has unsupported value`);
  }
  return normalized as T;
}

export function validateAIResponse(data: unknown): AIAnalysisResponse {
  if (!isRecord(data)) {
    throw new Error('Invalid AI response: expected a JSON object');
  }

  if (!isRecord(data.rootCause) || !isRecord(data.testingStrategy) || !isRecord(data.risks)) {
    throw new Error('Invalid AI response: required analysis sections are missing');
  }
  if (!Array.isArray(data.affectedFiles) || !Array.isArray(data.affectedFunctions) ||
      !Array.isArray(data.implementationPlan) || !Array.isArray(data.relatedIssues)) {
    throw new Error('Invalid AI response: analysis lists are missing');
  }

  const affectedFiles = data.affectedFiles.map((item, index) => {
    if (!isRecord(item)) throw new Error(`Invalid AI response: affectedFiles[${index}] is invalid`);
    return {
      path: requiredString(item.path, `affectedFiles[${index}].path`),
      impact: enumValue(item.impact, ['HIGH', 'MEDIUM', 'LOW'] as const, `affectedFiles[${index}].impact`),
      reason: requiredString(item.reason, `affectedFiles[${index}].reason`),
      confidence: confidence(item.confidence, `affectedFiles[${index}].confidence`),
      suggestedChanges: typeof item.suggestedChanges === 'string' ? item.suggestedChanges : '',
    };
  });

  const affectedFunctions = data.affectedFunctions.map((item, index) => {
    if (!isRecord(item)) throw new Error(`Invalid AI response: affectedFunctions[${index}] is invalid`);
    return {
      file: requiredString(item.file, `affectedFunctions[${index}].file`),
      functionName: requiredString(item.functionName, `affectedFunctions[${index}].functionName`),
      currentBehavior: requiredString(item.currentBehavior, `affectedFunctions[${index}].currentBehavior`),
      potentialIssue: requiredString(item.potentialIssue, `affectedFunctions[${index}].potentialIssue`),
      recommendedChange: requiredString(item.recommendedChange, `affectedFunctions[${index}].recommendedChange`),
    };
  });

  const implementationPlan = data.implementationPlan.map((item, index) => {
    if (!isRecord(item)) throw new Error(`Invalid AI response: implementationPlan[${index}] is invalid`);
    return {
      stepNumber: typeof item.stepNumber === 'number' ? Math.max(1, Math.round(item.stepNumber)) : index + 1,
      title: requiredString(item.title, `implementationPlan[${index}].title`),
      description: requiredString(item.description, `implementationPlan[${index}].description`),
      files: stringArray(item.files, `implementationPlan[${index}].files`),
      functions: stringArray(item.functions, `implementationPlan[${index}].functions`),
      expectedResult: requiredString(item.expectedResult, `implementationPlan[${index}].expectedResult`),
    };
  });

  const invalidRelatedIssueCount = data.relatedIssues.filter(item => !isRecord(item)).length;
  const relatedIssues = data.relatedIssues.filter(isRecord).map(item => {
    const state: 'closed' | 'open' = item.state === 'closed' ? 'closed' : 'open';
    return {
      number: typeof item.number === 'number' ? item.number : 0,
      title: typeof item.title === 'string' ? item.title : '',
      url: typeof item.url === 'string' ? item.url : '',
      state,
      relevance: typeof item.relevance === 'string' ? item.relevance : '',
    };
  });

  const testing = data.testingStrategy;
  const risks = data.risks;

  return {
    aiMode: 'live',
    classification: enumValue(data.classification, ['BUG', 'PERFORMANCE', 'FEATURE', 'ENHANCEMENT'] as const, 'classification'),
    classificationConfidence: confidence(data.classificationConfidence, 'classificationConfidence'),
    priority: enumValue(data.priority, ['HIGH', 'MEDIUM', 'LOW'] as const, 'priority'),
    priorityConfidence: confidence(data.priorityConfidence, 'priorityConfidence'),
    problemSummary: requiredString(data.problemSummary, 'problemSummary'),
    simpleExplanation: requiredString(data.simpleExplanation, 'simpleExplanation'),
    rootCause: {
      description: requiredString(data.rootCause.description, 'rootCause.description'),
      confidence: confidence(data.rootCause.confidence, 'rootCause.confidence'),
      evidence: stringArray(data.rootCause.evidence, 'rootCause.evidence'),
    },
    affectedFiles,
    affectedFunctions,
    implementationPlan,
    checklist: stringArray(data.checklist, 'checklist'),
    testingStrategy: {
      unitTests: stringArray(testing.unitTests, 'testingStrategy.unitTests'),
      integrationTests: stringArray(testing.integrationTests, 'testingStrategy.integrationTests'),
      edgeCases: stringArray(testing.edgeCases, 'testingStrategy.edgeCases'),
    },
    risks: {
      level: enumValue(risks.level, ['HIGH', 'MEDIUM', 'LOW'] as const, 'risks.level'),
      items: stringArray(risks.items, 'risks.items'),
    },
    relatedIssues,
    ...(invalidRelatedIssueCount > 0
      ? { aiWarning: `Omitted ${invalidRelatedIssueCount} malformed related-issue suggestion(s) from the AI response.` }
      : {}),
    overallConfidence: confidence(data.overallConfidence, 'overallConfidence'),
  };
}
