import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, provider } = body;

    if (provider === 'github') {
      return NextResponse.json({
        user: {
          id: 'usr-gh-1',
          name: 'GitHub Engineer',
          email: 'engineer@github.com',
          avatarUrl: 'https://avatars.githubusercontent.com/u/810438?v=4',
          role: 'developer',
        },
        token: 'mock-jwt-token-github-oauth',
      });
    }

    if (provider === 'google') {
      return NextResponse.json({
        user: {
          id: 'usr-goog-1',
          name: 'Google Workspace Developer',
          email: 'dev@gmail.com',
          avatarUrl: 'https://lh3.googleusercontent.com/a/default-user=s96-c',
          role: 'lead',
        },
        token: 'mock-jwt-token-google-oauth',
      });
    }

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    if (password.length < 4) {
      return NextResponse.json({ error: 'Invalid credentials. Password must be at least 4 characters.' }, { status: 401 });
    }

    return NextResponse.json({
      user: {
        id: `usr-${Date.now()}`,
        name: email.split('@')[0] || 'Developer',
        email,
        avatarUrl: `https://avatars.githubusercontent.com/u/${Math.floor(Math.random() * 100000)}?v=4`,
        role: 'lead',
      },
      token: 'mock-jwt-token-issuelens',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Authentication failed' }, { status: 500 });
  }
}
