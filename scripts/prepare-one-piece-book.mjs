import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const filename = 'SatoshiFinds_1999_OnePiece_Bandai_Report.pdf';
const expectedDigest = '916e6580b485dbb8333135b305ba3b985891575705e3dbeb5bf5a8bc7f242562';
const checksum = bytes => createHash('sha256').update(bytes).digest('hex');

// Keep the downloadable book identical to the archived original across source transfers.
export function prepareOnePieceBook(root) {
  const project = path.join(root, 'content/projects/1999-bandai-one-piece');
  const parts = path.join(project, 'book-source');
  if (!fs.existsSync(parts)) return;
  const output = path.join(project, 'assets', filename);
  if (fs.existsSync(output) && checksum(fs.readFileSync(output)) === expectedDigest) return;
  const names = fs.readdirSync(parts).filter(name => /^\d{3}\.part$/.test(name)).sort();
  const pdf = Buffer.concat(names.map(name => fs.readFileSync(path.join(parts, name))));
  if (checksum(pdf) !== expectedDigest) throw Error('One Piece book source is incomplete or damaged.');
  const temporary = output + '.' + process.pid + '.tmp';
  fs.writeFileSync(temporary, pdf);
  fs.renameSync(temporary, output);
}
