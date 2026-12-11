# fest-big / build

## Overview

Построители 3D-сцены Большой сцены театра «ФЭСТ»: архитектура коробки, галерей и параметрического зрительного зала ([architecture.js](./architecture.js)), локальные материалы зала ([hallMaterials.js](./hallMaterials.js)), подвижная противовесная механика ([rigging.js](./rigging.js)), трассировка лучей и шейдерная обрезка световых пятен ([floor.js](./floor.js)), дежурный/зальный свет ([ambient.js](./ambient.js)) и размерные оверлеи/сетка ([overlays.js](./overlays.js)). Вся геометрия берётся из [../config/README.md](../config/README.md) и примитивов [geom.js](../../../core/geom.js).

## Interface

- **[architecture.js](./architecture.js):**
  - `[architecture.js:buildArchitecture]` `(batch, M)` — наполняет `StaticBatch` слоями `'walls'` (планшет с вырезом приямка, авансцена и 2 боковые лестницы, портал, коробка с 2 задними нишами и боковой дверью, чердак, ригель, приямок, выступ стены), `'galleries'` (верхние 5,70 / передняя 6,20 с переходными маршами и 4 тяжами слева, нижняя 2,20 / над воротами 2,90 с обшивкой, узел подъёма 1,85×1,85 с вырезом под `B2_SHAFT`, косая решётка) и `'hall'` (пол Патча 2 со ступенями `±6.70`, пандусами `9.46°` и «кишками» выходов, стены «ёлочки» с 6 дверями, карниз, верхние стены `±8.00`, операторская, 12-сегментный потолок с 2 наклонными нишами, 2 моста, 2 фермы дежурного света, 4 ложи, 2 башни прострелов).
  - `[architecture.js:buildSeats]` `(M)` — возвращает `[seatsFabric, seatsFrame]` (2 `InstancedMesh`: 390 мест + 15 замыкающих боковин рядов).
  - `[architecture.js:buildEmitters]` `(M, dutyRows)` — возвращает `{ groups: { duty, house }, dutyPoints, housePoints, hallDutyPoints, blueX }` (12 ламп дежурки, LED-линейки под галереями, 3 синих светильника, потолочные лампы зала, дежурные споты под 2 фермами зала и 8 вертикальных LED-полос «ёлочки»).
  - `[architecture.js:HALL_BACK_FLOOR_Y]` (`rowFloorY(14)`), реэкспорты `[architecture.js:HALL_CEIL_PROFILE]`, `[architecture.js:hallCeilingY]`.
- **[hallMaterials.js](./hallMaterials.js):**
  - `[hallMaterials.js:getHallMaterials]` `(M)` — возвращает или лениво создаёт `{ hallBeigePanel, hallCanopy, hallLedStrip }` (и при необходимости `M.wallPanel`) на словаре `M`, генерируя процедурную `CanvasTexture` 256×256 (`16` ламелей, `uvScale = 1.15`).
- **[rigging.js](./rigging.js):**
  - `[rigging.js:RiggingSystem]` — класс подвижной механики (`this.root`, `this.items`, `this.arbors`, `this.cables`), методы: `onChange(fn)`, `buildStatic(batch)`, `get(id)`, `height(id)`, `setHeight(id, h, { silent })`, `highlight(id)`, `hover(id)`, `axis(id)`, `setLabelLayout(mode)`, `snapshot()`; реэкспорт `[rigging.js:RIG_BY_ID]`.
- **[floor.js](./floor.js):**
  - `[floor.js:FLOOR]` (`{ trace: traceToFloor, zone: poolZone, clip: clipPoolsToFloor }`), `[floor.js:poolZone]`, `[floor.js:hangs]`, `[floor.js:poolK]`, `[floor.js:clipPoolsToFloor]`, `[floor.js:traceToFloor]`.
- **[ambient.js](./ambient.js):**
  - `[ambient.js:ambientLights]` `(plan, em)` — создаёт массивы реальных источников `{ duty, blue, house }` для профилей `'full'` и `'lite'` (базовая яркость хранится в `light.userData.base`).
- **[overlays.js](./overlays.js):**
  - `[overlays.js:buildDims]` `(labels)` — строит 16 размерных линий через [overlays.js](../../../core/overlays.js) (`buildDimsFromList`).
  - `[overlays.js:buildGrid]` `(labels)` — строит метровую сетку планшета с вырезом приямка и выступа стены, красные оси `X = 0` и `d = 0`, и группу подписей `g.userData.xLabels`.

## Invariants

- Противофазная кинематика 1:1 в `[rigging.js:RiggingSystem._apply]`: высота каретки противовеса `y = 0.6 + (r.max - it.h)` при зажиме `it.h ∈ [r.min, r.max]` с шагом `0.01 м` (`[rigging.js:RiggingSystem.setHeight]`).
- `[rigging.js:RiggingSystem.buildStatic]` размещает все 20 направляющих и канатов управления (16 у левой стены, 3 в правом переднем углу, 1 в шахте `B2_SHAFT`), а также сетку-рабицу левой стены и шахты Б2 в слое `'rigging'`.
- `[hallMaterials.js:getHallMaterials]` записывает локальные материалы зала непосредственно на переданный `M`, чтобы `sharedSet(stage.M)` не освобождал их при смене площадок и не изменялся общий словарь `core/materials.js`.
- `[floor.js:clipPoolsToFloor]` задаёт уникальный ключ кэша шейдера `mat.customProgramCacheKey = () => 'pool-big'` и обрезает фрагменты отдельно для планшета/авансцены/приямка (`vZone < 0.5`) и контура зала с «ёлочкой»/выходами/операторской (`vZone >= 0.5`).
- `[floor.js:traceToFloor]` уточняет пересечение со ступенчатым полом зала за 6 итераций (`FLOOR_ITERATIONS = 6`) по `hallFloorY`, проверяя все 30 сегментов `hallSideWallSegments(±1)`, стены коробки, приямок и операторскую.
- `[architecture.js:buildSeats]` рендерит все 390 мест ровно за 2 draw call (`seatsFabric` + `seatsFrame`).

## Side Effects

- `[hallMaterials.js:getHallMaterials]` мутирует объект `M` (добавляет свойства `wallPanel`, `hallBeigePanel`, `hallCanopy`, `hallLedStrip`) и при наличии `document` создаёт offscreen `<canvas>` 256×256 (`CanvasTexture`).
- `[architecture.js:buildArchitecture]` и `[rigging.js:RiggingSystem.buildStatic]` добавляют геометрию в переданный `batch`.
- `[rigging.js:RiggingSystem.setHeight]` обновляет трансформации 3D-узлов, вершины `cables` (`needsUpdate = true`), матрицы `arbors` (`instanceMatrix.needsUpdate = true`) и вызывает колбэки `this.listeners`.
- `[floor.js:clipPoolsToFloor]` мутирует переданный материал `mat` (`onBeforeCompile`, `customProgramCacheKey`).

## Verification

Запуск модульных проверок из директории `app`:

```powershell
cd app; npx vitest run tests/unit/config.test.js tests/unit/big-hall.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
