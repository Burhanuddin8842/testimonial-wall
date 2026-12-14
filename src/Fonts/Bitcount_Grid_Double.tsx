import { Bitcount_Grid_Double } from "next/font/google";

export const BitcountGridDouble = Bitcount_Grid_Double({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bitcount",
  adjustFontFallback: false, // Next has no metrics for this face; the Arimo fallback in globals.css covers it
});
