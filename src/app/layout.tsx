import type { Metadata, Viewport } from "next";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/outfit";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Landmark | Real estate in Kerala",
    template: "%s | Landmark",
  },
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = {
  themeColor: "#313851",
  viewportFit: "cover",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
