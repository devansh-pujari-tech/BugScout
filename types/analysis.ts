import { GitHubIssue, GitHubRepository } from './github';

export type ClassificationType = 'BUG' | 'PERFORMANCE' | 'FEATURE' | 'ENHANCEMENT';
export type PriorityLevel = 'HIGH' | 'MEDIUM' | 'LOW';
export type RiskLevel = 'HIGH' | 'MEDIUM' | 'LOW';
export type ImpactLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export interface RootCauseAnalysis {
  description: string;
  confidence: number;
  evidence: string[];
}

export interface AffectedFile {
  path: string;
  impact: ImpactLevel;
  reason: string;
  confidence: number;
  suggestedChanges?: string;
}

export interface AffectedFunction {
  file: string;
  functionName: string;
  currentBehavior: string;
  potentialIssue: string;
  recommendedChange: string;
}

export interface ImplementationStep {
  stepNumber: number;
  title: string;
  description: string;
  files: string[];
  functions: string[];
  expectedResult: string;
}

export interface TestingStrategy {
  unitTests: string[];
  integrationTests: string[];
  edgeCases: string[];
}

export interface RiskAnalysis {
  level: RiskLevel;
  items: string[];
}

export interface RelatedIssue {
  number: number;
  title: string;
  url: string;
  state: 'open' | 'closed';
  relevance: string;
}

export interface ChecklistItemData {
  id: string;
  text: string;
  completed: boolean;
  order: number;
}

export interface ChatMessageData {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface IssueAnalysis {
  id: string;
  issueId: string;
  issue: GitHubIssue;
  repository?: GitHubRepository;
  
  classification: ClassificationType;
  classificationConfidence: number;
  
  priority: PriorityLevel;
  priorityConfidence: number;
  
  problemSummary: string;
  simpleExplanation: string;
  
  rootCause: RootCauseAnalysis;
  affectedFiles: AffectedFile[];
  affectedFunctions: AffectedFunction[];
  implementationPlan: ImplementationStep[];
  testingStrategy: TestingStrategy;
  risks: RiskAnalysis;
  relatedIssues: RelatedIssue[];
  
  overallConfidence: number;
  aiMode?: 'live' | 'fallback';
  aiWarning?: string;
  markdownReport: string;
  isDemo?: boolean;
  
  checklist: ChecklistItemData[];
  chatMessages: ChatMessageData[];
  
  createdAt: string;
  updatedAt?: string;
}

export interface AnalysisSummary {
  id: string;
  issueNumber: number;
  issueTitle: string;
  repositoryFullName: string;
  classification: ClassificationType;
  priority: PriorityLevel;
  overallConfidence: number;
  createdAt: string;
  isDemo?: boolean;
}
