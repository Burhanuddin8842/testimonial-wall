import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Leave a review",
};

export default function LeaveAReviewLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
