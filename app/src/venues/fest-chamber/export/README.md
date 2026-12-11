# fest-chamber / export

## Overview

Генераторы 2D/3D-чертежей AutoCAD DXF и бинарного glTF 2.0 (`.glb`) для Камерной сцены театра «ФЭСТ». Состоит из [dxf2d.js](./dxf2d.js) и [export3d.js](./export3d.js); использует [dxfWriter.js](../../../export/dxfWriter.js), конфигурацию [../config/README.md](../config/README.md) и построители [../build/README.md](../build/README.md).

## Interface

- **[dxf2d.js](./dxf2d.js):**
  - `[dxf2d.js:buildPlanDXF]` `(stage)` — строит 2D-план сцены, зала, ферм и развеса в DXF (`insUnits: 6`, `X_cad = X`, `Y_cad = d`):
    - 13 слоёв (`0_AXES`, `0_GRID`, `AR_WALLS`, `AR_RIGEL`, `AR_DUCTS`, `AR_HALL`, `AR_HALL_SEATS`, `TRUSSES`, `TRUSS_EQUIPMENT`, `FIXTURES`, `FIXTURE_LABELS`, `DIMS`, `SHEET_LEGEND`);
    - 7 CAD-блоков приборов (`FX_SPOT`, `FX_WASH`, `FX_BEAM`, `FX_LEDPAR`, `FX_PROFILE`, `FX_FRESNEL`, `FX_PAR`), левый карман и ниша выхода, 4 колонны, 2 ригеля, короба и кондиционеры, 102 кресла, 12 ферм с выносками, рамки прострелов, 5 коробок `DMX-1..DMX-5`, 72 прибора, 3 таблицы и штамп.
  - `[dxf2d.js:buildSectionDXF]` `(stage)` — строит 2D-продольный разрез (`X_cad = -d`, `Y_cad = Y`):
    - 8 слоёв (`0_AXES`, `0_GRID`, `AR_SECTION`, `AR_DUCTS`, `TRUSSES_SECTION`, `FIXTURES_SECTION`, `DIMS_SECTION`, `SHEET_LEGEND`);
    - ниша выхода до `+11.10`, 2 ригеля, 7-рядный амфитеатр и операторская, 12 треугольных ферм с 3-ярусными выносками, 5 высотных отметок (`±0,000`..`+4,400`), 2 габаритных размера и штамп.
- **[export3d.js](./export3d.js):**
  - `[export3d.js:build3DDXF]` `(stage)` — строит 3D-DXF в AutoCAD WCS (`toCad3D(x, y, z) = [x, -z, y]`, `Z` вверх) на 8 слоях (`0_AXES`, `3D_STAGE_FLOOR`, `3D_WALLS`, отключённый `3D_OUTER_WALLS` с `off: true`, `3D_HALL`, `3D_SEATS`, `3D_TRUSSES`, `3D_FIXTURES`): 102 кресла (включая 2 откидные боковушки), 12 ферм в тесселяции `mobile: true` и 72 прибора.
  - `[export3d.js:buildExportSceneForGLTF]` `(stage)` — собирает чистую сцену `THREE.Scene` (`FEST_Chamber_Stage`) с группами `Architecture_Walls_Columns_Ducts`, `Auditorium_Hall_And_Booth`, `Trusses_F1_F9_ZF1_ZF3_And_PA`, развёрнутыми 102 креслами (`Auditorium_Seats_102`), `House_And_Duty_Luminaires` и `Stage_Lighting_Fixtures_72`.
  - `[export3d.js:buildGLB]` `(stage)` — асинхронно сериализует `buildExportSceneForGLTF(stage)` через `GLTFExporter` (`{ binary: true, onlyVisible: true }`) в `Promise<ArrayBuffer>`.

## Invariants

- Все экспортёры работают как с живым `stage`, так и при `stage == null` в автотестах (`[dxf2d.js:extractSnapshot]`, `[export3d.js:getExportState]`).
- Приборы выгружаются строго в нейтральном выключенном состоянии без лучей и световых пятен; в 3D-DXF для облегчения файла используется `buildArchitecture(batch, M, { mobile: true })`, а в GLB — полная детализация ферм (`[export3d.js:build3DDXF]`, `[export3d.js:buildExportSceneForGLTF]`).
- `[export3d.js:createExportMaterials]` использует `THREE.FrontSide`, сохраняя Backface Culling наружных стен и односторонних коробов в GLB.
- `[export3d.js:sanitizeGeometryForGLTF]` оставляет только валидные атрибуты `position` и `normal`, отбрасывая вырожденные треугольники (`cross.lengthSq() < 1e-10`) и нечисловые значения; имена приборов в GLB транслитерируются (`ОП → FOH`, `30А → 30A`, `П* → SIDE_*`, `[export3d.js:buildExportSceneForGLTF]`).
- Побайтовый паритет `[dxf2d.js:buildPlanDXF]`, `[dxf2d.js:buildSectionDXF]`, `[export3d.js:build3DDXF]` и `[export3d.js:buildGLB]` контролируется `app/scripts/parity.mjs`.

## Side Effects

- `[export3d.js:buildGLB]` при отсутствии `globalThis.FileReader` (Node.js/Vitest) записывает полифил в `globalThis.FileReader`.
- `[export3d.js:build3DDXF]` создаёт и освобождает (`dispose()`) временные геометрии корпусов приборов; файловых или сетевых записей модуль не выполняет.

## Verification

Запуск модульных проверок из директории `app`:

```powershell
cd app; npx vitest run tests/unit/chamber.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
