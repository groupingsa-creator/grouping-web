// Construit la liste des pays avec leurs villes à partir des données API.
// La base contient des pays en doublon (même nom, _id différents) et des
// entrées invalides ("Inconnu") : on fusionne les villes de tous les
// enregistrements portant le même nom au lieu de n'en garder qu'un seul.
export function buildPaysVilles(countries, cities) {
  const byName = new Map();
  (countries || []).forEach((p) => {
    const name = (p.name || '').trim();
    const key = name.toLowerCase();
    if (!name || key === 'inconnu' || key === 'unknown') return;
    if (!byName.has(key)) byName.set(key, { pays: name, ids: new Set() });
    byName.get(key).ids.add(p._id);
  });

  return Array.from(byName.values()).map(({ pays, ids }) => {
    const seen = new Set();
    const villes = [];
    (cities || []).forEach((v) => {
      if (ids.has(v.country_id) && v.name && !seen.has(v.name)) {
        seen.add(v.name);
        villes.push(v.name);
      }
    });
    return { pays, villes };
  });
}

// Liste des pays au format attendu par les composants SelectDepart.
export function toPaysList(paysVilles) {
  return paysVilles.map((item, index) => ({ id: index + 1, ville: item.pays }));
}
