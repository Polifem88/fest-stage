# fest-big / export

## Overview

Генераторы CAD-чертежей AutoCAD DXF (2D план, 2D продольный разрез, 3D-модель в WCS) и бинарного glTF 2.0 (`.glb`) для Большой сцены театра «ФЭСТ». Состоит из [dxf2d.js](./dxf2d.js) и [export3d.js](./export3d.js); использует [dxfWriter.js](../../../export/dxfWriter.js), конфигурацию [../config/README.md](../config/README.md) и построители [../build/README.md](../build/README.md).

## Interface

- **[dxf2d.js](./dxf2d.js):**
  - `[dxf2d.js:buildPlanDXF]` `(stage)` — строит 2D-план сцены, зрительного зала и развеса света в DXF (`insUnits: 6`, `X_cad = X`, `Y_cad = d`):
    - 15 слоёв (`0_AXES`, `0_GRID`, `AR_WALLS`, `AR_RIGEL`, `AR_GALLERIES`, `AR_HALL`, `AR_HALL_SEATS`, `RIG_BATTENS`, `RIG_SOFFITS`, `RIG_TRACK`, `RIG_SIDE`, `FIXTURES`, `FIXTURE_LABELS`, `DIMS`, `SHEET_LEGEND`);
    - 8 CAD-блоков приборов (`FX_SPOT`, `FX_WASH`, `FX_BEAM`, `FX_LEDPAR`, `FX_PROFILE`, `FX_FRESNEL`, `FX_PAR`, `FX_FOLLOW`), 390 кресел, контур «ёлочки» с 6 дверями и 8 LED-маркерами, 20 подъёмов с 2-эшелонными выносками, 3 таблицы экспликации и угловой штамп.
  - `[dxf2d.js:buildSectionDXF]` `(stage)` — строит 2D-продольный разрез (`X_cad = -d`, `Y_cad = Y`):
    - 10 слоёв (`0_AXES`, `0_GRID`, `AR_SECTION`, `AR_GALLERIES`, `RIG_SECTION`, `RIG_SOFFITS`, `RIG_CABLES`, `FIXTURES_SECTION`, `DIMS_SECTION`, `SHEET_LEGEND`);
    - ступени рядов 1–15, пунктир пандуса `9.46°`, 12-сегментный потолок с 2 нишами мостов и 2 фермами ДО, 20 подъёмов на текущих высотах с 4-ярусными флажками, высотные отметки `addElevationMark`, ведомость подъёмов и штамп.
- **[export3d.js](./export3d.js):**
  - `[export3d.js:build3DDXF]` `(stage)` — строит 3D-DXF в AutoCAD WCS (`toCad3D(x, y, z) = [x, -z, y]`, `Z` вверх) на 15 слоях (`0_AXES`, `3D_STAGE_FLOOR`, `3D_PORTAL`, `3D_WALLS`, отключённый `3D_OUTER_WALLS` с `off: true`, `3D_GALLERIES`, `3D_HALL`, `3D_SEATS`, `3D_RIG_*`, `3D_FIXTURES`): 390 кресел, 20 подъёмов с противофазными противовесами и видимые приборы.
  - `[export3d.js:buildExportSceneForGLTF]` `(stage)` — собирает чистую сцену `THREE.Scene` (`FEST_Main_Stage`) без hit-боксов, спрайтов и шейдеров: группы `Architecture_Walls_Portal`, `Architecture_Galleries`, `Auditorium_Hall`, `Rigging_Static_Guides`, развёрнутые из `InstancedMesh` 390 кресел (`Auditorium_Seats_390`), `House_And_Duty_Luminaires`, `Rigging_Pipes_And_Counterweights` и `Stage_Lighting_Fixtures`.
  - `[export3d.js:buildGLB]` `(stage)` — асинхронно сериализует `buildExportSceneForGLTF(stage)` через `GLTFExporter` (`{ binary: true, onlyVisible: true }`) в `Promise<ArrayBuffer>`.

## Invariants

- Все экспортёры работают как с живым `stage`, так и при `stage == null` (в юнит-тестах), беря `r.rest`, `PORTABLE.defaults` и `FIXTURES` (`[dxf2d.js:extractSnapshot]`, `[export3d.js:getExportState]`).
- Приборы всегда экспортируются в нейтральном выключенном состоянии без лучей и световых пятен; скрытые переносные `ETC50` пропускаются (`[dxf2d.js:buildPlanDXF]`, `[export3d.js:build3DDXF]`, `[export3d.js:buildExportSceneForGLTF]`).
- Каретки противовесов в 3D-экспорте воспроизводят ту же противофазную формулу `cwY = 0.6 + (r.max - hVal)` (`[export3d.js:build3DDXF]`, `[export3d.js:buildExportSceneForGLTF]`).
- `[export3d.js:createExportMaterials]` задаёт `THREE.FrontSide` и включает локальные `wallPanel`, `hallBeigePanel`, `hallCanopy`, `hallLedStrip`, чтобы `buildArchitecture` переиспользовал их без `<canvas>` и сохранял Backface Culling наружных стен.
- `[export3d.js:sanitizeGeometryForGLTF]` оставляет только валидные `position` и `normal`, отбрасывая вырожденные треугольники (`cross.lengthSq() < 1e-10`) и нечисловые координаты; имена приборов в GLB транслитерируются (`УФ-Л/УФ-П → UV_L/UV_R`, `П → GUN`, `Н* → FLOOR_*`, `[export3d.js:buildExportSceneForGLTF]`).
- Побайтовый паритет `[dxf2d.js:buildPlanDXF]`, `[dxf2d.js:buildSectionDXF]`, `[export3d.js:build3DDXF]` и `[export3d.js:buildGLB]` контролируется `app/scripts/parity.mjs`.

## Side Effects

- `[export3d.js:buildGLB]` при отсутствии `globalThis.FileReader` (Node.js/Vitest) записывает полифил в `globalThis.FileReader`.
- `[export3d.js:build3DDXF]` создаёт и освобождает (`dispose()`) временные геометрии цилиндров/боксов; файловых и сетевых записей модуль не выполняет.

## Verification

Запуск модульных проверок из директории `app`:

```powershell
cd app; npx vitest run tests/unit/config.test.js tests/unit/big-hall.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
