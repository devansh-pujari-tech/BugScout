import { 
  ClassificationType, 
  PriorityLevel, 
  RootCauseAnalysis, 
  AffectedFile, 
  AffectedFunction, 
  ImplementationStep, 
  TestingStrategy, 
  RiskAnalysis, 
  RelatedIssue 
} from './analysis';

export interface AIAnalysisRequest {
  issueUrl?: string;
  owner?: string;
  repo?: string;
  issueNumber?: number;
  
  // Manual input support
  manualTitle?: string;
  manualDescription?: string;
  manualRepo?: string;
  
  depth?: 'standard' | 'deep';
  useDemoData?: boolean;
}

export interface AIAnalysisResponse {
  aiMode: 'live' | 'fallback';
  aiWarning?: string;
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

  checklist: string[];

  testingStrategy: TestingStrategy;

  risks: RiskAnalysis;

  relatedIssues: RelatedIssue[];
  
  overallConfidence: number;
}

export interface AnalysisProgressStep {
  id: string;
  label: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  detail?: string;
}
