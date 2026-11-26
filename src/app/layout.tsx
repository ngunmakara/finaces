import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { ToastProvider } from "@/components/ui/toast";

const khmerBattambang = localFont({
  src: [
    { path: "../../public/fonts/KhmerOSBattambang-Regular.ttf", weight: "400", style: "normal" },
    { path: "../../public/fonts/KhmerOSBattambang-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-khmer",
  display: "swap",
  fallback: ["Battambang", "Noto Sans Khmer", "sans-serif"],
});

export const metadata: Metadata = {
  title: "FinanceFlow - ម៉ាស៊ីនហិរញ្ញវត្ថុឆ្លាតវៃ",
  description: "កម្មវិធីតាមដានហិរញ្ញវត្ថុផ្ទាល់ខ្លួន ជាមួយការវិភាគលំហូរសាច់ប្រាក់ និងថវិកាពេលវេលាជាក់ស្តែង។",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="km" suppressHydrationWarning>
      <body className={`${khmerBattambang.variable} min-h-screen bg-background text-foreground antialiased selection:bg-indigo-500/20 selection:text-indigo-400`}>
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
