/* Dopłatometr (doplatometr.pl) — 100% client-side Allegro CSV parser & fee analyzer */

/**
 * Konfiguracja opcjonalnej ankiety opinii (Web3Forms).
 * Plik CSV nigdy nie jest wysyłany — po kliknięciu przycisku w ankiecie
 * przesyłany jest wyłącznie wybrany wariant odpowiedzi i opcjonalny adres e-mail.
 */
const FEEDBACK_ENDPOINT = "https://api.web3forms.com/submit";
const WEB3FORMS_ACCESS_KEY = "96eacbb6-cdda-4664-8688-30eb72926afa";

const PAGE_SIZE = 200;

const SAMPLE_CSV = `Data;Typ operacji;Operator;Login;Oferta;Dostawa;Kwota;Saldo;Szczegóły operacji
2026-11-02 09:14:11;Wpłata od kupującego;Allegro Finance;jan_kowalski;15234001122 Mata do jogi 183x61cm NBR;Allegro Kurier DPD;89,00;12450,00;Zamówienie #a1b2c3
2026-11-02 09:14:12;Prowizja od sprzedaży;Allegro;jan_kowalski;15234001122 Mata do jogi 183x61cm NBR;;-9,79;12440,21;
2026-11-03 11:20:00;Usługa dodatkowa - weryfikacja wagi i wymiarów (DPD);Allegro;;15234001122 Mata do jogi 183x61cm NBR;Allegro Kurier DPD;-34,90;12405,31;Nr przesyłki 0001122334455U przekroczenie dłuższego boku
2026-11-03 12:00:00;Usługa dodatkowa - pobranie (COD);Allegro;;15234001122 Mata do jogi 183x61cm NBR;Allegro Kurier DPD;-4,99;12400,32;Normalna opłata za pobranie (nie jest dopłatą gabarytową)
2026-11-04 14:05:10;Usługa dodatkowa - weryfikacja wagi i wymiarów (DPD);Allegro;;15234001122 Mata do jogi 183x61cm NBR;Allegro Kurier DPD;-34,90;12365,42;Nr przesyłki 0001122334499U przekroczenie dłuższego boku
2026-11-05 16:40:00;Dopłata za gabaryt C Allegro Paczkomaty InPost;Allegro;;15234004455 Zestaw 6 pojemników kuchennych;Allegro Paczkomaty InPost;-19,99;12345,43;Nr przesyłki 629182736455123456789012
2026-11-05 17:12:00;Dopłata za gabaryt C Allegro Paczkomaty InPost;Allegro;;15234004455 Zestaw 6 pojemników kuchennych;Allegro Paczkomaty InPost;-19,99;12325,44;Nr przesyłki 629182736455123456789088
2026-11-06 08:01:00;Usługa dodatkowa - opłata za podjazd kuriera DPD;Allegro;;;Allegro Kurier DPD;-14,99;12310,45;Podjazd poniżej 4 przesyłek
2026-11-06 10:15:00;Wyróżnienie (10 dni);Allegro;;15234009901 Lampka biurkowa LED czarna;;-19,00;12291,45;Automatyczne odnowienie wyróżnienia
2026-11-06 10:15:01;Wyróżnienie (10 dni);Allegro;;15234009902 Organizer na biurko bambusowy;;-19,00;12272,45;Automatyczne odnowienie wyróżnienia
2026-11-06 10:15:02;Wyróżnienie (10 dni);Allegro;;15234009903 Kubek termiczny 450ml zielony;;-19,00;12253,45;Automatyczne odnowienie wyróżnienia
2026-11-06 10:15:03;Opłata za utrzymanie oferty;Allegro;;15234009904 Stojak na słuchawki aluminiowy;;-4,90;12248,55;Brak sprzedaży przez 365 dni
2026-11-07 13:22:00;Przesyłka niestandardowa - dopłata DHL;Allegro;;15234001122 Mata do jogi 183x61cm NBR;Allegro Kurier DHL;-42,50;12206,05;Nr przesyłki 22334455667 rolka niestandardowa
2026-11-08 09:00:00;Wyróżnienie (10 dni);Allegro;;15234001122 Mata do jogi NBR (zmieniony tytuł);; -19,00;12187,05;Oferta ze sprzedażą po ID
2026-11-09 15:30:00;Usługa dodatkowa - weryfikacja wagi i wymiarów (DPD);Allegro;;15234001122 Mata do jogi 183x61cm NBR;Allegro Kurier DPD;-34,90;12152,15;Nr przesyłki 0001122334512U
2026-11-10 11:00:00;Opłata za podjazd kuriera InPost;Allegro;;;Allegro Kurier InPost;-12,30;12139,85;Podjazd poniżej minimum
2026-11-11 18:10:00;Dopłata za przekroczenie wymiarów Allegro Delivery;Allegro;;15234004455 Zestaw 6 pojemników kuchennych;Allegro Delivery;-24,99;12114,86;Nr przesyłki AD9988776655
2026-11-12 08:45:00;Usługa dodatkowa - weryfikacja wagi i wymiarów (DPD);Allegro;;15234001122 Mata do jogi 183x61cm NBR;Allegro Kurier DPD;-34,90;12079,96;Nr przesyłki 0001122334577U
2026-11-14 09:12:00;Dopłata za gabaryt C Allegro Paczkomaty InPost;Allegro;;15234004455 Zestaw 6 pojemników kuchennych;Allegro Paczkomaty InPost;-19,99;12059,97;Nr przesyłki 629182736455123456789155
2026-11-16 10:15:00;Wyróżnienie (10 dni);Allegro;;15234009901 Lampka biurkowa LED czarna;;-19,00;12040,97;Automatyczne odnowienie wyróżnienia
2026-11-16 10:15:01;Wyróżnienie (10 dni);Allegro;;15234009902 Organizer na biurko bambusowy;;-19,00;12021,97;Automatyczne odnowienie wyróżnienia
2026-11-16 10:15:02;Wyróżnienie (10 dni);Allegro;;15234009903 Kubek termiczny 450ml zielony;;-19,00;12002,97;Automatyczne odnowienie wyróżnienia
2026-11-16 10:15:04;Pakiet Wyróżnienie + Pogrubienie;Allegro;;15234009905 Zegar ścienny minimalistyczny;;-29,00;11973,97;Automatyczne odnowienie
2026-11-17 12:00:00;Opłata za podjazd kuriera DPD;Allegro;;;Allegro Kurier DPD;-14,99;11958,98;Podjazd poniżej 4 przesyłek
2026-11-18 14:22:00;Usługa dodatkowa - weryfikacja wagi i wymiarów (DPD);Allegro;;15234001122 Mata do jogi 183x61cm NBR;Allegro Kurier DPD;-34,90;11924,08;Nr przesyłki 0001122334610U
2026-11-19 16:00:00;Przesyłka niestandardowa - dopłata DHL;Allegro;;15234001122 Mata do jogi 183x61cm NBR;Allegro Kurier DHL;-42,50;11881,58;Nr przesyłki 22334455799 rolka niestandardowa
2026-11-20 09:30:00;Dopłata za przekroczenie wymiarów Allegro Delivery;Allegro;;15234004455 Zestaw 6 pojemników kuchennych;Allegro Delivery;-24,99;11856,59;Nr przesyłki AD9988776699
2026-11-21 11:45:00;Korekta rozliczenia - brak zwrotu prowizji;Allegro;;15234004455 Zestaw 6 pojemników kuchennych;;-18,50;11838,09;Korekta rozliczenia
2026-11-24 10:15:00;Opłata za podjazd kuriera DPD;Allegro;;;Allegro Kurier DPD;-14,99;11823,10;Podjazd poniżej 4 przesyłek
2026-11-26 10:15:00;Wyróżnienie (10 dni);Allegro;;15234009901 Lampka biurkowa LED czarna;;-19,00;11804,10;Automatyczne odnowienie wyróżnienia
2026-11-26 10:15:01;Wyróżnienie (10 dni);Allegro;;15234009902 Organizer na biurko bambusowy;;-19,00;11785,10;Automatyczne odnowienie wyróżnienia
2026-11-26 10:15:02;Pakiet Wyróżnienie + Pogrubienie;Allegro;;15234009905 Zegar ścienny minimalistyczny;;-29,00;11756,10;Automatyczne odnowienie
2026-11-27 13:15:00;Usługa dodatkowa - weryfikacja wagi i wymiarów (DPD);Allegro;;15234001122 Mata do jogi 183x61cm NBR;Allegro Kurier DPD;-34,90;11721,20;Nr przesyłki 0001122334702U`;

const state = {
  analysis: null,
  isSample: false,
  activeTab: "surcharges",
  visibleLimit: PAGE_SIZE,
  pendingVote: null,
  sessionId: Math.random().toString(36).slice(2, 10),
};

// --- RFC-4180 Stateful CSV Parser (handles multiline quoted fields & preamble lines) ---
function detectDelimiterFromSample(text) {
  const sampleLines = text.split("\n").slice(0, 10);
  for (const line of sampleLines) {
    const trimmed = line.trim();
    if (/^sep=([;,\t])$/i.test(trimmed)) return trimmed.slice(4);
  }
  // Pick the first line with multiple separators as delimiter hint
  let bestDelim = ";";
  let bestScore = -1;
  for (const delim of [";", ",", "\t"]) {
    const counts = sampleLines
      .map((l) => l.split(delim).length - 1)
      .filter((c) => c >= 2);
    const score = counts.reduce((a, b) => a + b, 0);
    if (score > bestScore) {
      bestScore = score;
      bestDelim = delim;
    }
  }
  return bestDelim;
}

function parseCSVMatrix(text) {
  const clean = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const delimiter = detectDelimiterFromSample(clean);

  const matrix = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"' && field.length === 0) {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) matrix.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c.length > 0)) matrix.push(row);
  }
  return { matrix, delimiter };
}

function findHeaderRowIndex(matrix) {
  const knownTokens = [
    "typ operacji",
    "operacja",
    "rodzaj operacji",
    "kwota",
    "obciążenie",
    "obciazenie",
    "obciążenia",
    "uznanie",
    "uznania",
    "oferta",
    "saldo",
    "data",
    "szczegóły",
    "szczegoly",
  ];
  const scanLimit = Math.min(matrix.length, 12);
  let bestIdx = 0;
  let bestHits = -1;

  for (let i = 0; i < scanLimit; i++) {
    const cells = matrix[i].map((c) => c.toLowerCase().trim());
    if (cells.length < 2) continue;
    let hits = 0;
    for (const cell of cells) {
      if (knownTokens.some((tok) => cell === tok || cell.includes(tok))) hits++;
    }
    if (hits > bestHits) {
      bestHits = hits;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function parseCSV(text) {
  const { matrix, delimiter } = parseCSVMatrix(text);
  if (matrix.length < 2) throw new Error("Plik CSV zawiera mniej niż 2 niepuste wiersze.");

  const headerIdx = findHeaderRowIndex(matrix);
  const headers = matrix[headerIdx];
  const rows = [];
  for (let i = headerIdx + 1; i < matrix.length; i++) {
    const cols = matrix[i];
    if (cols.length === 1 && !cols[0]) continue;
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? "";
    });
    rows.push(obj);
  }
  return { headers, rows, delimiter, headerIdx };
}

function detectCurrency(rawVal, currencyColVal) {
  const combined = `${rawVal || ""} ${currencyColVal || ""}`.toUpperCase();
  if (/\bCZK\b|KČ/.test(combined)) return "CZK";
  if (/\bEUR\b|€/.test(combined)) return "EUR";
  if (/\bHUF\b|\bFT\b/.test(combined)) return "HUF";
  if (/\bUSD\b|\$/.test(combined)) return "USD";
  return "PLN";
}

function parseAmount(val) {
  if (val === null || val === undefined || val === "") return 0;
  let s = String(val)
    .replace(/[\u2212\u2013\u2014]/g, "-") // Unicode minus/en-dash -> ASCII minus
    .replace(/[\s\u00A0\u202F]/g, "") // spaces & non-breaking spaces
    .replace(/zł|PLN|EUR|CZK|HUF|USD|€|\$/gi, "");

  // Handle thousands separators safely:
  // "1,234.56" -> comma is thousands, dot is decimal
  // "1.234,56" -> dot is thousands, comma is decimal
  if (s.includes(",") && s.includes(".")) {
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      s = s.replace(/,/g, "");
    }
  } else if (s.includes(",")) {
    // Check if comma looks like thousands separator (e.g. 1,234 without decimals)
    if (/^-?\d{1,3}(,\d{3})+$/.test(s)) {
      s = s.replace(/,/g, "");
    } else {
      s = s.replace(",", ".");
    }
  }

  const num = parseFloat(s);
  return Number.isFinite(num) ? num : 0;
}

function findColumn(headers, candidates) {
  const lower = headers.map((h) => ({ raw: h, norm: h.toLowerCase().trim() }));
  for (const cand of candidates) {
    const exact = lower.find((h) => h.norm === cand);
    if (exact) return exact.raw;
  }
  for (const cand of candidates) {
    const partial = lower.find((h) => h.norm.includes(cand));
    if (partial) return partial.raw;
  }
  return null;
}

function extractOfferKey(offerRaw) {
  const trimmed = (offerRaw || "").trim();
  if (!trimmed) return "";
  const idMatch = trimmed.match(/\b(\d{9,13})\b/);
  return idMatch ? idMatch[1] : trimmed.toLowerCase();
}

function detectCarrier(text) {
  const t = text.toLowerCase();
  if (t.includes("dpd")) return "DPD";
  if (t.includes("inpost") || t.includes("paczkomat") || t.includes("inp_")) return "InPost";
  if (t.includes("dhl")) return "DHL";
  if (t.includes("allegro delivery") || t.includes("allegro one")) return "Allegro Delivery / One";
  if (t.includes("orlen")) return "Orlen Paczka";
  if (t.includes("poczta") || t.includes("pocztex")) return "Poczta Polska / Pocztex";
  if (t.includes("ups")) return "UPS";
  if (t.includes("gls")) return "GLS";
  if (t.includes("fedex")) return "FedEx";
  return "Inny / Nieokreślony";
}

function analyzeAllegroCSV(csvText, fileName) {
  const { headers, rows, headerIdx } = parseCSV(csvText);

  const colDate = findColumn(headers, ["data", "date", "data operacji", "data księgowania"]);
  const colType = findColumn(headers, ["typ operacji", "operacja", "rodzaj operacji", "nazwa opłaty", "typ", "kategoria"]);
  const colOffer = findColumn(headers, ["oferta", "numer oferty", "id oferty", "tytuł oferty"]);
  const colDelivery = findColumn(headers, ["dostawa", "metoda dostawy", "przewoźnik"]);
  const colAmount = findColumn(headers, ["kwota", "wartość", "kwota brutto", "kwota netto", "amount"]);
  const colDebit = findColumn(headers, ["obciążenie", "obciazenie", "obciążenia", "obciazenia", "debit"]);
  const colCredit = findColumn(headers, ["uznanie", "uznania", "wpłata", "credit"]);
  const colCurrency = findColumn(headers, ["waluta", "currency"]);
  const colDetails = findColumn(headers, ["szczegóły operacji", "szczegóły", "szczegoly", "opis", "dodatkowe informacje"]);

  if (!colType || (!colAmount && !colDebit)) {
    throw new Error(
      `Nie udało się rozpoznać kolumn „Typ operacji” oraz „Kwota” / „Obciążenie”. Wykryte nagłówki (wiersz ${headerIdx + 1}): ${headers.join(", ")}`
    );
  }

  // Pass 1: find Offer IDs that had ANY sale in this file & detect positive-only fee summary exports (e.g. Podsumowanie opłat)
  const activeSalesOfferKeys = new Set();
  let negAmountCount = 0;
  let posAmountCount = 0;
  let hasInflowType = false;
  const inflowTypeRx = /(wpłata od kupującego|zwrot prowizji|wypłata|uznanie)/i;

  for (const r of rows) {
    const type = (r[colType] || "").toLowerCase();
    if (inflowTypeRx.test(type)) hasInflowType = true;
    if (!colDebit && colAmount && r[colAmount]) {
      const v = parseAmount(r[colAmount]);
      if (v < 0) negAmountCount++;
      else if (v > 0) posAmountCount++;
    }
    const offerKey = colOffer ? extractOfferKey(r[colOffer]) : "";
    if (!offerKey) continue;
    if (
      type.includes("prowizja od sprzedaży") ||
      type.includes("wpłata od kupującego") ||
      type.includes("opłata za sprzedaż")
    ) {
      activeSalesOfferKeys.add(offerKey);
    }
  }

  const positiveOnlyFeesMode = !colDebit && !!colAmount && negAmountCount === 0 && posAmountCount > 0 && !hasInflowType;

  const surcharges = [];
  const promoByOfferKey = new Map();
  const pickups = [];
  const otherSuspicious = [];
  const unrecognizedTypes = new Set();
  const skippedCurrencies = new Map();

  // Order & exclusions are critical to avoid false positives!
  const knownNormalRx = /(prowizja od sprzedaży|wpłata od kupującego|wypłata|zwrot prowizji|abonament|allegro smart|allegro ads|allegro paczkomaty|allegro kurier|allegro one|allegro delivery|orlen paczka|pocztex|opłata za dostaw)/i;
  const excludeNonLeakAdditionalRx = /(pobran|\bcod\b|ubezpiecz|paliwow|awizacj|powiadomien|sms|ostrożnie|dokumenty zwrotne|potwierdzen)/i;
  const pickupRx = /(podjazd|odbiór przesyłki|zlecenie odbioru)/i;
  const strictSurchargeRx = /(weryfikacj|przekroczen|niestandard|ponadgabaryt|nadgabaryt|ponadwymiar|waga gabarytow|\bnst\b|wer_gabaryt|dopłata za gabaryt|dopłata za wymiar|dopłata za przesyłk|dopłata za wag|zmiana gabarytu)/i;
  const softGabarytRx = /(gabaryt|wymiar)/i;
  const surchargeContextRx = /(dopłat|dodatkow|korekt|weryfik|przekrocz|niestand|ponad|nadgabaryt|zmian|kara|niezgodn)/i;
  const promoRx = /(wyróżnien|promowan|pakiet wyróżnie|pakiet promo|utrzyman|pogrubien|podświetlen)/i;
  const otherLeakRx = /(korekta|kara umowna|brak zwrotu prowizji|rekompensat)/i;

  for (const r of rows) {
    const rawDebitCell = colDebit && r[colDebit] !== undefined ? String(r[colDebit]).trim() : "";
    const rawAmountCell = colAmount && r[colAmount] !== undefined ? String(r[colAmount]).trim() : "";
    const rawCostCell = rawDebitCell || rawAmountCell;
    const currency = detectCurrency(rawCostCell, colCurrency ? r[colCurrency] : "");
    if (currency !== "PLN") {
      skippedCurrencies.set(currency, (skippedCurrencies.get(currency) || 0) + 1);
      continue;
    }

    // Determine positive cost (absAmt):
    // Case A: dedicated Obciążenie/Debit column (costs may be positive OR negative), with fallback to Kwota if non-numeric/empty
    // Case B: single Kwota column (costs are negative, OR positive in positive-only fee summary exports)
    let absAmt = 0;
    const debitVal = rawDebitCell ? parseAmount(rawDebitCell) : 0;
    if (colDebit && debitVal !== 0) {
      absAmt = Math.abs(debitVal);
    } else if (colAmount && rawAmountCell) {
      const amtVal = parseAmount(rawAmountCell);
      if (positiveOnlyFeesMode) {
        if (amtVal <= 0) continue;
        absAmt = amtVal;
      } else {
        if (amtVal >= 0) continue; // positive = inflow/refund
        absAmt = Math.abs(amtVal);
      }
    } else {
      continue;
    }

    const typeRaw = (r[colType] || "").trim();
    const offerRaw = colOffer ? (r[colOffer] || "").trim() : "";
    const offerKey = extractOfferKey(offerRaw);
    const deliveryRaw = colDelivery ? (r[colDelivery] || "").trim() : "";
    const detailsRaw = colDetails ? (r[colDetails] || "").trim() : "";
    const dateRaw = colDate ? (r[colDate] || "").trim() : "";
    const combined = `${typeRaw} ${deliveryRaw} ${detailsRaw}`;

    const isSurcharge =
      (strictSurchargeRx.test(combined) || (softGabarytRx.test(typeRaw) && surchargeContextRx.test(combined))) &&
      !excludeNonLeakAdditionalRx.test(typeRaw);

    // 1. Check pickups FIRST (so "Usługa dodatkowa - podjazd" goes to pickups, not surcharges!)
    if (pickupRx.test(combined)) {
      pickups.push({
        date: dateRaw,
        carrier: detectCarrier(combined),
        type: typeRaw,
        details: detailsRaw,
        amount: absAmt,
      });
    // 2. Check dimensional/weight surcharges, avoiding false positives on normal "Paczkomaty InPost - gabaryt A/B/C" shipments & COD/insurance/fuel in typeRaw
    } else if (isSurcharge) {
      surcharges.push({
        date: dateRaw,
        carrier: detectCarrier(combined),
        offer: offerRaw || "(brak przypisanej oferty w wierszu)",
        type: typeRaw,
        details: detailsRaw,
        amount: absAmt,
      });
    // 3. Check promo/maintenance fees (cross-checked by Offer ID)
    } else if (promoRx.test(typeRaw)) {
      const key = offerKey || "__account__";
      if (!promoByOfferKey.has(key)) {
        promoByOfferKey.set(key, {
          offer: offerRaw || "(opłata na poziomie konta)",
          count: 0,
          amount: 0,
          types: new Set(),
          hasSales: key !== "__account__" && activeSalesOfferKeys.has(key),
        });
      }
      const entry = promoByOfferKey.get(key);
      entry.count += 1;
      entry.amount += absAmt;
      entry.types.add(typeRaw);
    // 4. Other suspicious fees/corrections
    } else if (otherLeakRx.test(combined)) {
      otherSuspicious.push({ date: dateRaw, offer: offerRaw || "—", type: typeRaw, details: detailsRaw, amount: absAmt });
    // 5. Normal known fees (incl. COD/insurance/fuel) are ignored; truly unknown types logged for diagnostics
    } else if (!knownNormalRx.test(typeRaw) && !excludeNonLeakAdditionalRx.test(combined)) {
      unrecognizedTypes.add(typeRaw);
    }
  }

  const zombies = Array.from(promoByOfferKey.entries())
    .filter(([key, x]) => key !== "__account__" && !x.hasSales)
    .map(([, x]) => x)
    .sort((a, b) => b.amount - a.amount);

  surcharges.sort((a, b) => b.amount - a.amount);
  pickups.sort((a, b) => b.amount - a.amount);
  otherSuspicious.sort((a, b) => b.amount - a.amount);

  const carrierMap = new Map();
  for (const s of surcharges) {
    carrierMap.set(s.carrier, (carrierMap.get(s.carrier) || 0) + s.amount);
  }
  const carriers = Array.from(carrierMap.entries())
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);

  const sumSurcharges = surcharges.reduce((acc, x) => acc + x.amount, 0);
  const sumZombies = zombies.reduce((acc, x) => acc + x.amount, 0);
  const sumPickups = pickups.reduce((acc, x) => acc + x.amount, 0);
  const sumOther = otherSuspicious.reduce((acc, x) => acc + x.amount, 0);

  return {
    fileName,
    rowCount: rows.length,
    headerRowNumber: headerIdx + 1,
    positiveOnlyFeesMode,
    headers,
    mappedCols: { colDate, colType, colOffer, colDelivery, colAmount, colDebit, colCredit, colCurrency, colDetails },
    skippedCurrencies: Object.fromEntries(skippedCurrencies.entries()),
    surcharges,
    zombies,
    pickups,
    otherSuspicious,
    carriers,
    totals: {
      surcharges: sumSurcharges,
      zombies: sumZombies,
      pickups: sumPickups,
      other: sumOther,
      all: sumSurcharges + sumZombies + sumPickups + sumOther,
    },
    unrecognizedTypes: Array.from(unrecognizedTypes).slice(0, 40),
  };
}

// --- Formatting & Rendering ---
const fmtPLN = (n) =>
  new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + " zł";

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderAnalysis() {
  const a = state.analysis;
  if (!a) return;

  document.getElementById("dropzone").classList.add("hidden");
  document.getElementById("mobileHint")?.classList.add("hidden");
  document.getElementById("resultsSection").classList.remove("hidden");
  document.getElementById("errorBanner").classList.add("hidden");
  document.getElementById("demoBanner").classList.toggle("hidden", !state.isSample);

  // Currency warning banner (if non-PLN rows existed)
  const currWarn = document.getElementById("currencyWarning");
  const skippedEntries = Object.entries(a.skippedCurrencies);
  if (skippedEntries.length > 0) {
    const desc = skippedEntries.map(([c, n]) => `${n} wierszy ${c}`).join(", ");
    currWarn.textContent = `Uwaga: pominięto operacje w walutach obcych (${desc}), aby nie sumować ich z PLN.`;
    currWarn.classList.remove("hidden");
  } else {
    currWarn.classList.add("hidden");
  }

  document.getElementById("fileMetaChip").textContent = `Plik: ${a.fileName} · ${a.rowCount} operacji`;
  document.getElementById("totalLeakHero").textContent = fmtPLN(a.totals.all);
  const modeNote = a.positiveOnlyFeesMode ? " (wykryto eksport dodatnich kwot opłat)" : "";
  document.getElementById("fileStatsText").textContent =
    `Zestawienie wygenerowane lokalnie w przeglądarce — plik nie został wysłany na żaden serwer${modeNote}.`;

  document.getElementById("kpiSurcharges").textContent = fmtPLN(a.totals.surcharges);
  document.getElementById("kpiSurchargesCount").textContent = `${a.surcharges.length} pozycji`;

  document.getElementById("kpiZombies").textContent = fmtPLN(a.totals.zombies);
  document.getElementById("kpiZombiesCount").textContent = `${a.zombies.length} ofert bez sprzedaży`;

  document.getElementById("kpiPickups").textContent = fmtPLN(a.totals.pickups);
  document.getElementById("kpiPickupsCount").textContent = `${a.pickups.length} podjazdów`;

  document.getElementById("kpiOther").textContent = fmtPLN(a.totals.other);
  document.getElementById("kpiOtherCount").textContent = `${a.otherSuspicious.length} pozycji`;

  const carrierBars = document.getElementById("carrierBars");
  if (a.carriers.length === 0) {
    carrierBars.innerHTML = `<p class="muted">W tym pliku nie znaleziono dopłat gabarytowych ani wagowych.</p>`;
  } else {
    const maxAmt = a.carriers[0].amount || 1;
    carrierBars.innerHTML = a.carriers
      .map((c) => {
        const pct = Math.max(4, Math.round((c.amount / maxAmt) * 100));
        return `
        <div class="carrier-row">
          <div><strong>${escapeHtml(c.name)}</strong></div>
          <progress class="carrier-progress" max="100" value="${pct}" aria-label="${escapeHtml(c.name)}">${pct}%</progress>
          <div class="carrier-amt">${fmtPLN(c.amount)}</div>
        </div>`;
      })
      .join("");
  }

  document.getElementById("tabCountSurcharges").textContent = a.surcharges.length;
  document.getElementById("tabCountZombies").textContent = a.zombies.length;
  document.getElementById("tabCountPickups").textContent = a.pickups.length;
  document.getElementById("tabCountOther").textContent = a.otherSuspicious.length;

  // Reset feedback widget for new file (show survey ONLY for real CSV uploads, never in demo mode)
  document.getElementById("feedbackCard")?.classList.toggle("hidden", state.isSample);
  document.getElementById("demoFeedbackHint")?.classList.toggle("hidden", !state.isSample);
  document.getElementById("feedbackHeading").textContent =
    "Czy ten raport pokazał Ci opłaty, których wcześniej nie zauważyłeś?";
  document.getElementById("feedbackButtons").classList.remove("hidden");
  document.getElementById("emailCaptureForm").classList.add("hidden");
  const thanksEl = document.getElementById("feedbackThanks");
  thanksEl.classList.add("hidden");
  thanksEl.classList.remove("feedback-warn");

  const diag = {
    wiersz_naglowka: a.headerRowNumber,
    tryb_dodatnich_kwot_oplat: a.positiveOnlyFeesMode,
    wykryte_naglowki_CSV: a.headers,
    zmapowane_kolumny: a.mappedCols,
    pominiete_waluty_obce: a.skippedCurrencies,
    nierozpoznane_typy_operacji_bez_kwot: a.unrecognizedTypes,
  };
  document.getElementById("diagOutput").textContent = JSON.stringify(diag, null, 2);

  renderTable();
}

function renderTable() {
  const a = state.analysis;
  const thead = document.getElementById("detailsThead");
  const tbody = document.getElementById("detailsTbody");
  const pagBar = document.getElementById("paginationBar");
  const pagInfo = document.getElementById("paginationInfo");

  let rowsHtml = "";
  let totalCount = 0;

  if (state.activeTab === "surcharges") {
    thead.innerHTML = `<tr><th>Data</th><th>Przewoźnik</th><th>Oferta (ID / nazwa)</th><th>Typ opłaty</th><th>Szczegóły</th><th>Kwota</th></tr>`;
    totalCount = a.surcharges.length;
    rowsHtml = a.surcharges
      .slice(0, state.visibleLimit)
      .map(
        (s) => `<tr>
          <td>${escapeHtml(s.date)}</td>
          <td><strong>${escapeHtml(s.carrier)}</strong></td>
          <td>${escapeHtml(s.offer)}</td>
          <td>${escapeHtml(s.type)}</td>
          <td>${escapeHtml(s.details || "—")}</td>
          <td class="amt-neg">-${fmtPLN(s.amount)}</td>
        </tr>`
      )
      .join("");
  } else if (state.activeTab === "zombies") {
    thead.innerHTML = `<tr><th>Oferta bez sprzedaży (ID / nazwa)</th><th>Liczba naliczeń</th><th>Rodzaje opłat</th><th>Łączny koszt</th></tr>`;
    totalCount = a.zombies.length;
    rowsHtml = a.zombies
      .slice(0, state.visibleLimit)
      .map(
        (z) => `<tr>
          <td>${escapeHtml(z.offer)}</td>
          <td>${z.count}×</td>
          <td>${escapeHtml(Array.from(z.types).join(", "))}</td>
          <td class="amt-neg">-${fmtPLN(z.amount)}</td>
        </tr>`
      )
      .join("");
  } else if (state.activeTab === "pickups") {
    thead.innerHTML = `<tr><th>Data</th><th>Przewoźnik</th><th>Typ opłaty</th><th>Szczegóły</th><th>Kwota</th></tr>`;
    totalCount = a.pickups.length;
    rowsHtml = a.pickups
      .slice(0, state.visibleLimit)
      .map(
        (p) => `<tr>
          <td>${escapeHtml(p.date)}</td>
          <td><strong>${escapeHtml(p.carrier)}</strong></td>
          <td>${escapeHtml(p.type)}</td>
          <td>${escapeHtml(p.details || "—")}</td>
          <td class="amt-neg">-${fmtPLN(p.amount)}</td>
        </tr>`
      )
      .join("");
  } else {
    thead.innerHTML = `<tr><th>Data</th><th>Oferta</th><th>Typ opłaty</th><th>Szczegóły</th><th>Kwota</th></tr>`;
    totalCount = a.otherSuspicious.length;
    rowsHtml = a.otherSuspicious
      .slice(0, state.visibleLimit)
      .map(
        (o) => `<tr>
          <td>${escapeHtml(o.date)}</td>
          <td>${escapeHtml(o.offer)}</td>
          <td>${escapeHtml(o.type)}</td>
          <td>${escapeHtml(o.details || "—")}</td>
          <td class="amt-neg">-${fmtPLN(o.amount)}</td>
        </tr>`
      )
      .join("");
  }

  tbody.innerHTML = rowsHtml || `<tr><td colspan="6" class="muted">Brak pozycji w tej kategorii.</td></tr>`;

  if (totalCount > state.visibleLimit) {
    pagBar.classList.remove("hidden");
    pagInfo.textContent = `Wyświetlono ${state.visibleLimit} z ${totalCount} pozycji (eksport CSV zawiera wszystkie ${totalCount}).`;
  } else {
    pagBar.classList.add("hidden");
  }
}

function exportReportCSV() {
  const a = state.analysis;
  if (!a) return;
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = ["Kategoria;Data;Przewoznik;Oferta;Typ oplaty;Szczegoly;Kwota PLN"];
  a.surcharges.forEach((s) =>
    lines.push([esc("Dopłata gabaryt/waga"), esc(s.date), esc(s.carrier), esc(s.offer), esc(s.type), esc(s.details), s.amount.toFixed(2).replace(".", ",")].join(";"))
  );
  a.zombies.forEach((z) =>
    lines.push([esc("Promowanie bez sprzedaży"), esc("—"), esc("—"), esc(z.offer), esc(Array.from(z.types).join(", ")), esc(`${z.count} naliczeń`), z.amount.toFixed(2).replace(".", ",")].join(";"))
  );
  a.pickups.forEach((p) =>
    lines.push([esc("Opłata za podjazd"), esc(p.date), esc(p.carrier), esc("—"), esc(p.type), esc(p.details), p.amount.toFixed(2).replace(".", ",")].join(";"))
  );
  a.otherSuspicious.forEach((o) =>
    lines.push([esc("Inne / korekta"), esc(o.date), esc("—"), esc(o.offer), esc(o.type), esc(o.details), o.amount.toFixed(2).replace(".", ",")].join(";"))
  );

  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `doplatometr-raport-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function sendFeedback(vote, email = "") {
  if (!FEEDBACK_ENDPOINT) return { ok: false, reason: "unconfigured" };
  const source = state.isSample ? "demo" : "real_csv";
  const payload = {
    subject: `[Dopłatometr] Opinia: ${vote} (${source}) #${state.sessionId}`,
    session_id: state.sessionId,
    vote,
    source,
    email: email || undefined,
    timestamp: new Date().toISOString(),
  };
  if (WEB3FORMS_ACCESS_KEY) payload.access_key = WEB3FORMS_ACCESS_KEY;

  try {
    const res = await fetch(FEEDBACK_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { ok: false, reason: "http", status: res.status };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: "network" };
  }
}

function showFeedbackResult(result, isEmailSubmit = false) {
  const thanksEl = document.getElementById("feedbackThanks");
  if (result.ok) {
    thanksEl.classList.remove("feedback-warn");
    thanksEl.textContent = isEmailSubmit
      ? "Dziękuję! Adres e-mail został zapisany. Jeśli jakaś opłata w Twoim pliku nie została wykryta, rozwiń poniżej diagnostykę nazw kolumn (bez kwot) i podeślij mi ją."
      : "Dziękuję za odpowiedź! Jeśli jakaś opłata w Twoim pliku nie została wykryta, rozwiń poniżej diagnostykę nazw kolumn (bez kwot) i podeślij mi ją — dopiszę regułę.";
  } else if (result.reason === "unconfigured") {
    thanksEl.classList.add("feedback-warn");
    thanksEl.textContent =
      "Formularz opinii nie jest jeszcze podpięty w tej kopii aplikacji. Napisz bezpośrednio na kontakt@doplatometr.pl — każda uwaga bardzo pomoże.";
  } else {
    thanksEl.classList.add("feedback-warn");
    thanksEl.textContent =
      "Nie udało się wysłać odpowiedzi (prawdopodobnie przeglądarka jest w trybie offline lub blokuje połączenie). Możesz napisać bezpośrednio na kontakt@doplatometr.pl.";
  }
  thanksEl.classList.remove("hidden");
}

function showError(msg) {
  const el = document.getElementById("errorBanner");
  el.textContent = msg;
  el.classList.remove("hidden");
}

function handleFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const bytes = new Uint8Array(reader.result);
      if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
        throw new Error(
          "Ten plik wygląda na arkusz Excel (.xlsx) lub archiwum ZIP, a nie CSV. W Allegro pobierz eksport w formacie CSV (lub zapisz arkusz w Excelu jako „CSV UTF-8”)."
        );
      }
      let text = new TextDecoder("utf-8").decode(reader.result);
      if (text.includes("\uFFFD")) {
        text = new TextDecoder("windows-1250").decode(reader.result);
      }
      state.isSample = false;
      state.activeTab = "surcharges";
      state.visibleLimit = PAGE_SIZE;
      state.analysis = analyzeAllegroCSV(text, file.name);
      document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === "surcharges"));
      renderAnalysis();
    } catch (err) {
      document.getElementById("csvFileInput").value = "";
      showError(err.message || "Nie udało się odczytać pliku CSV.");
    }
  };
  reader.readAsArrayBuffer(file);
}

// --- Event Listeners ---
document.getElementById("csvFileInput").addEventListener("change", (e) => {
  handleFile(e.target.files[0]);
});

const dropzone = document.getElementById("dropzone");
dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.classList.add("dragover");
});
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("dragover");
  handleFile(e.dataTransfer.files[0]);
});

document.getElementById("loadSampleBtn").addEventListener("click", () => {
  state.isSample = true;
  state.activeTab = "surcharges";
  state.visibleLimit = PAGE_SIZE;
  state.analysis = analyzeAllegroCSV(SAMPLE_CSV, "przyklad-rozliczenia-allegro-2026.csv");
  document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === "surcharges"));
  renderAnalysis();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  state.analysis = null;
  state.isSample = false;
  document.getElementById("csvFileInput").value = "";
  document.getElementById("betaEmailInput").value = "";
  document.getElementById("errorBanner").classList.add("hidden");
  document.getElementById("resultsSection").classList.add("hidden");
  document.getElementById("currencyWarning").classList.add("hidden");
  document.getElementById("dropzone").classList.remove("hidden");
  document.getElementById("mobileHint")?.classList.remove("hidden");
});

document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.activeTab = btn.dataset.tab;
    state.visibleLimit = PAGE_SIZE;
    renderTable();
  });
});

document.getElementById("loadMoreBtn").addEventListener("click", () => {
  state.visibleLimit += PAGE_SIZE;
  renderTable();
});

document.getElementById("exportCsvBtn").addEventListener("click", exportReportCSV);

document.querySelectorAll("#feedbackButtons button").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const vote = btn.dataset.vote;
    state.pendingVote = vote;
    document.getElementById("feedbackButtons").classList.add("hidden");

    if (vote === "paid_49") {
      // Record vote immediately so closing the tab at the email prompt still counts,
      // and show honest fallback notice if endpoint is unconfigured/offline
      const res = await sendFeedback(vote);
      if (res.ok) {
        document.getElementById("emailCaptureForm").classList.remove("hidden");
      } else {
        showFeedbackResult(res, false);
      }
    } else {
      const res = await sendFeedback(vote);
      showFeedbackResult(res, false);
    }
  });
});

document.getElementById("emailCaptureForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("betaEmailInput").value.trim();
  if (!email) return;
  const res = await sendFeedback("paid_49_email", email);
  document.getElementById("emailCaptureForm").classList.add("hidden");
  showFeedbackResult(res, true);
});

document.getElementById("skipEmailBtn").addEventListener("click", () => {
  document.getElementById("emailCaptureForm").classList.add("hidden");
  showFeedbackResult({ ok: true }, false);
});

document.getElementById("copyDiagBtn").addEventListener("click", async () => {
  const text = document.getElementById("diagOutput").textContent;
  try {
    await navigator.clipboard.writeText(text);
    document.getElementById("copyDiagStatus").textContent = "Skopiowano!";
    setTimeout(() => (document.getElementById("copyDiagStatus").textContent = ""), 2500);
  } catch {
    document.getElementById("copyDiagStatus").textContent = "Zaznacz i skopiuj tekst powyżej.";
  }
});

document.getElementById("copyPageLinkBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    document.getElementById("copyLinkStatus").textContent = "Skopiowano link!";
    setTimeout(() => (document.getElementById("copyLinkStatus").textContent = ""), 2500);
  } catch {
    document.getElementById("copyLinkStatus").textContent = "Skopiuj adres z paska przeglądarki.";
  }
});
