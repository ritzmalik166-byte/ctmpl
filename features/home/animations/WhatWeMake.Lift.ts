"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

type LiftCallbacks = {
  /** Doors are shut: swap the scene inside the car to this floor. */
  onSceneChange: (floor: number) => void;
  /** The lift has arrived at this floor (doors about to open). */
  onArrive: (floor: number) => void;
  /** The doors start to open on this floor. */
  onDoorsOpen?: (floor: number) => void;
};

/** Seconds of travel per floor, and the limits for a whole ride. */
const PER_FLOOR = 0.45;
const MIN_TRAVEL = 0.9;
const MAX_TRAVEL = 2.8;

/**
 * Drives the lift: when `target` changes it closes the doors, travels (the
 * indicator counts through each floor it passes and lights its up or down
 * arrow), swaps the scene, "dings" and opens the doors.
 * A new floor picked mid-ride is taken straight after, without reopening; one
 * picked while the doors are opening is taken as soon as they have opened.
 *
 * Markup contract inside the returned ref:
 *  [data-lift="door-left|door-right|label"] (and optional [data-lift-dot="n"]).
 * While it travels the root carries data-dir="up" or "down".
 */
/**
 * Fired on the car's scene ([data-lift="scene"]) as the doors start to open.
 * While a ride is on, the lift root carries data-doors="closed"; otherwise "open".
 */
export const LIFT_DOORS_OPEN = "lift:doors-open";

export function useLiftRide(target: number, initialFloor: number, { onSceneChange, onArrive, onDoorsOpen }: LiftCallbacks) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useRef({ floor: initialFloor, busy: false, pending: null as number | null, doorsOpen: true });
  const callbacks = useRef({ onSceneChange, onArrive, onDoorsOpen });
  const ridesRef = useRef<gsap.core.Timeline | null>(null);
  useEffect(() => {
    callbacks.current = { onSceneChange, onArrive, onDoorsOpen };
  });

  // Doors start open (slid into the walls); stop any ride if the section unmounts.
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.set(root.querySelector('[data-lift="door-left"]'), { x: 0, xPercent: -100 });
    gsap.set(root.querySelector('[data-lift="door-right"]'), { x: 0, xPercent: 100 });
    root.dataset.doors = "open";
    const s = state.current;
    return () => {
      ridesRef.current?.kill();
      ridesRef.current = null;
      // the killed ride can't finish: free the lift, or it would stay busy if the effects run again
      s.busy = false;
      s.pending = null;
      s.doorsOpen = true;
      delete root.dataset.dir;
    };
  }, []);

  useEffect(() => {
    const root = ref.current;
    const s = state.current;
    if (!root) return;
    // busy first: s.floor is still the floor it left, which can be picked again mid-ride
    if (s.busy) {
      s.pending = target; // take it after the current ride
      return;
    }
    if (target === s.floor) return;

    const el = (name: string) => root.querySelector<HTMLElement>(`[data-lift="${name}"]`)!;
    const [doorL, doorR, label] = ["door-left", "door-right", "label"].map(el);
    const dot = (n: number) => root.querySelector<HTMLElement>(`[data-lift-dot="${n}"]`);
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const showFloor = (n: number) => {
      label.textContent = String(n);
      root.querySelectorAll("[data-lift-dot]").forEach((d) => d.toggleAttribute("data-current", Number((d as HTMLElement).dataset.liftDot) === n));
    };

    const ride = (from: number, to: number) => {
      s.busy = true;
      if (instant) {
        showFloor(to);
        callbacks.current.onSceneChange(to);
        callbacks.current.onArrive(to);
        s.floor = to;
        s.busy = false;
        callbacks.current.onDoorsOpen?.(to);
        return;
      }

      const travel = gsap.utils.clamp(MIN_TRAVEL, MAX_TRAVEL, Math.abs(to - from) * PER_FLOOR);
      const car = { floor: from };
      const tl = gsap.timeline();
      ridesRef.current = tl;

      /** Another floor was picked meanwhile: drop what's left of this ride and go there. */
      const rideOn = () => {
        const next = s.pending;
        s.pending = null;
        if (next === null || next === to) return false;
        tl.pause().kill();
        ride(to, next);
        return true;
      };

      // 1. doors slide shut
      if (s.doorsOpen) {
        tl.to(doorL, { xPercent: 0, duration: 0.7, ease: "power2.inOut" }, 0)
          .to(doorR, { xPercent: 0, duration: 0.7, ease: "power2.inOut" }, 0)
          .add(() => {
            s.doorsOpen = false;
            root.dataset.doors = "closed";
          });
      }
      // 2. ride: new scene behind the doors, the indicator counts floor by floor (its arrow lit)
      tl.add(() => callbacks.current.onSceneChange(to))
        .add(() => void (root.dataset.dir = to > from ? "up" : "down"))
        .addLabel("travel", "+=0.12")
        .to(car, {
          floor: to,
          duration: travel,
          ease: "power1.inOut",
          onUpdate: () => {
            const passing = Math.round(car.floor);
            if (label.textContent !== String(passing)) showFloor(passing);
          },
        }, "travel")
        // 3. ding: the floor's light glows
        .add(() => {
          s.floor = to;
          showFloor(to);
          delete root.dataset.dir;
          callbacks.current.onArrive(to);
          const d = dot(to);
          if (d) gsap.fromTo(d, { scale: 1.9 }, { scale: 1, duration: 0.6, ease: "power2.out" });
        })
        // another floor was picked during the ride: go there before opening
        .add(() => {
          if (rideOn()) return;
          // hold at the floor until its studio artwork has loaded (max 2.5 s)
          const pending = [...root.querySelectorAll<HTMLImageElement>('[data-lift="scene"] img')].filter((img) => !img.complete);
          if (pending.length) {
            tl.pause();
            const loaded = Promise.all(pending.map((img) => img.decode().catch(() => undefined)));
            Promise.race([loaded, new Promise((r) => setTimeout(r, 2500))]).then(() => {
              if (ridesRef.current === tl) tl.resume();
            });
          }
        }, "+=0.2")
        // 4. doors open on the new floor (the scene hears it, e.g. to start a confetti shower)
        .add(() => {
          if (rideOn()) return; // picked while the artwork was loading
          root.dataset.doors = "open";
          root.querySelector('[data-lift="scene"]')?.dispatchEvent(new Event(LIFT_DOORS_OPEN));
          callbacks.current.onDoorsOpen?.(to);
        }, "+=0.1")
        .to(doorL, { xPercent: -100, duration: 0.8, ease: "power2.inOut" }, "<")
        .to(doorR, { xPercent: 100, duration: 0.8, ease: "power2.inOut" }, "<")
        .add(() => {
          s.doorsOpen = true;
          s.busy = false;
          rideOn(); // picked while the doors were opening
        });
    };

    ride(s.floor, target);
  }, [target]);

  return ref;
}
