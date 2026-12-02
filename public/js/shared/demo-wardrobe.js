// Photos des pièces sans adresse d'image propre :
// pièces de démonstration historiques (catalogue Myntra ; « hq/ » : Unsplash HD).
const demoPhotos = new Map([
  ["styleai-demo-shirt", "hq/shirt"],
  ["styleai-demo-sweater", "sweater"],
  ["styleai-demo-trousers", "trousers"],
  ["styleai-demo-loafers", "loafers"],
  ["styleai-demo-tee", "hq/tee"],
  ["styleai-demo-hoodie", "hoodie"],
  ["styleai-demo-jeans", "hq/jeans"],
  ["styleai-demo-sneakers", "sneakers"],
  ["styleai-demo-coat", "coat"],
]);

const SAFE_URL = /^https:\/\//i;

export function getClothPhotoUrl(cloth) {
  const url = typeof cloth?.imageUrl === "string" ? cloth.imageUrl.trim() : "";
  if (SAFE_URL.test(url)) return url;
  const photo = demoPhotos.get(cloth?.id);
  return photo ? `/assets/img/demo/${photo}.jpg` : null;
}
