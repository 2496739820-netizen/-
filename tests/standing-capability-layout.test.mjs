import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { standingSource } from "../app/components/standing-capability-layout.ts";

test("the preloaded portrait keeps the calibrated canvas and alpha in lossless WebP", async () => {
  const [png, webp] = await Promise.all([
    readFile(new URL("../public/zhuang-shukai-shoulder-small-feet.png", import.meta.url)),
    readFile(new URL("../public/zhuang-shukai-shoulder-small-feet.webp", import.meta.url)),
  ]);
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(png.readUInt32BE(16), standingSource.width);
  assert.equal(png.readUInt32BE(20), standingSource.height);
  assert.equal(png[25], 6);
  assert.equal(webp.toString("ascii", 8, 16), "WEBPVP8L");

  const frame = webp.readUInt32LE(21);
  assert.equal((frame & 0x3fff) + 1, standingSource.width);
  assert.equal(((frame >>> 14) & 0x3fff) + 1, standingSource.height);
  assert.equal((frame >>> 28) & 1, 1);
  assert.ok(webp.length < png.length / 2);
});
