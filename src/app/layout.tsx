import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import { ThemeScript } from "@/components/theme-script";
import { ServiceWorkerRegister } from "@/components/common/service-worker-register";
import { PageViewTracker } from "@/components/common/page-view-tracker";
import { ThemeColorMeta } from "@/components/common/theme-color-meta";
import { siteConfig } from "@/config/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// 阿里妈妈数黑体（AI 设计字体，免费商用）——仅 Logo/强调文字，Latin 子集
const alimamaShuHeiTi = localFont({
  src: "../../public/fonts/alimama-shuheiti-latin.woff2",
  variable: "--font-display-ai",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.title.default,
    template: siteConfig.title.template,
  },
  description: siteConfig.description,
  alternates: {
    types: { "application/rss+xml": "https://caobowen.top/rss.xml" },
  },
  icons: {
    icon: siteConfig.avatar,
    apple: siteConfig.avatar,
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: siteConfig.title.default,
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  // 仅作为无 JS / 首屏脚本执行前的兜底；实际值由 ThemeColorMeta 按 html.dark 类改写，
  // 这样手动切换主题时浏览器地址栏/状态栏颜色才会跟着变
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5EDE0" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={siteConfig.lang}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${alimamaShuHeiTi.variable} h-full antialiased`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
        <ThemeColorMeta />
        <PageViewTracker />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
