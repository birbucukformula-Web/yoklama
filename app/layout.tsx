import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { MemberAvatarProvider } from "@/src/features/avatar/providers/member-avatar-provider";
import { ThemeProvider } from "@/src/providers/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Yoklama — Atölye Yoklama Sistemi",
  description:
    "Atölye çalışmalarında QR yoklama, canlı atölye görünümü, avatar özelleştirme ve ekip yönetim raporlarını bir araya getiren kapalı ekip platformu.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <MemberAvatarProvider>{children}</MemberAvatarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
