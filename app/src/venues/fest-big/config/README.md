# fest-big / config

## Overview

Единый источник правды (SSOT) габаритов, параметрической геометрии зрительного зала, верхней противовесной механики и светового развеса Большой сцены театра «ФЭСТ». Содержит четыре модуля: [dimensions.js](./dimensions.js), [hallGeometry.js](./hallGeometry.js), [rigging.js](./rigging.js) и [fixtures.js](./fixtures.js).

Система координат (1 ед. = 1,0 м; Three.js `z = -d`, `[dimensions.js:Z]`):
- `X = 0` — продольная ось симметрии площадки (`+X` вправо со стороны зала, `-X` влево);
- `Y = 0` — отметка чистого пола планшета сцены (`+Y` вверх);
- `d = 0` — передняя (зрительская) плоскость портала (`+d` вглубь сцены до `DIM.box.backWallD = 9.2`, `-d` в зал до стены операторской `-18.0` и торцов выходов `E2.d`).

## Interface

- **[dimensions.js](./dimensions.js):**
  - `[dimensions.js:DIM]` — габариты коробки (`17.0 × 9.2 × 8.5 м`), портала (`12.5 × 5.15 × 0.25 м`), авансцены (`depth: 2.75`, `height: 0.75`), зала Патча 2 (`rows: 15`, `seatsPerRow: 26` → 390 мест, `rowPitch: 0.9`, `stepRise: 0.15`, `firstStepGap: 2.45`, `sawtoothLong: 2.25`, `sawtoothShort: 0.85`, `exitStraightLen: 2.65`, `exitFlatLen: 0.7`, 12-сегментный потолок `ceiling` с нишами `[2, 4]`), галерей, узла подъёма, проёмов, приямка, решётки `rack`, узлов управления `controls`, ригеля, труб `pipe`, дежурки `duty` и зального развеса `hallRig` (2 моста в нишах и 2 фермы дежурного света `dutyTrusses`).
  - `[dimensions.js:BOX_HALF]` (`8.5`), `[dimensions.js:HALL_HALF]` (`8.0`), `[dimensions.js:STEP_HALF_X]` (`6.70`), `[dimensions.js:PORTAL_BACK_D]` (`0.25`), `[dimensions.js:GALLERY_INNER_X]` (`7.60`), `[dimensions.js:LEFT_GALLERY]`, `[dimensions.js:BACK_GALLERY_FRONT_D]` (`8.30`), `[dimensions.js:B2_SHAFT]`, `[dimensions.js:RAKE]`.
  - `[dimensions.js:pitEdgeX]`, `[dimensions.js:inPit]`, `[dimensions.js:gateNiche]`, `[dimensions.js:doorNiche]`, `[dimensions.js:forestageHalfWidth]`, `[dimensions.js:rowFrontD]`, `[dimensions.js:rowBackD]`, `[dimensions.js:rowSeatD]`, `[dimensions.js:rowFloorY]`, `[dimensions.js:Z]`; реэкспорт `[dimensions.js:hallFloorY]`, `[dimensions.js:hallCanopyY]`, `[dimensions.js:hallCeilingY]`.
- **[hallGeometry.js](./hallGeometry.js):**
  - `[hallGeometry.js:_initHallGeometry]` — синхронная инициализация узлов зала и профиля потолка из `DIM`.
  - `[hallGeometry.js:HALL_CONTOUR_RIGHT]` (16 замороженных узлов `P0..B1`), `[hallGeometry.js:HALL_OUTER_BREAKS]` (13 внешних узлов `P0..E2`), `[hallGeometry.js:HALL_CONTOUR_BY_ID]`, `[hallGeometry.js:HALL_CEIL_SEGMENTS]` (12 сегментов: `front`, 5 пар `slope`/`flat`, `back`), `[hallGeometry.js:HALL_CEIL_PROFILE]` (13 вершин `[d, y]`).
  - `[hallGeometry.js:hallCeilingY]`, `[hallGeometry.js:hallCeilingNiche]`, `[hallGeometry.js:isCeilingNiche]`, `[hallGeometry.js:stairBottomX]`, `[hallGeometry.js:hallOuterXAtD]`, `[hallGeometry.js:hallInnerMinXAtD]`, `[hallGeometry.js:inHallFloor]`, `[hallGeometry.js:hallExitFlatRange]`, `[hallGeometry.js:hallRampY]`, `[hallGeometry.js:hallFloorY]`, `[hallGeometry.js:hallCanopyY]`, `[hallGeometry.js:hallSideWallSegments]` (15 сегментов на сторону), `[hallGeometry.js:hallLedCorners]` (4 внутренних угла `V1..V4` на сторону).
- **[rigging.js](./rigging.js):**
  - `[rigging.js:SPACING]` (18 интервалов за порталом), `[rigging.js:FRONT_SPACING]` (2 интервала перед порталом), `[rigging.js:computeDepths]`, `[rigging.js:DEPTHS]`.
  - `[rigging.js:RIGGING]` (20 подъёмов: `Sh0`–`Sh12`, `C0`–`C3`, `Z`, `B1`, `B2`), `[rigging.js:RIG_BY_ID]`, `[rigging.js:DUTY_ROWS]` (`DO1`–`DO3`).
  - `[rigging.js:LEFT_RAIL_ORDER]` (16 канатов на левой стене), `[rigging.js:RIGHT_FRONT_ORDER]` (3 каната в правом переднем углу: `Z`, `C0`, `Sh1`; 20-й канат `B2` — в угловой шахте `B2_SHAFT`).
  - `[rigging.js:ropeDepth]`, `[rigging.js:counterweightX]`, `[rigging.js:rightFrontRailX]`, `[rigging.js:leftRailX]`, `[rigging.js:ropeX]`.
- **[fixtures.js](./fixtures.js):**
  - `[fixtures.js:LOCAL_TYPES]` (`GAL_LAMP`, `unknown: true`), `[fixtures.js:TYPES]` (через [fixtureTypes.js](../../../library/fixtureTypes.js)), `[fixtures.js:LOCAL_SPECS]`, `[fixtures.js:SPECS]` (расширяет [specs.js](../../../library/specs.js)).
  - `[fixtures.js:INVENTORY]`, `[fixtures.js:GROUPS]` (18 групп), `[fixtures.js:GROUP_SETS]` (10 наборов), `[fixtures.js:AIM_NOTE]`, `[fixtures.js:BAR_DEPTH]`.
  - `[fixtures.js:PORTABLE]` (до 8 `ETC50`, `counts: [6, 8]`, `defaults: { mode: 'off', count: 8 }`), `[fixtures.js:portablePlacement]`, `[fixtures.js:FIXTURES]` (124 прибора, включая 8 переносных `Н1`–`Н8` в конце), `[fixtures.js:countByType]`, `[fixtures.js:powerOf]`.

## Invariants

- Порядок записей `[rigging.js:RIGGING]` (20 подъёмов) и `[fixtures.js:FIXTURES]` (124 прибора, переносные `Н1`–`Н8` в конце) является частью бинарного формата ссылок v1/v2 — только добавлять в конец (`[fixtures.js:build]`).
- `[fixtures.js:LOCAL_TYPES]` добавляется в конец справочника через `venueTypes(LOCAL_TYPES)`, чтобы не сдвигать цвета остальных типов в режиме «чертежа».
- Профиль потолка `[hallGeometry.js:HALL_CEIL_SEGMENTS]` всегда состоит из 12 сегментов (`1 front + 5×(slope+flat) + 1 back`), а координаты труб выносных мостов и ферм дежурного света выводятся строго из него (`[dimensions.js:DIM.hallRig]`).
- Ширина ступенчатого блока `[dimensions.js:STEP_HALF_X]` (`6.70 м`) и ширина кресла `DIM.hall.seatWidth` (`0.512308 м`) выводятся из замеренного прохода `aisleAtPeak = 1.5 м` от пика «ёлочки» (`|X| = 8.20 м`) для 26 мест в ряду.
- Каждый из 20 подъёмов `[rigging.js:RIGGING]` имеет уникальный `id`, `min ≤ rest ≤ max` и канат управления (16 в `[rigging.js:LEFT_RAIL_ORDER]`, 3 в `[rigging.js:RIGHT_FRONT_ORDER]`, 1 в `B2_SHAFT`), а сводка `[fixtures.js:INVENTORY]` сходится с раскладкой `[fixtures.js:FIXTURES]`.
- Вместимость зала: `DIM.hall.rows * DIM.hall.seatsPerRow = 15 × 26 = 390` мест (`[dimensions.js:DIM]`).

## Side Effects

- При загрузке модуля `[dimensions.js:DIM]` мутируется производными полями (`wallPier`, `rack.topY`, `hall.firstRowGap`, `hall.seatSetback`, `hall.seatWidth`, `hall.rakeDeg`, `hallRig.bridge1/2.{d,y}`, `hallRig.dutyTrusses.list[*].y`) и синхронно вызывает `[hallGeometry.js:_initHallGeometry]`.
- `[hallGeometry.js:_initHallGeometry]` однократно заполняет и замораживает (`Object.freeze`) внутренние таблицы контура зала и сегментов потолка (`HALL_CONTOUR_RIGHT`, `HALL_OUTER_BREAKS`, `HALL_CONTOUR_BY_ID`, `HALL_CEIL_PROFILE`, `HALL_CEIL_SEGMENTS`).
- Функции в `[rigging.js](./rigging.js)` и `[fixtures.js](./fixtures.js)` внешних побочных эффектов не имеют.

## Verification

Запуск модульных проверок из директории `app`:

```powershell
cd app; npx vitest run tests/unit/config.test.js tests/unit/big-hall.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
