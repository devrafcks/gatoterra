import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFocos } from "./inpe.ts";

const HEAD = "id,lat,lon,data_hora_gmt,satelite,municipio,estado,pais,municipio_id,estado_id,pais_id,numero_dias_sem_chuva,precipitacao,risco_fogo,bioma,frp";

test("parses rows, keeps UTC and maps the state", () => {
  const rows = parseFocos(`${HEAD}\na,  -1.3473, -54.5379,2026-12-04 00:00:00,GOES-19,MONTE ALEGRE,PARÁ,Brasil,1504802,15,33,4,4.7,0.37,Amazônia,96.0`);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].t, Date.UTC(2026, 11, 4, 0, 0, 0));
  assert.equal(rows[0].uf, "PA");
  assert.equal(rows[0].ibge, 1504802);
  assert.equal(rows[0].frp, 96);
});

test("skips invalid coordinates and keeps missing values as null", () => {
  const rows = parseFocos(
    `${HEAD}\nb,abc,-50,2026-12-04 01:00:00,NOAA-20,X,GOIÁS,Brasil,5200050,52,33,,,,Cerrado,\nc,40,-50,2026-12-04 01:00:00,NOAA-20,X,GOIÁS,Brasil,5200050,52,33,,,,Cerrado,\nd,-15,-50,2026-12-04 01:00:00,NOAA-20,X,GOIÁS,Brasil,5200050,52,33,,,,Cerrado,`,
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].frp, null);
  assert.equal(rows[0].dry, null);
});
