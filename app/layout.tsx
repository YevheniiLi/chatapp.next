import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Punto · Team chat",
  description: "A small space for team conversations.",
  icons: { icon: "/punto.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
