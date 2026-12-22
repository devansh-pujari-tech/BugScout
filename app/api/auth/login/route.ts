import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser, isValidEmail } from '@/lib/user-store';
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  SessionUser,
  signSessionToken,
} from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, provider, rememberMe, cancelled, oauthError } = body ?? {};

    if (cancelled) {
      return NextResponse.json(
        { error: `${provider === 'github' ? 'GitHub' : 'OAuth'} authentication was cancelled.` },
        { status: 400 }
      );
    }

    if (oauthError) {
      return NextResponse.json(
        { error: typeof oauthError === 'string' ? oauthError : 'OAuth authentication failed.' },
        { status: 400 }
      );
    }

    if (provider === 'github') {
      const user: SessionUser = {
        id: 'usr-gh-1',
        name: 'GitHub Engineer',
        email: 'engineer@github.com',
        avatarUrl: 'https://avatars.githubusercontent.com/u/810438?v=4',
        role: 'developer',
      };
      const { token, maxAge } = await signSessionToken(user, rememberMe !== false);
      const res = NextResponse.json({ user });
      res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(maxAge));
      return res;
    }

    if (provider === 'google') {
      const user: SessionUser = {
        id: 'usr-goog-1',
        name: 'Google Workspace Developer',
        email: 'dev@gmail.com',
        avatarUrl: 'https://lh3.googleusercontent.com/a/default-user=s96-c',
        role: 'lead',
      };
      const { token, maxAge } = await signSessionToken(user, rememberMe !== false);
      const res = NextResponse.json({ user });
      res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(maxAge));
      return res;
    }

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    if (!isValidEmail(email.trim())) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const user = await authenticateUser(email, password);
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const { token, maxAge } = await signSessionToken(user, rememberMe !== false);
    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(maxAge));
    return res;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Authentication failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
