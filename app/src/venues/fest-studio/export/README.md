# Экспорт «Студии мультимедиа» (`fest-studio/export`)

## Overview

Генерация 2D-чертежей AutoCAD DXF ([dxf2d.js](./dxf2d.js)) и 3D-моделей AutoCAD 3D DXF / Binary glTF 2.0 ([export3d.js](./export3d.js)) с учётом текущего состояния блитчера (`stage.layout`), высоты подвижной фермы `MF` (`stage.rigging.height('MF')`) и скрытых приборов. 3D-экспорт строится построителями из [build/README.md](../build/README.md) и SSOT из [config/README.md](../config/README.md) без лучей, пятен и невидимых зон захвата.

## Interface

### 2D-чертежи ([dxf2d.js](./dxf2d.js))
- `[dxf2d.js:exportState]` — извлекает снимок `{ layout, mfH, fixtures, plan, layoutName, seats }` из `stage` (по умолчанию `'folded'` и `mfH = RIGGING[0].rest = 4,50`).
- `[dxf2d.js:buildPlanDXF]` — строит 2D DXF-план (`X_cad = x, Y_cad = d`, `insUnits: 6`, 15 слоёв, 10 блоков `FX_*`, `SEAT`, `DUTY_LAMP`, `HOIST`): оси и сетка 1 м, контур стен с нишами дверей и дугами открывания, козырёк с 5-секционным окном, циклорама с дугами `R = 0,70`, стационарные фермы и 3 вставки, контур `ФП` с 4 лебёдками, 12 светильников, 2 кассеты, 4 диффузора, блитчер (`folded`/`unfolded`) с ограждениями и местами, 15 приборов (поворот по азимуту наведения, номера `1*…15*`), размеры, 2 таблицы экспликации и штамп.
- `[dxf2d.js:buildSectionDXF]` — строит продольный разрез (`X_cad = −d, Y_cad = y`, 13 слоёв): коробка, козырёк с окном, профиль выкружки циклорамы `R = 0,70`, стационарные фермы, подвижная ферма `ФП` на `mfH` с лебёдками и цепями, дежурка/кассеты, профиль блитчера (с силуэтами кресел в `unfolded` и ограждением `+2,20`), приборы (сгруппированные по `(d, y)`), 6 высотных отметок и штамп.

### 3D-модели ([export3d.js](./export3d.js))
- `[export3d.js:build3DDXF]` — строит 3D DXF в AutoCAD WCS (`[x, −z, y]`, 10 слоёв: `0_AXES`, `3D_OUTER_WALLS`, `3D_WALLS`, `3D_CEILING`, `3D_CYC`, `3D_TRUSSES`, `3D_RIGGING`, `3D_HALL`, `3D_DUTY`, `3D_FIXTURES`) с 4 линиями грузовых цепей от `mfH + 0,30` до `hoist.y0`.
- `[export3d.js:buildExportSceneForGLTF]` — собирает сцену `FEST_Multimedia_Studio` с односторонними материалами `FrontSide` и узлами `Architecture_Walls_Doors_Booth`, `Ceiling_Panels_AC_Diffusers`, `Cyclorama_R070`, `Stationary_Trusses_30x30`, `MovableTruss` (`MovableTruss_H<mfH>` с цилиндрическими цепями), `Hall_<id>` (с дочерним `Seats_0` / `Seats_40`), `Duty_Lights_12`, `Stage_Lighting_Fixtures_<N>`.
- `[export3d.js:buildGLB]` — сериализует `[export3d.js:buildExportSceneForGLTF]` через `GLTFExporter` (`{ binary: true, onlyVisible: true }`) и возвращает `Promise<ArrayBuffer>`.

## Invariants

- Обход `[export3d.js:eachMesh]` отфильтровывает невидимые зоны захвата (`o.userData?.noMeasure || o.material?.visible === false`), поэтому `rigHit:MF` не попадает в 3D DXF и GLB.
- В `[export3d.js:bake]` клонированный материал подвижной фермы (`rawName.startsWith('rig:')`) сводится к `trussAlu`; `[export3d.js:clean]` отбрасывает невалидные и вырожденные треугольники (`lengthSq < 1e-12`).
- В `[export3d.js:build3DDXF]` внешняя оболочка (`isOuter`: `userData.tag` по `/^(floor|walls)$/` слоя `walls`) переносится на отключённый слой `3D_OUTER_WALLS` (`off: true`); все материалы выгрузки односторонние (`FrontSide`, `doubleSided: false` в GLB), используется [dxfWriter.js](../../../export/dxfWriter.js).
- В `[dxf2d.js:buildSectionDXF]` приборы с одинаковыми `(d, y)` группируются в один символ с диапазонной/списочной подписью (`1*–3*`, `4*–5*` и др.) без наложения текста; побайтовый паритет всех 4 выгрузок проверяется `app/scripts/parity.mjs`.

## Side Effects

- `[export3d.js:buildGLB]` — при отсутствии `globalThis.FileReader` (в Node/Vitest) записывает полифилл `globalThis.FileReader` для работы `GLTFExporter`.
- Временные геометрии Three.js (`fxBox`, `boxGeo`, буферы перед `mergeGeometries`) освобождаются через `.dispose()`.

## Verification

```powershell
cd app; npx vitest run tests/unit/studio.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
