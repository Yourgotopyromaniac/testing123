import type { Metadata } from "next";

/**
 * The preview page itself is a client component and cannot export metadata, so
 * it lives here.
 *
 * `noindex` is deliberate. This is a real page worth sharing with anyone
 * reviewing the interface, but it is a reference for the parts rather than the
 * product — having it surface in search under the product's own name would put
 * a component gallery in front of people looking for the tool.
 */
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
