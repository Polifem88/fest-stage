# 3D-построители «Студии мультимедиа» (`fest-studio/build`)

## Overview

Построители 3D-геометрии, подвижной механики, блитчера, освещения и наложений площадки «Студия мультимедиа» на основе SSOT из [config/README.md](../config/README.md): архитектура из ореховых панелей ([architecture.js](./architecture.js)) и их модульная UV-раскладка ([panels.js](./panels.js)), 11-участковая параметрическая циклорама `R = 0,70` ([cyclorama.js](./cyclorama.js)), двухъярусные алюминиевые фермы ([trusses.js](./trusses.js)), подвижная ферма `MF` ([rigging.js](./rigging.js)), телескопический блитчер с двухфазной анимацией ([hall.js](./hall.js)), 12 врезных светильников ([emitters.js](./emitters.js)) и их источники ([ambient.js](./ambient.js)), трассировка и шейдер `'pool-studio'` ([floor.js](./floor.js)), размеры и сетка ([overlays.js](./overlays.js)).

## Interface

### Архитектура, панели, циклорама и фермы
- `[panels.js:panelUV]` — вычисляет прямоугольные UV по доминирующей нормали `u = (coordU − u0) / du`, `v = (coordV − v0) / dv` (одна геометрия или массив).
- `[architecture.js:buildArchitecture]` — наполняет `StaticBatch` слоями `walls` (наливной пол с нишами, ореховые панели стен/козырька/откосов с `{ uv: false }`, 2 двери, 5-секционное окно операторской) и `ceiling` (ореховый потолок, 2 кассеты кондиционера, 4 диффузора).
- `[cyclorama.js:FLOOR_LIFT]`, `[cyclorama.js:cycPatches]`, `[cyclorama.js:cycFrontCaps]`, `[cyclorama.js:buildCyclorama]` — строит 11 сопряжённых участков циклорамы `R = 0,70` с аналитической внутренней нормалью и 2 передних нижних торца на `d = 0` в слой `cyc`.
- `[trusses.js:buildTrusses]` — строит 8 верхних, 3 нижних линии и 3 вертикальные вставки через общий построитель [trusses.js](../../_template/trusses.js) (`trussLineTubes`, `trussPostTubes`) с алюминиевым материалом `M.trussAlu` в слой `trusses`.

### Механика, блитчер, свет и наложения
- `[rigging.js:hoistPoints]`, `[rigging.js:StudioRigging]` — 4 угловые точки подвеса и контроллер подвижной фермы `MF` (`buildStatic`, `get`, `height`, `setHeight`, `onChange`, `highlight`, `hover`, `axis`, `setLabelLayout`, `snapshot`): алюминиевый контур, 4 динамические цепи (`LineSegments`), 4 корпуса лебёдок со спансетами, 4-сторонний hit-бокс (`userData.pick`, `noMeasure: true`).
- `[hall.js:buildHall]`, `[hall.js:animateHall]` — терминальная группа блитчера (`folded`/`unfolded`, до 5 статических мешей + 2 `InstancedMesh` на 0/40 мест) и 2-фазная анимация (`duration: 950` мс, `{ group, duration, update, dispose }`) без пересоздания `BufferGeometry` в кадре.
- `[emitters.js:buildEmitters]` — собирает 12 врезных светильников (`dutyRims` + прямой потомок `dutyDiscs` с `userData.emitter = 'duty'`), пустую `groups.house` и 7 рядов `dutyRows` по глубине `d`.
- `[ambient.js:ambientLights]` — создаёт `PointLight` дежурного света (`full`: 7, `lite`: 2) на `y = 5,65 − 0,55 = 5,10` м (ниже верхних ферм `5,20` м); `blue: []`, `house: []`.
- `[floor.js:FLOOR_RECTS]`, `[floor.js:setLayout]`, `[floor.js:poolZone]`, `[floor.js:hangs]`, `[floor.js:poolK]`, `[floor.js:traceToFloor]`, `[floor.js:clipPoolsToFloor]`, `[floor.js:FLOOR]` — трассировка лучей по ярусам блитчера, плоскому полу `FLOOR_RECTS`, неявной оболочке циклорамы (`cycShellSigned`, 48 шагов + 16 итераций бисекции) и стенам; обрезка пятен `'pool-studio'`.
- `[overlays.js:dimList]`, `[overlays.js:buildDims]`, `[overlays.js:buildGrid]` — 10 размерных цепочек ([overlays.js](../../../core/overlays.js)) и метровая сетка с осями `X = 0` / `d = 0` и подписями верхних ферм `Ф1`–`Ф6`.

## Invariants

- В `[cyclorama.js:cycPatches]` пол поднят на `FLOOR_LIFT = 0,003` м (против z-fighting), а разбивка дуг `ARC_SEG = { desktop: 16, mobile: 8 }` даёт угловой шаг `5,625°` / `11,25°` (< `28°` порога `EdgesGeometry` в режиме «чертёж»), исключая ложные швы на выкружках; `[cyclorama.js:cycFrontCaps]` использует наклонную нормаль `CAP_NORMAL = [0, 0.82, 0.57]`.
- В `[architecture.js:buildArchitecture]` горизонтальные грани под козырьком и в нишах получают `[panels.js:panelUV]` с `uvYWall` (`dv: modH = 2,42` м — стеновой модуль), а основной потолок — `uvCeil` (`dv: modCH = 0,62` м); в `batch.add` передаётся `{ uv: false }`, сохраняя пользовательскую раскладку швов.
- В `[floor.js:clipPoolsToFloor]` задан уникальный кэш-ключ `'pool-studio'`, динамические uniform-ярусы `uTops`/`uTopH`/`uTopN` (`MAX_TOPS = 4`, обновляются в `[floor.js:setLayout]`) и скос у линии `d = 0`: при `pd ∈ (−0,50; 0)` полуширина плавно переходит `mix(2.325, 3.050, clamp(-pd / 0.50, 0.0, 1.0))` от плоского дна циклорамы к стенам.
- В `[hall.js:makeCurtainMat]` шторки клонируют `M.velvetOrange` (`color: 0xc4602a`, `emissive: 0x6e2b0d`, `emissiveIntensity: 0.55`); статические и анимируемые меши кресел помечены `userData.bpRole = 'seatF' | 'seatK'` для окраски «чертежа», а настилы с текстурой `M.aluDeck` получают `worldUV`.
- В `[rigging.js:StudioRigging]` высота `MF` ограничивается диапазоном `[0; 4,50]` м с шагом `0,01` м, синхронно смещая `group.position.y` и нижние вершины 4 цепей (`y = h + 0,30` м); метка `ФП` размещена в пролёте `d = −2,05`, а в `[overlays.js:buildGrid]` подпись `zeroLineLabel` добавлена в `xLabels` для скрытия на разрезе.
- В `[emitters.js:buildEmitters]` светящийся меш `dutyDiscs` (`userData.emitter = 'duty'`) — прямой потомок `groups.duty`; в `[ambient.js:ambientLights]` все источники ниже `y = 5,20` м, чтобы верхние фермы не отбрасывали теней.

## Side Effects

- `[floor.js:setLayout]` — мутирует модульный массив `tops` и shared-uniform объект `U` (`uTops`, `uTopH`, `uTopN`).
- `[floor.js:clipPoolsToFloor]` — мутирует переданный материал Three.js (`mat.onBeforeCompile`, `mat.customProgramCacheKey`).
- `[rigging.js:StudioRigging]` — вызывает подписчиков `listeners(id, v)` в `setHeight` (при `!silent`) и мутирует `emissive` клонированного материала `rig:MF` в `highlight`/`hover`.
- `[hall.js:animateHall]` — мутирует матрицы трансформации и видимость узлов временной группы в `update(k01)`.

## Verification

```powershell
cd app; npx vitest run tests/unit/studio.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
