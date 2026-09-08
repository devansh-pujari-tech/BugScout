import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import { getAnalysisById, addChatMessage } from '@/lib/storage';
import { processAIChatFollowUp } from '@/services/ai/chat';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const { message } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
    }

    const analysis = await getAnalysisById(params.id);
    if (!analysis) {
      return NextResponse.json({ error: 'Analysis not found' }, { status: 404 });
    }

    // Record user message
    await addChatMessage(params.id, 'user', message);

    // Generate AI response
    const replyText = await processAIChatFollowUp(analysis, message);
    const assistantMsg = await addChatMessage(params.id, 'assistant', replyText);

    return NextResponse.json({ message: assistantMsg });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error processing chat message' }, { status: 500 });
  }
}
