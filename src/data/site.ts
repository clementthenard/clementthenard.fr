/**
 * Contenus du site modifiables sans toucher aux composants.
 * Les valeurs marquées « à remplacer » sont provisoires.
 */

export const site = {
  nom: 'Clément Thénard',
  email: 'clement@thenard.fr',
  /** Sujet prérempli dans le mailto. */
  emailSujet: 'Prise de contact depuis clementthenard.fr',
  /** Lien de prise de rendez-vous (Cal.com, Calendly…). Vide = bouton masqué. */
  lienRdv: '',
  linkedin: 'https://www.linkedin.com/in/cl%C3%A9ment-thenard/',
  description:
    'Clément Thénard, designer UX/UI et développeur au Havre et à distance. Je dessine des interfaces pensées pour être développées.',
};

export const mailto = `mailto:${site.email}?subject=${encodeURIComponent(site.emailSujet)}`;

/** Statut affiché dans l'en-tête et la section Disponibilités. */
export const disponibilite = {
  statut: 'Disponible mi-janvier',
  statutCourt: 'Dispo. mi-janv.',
  phraseMission: 'En mission jusqu’à début janvier.',
  phraseDispo: 'Disponible mi-janvier.',
  /** complet | limite | disponible */
  mois: [
    { label: 'Déc.', etat: 'complet' },
    { label: 'Janv.', etat: 'limite' },
    { label: 'Févr.', etat: 'disponible' },
    { label: 'Mars', etat: 'disponible' },
    { label: 'Avr.', etat: 'disponible' },
    { label: 'Mai', etat: 'disponible' },
  ] as const,
};

export const services = [
  { nom: 'Maquettes web et app', valeur: 'sur devis' },
  { nom: 'Audit d’ergonomie', valeur: 'dès 1,5 j' },
  { nom: 'Design system', valeur: 'dès 2 j' },
  { nom: 'Tarif journalier', valeur: '500 € HT' },
];

export const aPropos = {
  /** Chemin d'une image dans public/ (ex. '/portrait.jpg'). Vide = emplacement provisoire. */
  portrait: '',
  bio: 'Designer UX/UI freelance depuis 4 ans, je travaille au plus près des développeurs : je dessine les écrans, je documente les composants et je peux les intégrer moi-même. Basé au Havre, en mission partout à distance. (à remplacer)',
  outils: ['Figma', 'Laravel', 'WordPress', 'HTML / CSS'],
};
