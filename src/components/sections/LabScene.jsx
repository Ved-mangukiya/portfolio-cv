import { Suspense, lazy } from "react";
import { asset, links, webScreens } from "../../config/portfolioData";
import { ActionIcon } from "../icons/TechIcons";
import { HairlineDraw, ScrollBrowser3D } from "../scene/CinemaMotion";
import { playHover, playModalOpen } from "../../utils/feedbackEngine";

const GithubShowcase = lazy(() =>
  import("./GithubShowcase").then((m) => ({ default: m.GithubShowcase }))
);

/**
 * Scene 06 — "Software & Laboratory" (Warm Stone Paper #EAE6DE).
 * Editorial showcase of Docs Formify + real 6-screen strip + live GitHub archive.
 */
export function LabScene({ lang, onOpenDemo, onOpenScreens }) {
  const isGu = lang === "gu";

  return (
    <section className="scene scene--stone lab-scene" id="projects">
      <div className="wrap">
        <div className="scene-kicker">
          <span className="idx">05</span>
          <span className="rule-short" aria-hidden="true" />
          <span>{isGu ? "સોફ્ટવેર અને ઓપન-સોર્સ" : "UTILITIES & LABORATORY"}</span>
        </div>

        <h2 className="display-lg">
          {isGu ? (
            <>
              લાઇવ ટૂલ્સ અને <em>ઓપન કોડ.</em>
            </>
          ) : (
            <>
              Built utilities &amp; <em>open code.</em>
            </>
          )}
        </h2>

        <HairlineDraw />

        <div className="lab-feature">
          <div className="lab-feature__copy">
            <span className="lab-tag">
              <i className="dot-vermilion" aria-hidden="true" />
              {isGu ? "લાઇવ પ્રોડક્ટ · VERCEL" : "LIVE UTILITY · VERCEL"}
            </span>
            <h3>Docs Formify</h3>
            <p>
              {isGu
                ? "સ્ટુડન્ટ્સ અને ઓફિસ/સાયબર ડેસ્ક માટે ફાસ્ટ બ્રાઉઝર ટૂલ — 2,000+ ફોર્મ ગાઇડ્સ, ચોક્કસ KB સાઇઝ મુજબ ફોટો/સહી રિસાઇઝ અને સીધું બ્રાઉઝરમાં PDF કમ્પ્રેશન."
                : "A fast browser-based document utility for students and office desks. Pairs 2,000+ official form links with in-browser photo/signature KB resizing and local PDF compression — zero server uploads."}
            </p>
            <ul className="lab-bullets">
              <li>{isGu ? "2,000+ ફોર્મ ગાઇડ્સ અને ઓફિશિયલ લિંક્સ" : "2,000+ application forms and official portal links"}</li>
              <li>{isGu ? "ચોક્કસ KB લિમિટ મુજબ ફોટો/સહી રિસાઇઝ" : "Exact KB-limit photo and signature resizing"}</li>
              <li>{isGu ? "લોકલ PDF કમ્પ્રેશન — સીધું બ્રાઉઝરમાં" : "Fast local PDF compression inside the browser"}</li>
            </ul>
            <div className="lab-actions">
              <a
                href={links.docsFormify}
                target="_blank"
                rel="noopener"
                className="btn-solid"
                data-cursor="Visit"
                onPointerEnter={playHover}
              >
                <span>{isGu ? "લાઇવ સાઇટ ખોલો" : "Open live utility"}</span>
                <ActionIcon name="arrow" size={14} />
              </a>
              <button
                type="button"
                className="btn-outline"
                data-cursor="Play"
                onPointerEnter={playHover}
                onClick={() => {
                  playModalOpen();
                  onOpenDemo();
                }}
              >
                <ActionIcon name="play" size={14} />
                <span>{isGu ? "ડેમો જુઓ" : "Watch walkthrough"}</span>
              </button>
            </div>
          </div>

          <ScrollBrowser3D className="lab-feature__stage">
            <figure className="browser-plate">
              <div className="browser-plate__bar" aria-hidden="true">
                <span />
                <span />
                <span />
                <em>docs-formify.vercel.app</em>
              </div>
              <img
                src={asset("portfolio/design/web-page-001-1400.webp")}
                width="800"
                height="523"
                alt="Docs Formify live browser utility interface"
                loading="lazy"
              />
            </figure>
          </ScrollBrowser3D>
        </div>

        <div className="screens-strip-head">
          <span>{isGu ? "એપની છ સ્ક્રીન્સ" : "Six interface frames"}</span>
          <span className="muted-sm">{isGu ? "ઝૂમ જોવા ક્લિક કરો" : "Select any frame to inspect"}</span>
        </div>

        <div className="screens-strip">
          {webScreens.map((screen, idx) => (
            <button
              key={screen.id}
              type="button"
              className="strip-frame"
              data-cursor="Inspect"
              onPointerEnter={playHover}
              onClick={() => onOpenScreens(idx)}
            >
              <img
                src={asset(screen.thumb)}
                alt={screen.alt[lang]}
                width="700"
                height="458"
                loading="lazy"
              />
              <span className="tabular" aria-hidden="true">{String(idx + 1).padStart(2, "0")}</span>
            </button>
          ))}
        </div>

        <HairlineDraw />

        <Suspense fallback={<div className="gh-loading">Loading GitHub archive…</div>}>
          <GithubShowcase lang={lang} />
        </Suspense>
      </div>
    </section>
  );
}
