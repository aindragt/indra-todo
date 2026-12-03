import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daftar Tugas — Todo List Pribadi",
  description: "Aplikasi Todo List pribadi yang simpel, cepat, dan minimalis.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-zinc-50 font-sans text-zinc-900 selection:bg-zinc-900 selection:text-white">
        {children}
      </body>
    </html>
  );
}
