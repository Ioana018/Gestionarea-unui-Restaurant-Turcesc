export const ZONE_VALIDE = ["grill", "cuptor", "desert"];

export function valideazaId(idParam) {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

export function valideazaComandaNoua(body) {
  if (!body || typeof body !== "object") {
    return { error: "Corpul cererii lipsește" };
  }

  const titlu = typeof body.titlu === "string" ? body.titlu.trim() : "";
  if (titlu.length < 3 || titlu.length > 100) {
    return { error: "Titlul trebuie să aibă între 3 și 100 de caractere" };
  }

  const zona = typeof body.zona === "string" ? body.zona.trim() : "grill";
  if (!ZONE_VALIDE.includes(zona)) {
    return { error: `Zona trebuie să fie una dintre: ${ZONE_VALIDE.join(", ")}` };
  }

  if (body.gata !== undefined && typeof body.gata !== "boolean") {
    return { error: "Câmpul 'gata' trebuie să fie boolean (true sau false)" };
  }

  let categorieId = null;
  if (body.categorie_id !== undefined && body.categorie_id !== null && body.categorie_id !== "") {
    const parsedCat = Number(body.categorie_id);
    if (!Number.isInteger(parsedCat) || parsedCat <= 0) {
      return { error: "categorie_id trebuie să fie un număr întreg pozitiv sau null" };
    }
    categorieId = parsedCat;
  }

  return {
    value: {
      titlu,
      gata: body.gata ?? false,
      zona,
      categorie_id: categorieId,
    },
  };
}

export function valideazaComandaPartial(body) {
  if (!body || typeof body !== "object") {
    return { error: "Corpul cererii lipsește" };
  }

  const updates = {};

  if (body.titlu !== undefined) {
    const titlu = typeof body.titlu === "string" ? body.titlu.trim() : "";
    if (titlu.length < 3 || titlu.length > 100) {
      return { error: "Titlul trebuie să aibă între 3 și 100 de caractere" };
    }
    updates.titlu = titlu;
  }

  if (body.gata !== undefined) {
    if (typeof body.gata !== "boolean") {
      return { error: "Câmpul 'gata' trebuie să fie boolean (true sau false)" };
    }
    updates.gata = body.gata;
  }

  if (body.zona !== undefined) {
    const zona = typeof body.zona === "string" ? body.zona.trim() : "";
    if (!ZONE_VALIDE.includes(zona)) {
      return { error: `Zona trebuie să fie una dintre: ${ZONE_VALIDE.join(", ")}` };
    }
    updates.zona = zona;
  }

  if (body.categorie_id !== undefined) {
    if (body.categorie_id === null || body.categorie_id === "") {
      updates.categorie_id = null;
    } else {
      const parsedCat = Number(body.categorie_id);
      if (!Number.isInteger(parsedCat) || parsedCat <= 0) {
        return { error: "categorie_id trebuie să fie un număr întreg pozitiv sau null" };
      }
      updates.categorie_id = parsedCat;
    }
  }

  if (Object.keys(updates).length === 0) {
    return { error: "Trimite cel puțin un câmp de actualizat: titlu, gata, zona, categorie_id" };
  }

  return { value: updates };
}