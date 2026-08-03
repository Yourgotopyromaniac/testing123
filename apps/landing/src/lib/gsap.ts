import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";

if (typeof window !== "undefined") {
  // MorphSVG drives the strategy glyph system (§4.4); Draggable + Inertia the
  // team strip (§4.6). All free since GSAP 3.13.
  gsap.registerPlugin(ScrollTrigger, MorphSVGPlugin, Draggable, InertiaPlugin);
}

export { gsap, ScrollTrigger, MorphSVGPlugin, Draggable, InertiaPlugin };
