import test from "node:test";
import assert from "node:assert/strict";
import { findAlternativeOutfit, generateDistinctOutfit, generateOutfits } from "../public/js/shared/outfit-generator.js";
import {
  GARMENT_TYPES,
  SLOTS,
  validateOutfit,
} from "../public/js/shared/outfit-matcher.js";

const wardrobe = [
  { id: "tee", name: "t-shirt blanc", colors: "blanc" },
  { id: "tee2", name: "t-shirt noir", colors: "noir" },
  { id: "polo", name: "polo bleu marine", colors: "bleu marine" },
  { id: "shirt", name: "chemise blanche", colors: "blanc" },
  { id: "pull", name: "pull beige", colors: "beige" },
  { id: "hoodie", name: "hoodie noir", colors: "noir" },
  { id: "jean", name: "jean brut", colors: "bleu" },
  { id: "pant", name: "pantalon noir", colors: "noir" },
  { id: "sneakers", name: "baskets blanches", colors: "blanc" },
  { id: "loafers", name: "mocassins noirs", colors: "noir" },
  { id: "coat", name: "manteau gris", colors: "gris" },
  { id: "tie", name: "cravate bleu marine", colors: "bleu marine" },
];

test("generateOutfits produit des tenues valides avec couche chaude", () => {
  const weather = { min: -1, max: -1, rain: 20 };
  for (const style of ["casual", "chic", "minimaliste", "streetwear"]) {
    const outfits = generateOutfits(wardrobe, style, 6, 0, weather);
    assert.ok(outfits.length > 0, `${style} doit produire des tenues`);
    for (const outfit of outfits) {
      const validation = validateOutfit(outfit, outfit.style || style, weather);
      assert.equal(validation.isValid, true, `${style} : ${validation.errors.join(" ")}`);
      const types = outfit.pieces.map((piece) => piece.type);
      assert.ok(
        types.includes(GARMENT_TYPES.PULL) || types.includes(GARMENT_TYPES.HOODIE),
        `${style} doit contenir un pull ou un hoodie`,
      );
      assert.ok(outfit.pieces.some((piece) => piece.slot === SLOTS.VESTE));
    }
  }
});

test("generateOutfits respecte les bases de Chic, Minimaliste et Streetwear", () => {
  for (const style of ["chic", "minimaliste"]) {
    const outfits = generateOutfits(wardrobe, style, 6, 2, { min: 12, max: 18 });
    for (const outfit of outfits) {
      const types = outfit.pieces.map((piece) => piece.type);
      assert.ok(!types.includes(GARMENT_TYPES.TSHIRT), `${style} ne doit pas sortir de t-shirt`);
      assert.ok(!types.includes(GARMENT_TYPES.HOODIE), `${style} ne doit pas sortir de hoodie`);
      assert.ok(
        types.includes(GARMENT_TYPES.CHEMISE) || types.includes(GARMENT_TYPES.POLO),
        `${style} doit utiliser chemise ou polo`,
      );
    }
  }

  const streetwearOutfits = generateOutfits(wardrobe, "streetwear", 8, 3, { min: 12, max: 18 });
  for (const outfit of streetwearOutfits) {
    const types = outfit.pieces.map((piece) => piece.type);
    assert.ok(!types.includes(GARMENT_TYPES.POLO), "Streetwear ne doit pas sortir de polo");
    assert.ok(!types.includes(GARMENT_TYPES.CHEMISE), "Streetwear ne doit pas sortir de chemise");
    assert.ok(types.includes(GARMENT_TYPES.TSHIRT), "Streetwear doit utiliser un t-shirt");
  }
});

test("generateDistinctOutfit produit trois compositions Chic distinctes et issues du dressing", () => {
  const formalWardrobe = [
    { id: "shirt-white", name: "chemise blanche", colors: "blanc" },
    { id: "shirt-blue", name: "chemise bleu marine", colors: "bleu marine" },
    { id: "shirt-gray", name: "chemise grise", colors: "gris" },
    { id: "pull-beige", name: "pull beige", colors: "beige" },
    { id: "pull-black", name: "pull noir", colors: "noir" },
    { id: "pants-black", name: "pantalon noir", colors: "noir" },
    { id: "pants-blue", name: "pantalon bleu marine", colors: "bleu marine" },
    { id: "pants-gray", name: "pantalon gris", colors: "gris" },
    { id: "shoes-black", name: "mocassins noirs", colors: "noir" },
    { id: "shoes-white", name: "baskets blanches", colors: "blanc" },
    { id: "shoes-navy", name: "chaussures bleu marine", colors: "bleu marine" },
  ];
  const week = [];

  for (let day = 0; day < 3; day += 1) {
    const outfit = generateDistinctOutfit(formalWardrobe, "chic", week, { min: 15, max: 18 });
    assert.ok(outfit, `la journée ${day + 1} doit recevoir une tenue`);
    assert.equal(validateOutfit(outfit, "chic", { min: 15, max: 18 }).isValid, true);
    assert.ok(outfit.pieces.every((piece) => formalWardrobe.some((owned) => owned.id === piece.id)));
    week.push(outfit);
  }

  const signatures = week.map((outfit) => outfit.pieces.map((piece) => piece.id).sort().join("|"));
  assert.equal(new Set(signatures).size, 3);
});

test("generateDistinctOutfit trouve cinq propositions quand le dressing le permet", () => {
  const formalWardrobe = [
    { id: "shirt-white", name: "chemise blanche", colors: "blanc" },
    { id: "shirt-blue", name: "chemise bleu marine", colors: "bleu marine" },
    { id: "shirt-gray", name: "chemise grise", colors: "gris" },
    { id: "pull-beige", name: "pull beige", colors: "beige" },
    { id: "pull-black", name: "pull noir", colors: "noir" },
    { id: "pants-black", name: "pantalon noir", colors: "noir" },
    { id: "pants-blue", name: "pantalon bleu marine", colors: "bleu marine" },
    { id: "pants-gray", name: "pantalon gris", colors: "gris" },
    { id: "shoes-black", name: "mocassins noirs", colors: "noir" },
    { id: "shoes-white", name: "baskets blanches", colors: "blanc" },
    { id: "shoes-navy", name: "chaussures bleu marine", colors: "bleu marine" },
  ];
  const week = [];

  for (let day = 0; day < 5; day += 1) {
    const outfit = generateDistinctOutfit(formalWardrobe, "chic", week, { min: 15, max: 18 });
    assert.ok(outfit, `la journée ${day + 1} doit recevoir une tenue Chic distincte`);
    assert.equal(validateOutfit(outfit, "chic", { min: 15, max: 18 }).isValid, true);
    week.push(outfit);
  }

  assert.equal(new Set(week.map((outfit) => outfit.pieces.map((piece) => piece.id).sort().join("|"))).size, 5);
});

test("generateDistinctOutfit signale quand un dressing ne permet aucune autre combinaison", () => {
  const tinyWardrobe = [
    { id: "tee", name: "t-shirt blanc", colors: "blanc" },
    { id: "hoodie", name: "hoodie noir", colors: "noir" },
    { id: "jean", name: "jean brut", colors: "bleu" },
    { id: "shoes", name: "baskets blanches", colors: "blanc" },
  ];
  const first = generateDistinctOutfit(tinyWardrobe, "casual", [], { min: 18, max: 20 });
  assert.ok(first);
  assert.equal(generateDistinctOutfit(tinyWardrobe, "casual", [first], { min: 18, max: 20 }), null);
});

test("generateDistinctOutfit réutilise des pièces si cela permet un autre look", () => {
  const limitedWardrobe = [
    { id: "tee-white", name: "t-shirt blanc", colors: "blanc" },
    { id: "tee-black", name: "t-shirt noir", colors: "noir" },
    { id: "hoodie", name: "hoodie gris", colors: "gris" },
    { id: "jean", name: "jean brut", colors: "bleu" },
    { id: "sneakers", name: "baskets blanches", colors: "blanc" },
  ];
  const first = generateDistinctOutfit(limitedWardrobe, "casual", [], { min: 18, max: 20 });
  const second = generateDistinctOutfit(limitedWardrobe, "casual", [first], { min: 18, max: 20 });

  assert.ok(first);
  assert.ok(second, "le second haut permet une autre combinaison même si les autres pièces sont réutilisées");
  assert.notDeepEqual(
    second.pieces.map((piece) => piece.id).sort(),
    first.pieces.map((piece) => piece.id).sort(),
  );
  assert.ok(second.pieces.some((piece) => first.pieces.some((oldPiece) => oldPiece.id === piece.id)));
});

test("une alternative Chic reste valide et utilise le dressing disponible", () => {
  const formalWardrobe = [
    { id: "shirt-white", name: "chemise blanche", colors: "blanc" },
    { id: "shirt-blue", name: "chemise bleu marine", colors: "bleu marine" },
    { id: "pull-beige", name: "pull beige", colors: "beige" },
    { id: "pull-black", name: "pull noir", colors: "noir" },
    { id: "pants-black", name: "pantalon noir", colors: "noir" },
    { id: "pants-blue", name: "pantalon bleu marine", colors: "bleu marine" },
    { id: "shoes-black", name: "mocassins noirs", colors: "noir" },
    { id: "shoes-brown", name: "bottines marron", colors: "marron" },
  ];
  const existing = {
    id: "monday-outfit",
    name: "Lundi",
    style: "chic",
    styleBadge: "Chic",
    weather: { min: 18, max: 22, rain: 0 },
    pieces: [formalWardrobe[0], formalWardrobe[2], formalWardrobe[4], formalWardrobe[6]],
  };

  const alternative = findAlternativeOutfit(existing, formalWardrobe, 0);

  assert.ok(alternative, "une combinaison différente doit être trouvée");
  assert.equal(alternative.style, "chic");
  assert.notDeepEqual(
    alternative.pieces.map(({ id }) => id).sort(),
    existing.pieces.map(({ id }) => id).sort(),
  );
  assert.ok(alternative.pieces.every((piece) => formalWardrobe.some((available) => available.id === piece.id)));
  assert.equal(validateOutfit(alternative, "chic", existing.weather).isValid, true);
});

test("la régénération Chic compose une tenue complète en ignorant les anciennes pièces", () => {
  const formalWardrobe = [
    { id: "shirt-white", name: "chemise blanche", colors: "blanc" },
    { id: "shirt-blue", name: "chemise bleu marine", colors: "bleu marine" },
    { id: "pull-beige", name: "pull beige", colors: "beige" },
    { id: "pull-black", name: "pull noir", colors: "noir" },
    { id: "pants-black", name: "pantalon noir", colors: "noir" },
    { id: "pants-blue", name: "pantalon bleu marine", colors: "bleu marine" },
    { id: "shoes-black", name: "mocassins noirs", colors: "noir" },
    { id: "shoes-brown", name: "bottines marron", colors: "marron" },
  ];
  const previous = {
    name: "Lundi",
    style: "chic",
    weather: { min: 18, max: 22, rain: 0 },
    pieces: [formalWardrobe[0], formalWardrobe[2], formalWardrobe[4], formalWardrobe[6]],
  };

  const replacement = findAlternativeOutfit(previous, formalWardrobe);

  assert.ok(replacement, "une nouvelle tenue Chic doit être proposée");
  assert.equal(replacement.style, "chic");
  assert.ok(replacement.pieces.every((piece) => formalWardrobe.some((available) => available.id === piece.id)));
  assert.ok(replacement.pieces.length >= 4, "la tenue entière est recomposée");
  assert.ok(
    replacement.pieces.every((piece) => !previous.pieces.some((oldPiece) => oldPiece.id === piece.id)),
    "l'ancienne composition ne doit pas imposer ses pièces lorsqu'une tenue complète alternative existe",
  );
  assert.equal(validateOutfit(replacement, "chic", previous.weather).isValid, true);
});

test("la régénération Chic ajoute une veste disponible quand il gèle", () => {
  const coldWardrobe = [
    { id: "shirt-white", name: "chemise blanche", colors: "blanc" },
    { id: "shirt-navy", name: "chemise bleu marine", colors: "bleu marine" },
    { id: "pull-beige", name: "pull beige", colors: "beige" },
    { id: "pants-black", name: "pantalon noir", colors: "noir" },
    { id: "pants-navy", name: "pantalon bleu marine", colors: "bleu marine" },
    { id: "shoes-black", name: "mocassins noirs", colors: "noir" },
    { id: "coat-gray", name: "manteau gris", colors: "gris" },
  ];
  const freezingWeather = { min: -1, max: -1, rain: 0 };
  const current = {
    name: "Lundi",
    style: "chic",
    weather: freezingWeather,
    pieces: [coldWardrobe[0], coldWardrobe[2], coldWardrobe[3], coldWardrobe[5]],
  };

  const replacement = findAlternativeOutfit(current, coldWardrobe);

  assert.ok(replacement, "une nouvelle tenue doit être générée");
  assert.ok(
    replacement.pieces.some((piece) => piece.slot === SLOTS.VESTE),
    "un manteau ou une veste disponible doit compléter la tenue par température négative",
  );
});

test("la régénération Chic assortit la couleur des chaussures au reste de la tenue", () => {
  const wardrobeWithoutFormalShoes = [
    { id: "shirt-white", name: "chemise blanche", colors: "blanc" },
    { id: "shirt-blue", name: "chemise bleu marine", colors: "bleu marine" },
    { id: "pull-beige", name: "pull beige", colors: "beige" },
    { id: "pull-black", name: "pull noir", colors: "noir" },
    { id: "pants-black", name: "pantalon noir", colors: "noir" },
    { id: "pants-blue", name: "pantalon bleu marine", colors: "bleu marine" },
    { id: "sneakers-white", name: "baskets blanches", colors: "blanc" },
  ];
  const existing = {
    name: "Lundi",
    style: "chic",
    pieces: [wardrobeWithoutFormalShoes[0], wardrobeWithoutFormalShoes[2], wardrobeWithoutFormalShoes[4], wardrobeWithoutFormalShoes[6]],
  };

  const replacement = findAlternativeOutfit(existing, wardrobeWithoutFormalShoes);

  assert.ok(replacement);
  assert.equal(replacement.style, "chic");
  assert.ok(replacement.pieces.some((piece) => piece.type === GARMENT_TYPES.BASKETS));
  assert.equal(validateOutfit(replacement, "chic").isValid, true);
});

test("Modifier une tenue Chic régénère une composition différente depuis le dressing", () => {
  const formalWardrobe = [
    { id: "shirt-white", name: "chemise blanche", colors: "blanc" },
    { id: "shirt-blue", name: "chemise bleu marine", colors: "bleu marine" },
    { id: "pull-beige", name: "pull beige", colors: "beige" },
    { id: "pull-black", name: "pull noir", colors: "noir" },
    { id: "pants-black", name: "pantalon noir", colors: "noir" },
    { id: "pants-blue", name: "pantalon bleu marine", colors: "bleu marine" },
    { id: "shoes-black", name: "mocassins noirs", colors: "noir" },
    { id: "shoes-brown", name: "bottines marron", colors: "marron" },
  ];
  const current = {
    name: "Lundi",
    style: "chic",
    weather: { min: 18, max: 22, rain: 0 },
    pieces: [formalWardrobe[0], formalWardrobe[2], formalWardrobe[4], formalWardrobe[6]],
  };
  const otherWeekdayLook = {
    name: "Vendredi",
    style: "chic",
    pieces: [formalWardrobe[1], formalWardrobe[3], formalWardrobe[5], formalWardrobe[7]],
  };

  const alternative = findAlternativeOutfit(
    { ...current, _editHistory: ["historique-de-propositions-epuise"] },
    formalWardrobe,
    0,
    [otherWeekdayLook],
  );

  assert.ok(alternative, "une autre proposition Chic doit être générée depuis le dressing");
  assert.equal(alternative.style, "chic");
  assert.equal(alternative.name, "Lundi");
  assert.notDeepEqual(
    alternative.pieces.map(({ id }) => id).sort(),
    current.pieces.map(({ id }) => id).sort(),
  );
  assert.ok(alternative.pieces.every((piece) => formalWardrobe.some((available) => available.id === piece.id)));
});

test("le dernier essai Chic génère une composition même après épuisement de l'historique", () => {
  const formalWardrobe = [
    { id: "shirt-white", name: "chemise blanche", colors: "blanc" },
    { id: "shirt-blue", name: "chemise bleu marine", colors: "bleu marine" },
    { id: "pull-beige", name: "pull beige", colors: "beige" },
    { id: "pull-black", name: "pull noir", colors: "noir" },
    { id: "pants-black", name: "pantalon noir", colors: "noir" },
    { id: "pants-blue", name: "pantalon bleu marine", colors: "bleu marine" },
    { id: "shoes-black", name: "mocassins noirs", colors: "noir" },
    { id: "shoes-brown", name: "bottines marron", colors: "marron" },
  ];
  const allSignatures = [];
  for (const shirt of formalWardrobe.slice(0, 2)) {
    for (const pull of formalWardrobe.slice(2, 4)) {
      for (const pants of formalWardrobe.slice(4, 6)) {
        for (const shoes of formalWardrobe.slice(6, 8)) {
          allSignatures.push([shirt.id, pull.id, pants.id, shoes.id].sort().join("|"));
        }
      }
    }
  }
  const current = {
    name: "Lundi",
    style: "chic",
    weather: { min: 18, max: 22, rain: 0 },
    pieces: [
      { name: "chemise blanche", colors: "blanc" },
      { name: "pull beige", colors: "beige" },
      { name: "pantalon noir", colors: "noir" },
      { name: "mocassins noirs", colors: "noir" },
    ],
    _editHistory: allSignatures,
  };

  const alternative = findAlternativeOutfit(current, formalWardrobe);

  assert.ok(alternative, "le générateur doit relancer la recherche après l'historique");
  assert.equal(alternative.style, "chic");
  assert.ok(alternative.pieces.every((piece) => formalWardrobe.some((available) => available.id === piece.id)));
});

test("Streetwear privilégie les pièces qui donnent un vrai caractère urbain", () => {
  const streetwearWardrobe = [
    ...wardrobe,
    { id: "graphic-tee", name: "T-shirt noir imprimé graphique", colors: "noir", pattern: "motif" },
    { id: "oversized-hoodie", name: "Hoodie noir oversize", colors: "noir" },
    { id: "cargo-pants", name: "Pantalon cargo kaki", colors: "kaki" },
  ];
  const [outfit] = generateOutfits(streetwearWardrobe, "streetwear", 1, 0, { min: 6, max: 11, rain: 3 });
  const pieceIds = outfit.pieces.map((piece) => piece.id);
  assert.ok(pieceIds.includes("graphic-tee"), "le t-shirt graphique doit être préféré au t-shirt beige basique");
  assert.ok(pieceIds.includes("oversized-hoodie"), "le hoodie oversize doit être préféré au pull beige");
  assert.ok(pieceIds.includes("cargo-pants"), "le pantalon cargo doit être préféré au pantalon classique");
});
