/**
 * Where the site's contact links point.
 *
 * Named in the footer and on every team card, so they live here rather than
 * being typed out four times and drifting apart the first time one changes.
 */
export const CONTACT = {
  linkedin: "https://www.linkedin.com/in/abiola-awoyemi-a908b51aa/",
  email: "awoyemiabiola41@gmail.com",
} as const;

/** Spread onto any anchor leaving the site. */
export const EXTERNAL = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;
