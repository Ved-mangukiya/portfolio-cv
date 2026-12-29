import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { asset, education, experience, getDaysSinceStart } from "../../config/portfolioData";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";
import { ActionIcon } from "../icons/TechIcons";
import { ClipWipeReveal, HairlineDraw, HorizontalDriftType } from "../scene/CinemaMotion";
import { playHover, playTap } from "../../utils/feedbackEngine";

/**
 * Scene 02 — "Two Parallel Tracks" (Archival Bone Paper).
 * Full-width editorial spread pairing Invica Infotech (QA Tester since 16 Dec 2026)
 * side-by-side with FY BBA at SSASIT under GTU (official GTU logo ONLY — NO college logo).
 */
export function DualTrackScene({ lang }) {
  const ref = useRef(null);
  const { reduceMotion, isMobile } = usePerformanceTier();
  const invica = experience[0];
  const bba = education.find((e) => e.id === "bba");
  const isGu = lang === "gu";
  const dayCount = getDaysSinceStart(invica.startDate);
  const dayText =
    dayCount >= 1
      ? isGu
        ? `દિવસ ${dayCount}`
        : `DAY ${String(dayCount).padStart(2, "0")}`
      : isGu
      ? "16 ડિસે 2026"
      : "DEC 16";

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 85%", "end 45%"],
  });
  const spineScale = useSpring(scrollYProgress, { stiffness: 160, damping: 30 });
  const trackY = useTransform(scrollYProgress, [0, 1], [16, -12]);

  return (
    <section className="scene scene--paper track-scene" id="journey" ref={ref}>
      <HorizontalDriftType text="WORK / STUDY" direction={1} />

      <div className="wrap">
        <div className="scene-kicker">
          <span className="idx">01</span>
          <span className="rule-short" aria-hidden="true" />
          <span>{isGu ? "હાલનો અધ્યાય · 2026" : "CURRENT CHAPTER · 2026"}</span>
        </div>

        <div className="track-intro">
          <h2 className="display-lg">
            {isGu ? (
              <>
                બે સમાંતર <em>ટ્રેક.</em>
              </>
            ) : (
              <>
                Two parallel <em>tracks.</em>
              </>
            )}
          </h2>
          <p className="editorial-lead">
            {isGu
              ? "સુરતમાં Invica Infotech ખાતે QA ટેસ્ટર તરીકે સોફ્ટવેર ક્વોલિટીનું કામ — અને સાથે ગુજરાત ટેક્નોલોજીકલ યુનિવર્સિટી (GTU) હેઠળ FY BBA નો અભ્યાસ."
              : "Working on real software quality at Invica Infotech by day while pursuing my FY BBA degree under Gujarat Technological University side-by-side."}
          </p>
        </div>

        <HairlineDraw />

        <div className="track-spread">
          {/* TRACK A — INVICA INFOTECH */}
          <motion.article
            className="track-col"
            style={reduceMotion || isMobile ? undefined : { y: trackY }}
          >
            <div className="track-col__meta">
              <span className="track-tag">{isGu ? "A / ઇન્ડસ્ટ્રી" : "A / INDUSTRY"}</span>
              <span className="track-live">
                <i className="dot-vermilion" aria-hidden="true" />
                {dayText} · {isGu ? "ચાલુ" : "ACTIVE"}
              </span>
            </div>

            <ClipWipeReveal direction="left" className="track-mark-wrap">
              <a
                href={invica.website}
                target="_blank"
                rel="noopener"
                className="track-logo track-logo--invica"
                aria-label="Invica Infotech, Surat — official website"
                data-cursor="Visit"
                onPointerEnter={playHover}
              >
                <img
                  src={asset(invica.logo)}
                  alt="Invica Infotech official logo"
                  width="54"
                  height="54"
                  loading="eager"
                />
                <span className="track-invica-word">
                  <strong>Invica</strong>
                  <span>INFOTECH · SURAT</span>
                </span>
              </a>
            </ClipWipeReveal>

            <h3 className="track-role">{invica.role[lang]}</h3>
            <p className="track-sub">
              {invica.companyTagline[lang]} · <strong>{invica.startLabel[lang]}</strong> –{" "}
              {isGu ? "ચાલુ" : "Present"}
            </p>

            <p className="track-body">{invica.summary[lang]}</p>

            <dl className="track-specs">
              <div>
                <dt>{isGu ? "પ્રથમ દિવસ" : "First Day"}</dt>
                <dd>{invica.startLabel[lang]}</dd>
              </div>
              <div>
                <dt>{isGu ? "સ્થળ" : "Office"}</dt>
                <dd>Silver Business Point, Uttran, Surat</dd>
              </div>
              <div>
                <dt>{isGu ? "કામનું ફોકસ" : "Focus"}</dt>
                <dd>{invica.focusTags.map((t) => t[lang]).join(" · ")}</dd>
              </div>
            </dl>

            <a
              href={invica.website}
              target="_blank"
              rel="noopener"
              className="ink-link"
              data-cursor="Visit"
              onClick={playTap}
              onPointerEnter={playHover}
            >
              <span>{isGu ? "invicainfotech.com જુઓ" : "invicainfotech.com"}</span>
              <ActionIcon name="arrow" size={14} />
            </a>
          </motion.article>

          {/* CENTER SCROLL-DRAWN VERMILION CALIPER */}
          <div className="track-caliper" aria-hidden="true">
            <motion.span
              className="track-caliper__line"
              style={reduceMotion ? { scaleY: 1 } : { scaleY: spineScale }}
            />
          </div>

          {/* TRACK B — FY BBA @ SSASIT · GTU (OFFICIAL GTU LOGO ONLY — NO COLLEGE LOGO) */}
          <motion.article
            className="track-col"
            style={reduceMotion || isMobile ? undefined : { y: trackY }}
          >
            <div className="track-col__meta">
              <span className="track-tag">{isGu ? "B / અભ્યાસ" : "B / ACADEMICS"}</span>
              <span className="track-period">2026 — 2030</span>
            </div>

            <ClipWipeReveal direction="right" delay={0.08} className="track-mark-wrap">
              <a
                href={bba.universityUrl}
                target="_blank"
                rel="noopener"
                className="track-logo track-logo--gtu"
                aria-label="Gujarat Technological University official website"
                data-cursor="Visit"
                onPointerEnter={playHover}
              >
                <img
                  src={asset(bba.universityLockup)}
                  alt="Gujarat Technological University (GTU) official logo"
                  width="260"
                  height="104"
                  loading="eager"
                />
              </a>
            </ClipWipeReveal>

            <h3 className="track-role">{bba.degree[lang]}</h3>
            <p className="track-sub">
              {bba.detail[lang]}
            </p>

            <p className="track-body">
              {isGu
                ? "Invica Infotech ની QA જોબ સાથે SSASIT, સુરત ખાતે FY BBA નો અભ્યાસ — ગુજરાત ટેક્નોલોજીકલ યુનિવર્સિટી (GTU), અમદાવાદ સંલગ્ન. પૂરું સ્કૂલિંગ ઇંગ્લિશ મીડિયમમાં 95.31 PR સાથે."
                : "Pursuing my first year of BBA at SSASIT, Surat — affiliated with Gujarat Technological University (GTU), Ahmedabad — side-by-side with software QA work at Invica Infotech. Full schooling completed in English medium."}
            </p>

            <dl className="track-specs">
              <div>
                <dt>{isGu ? "કોલેજ" : "Institute"}</dt>
                <dd>SSASIT, Surat</dd>
              </div>
              <div>
                <dt>{isGu ? "યુનિવર્સિટી" : "University"}</dt>
                <dd>Gujarat Technological University (Estd. 2007)</dd>
              </div>
              <div>
                <dt>{isGu ? "12th કોમર્સ" : "12th Commerce"}</dt>
                <dd>GSEB · 95.31 Percentile Rank (English Medium)</dd>
              </div>
            </dl>

            <a
              href={bba.universityUrl}
              target="_blank"
              rel="noopener"
              className="ink-link"
              data-cursor="Visit"
              onClick={playTap}
              onPointerEnter={playHover}
            >
              <span>{isGu ? "gtu.ac.in જુઓ" : "gtu.ac.in"}</span>
              <ActionIcon name="arrow" size={14} />
            </a>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
