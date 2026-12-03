import { BLOBS } from './shapes';

/** Forme organique pleine (currentColor) ; son tracé se transforme avec MorphSVG. */
export default function Blob({ shape = 0, className = '' }) {
  return (
    <svg className={`blob ${className}`} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path className="blob__path" d={BLOBS[shape % BLOBS.length]} />
    </svg>
  );
}
