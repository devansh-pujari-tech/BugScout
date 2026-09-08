import { AIAnalysisResponse } from '@/types/ai';

export function validateAIResponse(data: any): AIAnalysisResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: Expected JSON object');
  }

  const validClassifications = ['BUG', 'PERFORMANCE', 'FEATURE', 'ENHANCEMENT'];
  const validPriorities = ['HIGH', 'MEDIUM', 'LOW'];

  const classification = validClassifications.includes(data.classification?.toUpperCase())
    ? data.classification.toUpperCase()
    : 'BUG';

  const priority = validPriorities.includes(data.priority?.toUpperCase())
    ? data.priority.toUpperCase()
    : 'HIGH';

  return {
    classification,
    classificationConfidence: typeof data.classificationConfidence === 'number' ? Math.min(100, Math.max(1, data.classificationConfidence)) : 90,

    priority,
    priorityConfidence: typeof data.priorityConfidence === 'number' ? Math.min(100, Math.max(1, data.priorityConfidence)) : 85,

    problemSummary: data.problemSummary || 'Technical investigation required for reported issue state.',
    simpleExplanation: data.simpleExplanation || 'Plain language summary of the reported problem.',

    rootCause: {
      description: data.rootCause?.description || 'Likely root cause pending codebase inspection.',
      confidence: typeof data.rootCause?.confidence === 'number' ? data.rootCause.confidence : 80,
      evidence: Array.isArray(data.rootCause?.evidence) ? data.rootCause.evidence : [],
    },

    affectedFiles: Array.isArray(data.affectedFiles)
      ? data.affectedFiles.map((file: any) => ({
          path: file.path || 'unknown/file.ts',
          impact: validPriorities.includes(file.impact?.toUpperCase()) ? file.impact.toUpperCase() : 'HIGH',
          reason: file.reason || 'Potentially modified in fix implementation.',
          confidence: typeof file.confidence === 'number' ? file.confidence : 85,
          suggestedChanges: file.suggestedChanges || '',
        }))
      : [],

    affectedFunctions: Array.isArray(data.affectedFunctions)
      ? data.affectedFunctions.map((fn: any) => ({
          file: fn.file || 'unknown/file.ts',
          functionName: fn.functionName || fn.function || 'unknown()',
          currentBehavior: fn.currentBehavior || 'Current runtime state',
          potentialIssue: fn.potentialIssue || 'Identified potential defect',
          recommendedChange: fn.recommendedChange || 'Suggested refactoring',
        }))
      : [],

    implementationPlan: Array.isArray(data.implementationPlan)
      ? data.implementationPlan.map((step: any, index: number) => ({
          stepNumber: step.stepNumber || index + 1,
          title: step.title || step.step || `Step ${index + 1}`,
          description: step.description || '',
          files: Array.isArray(step.files) ? step.files : [],
          functions: Array.isArray(step.functions) ? step.functions : [],
          expectedResult: step.expectedResult || 'Step completion verification',
        }))
      : [],

    checklist: Array.isArray(data.checklist) ? data.checklist : [],

    testingStrategy: {
      unitTests: Array.isArray(data.testingStrategy?.unitTests) ? data.testingStrategy.unitTests : [],
      integrationTests: Array.isArray(data.testingStrategy?.integrationTests) ? data.testingStrategy.integrationTests : [],
      edgeCases: Array.isArray(data.testingStrategy?.edgeCases) ? data.testingStrategy.edgeCases : [],
    },

    risks: {
      level: validPriorities.includes(data.risks?.level?.toUpperCase()) ? data.risks.level.toUpperCase() : 'MEDIUM',
      items: Array.isArray(data.risks?.items) ? data.risks.items : Array.isArray(data.risks) ? data.risks : [],
    },

    relatedIssues: Array.isArray(data.relatedIssues)
      ? data.relatedIssues.map((issue: any) => ({
          number: typeof issue.number === 'number' ? issue.number : 0,
          title: issue.title || '',
          url: issue.url || '',
          state: issue.state === 'closed' ? 'closed' : 'open',
          relevance: issue.relevance || '',
        }))
      : [],

    overallConfidence: typeof data.overallConfidence === 'number' ? Math.min(100, Math.max(1, data.overallConfidence)) : 88,
  };
}
