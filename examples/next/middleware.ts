import { NextResponse, type NextRequest } from 'next/server';

const MODES = new Set(['light', 'dark', 'system']);

/**
 * The theme toggle writes the `bb-theme` cookie; the layout turns it into `<html data-theme>` so
 * the first paint is already right, with no script. This middleware drops a cookie value that is
 * not a known mode (a stale or hand-edited one) so the page falls back to the OS preference.
 */
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const value = request.cookies.get('bb-theme')?.value;
  if (value !== undefined && !MODES.has(value)) response.cookies.delete('bb-theme');
  return response;
}

export const config = { matcher: ['/((?!_next|favicon.ico).*)'] };
