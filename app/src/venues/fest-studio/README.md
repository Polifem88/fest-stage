# Площадка «Студия мультимедиа» (`fest-studio`)

## Overview

Модуль площадки **«Студия мультимедиа»** (`id: 'studio'`, `status: 'ready'`) для движка 3D-каталога по контракту [contract.js](../contract.js). Съёмочный павильон с угловой белой циклорамой `R = 0,70`, двухъярусной алюминиевой решёткой ферм `30×30`, подъёмной фермой `MF` (`4,10 × 5,00` м на 4 цепных лебёдках без противовесов), телескопическим блитчером на 40 мест с двухфазной анимацией, 15 приборами постоянного развеса и 12 потолочными светильниками дежурного света.

**Система координат и нулевая линия (метры; в Three.js `z = −d`):**
- `X = 0` — продольная ось симметрии павильона (`x0 = −3,05..x1 = +3,05`, ширина `6,10` м).
- `Y = 0` — чистый пол (серый наливной); потолок (низ панелей) — `+5,65` м.
- `d = 0` — передний край циклорамы (портала нет; `+d` до `+4,00` в циклораму, `−d` до `−8,60` к операторской, до двери выхода `−8,95`, основная глубина `12,60` м).

**Подмодули:**
- [config/README.md](./config/README.md) — SSOT размеров, механики `MF`, блитчера и 15 приборов (`LOCAL_TYPES.BSW200`);
- [build/README.md](./build/README.md) — построители панелей, циклорамы, ферм, `StudioRigging`, блитчера и `'pool-studio'`;
- [export/README.md](./export/README.md) — 2D/3D DXF и GLB.

## Interface

- `[index.js:default]` ([index.js](./index.js)) — паспорт площадки:
  - `id: 'studio'`, `name: 'Студия мультимедиа'`, `status: 'ready'`, `meta: { type: 'Съёмочный павильон с циклорамой', seats: 40 }`.
  - `caps`: `{ rigging: true, counterweights: false, portable: false, duty: true, houseLight: false, layouts: true }`.
  - `layers` (8 слоёв): `walls`, `ceiling`, `cyc`, `trusses`, `lights`, `duty`, `rigging`, `hall`.
  - `views` (8 видов, `defaultView: 'overview'`): `overview`, `hall`, `camera`, `booth`, `cycToExit`, `ceiling`, `plan`, `section`; `camera: { maxDistance: 35 }`.
  - `rigging`: `{ list: RIGGING, describe: describeRig }` (1 подвижная ферма `MF`, `0..4,50` м, `kind: 'truss'`).
  - `layouts`: 2 состояния (`folded` по умолчанию, `unfolded` — 40 мест; `steppers: false`, `shiftStep: 0,5`, `range`, `seats`, `build: buildHall`, `animate: animateHall`).
  - `fixtures`: 15 приборов, `types` (с локальным `BSW200`), `specs`, `groups` (5), `groupSets` (4), `barDepth: {}`, `portable: null`, `floor: FLOOR`, `hangs`, `poolK`, `powerOf`, `lineText`, `aimNote`.
  - `lightPlans` (`full`/`lite`), `texts` (`rigDrag`, `rigHint`, `layoutHint`, `extraEquipment`), `exports` (`planDXF`, `sectionDXF`, `dxf3d`, `glb`).
  - `[index.js:default.build]` — собирает статику (`buildArchitecture`, `buildCyclorama`, `buildTrusses`, `rig.buildStatic`) в `ctx.batch`, вызывает `ctx.commitBatch()`, добавляет `rig.root` (`rigging`), `duty` и `lights` (пустая `house`), возвращает `{ rigging: rig, emitters, ambient, overlays }`.

## Invariants

- Паспорт проходит `validateVenue()` без ошибок; `status`, `meta.type` и `meta.seats` (40) синхронизированы с [catalog.js](../catalog.js) и загрузчиком [registry.js](../registry.js).
- Первые 6 слоёв в `[index.js:default.layers]` (`walls`, `ceiling`, `cyc`, `trusses`, `lights`, `duty`) заморожены совместимостью со ссылками черновика; слои `rigging` и `hall` добавлены строго в конец.
- `layouts.steppers: false` отключает счётчики рядов/сдвига в UI (у блитчера 2 дискретные позиции с 2-фазной анимацией `animateHall`), а `caps.counterweights: false` уточняет справку `?` для 4 синхронных цепных лебёдок без противовесов.
- Площадка не импортирует другие площадки (кроме общего [trusses.js](../_template/trusses.js) с `M.trussAlu`) и входит в 100 % паритет `ready`-площадок (`app/scripts/parity.mjs`).

## Side Effects

- `[index.js:default.build]` — наполняет `ctx.batch`, вызывает `ctx.commitBatch()`, создаёт экземпляр `StudioRigging` и регистрирует группы `rigging`, `duty`, `lights` через `ctx.add(...)`.

## Verification

```powershell
cd app; npx vitest run tests/unit/studio.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
