const countryToIso = {
  // Afrique
  'Gabon': 'ga',
  'Cameroun': 'cm',
  'Cameroon': 'cm',
  'Sénégal': 'sn',
  'Senegal': 'sn',
  'Côte d\'Ivoire': 'ci',
  'Ivory Coast': 'ci',
  'Congo': 'cg',
  'République du Congo': 'cg',
  'Republic of the Congo': 'cg',
  'RDC': 'cd',
  'République Démocratique du Congo': 'cd',
  'Democratic Republic of the Congo': 'cd',
  'Congo-Kinshasa': 'cd',
  'Congo-Brazzaville': 'cg',
  'Mali': 'ml',
  'Burkina Faso': 'bf',
  'Niger': 'ne',
  'Tchad': 'td',
  'Chad': 'td',
  'Guinée': 'gn',
  'Guinea': 'gn',
  'Guinée équatoriale': 'gq',
  'Equatorial Guinea': 'gq',
  'Guinée-Bissau': 'gw',
  'Guinea-Bissau': 'gw',
  'Bénin': 'bj',
  'Benin': 'bj',
  'Togo': 'tg',
  'Ghana': 'gh',
  'Nigeria': 'ng',
  'Nigéria': 'ng',
  'Afrique du Sud': 'za',
  'South Africa': 'za',
  'Maroc': 'ma',
  'Morocco': 'ma',
  'Algérie': 'dz',
  'Algeria': 'dz',
  'Tunisie': 'tn',
  'Tunisia': 'tn',
  'Égypte': 'eg',
  'Egypt': 'eg',
  'Libye': 'ly',
  'Libya': 'ly',
  'Mauritanie': 'mr',
  'Mauritania': 'mr',
  'Madagascar': 'mg',
  'Maurice': 'mu',
  'Mauritius': 'mu',
  'Mozambique': 'mz',
  'Angola': 'ao',
  'Éthiopie': 'et',
  'Ethiopia': 'et',
  'Kenya': 'ke',
  'Tanzanie': 'tz',
  'Tanzania': 'tz',
  'Ouganda': 'ug',
  'Uganda': 'ug',
  'Rwanda': 'rw',
  'Burundi': 'bi',
  'Centrafrique': 'cf',
  'République centrafricaine': 'cf',
  'Central African Republic': 'cf',
  'Sierra Leone': 'sl',
  'Liberia': 'lr',
  'Libéria': 'lr',
  'Cap-Vert': 'cv',
  'Cape Verde': 'cv',
  'Cabo Verde': 'cv',
  'São Tomé-et-Príncipe': 'st',
  'Sao Tome and Principe': 'st',
  'Comores': 'km',
  'Comoros': 'km',
  'Djibouti': 'dj',
  'Érythrée': 'er',
  'Eritrea': 'er',
  'Somalie': 'so',
  'Somalia': 'so',
  'Soudan': 'sd',
  'Sudan': 'sd',
  'Soudan du Sud': 'ss',
  'South Sudan': 'ss',
  'Namibie': 'na',
  'Namibia': 'na',
  'Botswana': 'bw',
  'Zimbabwe': 'zw',
  'Zambie': 'zm',
  'Zambia': 'zm',
  'Malawi': 'mw',
  'Lesotho': 'ls',
  'Eswatini': 'sz',
  'Swaziland': 'sz',
  'Gambie': 'gm',
  'Gambia': 'gm',
  'Seychelles': 'sc',

  // Europe
  'France': 'fr',
  'Belgique': 'be',
  'Belgium': 'be',
  'Suisse': 'ch',
  'Switzerland': 'ch',
  'Allemagne': 'de',
  'Germany': 'de',
  'Espagne': 'es',
  'Spain': 'es',
  'Italie': 'it',
  'Italy': 'it',
  'Portugal': 'pt',
  'Royaume-Uni': 'gb',
  'United Kingdom': 'gb',
  'Pays-Bas': 'nl',
  'Netherlands': 'nl',
  'Luxembourg': 'lu',
  'Autriche': 'at',
  'Austria': 'at',
  'Irlande': 'ie',
  'Ireland': 'ie',
  'Suède': 'se',
  'Sweden': 'se',
  'Norvège': 'no',
  'Norway': 'no',
  'Danemark': 'dk',
  'Denmark': 'dk',
  'Finlande': 'fi',
  'Finland': 'fi',
  'Pologne': 'pl',
  'Poland': 'pl',
  'Grèce': 'gr',
  'Greece': 'gr',
  'Roumanie': 'ro',
  'Romania': 'ro',
  'Turquie': 'tr',
  'Turkey': 'tr',
  'Türkiye': 'tr',
  'Russie': 'ru',
  'Russia': 'ru',

  // Amérique
  'Canada': 'ca',
  'États-Unis': 'us',
  'United States': 'us',
  'USA': 'us',
  'Mexique': 'mx',
  'Mexico': 'mx',
  'Brésil': 'br',
  'Brazil': 'br',
  'Argentine': 'ar',
  'Argentina': 'ar',
  'Colombie': 'co',
  'Colombia': 'co',
  'Chili': 'cl',
  'Chile': 'cl',
  'Pérou': 'pe',
  'Peru': 'pe',
  'Venezuela': 've',
  'Haïti': 'ht',
  'Haiti': 'ht',
  'Cuba': 'cu',
  'République dominicaine': 'do',
  'Dominican Republic': 'do',
  'Jamaïque': 'jm',
  'Jamaica': 'jm',
  'Guyane': 'gf',
  'Guadeloupe': 'gp',
  'Martinique': 'mq',
  'La Réunion': 're',
  'Mayotte': 'yt',

  // Asie
  'Chine': 'cn',
  'China': 'cn',
  'Japon': 'jp',
  'Japan': 'jp',
  'Inde': 'in',
  'India': 'in',
  'Corée du Sud': 'kr',
  'South Korea': 'kr',
  'Thaïlande': 'th',
  'Thailand': 'th',
  'Vietnam': 'vn',
  'Viêt Nam': 'vn',
  'Indonésie': 'id',
  'Indonesia': 'id',
  'Malaisie': 'my',
  'Malaysia': 'my',
  'Philippines': 'ph',
  'Singapour': 'sg',
  'Singapore': 'sg',
  'Émirats arabes unis': 'ae',
  'United Arab Emirates': 'ae',
  'Arabie saoudite': 'sa',
  'Saudi Arabia': 'sa',
  'Qatar': 'qa',
  'Liban': 'lb',
  'Lebanon': 'lb',
  'Israël': 'il',
  'Israel': 'il',

  // Océanie
  'Australie': 'au',
  'Australia': 'au',
  'Nouvelle-Zélande': 'nz',
  'New Zealand': 'nz',
};

// Codes ISO 3166-1 alpha-2 de tous les pays (pour la table de secours ci-dessous)
const ISO_CODES = ('ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bv bw by bz ca cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz de dj dk dm do dz ec ee eg eh er es et fi fj fk fm fo fr ga gb gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk hm hn hr ht hu id ie il im in io iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm tn to tr tt tv tw tz ua ug um us uy uz va vc ve vg vi vn vu wf ws ye yt za zm zw').split(' ');

// Normalisation : minuscules, sans accents, espaces réduits
const normalizeCountryName = (name) =>
  String(name).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');

// Table de secours construite avec les noms officiels de tous les pays (fr + en) :
// couvre les pays absents de la liste manuelle (Afghanistan, etc.)
const intlCountryMap = (() => {
  const map = {};
  try {
    const frNames = new Intl.DisplayNames(['fr'], { type: 'region' });
    const enNames = new Intl.DisplayNames(['en'], { type: 'region' });
    for (const code of ISO_CODES) {
      const upper = code.toUpperCase();
      try {
        const fr = frNames.of(upper);
        const en = enNames.of(upper);
        if (fr && fr !== upper) map[normalizeCountryName(fr)] = code;
        if (en && en !== upper) map[normalizeCountryName(en)] = code;
      } catch { /* code non reconnu : ignoré */ }
    }
  } catch { /* Intl.DisplayNames indisponible : la liste manuelle reste utilisée */ }
  return map;
})();

export function getCountryCode(countryName) {
  if (!countryName) return null;
  return (
    countryToIso[countryName] ||
    countryToIso[countryName.trim()] ||
    intlCountryMap[normalizeCountryName(countryName)] ||
    null
  );
}
