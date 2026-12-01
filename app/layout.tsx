import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Hind_Siliguri } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-bengali',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'পাঠশালা — লাইব্রেরি ব্যবস্থাপনা',
  description: 'বাংলা বইয়ের নিজস্ব লাইব্রেরি ব্যবস্থাপনা সিস্টেম — বই, সদস্য ও বই বিতরণ ব্যবস্থাপনা',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" className={`${inter.variable} ${hindSiliguri.variable}`}>
      <body className="font-bengali" style={{ fontFamily: "var(--font-bengali), var(--font-inter), sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
