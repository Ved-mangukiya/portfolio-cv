import { createContext, useContext } from "react";

/**
 * What every act needs to know, and everything it can ask the site to do.
 *
 *   lang        "en" | "gu"
 *   t           (en, gu) => the string for the current language
 *   lamp        "auto" | "beam" | "full"   auto: beam in the hero and epilogue, full light on the work
 *   toggleLamp  ()
 *   tier        { isTouch, isMobile, reduceMotion, gpu }   gpu: "hardware" | "software", null for a moment at the start
 *   dayCount    inclusive days since 16 Dec 2026
 *
 *   openPost(id)        lightbox for one of the 50 designs
 *   openVault(filter)   "all" | "flagship" | "vault" | "client" | a discipline
 *   openReel(id)        screening modal for a video
 *   openScreens(index)  Docs Formify interface screens
 *   copyEmail() print() goTo("#work")
 *   playExperience()    movie mode: the site plays itself. `playing` is true while it does.
 */
export const StageContext = createContext(null);

export function useStage() {
  const stage = useContext(StageContext);
  if (!stage) throw new Error("useStage needs a StageContext provider above it");
  return stage;
}

/** The film's running order. Times come from the storyboard; the ruler and the slates both read them. */
export const ACTS = [
  { id: "top", act: "Act I", title: { en: "The opening frame", gu: "પહેલી ફ્રેમ" }, start: 8, tone: "dark" },
  { id: "journey", act: "Act II", title: { en: "Two parallel worlds", gu: "સાથે ચાલતી બે દુનિયા" }, start: 24, tone: "paper" },
  { id: "about", act: "Act III", title: { en: "The craft and its instruments", gu: "હુન્નર અને એનાં સાધનો" }, start: 40, tone: "paper" },
  { id: "work", act: "Act IV", title: { en: "The screening room", gu: "સ્ક્રીનિંગ રૂમ" }, start: 70, tone: "dark" },
  { id: "reels", act: "Act V", title: { en: "Film reel theatre", gu: "ફિલ્મ રીલ થિયેટર" }, start: 122, tone: "dark" },
  { id: "process", act: "Act VI", title: { en: "Process, QA and the lab", gu: "પ્રોસેસ, QA અને લેબ" }, start: 136, tone: "paper" },
  { id: "contact", act: "Epilogue", title: { en: "The last light", gu: "છેલ્લી લાઇટ" }, start: 168, tone: "dark" },
];
export const RUNNING_TIME = 180;

export const timecode = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** The film edge at the top of an act. */
export function Slate({ id }) {
  const { lang } = useStage();
  const act = ACTS.find((a) => a.id === id);
  return (
    <div className="slate">
      <b>{act.act}</b>
      <span>{act.title[lang]}</span>
      <span className="slate__time tabular">{timecode(act.start)}</span>
    </div>
  );
}
