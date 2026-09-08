import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import { getAnalysisById, updateChecklistItem, deleteAnalysis } from '@/lib/storage';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const analysis = await getAnalysisById(params.id);
    if (!analysis) {
      return NextResponse.json({ error: 'Analysis not found' }, { status: 404 });
    }
    return NextResponse.json({ analysis });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error fetching analysis' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const { itemId, completed } = body;

    if (!itemId || typeof completed !== 'boolean') {
      return NextResponse.json({ error: 'itemId and completed boolean required' }, { status: 400 });
    }

    const updated = await updateChecklistItem(params.id, itemId, completed);
    return NextResponse.json({ success: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error updating checklist' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const success = await deleteAnalysis(params.id);
    return NextResponse.json({ success });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error deleting analysis' }, { status: 500 });
  }
}
