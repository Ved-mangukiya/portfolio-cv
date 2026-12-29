import { useEffect, useRef, useState } from "react";
import { skills } from "../../config/portfolioData";
import { ActionIcon } from "../icons/TechIcons";
import { HairlineDraw } from "../scene/CinemaMotion";

const STEPS = [
  {
    num: "01",
    title: { en: "Frame the Brief", gu: "કામ સમજવું" },
    body: {
      en: "Identify what actually needs to happen — edge cases, real users, screen sizes, and constraints before touching a single pixel or spreadsheet.",
      gu: "કોઈપણ ડિઝાઇન કે શીટ શરૂ કરતાં પહેલાં હેતુ, યુઝર્સ, એજ-કેસ અને સાઇઝની મર્યાદાઓ સ્પષ્ટ કરી લઉં છું.",
    },
  },
  {
    num: "02",
    title: { en: "Structure the System", gu: "સિસ્ટમ બનાવવી" },
    body: {
      en: "Set the grid, naming convention, formulas, or test checklist first so the work stays repeatable with zero chaos later.",
      gu: "ગ્રિડ, ફાઇલ નામો, ફોર્મ્યુલા કે ટેસ્ટ ચેકલિસ્ટ પહેલાં નક્કી કરું છું જેથી કામ વ્યવસ્થિત અને ઝડપી રહે.",
    },
  },
  {
    num: "03",
    title: { en: "Build & Art-Direct", gu: "બિલ્ડ અને ડિઝાઇન" },
    body: {
      en: "Execute cleanly using modern tools — Excel, Canva, HTML/CSS/JS, React, AI IDEs, and 60fps editors — keeping typography and motion purposeful.",
      gu: "Excel, Canva, HTML/CSS/JS, React, AI એડિટર્સ અને 60fps એડિટિંગથી સાફ અને અસરકારક આઉટપુટ તૈયાર કરું છું.",
    },
  },
  {
    num: "04",
    title: { en: "Inspect (QA Pass)", gu: "QA ચેકિંગ" },
    body: {
      en: "Every build, brochure, sheet, and reel gets a dedicated manual QA sweep: overflow checks, formula audits, reproduction steps, mobile viewport testing.",
      gu: "દરેક ફાઇલ, બ્રોશર, શીટ કે વિડિયો મોકલતા પહેલાં જાતે ચેક કરું છું — લેઆઉટ, ફોર્મ્યુલા અને મોબાઇલ વ્યૂ.",
    },
  },
  {
    num: "05",
    title: { en: "Ship Cleanly", gu: "ક્લીન ડિલિવરી" },
    body: {
      en: "Deliver organized files, clear handoff notes, and reproducible reports ready to use immediately with zero rework.",
      gu: "વ્યવસ્થિત ફોલ્ડર, સ્પષ્ટ નોટ્સ અને સીધા વાપરી શકાય તેવી ફાઇલ્સ સમયસર સોંપું છું.",
    },
  },
];

/**
 * Scene 05 — "Process & Capabilities" (Archival Bone Paper).
 * Sticky monumental serif numeral updating via IntersectionObserver + ruled capabilities ledger.
 */
export function ProcessScene({ lang }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const refs = useRef([]);
  const isGu = lang === "gu";

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-step"));
            if (!Number.isNaN(idx)) setActiveIdx(idx);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="scene scene--paper process-scene" id="skills">
      <div className="wrap">
        <div className="scene-kicker">
          <span className="idx">04</span>
          <span className="rule-short" aria-hidden="true" />
          <span>{isGu ? "પ્રોસેસ અને સ્કિલ્સ" : "PROCESS & CAPABILITIES"}</span>
        </div>

        <h2 className="display-lg">
          {isGu ? (
            <>
              કેવી રીતે <em>ચેક</em> અને બિલ્ડ કરું છું.
            </>
          ) : (
            <>
              How I inspect <em>&amp; build.</em>
            </>
          )}
        </h2>

        <HairlineDraw />

        <div className="process-grid">
          <div className="process-pin" aria-hidden="true">
            <span className="process-pin__num tabular">{STEPS[activeIdx].num}</span>
            <span className="process-pin__label">{STEPS[activeIdx].title[lang]}</span>
          </div>

          <ol className="process-steps">
            {STEPS.map((s, i) => (
              <li
                key={s.num}
                data-step={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                className={`process-step ${activeIdx === i ? "is-active" : ""}`}
              >
                <span className="process-step__num tabular">{s.num}</span>
                <div>
                  <h3>{s.title[lang]}</h3>
                  <p>{s.body[lang]}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <HairlineDraw />

        {/* HAIRLINE-RULED CAPABILITIES INDEX (ZERO CARDS) */}
        <div className="caps-ledger" id="skills-grid">
          {skills.map((skill, idx) => (
            <article key={skill.id} className="caps-entry">
              <div className="caps-entry__head">
                <span className="caps-entry__idx tabular">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="caps-entry__icon">
                  <ActionIcon name={skill.icon} size={16} />
                </span>
                <h3>{skill.title[lang]}</h3>
              </div>
              <ul className="caps-entry__list">
                {skill.items.map((item) => (
                  <li key={item.en}>{item[lang]}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
