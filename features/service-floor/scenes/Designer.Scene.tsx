"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterIntro } from "@/lib/helpers/afterIntro";
import { APPS, BUBBLES, EYE, IMG, NECK, SCREEN, STAGE, TIPS, WRIST, quadMatrix, type Box, type BubbleKey } from "./designer/designer.constants";
import Screen from "./designer/Screen";
import { Bubble, Thought } from "./designer/Overlays";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function Img({ box, ...rest }: { box: Box; [k: `data-${string}`]: string | number | undefined }) {
  return <image {...rest} href={box.src} x={box.x} y={box.y} width={box.w} height={box.h} />;
}

/**
 * Floor 07 · the design studio, live.
 *
 * The designer builds a coffee brand, "Bloom & Bean", across real tools: he
 * thinks up logo ideas (a thought cloud of pencil sketches, one circled, the
 * bulb lights), draws the mark with Illustrator's pen tool, fills it from the
 * brand swatches and types the wordmark; grades and letters the campaign key
 * visual in Photoshop and exports it; places the photo and writes the brochure
 * copy in InDesign until preflight turns green; then draws the packaging frame
 * in Figma, where the client's cursor drops in and approves it. His mouse hand
 * follows the pointer and clicks, his fingertips tap while he types, he blinks
 * on his own clock, and when thinking he tilts his head back, raises the brow
 * and looks up. Reduced motion: the finished logo on the artboard.
 */
function DesignerScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${uid}-${name}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const one = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
      const all = <T extends Element = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
      const set = (sel: string, text: string) => void (one(sel).textContent = text);

      const screen = one("[data-screen]");
      const views = all("[data-app]");
      const docks = all("[data-dock]");
      const cursor = one<SVGSVGElement>("[data-cursor]");
      const bubble = (k: BubbleKey) => one(`[data-bubble="${k}"]`);
      const show = (i: number) => {
        views.forEach((v, j) => gsap.set(v, { autoAlpha: i === j ? 1 : 0 }));
        docks.forEach((d, j) => d.classList.toggle("on", i === j));
        set("[data-appname]", APPS[i].name);
      };
      const typeText = (el: HTMLElement, n: number) => void (el.textContent = (el.dataset.text ?? "").slice(0, Math.floor(n)));
      const tool = (name: string) => all("[data-tool]").forEach((t) => t.classList.toggle("on", t.dataset.tool === name));

      /* ---------------- every app's resting state ---------------- */
      const reset = () => {
        // Illustrator
        gsap.set(all("[data-ai-stroke], [data-ai-crease]"), { strokeDashoffset: 1, opacity: 1 });
        gsap.set(all("[data-ai-fill], [data-ai-anchor], [data-ai-tag], [data-ai-guides], [data-ai-layer], [data-ai-lockup]"), { opacity: 0 });
        gsap.set(all("[data-ai-lockup]"), { y: 8 });
        typeText(one("[data-ai-word]"), 0);
        one("[data-ai-fillchip]").style.background = "#fff";
        // Photoshop
        typeText(one("[data-ps-head]"), 0);
        gsap.set(all("[data-ps-sub], [data-ps-cta], [data-ps-ants], [data-ps-toast]"), { opacity: 0 });
        gsap.set(one("[data-ps-knob]"), { left: "50%" });
        gsap.set(one("[data-ps-bg]"), { filter: "hue-rotate(0deg) saturate(1)" });
        set("[data-ps-hue]", "0");
        all("[data-ps-layer]").forEach((l) => l.classList.remove("on"));
        // InDesign
        typeText(one("[data-id-head]"), 0);
        typeText(one("[data-id-body]"), 0);
        gsap.set(all("[data-id-photo], [data-id-quote], [data-id-textframe]"), { opacity: 0 });
        gsap.set(one("[data-id-photo]"), { scale: 1.15 });
        one("[data-id-dot]").style.background = "#e5484d";
        set("[data-id-pre]", "1 error · overset text");
        set("[data-id-words]", "0");
        all("[data-id-style]").forEach((l) => l.classList.remove("on"));
        // Figma
        gsap.set(all("[data-fg-frame]"), { opacity: 1, scale: 1 });
        gsap.set(one('[data-fg-frame="2"]'), { opacity: 0, scaleX: 0.02, scaleY: 0.02 });
        gsap.set(all("[data-fg-bag], [data-fg-comment], [data-fg-client], [data-fg-toast], [data-fg-sel]"), { opacity: 0 });
        gsap.set(one('[data-fg-layer="2"]'), { opacity: 0 });
        gsap.set(one('[data-fg-avatar="0"]'), { opacity: 0 });
        set("[data-fg-w]", "0");
        set("[data-fg-h]", "0");
        tool("");
      };

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        reset();
        show(0);
        gsap.set(all("[data-ai-stroke], [data-ai-anchor]"), { opacity: 0 });
        gsap.set(all("[data-ai-fill], [data-ai-tag], [data-ai-layer], [data-ai-lockup]"), { opacity: 1, y: 0 });
        gsap.set(one("[data-ai-crease]"), { strokeDashoffset: 0 });
        typeText(one("[data-ai-word]"), 99);
        gsap.set(cursor, { autoAlpha: 0 });
        gsap.set([bubble("logo"), bubble("identity")], { autoAlpha: 1 });
        return;
      }

      /* ---------------- face ---------------- */
      const head = one<SVGGElement>("[data-head]");
      const nod = one<SVGGElement>("[data-nod]");
      const lid = one<SVGGElement>("[data-lid]");
      const brow = one<SVGImageElement>("[data-brow]");
      const iris = one<SVGImageElement>("[data-iris]");
      const blink = (slow = 1) =>
        gsap
          .timeline()
          .to(lid, { y: EYE.lift, duration: 0.07 * slow, ease: "power2.in" })
          .to(lid, { y: 0, duration: 0.13 * slow, ease: "power2.out" }, `+=${0.05 * slow}`);
      /** A win: the brow lifts, a quick happy blink. */
      const delight = () =>
        gsap
          .timeline()
          .to(brow, { y: -3.5, rotation: -3, transformOrigin: "60% 100%", duration: 0.25, ease: "back.out(2.4)" })
          .add(blink(1.3), 0.15)
          .to(brow, { y: 0, rotation: 0, duration: 0.5, ease: "power2.inOut" }, 1.1);

      /* ---------------- hands ---------------- */
      const hand = one<SVGGElement>("[data-hand]");
      const tips = all<SVGImageElement>("[data-tip]");
      const clickTip = one<SVGImageElement>("[data-click]");
      let running = false;
      let typing = false;
      let lastTip = -1;
      const tap = contextSafe(() => {
        if (running && typing) {
          let i = Math.floor(Math.random() * tips.length);
          if (i === lastTip && Math.random() < 0.6) i = (i + 1) % tips.length;
          lastTip = i;
          const depth = 2 + Math.random() * 1.4;
          gsap
            .timeline()
            .to(tips[i], { x: TIPS[i].dx * depth, y: TIPS[i].dy * depth, duration: 0.05, ease: "power2.in", overwrite: true })
            .to(tips[i], { x: 0, y: 0, duration: 0.12, ease: "power2.out" });
        }
        gsap.delayedCall(0.08 + Math.random() * 0.1 + (Math.random() < 0.12 ? 0.2 : 0), tap);
      });
      const blinkLoop = contextSafe(() => {
        if (running) {
          blink();
          if (Math.random() < 0.2) gsap.delayedCall(0.3, () => void blink());
        }
        gsap.delayedCall(2.4 + Math.random() * 2.8, blinkLoop);
      });
      /** The mouse hand follows the pointer: it slides and turns a little on the wrist. */
      const W = SCREEN.w - SCREEN.inset * 2;
      const H = SCREEN.h - SCREEN.inset * 2;
      const follow = () => {
        if (!running) return;
        const u = (gsap.getProperty(cursor, "x") as number) / W - 0.5;
        const v = (gsap.getProperty(cursor, "y") as number) / H - 0.5;
        gsap.set(hand, { x: u * 7, y: v * 4, rotation: u * 2.2 - v * 1.2, svgOrigin: WRIST });
      };
      gsap.ticker.add(follow);

      /* ---------------- the pointer ---------------- */
      const at = (el: HTMLElement) => {
        let x = el.offsetWidth / 2;
        let y = el.offsetHeight / 2;
        for (let n: HTMLElement | null = el; n && n !== screen; n = n.offsetParent as HTMLElement | null) {
          x += n.offsetLeft;
          y += n.offsetTop;
        }
        return { x: x - 1, y: y - 1 };
      };
      gsap.set(cursor, { x: 300, y: 200 });
      const moveTo = (el: () => HTMLElement, dur = 0.55) =>
        gsap.timeline().add(() => void (typing = false)).to(cursor, { x: () => at(el()).x, y: () => at(el()).y, duration: dur, ease: "power2.inOut" });
      const click = () =>
        gsap
          .timeline()
          .to(cursor, { scale: 0.82, duration: 0.07, transformOrigin: "0 0" })
          .to(clickTip, { y: 2.4, x: 0.6, duration: 0.06, ease: "power2.in" }, "<")
          .to(cursor, { scale: 1, duration: 0.1 })
          .to(clickTip, { y: 0, x: 0, duration: 0.12, ease: "power2.out" }, "<");
      const clickOn = (el: () => HTMLElement, dur = 0.55) => moveTo(el, dur).add(click());
      const press = (el: HTMLElement) => gsap.timeline().to(el, { scale: 0.9, duration: 0.07 }).to(el, { scale: 1, duration: 0.18, ease: "back.out(3)" });
      const openApp = (i: number) => clickOn(() => docks[i], 0.6).add(press(docks[i]), "-=0.1").add(() => show(i));
      /** Types an element's `data-text` into it with a caret, his fingers going. */
      const typeInto = (el: HTMLElement, cps: number, onChar?: (n: number) => void) => {
        const s = { n: 0 };
        const len = (el.dataset.text ?? "").length;
        return gsap
          .timeline()
          .add(() => void ((typing = true), (s.n = 0), el.classList.add("cs-caret")))
          .to(s, { n: len, duration: len / cps, ease: "none", onUpdate: () => (typeText(el, s.n), onChar?.(s.n)) })
          .add(() => void ((typing = false), el.classList.remove("cs-caret")));
      };

      /* ---------------- thinking ---------------- */
      const cloud = one("[data-cloud]");
      const thinks = all<SVGGElement>("[data-think]");
      const bulb = one("[data-bulb]");
      /** He leans back and looks up; the idea is sketched in the cloud; the bulb lights; back to work. */
      const think = (i: number, hold: number) => {
        const g = thinks[i];
        const tl = gsap.timeline();
        tl.add(() => {
          typing = false;
          thinks.forEach((t, j) => gsap.set(t, { visibility: i === j ? "visible" : "hidden" }));
          gsap.set(Array.from(g.querySelectorAll("[data-sketch], [data-circle]")), { strokeDashoffset: 1 });
          gsap.set(bulb, { opacity: 0, scale: 0.3 });
        })
          .to(head, { rotation: -1.6, svgOrigin: NECK, duration: 0.8, ease: "sine.inOut" })
          .to(iris, { x: -1.2, y: -2.8, duration: 0.45, ease: "power2.out" }, "<0.1")
          .to(brow, { y: -3, rotation: -3, transformOrigin: "60% 100%", duration: 0.45, ease: "power2.out" }, "<")
          .add(blink(1.6), "<0.2")
          .fromTo(cloud, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.55, ease: "back.out(1.8)" }, "<0.15")
          .to(g.querySelectorAll("[data-sketch]"), { strokeDashoffset: 0, duration: 0.55, stagger: 0.35, ease: "power1.inOut" }, ">-0.1");
        const circle = g.querySelector("[data-circle]");
        if (circle) tl.to(circle, { strokeDashoffset: 0, duration: 0.5, ease: "power1.inOut" }, ">+=0.2");
        tl
          .to({}, { duration: hold })
          .to(bulb, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(3)" })
          .add(delight(), "<")
          .to(iris, { x: 0, y: 0, duration: 0.35, ease: "power2.inOut" }, "<0.3")
          .to(cloud, { autoAlpha: 0, scale: 0.85, duration: 0.4, ease: "power2.in" }, ">+=0.5")
          .to(head, { rotation: 0, svgOrigin: NECK, duration: 0.7, ease: "sine.inOut" }, "<");
        return tl;
      };

      /* ---------------- bubbles ---------------- */
      const pop = (key: BubbleKey, hold: number) =>
        gsap
          .timeline()
          .fromTo(bubble(key), { autoAlpha: 0, scale: 0.4, y: 30 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: "back.out(2)", immediateRender: false })
          .to(bubble(key), { autoAlpha: 0, scale: 0.85, y: -20, duration: 0.45, ease: "power2.in" }, `+=${hold}`);
      const bobs = all("[data-bob]").map((b, i) =>
        gsap.to(b, { y: -6, rotation: i % 2 ? 1.2 : -1.2, duration: 1.8 + i * 0.17, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
      );
      const sway = gsap.to(nod, { rotation: 0.45, svgOrigin: NECK, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });

      /* ---------------- the story ---------------- */
      const story = gsap.timeline({ repeat: -1, paused: true });
      story.add(() => void (reset(), show(0)), 0);

      // 0 · think up the logo, then Illustrator
      const pts = all("[data-ai-pt]");
      const anchors = all("[data-ai-anchor]");
      const strokes = all("[data-ai-stroke]");
      story.add(think(0, 0.5), 0.2).addLabel("ai", ">");
      story.add(clickOn(() => one('[data-tool="ai-pen"]'), 0.5), "ai").add(() => tool("ai-pen"), ">");
      pts.forEach((p, i) => {
        story.add(clickOn(() => p, 0.38), ">+=0.05").to(anchors[i], { opacity: 1, duration: 0.1 }, ">-0.1");
        if (i === 3) story.to(strokes[0], { strokeDashoffset: 0, duration: 0.5, ease: "none" }, ">-0.15");
      });
      story
        .to(strokes[1], { strokeDashoffset: 0, duration: 0.35, ease: "none" }, ">")
        .to(one('[data-ai-layer="0"]'), { opacity: 1, duration: 0.2 }, "<")
        .to(one('[data-ai-layer="1"]'), { opacity: 1, duration: 0.2 }, ">")
        .add(clickOn(() => one('[data-ai-swatch="0"]'), 0.6), ">+=0.15")
        .add(() => void (one("[data-ai-fillchip]").style.background = "#2f5d50"), ">")
        .to(one('[data-ai-fill="bean"]'), { opacity: 1, duration: 0.35 }, ">")
        .add(clickOn(() => one('[data-ai-swatch="1"]'), 0.4), ">+=0.1")
        .add(() => void (one("[data-ai-fillchip]").style.background = "#e08a3c"), ">")
        .to(one('[data-ai-fill="leaf"]'), { opacity: 1, duration: 0.35 }, ">")
        .to(anchors, { opacity: 0, duration: 0.25 }, ">")
        .to(strokes, { opacity: 0, duration: 0.25 }, "<")
        .to(one("[data-ai-crease]"), { strokeDashoffset: 0, duration: 0.5, ease: "power1.inOut" }, ">")
        .add(clickOn(() => one('[data-tool="ai-type"]'), 0.5), ">+=0.1")
        .add(() => tool("ai-type"), ">")
        .add(clickOn(() => one("[data-ai-word]").parentElement!, 0.45), ">")
        .to(one("[data-ai-guides]"), { opacity: 1, duration: 0.15 }, ">")
        .add(typeInto(one("[data-ai-word]"), 9), ">+=0.1")
        .to(one('[data-ai-layer="2"]'), { opacity: 1, duration: 0.2 }, "<")
        .to(one("[data-ai-tag]"), { opacity: 1, duration: 0.4 }, ">")
        .to(one('[data-ai-layer="3"]'), { opacity: 1, duration: 0.2 }, "<")
        .to(one("[data-ai-guides]"), { opacity: 0, duration: 0.2 }, ">")
        .addLabel("aiDone", ">")
        .to(all("[data-ai-lockup]"), { opacity: 1, y: 0, duration: 0.4, stagger: 0.18, ease: "back.out(2)" }, "aiDone")
        .add(pop("logo", 2.4), "aiDone")
        .add(delight(), "aiDone+=0.1")
        .add(pop("identity", 2.4), "aiDone+=1.2");

      // 1 · think up the line, then Photoshop
      story.add(think(1, 0.6), "aiDone+=2.2").addLabel("ps", ">");
      story
        .add(openApp(1), "ps")
        .add(clickOn(() => one('[data-tool="ps-quick"]'), 0.45), ">+=0.15")
        .add(() => tool("ps-quick"), ">")
        .add(moveTo(() => one("[data-ps-cup]"), 0.5), ">")
        .to(one("[data-ps-ants]"), { opacity: 1, duration: 0.2 }, ">")
        .add(() => one('[data-ps-layer="2"]').classList.add("on"), "<")
        .add(clickOn(() => one("[data-ps-knob]"), 0.55), ">+=0.2")
        .add(() => (all("[data-ps-layer]").forEach((l) => l.classList.remove("on")), one('[data-ps-layer="3"]').classList.add("on")), ">");
      const hue = { v: 0 };
      story
        .to(hue, {
          v: -22,
          duration: 1.1,
          ease: "sine.inOut",
          onUpdate: () => {
            const k = one("[data-ps-knob]");
            k.style.left = `${50 + hue.v * 1.2}%`;
            gsap.set(one("[data-ps-bg]"), { filter: `hue-rotate(${hue.v}deg) saturate(${1 - hue.v / 90})` });
            set("[data-ps-hue]", String(Math.round(hue.v)));
            const r = at(k);
            gsap.set(cursor, { x: r.x, y: r.y });
          },
        }, ">")
        .to(one("[data-ps-ants]"), { opacity: 0, duration: 0.2 }, ">")
        .add(clickOn(() => one('[data-tool="ps-type"]'), 0.5), ">+=0.1")
        .add(() => (tool("ps-type"), all("[data-ps-layer]").forEach((l) => l.classList.remove("on")), one('[data-ps-layer="0"]').classList.add("on")), ">")
        .add(clickOn(() => one("[data-ps-headpt]"), 0.45), ">")
        .add(typeInto(one("[data-ps-head]"), 11), ">+=0.1")
        .to(one("[data-ps-sub]"), { opacity: 1, duration: 0.35 }, ">")
        .fromTo(one("[data-ps-cta]"), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.4)" }, ">+=0.1")
        .add(clickOn(() => one("[data-ps-export]"), 0.6), ">+=0.2")
        .add(press(one("[data-ps-export]")), ">")
        .to(one("[data-ps-toast]"), { opacity: 1, duration: 0.25 }, "<")
        .addLabel("psDone", "<")
        .add(pop("campaign", 2.6), "psDone")
        .add(delight(), "psDone+=0.1")
        .to(one("[data-ps-toast]"), { opacity: 0, duration: 0.3 }, "psDone+=1.8");

      // 2 · InDesign: place the photo, write the copy
      const words = (n: number) => set("[data-id-words]", String((one("[data-id-head]").textContent + " " + (one("[data-id-body]").dataset.text ?? "").slice(0, n)).trim().split(/\s+/).filter(Boolean).length));
      story
        .add(openApp(2), "psDone+=2.4")
        .add(clickOn(() => one("[data-id-frame]"), 0.5), ">+=0.15")
        .to(one("[data-id-photo]"), { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" }, ">")
        .add(clickOn(() => one('[data-tool="id-type"]'), 0.5), ">+=0.1")
        .add(() => tool("id-type"), ">")
        .add(clickOn(() => one("[data-id-headpt]"), 0.45), ">")
        .to(one("[data-id-textframe]"), { opacity: 1, duration: 0.15 }, ">")
        .add(() => one('[data-id-style="0"]').classList.add("on"), "<")
        .add(typeInto(one("[data-id-head]"), 12), ">+=0.1")
        .add(() => (one('[data-id-style="0"]').classList.remove("on"), one('[data-id-style="1"]').classList.add("on")), ">")
        .add(typeInto(one("[data-id-body]"), 42, words), ">+=0.15")
        .add(() => (one('[data-id-style="1"]').classList.remove("on"), one('[data-id-style="2"]').classList.add("on")), ">")
        .to(one("[data-id-quote]"), { opacity: 1, duration: 0.4 }, ">+=0.1")
        .to(one("[data-id-textframe]"), { opacity: 0, duration: 0.2 }, ">")
        .add(() => ((one("[data-id-dot]").style.background = "#30a46c"), set("[data-id-pre]", "No errors · ready for print")), ">+=0.2")
        .addLabel("idDone", ">")
        .add(pop("print", 2.4), "idDone")
        .add(delight(), "idDone+=0.1")
        .add(pop("copy", 2.4), "idDone+=1.2");

      // 3 · think up the bag, then Figma
      story.add(think(2, 0.4), "idDone+=2.2").addLabel("fg", ">");
      const frame = one('[data-fg-frame="2"]');
      const fsize = { w: 0.02 };
      story
        .add(openApp(3), "fg")
        .add(clickOn(() => one("[data-fg-start]"), 0.55), ">+=0.15")
        .set(frame, { opacity: 1 }, ">")
        .set(one("[data-fg-sel]"), { opacity: 1 }, "<")
        .to(fsize, {
          w: 1,
          duration: 0.8,
          ease: "power2.inOut",
          onUpdate: () => {
            gsap.set(frame, { scaleX: fsize.w, scaleY: fsize.w });
            set("[data-fg-w]", String(Math.round(1080 * fsize.w)));
            set("[data-fg-h]", String(Math.round(1512 * fsize.w)));
          },
        }, ">")
        .to(cursor, { x: () => at(one("[data-fg-end]")).x, y: () => at(one("[data-fg-end]")).y, duration: 0.8, ease: "power2.inOut" }, "<")
        .to(one('[data-fg-layer="2"]'), { opacity: 1, duration: 0.2 }, ">")
        .to(one("[data-fg-bag]"), { opacity: 1, duration: 0.5 }, ">+=0.1")
        .to(one("[data-fg-sel]"), { opacity: 0, duration: 0.2 }, ">+=0.3")
        .to(one('[data-fg-avatar="0"]'), { opacity: 1, duration: 0.3 }, ">")
        .fromTo(one("[data-fg-client]"), { opacity: 0, x: 300, y: 180 }, { opacity: 1, x: 230, y: 90, duration: 0.9, ease: "power2.out" }, ">")
        .fromTo(one("[data-fg-comment]"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(2)" }, ">+=0.2")
        .addLabel("fgOk", ">")
        .add(delight(), "fgOk")
        .add(pop("packaging", 2.6), "fgOk")
        .add(clickOn(() => one("[data-fg-share]"), 0.6), "fgOk+=0.8")
        .add(press(one("[data-fg-share]")), ">")
        .to(one("[data-fg-toast]"), { opacity: 1, duration: 0.25 }, "<")
        .to(one("[data-fg-toast]"), { opacity: 0, duration: 0.3 }, ">+=1.6")
        .add(clickOn(() => docks[0], 0.7), ">+=0.3")
        .to({}, { duration: 0.4 }, ">");

      /* ---------------- run only on screen, after the page intro ---------------- */
      let entered = false;
      let onScreen = true;
      const loops = [...bobs, sway];
      const sync = () => {
        running = entered && onScreen && !document.hidden;
        if (running) story.play();
        else story.pause();
        loops.forEach((tl) => (running ? tl.play() : tl.pause()));
      };
      const st = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: (self) => ((onScreen = self.isActive), sync()) });
      document.addEventListener("visibilitychange", sync);
      reset();
      show(0);
      tap();
      blinkLoop();
      const stopWaiting = afterIntro(contextSafe(() => void ((entered = true), sync())));
      return () => {
        stopWaiting();
        st.kill();
        gsap.ticker.remove(follow);
        document.removeEventListener("visibilitychange", sync);
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} role="img" aria-label={alt} title={alt} className="relative w-full @container" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
      <div aria-hidden="true" className="absolute top-0 left-0 origin-top-left" style={{ width: STAGE.w, height: STAGE.h, transform: `scale(tan(atan2(100cqw, ${STAGE.w}px)))` }}>
        <svg width={STAGE.w} height={STAGE.h} viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} overflow="visible" className="absolute inset-0 overflow-visible">
          <defs>
            <clipPath id={id("eye")}>
              <polygon points={EYE.open} />
            </clipPath>
            <linearGradient id={id("lid")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.45" stopColor="#eca56f" />
              <stop offset="0.92" stopColor="#df9864" />
            </linearGradient>
          </defs>
          <Img box={IMG.base} />
          {/* the head: tilts back to think (outer), sways a touch while he works (inner) */}
          <g data-head>
            <g data-nod>
              <Img box={IMG.head} />
              <g clipPath={`url(#${id("eye")})`}>
                <Img box={IMG.iris} data-iris />
                <g data-lid>
                  <g transform={`translate(0 ${-EYE.lift})`}>
                    <path d={EYE.lid} fill={`url(#${id("lid")})`} />
                    <path d={EYE.lash} fill="none" stroke="#1b0904" strokeWidth={2.6} strokeLinecap="round" />
                  </g>
                </g>
              </g>
              <Img box={IMG.brow} data-brow />
            </g>
          </g>
          {/* fingertips on the keys */}
          {TIPS.map((t, i) => (
            <image key={i} data-tip={i} href={t.src} x={t.x} y={t.y} width={t.w} height={t.h} />
          ))}
          {/* the mouse hand, with the clicking finger */}
          <g data-hand>
            <Img box={IMG.hand} />
            <Img box={IMG.click} data-click />
          </g>
        </svg>
        {/* the monitor */}
        <div style={{ position: "absolute", left: 0, top: 0, width: SCREEN.w, height: SCREEN.h, transformOrigin: "0 0", transform: quadMatrix(SCREEN.w, SCREEN.h, SCREEN.quad) }}>
          <Screen />
        </div>
        {/* the plant leaf that crosses the bezel stays in front of the screen */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IMG.leaf.src} alt="Plant leaf on the designer's desk" title="Plant leaf on the designer's desk" style={{ position: "absolute", left: IMG.leaf.x, top: IMG.leaf.y, width: IMG.leaf.w, height: IMG.leaf.h }} />
        <Thought />
        {BUBBLES.map((b) => (
          <Bubble key={b.key} b={b} />
        ))}
      </div>
    </div>
  );
}

export default DesignerScene;
