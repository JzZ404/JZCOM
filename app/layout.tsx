import type { Metadata } from "next";
import { Geist, Geist_Mono, Fraunces, Notable, Bagel_Fat_One, Rubik_Wet_Paint } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ThemeToggle from "@/components/ThemeToggle";
import UserCursor from "@/components/UserCursor";
import Nomi from "@/components/nomi/Nomi";
import "./globals.css";

// Runs before hydration so an explicit saved theme applies with no flash.
// If nothing is saved, the CSS prefers-color-scheme rule in globals.css
// handles it — this script only needs to act on an explicit user choice.
const THEME_INIT_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") {
      document.documentElement.setAttribute("data-theme", stored);
    }
  } catch (e) {}
})();
`;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// PLACEHOLDER typeface — approximates Joyce's hero reference. Swap for her
// real pick once confirmed.
const fraunces = Fraunces({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "700"],
});

// Just for the "JZ" nav logo — Notable only ships one weight (400).
const notable = Notable({
  variable: "--font-notable",
  subsets: ["latin"],
  weight: "400",
});

// Archive subtitle Easter eggs only: "fun" is set in a fat balloon face,
// "odd" in a dripping, melting one (see components/archive/ArchiveTitle).
const bagelFatOne = Bagel_Fat_One({
  variable: "--font-fun",
  subsets: ["latin"],
  weight: "400",
});
const rubikWetPaint = Rubik_Wet_Paint({
  variable: "--font-odd",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Joyce Zhou",
  description: "Design technologist working across UX/product design, AI, and robotics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // theme-init below sets data-theme before hydration on purpose — this
      // silences the expected server/client mismatch warning for it.
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} ${notable.variable} ${bagelFatOne.variable} ${rubikWetPaint.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
        <Nav />
        <main className="flex-1 pt-28">{children}</main>
        <Footer />
        {/* Dark mode temporarily disabled — bring the toggle back with it. */}
        {/* <ThemeToggle /> */}
        <UserCursor />
        <Nomi />
        <Analytics />
      </body>
    </html>
  );
}
