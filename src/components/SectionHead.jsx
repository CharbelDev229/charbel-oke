/**
 * En-tête de section : numéro + libellé, et titre facultatif.
 * Sans titre, c'est le libellé qui sert de titre (h2) pour la structure du document.
 */
export default function SectionHead({ index, label, title, children, className = '' }) {
  const Label = title ? 'p' : 'h2';
  return (
    <div className={`section-head ${className}`}>
      <Label className="eyebrow">
        <span className="eyebrow__index">({index})</span> {label}
      </Label>
      {title && <h2 className="section-title">{title}</h2>}
      {children}
    </div>
  );
}
