"use client";

import { useRef, useState } from "react";
import { floors, INITIAL_FLOOR } from "../constants/whatWeMake.constants";
import { BuildingDirectory, FloorDetails, FloorSelect } from "./WhatWeMake.Directory";
import { Lift } from "./WhatWeMake.Lift";
import { FloorArtworkPreloader } from "./WhatWeMake.Floors";
import { scrollToElement, scrollToRange } from "@/lib/scroll/smoothScroll";

/**
 * The lobby: press a floor in the directory (or "Next floor") and the lift rides to it.
 *  - requested: the floor pressed (its button pulses until the lift arrives)
 *  - scene:     the studio inside the car (swapped while the doors are shut)
 *  - current:   the floor the lift has arrived at (its row is lit, its details shown)
 *
 * Laid out in the section's panel, which on lg (below xl) is whatever height is
 * left of one screen under the heading (phones and tablets let the section grow
 * with its content, so nothing is squeezed):
 *  - xl: the Figma desktop frame, to its coordinates (1440 wide): the directory
 *    on the left, the floor's details in the middle, the lift on the right;
 *  - lg: the same three side by side, scaled to the screen's height;
 *  - lg-portrait (iPad Pro 13" upright): the directory and the lift side by side,
 *    the directory's rows stretched to the lift's height, the details under both;
 *  - md (tablets): a grid: the directory (rows of a fixed height) down the
 *    left, the lift on the right at its own shape, and the floor's details
 *    under the lift;
 *  - phones: the floors as a dropdown on top, the lift in the middle (taking the
 *    height that's left), the floor's details under it.
 * Below xl the lift fits its box (as tall as the panel allows, never wider than
 * its column). Picking a floor brings the lift into view if it isn't, so the
 * ride is never missed; as its doors open, the page glides on to that floor's
 * details if they aren't all on screen (phones and tablets: under the lift or
 * the directory).
 */
const TOP_FLOOR = Math.max(...floors.map((f) => f.number));
const BOTTOM_FLOOR = Math.min(...floors.map((f) => f.number));

export function WhatWeMakeLobby() {
  const [requested, setRequested] = useState(INITIAL_FLOOR);
  const [scene, setScene] = useState(INITIAL_FLOOR);
  const [current, setCurrent] = useState(INITIAL_FLOOR);
  const liftRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  // a ride the visitor asked for (not the first floor on load), and the pending move down to its details
  const picked = useRef(false);

  const doorsOpening = () => {
    if (!picked.current) return;
    picked.current = false;
    const card = cardRef.current;
    if (!card) return;
    const { top, bottom } = card.getBoundingClientRect();
    if (top >= 70 && bottom <= window.innerHeight) return; // all there already
    scrollToRange(top + window.scrollY, bottom + window.scrollY);
  };

  const select = (floor: number) => {
    picked.current = true;
    setRequested(floor);
    const lift = liftRef.current;
    if (!lift) return;
    const { top, bottom } = lift.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight) {
      scrollToElement(lift, { block: "center" }); // through the smooth scroller
    }
  };

  // the call buttons on the lift's wall: a floor up or down from the one last picked
  const call = (dir: "up" | "down") => {
    const floor = requested + (dir === "up" ? 1 : -1);
    if (floor < BOTTOM_FLOOR || floor > TOP_FLOOR) return;
    picked.current = true;
    setRequested(floor);
  };

  return (
    <>
      {/* phones: the floors as a dropdown, above the lift */}
      <FloorSelect requested={requested} onSelect={select} className="shrink-0 max-md:order-1 md:hidden" />
      {/* phones: the details under the lift; md: the directory down the left, the details under the lift (grid cells, see the panel); from lg each is a column of its own */}
      <div className="flex min-w-0 shrink-0 flex-col max-md:order-3 md:min-h-0 md:flex-1 md:justify-center md:gap-[clamp(1rem,3svh,2rem)] md:max-lg:contents lg:contents">
        <BuildingDirectory
          current={current}
          requested={requested}
          onSelect={select}
          className="max-md:hidden md:min-h-0 md:shrink md:max-lg:col-start-1 md:max-lg:row-span-2 md:max-lg:row-start-1 md:max-lg:self-start lg:w-[clamp(290px,36%,400px)] lg:flex-none lg:shrink-0 lg-portrait:w-full xl:absolute xl:top-[calc(402px*var(--hs))] xl:left-[calc(101px*var(--hs))] xl:w-[calc(440px*var(--hs))]"
        />
        <div ref={cardRef} data-wwm="card" className="md:max-lg:col-start-2 md:max-lg:row-start-2 md:max-lg:min-w-0 lg:min-w-0 lg:flex-1 lg:self-center lg-portrait:order-last lg-portrait:col-span-2 lg-portrait:self-start xl:absolute xl:top-[calc(472px*var(--hs))] xl:left-[calc((601px+var(--wide,0px)/2)*var(--hs))] xl:w-[calc(325px*var(--hs))]">
          <FloorDetails floor={current} onSelect={select} />
        </div>
      </div>
      <FloorArtworkPreloader />
      {/* below xl a box the lift fits in (a size container: see Lift); on phones it has its own height, so the lift shows big */}
      <div
        ref={liftRef}
        data-wwm="lift"
        className="flex w-full items-start justify-center max-md:order-2 max-md:h-[min(128vw,560px)] max-md:flex-none max-xl:[container-type:size] md:w-[45%] md:shrink-0 md:items-center md:justify-end md:max-lg:col-start-2 md:max-lg:row-start-1 md:max-lg:w-full md:max-lg:aspect-[1008/1182] md:max-lg:self-start lg:h-full lg:w-[32%] lg-portrait:aspect-[1008/1182] lg-portrait:h-auto lg-portrait:w-full xl:absolute xl:top-[calc(390px*var(--hs))] xl:left-[calc((945px+var(--wide,0px))*var(--hs))] xl:block xl:h-auto xl:w-[calc(440px*var(--hs))]"
      >
        <Lift
          target={requested} initialFloor={INITIAL_FLOOR} sceneFloor={scene} onSceneChange={setScene} onArrive={setCurrent} onDoorsOpen={doorsOpening}
          onCall={call}
          canGoUp={requested < TOP_FLOOR}
          canGoDown={requested > BOTTOM_FLOOR}
        />
      </div>
    </>
  );
}
