import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'I/O Physics Countdown',
  description:
    'A rhythmic, physics-driven countdown featuring falling characters, interactive sounds, and a 2D physics sandbox.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
