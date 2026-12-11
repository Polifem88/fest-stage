# fest-chamber (Камерная сцена ФЭСТ)

## Overview

Модуль площадки «Камерная сцена» театра «ФЭСТ» (`id: 'chamber'`, `status: 'ready'`), реализующий контракт [contract.js](../contract.js) в [index.js](./index.js). Описывает зал с фиксированным 7-рядным амфитеатром на 102 места (100 стационарных + 2 откидные боковушки), сценическую коробку с левым карманом (`2.50 м`) и задней левой нишей выхода (`2.25 × 1.35 м`), 12 неподвижных треугольных ферм (`F1–F9`, `ZF1–ZF3`, подвижная механика отсутствует — `0` подъёмов), 72 световых прибора и полный 2D/3D-экспорт (DXF/GLB).

Система координат (1 ед. = 1,0 м; Three.js `z = -d`):
- `X = 0` — продольная ось симметрии зрительного зала (`-5.85..+5.85 м`), сценическая коробка несимметрична (`-8.35..+5.65 м`);
- `Y = 0` — отметка чистого пола планшета сцены и 1-го ряда (единый потолок `+4.40 м`);
- `d = 0` — задняя (сценическая) грань передних портальных колонн и переднего ригеля (плоскость двери в левый карман; `+d` вглубь до `+9.75 м` / ниша `+11.10 м`, `-d` в зал до `-6.65 м`).

Подмодули пакета:
- [config/README.md](./config/README.md) — SSOT габаритов, амфитеатра (102 места), 12 ферм и 72 приборов;
- [build/README.md](./build/README.md) — 3D-построители коробки, кармана, ниши, ферм (через [build.js](../_template/build.js)), шейдерной обрезки `'pool-chamber'` и 4-итерационной трассировки;
- [export/README.md](./export/README.md) — 2D DXF (план, разрез), 3D DXF (WCS) и Binary glTF 2.0 (`.glb`).

## Interface

- **[index.js](./index.js):**
  - `[index.js:default]` — экспортируемый объект `VenueModule`:
    - `id: 'chamber'`, `name: 'Камерная сцена'`, `status: 'ready'`, `meta: { type, seats: 102 }`.
    - `caps`: `{ rigging: false, counterweights: false, portable: false, duty: true, houseLight: true, layouts: false }`.
    - `layers` (4 слоя): `['hall', 'walls', 'trusses' ({ bp: 0xe2e5ea }), 'lights']`.
    - `views` (`[index.js:VIEWS]`, 8 видов: `overview`, `hall`, `booth`, `stageToHall`, `trusses`, `pocket`, `plan`, `section`), `defaultView: 'overview'`, `camera: { maxDistance: 45 }`.
    - `rigging: null`, `layouts: null`.
    - `fixtures`: 72 прибора (`FIXTURES`), `TYPES`, `SPECS`, 15 `GROUPS`, 7 `GROUP_SETS`, `barDepth: {}`, `portable: null`, `floor: FLOOR`, `hangs`, `poolK`, `powerOf`, `lineText`, `aimNote`.
    - `lightPlans` (`[index.js:LIGHT_PLANS]`): `'full'` (7 групповых источников, тени у `ROW1`/`ROW2`) и `'lite'` (2 групповых источника: `FRONT`, `STAGE`).
    - `[index.js:default.build]` `(ctx)` — вызывает `buildArchitecture(ctx.batch, ctx.M, { mobile })`, фиксирует `ctx.commitBatch()`, добавляет 4 `InstancedMesh` кресел в `'hall'` и эмиттеры дежурки/зала; возвращает `{ rigging: null, emitters, ambient, overlays }`.
    - `exports`: `{ planDXF, sectionDXF, dxf3d, glb }`.

## Invariants

- `[index.js:default]` обязан проходить `validateVenue()` из [contract.js](../contract.js) и проверку границ модулей (`tests/unit/boundaries.test.js`: допускается импорт общего шаблона [build.js](../_template/build.js), запрещены импорты других площадок).
- Отсутствие подвижной механики и переносных приборов согласовано между флагами `caps.rigging = false`, `caps.portable = false` и полями `rigging: null`, `fixtures.portable: null` (`[index.js:default]`).
- Порядок 4 `layers` и 72 записей `fixtures.list` (`[index.js:default]`) является частью битовой маски ссылок — только добавлять в конец.
- При мобильном профиле (`ctx.profile?.name === 'mobile'`) `[index.js:default.build]` включает упрощённую тесселяцию 12 ферм (`mobile: true`).
- `[index.js:default]` имеет `status: 'ready'` и входит в контур регрессионного паритета (`app/scripts/parity.mjs`).

## Side Effects

- `[index.js:default.build]` мутирует переданный контекст построения `ctx`: наполняет и фиксирует `ctx.batch` (`ctx.commitBatch()`) и добавляет 3D-группы в слои `'hall'` и `'lights'` через `ctx.add(...)`.

## Verification

Запуск модульных проверок из директории `app`:

```powershell
cd app; npx vitest run tests/unit/chamber.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
