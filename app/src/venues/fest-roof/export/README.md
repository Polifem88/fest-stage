# Экспорт «Сцены под крышей» (`fest-roof/export`)

## Overview

Генерация 2D-чертежей AutoCAD DXF ([dxf2d.js](./dxf2d.js)) и 3D-моделей AutoCAD 3D DXF / Binary glTF 2.0 ([export3d.js](./export3d.js)) с учётом текущей планировки зала (`stage.layout`) и скрытых приборов. 3D-экспорт переиспользует построители из [build/README.md](../build/README.md) и SSOT из [config/README.md](../config/README.md), исключая лучи и световые пятна.

## Interface

### 2D-чертежи ([dxf2d.js](./dxf2d.js))
- `[dxf2d.js:exportState]` — извлекает снимок `{ layout, fixtures, plan, name }` из `stage` (без `stage` использует планировку по умолчанию `'std'` со всеми рядами и `shift: 0`).
- `[dxf2d.js:buildPlanDXF]` — формирует 2D DXF-план (`X_cad = x, Y_cad = d`, `insUnits: 6`, 18 слоёв, 9 блоков `FX_*`, `SEAT`, `DOME`): оси, сетка 1 м (обрезанная через `clipSegmentToRects`), контур стен `roomPolygon()`, двери с дугами открывания, колонны, капитальные балки, диагонали, V-косынки, фермы, 3 стойки, 20 куполов, мольтон, станки/места/пульты, приборы (со `*` для `assumed`), размеры, 2 таблицы экспликации и штамп.
- `[dxf2d.js:buildSectionDXF]` — формирует продольный разрез (`X_cad = −d, Y_cad = y`, 15 слоёв): стены, короб 9, швеллеры, балки, колонны, V-косынки (обрезанные через `[../build/architecture.js:clip3]`), фермы, стойки, купола, мольтон, гребёнка станков и пульты текущей планировки, подвесы приборов, 5 высотных отметок и штамп.

### 3D-модели ([export3d.js](./export3d.js))
- `[export3d.js:build3DDXF]` — формирует 3D DXF в AutoCAD WCS (`[x, −z, y]`, 9 слоёв: `0_AXES`, `3D_OUTER_WALLS`, `3D_WALLS`, `3D_CEILING`, `3D_TRUSSES`, `3D_HALL`, `3D_DOMES`, `3D_MOLTON`, `3D_FIXTURES`) из граней `3DFACE`, 3D-линий подвеса и номеров приборов.
- `[export3d.js:buildExportSceneForGLTF]` — собирает очищенную сцену `FEST_Roof_Stage` с односторонними материалами `FrontSide` и узлами `Architecture_Walls_Columns_Braces`, `Ceiling_Capital_Beams_Diagonals`, `Trusses_30x30_And_Legs`, `Hall_<id>` (с дочерним `Seats_<N>`), `Duty_Domes_20`, `Molton`, `Stage_Lighting_Fixtures_<N>`.
- `[export3d.js:buildGLB]` — сериализует `[export3d.js:buildExportSceneForGLTF]` через `GLTFExporter` (`{ binary: true, onlyVisible: true }`) и возвращает `Promise<ArrayBuffer>`.

## Invariants

- Преобразование `[export3d.js:toCad]` переводит Three.js `(x, y, z = −d)` в AutoCAD WCS `[x, d, y]`; в `[dxf2d.js:buildSectionDXF]` применяется `X_cad = −d` (стена 13 слева, склад у стены 8 справа); запись идёт через [dxfWriter.js](../../../export/dxfWriter.js).
- В `[export3d.js:exportMaterials]` все материалы односторонние (`THREE.FrontSide`, без текстур → `doubleSided: false` в GLB); `[export3d.js:clean]` отфильтровывает вершины с `NaN` и вырожденные треугольники (`lengthSq < 1e-12`).
- В `[export3d.js:build3DDXF]` внешняя оболочка (`isOuter`: `userData.tag` по `/^(wall|floor|deck)/`) отправляется на отключённый слой `3D_OUTER_WALLS` (`off: true`), открывая интерьер в CAD.
- Скрытые приборы (`f.hidden === true`) исключаются из всех четырёх выгрузок и таблиц экспликации; побайтовый паритет всех форматов проверяется `app/scripts/parity.mjs`.

## Side Effects

- `[export3d.js:buildGLB]` — при отсутствии `globalThis.FileReader` (в Node/Vitest) записывает полифилл `globalThis.FileReader` для работы `GLTFExporter`.
- Временные геометрии Three.js (`box`, неиндексированные копии, списки перед `mergeGeometries`) освобождаются через `.dispose()`.

## Verification

```powershell
cd app; npx vitest run tests/unit/roof.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
