# Построители 3D-геометрии и света «Фойе» (`venues/fest-foyer/build`)

## Overview

Набор из 9 модулей построения сцены Фойе (Этап 1, черновик): архитектура двух этажей с односторонним потолком, ломаная парадная и малая лестницы с ограждениями ОГ-2, витражи и окна, алюминиевая сетка ферм Q25/31, стационарный интерьер, бархатная ткань на лестнице, дежурные светильники, точечные источники света и 3D-наложения. Все размеры берутся из [`../config/dimensions.js`](../config/dimensions.js) (см. [`../config/README.md`](../config/README.md)); из общих модулей используются `core/geom.js`, `core/overlays.js`, [`../../_template/build.js`](../../_template/build.js) (`tubeBetween`) и [`../../_template/trusses.js`](../../_template/trusses.js).

## Interface

- `[architecture.js:buildArchitecture]` ([`architecture.js`](./architecture.js)) `(batch, M, { mobile = false } = {})` — наполняет слой `'walls'` (полы 1–2 эт., торец плиты `0.30` м и подшивка консоли, кирпичные торцы с наклонным уступом `[../config/dimensions.js:foyerEndWallStepD]` и вырезами `ОК16*`, пилястры, столб буфета, оштукатуренные стены с проёмами, чёрная складчатая штора в торце прохода `passageMolton`, двери, 10 колонн с подгонкой верха под `[../config/dimensions.js:foyerCeilY]`, буфет, гардероб с решёткой `M.grilyato` и коробами противопожарных штор, подъёмник МГН, каркас тамбура) и слой `'ceiling'` (5 полос потолка 2 эт. и потолки всех зон 1 эт., `M.ceilPerfGray`).
- `[stairs.js:buildStairs]` ([`stairs.js`](./stairs.js)) `(batch, M, { mobile = false } = {})` — слой `'stairs'`: нижний марш (`13` ступеней под 28° + цоколь + наклонная подшивка `slopedSlab`), площадка `Y = 1.75`, верхний марш (`9` ступеней до `3.00`), кладовая под лестницей из чёрного молтона (`M.molton`, `tag: 'underStorage'`), ограждения ОГ-2 с латунными стаканами (`M.brass`) и разрывом на внутренних колоннах, малая 5-ступенчатая лестница 2 эт. с ограждением без стаканов.
- `[windows.js:buildWindows]` ([`windows.js`](./windows.js)) `(batch, M, { mobile = false } = {})` — слой `'windows'`: фасадные витражи `ВБ6` (1 эт., `d = 0.00`, 2 входа) и `ВБ3` (2 эт., `d = -0.80`, рёбра `0.25` м, полка, 2 ригеля), тамбур `ВБ7`/`ВБ8`, окна `ОК16*-И`/`ОК16*-А`, свёрнутые кассеты штор (`M.steelGray`, `tag: 'blindBoxes'`), двусторонние пары стёкол (`M.glass`, `shadow: false`).
- `[trusses.js:angledTrussTubes]` ([`trusses.js`](./trusses.js)) `(p0, p1, T, { mobile = false } = {}) => THREE.BufferGeometry[]` — локальный построитель 4-поясной фермы Q25/31 вдоль произвольного 3D-отрезка (наклонная галерея, косой луч периметральной фермы, вынос стойки `С-2`).
- `[trusses.js:buildTrusses]` `(batch, M, { mobile = false } = {})` — слой `'trusses'` (`M.trussAlu`): 5 продольных линий, 6 поперечных веток, 2 стойки (`С-1`, `С-2` + `tieTo`) и периметральная Г-ферма (`y0 = 2.70`). Осевые/вертикальные участки делегируются в `trussLineTubes`/`trussPostTubes` из [`../../_template/trusses.js`](../../_template/trusses.js).
- `[interior.js:buildInterior]` ([`interior.js`](./interior.js)) `(batch, M, { mobile = false } = {})` — LED-экран Ancomp P2 в слой `'walls'` (`M.steel` + `M.booth`) и мебель в слой `'furniture'` (стойки `B1`, `B2`, Г-стойка гардероба, 33 модуля ребристых диванов, 5 стеклянных витрин с 3 полками).
- `[curtain.js:buildCurtain]` ([`curtain.js`](./curtain.js)) `(batch, M, { mobile = false } = {})` — слой `'curtain'`: труба Ø32 мм с хомутами (`M.pipe`) вдоль открытой стороны лестницы до 4-й ступени снизу и складчатое бархатное полотно (`M.velvetOrange`) от `zones.passage.x1 = -4.79` до `Y = 0`.
- `[emitters.js:buildEmitters]` ([`emitters.js`](./emitters.js)) `(M) => { groups: { duty, house }, dutyPoints }` — склеивает 70 дежурных светильников (`18` 1 эт., `42` 2 эт. с наклоном по `foyerCeilY`, `4` бра, `6` подвесов) в два прямых потомка `groups.duty`: `dutyFixtures` (`M.steelGray`) и `dutyGlow` (`M.dutyBulb`, `userData.emitter = 'duty'`). `groups.house` пустая.
- `[ambient.js:ambientLights]` ([`ambient.js`](./ambient.js)) `(plan, em) => { duty: PointLight[], blue: [], house: [] }` — реальные точечные источники дежурного света ниже потолка 1 эт. (`−0.38` м) и ниже ферм 2 эт. (`−0.60` м): **7 `PointLight`** в режиме `'full'` (включая `ambient.duty.south1f`) и **2 `PointLight`** в `'lite'`.
- `[overlays.js:dimList]`, `[overlays.js:buildDims]`, `[overlays.js:buildGrid]` ([`overlays.js`](./overlays.js)) — 8 размерных линий (`3` горизонтальных + `5` вертикальных) и 1-метровая сетка с осями `X = 0` / `d = 0`, оцифровкой каждые 2 м (`userData.xLabels`) и метками ферм `ФВ-1..ФВ-4`.

## Invariants

- Потолки в `[architecture.js:buildArchitecture]` (слой `'ceiling'`) строго односторонние (`FrontSide`) с нормалью вниз (`ny < -0.35`), чтобы виды сверху (`overview`, `plan`) не перекрывались.
- Разделение тканей по слоям строго соблюдается: оранжевый бархат `M.velvetOrange` в `[curtain.js:buildCurtain]` (`'curtain'`, начинается от `passage.x1 = -4.79`, не перекрывая проход `1.15` м), чёрный молтон кладовой в `[stairs.js:buildStairs]` (`'stairs'`), чёрная штора в торце прохода в `[architecture.js:buildArchitecture]` (`'walls'`).
- Оптимизации под `mobile: true` для удержания бюджета треугольников: в `[stairs.js:buildStairs]` разреженный шаг балясин (`0.28` м вместо `0.10` м), 4-гранные трубы и прямоугольные стаканы; в `[trusses.js:angledTrussTubes]` и `_template/trusses.js` — только 4 пояса без раскосов и рамок; в `[interior.js:buildInterior]` — шаг рёбер дивана `0.30` м вместо `0.10` м; в `[curtain.js:buildCurtain]` и молтонах — вдвое меньше разбиений складок; в `[windows.js:buildWindows]` опущены ручки дверей `ВБ6`.
- `[trusses.js:buildTrusses]` переиспользует [`../../_template/trusses.js`](../../_template/trusses.js) без изменения шаблона (паритет `fest-roof` и `fest-studio`).
- В `[emitters.js:buildEmitters]` светящийся меш `dutyGlow` (`userData.emitter = 'duty'`) обязан быть **прямым** потомком `groups.duty` (контракт `Stage._applyFlags`).
- В `[ambient.js:ambientLights]` начальная интенсивность каждого `PointLight` равна `0`, целевая хранится в `userData.base` (`18` в `full`, `44` в `lite`).

## Side Effects

- `[architecture.js:buildArchitecture]`, `[stairs.js:buildStairs]`, `[windows.js:buildWindows]`, `[trusses.js:buildTrusses]`, `[interior.js:buildInterior]`, `[curtain.js:buildCurtain]` мутируют переданный аккумулятор `batch` вызовами `batch.add(...)`.
- `[emitters.js:buildEmitters]` освобождает промежуточные `THREE.BufferGeometry` (`g.dispose()`) после склейки в `mergeAll`. Внешнего I/O и мутации DOM нет.

## Verification

```powershell
cd app; npx vitest run tests/unit/foyer.config.test.js tests/unit/foyer.arch.test.js tests/unit/foyer.trusses.test.js tests/unit/foyer.interior.test.js tests/unit/venues.contract.test.js
```
