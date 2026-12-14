import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wall",
};

export default function WallLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
