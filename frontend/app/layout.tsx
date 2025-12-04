import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Voice to Image Studio',
  description: 'Record audio, generate art with AI, and review the full pipeline.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
