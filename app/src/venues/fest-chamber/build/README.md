# fest-chamber / build

## Overview

Построители 3D-сцены Камерной сцены театра «ФЭСТ»: архитектура коробки, левого кармана, задней левой ниши выхода, амфитеатра и 12 треугольных ферм ([architecture.js](./architecture.js)), трассировка лучей и шейдерная обрезка световых пятен ([floor.js](./floor.js)), дежурный/зальный свет ([ambient.js](./ambient.js)) и размерные линии/сетка ([overlays.js](./overlays.js)). Использует данные [../config/README.md](../config/README.md), примитивы [geom.js](../../../core/geom.js), общий построитель ферм [build.js](../../_template/build.js) (`trussGeometry`, `tubeBetween`) и [overlays.js](../../../core/overlays.js).

## Interface

- **[architecture.js](./architecture.js):**
  - `[architecture.js:buildArchitecture]` `(batch, M, { mobile = false })` — наполняет `StaticBatch` слоями:
    - `'walls'`: планшет `M.floorNarrow` (сцена + левый карман + ниша выхода + полоса 1-го ряда), стены коробки и ниши выхода с 5 дверями (`addDoorWithReveals`), потолок `+4.40`, 4 несущие колонны, 2 ригеля (задний продлён в карман), односторонние венткороб и 2-уровневый электрокороб (Backface Culling снаружи), 2 потолочных кондиционера;
    - `'hall'` (`buildHall`): стены зала с 2 дверями, 5 ступеней амфитеатра + верхняя площадка `+1.50` (`M.carpet`, `M.carpetSide`, латунные порожки `M.brass`), 6-ступенчатая боковая лестница с перилами (`addHandrail`), операторская будка (2 двери, окно `M.glass`, стол пульта);
    - `'trusses'` (`buildTrussesAndEquipment`): 12 треугольных ферм (`F1–F9`, `ZF1–ZF3`) через `trussGeometry` и подвесы к потолку через `tubeBetween` из [build.js](../../_template/build.js) (тесселяция `seg` / `segMobile` по флагу `mobile`), 2 рамки прострелов за передними колоннами (`sideDrops`), дорога занавеса и 2 монитора на `F1`, 2 портальные колонки на `F3`, 5 коробок `DMX_BOXES`.
  - `[architecture.js:buildSeats]` `(M)` — строит 102 места за 4 `InstancedMesh`: `seatsFabric` (100 стационарных), `seatsFrame` (108 с замыкающими боковинами блоков), `foldingSeatsFabric` (2 откидные боковушки `foldingSideSeatGeometry`) и `foldingSeatsFrame` (2).
  - `[architecture.js:buildEmitters]` `(M)` — строит 6 прямоугольных прожекторов дежурки (`groups.duty`, 2 ряда `dutyRows`) и 20 цилиндрических ламп зала (`groups.house`); возвращает `{ groups, dutyRows }`.
- **[floor.js](./floor.js):**
  - `[floor.js:FLOOR]` (`{ trace: traceToFloor, zone: poolZone, clip: clipPoolsToFloor }`), `[floor.js:poolZone]`, `[floor.js:hangs]` (всегда `true`), `[floor.js:poolK]` (`0.42` для `FOH`/`HALL*`, иначе `0.52`), `[floor.js:clipPoolsToFloor]`, `[floor.js:traceToFloor]`.
- **[ambient.js](./ambient.js):**
  - `[ambient.js:ambientLights]` `(plan, em)` — возвращает `{ duty, blue: [], house }`: 2 `PointLight` дежурки (`full`) или 1 (`lite`) по `em.dutyRows` и 4 `SpotLight` зала (`full`) или 2 (`lite`) по `CHAMBER.ambient.house.points`.
- **[overlays.js](./overlays.js):**
  - `[overlays.js:dimList]` — 12 размерных отрезков сцены, кармана, ригелей, ферм и зала; `[overlays.js:buildDims]` `(labels)` (через `buildDimsFromList`).
  - `[overlays.js:buildGrid]` `(labels)` — метровая сетка планшета с учётом левого кармана, красные оси `X = 0` и `d = 0`, `g.userData.xLabels` и подписи всех 12 ферм справа за стеной на высоте `bottomY = 3.75`.

## Invariants

- Построение всех 12 треугольных ферм и подвесов переиспользует `trussGeometry` и `tubeBetween` из [build.js](../../_template/build.js); при `mobile: true` применяется облегчённая тесселяция `CHAMBER.trusses.segMobile` (`[architecture.js:buildTrussesAndEquipment]`).
- Вентиляционный и электрический короба строятся односторонними гранями внутрь помещения, сохраняя Backface Culling («кукольный домик») при обзоре снаружи (`[architecture.js:buildArchitecture]`).
- `[floor.js:clipPoolsToFloor]` регистрирует уникальный ключ кэша шейдера `mat.customProgramCacheKey = () => 'pool-chamber'` и отсекает световые пятна по контуру планшета с левым карманом и задней левой нишей (`vZone < 0.5`) либо амфитеатра (`vZone >= 0.5`).
- `[floor.js:traceToFloor]` уточняет пересечение луча со ступенчатым амфитеатром ровно за 4 итерации по `hallFloorY` (`for (let k = 0; k < 4; k++)`) и проверяет 4 боковые и 2 торцевые стены (`maxD = 25`).
- Все приборы Камерной сцены подвесные (`[floor.js:hangs]` возвращает `true`); синего дежурного света нет (`[ambient.js:ambientLights]` возвращает `blue: []`).

## Side Effects

- `[architecture.js:buildArchitecture]` наполняет переданный `batch`; внутренний хелпер `[architecture.js:mergeAll]` вызывает `g.dispose()` для исходных буферов после склейки.
- `[floor.js:clipPoolsToFloor]` мутирует переданный материал `mat` (`mat.onBeforeCompile`, `mat.customProgramCacheKey`).

## Verification

Запуск модульных проверок из директории `app`:

```powershell
cd app; npx vitest run tests/unit/chamber.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
