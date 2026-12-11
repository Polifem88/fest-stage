# 3D-построители «Сцены под крышей» (`fest-roof/build`)

## Overview

Построители 3D-геометрии, освещения и наложений площадки «Сцена под крышей» на основе SSOT из [config/README.md](../config/README.md): архитектура и несущие конструкции ([architecture.js](./architecture.js)), чёрные фермы 30×30 ([trusses.js](./trusses.js)), 20 куполов дежурного света и мольтон ([emitters.js](./emitters.js)), точечные источники дежурки ([ambient.js](./ambient.js)), перестраиваемый зал ([hall.js](./hall.js)), трассировка и обрезка световых пятен ([floor.js](./floor.js)), размерные линии и сетка ([overlays.js](./overlays.js)).

## Interface

### Архитектура и фермы
- `[architecture.js:buildArchitecture]` — добавляет в `StaticBatch` слои `walls` (пол, кирпичные `M.brickRed` и чёрные `M.blackWall` стены с дверями, венткороба 9 и 11 с решёткой и рамкой `grilleFrame`, цоколи, тупик коридора, I-колонны, Y-образные V-косынки `tag: 'braces'`) и `ceiling` (рифлёный настил `M.deckRibbed`, швеллеры, капитальные фермы с решёткой Уоррена, диагонали `tag: 'structure'`).
- `[architecture.js:dropUpFaces]` — удаляет верхние полигоны (`ny > 0,9`) у подшитых к настилу швеллеров против полос на плане сверху.
- `[architecture.js:strut]` — строит ориентированный брус сечением `w × h` между двумя точками `THREE.Vector3`.
- `[architecture.js:clip3]` — обрезает 3D-отрезок `[x, y, d]` по ортогональным прямоугольникам через `clipSegmentToRects` ([geom.js](../../../core/geom.js)), интерполируя высоту `y` (переиспользуется в [dxf2d.js](../export/dxf2d.js)).
- `[trusses.js:buildTrusses]` — строит 19 линий ферм и 3 стойки через общий построитель [trusses.js](../../_template/trusses.js) (`trussLineTubes`, `trussPostTubes`) с чёрным материалом `M.truss` и 3 опорные плиты `M.steel` в слой `trusses`.

### Зал, дежурный свет, пятна и наложения
- `[emitters.js:buildEmitters]` — собирает `groups.duty` (чаши `dutyDomeShells`, тросики, меш светящихся дисков `dutyDomes` с `userData.emitter = 'duty'`), пустую `groups.house`, 20 точек `dutyPoints` и 5 рядов по 4 (`dutyRows`).
- `[emitters.js:buildMolton]` — строит вертикальное полотно мольтона `molton` со складками по плоскости `d = −5,15` (слой `molton`).
- `[ambient.js:ambientLights]` — создаёт `PointLight` дежурного света под центрами рядов `dutyRows` (`BELOW_DOME = 0,25`): 5 для `'full'`, 2 для `'lite'`; возвращает `{ duty, blue: [], house: [] }`.
- `[hall.js:buildHall]` — строит группу `hall:<id>` для текущей планировки: до 4 слитых статических мешей (`hallDeck`, `hallLegs`, `hallApron`, `hallPults`) и 2 `InstancedMesh` стульев (`seatsFabric`, `seatsFrame`, `userData.seats = true`).
- `[floor.js:FLOOR]`, `[floor.js:setLayout]`, `[floor.js:poolZone]`, `[floor.js:hangs]`, `[floor.js:poolK]`, `[floor.js:traceToFloor]`, `[floor.js:clipPoolsToFloor]` — контракт пола для `FixtureSystem`: трассировка лучей по верхам станков (зона 1), полу `ROOF.rects` (зона 0) и стенам с коридором; шейдерная обрезка пятен с кэш-ключом `'pool-roof'`.
- `[overlays.js:dimList]`, `[overlays.js:buildDims]`, `[overlays.js:buildGrid]` — 7 размерных линий ([overlays.js](../../../core/overlays.js)) и метровая сетка с осями `X = 0` / `d = 0`, обрезанная через `clipSegmentToRects`, и подписями поперечных ферм.

## Invariants

- Потолочные конструкции (швеллеры, капитальные балки, диагонали) режутся по `[../config/dimensions.js:CEIL_RECTS]` через `clipSegmentToRects`, а V-косынки — по `ROOF.rects` через `[architecture.js:clip3]`; все вершины статики лежат внутри контура (с допуском откосов ≤ `0,10` м) и не выше `4,70` м.
- `[architecture.js:dropUpFaces]` отбрасывает верхние грани швеллеров (`ny > 0,9`), устраняя z-fighting на плане сверху; торцы цоколей, упирающиеся в венткороб 11 (`inVent`), не создаются.
- В `[emitters.js:buildEmitters]` светящийся меш `dutyDomes` (`userData.emitter = 'duty'`) — прямой потомок `groups.duty` (требование `Stage._applyFlags`), а чаши и тросики помечены `userData.static = true`, `userData.layer = 'duty'` для режима «чертёж».
- В `[hall.js:buildHall]` статические меши добавляются только при `list.length > 0`, исключая пустые 0-вершинные меши в `'empty'`; при любой планировке суммарно ≤ 6 draw calls.
- `[floor.js:clipPoolsToFloor]` задаёт уникальный `customProgramCacheKey() === 'pool-roof'`; `[floor.js:setLayout]` динамически обновляет `uTops`/`uTopH`/`uTopN` (`MAX_TOPS = 12`) без перекомпиляции шейдера (ошибка при `tops.length > 12`).
- В `[trusses.js:buildTrusses]` режим `{ mobile: true }` опускает решётку раскосов, снижая число треугольников.

## Side Effects

- `[floor.js:setLayout]` — мутирует модульный массив `tops` и shared-uniform объект `U` (`uTops`, `uTopH`, `uTopN`).
- `[floor.js:clipPoolsToFloor]` — мутирует переданный материал Three.js (`mat.onBeforeCompile`, `mat.customProgramCacheKey`).
- `[architecture.js:buildArchitecture]` и `[trusses.js:buildTrusses]` — добавляют геометрии в переданный `StaticBatch` и освобождают временные буферы (`.dispose()`).

## Verification

```powershell
cd app; npx vitest run tests/unit/roof.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
