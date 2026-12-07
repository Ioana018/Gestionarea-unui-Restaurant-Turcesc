// Validare pe server: datele de la client nu sunt niciodată de încredere.
export const ZONE = ["grill", "cuptor", "desert"];
const TITLU_MAX = 100;

// partial = true pentru PATCH (se verifică doar câmpurile trimise)
export function valideazaComanda(body, { partial = false } = {}) {
  const erori = [];
  const date = {};

  if (!partial || body.titlu !== undefined) {
    if (typeof body.titlu !== "string" || body.titlu.trim() === "") {
      erori.push("titlu este obligatoriu");
    } else if (body.titlu.trim().length > TITLU_MAX) {
      erori.push(`titlu are maximum ${TITLU_MAX} de caractere`);
    } else {
      date.titlu = body.titlu.trim();
    }
  }

  if (!partial || body.zona !== undefined) {
    const z = body.zona ?? "grill";
    if (!ZONE.includes(z)) {
      erori.push(`zona trebuie să fie una din: ${ZONE.join(", ")}`);
    } else {
      date.zona = z;
    }
  }

  if (body.gata !== undefined) {
    if (typeof body.gata !== "boolean") {
      erori.push("gata trebuie să fie true sau false");
    } else {
      date.gata = body.gata;
    }
  } else if (!partial) {
    date.gata = false;
  }

  return { erori, date };
}

// Id-urile din adresă vin ca text; se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}