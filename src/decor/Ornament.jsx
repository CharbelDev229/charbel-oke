import { ORNAMENTS } from './shapes';

/**
 * Composition linéaire (arche, anneaux, carrés…) dessinée en ligne pour que
 * chaque trait puisse être animé séparément. Couleur : currentColor.
 */
export default function Ornament({ name, className = '' }) {
  const shape = ORNAMENTS[name];
  if (!shape) return null;
  return (
    <svg
      className={`ornament ornament--${name} ${className}`}
      viewBox={`-2 -2 ${shape.w + 4} ${shape.h + 4}`}
      aria-hidden="true"
      focusable="false"
    >
      {shape.lines.map((d, i) => (
        <path key={i} className="ornament__line" d={d} />
      ))}
      {shape.dots.map(([cx, cy, r], i) => (
        <circle key={`dot-${i}`} className="ornament__dot" cx={cx} cy={cy} r={r} />
      ))}
    </svg>
  );
}
