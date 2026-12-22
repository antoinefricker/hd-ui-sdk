import { Slide } from "@revealjs/react"

import logo from "@/assets/logo-aisselles.png"
import { Spreadsheet } from "@/features/spreadsheet/ui/spreadsheet"

export const introSlides = [
  <Slide key="title">
    <img src={logo} alt="" className="mx-auto mb-6 size-48" />
    <h1>Un tableur en quatre couches</h1>
    <p>Données, comportement, présentation, logique métier</p>
    <p className="muted">Retour d'expérience sur React 19 et UI SDK</p>
    <aside className="notes">
      Le projet « Aisselle » est un mini tableur. Le but : apprendre à
      construire un composant avancé en gardant quatre responsabilités séparées.
    </aside>
  </Slide>,

  <Slide key="demo">
    <h2>La démo</h2>
    {/* The grid keeps its own keys and swipes: see keyboard.ts */}
    <div
      data-keyboard-capture
      data-prevent-swipe
      className="flex justify-center text-left"
    >
      <Spreadsheet className="max-h-[480px]" />
    </div>
    <p className="muted">
      Cliquer hors de la grille rend le clavier à la présentation.
    </p>
    <aside className="notes">
      Naviguer aux flèches, saisir, valider avec Entrée. Sélectionner à la
      souris puis avec Maj et les flèches. Copier et coller un bloc.
    </aside>
  </Slide>,

  <Slide key="problem">
    <h2>Le problème</h2>
    <p>Dans un composant écrit d'un seul bloc, tout se mélange :</p>
    <ul>
      <li>l'état des cellules et de la sélection ;</li>
      <li>les règles du clavier et de la souris ;</li>
      <li>le balisage et les classes CSS ;</li>
      <li>
        les règles métier : où aller après Entrée, que faire d'un collage.
      </li>
    </ul>
    <aside className="notes">
      Chaque ajout touche à tout, et rien ne se teste sans monter le composant.
    </aside>
  </Slide>,
]
