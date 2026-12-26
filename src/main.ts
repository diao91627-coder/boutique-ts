import "./style.css";
import { formatPrix } from "./outils.ts";
import type { Produit, LignePanier } from "./types.ts";
import { catalogue } from "./catalogue.ts";
import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  totalPanier,
  quantiteDans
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

let panier: LignePanier[] = [];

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
  const produits = produitsAffiches();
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

  panier.forEach((ligne) => {
    const element = document.createElement("li");
    const texte = document.createElement("span");
    texte.textContent = `${ligne.quantite} x ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)}`;

    const retirer = document.createElement("button");
    retirer.type = "button";
    retirer.textContent = "Retirer";
    retirer.addEventListener("click", () => {
      panier = retirerDuPanier(panier, ligne.produit.id);
      afficherPanier();
    });

    element.append(texte, retirer);
    listePanier.append(element);
  });

  compteur.textContent = String(nombreArticles(panier));
  zoneTotal.textContent = formatPrix(totalPanier(panier));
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