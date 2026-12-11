# `app/src/export` — Экспорт в AutoCAD DXF и Binary glTF (.glb)

## Overview

Общее ядро CAD/3D-экспорта без внешних сервисов, используемое движком ([../engine/README.md](../engine/README.md)) и специализированными экспортёрами площадок. Содержит автономный генератор AutoCAD DXF R12 в кодировке Windows-1251 ([dxfWriter.js](dxfWriter.js)) и универсальный сборщик Binary glTF 2.0 (`.glb`) для площадок без собственного 3D-экспортёра ([glbGeneric.js](glbGeneric.js)).

## Interface

### AutoCAD DXF ([dxfWriter.js](dxfWriter.js))

- [dxfWriter.js:encodeDxfWindows1251](dxfWriter.js) `(str) -> Uint8Array` — однобайтовое кодирование строки DXF в `Windows-1251` (`ANSI_1251`).
- [dxfWriter.js:DxfWriter](dxfWriter.js) `new DxfWriter({ insUnits = 6, is3D = false })`:
  - Слои и блоки: [dxfWriter.js:DxfWriter.addLayer](dxfWriter.js) `(name, { color, ltype, off })`, [dxfWriter.js:DxfWriter.addBlock](dxfWriter.js) `(name, buildFn)` (передаёт [dxfWriter.js:DxfBlockBuilder](dxfWriter.js) с `addLine`, `addPolyline`, `addRect`, `addCircle`).
  - Базовые примитивы: [dxfWriter.js:DxfWriter.addLine](dxfWriter.js), [dxfWriter.js:DxfWriter.addLine3D](dxfWriter.js), [dxfWriter.js:DxfWriter.addPolyline](dxfWriter.js), [dxfWriter.js:DxfWriter.addRect](dxfWriter.js), [dxfWriter.js:DxfWriter.addCircle](dxfWriter.js), [dxfWriter.js:DxfWriter.addArc](dxfWriter.js), [dxfWriter.js:DxfWriter.addText](dxfWriter.js), [dxfWriter.js:DxfWriter.addInsert](dxfWriter.js), [dxfWriter.js:DxfWriter.add3DFace](dxfWriter.js).
  - Инженерное оформление: [dxfWriter.js:DxfWriter.addLinearDim](dxfWriter.js) (выносные линии, засечки 45°, текст), [dxfWriter.js:DxfWriter.addElevationMark](dxfWriter.js) (отметка ГОСТ `▽`), [dxfWriter.js:DxfWriter.addLeaderLabel](dxfWriter.js), [dxfWriter.js:DxfWriter.addTable](dxfWriter.js), [dxfWriter.js:DxfWriter.addTitleBlock](dxfWriter.js).
  - Сериализация: [dxfWriter.js:DxfWriter.toString](dxfWriter.js) `() -> string`, [dxfWriter.js:DxfWriter.toUint8Array](dxfWriter.js) `() -> Uint8Array`.

### Binary glTF 2.0 ([glbGeneric.js](glbGeneric.js))

- [glbGeneric.js:buildExportScene](glbGeneric.js) `(stage) -> THREE.Group` — копирует видимые меши `stage.layerGroups` в плоскую группу `FEST_${stage.venue.id}` с мировыми матрицами и простыми дедуплицированными `MeshStandardMaterial`.
- [glbGeneric.js:buildSceneGLB](glbGeneric.js) `(stage) -> Promise<ArrayBuffer>` — экспортирует `buildExportScene(stage)` через Three.js `GLTFExporter` с опциями `{ binary: true, onlyVisible: true }`.

## Invariants

- **Стандарт `AC1009` и `$INSUNITS=6`**: [dxfWriter.js:DxfWriter.toString](dxfWriter.js) всегда записывает заголовок `$ACADVER = AC1009` (AutoCAD R12), `$DWGCODEPAGE = ANSI_1251`, `$INSUNITS = 6` (метры по умолчанию), `$MEASUREMENT = 1`, обязательный слой `'0'`, типы линий `CONTINUOUS`/`DASHED`/`CENTER` и стиль `STANDARD` со шрифтом `arial.ttf`. Габариты `$EXTMIN`/`$EXTMAX` вычисляются автоматически по всем примитивам через `_touch()`.
- **Нормализация текста `cleanText` и кодировка Windows-1251**: [dxfWriter.js:cleanText](dxfWriter.js) заменяет переводы строк/табы `[\r\n\t]+` на пробел и переводит символы вне таблицы `ANSI_1251`: `\u00D7` (`×`) -> `'x'`, `\u2248` (`≈`) -> `'~'`, `[\u2013\u2014]` (`–`/`—`) -> `'-'`, `[\u00D8\u2300]` (`Ø`/`⌀`) -> `'d='`, затем вызывает `trim()`. [dxfWriter.js:encodeDxfWindows1251](dxfWriter.js) кодирует ASCII, кириллицу `А..Я`/`а..я`, `Ё`/`ё`, `№`, `±`, `°`, `«`, `»`, `·`, `–`, `—`, а прочие символы отображает в `0x2D` (`'-'`).
- **ASCII-префикс `> 8 КБ` и совместимость `TEXT`/`3DFACE`**: [dxfWriter.js:DxfWriter.toString](dxfWriter.js) выводит всю геометрию раньше `TEXT` и при наличии надписей добивает поток комментариями `999` до `>= 9000` байт, чтобы первые `> 8 КБ` были чистым ASCII (для корректного автоопределения кодировки в САПР). [dxfWriter.js:makeTextEntity](dxfWriter.js) рассчитывает базовую точку `(10, 20)` в дополнение к кодам `72`/`73` и `(11, 21)` (совместимость с LibreOffice Draw). [dxfWriter.js:DxfWriter.add3DFace](dxfWriter.js) отбрасывает вырожденные грани (`|cross|^2 < 1e-10`) и ставит код `60 = 1` для выключенных слоёв (`off: true`).
- **Пропуск служебных мешей и развёртка инстансов в `glbGeneric.js`**: [glbGeneric.js:SKIP](glbGeneric.js) исключает меши с именами `'beams'`, `'pools'`, `'lenses'`; [glbGeneric.js:buildExportScene](glbGeneric.js) также пропускает спрайты (`o.isSprite`), скрытые слои/узлы и материалы с `visible === false`, `isShaderMaterial` или `AdditiveBlending`. Используется `o.userData.matOrig || o.material` (в режиме «чертёж» сохраняются реальные цвета). `InstancedMesh` разворачивается в отдельные `THREE.Mesh` с умножением `instanceColor`, пропуская скрытые экземпляры (`|det| < 1e-12`).
- **Детерминизм для паритета**: [dxfWriter.js:fmtNum](dxfWriter.js) обнуляет значения `|v| < 1e-9` и форматирует до 4 знаков; побайтовый SHA-256 DXF/GLB проверяется в [../../scripts/parity.mjs](../../scripts/parity.mjs).

## Side Effects

- **Обновление мировых матриц и временные объекты Three.js**: [glbGeneric.js:buildExportScene](glbGeneric.js) вызывает `src.updateMatrixWorld(true)` на видимых группах `stage.layerGroups` и выделяет временные `THREE.Mesh`/`MeshStandardMaterial` для асинхронной сериализации в [glbGeneric.js:buildSceneGLB](glbGeneric.js).
- [dxfWriter.js:DxfWriter](dxfWriter.js) изменяет только внутренние поля своего экземпляра (`layers`, `blocks`, `entities`, `extMin`, `extMax`), без DOM/FS/сетевых побочных эффектов.

## Verification

Запуск из каталога `app`:

```powershell
cd app; npx vitest run tests/unit/export.test.js tests/unit/boundaries.test.js
cd app; npm test
```
