import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Projets affichés dans la section « Projets » et dans la modale.
 * Un fichier = un projet : src/content/projets/mon-projet.md
 * Les fichiers qui commencent par « _ » sont ignorés (voir _exemple.md).
 * Tant qu'aucun projet n'existe, la section est masquée automatiquement.
 */
const projets = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/projets' }),
  schema: ({ image }) =>
    z.object({
      titre: z.string(),
      type: z.string(), // ex. « Application métier »
      annee: z.number().int(),
      ordre: z.number().default(100), // plus petit = affiché en premier
      resultat: z.string(), // une ligne sous le titre dans la liste
      vignette: image().optional(),
      vignetteAlt: z.string().default(''),
      recap: z.string(),
      chiffre: z.string(), // ex. « −40 % »
      chiffreLegende: z.string(),
      client: z.string(),
      role: z.string(),
      duree: z.string(),
      livrables: z.string(),
      screens: z
        .array(z.object({ src: image(), alt: z.string() }))
        .default([]),
    }),
});

export const collections = { projets };
