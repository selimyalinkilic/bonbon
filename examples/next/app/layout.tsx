import '@bonbon-ui/tokens/tokens.css';
import '@bonbon-ui/tokens/themes.css';
import '@bonbon-ui/tokens/undefined.css';
import './globals.css';

import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'bonbonUI on Next.js',
  description: 'Server-rendered bonbonUI elements with Declarative Shadow DOM.',
};

const MODES = ['light', 'dark', 'system'] as const;

export default async function RootLayout({ children }: { children: ReactNode }) {
  const stored = (await cookies()).get('bb-theme')?.value;
  const theme = MODES.find((mode) => mode === stored) ?? 'system';
  return (
    <html lang="en" data-theme={theme}>
      <body>{children}</body>
    </html>
  );
}
