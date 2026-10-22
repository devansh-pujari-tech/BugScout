import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import { getAnalysisById, addChatMessage } from '@/lib/storage';
import { processAIChatFollowUp } from '@/services/ai/chat';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const { message } = body;

    if (typeof message !== 'string' || !message.trim()) {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
    }
    if (message.length > 4000) {
      return NextResponse.json({ error: 'Message must be 4,000 characters or fewer.' }, { status: 400 });
    }

    const analysis = await getAnalysisById(params.id);
    if (!analysis) {
      return NextResponse.json({ error: 'Analysis not found' }, { status: 404 });
    }

    // Record user message
    const userMessage = await addChatMessage(params.id, 'user', message.trim());
    if (!userMessage) {
      return NextResponse.json({ error: 'Analysis not found' }, { status: 404 });
    }

    const updatedAnalysis = await getAnalysisById(params.id);
    if (!updatedAnalysis) {
      return NextResponse.json({ error: 'Analysis not found' }, { status: 404 });
    }
    const result = await processAIChatFollowUp(updatedAnalysis, message.trim());
    const assistantMsg = await addChatMessage(params.id, 'assistant', result.content);
    if (!assistantMsg) {
      return NextResponse.json({ error: 'Could not save assistant response.' }, { status: 500 });
    }

    return NextResponse.json({
      userMessage,
      message: assistantMsg,
      aiMode: result.aiMode,
      warning: result.warning,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error processing chat message';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
