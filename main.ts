/**
 * Entry runner: copies the cropped entry screenshot to /output/entry.png.
 *
 * The picture is the deliverable; this script only transports it. It
 * verifies the file exists, confirms it is really a PNG, copies the exact
 * bytes, and then proves the copy matches by comparing byte counts.
 * Runs on Node 22 with the standard library only.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

// The eight-byte PNG file signature, per the PNG specification.
const PNG_MAGIC = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const INPUT_FILE = "entry.png";
const DESTINATION = "/output/entry.png";

function main(): void {
  // Locate the picture next to this script, not next to the shell's cwd.
  const here = path.dirname(fileURLToPath(import.meta.url));
  const input = path.join(here, INPUT_FILE);

  // Guard 1: the picture has to exist.
  if (!fs.existsSync(input)) {
    throw new Error(`Cannot find entry picture: ${input}`);
  }

  const payload = fs.readFileSync(input);

  // Guard 2: the picture must not be empty.
  if (payload.byteLength === 0) {
    throw new Error(`Entry picture is empty: ${input}`);
  }

  // Guard 3: the first bytes must be the PNG magic signature.
  const header = payload.subarray(0, PNG_MAGIC.length);
  if (!Buffer.from(header).equals(Buffer.from(PNG_MAGIC))) {
    throw new Error(`Entry picture is not a PNG file: ${input}`);
  }

  // Copy the bytes verbatim, making the output directory if needed.
  fs.mkdirSync(path.dirname(DESTINATION), { recursive: true });
  fs.writeFileSync(DESTINATION, payload);

  // Guard 4: the copy must contain exactly as many bytes as the source.
  const copiedBytes = fs.statSync(DESTINATION).size;
  if (copiedBytes !== payload.byteLength) {
    throw new Error(
      `Copy incomplete: ${copiedBytes} bytes written, ${payload.byteLength} expected`,
    );
  }

  console.log(`entry.png (${payload.byteLength} bytes) copied to ${DESTINATION}`);
}

main();
