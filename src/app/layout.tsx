import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Центр обучения и развития — Профессионалы обучают профессионалов",
  description:
    "Профессиональная подготовка и повышение квалификации специалистов в сфере безопасности, тактики, психологии и управления.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="dark">
      <body
        className={`${inter.variable} font-sans antialiased bg-surface-primary text-text-primary`}
      >
        {children}
      </body>
    </html>
  );
}
