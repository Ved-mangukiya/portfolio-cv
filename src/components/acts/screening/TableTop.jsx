import { Plate } from "../../Plate";
import { Label, Marks, Note, Open } from "./parts";
import { anchorOf } from "./works";
import "./TableTop.css";

const NOTES = ["arrow", "bracket", "underline"];
const SIZES = ["(min-width: 768px) 37vw, 84vw", "(min-width: 768px) 45vw, 92vw", "(min-width: 768px) 23vw, 64vw"];

/** The last three were never put up. They lie on the table as they were left, with the pencil that wrote the notes. */
export function TableTop({ posts }) {
  return (
    <div className="ttop">
      {posts.map((post, i) => (
        <article key={post.id} id={anchorOf(post)} className={`ttop__spot ttop__spot--${i + 1}`}>
          <Open post={post} className="ttop__print">
            <Plate post={post} sizes={SIZES[i]} />
            <Marks post={post} />
          </Open>
          <Label post={post} className="ttop__label" />
          <Note post={post} shape={NOTES[i]} seed={i * 5 + 3} className="ttop__note">
            {i === 2 && <ChinaMarker />}
          </Note>
        </article>
      ))}
    </div>
  );
}

/** A paper-wrapped grease pencil, 175 by 9 mm at the scale of the A4 certificate, left where the last line ends. */
function ChinaMarker() {
  return (
    <svg className="ttop__pencil" viewBox="0 0 700 36" aria-hidden="true">
      <defs>
        <linearGradient id="ttop-barrel" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5d1812" />
          <stop offset="0.16" stopColor="#c8493a" />
          <stop offset="0.3" stopColor="#ef9a86" />
          <stop offset="0.42" stopColor="#b83c2e" />
          <stop offset="0.78" stopColor="#7c241a" />
          <stop offset="1" stopColor="#3b0f0a" />
        </linearGradient>
        <linearGradient id="ttop-paper" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8d8472" />
          <stop offset="0.28" stopColor="#f3ead6" />
          <stop offset="0.6" stopColor="#cfc4ac" />
          <stop offset="1" stopColor="#6d6554" />
        </linearGradient>
      </defs>
      {/* Wax, worn to a slope on the side it writes with. */}
      <path fill="#8e2c21" d="M2 20.5 30 9.5h16v17H30L6 23.5Q1 22.5 2 20.5Z" />
      <path fill="#d9614e" d="M8 18.8 30 10.8h16v3.6H28Z" opacity="0.8" />
      {/* Where the paper has been peeled back, one turn at a time. */}
      <path fill="url(#ttop-paper)" d="M44 6.5 62 3.2 66 32.8 44 29.5Z" />
      <path stroke="#8a806c" strokeWidth="1" fill="none" d="M50 5.4 53 30.8M57 4.2 60 31.9" />
      <path fill="url(#ttop-barrel)" d="M61 2.5H694q4 0 4 15.5t-4 15.5H65Q60 18 61 2.5Z" />
      <path stroke="#3b0f0a" strokeOpacity="0.55" strokeWidth="1" fill="none" d="M96 2.7Q92 18 98 33.3M131 2.7Q127 18 133 33.3M166 2.7Q162 18 168 33.3" />
      <path fill="#f3dfc0" fillOpacity="0.9" d="M694 5q3 2 3 13t-3 13q-3-3-3-13t3-13Z" />
      {/* The string you pull to peel it. */}
      <path stroke="#e9ddc6" strokeWidth="1.6" strokeLinecap="round" fill="none" d="M58 14Q70 -4 84 8T112 16" />
    </svg>
  );
}
