import { SmoothScroll } from "@/components/smooth-scroll";
import { Nav } from "@/components/nav";

/**
 * Chrome for the marketing site only. Lenis and the scroll-reactive nav belong
 * here rather than in the root layout — the app route wants neither, and
 * smooth-scroll in particular fights with scrollable panes in a form.
 */
export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <SmoothScroll>
      <Nav />
      {children}
    </SmoothScroll>
  );
}
