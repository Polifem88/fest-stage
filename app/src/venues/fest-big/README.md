# fest-big (Большая сцена ФЭСТ)

## Overview

Модуль площадки «Большая сцена» театра «ФЭСТ» (`id: 'big'`, `status: 'ready'`), реализующий контракт [contract.js](../contract.js) в [index.js](./index.js). Описывает сцену-коробку с порталом, 390 зрительскими местами (15 рядов × 26 кресел, параметрический зал Патча 2), 20 подъёмами противовесной механики с 20 канатами управления (16 на левой стене, 3 в правом переднем углу, 1 в угловой шахте Б2), 124 световыми приборами (включая 8 переносных `ETC50`) и полный 2D/3D-экспорт (DXF/GLB).

Система координат (1 ед. = 1,0 м; Three.js `z = -d`):
- `X = 0` — продольная ось симметрии площадки (`+X` вправо из зала, `-X` влево);
- `Y = 0` — отметка чистого пола планшета сцены (`+Y` вверх);
- `d = 0` — передняя (зрительская) плоскость портала (`+d` вглубь сцены до `9.20 м`, `-d` в зал до операторской `-18.00 м`).

Подмодули пакета:
- [config/README.md](./config/README.md) — SSOT размеров, параметрической геометрии зала, 20 подъёмов и 124 приборов;
- [build/README.md](./build/README.md) — 3D-построители архитектуры, локальных материалов зала, противовесной механики, шейдерной обрезки `'pool-big'`, дежурного света и оверлеев;
- [export/README.md](./export/README.md) — 2D DXF (план, разрез), 3D DXF (WCS) и Binary glTF 2.0 (`.glb`).

## Interface

- **[index.js](./index.js):**
  - `[index.js:default]` — экспортируемый объект `VenueModule`:
    - `id: 'big'`, `name: 'Большая сцена'`, `status: 'ready'`, `meta: { type, seats: 390 }`.
    - `caps`: `{ rigging: true, counterweights: true, portable: true, duty: true, houseLight: true, layouts: false }`.
    - `layers` (5 слоёв): `['hall', 'walls', 'galleries', 'rigging', 'lights']`.
    - `views` (`[index.js:VIEWS]`, 9 видов: `overview`, `hall`, `booth`, `plan`, `planStage`, `section`, `stageToHall`, `upperGallery`, `flyGallery`), `defaultView: 'overview'`, `camera: { maxDistance: 70 }`.
    - `linkV1`: `{ fixtures: 124, layers: 5 }` — совместимость со ссылками v1 (`#s=...`).
    - `rigging`: `{ list: RIGGING (20), describe: [index.js:describeRig] }`, `layouts: null`.
    - `fixtures`: 124 прибора (`FIXTURES`), `TYPES`, `SPECS`, 18 `GROUPS`, 10 `GROUP_SETS`, `BAR_DEPTH`, `portable` (`ETC50`, до 8 шт.), `floor: FLOOR`, `hangs`, `poolK`, `powerOf`, `lineText`, `aimNote`.
    - `lightPlans` (`[index.js:LIGHT_PLANS]`): `'full'` (11 групповых источников, тени у `C1`/`C2`) и `'lite'` (3 групповых источника: `FRONT`, `BACK`, `HALL`).
    - `texts`: `{ rigDrag: 'штанкет можно тянуть мышью' }`.
    - `[index.js:default.build]` `(ctx)` — строит архитектуру, `RiggingSystem` + статику механики, фиксирует `ctx.commitBatch()`, добавляет 390 кресел, эмиттеры дежурки/зала и корень механики; возвращает `{ rigging, emitters, ambient, overlays }`.
    - `exports`: `{ planDXF, sectionDXF, dxf3d, glb }`.

## Invariants

- `[index.js:default]` обязан проходить `validateVenue()` из [contract.js](../contract.js) и проверку границ модулей (`tests/unit/boundaries.test.js`: не импортирует другие площадки).
- Обратная совместимость ссылок v1 гарантируется параметром `linkV1: { fixtures: 124, layers: 5 }` (`[index.js:default]`); порядок 5 `layers`, 20 записей `rigging.list` и 124 записей `fixtures.list` неизменен (только дописывание в конец).
- Порядок вызовов в `[index.js:default.build]` (`buildArchitecture` → `RiggingSystem` → `rigging.buildStatic` → `ctx.commitBatch()` → `buildSeats` → `buildEmitters`) фиксирован для сохранения попиксельного паритета рендера.
- `[index.js:default]` имеет `status: 'ready'` и `caps.counterweights: true` и входит в контур регрессионного паритета (`app/scripts/parity.mjs`).

## Side Effects

- `[index.js:default.build]` мутирует переданный контекст построения `ctx`: наполняет и коммитит `ctx.batch`, добавляет объекты в слои `'hall'`, `'lights'`, `'rigging'` через `ctx.add(...)`, а также лениво регистрирует локальные материалы зала на `ctx.M` (через `[build/hallMaterials.js:getHallMaterials]`).

## Verification

Запуск модульных проверок из директории `app`:

```powershell
cd app; npx vitest run tests/unit/config.test.js tests/unit/big-hall.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
