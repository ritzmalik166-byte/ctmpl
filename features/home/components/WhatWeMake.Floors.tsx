"use client";

import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { useAiCreativesStudio, useArtistsCarpet, useDigitalGrowth, useFilmStudio, usePrintStudio, useRadioStudio, useReelsStudio, useWebStudio } from "../animations/WhatWeMake.Floors";
import { floorByNumber, whatWeMakeCopy } from "../constants/whatWeMake.constants";
import type { FloorSlug } from "@/features/service-floor/constants/floors";
import { Layer } from "./Puppet";
import { AiRoom } from "./WhatWeMake.AiRoom";
import { ArtistRoom } from "./WhatWeMake.ArtistRoom";
import { ContentDeskFloor, CREATIVE_FLOOR_ART, CreativeIdeaFloor, RenderingDeskFloor } from "./WhatWeMake.CreativeFloors";
import { DigitalRoom } from "./WhatWeMake.DigitalRoom";
import { FilmRoom } from "./WhatWeMake.FilmRoom";
import { PrintRoom } from "./WhatWeMake.PrintRoom";
import { RadioRoom, type RadioPanel } from "./WhatWeMake.RadioRoom";
import { TabletVideo } from "./WhatWeMake.TabletVideo";
import { WebRoom } from "./WhatWeMake.WebRoom";
// floors 3-8: the new characters (floorN-updated), each cut into a puppet laid out on the 880 x 1180 car (the old floorN art is kept)
import floor3Body from "@/public/images/website/home/what-we-make/lift/floor3-new/body.webp";
import floor3Head from "@/public/images/website/home/what-we-make/lift/floor3-new/head.webp";
import floor3EyeLeft from "@/public/images/website/home/what-we-make/lift/floor3-new/eye-left.webp";
import floor3EyeRight from "@/public/images/website/home/what-we-make/lift/floor3-new/eye-right.webp";
import floor3Forearm from "@/public/images/website/home/what-we-make/lift/floor3-new/forearm.webp";
import floor3Screen from "@/public/images/website/home/what-we-make/lift/floor3-new/screen.webp";
import floor4Body from "@/public/images/website/home/what-we-make/lift/floor4-updated/body.webp";
import floor4Head from "@/public/images/website/home/what-we-make/lift/floor4-updated/head.webp";
import floor4EyeLeft from "@/public/images/website/home/what-we-make/lift/floor4-updated/eye-left.webp";
import floor4EyeRight from "@/public/images/website/home/what-we-make/lift/floor4-updated/eye-right.webp";
import floor4Paper from "@/public/images/website/home/what-we-make/lift/floor4-updated/paper.webp";
import floor5Body from "@/public/images/website/home/what-we-make/lift/floor5-new/body.webp";
import floor5Head from "@/public/images/website/home/what-we-make/lift/floor5-new/head.webp";
import floor5EyeLeft from "@/public/images/website/home/what-we-make/lift/floor5-new/eye-left.webp";
import floor5EyeRight from "@/public/images/website/home/what-we-make/lift/floor5-new/eye-right.webp";
import floor5Arm from "@/public/images/website/home/what-we-make/lift/floor5-new/arm.webp";
// floor 6: the web developer (floor6-dev, cut from lift/web-development.png into a puppet on the 880 x 1180 car)
import floor6Body from "@/public/images/website/home/what-we-make/lift/floor6-dev/body.webp";
import floor6Head from "@/public/images/website/home/what-we-make/lift/floor6-dev/head.webp";
import floor6EyeLeft from "@/public/images/website/home/what-we-make/lift/floor6-dev/eye-left.webp";
import floor6EyeRight from "@/public/images/website/home/what-we-make/lift/floor6-dev/eye-right.webp";
import floor7Body from "@/public/images/website/home/what-we-make/lift/floor7-new/body.webp";
import floor7Head from "@/public/images/website/home/what-we-make/lift/floor7-new/head.webp";
import floor7EyeLeft from "@/public/images/website/home/what-we-make/lift/floor7-new/eye-left.webp";
import floor7EyeRight from "@/public/images/website/home/what-we-make/lift/floor7-new/eye-right.webp";
import floor7Forearm from "@/public/images/website/home/what-we-make/lift/floor7-new/forearm.webp";
import floor8Body from "@/public/images/website/home/what-we-make/lift/floor8-new/body.webp";
import floor8Head from "@/public/images/website/home/what-we-make/lift/floor8-new/head.webp";
import floor8EyeLeft from "@/public/images/website/home/what-we-make/lift/floor8-new/eye-left.webp";
import floor8EyeRight from "@/public/images/website/home/what-we-make/lift/floor8-new/eye-right.webp";
import floor8Forearm from "@/public/images/website/home/what-we-make/lift/floor8-new/forearm.webp";
import floor1Room from "@/public/images/website/home/what-we-make/lift/floor1-room.png";
// the camera operator in his mustard shirt (floor1-new, cut from floor1-updated's "Friendly camera operator in mustard
// shirt.png", laid out on the car at twice its size; the earlier photographers' files are kept)
import floor1Cameraman from "@/public/images/website/home/what-we-make/lift/floor1-new/cameraman.webp";
import floor1EyeLeft from "@/public/images/website/home/what-we-make/lift/floor1-new/eye-left.webp";
import floor1EyeRight from "@/public/images/website/home/what-we-make/lift/floor1-new/eye-right.webp";
// floor 2: the wall and the social icons (floor2-updated), the ring light rebuilt whole and the new creator with her
// phone and peace sign (floor2-new, cut into a puppet on the 880 x 1180 car frame; the earlier files are kept)
import reelsBackground from "@/public/images/website/home/what-we-make/lift/floor2-updated/background.webp";
import reelsRing from "@/public/images/website/home/what-we-make/lift/floor2-new/body-back.webp";
import reelsBody from "@/public/images/website/home/what-we-make/lift/floor2-new/body-front.webp";
import reelsHead from "@/public/images/website/home/what-we-make/lift/floor2-new/head.webp";
import reelsEyeLeft from "@/public/images/website/home/what-we-make/lift/floor2-new/eye-left.webp";
import reelsEyeRight from "@/public/images/website/home/what-we-make/lift/floor2-new/eye-right.webp";
import reelsArmWave from "@/public/images/website/home/what-we-make/lift/floor2-new/arm-wave.webp";
import reelsArmPhone from "@/public/images/website/home/what-we-make/lift/floor2-new/arm-phone.webp";
import reelsIconYoutube from "@/public/images/website/home/what-we-make/lift/floor2-updated/icon-youtube.webp";
import reelsIconFacebook from "@/public/images/website/home/what-we-make/lift/floor2-updated/icon-facebook.webp";
import reelsIconFollow from "@/public/images/website/home/what-we-make/lift/floor2-updated/icon-follow.webp";
import reelsIconClapper from "@/public/images/website/home/what-we-make/lift/floor2-updated/icon-clapper.webp";
import aiWall from "@/public/images/website/home/what-we-make/lift/floor3/wall.webp";
import aiNote1 from "@/public/images/website/home/what-we-make/lift/floor3/note-ai-1.png";
import aiNote2 from "@/public/images/website/home/what-we-make/lift/floor3/note-ai-2.png";
import aiNote3 from "@/public/images/website/home/what-we-make/lift/floor3/note-ai-3.png";
import aiNote4 from "@/public/images/website/home/what-we-make/lift/floor3/note-ai-4.png";
import aiNote5 from "@/public/images/website/home/what-we-make/lift/floor3/note-ai-5.png";
import aiNote6 from "@/public/images/website/home/what-we-make/lift/floor3/note-ai-6.png";
import aiStarBig from "@/public/images/website/home/what-we-make/lift/floor3/star-big.png";
import aiStarMid from "@/public/images/website/home/what-we-make/lift/floor3/star-mid.png";
import aiStarSmall from "@/public/images/website/home/what-we-make/lift/floor3/star-small.png";
import printWall from "@/public/images/website/home/what-we-make/lift/floor4/wall.webp";
import printSignNew from "@/public/images/website/home/what-we-make/lift/floor4/sign-new.png";
import printSignSale from "@/public/images/website/home/what-we-make/lift/floor4/sign-sale.png";
import printSignOpen from "@/public/images/website/home/what-we-make/lift/floor4/sign-open.png";
import radioWall from "@/public/images/website/home/what-we-make/lift/floor5/wall.webp";
import artistsBackground from "@/public/images/website/home/what-we-make/lift/floor7/floor7-bg.webp";
import artistsStar from "@/public/images/website/home/what-we-make/lift/floor7/star.png";
import digitalWall from "@/public/images/website/home/what-we-make/lift/floor8/wall.webp";
import digitalTrend from "@/public/images/website/home/what-we-make/lift/floor8/trend-line.png";
import digitalHeart from "@/public/images/website/home/what-we-make/lift/floor8/heart.png";
import digitalStar from "@/public/images/website/home/what-we-make/lift/floor8/star.png";
import radioPanel11 from "@/public/images/website/home/what-we-make/lift/floor5/panels/panel-1-1.webp";
import radioPanel15 from "@/public/images/website/home/what-we-make/lift/floor5/panels/panel-1-5.webp";
import radioPanel21 from "@/public/images/website/home/what-we-make/lift/floor5/panels/panel-2-1.webp";

/*
 * Scenes inside the lift car, one per floor. Each fills the car (433 × 580 px
 * of the lift artwork); positions below are % of the car, sizes in cqw of the
 * lift (1cqw = 1% of the 564px-wide artwork).
 */

/**
 * Floor 1 · Brand films: the camera operator (mustard shirt) leans in, counts you down with little
 * nods, and takes the shot: the camera flashes and the slate moves to the next
 * take. He blinks now and then. Round him, the studio (FilmRoom): an ad plays on
 * the wall TV, the film reel turns, the clapperboard on its hook swings.
 */
export function FilmStudioFloor() {
  const ref = useFilmStudio();
  return (
    <div ref={ref} className="absolute inset-0">
      <Image src={floor1Room} alt="Cameraman filming in the brand film studio" title="Cameraman filming in the brand film studio" aria-hidden="true" fill sizes="324px" className="pointer-events-none" />
      {/* the brand-film studio round him: wall TV, award, storyboard, clapper on a hook, director's chair, film cans */}
      <FilmRoom />
      {/* the take board on the wall (its number goes up with every shot) */}
      <span
        data-part="take"
        className="absolute -translate-1/2 font-inter text-[3.3cqw] leading-none font-semibold tracking-[0.1em] whitespace-pre text-[#ded3bd]"
        style={{ left: "49.77%", top: "16.9%" }}
      >
        {"TAKE  12"}
      </span>
      {/* the cameraman, leaning from his feet */}
      <div data-part="cameraman" className="absolute inset-0" style={{ transformOrigin: "50% 97.07%" }}>
        <Image src={floor1Cameraman} alt="Cameraman filming in the brand film studio" title="Cameraman filming in the brand film studio" aria-hidden="true" fill sizes="324px" className="pointer-events-none" />
        {/* his eyes, each squashed shut for a blink */}
        <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "45.88% 30.04%" }}>
          <Image src={floor1EyeLeft} alt="Cameraman filming in the brand film studio" title="Cameraman filming in the brand film studio" aria-hidden="true" fill sizes="324px" className="pointer-events-none" />
        </div>
        <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "49.70% 29.33%" }}>
          <Image src={floor1EyeRight} alt="Cameraman filming in the brand film studio" title="Cameraman filming in the brand film studio" aria-hidden="true" fill sizes="324px" className="pointer-events-none" />
        </div>
        <span data-part="rec" className="absolute size-[1.05cqw] -translate-1/2 rounded-[0.1cqw] bg-[#ff3b30]" style={{ left: "61.58%", top: "32.67%" }} />
        <span
          data-part="flash-burst"
          className="absolute aspect-square w-[34%] -translate-1/2 rounded-full bg-[radial-gradient(circle,#fff_0%,rgba(255,250,235,0.85)_22%,rgba(255,240,200,0)_68%)] opacity-0"
          style={{ left: "56.98%", top: "35.21%" }}
        />
      </div>
      {/* the whole room lights up for an instant */}
      <span data-part="flash-fill" className="absolute inset-0 bg-[#fffaf0] opacity-0" />
    </div>
  );
}

/** The ring light's bulbs that show (round her head and phone), in % of the car. */
const RING_BULBS = [
  ["53.43%", "5.46%"], ["46.81%", "5.96%"], ["59.93%", "6.50%"], ["40.73%", "7.96%"], ["65.67%", "9.00%"], ["35.77%", "11.26%"], ["70.10%", "12.69%"],
  ["32.43%", "15.55%"], ["72.79%", "17.23%"], ["31.03%", "20.39%"], ["73.46%", "22.16%"], ["31.70%", "25.33%"], ["72.05%", "27.01%"],
].map(([left, top]) => ({ left, top }));

/** The social icons round her (each floats from its own middle, in % of the car). */
const REELS_ICONS = [
  { src: reelsIconYoutube, origin: "22.50% 37.31%" },
  { src: reelsIconFacebook, origin: "80.01% 38.31%" },
  { src: reelsIconFollow, origin: "79.14% 49.53%" },
  { src: reelsIconClapper, origin: "27.35% 53.74%" },
];

/**
 * Floor 2 · Reels: a creator films a selfie reel in front of her ring light,
 * social icons floating round her. Every 3 seconds she waves (a peace sign,
 * from the elbow), lifts her phone and tilts her head, the ring light shines
 * (the bulbs light up round the ring, then glow together) and the icons pop.
 * She blinks and breathes in between. All her parts are cut from her own
 * artwork, laid out on the car (880 × 1180).
 */
export function ReelsStudioFloor() {
  const ref = useReelsStudio();
  const sizes = "330px";
  return (
    <div ref={ref} className="absolute inset-0">
      <Image src={reelsBackground} alt="Creator filming a reel in the influencer marketing studio" title="Creator filming a reel in the influencer marketing studio" aria-hidden="true" fill sizes={sizes} className="pointer-events-none object-cover" />

      {/* the creator, her ring light and its stand, breathing from her feet */}
      <div data-part="creator" className="absolute inset-0" style={{ transformOrigin: "54.23% 96.15%" }}>
        {/* behind her: the ring light, its stand and the icons stuck on it */}
        <Layer alt="Creator filming a reel in the influencer marketing studio" src={reelsRing} sizes={sizes} />
        {/* the ring light, switched on (between the ring and her, so it shines from behind her): each bulb glows, plus a soft halo round the ring */}
        <div
          data-part="ring-halo"
          className="pointer-events-none absolute aspect-square w-[52%] -translate-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,244,214,0)_58%,rgba(255,244,214,0.55)_70%,rgba(255,244,214,0)_84%)] opacity-0"
          style={{ left: "52.24%", top: "21.28%" }}
        />
        {RING_BULBS.map((pos, i) => (
          <span
            key={i}
            data-part="bulb"
            className="pointer-events-none absolute aspect-square w-[4%] -translate-1/2 rounded-full bg-[radial-gradient(circle,#fffdf3_0%,#fff3c9_45%,rgba(255,236,170,0)_72%)] opacity-0 shadow-[0_0_10px_4px_rgba(255,232,160,0.75)]"
            style={pos}
          />
        ))}
        <Layer alt="Creator filming a reel in the influencer marketing studio" src={reelsBody} sizes={sizes} />
        {REELS_ICONS.map(({ src, origin }) => (
          <div key={src.src} data-part="icon" className="absolute inset-0" style={{ transformOrigin: origin }}>
            <Layer alt="Creator filming a reel in the influencer marketing studio" src={src} sizes={sizes} />
          </div>
        ))}
        {/* the peace sign: her forearm and hand, cut exactly round them, turning where her forearm leaves the sleeve */}
        <div data-part="arm-wave" className="absolute inset-0" style={{ transformOrigin: "37.83% 36.82%" }}>
          <Layer alt="Creator filming a reel in the influencer marketing studio" src={reelsArmWave} sizes={sizes} />
        </div>
        {/* the phone: forearm, hand and phone, from the elbow */}
        <div data-part="arm-phone" className="absolute inset-0" style={{ transformOrigin: "68.14% 35.38%" }}>
          <Layer alt="Creator filming a reel in the influencer marketing studio" src={reelsArmPhone} sizes={sizes} />
        </div>
        <div data-part="head" className="absolute inset-0" style={{ transformOrigin: "52.16% 26.81%" }}>
          <Layer alt="Creator filming a reel in the influencer marketing studio" src={reelsHead} sizes={sizes} />
          {/* her eyes, each squashed shut for a blink */}
          <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "49.89% 20.64%" }}>
            <Layer alt="Creator filming a reel in the influencer marketing studio" src={reelsEyeLeft} sizes={sizes} />
          </div>
          <div data-part="eye" className="absolute inset-0" style={{ transformOrigin: "54.98% 19.41%" }}>
            <Layer alt="Creator filming a reel in the influencer marketing studio" src={reelsEyeRight} sizes={sizes} />
          </div>
        </div>
      </div>
    </div>
  );
}

type CutPart = { name: string; src: StaticImageData; origin: string };

/**
 * One of the new floor characters (floors 3-8), cut from its own artwork into
 * a puppet laid out on the whole car (880 × 1180), so every layer fills it:
 * the body, the parts that move (an arm, a newspaper...), each turning about
 * its own `origin`, and the head, its eyes cut out on their own so a blink can
 * squash them shut (`eye` parts). `part` names the whole figure for its floor's
 * motion (it breathes and sways from its feet). `onBody` is drawn on the body,
 * under the head and the moving parts (a tablet's screen, say).
 */
function CutCharacter({ alt, part, feet, body, head, headOrigin, eyes, parts, children, onBody }: {
  alt: string; part: string; feet: string; body: StaticImageData; head: StaticImageData; headOrigin: string;
  eyes: { src: StaticImageData; origin: string }[]; parts: CutPart[]; children?: ReactNode; onBody?: ReactNode;
}) {
  const sizes = "330px";
  return (
    <div data-part={part} className="absolute inset-0" style={{ transformOrigin: feet }}>
      <Layer alt={alt} src={body} sizes={sizes} />
      {onBody}
      <div data-part="head" className="absolute inset-0" style={{ transformOrigin: headOrigin }}>
        <Layer alt={alt} src={head} sizes={sizes} />
        {eyes.map(({ src, origin }) => (
          <div key={src.src} data-part="eye" className="absolute inset-0" style={{ transformOrigin: origin }}>
            <Layer alt={alt} src={src} sizes={sizes} />
          </div>
        ))}
        {children}
      </div>
      {parts.map(({ name, src, origin }) => (
        <div key={src.src} data-part={name} className="absolute inset-0" style={{ transformOrigin: origin }}>
          <Layer alt={alt} src={src} sizes={sizes} />
        </div>
      ))}
    </div>
  );
}

/** The notes on the wall, each with a printed AI creative on it (a poster, a product ad, a post, a type poster, an abstract, a palette): each pinned at the middle of its top edge (in % of the 880 × 1180 background). */
const NOTES = [
  { src: aiNote1, pivot: "19.43% 7.12%" }, { src: aiNote2, pivot: "49.09% 7.03%" }, { src: aiNote3, pivot: "78.64% 7.46%" },
  { src: aiNote4, pivot: "19.43% 29.07%" }, { src: aiNote5, pivot: "48.98% 28.9%" }, { src: aiNote6, pivot: "78.58% 29.49%" },
];

/** A paper star that shines: it swells and turns round its centre, with a soft glow behind it. */
function ShiningStar({ src, alt, sizes, left, top, glow }: { src: StaticImageData; alt: string; sizes: string; left: string; top: string; glow: string }) {
  return (
    <>
      <span
        data-part="star-glow"
        className="pointer-events-none absolute aspect-square -translate-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,250,228,0.95)_0%,rgba(255,226,140,0.55)_32%,rgba(255,226,140,0)_70%)] opacity-0"
        style={{ left, top, width: glow }}
      />
      <div data-part="star" className="absolute inset-0" style={{ transformOrigin: `${left} ${top}` }}>
        <Image src={src} alt={alt} title={alt} aria-hidden="true" fill sizes={sizes} className="pointer-events-none" />
      </div>
    </>
  );
}

/** His tablet's screen: a paper-cut sunset, a flower card, swatches and a prompt bar; its sun and sparkle glow softly. */
function TabletScreen() {
  return (
    <>
      <Layer alt="AI creative on a tablet screen" src={floor3Screen} sizes="330px" />
      <span className="pointer-events-none absolute aspect-square w-[3.6%] -translate-1/2 animate-pulse rounded-full bg-[radial-gradient(circle,rgba(255,246,220,0.9)_0%,rgba(255,226,150,0.45)_40%,rgba(255,226,150,0)_70%)]" style={{ left: "57.57%", top: "41.12%" }} />
      <span className="pointer-events-none absolute aspect-square w-[2%] -translate-1/2 animate-pulse rounded-full bg-[radial-gradient(circle,rgba(255,236,160,0.95)_0%,rgba(255,214,90,0)_70%)] [animation-delay:0.9s]" style={{ left: "51.11%", top: "45.94%" }} />
    </>
  );
}

/**
 * Floor 3 · AI creatives: a strategist presents his idea on a tablet in front
 * of a wall of AI creatives pinned up on notes. Every 3 seconds he lifts his pencil hand and
 * explains, and the stars on the wall shine; the notes flutter gently.
 * Background 880 × 1180 (fills the car), cut into a clean wall, six notes and
 * three stars; he is a puppet cut from his own art (450 × 1105).
 */
export function AiCreativesFloor() {
  const ref = useAiCreativesStudio();
  const sizes = "330px";
  return (
    <div ref={ref} className="absolute inset-0">
      <Image src={aiWall} alt="Wall of AI creatives in the AI services studio" title="Wall of AI creatives in the AI services studio" aria-hidden="true" fill sizes={sizes} className="pointer-events-none object-cover" />

      {NOTES.map(({ src, pivot }, i) => (
        <div key={src.src} data-part="note" className="absolute inset-0" style={{ transformOrigin: pivot }}>
          <Image src={src} alt="Wall of AI creatives in the AI services studio" title="Wall of AI creatives in the AI services studio" aria-hidden="true" fill sizes={sizes} className="pointer-events-none" />
          {/* the small star is stuck on the third note, so it flutters with it */}
          {i === 2 && <ShiningStar alt="Paper star in the AI services studio" src={aiStarSmall} sizes={sizes} left="79.49%" top="10.13%" glow="11%" />}
        </div>
      ))}
      <ShiningStar alt="Paper star in the AI services studio" src={aiStarBig} sizes={sizes} left="14.72%" top="54.19%" glow="21%" />
      <ShiningStar alt="Paper star in the AI services studio" src={aiStarMid} sizes={sizes} left="86.31%" top="50.85%" glow="16%" />
      {/* AI at work under them: an image generator on a wall display, an AI agent painting a creative */}
      <AiRoom />

      {/* the designer, refining his AI concepts on a tablet, standing in front of the wall */}
      <CutCharacter alt="Strategist presenting AI creatives" part="strategist" feet="50.00% 96.86%" body={floor3Body} head={floor3Head} headOrigin="49.05% 33.39%" eyes={[{ src: floor3EyeLeft, origin: "48.01% 28.91%" }, { src: floor3EyeRight, origin: "51.44% 28.32%" }]} parts={[{ name: "forearm", src: floor3Forearm, origin: "38.02% 47.10%" }]}
        onBody={<TabletScreen />}
      />
    </div>
  );
}

/**
 * The hanging signs (frames 180 × 200 in the 880 × 1180 background): each swings
 * from a nail above its top edge, and glows in its own colour when it shines.
 */
const PRINT_SIGNS = [
  { src: printSignNew, left: "19.32%", panelLeft: "10.45%", rgb: "255,140,60" }, // orange
  { src: printSignSale, left: "50%", panelLeft: "41.14%", rgb: "80,170,255" }, // blue
  { src: printSignOpen, left: "80.68%", panelLeft: "71.82%", rgb: "255,205,70" }, // yellow
];

/**
 * Floor 4 · Print: a man reads the morning paper under three hanging signs.
 * He reads line by line (his head follows the line, his lips murmur the words)
 * and now and then snaps the paper straight; he blinks and breathes. The signs
 * swing gently and, one after another every 2 seconds, light up in their colour;
 * round him the print agency's wall (PrintRoom), its fresh prints swaying on the line.
 * Background 880 × 1180 (fills the car), cut into a clean wall and three signs;
 * he is a puppet cut from his own art (494 × 1105).
 */
export function PrintStudioFloor() {
  const ref = usePrintStudio();
  const sizes = "330px";
  return (
    <div ref={ref} className="absolute inset-0">
      <Image src={printWall} alt="Newspaper advertising studio wall" title="Newspaper advertising studio wall" aria-hidden="true" fill sizes={sizes} className="pointer-events-none object-cover" />

      {/* the print agency's wall: prints drying on a line, a magazine cover, a newspaper ad, cards and a swatch fan */}
      <PrintRoom />

      {PRINT_SIGNS.map(({ src, left, panelLeft, rgb }) => (
        <div key={src.src} data-part="sign" className="absolute inset-0" style={{ transformOrigin: `${left} 1.69%` }}>
          {/* coloured light spilling onto the wall round the frame */}
          <span
            data-part="sign-glow"
            className="pointer-events-none absolute aspect-square w-[40%] -translate-1/2 rounded-full opacity-0"
            style={{ left, top: "11.86%", backgroundImage: `radial-gradient(circle, rgba(${rgb},0.75) 0%, rgba(${rgb},0.35) 35%, rgba(${rgb},0) 68%)` }}
          />
          <Image src={src} alt="Hanging sign in the newspaper advertising studio" title="Hanging sign in the newspaper advertising studio" aria-hidden="true" fill sizes={sizes} className="pointer-events-none" />
          {/* the panel itself lights up */}
          <span
            data-part="sign-light"
            className="pointer-events-none absolute opacity-0 mix-blend-screen"
            style={{ left: panelLeft, top: "4.41%", width: "17.73%", height: "14.92%", backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.45) 0%, rgba(${rgb},0.55) 45%, rgba(${rgb},0.2) 100%)` }}
          />
        </div>
      ))}

      {/* the reader with the morning paper, standing between the paper stacks */}
      <CutCharacter alt="Man reading the newspaper in the print advertising studio" part="reader" feet="50.00% 96.61%" body={floor4Body} head={floor4Head} headOrigin="52.48% 34.43%" eyes={[{ src: floor4EyeLeft, origin: "50.17% 29.00%" }, { src: floor4EyeRight, origin: "54.34% 28.60%" }]} parts={[{ name: "paper", src: floor4Paper, origin: "51.82% 47.37%" }]} />
    </div>
  );
}

/** The acoustic panels kept on the RJ studio's wall: two down the left, one on the right (each 150 × 140 of the 880 × 1180 background). */
const RADIO_PANELS: RadioPanel[] = [
  { src: radioPanel11, left: "3.409%", top: "36.441%" },
  { src: radioPanel21, left: "3.409%", top: "49.153%" },
  { src: radioPanel15, left: "79.545%", top: "36.441%" },
];

/**
 * Floor 5 · Radio: a host on air in an RJ studio, one hand pressing her
 * headphones, talking into her mic, gesturing and tilting her head, and blinks.
 * Behind her the broadcast desk is live: the console's level meters bounce, the
 * playout screen's waveform runs, the studio clock ticks; the acoustic panels
 * sway, and every 3 seconds the ON AIR sign glows red.
 * Background 880 × 1180 (fills the car): a clean wall, the studio (RadioRoom);
 * she is a puppet cut from her own art (635 × 1151).
 */
export function RadioStudioFloor() {
  const ref = useRadioStudio();
  const sizes = "330px";
  return (
    <div ref={ref} className="absolute inset-0">
      <Image src={radioWall} alt="Radio advertising studio wall" title="Radio advertising studio wall" aria-hidden="true" fill sizes={sizes} className="pointer-events-none object-cover" />

      {/* ON AIR: red light round the frame, and the panel itself lighting up */}
      <span
        data-part="on-air-glow"
        className="pointer-events-none absolute rounded-[4%] opacity-0 shadow-[0_0_28px_10px_rgba(255,64,52,0.7),0_0_70px_26px_rgba(255,40,30,0.35)]"
        style={{ left: "29.55%", top: "5.93%", width: "40.91%", height: "11.02%" }}
      />
      <span
        data-part="on-air-light"
        className="pointer-events-none absolute bg-[radial-gradient(ellipse_at_center,rgba(255,236,226,0.55)_0%,rgba(255,96,80,0.45)_55%,rgba(255,70,60,0.25)_100%)] opacity-0 mix-blend-screen"
        style={{ left: "31.36%", top: "7.29%", width: "37.27%", height: "8.31%" }}
      />

      {/* the RJ studio: clock, gold record, a few acoustic panels, and the broadcast desk (console, boom mic, playout screen, speakers) */}
      <RadioRoom panels={RADIO_PANELS} />

      {/* the host: headphones on, talking into her mic */}
      <CutCharacter alt="Radio host on air in the radio advertising studio" part="host" feet="50.00% 96.86%" body={floor5Body} head={floor5Head} headOrigin="51.02% 36.36%" eyes={[{ src: floor5EyeLeft, origin: "50.96% 30.36%" }, { src: floor5EyeRight, origin: "55.49% 29.69%" }]} parts={[{ name: "arm", src: floor5Arm, origin: "65.19% 50.92%" }]} />
    </div>
  );
}

/**
 * Floor 6 · Web design & development: a developer with his laptop, in a web
 * studio drawn whole (WebRoom). On the wall a website builds itself: the code
 * types in, the page drops into place on the browser and the phone, the cursor
 * clicks the button and it goes LIVE; he nods along. The gear turns; he blinks,
 * breathes and sways. He is a puppet cut from his own art (1024 × 1536).
 */
export function WebStudioFloor() {
  const ref = useWebStudio();
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <WebRoom />
      {/* the developer, laptop in one arm, a thumbs-up with the other */}
      <CutCharacter alt="Web developer with a laptop in the web design studio" part="developer" feet="51.99% 97.03%" body={floor6Body} head={floor6Head} headOrigin="49.15% 32.99%" eyes={[{ src: floor6EyeLeft, origin: "46.94% 28.1%" }, { src: floor6EyeRight, origin: "51.29% 27.76%" }]} parts={[]} />
    </div>
  );
}

/** The gold star on the wall: its box in % of the 880 × 1180 background. */
const ARTIST_STAR = { left: "29.659%", top: "12.119%", width: "40.795%", height: "28.814%" };

/**
 * Floor 7 · Artists: a star on the red carpet. She waves hello to us (the
 * forearm from the elbow, the arm a little from the shoulder) and smiles as she
 * waves, tilting her head. The gold star on the wall shines every 3 seconds:
 * a warm glow, a little swell and a white gleam sweeping across it.
 * Background 880 × 1180 (fills the car); the star is cut out to shine; she is a
 * puppet cut from her own art (529 × 1298).
 */
export function ArtistsCarpetFloor() {
  const ref = useArtistsCarpet();
  const sizes = "330px";
  return (
    <div ref={ref} className="absolute inset-0">
      <Image src={artistsBackground} alt="Red carpet of the celebrity endorsements floor" title="Red carpet of the celebrity endorsements floor" aria-hidden="true" fill sizes={sizes} className="pointer-events-none object-cover" />
      {/* the artist-management wall: a talent roster, a tour poster, a backstage pass, the press's flashes */}
      <ArtistRoom />

      {/* the star: glow behind it, the star itself (swells), and a gleam clipped to its shape */}
      <span
        data-part="star-glow"
        className="pointer-events-none absolute aspect-square w-[62%] -translate-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,224,120,0.85)_0%,rgba(255,206,90,0.4)_34%,rgba(255,206,90,0)_66%)] opacity-0"
        style={{ left: "49.97%", top: "27.96%" }}
      />
      <div data-part="star" className="absolute" style={{ ...ARTIST_STAR, transformOrigin: "49.78% 54.97%" }}>
        <Image src={artistsStar} alt="Gold star on the celebrity endorsements floor" title="Gold star on the celebrity endorsements floor" aria-hidden="true" fill sizes="150px" className="pointer-events-none" />
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ maskImage: `url(${artistsStar.src})`, WebkitMaskImage: `url(${artistsStar.src})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
        >
          <span data-part="star-gleam" className="absolute -inset-y-1/4 w-[34%] rotate-[20deg] bg-linear-to-r from-transparent via-white/85 to-transparent opacity-0" style={{ left: "-40%" }} />
        </div>
      </div>

      {/* the artist on the carpet, waving */}
      <CutCharacter alt="Celebrity waving on the red carpet" part="artist" feet="50.00% 96.95%" body={floor7Body} head={floor7Head} headOrigin="50.52% 34.46%" eyes={[{ src: floor7EyeLeft, origin: "48.84% 28.87%" }, { src: floor7EyeRight, origin: "52.77% 28.25%" }]} parts={[{ name: "forearm", src: floor7Forearm, origin: "66.84% 37.20%" }]} />
    </div>
  );
}

/** The chart board (inside its frame) in % of the 880 × 1180 background, and its bars in % of the board. */
const DIGITAL_BOARD = { left: "12.5%", top: "10.169%", width: "75.114%", height: "33.983%" };
const DIGITAL_BARS = [
  [7.56, 79.8, 6.05, 14.96], [21.94, 72.32, 6.05, 22.44], [36.31, 77.31, 6.05, 17.46],
  [50.68, 62.34, 6.05, 32.42], [65.05, 67.33, 6.05, 27.43], [79.43, 52.37, 6.05, 42.39],
];
/** Round badges on the wall, each with the colour it glows in. */
const DIGITAL_BADGES = [
  { src: digitalHeart, left: "12.216%", top: "49.788%", rgb: "255,128,156" },
  { src: digitalStar, left: "75.852%", top: "51.483%", rgb: "255,206,84" },
];

/**
 * Floor 8 · Digital: a strategist presents growth. Every 3 seconds she lifts
 * her hand off the laptop and explains (talks, tilts her head) and the heart and
 * star badges shine. Behind her the chart keeps growing: the trend line draws up
 * to its arrow with the bars rising alongside it. She blinks and breathes all the time.
 * Background 880 × 1180 (fills the car), cut into the wall with an empty board,
 * the trend line, the bars and two badges; she is a puppet cut from her own art (437 × 1100).
 */
export function DigitalGrowthFloor() {
  const ref = useDigitalGrowth();
  const sizes = "330px";
  return (
    <div ref={ref} className="absolute inset-0">
      <Image src={digitalWall} alt="Digital marketing studio wall" title="Digital marketing studio wall" aria-hidden="true" fill sizes={sizes} className="pointer-events-none object-cover" />
      {/* the digital-marketing wall: a #1 search, a campaign card, a social ad with reactions and leads */}
      <DigitalRoom />

      {/* the chart: trend line under the bars (they are 90% opaque, as in the artwork) */}
      <div className="absolute" style={DIGITAL_BOARD}>
        <div data-part="trend" className="absolute inset-0" style={{ clipPath: "inset(0% 0% 0% 0%)" }}>
          <Image src={digitalTrend} alt="Rising growth chart on the digital marketing floor" title="Rising growth chart on the digital marketing floor" aria-hidden="true" fill sizes="250px" className="pointer-events-none" />
          <div data-part="trend-glow" className="absolute inset-0 opacity-0" style={{ filter: "drop-shadow(0 0 3px rgba(150,245,180,0.95)) drop-shadow(0 0 8px rgba(150,245,180,0.6))" }}>
            <Image src={digitalTrend} alt="Rising growth chart on the digital marketing floor" title="Rising growth chart on the digital marketing floor" aria-hidden="true" fill sizes="250px" className="pointer-events-none" />
          </div>
        </div>
        {DIGITAL_BARS.map(([left, top, width, height]) => (
          <span
            key={left}
            data-part="bar"
            className="absolute bg-[rgba(64,106,109,0.9)]"
            style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, transformOrigin: "50% 100%" }}
          />
        ))}
      </div>

      {/* heart and star badges: a coloured glow, a little swell and a gleam across */}
      {DIGITAL_BADGES.map(({ src, left, top, rgb }) => (
        <div key={src.src} className="absolute h-[8.898%] w-[11.932%]" style={{ left, top }}>
          <span
            data-part="badge-glow"
            className="pointer-events-none absolute -inset-[55%] rounded-full opacity-0"
            style={{ backgroundImage: `radial-gradient(circle, rgba(${rgb},0.8) 0%, rgba(${rgb},0.35) 38%, rgba(${rgb},0) 68%)` }}
          />
          <div data-part="badge" className="absolute inset-0 overflow-hidden rounded-full">
            <Image src={src} alt="Glowing badge on the digital marketing floor" title="Glowing badge on the digital marketing floor" aria-hidden="true" fill sizes="48px" className="pointer-events-none" />
            <span data-part="badge-gleam" className="absolute -inset-y-1/4 w-[40%] rotate-[20deg] bg-linear-to-r from-transparent via-white/80 to-transparent opacity-0" style={{ left: "-50%" }} />
          </div>
        </div>
      ))}

      {/* the digital strategist, presenting her growth chart on a tablet */}
      <CutCharacter alt="Strategist presenting digital marketing growth" part="strategist" feet="50.00% 97.20%" body={floor8Body} head={floor8Head} headOrigin="55.52% 34.84%" eyes={[{ src: floor8EyeLeft, origin: "53.00% 29.25%" }, { src: floor8EyeRight, origin: "57.36% 28.34%" }]} parts={[{ name: "forearm", src: floor8Forearm, origin: "55.52% 47.45%" }]}
        onBody={<TabletVideo />}
      />
    </div>
  );
}

/** Floors without their studio yet: an empty car with a brass sign. */
export function ComingSoonFloor({ floor }: { floor: number }) {
  const { name } = floorByNumber(floor);
  return (
    <div className="absolute inset-0 bg-linear-to-r from-[#596165] via-[#61696d] to-[#596165]">
      <span className="absolute inset-x-0 top-[83.6%] h-[1.2%] bg-[#495052]" />
      <span className="absolute inset-x-0 top-[84.8%] bottom-0 bg-[#585e62]" />
      <div className="absolute top-[38%] left-1/2 flex -translate-x-1/2 flex-col items-center gap-[1cqw] rounded-[0.6cqw] border-[0.4cqw] border-[#c8a252] bg-[#2a2626] px-[4cqw] py-[2.4cqw] shadow-[0_0.6cqw_1.4cqw_rgba(0,0,0,0.35)]">
        <span className="font-inter text-[2.6cqw] leading-none font-bold tracking-[0.2em] whitespace-nowrap text-[#e7cd63] uppercase">
          Floor {floor} · {name}
        </span>
        <span className="font-inter text-[2cqw] leading-none whitespace-nowrap text-[#f3f1ea]/80">{whatWeMakeCopy.comingSoon}</span>
      </div>
    </div>
  );
}

/**
 * Quietly loads every floor's artwork (same sizes as the scenes, so the browser
 * reuses the exact files) so the lift never opens onto a floor still loading.
 */
export function FloorArtworkPreloader() {
  const art = [
    ...[reelsBackground, reelsRing, reelsBody, reelsHead, reelsEyeLeft, reelsEyeRight, reelsArmWave, reelsArmPhone, reelsIconYoutube, reelsIconFacebook, reelsIconFollow, reelsIconClapper].map((src) => ({ src, sizes: "330px" })),
    ...[aiWall, aiNote1, aiNote2, aiNote3, aiNote4, aiNote5, aiNote6, aiStarBig, aiStarMid, aiStarSmall].map((src) => ({ src, sizes: "330px" })),
    ...[printWall, printSignNew, printSignSale, printSignOpen].map((src) => ({ src, sizes: "330px" })),
    ...[radioWall].map((src) => ({ src, sizes: "330px" })),
    ...RADIO_PANELS.map(({ src }) => ({ src, sizes: "64px" })),
    ...[artistsBackground].map((src) => ({ src, sizes: "330px" })),
    { src: artistsStar, sizes: "150px" },
    ...CREATIVE_FLOOR_ART.map((src) => ({ src, sizes: "330px" })),
    ...[digitalWall].map((src) => ({ src, sizes: "330px" })),
    { src: digitalTrend, sizes: "250px" }, { src: digitalHeart, sizes: "48px" }, { src: digitalStar, sizes: "48px" },
    ...[floor3Body, floor3Head, floor3EyeLeft, floor3EyeRight, floor3Forearm, floor3Screen, floor4Body, floor4Head, floor4EyeLeft, floor4EyeRight, floor4Paper, floor5Body, floor5Head, floor5EyeLeft, floor5EyeRight, floor5Arm, floor6Body, floor6Head, floor6EyeLeft, floor6EyeRight, floor7Body, floor7Head, floor7EyeLeft, floor7EyeRight, floor7Forearm, floor8Body, floor8Head, floor8EyeLeft, floor8EyeRight, floor8Forearm].map((src) => ({ src, sizes: "330px" })),
  ];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute size-px overflow-hidden opacity-0">
      {art.map(({ src, sizes }) => (
        <Image key={src.src} src={src} alt="Creative Thinks Media service studio artwork" title="Creative Thinks Media service studio artwork" sizes={sizes} loading="eager" fetchPriority="low" />
      ))}
    </div>
  );
}

/**
 * Each service's studio (by its page's slug); the scenes were first drawn for the old floors and moved with their services.
 * Content marketing, creative agency and 3D rendering are the user's creatives (2026-12-22), layered in WhatWeMake.CreativeFloors
 * (the film studio that creative agency used is kept, unused).
 */
const SCENES: Record<FloorSlug, () => ReactNode> = {
  "newspaper-ad-services": () => <PrintStudioFloor />,
  radio: () => <RadioStudioFloor />,
  "content-marketing": () => <ContentDeskFloor />,
  "web-designing-and-development": () => <WebStudioFloor />,
  "celebrity-endorsements": () => <ArtistsCarpetFloor />,
  "digital-marketing": () => <DigitalGrowthFloor />,
  "creative-services": () => <CreativeIdeaFloor />,
  "influencer-marketing-agency": () => <ReelsStudioFloor />,
  "3d-rendering-services": () => <RenderingDeskFloor />,
  "ai-services": () => <AiCreativesFloor />,
};

/** The scene for a floor. */
export function FloorScene({ floor }: { floor: number }) {
  const scene = SCENES[floorByNumber(floor).slug];
  return scene ? scene() : <ComingSoonFloor floor={floor} />;
}
