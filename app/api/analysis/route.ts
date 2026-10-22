import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import { fetchGitHubIssue, GitHubIssueError } from '@/services/github/issues';
import { fetchGitHubRepository } from '@/services/github/repositories';
import { analyzeIssueWithAI } from '@/services/ai/analyzer';
import { generateIssueAnalysisMarkdown } from '@/services/markdown/generator';
import { getAllAnalyses, saveAnalysis } from '@/lib/storage';
import { IssueAnalysis } from '@/types/analysis';
import { GitHubIssue } from '@/types/github';

export async function GET() {
  try {
    const analyses = await getAllAnalyses();
    return NextResponse.json({ analyses });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to list analyses' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, manualTitle, manualDescription, manualRepo, useDemoData, isManual } = body;

    let issue: GitHubIssue;
    let isDemo = false;

    if (useDemoData || (url && url.includes('acme/auth-service/issues/142'))) {
      isDemo = true;
      const demoId = 'demo-analysis-142';
      const existingDemo = await import('@/lib/storage').then(m => m.getAnalysisById(demoId));
      if (existingDemo) {
        return NextResponse.json({ analysis: existingDemo });
      }
    }

    if (isManual === true && typeof manualTitle === 'string' && typeof manualDescription === 'string') {
      if (!manualTitle.trim() || !manualDescription.trim() ||
          manualTitle.length > 500 || manualDescription.length > 20000) {
        return NextResponse.json({ error: 'Manual issue title must be 1-500 characters and description 1-20,000 characters.' }, { status: 400 });
      }
      const repoFullName = manualRepo || 'custom/repository';
      const [owner, name] = String(repoFullName).split('/');
      if (!owner || !name || String(repoFullName).split('/').length !== 2 ||
          !/^[A-Za-z0-9_.-]{1,100}$/.test(owner) || !/^[A-Za-z0-9_.-]{1,100}$/.test(name)) {
        return NextResponse.json({ error: 'Manual repository must use owner/repo format.' }, { status: 400 });
      }
      issue = {
        id: `manual-${Date.now()}`,
        number: 1,
        title: manualTitle,
        body: manualDescription,
        state: 'open',
        url: `https://github.com/${repoFullName}/issues/1`,
        author: { login: 'developer' },
        commentsCount: 0,
        labels: ['manual-input'],
        createdAt: new Date().toISOString(),
        repository: {
          owner: owner || 'custom',
          name: name || 'repository',
          fullName: repoFullName,
        }
      };
    } else if (typeof url === 'string' && url) {
      issue = await fetchGitHubIssue(url);
    } else {
      return NextResponse.json({ error: 'Valid GitHub issue URL or Manual Issue fields are required' }, { status: 400 });
    }

    const repository = await fetchGitHubRepository(issue.repository.owner, issue.repository.name);
    const aiOutput = await analyzeIssueWithAI(issue);

    const id = `analysis-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    const analysisObj: IssueAnalysis = {
      id,
      issueId: issue.id || `issue-${id}`,
      issue,
      repository,
      classification: aiOutput.classification,
      classificationConfidence: aiOutput.classificationConfidence,
      priority: aiOutput.priority,
      priorityConfidence: aiOutput.priorityConfidence,
      problemSummary: aiOutput.problemSummary,
      simpleExplanation: aiOutput.simpleExplanation,
      rootCause: aiOutput.rootCause,
      affectedFiles: aiOutput.affectedFiles,
      affectedFunctions: aiOutput.affectedFunctions,
      implementationPlan: aiOutput.implementationPlan,
      testingStrategy: aiOutput.testingStrategy,
      risks: aiOutput.risks,
      relatedIssues: aiOutput.relatedIssues,
      overallConfidence: aiOutput.overallConfidence,
      aiMode: aiOutput.aiMode,
      aiWarning: aiOutput.aiWarning,
      markdownReport: '',
      isDemo,
      checklist: aiOutput.checklist.map((text, idx) => ({
        id: `chk-${id}-${idx + 1}`,
        text,
        completed: false,
        order: idx + 1,
      })),
      chatMessages: [
        {
          id: `msg-init-${id}`,
          role: 'assistant',
          content: `Analysis complete for #${issue.number} ("${issue.title}"). I identified **${aiOutput.affectedFiles.length} affected files** and calculated **${aiOutput.overallConfidence}% confidence**. How can I help you implement this plan?`,
          createdAt: new Date().toISOString(),
        }
      ],
      createdAt: new Date().toISOString(),
    };

    analysisObj.markdownReport = generateIssueAnalysisMarkdown(analysisObj);
    await saveAnalysis(analysisObj);

    return NextResponse.json({ analysis: analysisObj });
  } catch (error) {
    const status = error instanceof GitHubIssueError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Analysis processing failed';
    return NextResponse.json({ error: message }, { status });
  }
}
