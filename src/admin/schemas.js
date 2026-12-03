// Description des formulaires de l'admin.
// Types : text, url, email, textarea, slug, select, bool, color, tags,
//         i18n, i18n-area, i18n-lines, image, file, list (sous-liste d'objets)

export const CATEGORY_OPTIONS = [
  ['web', 'Web'],
  ['mobile', 'Mobile'],
  ['design', 'UI/UX'],
  ['graphic', 'Design graphique'],
  ['iot', 'IoT'],
];

export const PROJECT_FIELDS = [
  { key: 'title', label: 'Titre', type: 'text', required: true },
  { key: 'slug', label: 'Adresse de la page', type: 'slug', help: '/projets/…  — généré depuis le titre si vide.' },
  { key: 'category', label: 'Catégorie (filtres)', type: 'select', options: CATEGORY_OPTIONS, half: true },
  { key: 'year', label: 'Année', type: 'text', half: true },
  { key: 'kind', label: 'Type affiché', type: 'i18n', help: 'Ex. « Site web client », « Application mobile · UI/UX »' },
  { key: 'client', label: 'Client', type: 'text', half: true },
  { key: 'role', label: 'Mon rôle', type: 'i18n' },
  { key: 'summary', label: 'Résumé (cartes et haut de page)', type: 'i18n-area', rows: 3 },
  { key: 'description', label: 'Description', type: 'i18n-area', rows: 8, help: 'Laisser une ligne vide entre deux paragraphes.' },
  { key: 'highlights', label: 'Points clés', type: 'i18n-lines', help: 'Un point par ligne.' },
  { key: 'stack', label: 'Technologies', type: 'tags', help: 'Séparées par des virgules.' },
  { key: 'live_url', label: 'Lien du site en ligne', type: 'url', half: true },
  { key: 'repo_url', label: 'Lien du code (GitHub…)', type: 'url', half: true },
  { key: 'cover', label: 'Visuel', type: 'image', folder: 'projects' },
  {
    key: 'cover_style',
    label: 'Présentation du visuel',
    type: 'select',
    half: true,
    options: [
      ['screen', "Capture d'écran (cadre navigateur)"],
      ['mockup', 'Maquette détourée (PNG transparent)'],
      ['photo', 'Photo bord à bord'],
      ['type', 'Couverture typographique (sans image)'],
    ],
  },
  { key: 'tint', label: 'Couleur de fond du visuel', type: 'color', half: true },
  {
    key: 'gallery',
    label: 'Galerie (page du projet)',
    type: 'list',
    help: "Images affichées sous la description, dans l'ordre. Deux « demi » ou trois « tiers » à la suite forment une rangée.",
    itemLabel: (item) => item?.caption?.fr || item?.src?.split('/').pop() || 'Image',
    empty: { src: '', size: 'full', fit: 'cover', caption: { fr: '', en: '' } },
    item: [
      { key: 'src', label: 'Image', type: 'image', folder: 'projects' },
      {
        key: 'size',
        label: 'Largeur',
        type: 'select',
        half: true,
        options: [
          ['full', 'Pleine largeur'],
          ['half', 'Demi'],
          ['third', 'Tiers'],
        ],
      },
      {
        key: 'fit',
        label: 'Cadrage',
        type: 'select',
        half: true,
        options: [
          ['cover', "L'image remplit la case"],
          ['contain', 'Image entière sur la couleur de fond'],
        ],
      },
      { key: 'caption', label: 'Légende (facultative)', type: 'i18n' },
    ],
  },
  { key: 'featured', label: 'Afficher dans « Travaux choisis »', type: 'bool' },
  { key: 'published', label: 'Publié sur le site', type: 'bool' },
];

export const SECTIONS = {
  profile: {
    label: 'Profil',
    description: 'Nom, rôle, disponibilité, liens et CV — utilisés partout sur le site.',
    fields: [
      { key: 'name', label: 'Nom affiché', type: 'text', half: true },
      { key: 'full_name', label: 'Nom complet', type: 'text', half: true },
      { key: 'role', label: 'Rôle', type: 'i18n' },
      { key: 'location', label: 'Ville', type: 'text', half: true },
      { key: 'available', label: 'Disponible pour de nouveaux projets', type: 'bool', half: true },
      { key: 'email', label: 'E-mail', type: 'email', half: true },
      { key: 'whatsapp', label: 'Lien WhatsApp', type: 'url', half: true },
      { key: 'socials.github', label: 'GitHub', type: 'url', half: true },
      { key: 'socials.linkedin', label: 'LinkedIn', type: 'url', half: true },
      { key: 'socials.facebook', label: 'Facebook', type: 'url', half: true },
      { key: 'photo', label: 'Photo (accueil)', type: 'image', folder: 'profile' },
      { key: 'cv_url', label: 'CV (PDF)', type: 'file', folder: 'cv', accept: 'application/pdf' },
    ],
  },
  hero: {
    label: 'Accueil',
    description: "Phrase d'accroche sous le nom et légende du portrait.",
    fields: [
      { key: 'tagline', label: 'Accroche', type: 'i18n-area', rows: 2 },
      { key: 'caption', label: 'Légende du portrait', type: 'i18n' },
    ],
  },
  about: {
    label: 'À propos',
    description: 'Le manifeste (mots qui s’allument au défilement), la formation et les langues.',
    fields: [
      { key: 'manifesto', label: 'Manifeste', type: 'i18n-area', rows: 5 },
      { key: 'education', label: 'Formation', type: 'i18n-area', rows: 2 },
      { key: 'languages', label: 'Langues parlées', type: 'tags' },
    ],
  },
  services: {
    label: 'Services',
    description: 'Les cartes empilées de la section « Ce que je fais ».',
    list: true,
    itemLabel: (item) => item?.title?.fr || 'Service',
    empty: { title: { fr: '', en: '' }, text: { fr: '', en: '' }, tools: [], image: '' },
    item: [
      { key: 'title', label: 'Titre', type: 'i18n' },
      { key: 'text', label: 'Texte', type: 'i18n-area', rows: 2 },
      { key: 'tools', label: 'Outils', type: 'tags' },
      { key: 'image', label: 'Illustration (SVG ou PNG transparent)', type: 'image', folder: 'services' },
    ],
  },
  experience: {
    label: 'Parcours',
    description: 'Stages, hackathons et formation, du plus récent au plus ancien.',
    list: true,
    itemLabel: (item) => [item?.period, item?.org].filter(Boolean).join(' — ') || 'Étape',
    empty: { period: '', kind: 'work', title: { fr: '', en: '' }, org: '', place: { fr: '', en: '' }, text: { fr: '', en: '' } },
    item: [
      { key: 'period', label: 'Année / période', type: 'text', half: true },
      {
        key: 'kind',
        label: 'Type',
        type: 'select',
        half: true,
        options: [
          ['work', 'Expérience'],
          ['event', 'Hackathon / événement'],
          ['education', 'Formation'],
        ],
      },
      { key: 'title', label: 'Intitulé', type: 'i18n' },
      { key: 'org', label: 'Structure', type: 'text', half: true },
      { key: 'place', label: 'Lieu', type: 'i18n' },
      { key: 'text', label: 'Description', type: 'i18n-area', rows: 2 },
    ],
  },
  skills: {
    label: 'Compétences',
    description: 'Groupes d’outils (bandeaux défilants et liste détaillée).',
    list: true,
    itemLabel: (item) => item?.group?.fr || 'Groupe',
    empty: { group: { fr: '', en: '' }, items: [] },
    item: [
      { key: 'group', label: 'Nom du groupe', type: 'i18n' },
      { key: 'items', label: 'Outils', type: 'tags' },
    ],
  },
};
