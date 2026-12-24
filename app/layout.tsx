import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import PuzzleBackground from '@/components/buildlog/PuzzleBackground';
import Footer from '@/components/site/Footer';
import Header from '@/components/site/Header';
import { personalInfo } from '@/data/personal';
import { worldScript } from '@/lib/worlds';
import { fontVariables } from './fonts';
import './globals.css';
import './home.css';
import './exhibit.css';

const title = `${personalInfo.name}, ${personalInfo.title}`;

export const metadata: Metadata = {
  metadataBase: new URL('https://www.davidowu.tech'),
  title: { default: title, template: `%s | ${personalInfo.name}` },
  description: personalInfo.definition,
  openGraph: { title, description: personalInfo.definition, siteName: personalInfo.name, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#0B1424' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" data-world="ink" className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: worldScript }} />
        <a href="#main" className="skip-link">Skip to content</a>
        <PuzzleBackground />
        <div className="site">
          <Header />
          {children}
          <Footer />
        </div>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
