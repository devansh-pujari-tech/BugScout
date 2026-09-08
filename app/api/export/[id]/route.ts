import { NextRequest, NextResponse } from 'next/server';
import { getAnalysisById } from '@/lib/storage';
import { generateIssueAnalysisMarkdown } from '@/services/markdown/generator';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const analysis = await getAnalysisById(params.id);
    if (!analysis) {
      return NextResponse.json({ error: 'Analysis not found' }, { status: 404 });
    }

    const markdown = analysis.markdownReport || generateIssueAnalysisMarkdown(analysis);
    const filename = `issue-analysis-${analysis.issue.repository.name}-#${analysis.issue.number}.md`;

    return new NextResponse(markdown, {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Export failed' }, { status: 500 });
  }
}
