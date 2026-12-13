import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Infinio × GITEX Global 2026 — PR Content Calendar & Poster Studio',
  description:
    '2-Week PR Social Media Content Calendar & Multi-Platform Poster Studio for Infinio Technology Solutions at GITEX Global 2026, Dubai.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F6F5FB] text-[#17152B] antialiased selection:bg-[#6B2FF5]/20 selection:text-[#17152B]">
        {children}
      </body>
    </html>
  );
}
