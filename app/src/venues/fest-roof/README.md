# Площадка «Сцена под крышей» (`fest-roof`)

## Overview

Модуль площадки **«Сцена под крышей»** (`id: 'roof'`, `status: 'ready'`) для движка 3D-каталога по контракту [contract.js](../contract.js). Трансформируемый зал в стиле «лофт» (6 планировок до 90 мест, `caps.layouts: true`), сетка чёрных ферм `30×30` на жёстком подвесе под капитальными фермами и диагоналями, 49 световых приборов, 20 куполов дежурного света, складчатый мольтон склада декораций.

**Система координат и нулевая линия (метры; в Three.js `z = −d`):**
- `X = 0` — середина 10-метровых рядов «Стандарта» и центральная продольная ферма `Д0` (`x0 = −6,45..x1 = +8,15`, ширина `14,60` м).
- `Y = 0` — чистый пол (чёрная крашеная доска); потолок (низ рифлёного настила) — `+4,70` м.
- `d = 0` — передний край 1-го ряда «Стандарта» и ось поперечной линии ферм `П0` (портала нет; `+d` до `+7,75` к стене 13, `−d` до `−9,65` к складу у стен 8–9, глубина `17,40` м).

**Подмодули:**
- [config/README.md](./config/README.md) — SSOT размеров, 6 планировок и 49 приборов (`ASSUMED_NOS = [13, 104, 108]`);
- [build/README.md](./build/README.md) — построители архитектуры, ферм, зала, эмиттеров и шейдера `'pool-roof'`;
- [export/README.md](./export/README.md) — 2D/3D DXF и GLB.

## Interface

- `[index.js:default]` ([index.js](./index.js)) — паспорт площадки:
  - `id: 'roof'`, `name: 'Сцена под крышей'`, `status: 'ready'`, `meta: { type: 'Трансформируемый зал в стиле «лофт»', seats: 90 }`.
  - `caps`: `{ rigging: false, counterweights: false, portable: false, duty: true, houseLight: false, layouts: true }`.
  - `layers` (7 слоёв): `hall`, `walls`, `ceiling` (`{ bp: 0xe8e9eb, default: false, hidden: true }`), `trusses`, `lights`, `molton`, `duty`.
  - `views` (8 видов, `defaultView: 'overview'`): `overview`, `hall`, `booth`, `stageToHall`, `ceiling`, `storage`, `plan`, `section`; `camera: { maxDistance: 45 }`.
  - `rigging: null`; `layouts`: 6 планировок (`default: 'std'`, `shiftStep: 0,5`, `range`, `seats`, `build`).
  - `fixtures`: 49 приборов, `types`, `specs`, `groups` (10), `groupSets` (7), `barDepth: {}`, `portable: null`, `floor: FLOOR`, `hangs`, `poolK`, `powerOf`, `lineText`, `aimNote`.
  - `lightPlans`: `full` (6 групповых источников, тень на `WASH`), `lite` (2 источника); `texts.extraEquipment`.
  - `[index.js:default.build]` — собирает статику (`buildArchitecture`, `buildTrusses`) в `ctx.batch`, вызывает `ctx.commitBatch()`, добавляет `duty`, `lights` (пустая `house`) и `molton`, возвращает `{ rigging: null, emitters, ambient, overlays }`.
  - `exports`: `{ planDXF, sectionDXF, dxf3d, glb }`.

## Invariants

- Паспорт проходит `validateVenue()` без ошибок; `status`, `meta.type` и `meta.seats` (90) синхронизированы с [catalog.js](../catalog.js) и загрузчиком [registry.js](../registry.js).
- Порядок 7 слоёв в `[index.js:default.layers]` определяет битовую маску URL (`#v=roof&s=…`) — новые слои допустимо добавлять только в конец. Слой `ceiling` скрыт по умолчанию (`default: false, hidden: true`); 20 куполов дежурного света вынесены в слой `duty`.
- Позиции камер `hall` и `booth` в `[index.js:VIEWS]` вычисляются из планировки `'std'` (`EYE = 1,15` м над 3-м рядом и пультом света).
- Площадка не импортирует другие площадки (кроме общего [trusses.js](../_template/trusses.js) с `M.truss`) и входит в 100 % паритет `ready`-площадок (`app/scripts/parity.mjs`).

## Side Effects

- `[index.js:default.build]` — добавляет статические геометрии в `ctx.batch`, вызывает `ctx.commitBatch()` и регистрирует слои `duty`, `lights`, `molton` через `ctx.add(...)`.

## Verification

```powershell
cd app; npx vitest run tests/unit/roof.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
