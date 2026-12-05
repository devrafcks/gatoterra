import { test } from "node:test";
import assert from "node:assert/strict";
import { toCsv } from "./csv.ts";

test("neutralises formula-like cells, keeps negative numbers", () => {
  const csv = toCsv([{ a: "=HYPERLINK(1)", b: -3.5, c: "+cmd" }], ["a", "b", "c"], { fonte: "teste" });
  const line = csv.trim().split("\n").at(-1);
  assert.equal(line, "'=HYPERLINK(1),-3.5,'+cmd");
});

test("quotes commas, quotes and newlines, and writes provenance first", () => {
  const csv = toCsv([{ a: 'x, "y"' }], ["a"], { fonte: "INPE", periodo: "24 h" });
  const lines = csv.replace("﻿", "").trim().split("\n");
  assert.equal(lines[0], "# fonte: INPE");
  assert.equal(lines[1], "# periodo: 24 h");
  assert.equal(lines[3], '"x, ""y"""');
});
