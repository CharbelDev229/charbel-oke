# Charbel Oke — portfolio

Portfolio de Charbel Oke, développeur full stack et designer UI/UX : sites web, applications mobiles, interfaces, identités visuelles et IoT.

- **Site** : React 19, Vite, React Router, animations GSAP (ScrollTrigger, MorphSVG) et défilement fluide Lenis.
- **Contenu** : bilingue FR/EN, modifiable depuis `/admin` une fois Supabase branché.
- **Sans Supabase**, le site fonctionne tel quel avec le contenu de `src/data/seed.js`.

## Démarrer

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # génère aussi public/sitemap.xml
npm run lint
```

## Brancher l'administration (Supabase)

1. Créer un projet gratuit sur [supabase.com](https://supabase.com).
2. Dans **SQL Editor**, exécuter `supabase/schema.sql`. Le script peut être relancé sans risque, et il met aussi à niveau une base existante.
3. Dans **Authentication › Users**, créer son compte (e-mail et mot de passe), puis exécuter la requête donnée à la fin de `schema.sql` pour le déclarer administrateur.
4. Copier `.env.example` en `.env.local` et y mettre l'URL et la clé `anon` du projet (**Project Settings › API**). Ajouter les mêmes variables dans Vercel (**Settings › Environment Variables**), puis redéployer.
5. Se connecter sur `/admin` et cliquer sur **Importer le contenu actuel** : le contenu de `seed.js` est copié dans la base, et le site lit ensuite la base.

Sécurité : tout le monde peut lire le contenu publié et envoyer un message, mais seuls les comptes listés dans `public.admins` peuvent écrire (règles RLS). La clé `anon` peut donc être publique. Ne jamais mettre la clé `service_role` dans le site.

### Mise à niveau d'une base existante

Les projets ont désormais :
- une **galerie** (colonne `gallery`) ;
- une catégorie **Design graphique** (`graphic`) ;
- un style de couverture **photo**.

Relancer `supabase/schema.sql` suffit, car il ajoute la colonne et met à jour les contraintes. Pour récupérer les nouveaux projets (Axì, Agence JAWA, Kylian, Vicky Hair Salon), relancer ensuite **Importer le contenu actuel** : l'import met à jour les projets par adresse (`slug`).

## Contenu

| Où | Quoi |
| --- | --- |
| `src/data/seed.js` | Contenu par défaut : profil, services, parcours, compétences, projets |
| `public/projects/<projet>/` | Couvertures et galeries des projets (WebP) |
| `public/illustrations/` | Illustrations des services |
| `public/decor/` | Motif de courbes de niveau |
| `src/decor/` | Formes, arches et leurs animations |

### Un projet

- **`category`** : `web`, `mobile`, `design` (UI/UX), `graphic` (design graphique : identités, affiches, flyers) ou `iot`.
- **`cover_style`** :
  - `screen` : capture dans un cadre de navigateur ;
  - `mockup` : visuel détouré sur fond teinté ;
  - `photo` : image bord à bord ;
  - `type` : couverture typographique, utilisée automatiquement sans image.
- **`gallery`** : liste d'images affichées sous la description.
  - Format : `{ src, size: 'full' | 'half' | 'third', fit: 'cover' | 'contain', caption: { fr, en } }`.
  - Deux `half` ou trois `third` à la suite forment une rangée.
  - `contain` pose l'image entière sur la couleur `tint` du projet.

## Crédits

Visuels décoratifs sous licence gratuite Freepik. **L'attribution est obligatoire** : elle figure sur la page `/credits` (générée depuis `src/decor/credits.js`). Le lien vers cette page a été retiré du pied de page : sans abonnement Freepik Premium, il faut le remettre. Toute nouvelle ressource Freepik doit y être ajoutée.

- Illustrations des services : vector4stock ([web](https://www.magnific.com/free-vector/web-development-concept-website-optimization-web-page-interface-design-coding-testing-site-internet-modern-technology-idea-isolated-flat-vector-illustration_28159349.htm), [mobile](https://www.magnific.com/free-vector/mobile-app-development-concept-modern-technology-smartphone-interface-design-application-building-programming-vector-flat-illustration_28694483.htm), [UI/UX](https://www.magnific.com/free-vector/ux-ui-designer-concept-app-interface-improvement-user-interface-experience-modern-technology-concept-flat-vector-illustration_28159322.htm), [IoT](https://www.magnific.com/free-vector/internet-things-concept-idea-smart-wireless-electronics-modern-global-technology-connection-devices-house-appliances-isolated-flat-vector-illustration_28158339.htm))
- [Courbes de niveau](https://www.magnific.com/free-vector/topographic-contour-lines-map-wavy-pattern-vector-geographic-terrain-shape-background-poster_420094315.htm) et [formes](https://www.magnific.com/free-vector/vector-blob-shapes-collection-black-organic-wavy-forms-design-sale-fluid-projects_417236970.htm) : svstudioart
- [Arches](https://www.magnific.com/free-vector/abstract-line-compositions-with-arch_422607872.htm) : upklyak

Les visuels des projets viennent des fichiers Figma de Charbel Oke.

## Déploiement

Vercel :
- `vercel.json` renvoie toutes les adresses vers l'application et met en cache les ressources statiques ;
- `/admin` n'est pas indexé.
- `public/robots.txt` et `public/sitemap.xml` (régénéré à chaque build) sont servis à la racine.
