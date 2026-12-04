import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/layout/Shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "NETLAB TKJ · Learn. Simulate. Connect.",
  description: "Belajar jaringan komputer interaktif untuk siswa SMK TKJ.",
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="id" suppressHydrationWarning><body><Shell>{children}</Shell></body></html>;
}
