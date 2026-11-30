/**
 * Shared, non-reactive flag for the page-transition curtain. Intro
 * animations read it so they can wait for the curtain to lift.
 */
export const transitionState = {
  covered: false,
};
