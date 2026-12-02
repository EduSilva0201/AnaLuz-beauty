'use client';

import {useEffect} from 'react';

export default function StudioMotion() {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let disposed = false;
    let revert: (() => void) | undefined;

    async function sync() {
      revert?.();
      revert = undefined;
      if (!motion.matches) return;
      const [{gsap}, {ScrollTrigger}] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (disposed || !motion.matches || revert) return;
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        gsap.fromTo('.studio-home', {'--gallery-rise': '0px'}, {
          '--gallery-rise': () => Math.min(40, window.innerWidth * .04) + 'px', ease: 'none',
          scrollTrigger: {trigger: '.studio-hero', start: 'top top', end: 'bottom 45%', scrub: true, invalidateOnRefresh: true},
        });
        gsap.fromTo('.booking-section',
          {'--booking-inset': '3%', '--booking-curve': '100px'},
          {'--booking-inset': '0%', '--booking-curve': '0px', ease: 'none',
            scrollTrigger: {trigger: '.booking-section', start: 'top bottom', end: 'top 47%', scrub: true}},
        );
        const stack = document.querySelector('.work-stack');
        if (stack) {
          const prints = Array.from(stack.querySelectorAll('img'));
          const fan = gsap.timeline({
            defaults: {ease: 'none'},
            scrollTrigger: {trigger: stack, start: 'top bottom', end: 'center 38%', scrub: true},
          });
          prints.forEach((print, index) => {
            const offset = index - (prints.length - 1) / 2;
            fan.fromTo(print,
              {xPercent: 0, yPercent: 6, rotation: 0, rotationY: -18, z: -30},
              {xPercent: offset * 15, yPercent: -3, rotation: offset * 11, rotationY: offset * 9, z: (prints.length - index) * 8}, 0);
          });
        }
        gsap.utils.toArray<HTMLElement>('.halo-photo, .course-intro img').forEach(photo => {
          gsap.fromTo(photo, {clipPath: 'inset(15% 4% 8% 4%)'}, {
            clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
            scrollTrigger: {trigger: photo, start: 'top bottom', end: 'center 72%', scrub: true},
          });
        });
        gsap.utils.toArray<HTMLElement>('.catalog-heading, .info-grid address').forEach(element => {
          gsap.from(element, {
            y: 18, duration: .65, ease: 'power2.out', immediateRender: false,
            scrollTrigger: {trigger: element, start: 'top 93%', once: true},
          });
        });
      });
      revert = () => context.revert();
    }
    void sync();
    motion.addEventListener('change', sync);
    return () => {
      disposed = true;
      motion.removeEventListener('change', sync);
      revert?.();
    };
  }, []);
  return null;
}
