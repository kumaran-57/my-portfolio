"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { SITE_CONFIG } from "@/data/site";
import { WELCOME_REPLAY } from "@/lib/welcome";

const welcomeQuote = "Reality is built on patterns. Curiosity is how we rewrite them.";
const welcomeRoles = "AI Engineer · ML Engineer · Full Stack Developer";
const glyphs = "01アイウエオカキクケコ";
const glyphDuration = 135;
const nameStart = 80;
const namePace = 25;
const quoteStart = nameStart + SITE_CONFIG.ownerName.length * namePace + 60;
const quotePace = 22;
const rolesStart = quoteStart + welcomeQuote.length * quotePace - 160;
const rolesPace = 17;
const typingDuration = rolesStart + welcomeRoles.length * rolesPace + glyphDuration;
const holdDuration = 430;
const showDuration = typingDuration + holdDuration;
const exitDuration = 620;

function WelcomeText({ text, start, pace, final = false }: { text: string; start: number; pace: number; final?: boolean }) {
  let offset = 0;
  return text.split(" ").map((word) => {
    const index = offset;
    offset += word.length + 1;
    return <span key={index} className="welcome-quote-word">
      {[...word].map((character, position) => (
        <span key={position} className="welcome-character" data-letter={character} data-glyph={glyphs[(index + position) % glyphs.length]}
          data-welcome-last={final && index + position === text.length - 1 ? "" : undefined}
          style={{ "--glyph-delay": `${start + (index + position) * pace}ms`, "--glyph-duration": `${glyphDuration}ms` } as CSSProperties}>
          {character}
        </span>
      ))}
      {" "}
    </span>;
  });
}

export function WelcomeScreen() {
  const welcomeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    let typingTimer = 0;
    let exitTimer = 0;
    let finishTimer = 0;
    let run = 0;
    function clearTimers() {
      window.clearTimeout(typingTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(finishTimer);
    }
    function play() {
      clearTimers();
      const generation = ++run;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        delete root.dataset.welcome;
        return;
      }
      root.dataset.welcome = "show";
      function settle() {
        if (generation !== run || root.dataset.welcome !== "show") return;
        window.clearTimeout(typingTimer);
        root.dataset.welcome = "hold";
        exitTimer = window.setTimeout(() => { root.dataset.welcome = "exit"; }, holdDuration);
        finishTimer = window.setTimeout(() => { delete root.dataset.welcome; }, holdDuration + exitDuration);
      }

      // Let the actual last character finish before starting the hold.
      const last = welcomeRef.current?.querySelector("[data-welcome-last]");
      const animations = last?.getAnimations?.() ?? [];
      if (animations.length) {
        void Promise.allSettled(animations.map((animation) => animation.finished)).then(settle);
        typingTimer = window.setTimeout(settle, typingDuration + 1200);
      } else {
        typingTimer = window.setTimeout(settle, typingDuration);
      }
    }
    if (root.dataset.welcome === "show") play();
    window.addEventListener(WELCOME_REPLAY, play);
    return () => {
      run += 1;
      clearTimers();
      window.removeEventListener(WELCOME_REPLAY, play);
    };
  }, []);

  return <div ref={welcomeRef} className="portfolio-welcome" aria-hidden="true" data-no-slice style={{ "--welcome-show-duration": `${showDuration}ms`, "--welcome-exit-duration": `${exitDuration}ms` } as CSSProperties}>
    <Image src={SITE_CONFIG.logo} width={70} height={70} alt="" />
    <h2 className="welcome-name" aria-label={SITE_CONFIG.ownerName}><WelcomeText text={SITE_CONFIG.ownerName} start={nameStart} pace={namePace} /></h2>
    <p className="welcome-quote" aria-label={welcomeQuote}><WelcomeText text={welcomeQuote} start={quoteStart} pace={quotePace} /></p>
    <p className="welcome-roles" aria-label={welcomeRoles}><WelcomeText text={welcomeRoles} start={rolesStart} pace={rolesPace} final /></p>
    <span className="welcome-progress" />
  </div>;
}
