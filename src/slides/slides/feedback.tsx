import { Slide } from "@revealjs/react"

export const feedbackSlides = [
  <Slide key="good">
    <h2>Ce qui a bien marché</h2>
    <ul>
      <li>
        <code>createGridFocus</code> : la navigation clavier, avec un seul arrêt
        de tabulation
      </li>
      <li>
        <code>createInlineEdit</code> : l'édition et le retour du focus
      </li>
      <li>
        <code>createCellRange</code> : glisser, Maj, lignes et colonnes,
        annonces aux lecteurs d'écran
      </li>
      <li>
        <code>Dialog</code> : l'aide clavier, sans gérer le focus à la main
      </li>
    </ul>
    <aside className="notes">
      Décisions D2, D4, D11 et D12 de documentation/ui-sdk-decisions.md.
    </aside>
  </Slide>,

  <Slide key="bad">
    <h2>Ce qui nous a surpris</h2>
    <ul>
      <li>Aucun composant tableau : il faut écrire sa propre primitive</li>
      <li>
        Sans <code>id</code> unique, tous les en-têtes partagent une instance
      </li>
      <li>
        Sans <code>preventDefault</code>, le clic sur un en-tête perd le focus
      </li>
      <li>La sélection reste après validation si on ne l'efface pas</li>
      <li>
        Une touche tapée avant le montage de l'éditeur est perdue (saisie
        automatisée)
      </li>
    </ul>
    <aside className="notes">
      Décisions D1, D4, D14 et D16. Le dernier point ne s'observe qu'avec une
      frappe synthétique instantanée.
    </aside>
  </Slide>,

  <Slide key="verdict">
    <h2>Bilan : positif, avec des réserves</h2>
    <ul>
      <li>
        À réutiliser pour des composants au{" "}
        <strong>comportement complexe</strong>
      </li>
      <li>Des pièges à connaître, et une version encore en bêta</li>
      <li>
        Restent à notre charge : la logique métier, le style, le découpage en
        couches
      </li>
    </ul>
    <p>Questions ?</p>
    <aside className="notes">
      La séparation en couches vaut aussi sans UI SDK : commencer par sortir les
      règles pures du composant.
    </aside>
  </Slide>,
]
