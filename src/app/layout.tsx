import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/home/Navbar";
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
  themeColor: "#f8f9fb", // matches the page background
  width: "device-width",
  initialScale: 1,
};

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
      <body className={`page-bg`}>
        <div className="flex min-h-dvh flex-col">
          <Navbar />
          {children}
        </div>
      </body>
    </html>
  );
}
