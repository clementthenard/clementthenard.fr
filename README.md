# clementthenard.fr

Portfolio de Clément Thénard, designer UX/UI et développeur. Site statique [Astro](https://astro.build) stylé avec [Tailwind CSS](https://tailwindcss.com) v4, et un composant Vue pour la liste des projets et leur modale. Les couleurs, polices et rayons de la maquette sont définis dans `src/styles/global.css` (`@theme`). Maquette de référence : Figma « PLAQUETTE », page « Site », frame « Accueil v7 — Desktop ».

## Développer

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # génère dist/
```

## Modifier les contenus

| Quoi | Où |
|---|---|
| Email, lien de prise de RDV, description | `src/data/site.ts` → `site` |
| Statut et calendrier de disponibilités | `src/data/site.ts` → `disponibilite` |
| Services et tarifs | `src/data/site.ts` → `services` |
| Portrait, bio, outils | `src/data/site.ts` → `aPropos` (portrait dans `public/`) |
| Projets | un fichier `.md` par projet dans `src/content/projets/` |

**Projets.** La section « Projets », son lien dans la navigation et le bouton « Voir les projets » n'apparaissent que s'il existe au moins un projet. Pour en ajouter un, copier `src/content/projets/_exemple.md` sans le `_`, remplir les champs et déposer les images à côté. Les images sont optimisées (WebP) au build. Un projet s'ouvre dans une modale, avec une URL partageable (`/#projet-nom-du-fichier`).

**Bouton « Réserver un appel ».** Masqué tant que `site.lienRdv` est vide.

## Déploiement (Dokploy)

Le `Dockerfile` construit le site puis le sert avec nginx sur le port 80. Dans Dokploy : application de type Dockerfile pointant sur ce dépôt, port 80, domaine `clementthenard.fr` avec HTTPS.
