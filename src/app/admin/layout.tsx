import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Studio",
  description: "Protected portfolio content manager.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
