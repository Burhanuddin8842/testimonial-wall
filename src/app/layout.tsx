import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/home/Navbar";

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
  themeColor: "#ffffff", // change: color of the browser bar on phones
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`page-bg`}>
        <>
          <div className={`min-h-dvh flex flex-col transition-all ease-out`}>
            <Navbar />
            {children}
          </div>
        </>
      </body>
    </html>
  );
}
