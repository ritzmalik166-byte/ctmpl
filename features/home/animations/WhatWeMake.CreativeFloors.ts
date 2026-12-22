"use client";

import gsap from "gsap";
import { usePuppet, type PartQuery } from "./puppet";

/*
 * The three lift floors cut from the user's creatives (WhatWeMake.CreativeFloors.tsx).
 * Each layer fills the car, so a yPercent of 0.5 is about 6 px of the 1180 px car.
 */

/**
 * What every one of them does all the time: breathes from the feet, sways the
 * head a little (on its inner "nod" wrapper, so the "pleased" tilt adds to it), blinks (the shut lids flash on, the wait changes each time),
 * and the floating cards bob and turn gently, each at its own pace.
 */
function alive(q: PartQuery) {
  const [figure, nod, lids, props, rays] = [q("figure"), q("nod"), q("lids"), q("prop"), q("rays")];
  const breathing = gsap.to(figure, { scaleY: 1.006, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
  const sway = gsap.fromTo(nod, { rotation: -0.5 }, { rotation: 0.6, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
  const blinking = gsap
    .timeline({ repeat: -1, repeatRefresh: true, repeatDelay: 2.2, delay: gsap.utils.random(0.8, 1.8) })
    .set(lids, { opacity: 1 })
    .set(lids, { opacity: 0 }, 0.13)
    .to({}, { duration: () => gsap.utils.random(0.3, 2.4) });
  const floating = props.map((el, i) =>
    gsap.fromTo(
      el,
      { yPercent: 0.45, rotation: i % 2 ? 0.8 : -0.8 },
      { yPercent: -0.45, rotation: i % 2 ? -0.8 : 0.8, duration: 2.2 + (i % 3) * 0.45, ease: "sine.inOut", yoyo: true, repeat: -1, delay: -i * 0.7 }
    )
  );
  const twinkling = gsap.fromTo(rays, { opacity: 0.55, scale: 0.97 }, { opacity: 1, scale: 1.03, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.3 });
  return [breathing, sway, blinking, twinkling, ...floating];
}

/** The pleased look: brows go up, the head tilts and settles back (added to `tl` at `at`). */
function pleased(tl: gsap.core.Timeline, q: PartQuery, at: string, tilt: number) {
  const [head, brows] = [q("head"), q("brows")];
  tl.to(brows, { yPercent: -0.32, duration: 0.25, ease: "power2.out" }, at)
    .to(head, { rotation: tilt, duration: 0.5, ease: "back.out(2)" }, at)
    .to(brows, { yPercent: 0, duration: 0.45, ease: "power2.inOut" }, `${at}+=1.6`)
    .to(head, { rotation: 0, duration: 0.8, ease: "sine.inOut" }, `${at}+=1.5`);
}

/** A card's little pop: a quick swell and back. */
function pop(tl: gsap.core.Timeline, els: Element[], at: string, stagger = 0.14) {
  tl.to(els, { scale: 1.06, duration: 0.2, ease: "power2.out", stagger }, at).to(els, { scale: 1, duration: 0.45, ease: "back.out(2.4)", stagger }, `${at}+=0.2`);
}

/**
 * 3D rendering. Every 4.5 s a render pass sweeps down his monitor, the paper
 * cube turns a little on its orbit, the cards pop one after another, and he
 * raises his brows and tilts his head, pleased with it.
 */
export function useRenderingDesk() {
  return usePuppet((q) => {
    const [sweep, cube, props] = [q("render-sweep"), q("cube"), q("prop")];
    const show = gsap.timeline({ repeat: -1, delay: 0.8 });
    show
      .addLabel("go", 1.2)
      .fromTo(sweep, { top: "53%", opacity: 0 }, { top: "63%", opacity: 1, duration: 1.1, ease: "power1.inOut" }, "go")
      .to(sweep, { opacity: 0, duration: 0.3 }, "go+=1.0")
      .to(cube, { rotation: 10, yPercent: -0.6, duration: 0.9, ease: "power2.inOut" }, "go+=0.3")
      .to(cube, { rotation: 0, yPercent: 0, duration: 1.4, ease: "elastic.out(1, 0.5)" }, "go+=1.2");
    pop(show, props, "go+=1.0");
    pleased(show, q, "go+=1.1", -2.4);
    show.to({}, { duration: 1.2 });
    const cubeFloat = gsap.fromTo(cube, { y: 0 }, { y: -4, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
    return [show, cubeFloat, ...alive(q)];
  });
}

/**
 * Content marketing. Every 4.5 s the megaphone calls out (it kicks back, its
 * rays burst), the channels pop one by one, and she lifts her brows and tilts
 * her head with a smile.
 */
export function useContentDesk() {
  return usePuppet((q) => {
    const [megaphone, megaRays, props] = [q("megaphone"), q("megaphone-rays"), q("prop")];
    gsap.set(megaRays, { opacity: 0.6 });
    const show = gsap.timeline({ repeat: -1, delay: 0.8 });
    show
      .addLabel("go", 1.2)
      .to(megaphone, { rotation: -7, scale: 1.08, duration: 0.18, ease: "power2.out" }, "go")
      .to(megaphone, { rotation: 0, scale: 1, duration: 0.7, ease: "elastic.out(1, 0.45)" }, "go+=0.18")
      .fromTo(megaRays, { opacity: 1, scale: 0.9 }, { scale: 1.12, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 3 }, "go")
      .to(megaRays, { opacity: 0.6, duration: 0.3 }, "go+=1.0");
    pop(show, props, "go+=0.3", 0.16);
    pleased(show, q, "go+=0.4", 2);
    show.to({}, { duration: 1.2 });
    const bob = gsap.fromTo(megaphone, { yPercent: 0.4 }, { yPercent: -0.4, duration: 2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    return [show, bob, ...alive(q)];
  });
}

/**
 * Creative agency. Every 4.5 s the idea comes: the bulb lights up (a warm glow,
 * a swell, its rays burst), he raises his brows and tilts his head, taps the
 * pencil at his lips twice, and the cards pop round him.
 */
export function useCreativeIdea() {
  return usePuppet((q) => {
    const [bulb, glow, bulbRays, hand, props] = [q("bulb"), q("bulb-glow"), q("bulb-rays"), q("hand"), q("prop")];
    gsap.set(bulbRays, { opacity: 0.35 });
    const show = gsap.timeline({ repeat: -1, delay: 0.8 });
    show
      .addLabel("go", 1.2)
      // the bulb lights: glow, swell, rays
      .to(glow, { opacity: 1, duration: 0.25, ease: "power2.out" }, "go")
      .to(bulb, { scale: 1.1, duration: 0.2, ease: "power2.out" }, "go")
      .to(bulb, { scale: 1, duration: 0.6, ease: "back.out(3)" }, "go+=0.2")
      .fromTo(bulbRays, { opacity: 1, scale: 0.85 }, { scale: 1.15, duration: 0.3, ease: "power2.out", yoyo: true, repeat: 3 }, "go")
      .to(glow, { opacity: 0, duration: 1, ease: "power1.inOut" }, "go+=1.8")
      .to(bulbRays, { opacity: 0.35, duration: 0.5 }, "go+=1.8")
      // he taps the pencil at his lips, twice
      .to(hand, { rotation: -2, duration: 0.14, ease: "sine.inOut", yoyo: true, repeat: 3 }, "go+=0.3");
    pleased(show, q, "go+=0.15", -2.4);
    show.to(hand, { rotation: -1.2, duration: 0.5, ease: "back.out(2)" }, "go+=0.9").to(hand, { rotation: 0, duration: 0.8, ease: "sine.inOut" }, "go+=2.1");
    pop(show, props, "go+=0.5", 0.12);
    show.to({}, { duration: 1.2 });
    return [show, ...alive(q)];
  });
}
