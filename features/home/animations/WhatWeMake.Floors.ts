"use client";

import gsap from "gsap";
import { usePuppet, type PartQuery } from "./puppet";
import { LIFT_DOORS_OPEN } from "./WhatWeMake.Lift";

/**
 * A blink for characters whose eyes are cut out on their own (`eye` parts):
 * both squash shut and open again, every few seconds (the wait changes each time).
 */
function squashBlink(eyes: Element[]) {
  return gsap
    .timeline({ repeat: -1, repeatRefresh: true, repeatDelay: 2.4, delay: gsap.utils.random(0.8, 2) })
    .to(eyes, { scaleY: 0.08, duration: 0.07, ease: "power2.in" })
    .to(eyes, { scaleY: 1, duration: 0.1, ease: "power2.out" })
    .to({}, { duration: () => gsap.utils.random(0.4, 2.6) });
}

/**
 * Floor 1 · Brand films. The cameraman leans in towards you, gives three little
 * "ready?" nods, and takes the shot: the camera flashes, the room lights up for
 * an instant, and the take board moves on to the next take. The REC light blinks, and so does he.
 */
export function useFilmStudio() {
  return usePuppet((q) => {
    const [man, burst, fill, rec, take, eyes] = [q("cameraman"), q("flash-burst"), q("flash-fill"), q("rec"), q("take"), q("eye")];
    const [tvProgress, reel, hookClap] = [q("tv-progress"), q("reel"), q("hook-clap")];
    let takeNumber = 12;
    // flash parts start hidden; their tweens below don't render until the click
    gsap.set(burst, { scale: 0, opacity: 0 });
    gsap.set(fill, { opacity: 0 });

    const shoot = gsap
      .timeline({ repeat: -1, repeatDelay: 2.4, delay: 0.6 })
      // lean in: "look here!"
      .to(man, { scale: 1.028, rotation: -0.6, duration: 0.6, ease: "power2.out" })
      // three little ready-nods
      .to(man, { rotation: 0.5, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 5 })
      // click: flash from the lens, the room lights up, next take
      .addLabel("click")
      .to(man, { y: "+=1.5", duration: 0.06, yoyo: true, repeat: 1, ease: "power1.inOut" }, "click")
      .fromTo(burst, { scale: 0.2, opacity: 1 }, { scale: 1.6, opacity: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, "click")
      .fromTo(fill, { opacity: 0.5 }, { opacity: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, "click")
      .call(() => {
        takeNumber = takeNumber >= 99 ? 1 : takeNumber + 1;
        take.forEach((el) => (el.textContent = `TAKE  ${takeNumber}`));
      }, undefined, "click+=0.25")
      // ease back
      .to(man, { scale: 1, rotation: 0, duration: 0.8, ease: "power2.inOut" }, "click+=0.4");

    const recording = gsap.to(rec, { opacity: 0.15, duration: 0.6, ease: "steps(1)", yoyo: true, repeat: -1 });
    // the studio round him: the wall TV's ad plays (its progress bar runs), the film reel turns,
    // the clapperboard on its hook swings a little
    const playing = gsap.fromTo(tvProgress, { scaleX: 0 }, { scaleX: 1, transformOrigin: "0% 50%", duration: 6, ease: "none", repeat: -1 });
    const turning = gsap.to(reel, { rotation: 360, transformOrigin: "50% 50%", duration: 6, ease: "none", repeat: -1 });
    const swinging = gsap.fromTo(hookClap, { rotation: -3 }, { rotation: 3, transformOrigin: "50% 0%", duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
    return [shoot, recording, squashBlink(eyes), playing, turning, swinging];
  });
}

/**
 * Floor 2 · Reels. Every 3 seconds the creator does her bit: waves her peace
 * sign (the forearm, from where it leaves her sleeve), lifts her phone and tilts her head, the
 * ring light shines with her (bulbs light up round the ring, then all glow
 * together and fade) and the social icons round her pop. In between the icons
 * float, and she blinks and breathes.
 */
export function useReelsStudio() {
  return usePuppet((q) => {
    const [creator, head, eyes, wave, phone, bulbs, halo, icons] = [
      q("creator"), q("head"), q("eye"), q("arm-wave"), q("arm-phone"), q("bulb"), q("ring-halo"), q("icon"),
    ];

    const show = gsap.timeline({ repeat: -1, delay: 0.6 });
    show.to({}, { duration: 3 }).addLabel("go"); // 3 s rest, then she moves and the light shines

    // ring light: a chase round the ring, then the whole ring glows, then off
    show
      .to(bulbs, { opacity: 1, duration: 0.12, stagger: 0.05, ease: "power1.out" }, "go")
      .to(halo, { opacity: 1, duration: 0.4, ease: "power2.out" }, "go+=0.6")
      .to(bulbs, { opacity: 0.8, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, "go+=0.9")
      .to([...bulbs, ...halo], { opacity: 0, duration: 0.5, ease: "power2.in" }, "go+=1.9");

    // the creator: peace-sign wave, lift the phone, tilt the head, a little bounce; the icons pop
    show
      .to(wave, { rotation: 5, duration: 0.3, ease: "sine.inOut" }, "go")
      .to(wave, { rotation: -3.5, duration: 0.32, ease: "sine.inOut" }, "go+=0.3")
      .to(wave, { rotation: 4.5, duration: 0.32, ease: "sine.inOut" }, "go+=0.62")
      .to(wave, { rotation: -2.5, duration: 0.32, ease: "sine.inOut" }, "go+=0.94")
      .to(wave, { rotation: 0, duration: 0.45, ease: "sine.inOut" }, "go+=1.26")
      .to(phone, { rotation: -5, duration: 0.45, ease: "power2.out" }, "go")
      .to(phone, { rotation: 0, duration: 0.6, ease: "power2.inOut" }, "go+=1.3")
      .to(head, { rotation: 3, duration: 0.45, ease: "sine.inOut" }, "go")
      .to(head, { rotation: -1.5, duration: 0.5, ease: "sine.inOut" }, "go+=0.6")
      .to(head, { rotation: 0, duration: 0.5, ease: "sine.inOut" }, "go+=1.3")
      .to(creator, { yPercent: -0.8, duration: 0.2, ease: "sine.inOut", yoyo: true, repeat: 3 }, "go")
      .to(icons, { scale: 1.14, duration: 0.25, ease: "back.out(3)", stagger: 0.12, yoyo: true, repeat: 1 }, "go+=0.3");

    // the icons drift, each on its own beat
    const floating = icons.map((icon, i) =>
      gsap.to(icon, { yPercent: -0.9, rotation: i % 2 ? 4 : -4, duration: 1.6 + i * 0.35, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.3 })
    );

    const blinking = squashBlink(eyes);

    const breathing = gsap.to(creator, { scaleY: 1.006, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    return [show, ...floating, blinking, breathing];
  });
}

/**
 * Floor 3 · AI creatives. Every 3 seconds the strategist explains his idea:
 * he lifts his pencil hand off the tablet (the forearm, from the elbow) and
 * marks his points with it, tilts his head and talks, while the wall's stars
 * shine. He blinks and breathes all the time, and the sticky notes on the
 * wall flutter gently, each in its own rhythm.
 */
export function useAiCreativesStudio() {
  return usePuppet((q) => {
    const [strategist, head, eyes, forearm, notes, stars, glows] = [
      q("strategist"), q("head"), q("eye"), q("forearm"), q("note"), q("star"), q("star-glow"),
    ];
    const [aiCaret, aiProgress, aiResults] = [q("ai-caret"), q("ai-progress"), q("ai-result")];
    const [agentArm, agentArt, agentEyes, agentAntenna, agentDots] = [q("agent-arm"), q("agent-art"), q("agent-eye"), q("agent-antenna"), q("agent-dot")];

    const show = gsap.timeline({ repeat: -1, delay: 0.6 });
    show.to({}, { duration: 3 }).addLabel("go"); // 3 s rest, then he explains and the stars shine

    // stars: each one swells, turns a little and glows, one after another
    show
      .to(stars, { scale: 1.3, rotation: 12, duration: 0.4, ease: "power2.out", stagger: 0.15 }, "go")
      .to(glows, { opacity: 1, duration: 0.4, ease: "power2.out", stagger: 0.15 }, "go")
      .to(stars, { scale: 1, rotation: 0, duration: 0.6, ease: "power2.inOut", stagger: 0.15 }, "go+=0.55")
      .to(glows, { opacity: 0, duration: 0.6, ease: "power2.in", stagger: 0.15 }, "go+=0.55");

    // his explanation, and the gestures timed to it
    const go = show.labels.go;
    const end = go + 2.3;
    show
      // pencil hand comes up off the tablet (- = up), taps twice on his points, settles back
      .to(forearm, { rotation: -7, duration: 0.5, ease: "power2.out" }, go)
      .to(forearm, { rotation: -3.5, duration: 0.25, ease: "sine.inOut" }, go + 0.7)
      .to(forearm, { rotation: -7, duration: 0.25, ease: "sine.inOut" }, go + 0.95)
      .to(forearm, { rotation: -4, duration: 0.25, ease: "sine.inOut" }, go + 1.3)
      .to(forearm, { rotation: -6, duration: 0.25, ease: "sine.inOut" }, go + 1.55)
      .to(forearm, { rotation: 0, duration: 0.6, ease: "power2.inOut" }, end - 0.1)
      // head: tilts as he starts, turns back the other way mid-sentence, then straight
      .to(head, { rotation: -2.5, duration: 0.5, ease: "sine.inOut" }, go)
      .to(head, { rotation: 1.5, duration: 0.6, ease: "sine.inOut" }, go + 0.8)
      .to(head, { rotation: 0, duration: 0.5, ease: "sine.inOut" }, end - 0.2)
      .to(strategist, { yPercent: -0.4, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 1 }, go + 0.1);

    // sticky notes: a gentle flutter from the top edge where they are stuck
    const flutter = notes.map((note, i) =>
      gsap.fromTo(
        note,
        { rotation: i % 2 ? 1.8 : -1.8, skewX: i % 2 ? -1.2 : 1.2 },
        { rotation: i % 2 ? -1.8 : 1.8, skewX: i % 2 ? 1.2 : -1.2, duration: gsap.utils.random(1.1, 1.5), ease: "sine.inOut", yoyo: true, repeat: -1 }
      ).seek(gsap.utils.random(0, 2)) // each note starts at a different point of its flutter
    );

    const blinking = squashBlink(eyes);
    const breathing = gsap.to(strategist, { scaleY: 1.006, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    // AI at work: the prompt's caret blinks; the generator fills its bar and its results appear one by
    // one, then starts again
    const caretBlink = gsap.to(aiCaret, { opacity: 0, duration: 0.5, ease: "steps(1)", yoyo: true, repeat: -1 });
    const generating = gsap.timeline({ repeat: -1, repeatDelay: 1.2 });
    generating
      .set(aiResults, { opacity: 0, scale: 0.85, transformOrigin: "50% 50%" })
      .fromTo(aiProgress, { scaleX: 0 }, { scaleX: 1, transformOrigin: "0% 50%", duration: 1.8, ease: "power1.inOut" })
      .to(aiResults, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)", stagger: 0.22 })
      .to({}, { duration: 1.6 });
    // the AI agent at its easel: its brush arm dabs away while the artwork builds up layer by layer
    // (then a fresh canvas); its eyes blink, its antenna glows, its status dots type
    const painting = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    painting.set(agentArt, { opacity: 0 });
    agentArt.forEach((layer) => {
      painting
        .to(agentArm, { rotation: -8, transformOrigin: "0% 100%", duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 3 })
        .to(layer, { opacity: 1, duration: 0.4, ease: "power1.out" }, "<+0.3");
    });
    painting.to({}, { duration: 1.4 }).to(agentArt, { opacity: 0, duration: 0.4 });
    const agentBlink = gsap.timeline({ repeat: -1, repeatDelay: 2.6 }).to(agentEyes, { scaleY: 0.15, transformOrigin: "50% 50%", duration: 0.08, yoyo: true, repeat: 1 });
    const antenna = gsap.to(agentAntenna, { opacity: 0.35, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const typingDots = gsap.to(agentDots, { y: -4, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.15, repeat: -1, yoyo: true } });
    return [show, blinking, breathing, ...flutter, caretBlink, generating, painting, agentBlink, antenna, typingDots];
  });
}

/**
 * Floor 4 · Print. The reader reads line by line: his head follows the line
 * while his lips murmur the words, then drops back to the start of the next
 * line; after two lines he snaps the paper straight (the right page flexes).
 * His hands are never quite still, he blinks and breathes. The hanging signs
 * swing gently and light up in their own colour, one after another every 2 s.
 */
export function usePrintStudio() {
  return usePuppet((q) => {
    const [reader, head, eyes, paper, signs, glows, lights, prints] = [
      q("reader"), q("head"), q("eye"), q("paper"), q("sign"), q("sign-glow"), q("sign-light"), q("print-hang"),
    ];

    // reading: two lines, then a snap of the paper and a short pause
    const reading = gsap.timeline({ repeat: -1, delay: 0.4 });
    const readLine = (at: number) => {
      reading.to(head, { xPercent: 0.5, duration: 1.8, ease: "sine.inOut" }, at); // eyes along the line
      reading
        .to(head, { xPercent: -0.5, duration: 0.45, ease: "power2.inOut" }, at + 1.85) // back to the next line
        .to(head, { rotation: 0.8, duration: 0.22, ease: "sine.inOut", yoyo: true, repeat: 1 }, at + 1.85);
    };
    gsap.set(head, { xPercent: -0.5 });
    readLine(0);
    readLine(2.4);
    reading
      .to(paper, { yPercent: -1.2, duration: 0.14, ease: "power2.out" }, 4.9) // snap!
      .to(paper, { yPercent: 0, duration: 0.4, ease: "power2.inOut" }, 5.04)
      .to(reader, { yPercent: -0.3, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 1 }, 4.9) // and a little smile-bob over the top
      .to({}, { duration: 1 }, 5.6); // a moment before the next line

    // hands holding the paper are never perfectly still
    const holding = gsap.fromTo(paper, { rotation: -0.5 }, { rotation: 0.5, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });

    // hanging signs: a gentle swing each, out of step with one another
    const swing = signs.map((sign, i) =>
      gsap.fromTo(
        sign,
        { rotation: i % 2 ? 2.2 : -2.2 },
        { rotation: i % 2 ? -2.2 : 2.2, duration: gsap.utils.random(1.5, 1.9), ease: "sine.inOut", yoyo: true, repeat: -1 }
      ).seek(gsap.utils.random(0, 1.5))
    );

    // the signs light up one by one, one every 2 s (NEW orange, SALE blue, OPEN yellow)
    const shine = gsap.timeline({ repeat: -1, delay: 1 });
    signs.forEach((_, i) => {
      shine
        .to([glows[i], lights[i]], { opacity: 1, duration: 0.35, ease: "power2.out" }, i * 2)
        .to([glows[i], lights[i]], { opacity: 0, duration: 0.7, ease: "power2.in" }, i * 2 + 0.8);
    });
    shine.set({}, {}, signs.length * 2);

    const blinking = squashBlink(eyes);
    const breathing = gsap.to(reader, { scaleY: 1.006, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    // the fresh prints on the drying line sway from their pegs, each on its own beat
    const drying = prints.map((print, i) =>
      gsap.fromTo(print, { rotation: i % 2 ? 1.8 : -1.8 }, { rotation: i % 2 ? -1.8 : 1.8, transformOrigin: "50% 0%", duration: 1.8 + i * 0.25, ease: "sine.inOut", yoyo: true, repeat: -1 })
    );
    return [reading, holding, shine, blinking, breathing, ...drying, ...swing];
  });
}

/**
 * Floor 5 · Radio. The host talks to her listeners in sentences: her free arm
 * comes off her hip (from the shoulder) and marks her words, her head tilts as
 * she speaks, and she pauses between sentences. She blinks and breathes. The
 * acoustic panels sway like curtains in a soft draught, a wave running across
 * the wall, and every 3 seconds the ON AIR sign flickers on and glows red.
 */
export function useRadioStudio() {
  return usePuppet((q) => {
    const [host, head, arm, eyes, panels, glow, light, vu, clockSec, wave, live] = [
      q("host"), q("head"), q("arm"), q("eye"), q("panel"), q("on-air-glow"), q("on-air-light"),
      q("vu"), q("clock-sec"), q("wave"), q("live"),
    ];

    // on air: two sentences with a breath between, then a longer pause
    const talking = gsap.timeline({ repeat: -1, delay: 0.5 });
    const first = 2.4;
    talking
      // her mic hand moves with her words (from the elbow): in to the mic, a beat out, in again
      .to(arm, { rotation: -4, duration: 0.5, ease: "power2.out" }, 0.1)
      .to(arm, { rotation: -1.5, duration: 0.25, ease: "sine.inOut" }, 0.8)
      .to(arm, { rotation: -4, duration: 0.25, ease: "sine.inOut" }, 1.05)
      .to(arm, { rotation: -2, duration: 0.25, ease: "sine.inOut" }, 1.5)
      .to(arm, { rotation: 0, duration: 0.6, ease: "power2.inOut" }, first - 0.2)
      .to(head, { rotation: 1.5, duration: 0.6, ease: "sine.inOut" }, 0)
      .to(head, { rotation: -1, duration: 0.7, ease: "sine.inOut" }, 0.9);
    const secondAt = first + 0.7;
    const second = secondAt + 1.8;
    talking
      .to(head, { rotation: 1, duration: 0.6, ease: "sine.inOut" }, secondAt)
      .to(head, { rotation: 0, duration: 0.6, ease: "sine.inOut" }, second - 0.1)
      .to(arm, { rotation: -2.5, duration: 0.4, ease: "sine.inOut", yoyo: true, repeat: 1 }, secondAt + 0.3)
      .to(host, { yPercent: -0.3, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 1 }, secondAt)
      .to({}, { duration: 1.6 }, second); // listening to the next caller

    // ON AIR: 3 s off, then it flickers on like a neon tube, glows red, and fades
    const onAir = gsap.timeline({ repeat: -1 });
    onAir
      .to({}, { duration: 3 })
      .set([glow, light], { opacity: 0.8 })
      .set([glow, light], { opacity: 0.15 }, "+=0.07")
      .set([glow, light], { opacity: 1 }, "+=0.06")
      .to([glow, light], { opacity: 0, duration: 0.6, ease: "power2.in" }, "+=0.9");

    // acoustic panels: a gentle sway, each a beat after the last
    const sway = gsap.fromTo(
      panels,
      { rotation: -1.3, skewX: 1 },
      { rotation: 1.3, skewX: -1, duration: 1.6, ease: "sine.inOut", stagger: { each: 0.25, yoyo: true, repeat: -1 } }
    );

    // the broadcast desk is live: the console's level meters bounce with her voice, the playout
    // waveform scrolls, the LIVE dot pulses, and the studio clock's seconds hand ticks round
    gsap.set(vu, { transformOrigin: "50% 100%" });
    const meters = vu.map((bar) =>
      gsap.to(bar, { scaleY: () => gsap.utils.random(0.25, 1), duration: 0.14, ease: "power1.out", repeat: -1, repeatRefresh: true, delay: gsap.utils.random(0, 0.2) })
    );
    gsap.set(vu, { scaleY: 0.5, transformOrigin: "50% 100%" }); // (each from its foot)
    const waveform = gsap.fromTo(wave, { x: 0 }, { x: -120, duration: 3, ease: "none", repeat: -1 });
    const pulse = gsap.to(live, { opacity: 0.25, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const ticking = gsap.to(clockSec, { rotation: 360, svgOrigin: "130 318", duration: 60, ease: "steps(60)", repeat: -1 });

    const blinking = squashBlink(eyes);
    const breathing = gsap.to(host, { scaleY: 1.006, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    return [talking, onAir, sway, blinking, breathing, ...meters, waveform, pulse, ticking];
  });
}

/**
 * Floor 6 · Events. The singer sings in phrases: his mouth follows the notes,
 * his free arm opens out to the audience from the shoulder and drifts with the
 * melody, his head sways and lifts on the long notes, and he takes a breath
 * (lips closed) between phrases. He blinks, breathes and sways from the feet.
 * The curtains sway in a soft ripple, and as the lift doors open a shower of
 * confetti falls once and stays on the stage floor.
 */
export function useEventsStage() {
  return usePuppet((q) => {
    const [singer, head, arm, eyes, curtains, confetti] = [
      q("singer"), q("head"), q("arm"), q("eye"), q("curtain"), q("confetti"),
    ];
    const [beams, bulbs] = [q("beam"), q("bulb")];

    // the song: two phrases, each followed by a breath
    const song = gsap.timeline({ repeat: -1, delay: 0.4 });
    const phrase = (at: number, length: number, reach: number) => {
      const end = at + length;
      song
        // the arm rises out to the audience (+ = up), floats on the melody, then settles
        .to(arm, { rotation: reach, duration: 0.9, ease: "sine.inOut" }, at)
        .to(arm, { rotation: reach - 3, duration: 0.7, ease: "sine.inOut" }, at + 1.1)
        .to(arm, { rotation: reach - 1, duration: 0.6, ease: "sine.inOut" }, at + 1.8)
        .to(arm, { rotation: 0, duration: 0.8, ease: "sine.inOut" }, end - 0.3)
        // the head sways with the line and lifts a little into it
        .to(head, { rotation: -1.4, duration: 0.8, ease: "sine.inOut" }, at)
        .to(head, { rotation: 1, duration: 0.9, ease: "sine.inOut" }, at + 1)
        .to(head, { rotation: 0, duration: 0.6, ease: "sine.inOut" }, end - 0.2);
      return end + 0.6;
    };
    // (his welcoming arm opens out further, from the shoulder: + = up)
    const second = phrase(0, 3.4, 5);
    phrase(second, 3, 3.5);

    // the whole figure sways gently to the music, from his feet
    const sway = gsap.fromTo(singer, { rotation: -0.5 }, { rotation: 0.5, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: -1 });

    // curtains: a soft ripple from the top, strip by strip
    const curtainSway = gsap.fromTo(
      curtains,
      { skewX: -0.6 },
      { skewX: 0.6, duration: 2.2, ease: "sine.inOut", stagger: { each: 0.25, yoyo: true, repeat: -1 } }
    );

    // confetti: waits behind the valance, then showers down once as the lift doors
    // open, each piece fluttering down on its own, and stays lying on the stage floor
    gsap.set(confetti, { top: () => `${gsap.utils.random(0.5, 3)}%` });
    const shower = () => {
      confetti.forEach((piece) => {
        const start = gsap.utils.random(0, 1.4); // a gentle shower, not a burst
        const fall = gsap.utils.random(2.4, 3.2);
        gsap
          .timeline({ delay: start })
          .to(piece, { top: `${gsap.utils.random(86, 96)}%`, rotation: `+=${gsap.utils.random(180, 540)}`, duration: fall, ease: "sine.in" }, 0)
          .to(piece, { x: gsap.utils.random(6, 14) * (Math.random() < 0.5 ? -1 : 1), duration: fall / 4, ease: "sine.inOut", yoyo: true, repeat: 3 }, 0)
          .to(piece, { scaleY: -1, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: Math.round(fall / 0.25) - 1 }, 0)
          .to(piece, { scaleY: 0.45, duration: 0.2, ease: "power2.out" }, fall); // lands flat on the floor
      });
    };
    const scene = confetti[0]?.closest('[data-lift="scene"]');
    const doorsOpen = scene?.closest<HTMLElement>("[data-doors]")?.dataset.doors !== "closed";
    if (doorsOpen) shower(); // already standing open (e.g. the lift started on this floor)
    else scene?.addEventListener(LIFT_DOORS_OPEN, shower, { once: true });

    const blinking = squashBlink(eyes);
    const breathing = gsap.to(singer, { scaleY: 1.006, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    // the production: the moving heads sweep their beams, each on its own beat; the gala lights twinkle
    const sweeping = beams.map((b, i) =>
      gsap.fromTo(b, { rotation: i % 2 ? 12 : -12 }, { rotation: i % 2 ? -12 : 12, transformOrigin: "50% 0%", duration: 2.4 + i * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1 })
    );
    const twinkling = bulbs.map((b) =>
      gsap.to(b, { opacity: 0.35, duration: gsap.utils.random(0.5, 1.2), ease: "sine.inOut", yoyo: true, repeat: -1, delay: gsap.utils.random(0, 1.5) })
    );
    return [song, sway, curtainSway, blinking, breathing, ...sweeping, ...twinkling];
  });
}

/**
 * Floor 7 · Artists. She waves hello: the forearm and hand swing from the
 * elbow (the arm follows a little from the shoulder), and she smiles as she
 * waves (a smile, a bright open smile on "hel-lo", then a smile again), with a
 * small head tilt and bounce. Then a pause. She blinks now and then, and the
 * gold star shines every 3 s.
 */
export function useArtistsCarpet() {
  return usePuppet((q) => {
    const [artist, head, eyes, forearm, star, glow, gleam] = [
      q("artist"), q("head"), q("eye"), q("forearm"), q("star"), q("star-glow"), q("star-gleam"),
    ];
    const flashes = q("paparazzi");

    // hello: smile, wave, "hel-lo", smile on, then back to rest
    const hello = gsap.timeline({ repeat: -1, delay: 0.6, repeatDelay: 2.2 });
    hello
      .to(forearm, { rotation: -12, duration: 0.3, ease: "sine.inOut" }, 0.15)
      .to(forearm, { rotation: 10, duration: 0.32, ease: "sine.inOut" }, 0.45)
      .to(forearm, { rotation: -10, duration: 0.32, ease: "sine.inOut" }, 0.77)
      .to(forearm, { rotation: 8, duration: 0.32, ease: "sine.inOut" }, 1.09)
      .to(forearm, { rotation: -6, duration: 0.3, ease: "sine.inOut" }, 1.41)
      .to(forearm, { rotation: 0, duration: 0.35, ease: "sine.out" }, 1.71)
      .to(head, { rotation: 2, duration: 0.5, ease: "sine.inOut" }, 0.1)
      .to(head, { rotation: 0, duration: 0.6, ease: "sine.inOut" }, 1.9)
      .to(artist, { yPercent: -0.35, duration: 0.22, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0.4);

    // the star: 3 s rest, then a warm glow, a little swell and a gleam across it
    const shine = gsap.timeline({ repeat: -1 });
    shine
      .to({}, { duration: 3 })
      .addLabel("shine")
      .to(glow, { opacity: 1, duration: 0.4, ease: "power2.out" }, "shine")
      .to(star, { scale: 1.06, duration: 0.4, ease: "power2.out" }, "shine")
      .fromTo(gleam, { left: "-40%", opacity: 1 }, { left: "110%", duration: 0.8, ease: "power1.inOut", immediateRender: false }, "shine+=0.1")
      .to(star, { scale: 1, duration: 0.6, ease: "power2.inOut" }, "shine+=0.6")
      .to(glow, { opacity: 0, duration: 0.7, ease: "power2.in" }, "shine+=0.6");

    const blinking = squashBlink(eyes);
    const breathing = gsap.to(artist, { scaleY: 1.006, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    // the press: camera flashes pop here and there, a quick burst at a time
    const press = flashes.map((f) =>
      gsap.timeline({ repeat: -1, delay: gsap.utils.random(0, 3), repeatDelay: gsap.utils.random(1.4, 3.6) })
        .fromTo(f, { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.08, ease: "power4.out" })
        .to(f, { opacity: 0, scale: 1.25, duration: 0.35, ease: "power2.in" })
    );
    return [hello, shine, blinking, breathing, ...press];
  });
}

/**
 * Floor 8 · Digital. Every 3 seconds the strategist explains: her hand lifts
 * off the laptop (forearm from the elbow) and marks her points, she talks and
 * tilts her head, and the heart and star badges shine. Behind her the chart
 * keeps growing: the trend line draws up to its arrow while each bar rises as
 * the line reaches it, then it glows, dips and grows again. She blinks and breathes.
 */
export function useDigitalGrowth() {
  return usePuppet((q) => {
    const [strategist, head, eyes, forearm, bars, trend, trendGlow, badges, badgeGlows, gleams] = [
      q("strategist"), q("head"), q("eye"), q("forearm"),
      q("bar"), q("trend"), q("trend-glow"), q("badge"), q("badge-glow"), q("badge-gleam"),
    ];
    const [caret, donut, notifs] = [q("caret"), q("donut"), q("notif")];

    const show = gsap.timeline({ repeat: -1, delay: 0.6 });
    show.to({}, { duration: 3 }).addLabel("go");
    const go = show.labels.go;

    // the chart keeps growing, on its own loop: the trend line draws up to its arrow
    // and each bar rises as the line reaches it, together; the arrow glows at the
    // top, then the chart dips and grows again
    const DRAW = 2.6;
    const BAR_LEFTS = [7.56, 21.94, 36.31, 50.68, 65.05, 79.43]; // % of the board, as in the component
    gsap.set(bars, { scaleY: 0.06 });
    gsap.set(trend, { clipPath: "inset(0% 100% 0% 0%)" });
    const chart = gsap.timeline({ repeat: -1, delay: 0.3 });
    chart.to(trend, { clipPath: "inset(0% 0% 0% 0%)", duration: DRAW, ease: "none" }, 0);
    bars.forEach((bar, i) => chart.to(bar, { scaleY: 1, duration: 0.55, ease: "back.out(1.5)" }, (DRAW * BAR_LEFTS[i]) / 100));
    chart
      .to(trendGlow, { opacity: 1, duration: 0.3, ease: "power2.out" }, DRAW - 0.1)
      .to(trendGlow, { opacity: 0.35, duration: 0.35, ease: "sine.inOut", yoyo: true, repeat: 1 }, DRAW + 0.2)
      .to(trendGlow, { opacity: 0, duration: 0.4, ease: "power2.in" }, DRAW + 1)
      .to(bars, { scaleY: 0.06, duration: 0.35, ease: "power2.in" }, DRAW + 1.5)
      .to(trend, { clipPath: "inset(0% 100% 0% 0%)", duration: 0.35, ease: "power2.in" }, DRAW + 1.5)
      .to({}, { duration: 0.15 });

    // heart, then star: glow, swell, gleam
    badges.forEach((badge, i) => {
      const at = go + 0.2 + i * 0.35;
      show
        .to(badgeGlows[i], { opacity: 1, duration: 0.35, ease: "power2.out" }, at)
        .to(badge, { scale: 1.12, duration: 0.35, ease: "power2.out" }, at)
        .fromTo(gleams[i], { left: "-50%", opacity: 1 }, { left: "110%", duration: 0.6, ease: "power1.inOut", immediateRender: false }, at + 0.1)
        .to(badge, { scale: 1, duration: 0.5, ease: "power2.inOut" }, at + 0.55)
        .to(badgeGlows[i], { opacity: 0, duration: 0.6, ease: "power2.in" }, at + 0.55);
    });

    // the strategist explains: her presenting hand lifts towards the tablet (- = up), a few beats, head tilts
    const end = go + 2.2;
    show
      .to(forearm, { rotation: -6, duration: 0.5, ease: "power2.out" }, go)
      .to(forearm, { rotation: -3, duration: 0.25, ease: "sine.inOut" }, go + 0.7)
      .to(forearm, { rotation: -6, duration: 0.25, ease: "sine.inOut" }, go + 0.95)
      .to(forearm, { rotation: -3.5, duration: 0.25, ease: "sine.inOut" }, go + 1.35)
      .to(forearm, { rotation: -5, duration: 0.25, ease: "sine.inOut" }, go + 1.6)
      .to(forearm, { rotation: 0, duration: 0.6, ease: "power2.inOut" }, end - 0.1)
      .to(head, { rotation: -2, duration: 0.5, ease: "sine.inOut" }, go)
      .to(head, { rotation: 1.5, duration: 0.6, ease: "sine.inOut" }, go + 0.8)
      .to(head, { rotation: 0, duration: 0.5, ease: "sine.inOut" }, end - 0.2)
      .to(strategist, { yPercent: -0.4, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 1 }, go + 0.1);

    const blinking = squashBlink(eyes);
    const breathing = gsap.to(strategist, { scaleY: 1.006, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    // the wall: the search caret blinks, the reach donut draws itself round, and reactions and
    // a lead float up off the phone one after another
    const typing = gsap.to(caret, { opacity: 0, duration: 0.5, ease: "steps(1)", yoyo: true, repeat: -1 });
    const reach = gsap.fromTo(donut, { strokeDashoffset: 260 }, { strokeDashoffset: 0, duration: 1.8, ease: "power2.out", repeat: -1, repeatDelay: 2.4 });
    const engagement = gsap.timeline({ repeat: -1 });
    notifs.forEach((n, i) => {
      engagement.fromTo(n, { y: 14, opacity: 0, scale: 0.8 }, { y: -18, opacity: 1, scale: 1, transformOrigin: "50% 50%", duration: 0.7, ease: "back.out(2)" }, i * 0.9)
        .to(n, { y: -36, opacity: 0, duration: 0.6, ease: "power1.in" }, i * 0.9 + 1.4);
    });
    return [show, chart, blinking, breathing, ...tabletVideo(q), typing, reach, engagement];
  });
}

/**
 * The reel on floor 8's tablet: four scenes of 2.4 s each, cross-fading — a post
 * collecting likes, an arrow landing on its target, bars and a trend rising to
 * "+240%", visitors dropping through a funnel into a lead — with the progress
 * bar running under them and the REC light blinking.
 */
function tabletVideo(q: PartQuery) {
  const [scenes, rec, progress, likes, hearts, ring, arrow, bars, trend, stat, dots, lead] = [
    q("vid-scene"), q("vid-rec"), q("vid-progress"), q("vid-likes"), q("vid-heart"), q("vid-ring"),
    q("vid-arrow"), q("vid-bar"), q("vid-trend"), q("vid-stat"), q("vid-dot"), q("vid-lead"),
  ];
  if (scenes.length < 4) return [];
  const SCENE = 2.4;
  const LOOP = SCENE * scenes.length;

  gsap.set([likes, progress], { scaleX: 0, transformOrigin: "0% 50%" });
  gsap.set(bars, { scaleY: 0.1, transformOrigin: "50% 100%" });
  gsap.set([ring, lead, stat], { transformOrigin: "50% 50%" });

  const video = gsap.timeline({ repeat: -1 });
  video.fromTo(progress, { scaleX: 0 }, { scaleX: 1, duration: LOOP, ease: "none" }, 0);
  scenes.forEach((scene, i) => {
    const at = i * SCENE;
    if (i > 0) video.fromTo(scene, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" }, at);
    video.to(scene, { opacity: 0, duration: 0.3, ease: "power1.in" }, at + SCENE - 0.3);
  });
  video.set(scenes[0], { opacity: 1 }, LOOP); // the loop starts on the post again

  // 1 · the likes bar fills and hearts float up off the post
  video
    .fromTo(likes, { scaleX: 0.08 }, { scaleX: 1, duration: 1.6, ease: "power2.out" }, 0.2)
    .fromTo(hearts, { y: 0, opacity: 0, scale: 0.6 }, { y: -46, opacity: 1, scale: 1, duration: 0.9, ease: "power1.out", stagger: 0.3 }, 0.3)
    .to(hearts, { opacity: 0, duration: 0.4, stagger: 0.3 }, 1.0);

  // 2 · the arrow flies in and the target pulses
  const t2 = SCENE;
  video
    .fromTo(arrow, { x: 34, y: -34, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.45, ease: "power3.in" }, t2 + 0.35)
    .fromTo(ring, { scale: 1 }, { scale: 1.08, duration: 0.18, ease: "power2.out", yoyo: true, repeat: 3 }, t2 + 0.8)
    .fromTo(arrow, { rotation: 0, svgOrigin: "60 88" }, { rotation: 3, duration: 0.08, yoyo: true, repeat: 5, ease: "sine.inOut" }, t2 + 0.8);

  // 3 · bars rise one by one, the trend draws, the number pops
  const t3 = SCENE * 2;
  video
    .fromTo(bars, { scaleY: 0.1 }, { scaleY: 1, duration: 0.5, ease: "back.out(1.6)", stagger: 0.15 }, t3 + 0.25)
    .fromTo(trend, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1, ease: "power1.inOut" }, t3 + 0.4)
    .fromTo(stat, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2.2)" }, t3 + 1.2);

  // 4 · visitors drop through the funnel, the lead pops
  const t4 = SCENE * 3;
  video
    .fromTo(dots, { y: 0, opacity: 0 }, { y: 0, opacity: 1, duration: 0.15, stagger: 0.18 }, t4 + 0.2)
    .to(dots, { y: 90, x: (i: number, el: SVGCircleElement) => 60 - Number(el.getAttribute("cx")), duration: 0.75, ease: "power2.in", stagger: 0.18 }, t4 + 0.3)
    .to(dots, { opacity: 0, duration: 0.1, stagger: 0.18 }, t4 + 0.95)
    .fromTo(lead, { scale: 1 }, { scale: 1.14, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 3 }, t4 + 1.2);

  const recBlink = gsap.to(rec, { opacity: 0.25, duration: 0.6, ease: "steps(1)", yoyo: true, repeat: -1 });
  return [video, recBlink];
}
