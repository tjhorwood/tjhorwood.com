import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import RefreshRouteOnSave from '@/components/RefreshRouteOnSave';
import UmamiAnalytics from '@/components/UmamiAnalytics';
import { getMediaUrl } from '@/lib/media';
import { mediaAbsoluteUrl, normalizeSiteUrl } from '@/lib/seo';
import { getProfile, getSiteSettings } from '@/payload/queries/getGlobals';
import '@/styles/globals.css';

export async function generateMetadata() {
  const settings = await getSiteSettings();

  const siteUrl = normalizeSiteUrl(settings.siteUrl);
  const title = settings.defaultTitle ?? 'Taylor Horwood';
  const description = settings.defaultDescription ?? 'Personal Portfolio';
  const defaultOgImage = mediaAbsoluteUrl(
    settings.defaultOgImage,
    '/api/payload/media/file/profile.webp',
    siteUrl,
  );

  return {
    alternates: { canonical: '/' },
    description,
    icons: {
      icon: getMediaUrl(
        settings.favicon,
        '/api/payload/media/file/favicon.ico',
      ),
    },
    metadataBase: new URL(siteUrl),
    openGraph: {
      description,
      images: defaultOgImage ? [{ url: defaultOgImage }] : undefined,
      siteName: settings.siteName ?? 'Taylor Horwood',
      title,
      type: 'website',
      url: siteUrl,
    },
    title: {
      default: title,
      template: settings.titleTemplate ?? '%s | Taylor Horwood',
    },
    twitter: {
      card: 'summary_large_image',
      description,
      images: defaultOgImage ? [defaultOgImage] : undefined,
      title,
    },
  };
}

export default async function RootLayout({ children }) {
  const [settings, profile] = await Promise.all([
    getSiteSettings(),
    getProfile(),
  ]);

  const navLinks = (settings.navLinks ?? [])
    .toSorted((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .filter(({ href }) => href !== '/');

  return (
    <html lang='en' className='scrollbar-hide' suppressHydrationWarning>
      <body className='min-w-0 overflow-x-hidden bg-background antialiased'>
        <UmamiAnalytics />
        <RefreshRouteOnSave />
        <ThemeProvider
          attribute='class'
          defaultTheme='system'
          enableSystem
          disableTransitionOnChange
        >
          <Header links={navLinks} email={profile.email} />
          <div className='mx-auto w-full max-w-6xl px-4 pt-10 pb-20 sm:px-6 md:pt-16 md:pb-28 lg:px-10 2xl:max-w-[84rem] 3xl:max-w-[90rem]'>
            <main className='grow'>{children}</main>
          </div>
          <Footer profile={profile} links={navLinks} />
        </ThemeProvider>
      </body>
    </html>
  );
}
