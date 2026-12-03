import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Astronomia Interativa 360°", template: "%s · Astronomia Interativa 360°" },
  description: "Plataforma educacional interativa de Astronomia.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#080b16", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
