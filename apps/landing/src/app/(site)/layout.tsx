import { SmoothScroll } from "@/components/smooth-scroll";
import { Nav } from "@/components/nav";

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
