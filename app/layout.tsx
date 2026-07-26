import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Superchat",
  description: "A modern real-time chat app",
};

// Runs before React hydrates so a returning user's light/system preference
// applies with zero flash. Dark is the CSS default, so this only ever needs
// to *add* the "light" class — new visitors need no JS to see the right theme.
const themeInitScript = `(function () {
  try {
    var stored = localStorage.getItem("theme");
    var isLight =
      stored === "light" ||
      (stored === "system" && window.matchMedia("(prefers-color-scheme: light)").matches);
    if (isLight) document.documentElement.classList.add("light");
  } catch (e) {}
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
