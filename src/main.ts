import "./style.css";
import { formatPrix } from "./outils.ts";
// import type { Produit } from "./types.ts";
import type { Produit, LignePanier } from "./types.ts";
import { catalogue } from "./catalogue.ts";
import {
    ajouterAuPanier,
    retirerDuPanier,
    nombreArticles,
    totalPanier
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


function creerCarte(produit: Produit): HTMLElement {
    const carte = document.createElement("article");
    carte.className = "carte";

    const titre = document.createElement("h3");
    titre.textContent = produit.nom;

    const prix = document.createElement("p");
    prix.className = "prix";
    prix.textContent = formatPrix(produit.prix);

    const bouton = document.createElement("button");
    bouton.type = "button";

    if (produit.stock === 0) {
        bouton.textContent = "Épuisé";
        bouton.disabled = true;
    } else {
        bouton.textContent = "Ajouter au panier";
        bouton.addEventListener("click", () => {
    panier = ajouterAuPanier(panier, produit);
    afficherPanier();
});
    }
    

    carte.append(titre, prix, bouton);

    return carte;
    
}
function afficherPanier(): void {
    listePanier.replaceChildren();

    panier.forEach(ligne => {
        const element = document.createElement("li");

        const texte = document.createElement("span");
        texte.textContent =
            `${ligne.produit.nom} x ${ligne.quantite} - ${formatPrix(ligne.produit.prix * ligne.quantite)}`;

        const boutonRetirer = document.createElement("button");
        boutonRetirer.textContent = "Retirer";
        boutonRetirer.type = "button";

        boutonRetirer.addEventListener("click", () => {
            panier = retirerDuPanier(panier, ligne.produit.id);
            afficherPanier();
        });

        element.append(texte, boutonRetirer);
        listePanier.append(element);
    });

    compteur.textContent = String(nombreArticles(panier));
    zoneTotal.textContent = formatPrix(totalPanier(panier));
}

function produitsAffiches(): Produit[] {
  const texte = champRecherche.value.trim().toLowerCase();
  const choix = filtreCategorie.value;

  return catalogue.filter((p) => {
    const bonneCategorie = choix === "toutes" || p.categorie === choix;
    const bonNom = p.nom.toLowerCase().includes(texte);
    return bonneCategorie && bonNom;
  });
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
afficherCatalogue();
let panier: LignePanier[] = [];
afficherPanier();
champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
