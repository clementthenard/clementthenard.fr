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

const icone =
  'grid size-10 cursor-pointer place-items-center rounded-m bg-surface-2 text-[17px] text-white transition-colors hover:bg-surface-3';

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
  <ul class="flex flex-col gap-2">
    <li v-for="(p, i) in projets" :key="p.slug">
      <a
        class="group relative -mx-3 flex flex-col items-stretch gap-4 rounded-l p-3 no-underline transition-colors hover:bg-surface-1 focus-visible:outline-offset-0 md:mx-0 md:flex-row md:items-center md:gap-6 md:p-4 lg:gap-8"
        :href="`#projet-${p.slug}`"
        :aria-label="`${p.titre}, ${p.type} ${p.annee}. Ouvrir le détail du projet`"
        @click.prevent="ouvrir(i, $event.currentTarget)"
      >
        <span
          class="grid aspect-[8/5] w-full flex-none place-items-center overflow-hidden rounded-m border border-surface-2 bg-surface-1 md:w-[200px] lg:w-60"
        >
          <img
            v-if="p.vignette"
            class="size-full object-cover"
            :src="p.vignette.src"
            :width="p.vignette.width"
            :height="p.vignette.height"
            :alt="p.vignette.alt"
            loading="lazy"
            decoding="async"
          />
          <span v-else class="mono-label">Aperçu à venir</span>
        </span>
        <span class="flex min-w-0 flex-1 flex-col gap-2 pr-8 md:pr-0">
          <span class="mono-label">{{ p.type }} · {{ p.annee }}</span>
          <span class="text-[22px] leading-[1.25] tracking-[-0.02em] text-white md:text-[26px] lg:text-[32px]">{{
            p.titre
          }}</span>
          <span class="text-[15px] leading-[1.55] tracking-[-0.005em] text-texte-2 md:text-[17px]">{{ p.resultat }}</span>
        </span>
        <span
          class="absolute right-3 bottom-3 flex-none text-2xl leading-none text-texte-3 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white md:static md:text-[32px]"
          aria-hidden="true"
          >↗</span
        >
      </a>
    </li>
  </ul>

  <dialog
    ref="dialog"
    class="m-0 h-dvh max-h-dvh w-full max-w-none overflow-hidden border-0 bg-surface-1 p-0 text-texte backdrop:bg-black/75 backdrop:backdrop-blur-xs open:animate-apparition md:m-auto md:h-auto md:max-h-[calc(100dvh-48px)] md:w-[min(1120px,calc(100%-48px))] md:rounded-l md:border md:border-surface-2"
    aria-labelledby="modale-titre"
    @close="surFermeture"
    @click="surClicFond"
  >
    <div v-if="projet" class="flex h-full max-h-dvh flex-col md:max-h-[calc(100dvh-50px)]">
      <header class="flex items-start gap-4 border-b border-surface-2 p-4 md:items-center md:px-6 md:py-5">
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <p class="mono-label">{{ projet.type }} · {{ projet.annee }}</p>
          <h3
            id="modale-titre"
            class="text-lg leading-[1.45] font-semibold tracking-[-0.012em] text-white outline-none md:text-[22px]"
            tabindex="-1"
            autofocus
          >
            {{ projet.titre }}
          </h3>
        </div>
        <div class="flex items-center gap-2">
          <template v-if="plusieurs">
            <button type="button" :class="icone" aria-label="Projet précédent" @click="decaler(-1)">←</button>
            <button type="button" :class="icone" aria-label="Projet suivant" @click="decaler(1)">→</button>
            <span class="h-6 w-px bg-surface-2" aria-hidden="true"></span>
          </template>
          <button type="button" :class="icone" aria-label="Fermer" @click="fermer">×</button>
        </div>
      </header>

      <div
        ref="contenu"
        class="flex flex-1 flex-col gap-8 overflow-y-auto overscroll-contain px-4 pt-6 pb-8 md:gap-12 md:px-12 md:pt-10 md:pb-12"
      >
        <div class="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div class="flex flex-col gap-6">
            <p class="lead">{{ projet.recap }}</p>
            <div class="flex flex-col gap-1 pt-2">
              <p class="font-mono text-4xl leading-[1.1] tracking-[-0.02em] text-white md:text-5xl">{{ projet.chiffre }}</p>
              <p class="text-sm leading-normal text-texte-3">{{ projet.chiffreLegende }}</p>
            </div>
          </div>
          <dl>
            <div
              v-for="[label, valeur] in fiche"
              :key="label"
              class="flex items-baseline justify-between gap-4 border-t border-surface-2 py-3 first:border-t-0"
            >
              <dt class="mono-label">{{ label }}</dt>
              <dd class="text-right text-[17px] leading-[1.55] text-texte">{{ valeur }}</dd>
            </div>
          </dl>
        </div>

        <div v-if="projet.screens.length" class="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          <img
            v-for="(s, k) in projet.screens"
            :key="s.src"
            class="w-full rounded-m bg-surface-2"
            :class="k % 3 === 0 ? 'md:col-span-2' : 'md:aspect-[499/420] md:object-cover'"
            :src="s.src"
            :width="s.width"
            :height="s.height"
            :alt="s.alt"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <footer
        class="flex flex-wrap items-center gap-4 border-t border-surface-2 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] md:flex-nowrap md:px-6 md:py-4"
      >
        <p class="basis-full text-[15px] text-texte md:flex-1 md:basis-auto md:text-[17px]">Un projet similaire ?</p>
        <button
          type="button"
          class="ml-auto min-h-[45px] cursor-pointer rounded-s px-2 py-3 text-sm text-texte-3 transition-colors hover:text-white md:ml-0"
          @click="fermer"
        >
          Fermer
        </button>
        <a
          class="group inline-flex min-h-[43px] items-center justify-center gap-2 rounded-m bg-white px-[22px] py-3.5 text-[15px] leading-none font-medium tracking-[-0.005em] whitespace-nowrap text-black transition-colors hover:bg-texte"
          href="#contact"
          @click.prevent="contacter"
        >
          <span>Me contacter</span>
          <span class="transition-transform group-hover:translate-x-0.5" aria-hidden="true">→</span>
        </a>
      </footer>
    </div>
  </dialog>
</template>
