import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import { colors } from "@/lib/colors";
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getLocale } from 'next-intl/server'
import { VariantProvider } from '@/components/dev/VariantContext'
import VariantSwitcher from '@/components/dev/VariantSwitcher'
import { DarkModeSync } from '@/components/dev/DarkModeSync'
import ProgressBar from '@/components/ProgressBar'
import PWAInstallBanner from '@/components/PWAInstallBanner'
import SessionGuard from '@/components/SessionGuard'
import IdleGuard from '@/components/IdleGuard'
import { GoogleAnalytics } from '@next/third-parties/google'
import GlobalFooter from '@/components/layout/GlobalFooter'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ozkostage.com'),
  title: "OzKoStage — 호주 한인 공연예술 플랫폼",
  description: "OzKoStage는 호주 한인 공연예술 플랫폼입니다. 연극, 뮤지컬, 무용, 국악, 음악 등 다양한 공연과 오디션, 공연단체, 아티스트 정보를 한곳에서 확인하세요. Korean performing arts platform in Australia — performances, auditions, organizations and artist profiles.",
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'OzKoStage',
  },
  icons: {
    icon: '/icons/icon-96.png',
    apple: '/icons/apple-touch-icon.png',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale()
  const messages = await getMessages()

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ozkostage.com'

  return (
    <html lang={locale}>
      <head>
        <link rel="privacy-policy" href={`${siteUrl}/privacy`} />
        <link rel="terms-of-service" href={`${siteUrl}/terms`} />
        <meta name="google-adsense-account" content="ca-pub-2950143021310297" />
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2950143021310297" crossOrigin="anonymous" />
      </head>
      <body style={{ backgroundColor: colors.background, minHeight: '100vh', display: 'flex', flexDirection: 'column' }} suppressHydrationWarning>
        <NextIntlClientProvider messages={messages}>
          <VariantProvider>
            <DarkModeSync />
            <SessionGuard />
            <IdleGuard />
            <Header />
            <main style={{ flex: 1 }}>
              {children}
            </main>
            <GlobalFooter />
            <VariantSwitcher />
          </VariantProvider>
        </NextIntlClientProvider>
        <ProgressBar />
        <PWAInstallBanner />
      </body>
      <GoogleAnalytics gaId="G-96H46ENMN3" />
    </html>
  );
}
