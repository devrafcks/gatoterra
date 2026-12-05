import { test } from "node:test";
import assert from "node:assert/strict";
import { searchMunicipios, type Municipio } from "./ibge.ts";

const all: Municipio[] = [
  { id: 4205407, nome: "Florianópolis", uf: "SC" },
  { id: 3549904, nome: "São José dos Campos", uf: "SP" },
  { id: 4216602, nome: "São José", uf: "SC" },
  { id: 2412005, nome: "São José de Mipibu", uf: "RN" },
  { id: 3509502, nome: "Campinas", uf: "SP" },
];

test("accent-blind, exact name first", () => {
  assert.equal(searchMunicipios(all, "sao jose")[0].id, 4216602);
  assert.equal(searchMunicipios(all, "florianopolis")[0].uf, "SC");
});

test("a trailing UF disambiguates homonyms", () => {
  const r = searchMunicipios(all, "são josé sp");
  assert.equal(r.length, 1);
  assert.equal(r[0].nome, "São José dos Campos");
});

test("searches by IBGE code", () => {
  assert.equal(searchMunicipios(all, "3509502")[0].nome, "Campinas");
});
