import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const directory = "data/luffy";
const records = fs.readdirSync(directory).filter(name => name.endsWith(".json")).flatMap(name => {
  const data = JSON.parse(fs.readFileSync(path.join(directory, name), "utf8"));
  assert.ok(Array.isArray(data) && data.length, name + " must contain catalog records");
  return data;
});
const ids = new Set();
const fields = ["id", "name", "number", "language", "series", "set", "era", "kind", "source"];
for (const record of records) {
  for (const field of fields) assert.ok(typeof record[field] === "string" && record[field].trim(), record.id + " needs " + field);
  assert.match(record.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(!ids.has(record.id), "Duplicate record: " + record.id);
  ids.add(record.id);
  assert.ok(record.year === null || (Number.isInteger(record.year) && record.year >= 1997), record.id + " date");
  for (const url of [record.source, record.scan, record.back, ...record.sources || []].filter(Boolean)) {
    assert.ok(url.startsWith("https://") || (/^\/(?!\/)/).test(url), record.id + ": " + url);
  }
  for (const image of [record.localScan,record.localBack].filter(Boolean)) {
    assert.match(image,/^\/_projects\/1999-bandai-one-piece\/assets\//);
    assert.ok(fs.existsSync("content/projects/" + image.slice("/_projects/".length)), record.id + " missing specimen " + image);
  }
}
for (const id of ["hb-c01-tcgset1","hb-c-j1-tcgset19","op-en-p-001","op-en-op05-119","visual-adventure-1-114923","en-ccg-ch001","dcd-original-pb-c010","dcd-w-kura-001-w","shueisha-jump-1998-06-luffy","btv-ja-g2-01-op02set21","kizuna-ja-pj-01"]) assert.ok(ids.has(id),"Missing linked record " + id);
console.log("Luffy archive: " + ids.size + " unique source-linked records validated.");
