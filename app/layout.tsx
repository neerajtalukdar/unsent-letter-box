import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "The Unsent Letter Box",
  description: "Letters written. Never sent. Just yours.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="paper"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/*
          Blocking inline script — runs before first paint.
          Reads localStorage and sets data-theme so returning users
          never see a flash of the wrong theme.
          Must use dangerouslySetInnerHTML, NOT next/script —
          next/script strategy="beforeInteractive" is hoisted to <body>
          in the App Router and does not block paint.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `var t=localStorage.getItem('unsent_theme');if(t)document.documentElement.setAttribute('data-theme',t);`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
