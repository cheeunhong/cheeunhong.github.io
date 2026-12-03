import './globals.css';
import { IBM_Plex_Sans } from 'next/font/google';
import { GoogleAnalytics } from '@next/third-parties/google';
import Particles from '@/components/Particles';
import ScrollToTop from '@/components/ScrollToTop';
import Navigation from '@/components/Navigation';
import { getProfile } from '@/lib/content';

// IBM Plex Sans for both body and headings (the CSS variables keep their old names).
const plexBody = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const plexHeading = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
});

const siteDescription = 'Cheeun Hong is a postdoctoral researcher at CISPA Helmholtz Center for Information Security, working on efficient AI: quantization, pruning, and adaptive computation for vision models, generative models, and LLMs.';

export const metadata = {
  title: {
    default: 'Cheeun Hong',
    template: '%s | Cheeun Hong',
  },
  description: siteDescription,
  keywords: ['efficient AI', 'model compression', 'quantization', 'pruning', 'on-device vision', 'generative models', 'image super-resolution', 'video generation', 'CISPA', 'Seoul National University'],
  authors: [{ name: 'Cheeun Hong' }],
  metadataBase: new URL('https://cheeunhong.github.io'),
  openGraph: {
    title: 'Cheeun Hong',
    description: siteDescription,
    type: 'website',
    locale: 'en_US',
    images: [{ url: '/prof_pic.jpg', width: 512, height: 512, alt: 'Cheeun Hong' }],
  },
  twitter: {
    card: 'summary',
    title: 'Cheeun Hong',
    description: siteDescription,
    images: ['/prof_pic.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">💜</text></svg>',
  },
};

export default function RootLayout({ children }) {
  const profile = getProfile();
  const social = profile.social || {};

  return (
    <html lang="en" className={`${plexBody.variable} ${plexHeading.variable}`}>
      <body className="font-sans bg-bg text-text min-h-screen flex flex-col antialiased">
        <Particles className="desktop-particles" />
        <a href="#main-content" className="skip-link">Skip to content</a>
        <Navigation name={profile.name} email={profile.email} cv={profile.cv} social={social} />
        <main id="main-content" className="site-main flex-1">
          {children}
        </main>
        <footer className="site-footer text-sm text-text-muted">
          <div className="site-container py-8 text-right">
            {/* The site is static, so this is the date of the last build/deploy. */}
            <p>Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</p>
          </div>
        </footer>
        {process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}
        <ScrollToTop />
      </body>
    </html>
  );
}
