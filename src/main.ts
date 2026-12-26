import "./style.css";
import { formatPrix, trierProduits, estTri } from "./outils.ts";
import type { Produit, LignePanier, Tri } from "./types.ts";
import { catalogue } from "./catalogue.ts";
import { texteVersPanier } from "./outils";
import {  panierVersTexte } from "./outils";
import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  resumeCommande,
  codeValide,
  quantiteDans,
  changerQuantite
} from "./panier.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const messageVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider");

const CLE_PANIER = "boutique-panier";
let panier: LignePanier[] = texteVersPanier(localStorage.getItem(CLE_PANIER), catalogue);
let tri: Tri = "aucun";
let codePromo = "";
const formPromo = trouver<HTMLFormElement>("#form-promo");
const champCode = trouver<HTMLInputElement>("#code");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");
const zoneSousTotal = trouver<HTMLSpanElement>("#sous-total");
const zoneRemise = trouver<HTMLSpanElement>("#remise");
const zoneLivraison = trouver<HTMLSpanElement>("#livraison");
const choixTri = trouver<HTMLSelectElement>("#tri");

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const stock = document.createElement("p");
  const bouton = document.createElement("button");
  bouton.type = "button";
  const reste = produit.stock - quantiteDans(panier, produit.id);

  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste <= 0) {
    stock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    stock.textContent =
      reste <= 3 ? `Plus que ${reste} disponible(s)` : `En stock : ${reste}`;
    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
    });
  }

  carte.append(titre, prix, stock, bouton);
  return carte;
}

function produitsAffiches(): Produit[] {
  const texte = champRecherche.value.trim().toLowerCase();
  const choix = filtreCategorie.value;
  return catalogue.filter(
    (p) =>
      (choix === "toutes" || p.categorie === choix) &&
      p.nom.toLowerCase().includes(texte),
  );
}

function afficherCatalogue(): void {
  const produits = trierProduits(produitsAffiches(), tri);
  if (produits.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }
  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

function afficherPanier(): void {
  listePanier.replaceChildren();
  localStorage.setItem(CLE_PANIER, panierVersTexte(panier));


panier.forEach((ligne) => {
    const element = document.createElement("li");
    const id = ligne.produit.id;

    const bouton = (label: string, action: () => void) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", () => {
        action();
        afficherPanier();
      });
      return b;
    };

    const moins = bouton("-", () => (panier = changerQuantite(panier, id, -1)));
    const plus = bouton("+", () => (panier = changerQuantite(panier, id, 1)));
    plus.disabled = ligne.quantite >= ligne.produit.stock;
    const retirer = bouton("Retirer", () => (panier = retirerDuPanier(panier, id)));

    const texte = `${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)}`;
    element.append(moins, ` ${ligne.quantite} `, plus, ` ${texte} `, retirer);
    listePanier.append(element);
  });

  compteur.textContent = String(nombreArticles(panier));
const r = resumeCommande(panier, codePromo);
zoneSousTotal.textContent = formatPrix(r.sousTotal);
zoneRemise.textContent = formatPrix(r.remise);
zoneLivraison.textContent = r.livraison === 0 ? "Offerte" : formatPrix(r.livraison);
zoneTotal.textContent = formatPrix(r.total);
  messageVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0;
  afficherCatalogue();
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
boutonVider.addEventListener("click", () => {
  if (confirm("Vider le panier ?")) {
    panier = [];
    afficherPanier();
  }
});

afficherPanier();
choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    tri = choixTri.value;
    afficherCatalogue();
  }
});
formPromo.addEventListener("submit", (e) => {
  e.preventDefault();
  codePromo = champCode.value;
  messagePromo.textContent = codeValide(codePromo)
    ? "Code TERANGA10 appliqué : 10 % de remise."
    : "Code inconnu.";
  afficherPanier();
});