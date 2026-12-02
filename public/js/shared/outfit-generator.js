// outfit-generator.js – génération pure de tenues, partagée entre le planning
// hebdomadaire et le mode valise. Aucun accès au DOM ni à Firebase.
import {
  FORMAL_BASE_TYPES,
  FORMAL_NECKWEAR_STYLES,
  GARMENT_TYPES,
  SLOTS,
  STREETWEAR_BASE_TYPES,
  buildOutfit,
  getEffectiveTemperature,
  getRainProbability,
  isFormalNeckwear,
  isShirt,
  migrateGarment,
  normalizeGarmentSlot,
  repairOrDiscardOutfit,
  resolveFormalOutfit,
  scoreStyle,
  shoeColorMatchesOutfit,
  validateOutfit,
} from "./outfit-matcher.js";
import { canonicalStyleKey as canonicalStyleKeyFromRules } from "./styles/style-rules.js";
import { getStyleLabel, normalizeRequestedStyle } from "./styles/style-utils.js";

function normalizeLabel(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const STYLEMATE_RULES = {
  rock: {
    vibe: "rock et affirmé",
    keywords: ["rock", "cuir", "noir", "denim", "biker", "clou"],
    palette: ["noir", "gris", "rouge", "blanc"],
  },
  streetwear: {
    vibe: "streetwear et urbain",
    keywords: ["hoodie", "sweat", "oversize", "sneaker", "jogger", "logo"],
    palette: ["noir", "blanc", "gris", "kaki", "bleu"],
  },
  casual: {
    vibe: "casual et confortable",
    keywords: ["jean", "coton", "simple", "confort", "basique", "t-shirt", "sneaker"],
    palette: ["bleu", "blanc", "gris", "beige", "noir"],
  },
  minimaliste: {
    vibe: "minimaliste et épuré",
    keywords: ["uni", "simple", "épuré", "basique", "clean", "neutre"],
    palette: ["noir", "blanc", "gris", "beige", "bleu marine"],
  },
  chic: {
    vibe: "chic et raffiné",
    keywords: ["soie", "satin", "blazer", "tailleur", "talon", "costume", "élégant"],
    palette: ["noir", "blanc", "rouge", "beige"],
  },
};

function styleMateRule(styleName) {
  return STYLEMATE_RULES[canonicalStyleKeyFromRules(styleName)] || null;
}

function styleMateText(piece) {
  return [
    piece.name,
    piece.description,
    piece.category,
    piece.type,
    piece.slot,
    piece.garmentType,
    piece.colors,
    piece.pattern,
    Array.isArray(piece.styles) ? piece.styles.join(" ") : "",
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function classifyClothing(piece) {
  const migrated = migrateGarment(piece);
  const slot = migrated?.slot || null;
  const type = migrated?.type || GARMENT_TYPES.AUTRE;
  const categoryBySlot = {
    [SLOTS.BASE]: "haut",
    [SLOTS.COUCHE]: "haut",
    [SLOTS.VESTE]: "manteau",
    [SLOTS.BAS]: "bas",
    [SLOTS.ROBE]: "robe",
    [SLOTS.CHAUSSURES]: "chaussures",
    [SLOTS.ACCESSOIRE]: "accessoires",
  };
  return {
    type,
    category: categoryBySlot[slot] || "autre",
    layer: slot === SLOTS.BASE ? "base" : slot === SLOTS.COUCHE ? "warm" : null,
  };
}

function styleMateCompatibilityScore(piece, styleName) {
  const rule = styleMateRule(styleName);
  if (!rule) return 5;
  const text = styleMateText(piece);
  let score = 5;
  rule.keywords.forEach((keyword) => {
    if (text.includes(keyword.toLowerCase())) score += 3;
  });
  if (piece.colors) {
    const pieceColors = piece.colors.toLowerCase().split(/[,\s]+/);
    const hasMatchingColor = pieceColors.some((c) =>
      rule.palette.some((p) => p.includes(c) || c.includes(p)),
    );
    if (hasMatchingColor) score += 2;
  }
  return Math.min(score, 10);
}

function styleMateIsLayer(piece) {
  return (
    piece.category === "manteau" ||
    normalizeGarmentSlot(piece) === SLOTS.COUCHE ||
    normalizeGarmentSlot(piece) === SLOTS.VESTE ||
    /manteau|veste|blouson|parka|trench|jacket|coat|pull|sweater|sweat|hoodie|gilet|cardigan/.test(
      styleMateText(piece),
    )
  );
}

function styleMateIsPattern(piece) {
  return (
    piece.pattern === "motif" ||
    /motif|imprim[ée]|carreaux|rayure|ray[ée]|fleur|floral|pois|graphique|vichy|pied-de-poule|prince-de-galles/.test(
      styleMateText(piece),
    )
  );
}

function styleMateIsRockOrMetal(piece) {
  return /rock|m[ée]tal|metal|punk|goth|grunge|acdc|nirvana|metallica|ramones|iron maiden|motorhead|band tee/.test(
    styleMateText(piece),
  );
}

function styleMateIsGraphicTop(piece) {
  return (
    piece.category === "haut" &&
    /t[- ]?shirt|tee\b|hoodie|sweat/.test(styleMateText(piece)) &&
    (styleMateIsPattern(piece) || styleMateIsRockOrMetal(piece))
  );
}

function styleMateDescribe(outfit, rule) {
  const parts = [];
  if (rule?.vibe) parts.push(`Look ${rule.vibe}`);
  const patternCount = outfit.pieces.filter(styleMateIsPattern).length;
  if (patternCount === 1) parts.push("pièce forte mise en valeur");
  else if (patternCount === 0) parts.push("harmonie sobre et épurée");
  if (outfit.pieces.some(styleMateIsLayer)) parts.push("superposition soignée");
  return parts.length ? parts.join(" · ") : "Tenue équilibrée et adaptée";
}

function scoreOutfitForStyle(outfit, styleName) {
  const pieces = outfit.pieces || [];
  if (!pieces.length) return 0;
  const compatibilitySum = pieces.reduce(
    (sum, piece) => sum + styleMateCompatibilityScore(piece, styleName),
    0,
  );
  const avg = compatibilitySum / pieces.length;
  const isRock = canonicalStyleKeyFromRules(styleName) === "rock";
  const isStreetwear = canonicalStyleKeyFromRules(styleName) === "streetwear";
  const hasGraphicTop = pieces.some(styleMateIsGraphicTop);
  const hasRockAccessory = pieces.some(styleMateIsRockOrMetal);
  const rockBonus = isRock && hasGraphicTop && hasRockAccessory ? 1.5 : 0;
  const streetwearBonus = isStreetwear
    ? pieces.reduce((sum, piece) => sum + scoreStyle(piece, styleName), 0) / pieces.length
    : 0;
  return avg + rockBonus + streetwearBonus;
}

function requiresOuterwear(weather) {
  if (!weather) return false;
  const min = weather.min ?? weather.temperature_min;
  const max = weather.max ?? weather.temperature_max;
  const effective = getEffectiveTemperature(weather);
  return (
    (typeof min === "number" && min < 16) ||
    (typeof max === "number" && max < 16) ||
    (effective !== null && effective < 16) ||
    getRainProbability(weather) >= 40
  );
}

function isWarmWeather(weather) {
  return Number(weather?.max ?? weather?.temperature_max ?? 20) > 24;
}

function outfitRespectsWeather(pieces, weather, wardrobe = []) {
  if (!weather) return true;
  const outerwearAvailable = wardrobe.some(
    (piece) => normalizeGarmentSlot(migrateGarment(piece) || piece) === SLOTS.VESTE,
  );
  const outerwearSelected = pieces.some((piece) => normalizeGarmentSlot(piece) === SLOTS.VESTE);
  if (requiresOuterwear(weather) && outerwearAvailable && !outerwearSelected) return false;

  const rain = Number(weather.rain ?? weather.probabilite_pluie ?? 0);
  const precipitation = normalizeLabel(weather.precipitations || weather.type);
  const wet = rain > 50 || /bruine|pluie|neige|storm|orage/.test(precipitation);

  // La couche chaude (pull ou hoodie) est obligatoire dans toutes les tenues,
  // y compris par temps chaud : on ne rejette donc plus une tenue pour cause
  // de superposition. Seule la pluie reste un critère d'incompatibilité.
  if (
    wet &&
    pieces.some(
      (piece) =>
        piece.category === "chaussures" &&
        /daim|suede|sandale|toile/.test(styleMateText(piece)),
    )
  ) {
    return false;
  }
  return true;
}

const NEUTRAL_COLORS = new Set([
  "noir",
  "blanc",
  "gris",
  "beige",
  "écru",
  "blanc cassé",
  "marine",
  "bleu marine",
]);
const BRIGHT_COLORS = new Set([
  "rouge",
  "orange",
  "rose",
  "rose vif",
  "jaune",
  "vert vif",
  "bleu vif",
  "violet",
]);

function outfitRespectsColors(pieces, styleName) {
  const colors = pieces.flatMap((piece) =>
    String(piece.colors || "")
      .split(",")
      .flatMap((color) => {
        const normalized = normalizeLabel(color);
        // Conserver aussi les mots d'une couleur composée : « vert kaki » doit
        // pouvoir être rapproché de « vert » et de « kaki ».
        return [normalized, ...normalized.split(/[\s/]+/)].filter(Boolean);
      })
  );
  const uniqueColors = [...new Set(colors)];
  const nonNeutral = uniqueColors.filter((color) => !NEUTRAL_COLORS.has(color));
  const bright = uniqueColors.filter((color) => BRIGHT_COLORS.has(color));
  // Les palettes sont des préférences de style, pas des interdictions. Les
  // anciennes données contiennent souvent des couleurs composées ou absentes
  // du nuancier (p. ex. « vert kaki ») : les rejeter empêchait Casual et Rock
  // de produire une tenue pourtant valide. On écarte seulement les mélanges
  // manifestement trop chargés, avec une tolérance supérieure pour le Rock.
  const maxBrightColors = canonicalStyleKeyFromRules(styleName) === "rock" ? 2 : 1;
  return nonNeutral.length <= 5 && bright.length <= maxBrightColors;
}

function generateOutfits(
  clothes,
  styleName,
  count = 7,
  offsetSeed = 0,
  weather = null,
  avoidIds = new Set(),
) {
  const styleKey = normalizeRequestedStyle(styleName);
  if (!styleKey) return [];
  const rule = styleMateRule(styleKey);
  const classified = clothes.map((piece) => {
    const { category, layer, type } = classifyClothing(piece);
    return { ...piece, type, category, layer };
  });

  const availableRobes = classified.filter((p) => p.category === "robe");
  const availableHauts = classified.filter((p) => p.category === "haut");
  const availableBas = classified.filter((p) => p.category === "bas");
  const availableChaussures = classified.filter((p) => p.category === "chaussures");
  const availableAccessoires = classified.filter((p) => p.category === "accessoires");
  const availableManteaux = classified.filter((p) => p.category === "manteau");

  const outfits = [];
  const generatedSignatures = new Set();
  const pickCandidate = (pool, fallbackPool, step) => {
    let activePool = pool.filter((p) => !avoidIds.has(p.id));
    if (!activePool.length) activePool = pool.length ? pool : fallbackPool;
    if (!activePool.length) return null;
    activePool.sort((a, b) => scoreStyle(b, styleKey) - scoreStyle(a, styleKey));
    const preferredPool = styleKey === "streetwear"
      ? activePool.filter(
          (piece) => scoreStyle(piece, styleKey) >= scoreStyle(activePool[0], styleKey) - 1,
        )
      : activePool;
    return preferredPool[(offsetSeed + step) % preferredPool.length] || preferredPool[0];
  };

  const isRockStyle = styleKey === "rock";
  const isFormalStyleKey = styleKey === "chic" || styleKey === "minimaliste";
  const isNeckwearStyle = FORMAL_NECKWEAR_STYLES.has(styleKey);
  const rockGraphicTops = availableHauts.filter(
    (p) => normalizeGarmentSlot(p) === SLOTS.BASE && styleMateIsGraphicTop(p),
  );
  const rockAccessories = availableAccessoires.filter(styleMateIsRockOrMetal);

  // Uniquement des couches chaudes : un sweat ou un gilet ne satisfait pas la
  // règle « pull ou hoodie ». En Chic/Minimaliste, seul le pull est autorisé.
  const basePool = availableHauts.filter((p) => normalizeGarmentSlot(p) === SLOTS.BASE);
  // Streetwear n'utilise que t-shirt/débardeur comme base. Rock exclut la
  // chemise formelle. Les styles formels utilisent chemise/polo.
  const styleBasePool = styleKey === "streetwear"
    ? basePool.filter((p) => STREETWEAR_BASE_TYPES.has(p.type))
    : isRockStyle
      ? basePool.filter((p) => p.type !== GARMENT_TYPES.CHEMISE)
      : basePool;
  const formalBasePool = basePool.filter((p) => FORMAL_BASE_TYPES.has(p.type));
  const warmLayerPool = availableHauts.filter(
    (p) =>
      normalizeGarmentSlot(p) === SLOTS.COUCHE &&
      (p.type === GARMENT_TYPES.PULL || p.type === GARMENT_TYPES.HOODIE),
  );
  const pullPool = warmLayerPool.filter((p) => p.type === GARMENT_TYPES.PULL);

  for (let index = 0; index < count * 8 && outfits.length < count; index += 1) {
    const pieces = [];
    const usableBasePool = isFormalStyleKey ? formalBasePool : styleBasePool;
    const hasUsableBase = usableBasePool.length > 0 && availableBas.length > 0;
    const useRobe =
      availableRobes.length > 0 &&
      (!hasUsableBase || (!isFormalStyleKey && index % 3 === 2));

    if (useRobe) {
      const robe = pickCandidate(availableRobes, [], index);
      if (robe) pieces.push(robe);
      // Une robe se porte avec un pull : un hoodie exige un t-shirt dessous.
      const pull = pickCandidate(pullPool, [], index + 1);
      if (pull) pieces.push(pull);
    } else {
      let baseHaut = null;
      if (isRockStyle && rockGraphicTops.length) {
        baseHaut = rockGraphicTops[(offsetSeed + index) % rockGraphicTops.length];
      } else {
        baseHaut = pickCandidate(
          isFormalStyleKey ? formalBasePool : styleBasePool,
          [],
          index,
        );
      }
      if (!baseHaut) continue;
      pieces.push(baseHaut);

      const baseIsTshirt = baseHaut.type === GARMENT_TYPES.TSHIRT;
      // Un hoodie n'est compatible qu'avec un t-shirt. Avec une chemise, un
      // polo ou un débardeur, seule une couche pull est valide.
      const compatibleLayers =
        !isFormalStyleKey && baseIsTshirt ? warmLayerPool : pullPool;
      const coucheHaut = pickCandidate(compatibleLayers, [], index + 1);
      if (coucheHaut) pieces.push(coucheHaut);

      const bas = pickCandidate(
        availableBas,
        classified.filter((p) => p.category === "bas"),
        index * 3 + 1,
      );
      if (bas) pieces.push(bas);
    }

    const hasWarmLayer = pieces.some(
      (piece) =>
        normalizeGarmentSlot(piece) === SLOTS.COUCHE &&
        (piece.type === GARMENT_TYPES.PULL || piece.type === GARMENT_TYPES.HOODIE),
    );
    if (!hasWarmLayer) continue;

    const chaussures = pickCandidate(
      availableChaussures,
      classified.filter((p) => p.category === "chaussures"),
      index * 5 + 2,
    );
    if (chaussures) pieces.push(chaussures);

    if (weather && requiresOuterwear(weather) && availableManteaux.length) {
      const manteau = pickCandidate(availableManteaux, [], index);
      if (manteau) pieces.push(manteau);
    }

    if (
      weather &&
      Number(weather.rain ?? weather.probabilite_pluie ?? 0) >= 40 &&
      availableManteaux.length &&
      !pieces.some((piece) => normalizeGarmentSlot(piece) === SLOTS.VESTE)
    ) {
      const manteau = pickCandidate(availableManteaux, [], index + 1);
      if (manteau) pieces.push(manteau);
    }

    const basePiece = pieces.find((p) => normalizeGarmentSlot(p) === SLOTS.BASE);
    const hasChemise = basePiece && isShirt(basePiece);

    const safeAccessories = availableAccessoires.filter((acc) => {
      if (isFormalNeckwear(acc)) {
        return hasChemise && isNeckwearStyle;
      }
      return true;
    });
    const neckwearAvailable = safeAccessories.filter(isFormalNeckwear);

    if (isRockStyle && rockAccessories.length) {
      const accessory = rockAccessories[(offsetSeed + index) % rockAccessories.length];
      if (accessory && !pieces.some((p) => p.id === accessory.id)) {
        pieces.push(accessory);
      }
    } else if (isNeckwearStyle && hasChemise && neckwearAvailable.length) {
      // Chic : cravate ou nœud papillon dès qu'une chemise est présente.
      const neckwear = pickCandidate(neckwearAvailable, [], index);
      if (neckwear && !pieces.some((p) => p.id === neckwear.id)) {
        pieces.push(neckwear);
      }
    } else if (safeAccessories.length && index % 2 === 1) {
      const accessory = pickCandidate(safeAccessories, [], index);
      if (accessory && !pieces.some((p) => p.id === accessory.id)) {
        pieces.push(accessory);
      }
    }

    const validation = validateOutfit({ pieces, style: styleKey, weather });
    let finalPieces = pieces;
    if (!validation.isValid) {
      const repaired = repairOrDiscardOutfit(
        { pieces, style: styleKey, weather },
        styleKey,
        weather,
        clothes,
      );
      if (!repaired) continue;
      finalPieces = repaired.pieces;
    }

    if (finalPieces.length < 2) continue;
    if (!outfitRespectsWeather(finalPieces, weather, clothes)) continue;
    if (!outfitRespectsColors(finalPieces, styleKey)) continue;
    if (styleKey === "chic") {
      const shoes = finalPieces.find((piece) => normalizeGarmentSlot(piece) === SLOTS.CHAUSSURES);
      if (!shoes || !shoeColorMatchesOutfit(shoes, finalPieces.filter((piece) => piece !== shoes))) {
        continue;
      }
    }

    const signature = finalPieces
      .map((piece) => piece.id)
      .sort()
      .join("|");
    if (generatedSignatures.has(signature)) continue;
    generatedSignatures.add(signature);

    const outfit = buildOutfit(finalPieces, styleKey, weather, {
      id: `outfit-${outfits.length + 1}`,
      name: `Tenue ${outfits.length + 1}`,
      styleBadge: getStyleLabel(styleKey),
      description: "",
    });
    if (!outfit) continue;
    outfit.description = styleMateDescribe(outfit, rule);
    outfits.push(outfit);
  }

  outfits.sort((a, b) => scoreOutfitForStyle(b, styleKey) - scoreOutfitForStyle(a, styleKey));
  return outfits.slice(0, count);
}

/**
 * Génère la composition valide la moins semblable aux tenues déjà proposées.
 * Les pièces déjà utilisées sont évitées en priorité, mais restent disponibles
 * si le dressing ne permet pas de composer autrement.
 */
export function generateDistinctOutfit(clothes, styleName, previousOutfits = [], weather = null) {
  if (!Array.isArray(clothes) || clothes.length === 0) return null;

  const previous = (Array.isArray(previousOutfits) ? previousOutfits : [])
    .filter((outfit) => !outfit?.isError && !outfit?.isSkipped && Array.isArray(outfit?.pieces));
  const previousSignatures = new Set(previous.map((outfit) => signatureForPieces(outfit.pieces)).filter(Boolean));
  const usedIds = new Set(previous.flatMap((outfit) => outfit.pieces.map((piece) => piece?.id).filter((id) => id != null)));
  const candidates = new Map();

  for (let seed = 0; seed < 48; seed += 1) {
    const preferred = generateOutfits(clothes, styleName, 1, seed, weather, usedIds)[0];
    const unrestricted = generateOutfits(clothes, styleName, 1, seed, weather)[0];
    for (const candidate of [preferred, unrestricted]) {
      if (!candidate) continue;
      const signature = signatureForPieces(candidate.pieces);
      if (!signature || previousSignatures.has(signature)) continue;
      candidates.set(signature, candidate);
    }
  }

  if (!candidates.size) return null;
  const priorUsage = new Map();
  for (const outfit of previous) {
    for (const piece of outfit.pieces) {
      if (piece?.id != null) priorUsage.set(piece.id, (priorUsage.get(piece.id) || 0) + 1);
    }
  }
  return [...candidates.values()].sort((a, b) => {
    const reuseScore = (outfit) => outfit.pieces.reduce(
      (total, piece) => total + (priorUsage.get(piece?.id) || 0),
      0,
    );
    return reuseScore(a) - reuseScore(b);
  })[0];
}

const ALLOWED_WEEK_DAY_KEYS = new Set([
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]);

function truncateText(value, maxLength) {
  const text = String(value ?? "");
  return text.length > maxLength ? text.slice(0, maxLength) : text;
}

/**
 * Normalise une tenue pour respecter strictement le schéma Firestore `isValidOutfitEntry`.
 * Supprime les champs temporaires d'interface (ex. `_editHistory`, `repaired`).
 * @param {object} outfit
 * @returns {object}
 */
export function sanitizeOutfitForStorage(outfit) {
  const source = outfit && typeof outfit === "object" ? outfit : {};
  const entry = {
    pieces: Array.isArray(source.pieces) ? source.pieces.slice(0, 20) : [],
  };

  if (source.id != null) entry.id = truncateText(source.id, 100);
  if (ALLOWED_WEEK_DAY_KEYS.has(source.dayKey)) entry.dayKey = source.dayKey;
  if (source.name != null) entry.name = truncateText(source.name, 80);

  const normalizedStyle = normalizeRequestedStyle(source.style);
  entry.style = normalizedStyle || "";

  if (source.styleBadge != null) {
    entry.styleBadge = truncateText(source.styleBadge, 40);
  }
  if (Array.isArray(source.missingSlots)) {
    entry.missingSlots = source.missingSlots.slice(0, 10).map((slot) => String(slot));
  }
  if (source.description != null) {
    entry.description = truncateText(source.description, 500);
  }
  if (source.manque === null) {
    entry.manque = null;
  } else if (source.manque != null) {
    entry.manque = truncateText(source.manque, 200);
  }
  if (source.weather === null || (source.weather && typeof source.weather === "object" && !Array.isArray(source.weather))) {
    entry.weather = source.weather;
  }
  if (source.weatherSummary != null) {
    entry.weatherSummary = truncateText(source.weatherSummary, 200);
  }
  if (typeof source.isError === "boolean") entry.isError = source.isError;
  if (typeof source.isSkipped === "boolean") entry.isSkipped = source.isSkipped;

  return entry;
}

function signatureForPieces(pieces = []) {
  return (Array.isArray(pieces) ? pieces : [])
    .map((piece) => piece?.id)
    .filter((id) => id != null)
    .sort()
    .join("|");
}

/**
 * Cherche une tenue alternative valide dans la garde-robe pour la carte en cours
 * (y compris en Chic/Minimaliste lorsqu'une seule paire ou un nombre limité
 * de pièces est disponible).
 */
export function findAlternativeOutfit(outfit, clothes = [], index = 0, knownAlternatives = []) {
  if (!outfit || !Array.isArray(clothes) || clothes.length === 0) return null;

  // Les anciennes semaines peuvent n'avoir conservé que le badge affiché.
  // Garder ce style évite de traiter une tenue Chic comme une tenue Casual.
  const targetStyleKey =
    normalizeRequestedStyle(outfit.style) ||
    normalizeRequestedStyle(outfit.styleBadge) ||
    "casual";
  const weather = outfit.weather || null;
  const currentPieces = Array.isArray(outfit.pieces) ? outfit.pieces : [];
  const currentSignature = signatureForPieces(currentPieces);
  const currentPieceIds = new Set(currentPieces.map((piece) => piece?.id).filter((id) => id != null));

  const seenSignatures = new Set(outfit._editHistory || []);
  if (currentSignature) seenSignatures.add(currentSignature);

  const neckwearForChic = targetStyleKey === "chic"
    ? clothes
        .map(migrateGarment)
        .find((p) => p && normalizeGarmentSlot(p) === SLOTS.ACCESSOIRE && isFormalNeckwear(p))
    : null;

  const withFormalNeckwearIfNeeded = (pieces) => {
    if (!neckwearForChic || !Array.isArray(pieces)) return pieces;
    if (pieces.some(isFormalNeckwear)) return pieces;
    const base = pieces.find((p) => normalizeGarmentSlot(p) === SLOTS.BASE);
    if (!base || !isShirt(base)) return pieces;
    if (pieces.some((p) => p?.id === neckwearForChic.id)) return pieces;
    return [...pieces, neckwearForChic];
  };

  const isAcceptable = (pieces, activeSeen) => {
    const finalPieces = withFormalNeckwearIfNeeded(pieces);
    if (!Array.isArray(finalPieces) || finalPieces.length === 0) return false;
    if (!outfitRespectsWeather(finalPieces, weather, clothes)) return false;
    if (targetStyleKey === "chic") {
      const shoes = finalPieces.find((piece) => normalizeGarmentSlot(piece) === SLOTS.CHAUSSURES);
      if (!shoes || !shoeColorMatchesOutfit(shoes, finalPieces.filter((piece) => piece !== shoes))) {
        return false;
      }
    }
    const sig = signatureForPieces(finalPieces);
    if (!sig || activeSeen.has(sig)) return false;
    return validateOutfit({ pieces: finalPieces, style: targetStyleKey, weather }, targetStyleKey, weather).isValid;
  };

  // Une régénération compose d'abord une tenue entière depuis le dressing.
  // L'ancienne tenue sert seulement à classer les résultats (en privilégiant
  // une alternative plus différente), jamais à retirer ses pièces du dressing.
  let activeSeen = seenSignatures;
  const collectRegeneratedCandidates = () => {
    const candidates = [];
    if (targetStyleKey === "chic" || targetStyleKey === "minimaliste") {
    const garments = clothes
      .map(migrateGarment)
      .filter((piece) => piece && piece.type !== GARMENT_TYPES.AUTRE && piece.slot);
    const bases = garments.filter(
      (piece) => piece.slot === SLOTS.BASE && FORMAL_BASE_TYPES.has(piece.type),
    );
    const bottoms = garments.filter((piece) => piece.slot === SLOTS.BAS);
    const dresses = garments.filter((piece) => piece.slot === SLOTS.ROBE);
    const pulls = garments.filter(
      (piece) => piece.slot === SLOTS.COUCHE && piece.type === GARMENT_TYPES.PULL,
    );
    const shoes = garments.filter((piece) => piece.slot === SLOTS.CHAUSSURES);
    const availableJackets = garments.filter((piece) => piece.slot === SLOTS.VESTE);
    const jackets = requiresOuterwear(weather) && availableJackets.length
      ? availableJackets
      : [null, ...availableJackets];
    const looks = [
      ...bases.flatMap((base) => bottoms.map((bottom) => [base, bottom])),
      ...dresses.map((dress) => [dress]),
    ];
    for (const look of looks) {
      for (const pull of pulls) {
        for (const shoe of shoes) {
          for (const jacket of jackets) {
            const pieces = withFormalNeckwearIfNeeded([
              ...look, pull, shoe, ...(jacket ? [jacket] : []),
            ]);
            if (isAcceptable(pieces, activeSeen)) candidates.push(pieces);
          }
        }
      }
    }
  } else {
    for (let seed = 0; seed < 48; seed += 1) {
      for (const candidate of generateOutfits(clothes, targetStyleKey, 8, seed, weather)) {
        if (isAcceptable(candidate.pieces, activeSeen)) {
          candidates.push(candidate.pieces);
        }
      }
    }
    }
    return candidates;
  };

  let regeneratedCandidates = collectRegeneratedCandidates();
  if (!regeneratedCandidates.length && seenSignatures.size > (currentSignature ? 1 : 0)) {
    activeSeen = new Set(currentSignature ? [currentSignature] : []);
    regeneratedCandidates = collectRegeneratedCandidates();
  }

  if (regeneratedCandidates.length) {
    regeneratedCandidates.sort((left, right) => {
      const overlap = (pieces) => pieces.filter((piece) => currentPieceIds.has(piece.id)).length;
      return overlap(left) - overlap(right);
    });
    const pieces = regeneratedCandidates[0];
    const signature = signatureForPieces(pieces);
    const replacement = buildOutfit(pieces, targetStyleKey, weather, {
      id: `outfit-${index + 1}`,
      name: outfit.name,
      dayKey: outfit.dayKey,
      styleBadge: getStyleLabel(targetStyleKey),
      description: styleMateDescribe({ pieces }, styleMateRule(targetStyleKey)),
      weatherSummary: outfit.weatherSummary,
    });
    return {
      ...replacement,
      name: outfit.name,
      dayKey: outfit.dayKey,
      _editHistory: [...activeSeen, signature].filter(Boolean),
    };
  }

  const candidateWardrobe = clothes;

  const searchWithSeen = (activeSeen) => {
    if (targetStyleKey === "chic" || targetStyleKey === "minimaliste") {
      // Garder les pièces encore adaptées en priorité : une tenue éditée doit
      // changer le minimum nécessaire avant de reconstruire une combinaison.
      const currentMigrated = currentPieces.map((piece) => migrateGarment(piece) || piece);
      const migratedWardrobe = clothes
        .map(migrateGarment)
        .filter((piece) => piece && piece.type !== GARMENT_TYPES.AUTRE && piece.slot);
      for (const currentPiece of currentMigrated) {
        const slot = normalizeGarmentSlot(currentPiece);
        const others = currentMigrated.filter((piece) => piece.id !== currentPiece.id);
        const alternatives = migratedWardrobe.filter(
          (piece) => piece.slot === slot && piece.id !== currentPiece.id,
        );
        for (const alternative of alternatives) {
          const trial = [...others, alternative];
          if (!isAcceptable(trial, activeSeen)) continue;
          return buildOutfit(trial, targetStyleKey, weather, {
            id: `outfit-${index + 1}`,
            name: outfit.name,
            dayKey: outfit.dayKey,
            styleBadge: getStyleLabel(targetStyleKey),
            description: styleMateDescribe({ pieces: trial }, styleMateRule(targetStyleKey)),
            weatherSummary: outfit.weatherSummary,
          });
        }
      }

      const avoidVariants = [
        currentPieceIds,
        ...currentPieces
          .filter((piece) => piece?.id != null)
          .map((piece) => new Set([piece.id])),
        new Set(),
      ];
      for (const avoidIds of avoidVariants) {
        const formalRes = resolveFormalOutfit(clothes, {
          weather,
          avoidIds,
          style: targetStyleKey,
        });
        if (formalRes.success && isAcceptable(formalRes.pieces, activeSeen)) {
          return buildOutfit(formalRes.pieces, targetStyleKey, weather, {
            id: `outfit-${index + 1}`,
            name: outfit.name,
            dayKey: outfit.dayKey,
            styleBadge: getStyleLabel(targetStyleKey),
            description: formalRes.justification,
            weatherSummary: outfit.weatherSummary,
          });
        }
      }

      // Le résolveur choisit une seule pièce par emplacement. Si ses quelques
      // variantes retombent sur la tenue affichée, parcourir les combinaisons
      // Chic valides permet quand même de trouver une autre tenue disponible.
      const formalWardrobe = clothes
        .map(migrateGarment)
        .filter((piece) => piece && piece.type !== GARMENT_TYPES.AUTRE && piece.slot);
      const bases = formalWardrobe.filter(
        (piece) => piece.slot === SLOTS.BASE && FORMAL_BASE_TYPES.has(piece.type),
      );
      const bottoms = formalWardrobe.filter((piece) => piece.slot === SLOTS.BAS);
      const dresses = formalWardrobe.filter((piece) => piece.slot === SLOTS.ROBE);
      const pulls = formalWardrobe.filter(
        (piece) => piece.slot === SLOTS.COUCHE && piece.type === GARMENT_TYPES.PULL,
      );
      const shoes = formalWardrobe.filter((piece) => piece.slot === SLOTS.CHAUSSURES);
      const availableJackets = formalWardrobe.filter((piece) => piece.slot === SLOTS.VESTE);
      const jackets = requiresOuterwear(weather) && availableJackets.length
        ? availableJackets
        : [null, ...availableJackets];
      const formalLooks = [
        ...bases.flatMap((base) => bottoms.map((bottom) => [base, bottom])),
        ...dresses.map((dress) => [dress]),
      ];

      for (const look of formalLooks) {
        for (const pull of pulls) {
          for (const shoe of shoes) {
            for (const jacket of jackets) {
              const trial = [...look, pull, shoe, ...(jacket ? [jacket] : [])];
              if (!isAcceptable(trial, activeSeen)) continue;
              return buildOutfit(trial, targetStyleKey, weather, {
                id: `outfit-${index + 1}`,
                name: outfit.name,
                dayKey: outfit.dayKey,
                styleBadge: getStyleLabel(targetStyleKey),
                description: styleMateDescribe({ pieces: trial }, styleMateRule(targetStyleKey)),
                weatherSummary: outfit.weatherSummary,
              });
            }
          }
        }
      }
    }

    for (const avoidSet of [currentPieceIds, new Set()]) {
      for (let offset = 0; offset < 12; offset += 1) {
        const alternatives = generateOutfits(
          candidateWardrobe,
          targetStyleKey,
          6,
          offset * 7 + 1,
          weather,
          avoidSet,
        );
        const match = alternatives.find((candidate) => isAcceptable(candidate.pieces, activeSeen));
        if (match) return match;
      }
    }

    // Repli déterministe : substitution ciblée d'une pièce ou passage en robe
    const migratedWardrobe = candidateWardrobe
      .map(migrateGarment)
      .filter((piece) => piece && piece.type !== GARMENT_TYPES.AUTRE && piece.slot);
    const currentMigrated = currentPieces.map((p) => migrateGarment(p) || p);

    for (const currentPiece of currentMigrated) {
      const slot = normalizeGarmentSlot(currentPiece);
      const others = currentMigrated.filter((p) => p.id !== currentPiece.id);
      const pool = migratedWardrobe.filter(
        (p) => p.slot === slot && !currentPieceIds.has(p.id),
      );
      for (const alt of pool) {
        const trial = [...others, alt];
        if (isAcceptable(trial, activeSeen)) {
          return buildOutfit(trial, targetStyleKey, weather, {
            id: `outfit-${index + 1}`,
            name: outfit.name,
            dayKey: outfit.dayKey,
            styleBadge: getStyleLabel(targetStyleKey),
            description: styleMateDescribe({ pieces: trial }, styleMateRule(targetStyleKey)),
            weatherSummary: outfit.weatherSummary,
          });
        }
      }
    }

    // Essayer aussi l'ajout ou le changement de veste/accessoire ou d'une robe
    const robes = migratedWardrobe.filter((p) => p.slot === SLOTS.ROBE);
    const pulls = migratedWardrobe.filter(
      (p) => p.slot === SLOTS.COUCHE && p.type === GARMENT_TYPES.PULL,
    );
    const shoes = migratedWardrobe.filter((p) => p.slot === SLOTS.CHAUSSURES);
    for (const robe of robes) {
      for (const pull of pulls) {
        for (const shoe of shoes) {
          const trial = [robe, pull, shoe];
          if (isAcceptable(trial, activeSeen)) {
            return buildOutfit(trial, targetStyleKey, weather, {
              id: `outfit-${index + 1}`,
              name: outfit.name,
              dayKey: outfit.dayKey,
              styleBadge: getStyleLabel(targetStyleKey),
              description: styleMateDescribe({ pieces: trial }, styleMateRule(targetStyleKey)),
              weatherSummary: outfit.weatherSummary,
            });
          }
        }
      }
    }

    const extraPieces = migratedWardrobe.filter(
      (p) =>
        (p.slot === SLOTS.VESTE || p.slot === SLOTS.ACCESSOIRE) &&
        !currentPieceIds.has(p.id),
    );
    for (const extra of extraPieces) {
      const withoutSameSlot = extra.slot === SLOTS.VESTE
        ? currentMigrated.filter((p) => p.slot !== SLOTS.VESTE)
        : currentMigrated;
      const trial = [...withoutSameSlot, extra];
      if (isAcceptable(trial, activeSeen)) {
        return buildOutfit(trial, targetStyleKey, weather, {
          id: `outfit-${index + 1}`,
          name: outfit.name,
          dayKey: outfit.dayKey,
          styleBadge: getStyleLabel(targetStyleKey),
          description: styleMateDescribe({ pieces: trial }, styleMateRule(targetStyleKey)),
          weatherSummary: outfit.weatherSummary,
        });
      }
    }

    return null;
  };

  let replacement = null;
  if (!replacement) replacement = searchWithSeen(activeSeen);
  if (!replacement && seenSignatures.size > (currentSignature ? 1 : 0)) {
    activeSeen = new Set([currentSignature]);
    replacement = searchWithSeen(activeSeen);
  }

  // Dernière passe de génération : les propositions déjà vues peuvent être
  // réutilisées, mais la tenue actuellement affichée reste exclue. Cela évite
  // de bloquer le bouton simplement parce que l'historique a été épuisé.
  if (!replacement) {
    const excludeCurrent = new Set(currentSignature ? [currentSignature] : []);
    const maxSeed = Math.max(48, Math.min(128, clothes.length));
    for (let seed = 0; seed < maxSeed && !replacement; seed += 1) {
      const candidates = generateOutfits(clothes, targetStyleKey, 12, seed, weather);
      const match = candidates.find((candidate) => isAcceptable(candidate.pieces, excludeCurrent));
      if (match) replacement = match;
    }
  }

  // Une proposition Chic générée pour un autre jour reste un recours valide si
  // la génération relancée ne produit rien de distinct pour cette carte.
  if (!replacement && Array.isArray(knownAlternatives)) {
    for (const candidate of knownAlternatives) {
      if (normalizeRequestedStyle(candidate?.style || candidate?.styleBadge) !== targetStyleKey) continue;
      const pieces = Array.isArray(candidate.pieces) ? candidate.pieces : [];
      if (!pieces.length || pieces.some((piece) => !clothes.some((available) => available.id === piece.id))) continue;
      if (!isAcceptable(pieces, new Set(currentSignature ? [currentSignature] : []))) continue;
      replacement = buildOutfit(pieces, targetStyleKey, weather, {
        id: `outfit-${index + 1}`,
        name: outfit.name,
        dayKey: outfit.dayKey,
        styleBadge: getStyleLabel(targetStyleKey),
        description: candidate.description || styleMateDescribe({ pieces }, styleMateRule(targetStyleKey)),
        weatherSummary: outfit.weatherSummary,
      });
      break;
    }
  }

  if (!replacement) return null;

  const finalPieces = withFormalNeckwearIfNeeded(replacement.pieces);
  const newSig = signatureForPieces(finalPieces);
  return {
    ...replacement,
    pieces: finalPieces,
    style: targetStyleKey,
    styleBadge: getStyleLabel(targetStyleKey),
    name: outfit.name,
    dayKey: outfit.dayKey,
    weather,
    weatherSummary: outfit.weatherSummary,
    _editHistory: [...activeSeen, newSig].filter(Boolean),
  };
}

export {
  classifyClothing,
  generateOutfits,
  isWarmWeather,
  outfitRespectsColors,
  outfitRespectsWeather,
  scoreOutfitForStyle,
  styleMateDescribe,
};
