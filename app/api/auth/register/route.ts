import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Full name, email, and password are required' }, { status: 400 });
    }

    return NextResponse.json({
      user: {
        id: `usr-${Date.now()}`,
        name,
        email,
        avatarUrl: `https://avatars.githubusercontent.com/u/${Math.floor(Math.random() * 100000)}?v=4`,
        role: 'developer',
      },
      token: 'mock-jwt-token-issuelens-reg',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Registration failed' }, { status: 500 });
  }
}
