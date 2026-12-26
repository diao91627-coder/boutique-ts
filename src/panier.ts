import type { LignePanier, Produit } from "./types.ts";

export function ajouterAuPanier(
    panier: LignePanier[],
    produit: Produit
): LignePanier[] {
    if (quantiteDans(panier, produit.id) >= produit.stock) return panier;

    const existe = panier.some(
        ligne => ligne.produit.id === produit.id
    );

    if (existe) {
        return panier.map(ligne =>
            ligne.produit.id === produit.id
                ? { ...ligne, quantite: ligne.quantite + 1 }
                : ligne
        );
    }

    return [...panier, { produit, quantite: 1 }];
}

export function retirerDuPanier(
    panier: LignePanier[],
    id: number
): LignePanier[] {
    return panier.filter(
        ligne => ligne.produit.id !== id
    );
}

export function nombreArticles(panier: LignePanier[]): number {
    return panier.reduce(
        (total, ligne) => total + ligne.quantite,
        0
    );
}
export function totalPanier(panier: LignePanier[]): number {
    return panier.reduce(
        (total, ligne) =>
            total + ligne.produit.prix * ligne.quantite,
        0
    );
}
export function quantiteDans(panier: LignePanier[], idProduit: number): number {
  return panier.find((l) => l.produit.id === idProduit)?.quantite ?? 0;
}
export function changerQuantite(panier: LignePanier[], idProduit: number, ecart: number): LignePanier[] {
  return panier
    .map((l) =>
      l.produit.id === idProduit
        ? { ...l, quantite: Math.min(l.quantite + ecart, l.produit.stock) }
        : l,
    )
    .filter((l) => l.quantite > 0);
}