import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vista previa | Tap 2 Invite",
  robots: { index: false, follow: false },
};

export default function PreviewFrameLayout({ children }: { children: React.ReactNode }) {
  return children;
}
