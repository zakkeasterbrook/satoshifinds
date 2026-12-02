import test from "node:test";
import assert from "node:assert/strict";
import { analyzePopulation, emptyPopulationInput, examplePopulationInput, isRealPopulationDate, newYorkToday, populationCsv, populationCsvCell } from "../src/lib/population-math.mjs";

const options = { today: "2026-12-02" };
const analyze = (overrides = {}) => analyzePopulation({ ...examplePopulationInput(), ...overrides }, options);

test("a dated example produces correct census shares and net changes", () => {
  const result = analyze();
  assert.equal(result.ok, true);
  assert.equal(result.current.atGradeShare, 20);
  assert.equal(result.current.atOrHigherShare, 25);
  assert.deepEqual(result.comparison.total, { count: 20, percent: 20 });
  assert.deepEqual(result.comparison.atGrade, { count: 4, percent: 20 });
  assert.deepEqual(result.comparison.higher, { count: 1, percent: 20 });
});

test("required identity, date, source and scope are never silently filled", () => {
  const result = analyzePopulation(emptyPopulationInput(), options);
  assert.equal(result.ok, false);
  for (const field of ["identity", "observedAt", "sourceUrl", "total", "atGrade"]) assert.ok(result.errors[field]);
  assert.equal(analyze({ scope: " " }).ok, false);
});

test("rejects inconsistent totals, negative or fractional counts and unsafe integers", () => {
  for (const value of ["-1", "1.5", "Infinity", "NaN", "1,000", "1e3", "9007199254740992"]) {
    assert.equal(analyze({ atGrade: value }).ok, false, value);
  }
  assert.equal(analyze({ total: "29" }).ok, false);
  assert.equal(analyze({ total: "9007199254740991", atGrade: "9007199254740991", higher: "1" }).ok, false);
});

test("zero total and zero baseline are handled without division by zero", () => {
  const zero = analyze({ total: "0", atGrade: "0", higher: "0", compare: false });
  assert.equal(zero.ok, true);
  assert.equal(zero.current.atGradeShare, null);
  assert.equal(zero.current.atOrHigherShare, null);
  const baseline = analyze({ previousTotal: "0", previousAtGrade: "0", previousHigher: "0" });
  assert.equal(baseline.ok, true);
  assert.equal(baseline.comparison.total.percent, null);
  assert.equal(baseline.comparison.total.count, 120);
});

test("declining counts remain negative and are not treated as new submissions", () => {
  const result = analyze({ total: "80", atGrade: "16", higher: "4" });
  assert.equal(result.ok, true);
  assert.deepEqual(result.comparison.total, { count: -20, percent: -20 });
  assert.equal(result.comparison.atGrade.count, -4);
});

test("PSA 10 cannot have results above it, including in the earlier snapshot", () => {
  assert.equal(analyze({ grade: "10" }).ok, false);
  assert.equal(analyze({ grade: "10", higher: "0", previousHigher: "1" }).ok, false);
  assert.equal(analyze({ grade: "10", higher: "0", previousHigher: "0" }).ok, true);
  assert.equal(analyze({ grade: "9.5" }).ok, false);
});

test("requires real past dates, chronological snapshots and matching scope confirmation", () => {
  assert.equal(isRealPopulationDate("2026-02-29"), false);
  assert.equal(isRealPopulationDate("2024-02-29"), true);
  assert.equal(analyze({ observedAt: "2026-12-03" }).ok, false);
  assert.equal(analyze({ previousObservedAt: "2026-12-02" }).ok, false);
  assert.equal(analyze({ sameScopeConfirmed: false }).ok, false);
  assert.equal(analyze({ compare: false, previousObservedAt: "bad", sameScopeConfirmed: false }).ok, true);
});

test("sources must be web URLs without embedded credentials", () => {
  for (const value of ["", "psacard.com", "javascript:alert(1)", "data:text/html,x", "https://name:password@example.com"]) {
    assert.equal(analyze({ sourceUrl: value }).ok, false, value);
  }
  assert.equal(analyze({ sourceUrl: "https://www.psacard.com/Pop/Search?q=card" }).ok, true);
});

test("CSV export retains provenance and labels fictional data", () => {
  const input = examplePopulationInput();
  const csv = populationCsv(input, analyzePopulation(input, options));
  assert.ok(csv.startsWith("\ufeff"));
  for (const value of ["EXAMPLE ONLY", "2026-12-02", "2026-11-02", "Counting scope", "not a real card", "not counts of newly discovered"]) assert.ok(csv.includes(value));
  assert.throws(() => populationCsv(emptyPopulationInput(), analyzePopulation(emptyPopulationInput(), options)));
});

test("CSV formula injection is neutralized even after whitespace or a newline", () => {
  for (const attack of ["=HYPERLINK(\"https://evil.invalid\")", "+SUM(1,2)", "-1+2", "@SUM(1,2)", "  =1+1", "\t=1+1", "\n=1+1", "\ufeff=1+1"]) {
    assert.ok(populationCsvCell(attack).startsWith("\"'"), attack);
  }
  assert.equal(populationCsvCell(-20), '"-20"');
  assert.equal(populationCsvCell('A "quoted", card'), '"A ""quoted"", card"');
});

test("observation-date ceiling follows New York rather than the server time zone", () => {
  assert.equal(newYorkToday(new Date("2026-12-03T02:00:00Z")), "2026-12-02");
});
