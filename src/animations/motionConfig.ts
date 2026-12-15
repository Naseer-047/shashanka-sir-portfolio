export const HERO_MOTION = {
  entrance: {
    nav: {
      at: 0.0,
      duration: 0.45,
      fromY: -10,
    },
    heading: {
      at: 0.05,
      duration: 0.95,
      fromYPercent: 105,
      charStagger: 0.025,
    },
    portrait: {
      at: 0.18,
      duration: 1.05,
      fromY: 40,
      fromScale: 1.025,
    },
    surname: {
      at: 0.55,
      duration: 0.65,
      fromY: 16,
    },
    info: {
      at: 0.65,
      duration: 0.5,
      fromY: 10,
    },
  },
  parallax: {
    heading: { x: 7, y: 4 },
    portrait: { x: -3, y: -2 },
    surname: { x: -2, y: -1 },
    moveDuration: 0.65,
    resetDuration: 0.9,
  },
} as const
