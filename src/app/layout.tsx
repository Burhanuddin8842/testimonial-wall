import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/home/Navbar";
import { Toaster } from "@/components/ui/toast";
import { arimo } from "@/Fonts/Arimo";
import { BitcountGridDouble } from "@/Fonts/Bitcount_Grid_Double";
import { Figtree } from "next/font/google";
import { cn } from "@/lib/utils";

const figtree = Figtree({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  metadataBase: new URL("https://yoursite.com"), // change
  title: {
    default: "Burhanuddin's praise wall", // change: used when a page has no title
    template: "%s | Site Name", // change: a page titled "Wall" shows "Wall | Site Name"
  },
  description: "One sentence about what this site does.", // change
  openGraph: {
    type: "website",
    siteName: "Site Name", // change
  },
  twitter: {
    card: "summary_large_image",
  },
};

// Mobile browser settings
export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f9fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0d12" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem("theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = stored === "dark" || (stored !== "light" && prefersDark);
    var root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.style.colorScheme = isDark ? "dark" : "light";
    var color = isDark ? "#0c0d12" : "#f8f9fb";
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    if (metas.length) {
      metas.forEach(function(m) { m.setAttribute("content", color); });
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(arimo.variable, BitcountGridDouble.variable, "font-sans", figtree.variable)}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="page-bg">
        <div className="flex min-h-dvh flex-col">
          <Navbar />
          {children}
        </div>
        <Toaster />
      </body>
    </html>
  );
}
