import type { Metadata, Viewport } from 'next';
import {
  Fraunces,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: "Aymen's Expedition — Field Atlas of Ethiopia",
  description:
    'Interactive expedition atlas and travel journal across Ethiopia by Aymen Mohammed (@aymen_survival) and Ethiopian Adventure Tour. Explore Addis Ababa, Bahir Dar, Gondar, Lalibela, Danakil Depression, and Harar.',
  keywords: [
    'Aymen Survival',
    'Aymen Mohammed',
    'Ethiopian Adventure Tour',
    'Ethiopia travel blog',
    'Ethiopia expedition map',
    'Danakil Depression',
    'Dallol',
    'Gondar Fasilides Castle',
    'Lalibela',
    'Bahir Dar',
    'Harar Jugol',
    'Addis Ababa Piassa',
  ],
  authors: [{ name: 'Aymen Mohammed (@aymen_survival)' }],
  openGraph: {
    title: "Aymen's Expedition — Field Atlas of Ethiopia",
    description:
      'A journey of sharing adventure to the world. Explore Ethiopia through Aymen Mohammed’s interactive expedition atlas, field stories, photography, and custom tours.',
    type: 'website',
    locale: 'en_US',
    siteName: "Aymen's Expedition",
    images: [
      {
        url: '/images/ethiopia-expedition-map.webp',
        width: 1920,
        height: 1080,
        alt: "Aymen's Expedition — Interactive Vintage Field Atlas of Ethiopia",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Aymen's Expedition — Field Atlas of Ethiopia",
    description:
      'Interactive vintage expedition atlas across Ethiopia — Addis Ababa, Bahir Dar, Gondar, Lalibela, Dallol & Harar.',
    images: ['/images/ethiopia-expedition-map.webp'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#DFCAA4',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#DFCAA4] text-[#26190F] antialiased selection:bg-[#9E2219] selection:text-[#FAF2E1]">
        {children}
      </body>
    </html>
  );
}
