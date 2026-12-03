import { Cpu, Globe, Palette, PenTool, Smartphone } from 'lucide-react';
import Topo from '../decor/Topo';

const GLYPHS = { web: Globe, mobile: Smartphone, design: PenTool, graphic: Palette, iot: Cpu };

/**
 * Visuel d'un projet sur fond teinté.
 * - screen : capture d'écran dans un cadre de navigateur
 * - mockup : maquette détourée (PNG/WebP transparent)
 * - photo  : image bord à bord (mise en situation, affiche…)
 * - type   : couverture typographique quand il n'y a pas d'image
 * L'élément .cover__media est celui que les animations déplacent (parallaxe).
 */
export default function ProjectCover({ project, eager = false, className = '' }) {
  const style = { '--tint': project.tint || '#E4DDD2' };
  const imgProps = {
    src: project.cover,
    alt: '',
    loading: eager ? 'eager' : 'lazy',
    decoding: 'async',
    fetchpriority: eager ? 'high' : undefined,
  };

  if (project.cover_style === 'screen' && project.cover) {
    return (
      <div className={`cover cover--screen ${className}`} style={style}>
        <div className="cover__media">
          <div className="browser">
            <div className="browser__bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span className="browser__url">{project.live_url?.replace(/^https?:\/\//, '')}</span>
            </div>
            <img {...imgProps} />
          </div>
        </div>
      </div>
    );
  }

  if (project.cover_style === 'photo' && project.cover) {
    return (
      <div className={`cover cover--photo ${className}`} style={style}>
        <div className="cover__media">
          <img {...imgProps} />
        </div>
      </div>
    );
  }

  if (project.cover) {
    return (
      <div className={`cover cover--mockup ${className}`} style={style}>
        <div className="cover__media">
          <img {...imgProps} />
        </div>
      </div>
    );
  }

  const Glyph = GLYPHS[project.category] || PenTool;
  return (
    <div className={`cover cover--type ${className}`} style={style} aria-hidden="true">
      <Topo className="cover__topo" />
      <div className="cover__media">
        <Glyph className="cover__glyph" strokeWidth={1} />
        <span className="cover__title">{project.title}</span>
      </div>
    </div>
  );
}
