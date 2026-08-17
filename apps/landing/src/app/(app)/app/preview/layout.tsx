import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Design system — Testing123",
  description:
    "The components and states Testing123 is built from — loaders, skeletons, syntax colours, buttons and toasts — rendered from fixtures with no API calls.",
  robots: { index: false, follow: false },
};

export default function PreviewLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
