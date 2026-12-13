<script setup lang="ts">
/**
 * Liste des projets (composant « ProjectRow ») et modale de détail (« ProjectModal »).
 * La modale utilise <dialog> natif : focus piégé, Échap et inertie du reste de la page
 * sont gérés par le navigateur. L'URL suit le projet ouvert (#projet-slug).
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

export interface Image {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface Projet {
  slug: string;
  titre: string;
  type: string;
  annee: number;
  resultat: string;
  vignette: Image | null;
  recap: string;
  chiffre: string;
  chiffreLegende: string;
  client: string;
  role: string;
  duree: string;
  livrables: string;
  screens: Image[];
}

const props = defineProps<{ projets: Projet[] }>();

const dialog = ref<HTMLDialogElement | null>(null);
const contenu = ref<HTMLElement | null>(null);
const index = ref(-1);
const projet = computed(() => props.projets[index.value] ?? null);
const plusieurs = computed(() => props.projets.length > 1);
let declencheur: HTMLElement | null = null;

const fiche = computed(() =>
  projet.value
    ? [
        ['Client', projet.value.client],
        ['Rôle', projet.value.role],
        ['Année', String(projet.value.annee)],
        ['Durée', projet.value.duree],
        ['Livrables', projet.value.livrables],
      ]
    : [],
);

function majHash(slug: string | null) {
  const url = slug ? `#projet-${slug}` : `${location.pathname}${location.search}`;
  history.replaceState(null, '', url);
}

async function ouvrir(i: number, source?: EventTarget | null) {
  if (source instanceof HTMLElement) declencheur = source;
  index.value = i;
  majHash(props.projets[i].slug);
  await nextTick();
  if (dialog.value && !dialog.value.open) {
    dialog.value.showModal();
    document.documentElement.classList.add('modale-ouverte');
  }
  contenu.value?.scrollTo({ top: 0 });
}

function fermer() {
  dialog.value?.close();
}

function surFermeture() {
  document.documentElement.classList.remove('modale-ouverte');
  index.value = -1;
  majHash(null);
  declencheur?.focus();
}

function decaler(pas: number) {
  const n = props.projets.length;
  ouvrir((index.value + pas + n) % n);
}

function contacter() {
  declencheur = null;
  fermer();
  document.getElementById('contact')?.scrollIntoView();
  history.replaceState(null, '', '#contact');
}

function surClicFond(e: MouseEvent) {
  if (e.target === dialog.value) fermer();
}

function surTouche(e: KeyboardEvent) {
  if (!dialog.value?.open || !plusieurs.value) return;
  const cible = e.target as HTMLElement;
  if (cible.closest('input, textarea')) return;
  if (e.key === 'ArrowRight') decaler(1);
  if (e.key === 'ArrowLeft') decaler(-1);
}

function depuisHash() {
  const m = location.hash.match(/^#projet-(.+)$/);
  if (!m) return;
  const i = props.projets.findIndex((p) => p.slug === decodeURIComponent(m[1]));
  if (i >= 0) ouvrir(i);
}

onMounted(() => {
  depuisHash();
  window.addEventListener('hashchange', depuisHash);
  window.addEventListener('keydown', surTouche);
});

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', depuisHash);
  window.removeEventListener('keydown', surTouche);
});
</script>

<template>
  <ul class="projets">
    <li v-for="(p, i) in projets" :key="p.slug">
      <a
        class="projet"
        :href="`#projet-${p.slug}`"
        :aria-label="`${p.titre}, ${p.type} ${p.annee}. Ouvrir le détail du projet`"
        @click.prevent="ouvrir(i, $event.currentTarget)"
      >
        <span class="projet__vignette">
          <img
            v-if="p.vignette"
            :src="p.vignette.src"
            :width="p.vignette.width"
            :height="p.vignette.height"
            :alt="p.vignette.alt"
            loading="lazy"
            decoding="async"
          />
          <span v-else class="mono-label">Aperçu à venir</span>
        </span>
        <span class="projet__texte">
          <span class="mono-label">{{ p.type }} · {{ p.annee }}</span>
          <span class="projet__titre">{{ p.titre }}</span>
          <span class="projet__resultat">{{ p.resultat }}</span>
        </span>
        <span class="projet__icone" aria-hidden="true">↗</span>
      </a>
    </li>
  </ul>

  <dialog
    ref="dialog"
    class="modale"
    aria-labelledby="modale-titre"
    @close="surFermeture"
    @click="surClicFond"
  >
    <div v-if="projet" class="modale__cadre">
      <header class="modale__entete">
        <div class="modale__titres">
          <p class="mono-label">{{ projet.type }} · {{ projet.annee }}</p>
          <h3 id="modale-titre" class="modale__titre" tabindex="-1" autofocus>{{ projet.titre }}</h3>
        </div>
        <div class="modale__actions">
          <template v-if="plusieurs">
            <button type="button" class="icone" aria-label="Projet précédent" @click="decaler(-1)">←</button>
            <button type="button" class="icone" aria-label="Projet suivant" @click="decaler(1)">→</button>
            <span class="modale__separateur" aria-hidden="true"></span>
          </template>
          <button type="button" class="icone" aria-label="Fermer" @click="fermer">×</button>
        </div>
      </header>

      <div ref="contenu" class="modale__contenu">
        <div class="modale__infos">
          <div class="modale__recap">
            <p class="lead">{{ projet.recap }}</p>
            <div class="modale__chiffre">
              <p class="modale__nombre">{{ projet.chiffre }}</p>
              <p class="modale__legende">{{ projet.chiffreLegende }}</p>
            </div>
          </div>
          <dl class="fiche">
            <div v-for="[label, valeur] in fiche" :key="label" class="fiche__ligne">
              <dt class="mono-label">{{ label }}</dt>
              <dd>{{ valeur }}</dd>
            </div>
          </dl>
        </div>

        <div v-if="projet.screens.length" class="modale__screens">
          <img
            v-for="(s, k) in projet.screens"
            :key="s.src"
            :class="{ 'screen--demi': k % 3 !== 0 }"
            class="screen"
            :src="s.src"
            :width="s.width"
            :height="s.height"
            :alt="s.alt"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <footer class="modale__pied">
        <p>Un projet similaire ?</p>
        <button type="button" class="lien-fermer" @click="fermer">Fermer</button>
        <a class="bouton bouton--primaire" href="#contact" @click.prevent="contacter">
          <span>Me contacter</span>
          <span class="bouton__fleche" aria-hidden="true">→</span>
        </a>
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
.projets {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.projet {
  display: flex;
  align-items: center;
  gap: 32px;
  padding: 16px;
  border-radius: var(--r-l);
  text-decoration: none;
  transition: background-color 0.15s ease;
}

.projet:hover {
  background: var(--surface-1);
}

.projet:focus-visible {
  outline: 2px solid var(--blanc);
  outline-offset: 0;
}

.projet__vignette {
  display: grid;
  place-items: center;
  flex: none;
  width: 240px;
  aspect-ratio: 8 / 5;
  overflow: hidden;
  border: 1px solid var(--surface-2);
  border-radius: var(--r-m);
  background: var(--surface-1);
}

.projet__vignette img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.projet__texte {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.projet__titre {
  color: var(--blanc);
  font-size: 32px;
  line-height: 1.25;
  letter-spacing: -0.02em;
}

.projet__resultat {
  color: var(--texte-2);
  font-size: 17px;
  line-height: 1.55;
  letter-spacing: -0.005em;
}

.projet__icone {
  flex: none;
  align-self: center;
  color: var(--texte-3);
  font-size: 32px;
  line-height: 1;
  transition:
    color 0.15s ease,
    transform 0.15s ease;
}

.projet:hover .projet__icone {
  color: var(--blanc);
  transform: translate(2px, -2px);
}

/* Modale */
.modale {
  width: min(1120px, calc(100% - 48px));
  max-width: none;
  max-height: calc(100dvh - 48px);
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--surface-2);
  border-radius: var(--r-l);
  background: var(--surface-1);
  color: var(--texte);
}

.modale[open] {
  animation: apparition 0.25s ease-out;
}

.modale::backdrop {
  background: rgb(0 0 0 / 0.75);
  backdrop-filter: blur(4px);
}

.modale[open]::backdrop {
  animation: fondu 0.25s ease-out;
}

@keyframes apparition {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
}

@keyframes fondu {
  from {
    opacity: 0;
  }
}

.modale__cadre {
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 50px);
}

.modale__entete {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--surface-2);
}

.modale__titres {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.modale__titre {
  outline: none;
  color: var(--blanc);
  font-size: 22px;
  font-weight: 600;
  line-height: 1.45;
  letter-spacing: -0.012em;
}

.modale__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.modale__separateur {
  width: 1px;
  height: 24px;
  background: var(--surface-2);
}

.icone {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: var(--r-m);
  background: var(--surface-2);
  color: var(--blanc);
  font-size: 17px;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.icone:hover {
  background: var(--surface-3);
}

.modale__contenu {
  display: flex;
  flex-direction: column;
  gap: 48px;
  padding: 40px 48px 48px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.modale__infos {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 48px;
}

.modale__recap {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.modale__chiffre {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 8px;
}

.modale__nombre {
  color: var(--blanc);
  font-family: var(--mono);
  font-size: 48px;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.modale__legende {
  color: var(--texte-3);
  font-size: 14px;
  line-height: 1.5;
}

.fiche {
  margin: 0;
}

.fiche__ligne {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding-block: 12px;
}

.fiche__ligne + .fiche__ligne {
  border-top: 1px solid var(--surface-2);
}

.fiche dd {
  margin: 0;
  color: var(--texte);
  font-size: 17px;
  line-height: 1.55;
  text-align: right;
}

.modale__screens {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.screen {
  grid-column: 1 / -1;
  width: 100%;
  border-radius: var(--r-m);
  background: var(--surface-2);
}

.screen--demi {
  grid-column: auto;
  aspect-ratio: 499 / 420;
  object-fit: cover;
}

.modale__pied {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 24px;
  border-top: 1px solid var(--surface-2);
}

.modale__pied p {
  flex: 1;
  color: var(--texte);
  font-size: 17px;
}

.lien-fermer {
  min-height: 45px;
  padding: 12px 8px;
  border: 0;
  border-radius: var(--r-s);
  background: none;
  color: var(--texte-3);
  font-size: 14px;
  cursor: pointer;
}

.lien-fermer:hover {
  color: var(--blanc);
}

@media (max-width: 1023px) {
  .projet {
    gap: 24px;
  }

  .projet__vignette {
    width: 200px;
  }

  .projet__titre {
    font-size: 26px;
  }

  .modale__infos {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .projet {
    position: relative;
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
    padding: 12px;
    margin-inline: -12px;
  }

  .projet__vignette {
    width: 100%;
  }

  .projet__texte {
    padding-right: 32px;
  }

  .projet__titre {
    font-size: 22px;
  }

  .projet__resultat {
    font-size: 15px;
  }

  .projet__icone {
    position: absolute;
    right: 12px;
    bottom: 12px;
    align-self: auto;
    font-size: 24px;
  }

  .modale {
    width: 100%;
    max-height: 100dvh;
    height: 100dvh;
    margin: 0;
    border: 0;
    border-radius: 0;
  }

  .modale__cadre {
    height: 100%;
    max-height: 100dvh;
  }

  .modale__entete {
    padding: 16px;
    align-items: flex-start;
  }

  .modale__titre {
    font-size: 18px;
  }

  .modale__contenu {
    flex: 1;
    gap: 32px;
    padding: 24px 16px 32px;
  }

  .modale__nombre {
    font-size: 36px;
  }

  .modale__screens {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .screen--demi {
    grid-column: 1 / -1;
  }

  .modale__pied {
    flex-wrap: wrap;
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  }

  .modale__pied p {
    flex-basis: 100%;
    font-size: 15px;
  }

  .lien-fermer {
    margin-left: auto;
  }
}
</style>
