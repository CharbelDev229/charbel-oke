/**
 * Courbes de niveau en fond : le fichier SVG sert de masque, la couleur vient
 * de currentColor (donc du thème). Le calque .topo__lines est celui qu'on anime.
 */
export default function Topo({ className = '' }) {
  return (
    <span className={`topo ${className}`} aria-hidden="true">
      <span className="topo__lines" />
    </span>
  );
}
