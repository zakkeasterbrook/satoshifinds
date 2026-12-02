/** Arithmetic for user-entered PSA census observations; no data is fetched. */
/** @typedef {import('./population-math.d.ts').PopulationInput} PopulationInput */
/** @typedef {import('./population-math.d.ts').PopulationAnalysis} PopulationAnalysis */
export const DEFAULT_POPULATION_SCOPE = "Unqualified numeric grades, including half-grades; excludes Authentic and qualifiers";

export const PSA_NUMERIC_GRADES = ["1", "1.5", "2", "2.5", "3", "3.5", "4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "10"];

/** @returns {PopulationInput} */
export function emptyPopulationInput() {
  return {
    identity: "", grade: "10", scope: DEFAULT_POPULATION_SCOPE,
    sourceUrl: "", observedAt: "", total: "", atGrade: "", higher: "0",
    compare: false, previousSourceUrl: "", previousObservedAt: "",
    previousTotal: "", previousAtGrade: "", previousHigher: "0",
    sameScopeConfirmed: false, notes: "", isExample: false,
  };
}

/** @returns {PopulationInput} */
export function examplePopulationInput() {
  return {
    ...emptyPopulationInput(),
    identity: "Hypothetical card — no real card or population is represented",
    grade: "9", observedAt: "2026-12-02", sourceUrl: "https://www.psacard.com/Pop/Search",
    total: "120", atGrade: "24", higher: "6", compare: true,
    previousObservedAt: "2026-11-02", previousSourceUrl: "https://www.psacard.com/Pop/Search",
    previousTotal: "100", previousAtGrade: "20", previousHigher: "5",
    sameScopeConfirmed: true,
    notes: "EXAMPLE ONLY. All figures and dates are illustrative. The PSA link is a general reference, not the source of these fictional counts.",
    isExample: true,
  };
}

export function isRealPopulationDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function newYorkToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const get = (type) => parts.find((part) => part.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function sourceIsValid(value) {
  try {
    const source = new URL(value);
    return ["https:", "http:"].includes(source.protocol) && Boolean(source.hostname) && !source.username && !source.password;
  } catch { return false; }
}

function count(value) {
  if (typeof value !== "string" || !/^\d+$/.test(value.trim())) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : null;
}

function snapshot(total, atGrade, higher) {
  return {
    total, atGrade, higher,
    atGradeShare: total > 0 ? (atGrade / total) * 100 : null,
    atOrHigherShare: total > 0 ? ((atGrade + higher) / total) * 100 : null,
  };
}

function change(current, previous) {
  return { count: current - previous, percent: previous > 0 ? ((current - previous) / previous) * 100 : null };
}

/** @param {PopulationInput} input @param {{today?: string}} [options] @returns {PopulationAnalysis} */
export function analyzePopulation(input, options = {}) {
  const errors = {};
  const today = options.today || newYorkToday();
  if (!String(input.identity || "").trim()) errors.identity = "Enter the exact set, card number and variety.";
  if (!PSA_NUMERIC_GRADES.includes(input.grade)) errors.grade = "Choose a supported PSA numeric grade.";
  if (!String(input.scope || "").trim()) errors.scope = "Describe which grades and designations your total includes.";

  function checkObservation(prefix) {
    const field = (name) => prefix ? `previous${name[0].toUpperCase()}${name.slice(1)}` : name;
    const dateField = field("observedAt");
    const sourceField = field("sourceUrl");
    if (!isRealPopulationDate(input[dateField])) errors[dateField] = "Enter a real observation date.";
    else if (input[dateField] > today) errors[dateField] = "An observation date cannot be in the future.";
    if (!sourceIsValid(input[sourceField])) errors[sourceField] = "Enter a complete http or https source URL without a password.";
    const parsed = {};
    for (const key of ["total", "atGrade", "higher"]) {
      const name = field(key);
      parsed[key] = count(input[name]);
      if (parsed[key] == null) errors[name] = "Enter a nonnegative whole count, without commas or decimals.";
    }
    if (parsed.total !== null && parsed.atGrade !== null && parsed.higher !== null) {
      if (parsed.atGrade > parsed.total || parsed.higher > parsed.total - parsed.atGrade) {
        errors[field("total")] = "The total must include the count at this grade plus every result above it.";
      }
      if (input.grade === "10" && parsed.higher !== 0) errors[field("higher")] = "PSA 10 is the highest numeric grade, so Pop Higher must be zero.";
    }
    return parsed;
  }

  const current = checkObservation("");
  let previous;
  if (input.compare) {
    previous = checkObservation("previous");
    if (!input.sameScopeConfirmed) errors.sameScopeConfirmed = "Confirm that both observations use the same exact card, grade and counting scope.";
    if (!errors.observedAt && !errors.previousObservedAt && input.previousObservedAt >= input.observedAt) {
      errors.previousObservedAt = "The earlier observation must be before the current observation.";
    }
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  const currentSnapshot = snapshot(current.total, current.atGrade, current.higher);
  const previousSnapshot = previous ? snapshot(previous.total, previous.atGrade, previous.higher) : null;
  return {
    ok: true, errors: {}, current: currentSnapshot, previous: previousSnapshot,
    comparison: previousSnapshot ? {
      total: change(currentSnapshot.total, previousSnapshot.total),
      atGrade: change(currentSnapshot.atGrade, previousSnapshot.atGrade),
      higher: change(currentSnapshot.higher, previousSnapshot.higher),
    } : null,
  };
}

/** Quoting alone does not stop spreadsheet formulas. Prefix risky text cells. */
export function populationCsvCell(value) {
  let text = String(value ?? "");
  if (typeof value === "string" && (/^[\s\u0000-\u001f]*[=+\-@]/u.test(text) || /^[\t\r\n]/.test(text))) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

/** @param {PopulationInput} input @param {PopulationAnalysis} analysis */
export function populationCsv(input, analysis) {
  if (!analysis.ok) throw new Error("Correct the worksheet before exporting.");
  const rows = [
    ["Field", "Value"],
    ["Worksheet", "Satoshi Finds Population Lab"],
    ["Data status", input.isExample ? "EXAMPLE ONLY — fictional counts, not a real card" : "User-entered observations — not independently verified by Satoshi Finds"],
    ["Grader", "PSA"], ["Exact card / variety", input.identity], ["Selected grade", input.grade],
    ["Counting scope", input.scope], ["Current date", input.observedAt], ["Current source", input.sourceUrl],
    ["Current total", analysis.current.total], ["Current count at grade", analysis.current.atGrade],
    ["Current count higher", analysis.current.higher],
    ["Current share at grade (%)", analysis.current.atGradeShare === null ? "Not calculable: zero total" : Number(analysis.current.atGradeShare.toFixed(2))],
    ["Current share at grade or higher (%)", analysis.current.atOrHigherShare === null ? "Not calculable: zero total" : Number(analysis.current.atOrHigherShare.toFixed(2))],
  ];
  if (analysis.previous && analysis.comparison) {
    rows.push(
      ["Earlier date", input.previousObservedAt], ["Earlier source", input.previousSourceUrl],
      ["Same card and scope confirmed", input.sameScopeConfirmed ? "Yes" : "No"],
      ["Earlier total", analysis.previous.total], ["Earlier count at grade", analysis.previous.atGrade],
      ["Earlier count higher", analysis.previous.higher],
      ["Net total change", analysis.comparison.total.count],
      ["Net change at grade", analysis.comparison.atGrade.count],
      ["Net change higher", analysis.comparison.higher.count],
      ["Total change (%)", analysis.comparison.total.percent === null ? "Not calculable: zero baseline" : Number(analysis.comparison.total.percent.toFixed(2))],
    );
  }
  rows.push(
    ["Notes", input.notes],
    ["Method", "Grade share = selected count / stated total. Net change = later count minus earlier count. Percentages rounded to 2 decimal places; exact counts preserved."],
    ["Limits", "Grading census only. Not a print run, surviving population, available inventory, grading probability, authentication or price estimate. Net changes are not counts of newly discovered physical cards."],
    ["Methodology", "https://www.satoshifinds.org/blog/how-to-read-psa-population-reports"],
  );
  return `\ufeff${rows.map((row) => row.map(populationCsvCell).join(",")).join("\r\n")}\r\n`;
}
