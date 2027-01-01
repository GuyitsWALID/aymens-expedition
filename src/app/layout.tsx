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
    'Interactive expedition atlas and travel journal across Ethiopia by Aymen Mohammed (@aymen_survival) and Ethiopian Adventure Tour. Explore Addis Ababa, Bahir Dar, Gondar, Lalibela, Danakil Depression, Awash, Harar, Wenchi, Lake Langano, Hawassa, Bale Mountains, Arba Minch, and Borana.',
  keywords: [
    'Aymen Survival',
    'Aymen Mohammed',
    'Ethiopian Adventure Tour',
    'Ethiopia travel blog',
    'Ethiopia expedition map',
    'Danakil Depression',
    'Dallol',
    'Bale Mountains',
    'Borana El-Soda',
    'Lake Langano',
    'Wenchi Crater Lake',
    'Awash National Park',
    'Arba Minch Dorze',
    'Hawassa Wondo Genet',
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
        url: '/ig/bale/bale-highland-meadow.jpg',
        width: 1200,
        height: 675,
        alt: "Aymen's Expedition — Natural-Color Interactive Atlas of Ethiopia",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Aymen's Expedition — Field Atlas of Ethiopia",
    description:
      'Interactive natural-color 3D atlas across Ethiopia — Dallol, Lalibela, Gondar, Bahir Dar, Wenchi, Langano, Bale Mountains, Arba Minch & Borana.',
    images: ['/ig/bale/bale-highland-meadow.jpg'],
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23103b32'/%3E%3Ccircle cx='40' cy='18' r='8' fill='%23ffbd54'/%3E%3Cpath fill='%2391d9b0' d='M8 46 23 24l9 12 8-9 16 19Z'/%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#103b32',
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
      <body className="bg-[#244739] text-[#10261f] antialiased selection:bg-[#103b32] selection:text-[#f9fbf5]">
        {children}
      </body>
    </html>
  );
}
