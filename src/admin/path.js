/** Lecture / écriture immuable d'une valeur par chemin pointé (« socials.github »). */
export function getPath(obj, path) {
  return path.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
}

export function setPath(obj, path, value) {
  const [head, ...rest] = path.split('.');
  const base = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  base[head] = rest.length ? setPath(base[head], rest.join('.'), value) : value;
  return base;
}
