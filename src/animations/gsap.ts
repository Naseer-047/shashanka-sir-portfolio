import gsap from 'gsap'

/**
 * Core GSAP export for Phase 1 Hero animations.
 * ScrollTrigger and Flip are registered dynamically when multi-section
 * scroll choreography (Phase 2+) is activated so they stay out of the
 * initial Hero bundle.
 */
export async function loadScrollPlugins() {
  const [{ ScrollTrigger }, { Flip }] = await Promise.all([
    import('gsap/ScrollTrigger'),
    import('gsap/Flip'),
  ])
  gsap.registerPlugin(ScrollTrigger, Flip)
  return { ScrollTrigger, Flip }
}

export { gsap }
