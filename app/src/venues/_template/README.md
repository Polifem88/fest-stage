# Шаблон «чёрный кабинет» и общие фермы (`venues/_template`)

## Overview

Параметрический построитель площадки **без портала и без подвижной механики** (прямоугольный зал с чёрными стенами и потолком, ровная игровая площадка, ряды кресел, неподвижные треугольные фермы с жёсткими подвесами, лампы дежурного и зального света), а также общий построитель 4-поясных квадратных ферм и трубных примитивов. Вся геометрия строится **только из объекта-конфигурации** (`cfg`) — в коде шаблона нет размеров конкретной площадки.

Камерная сцена ([`venues/fest-chamber`](../fest-chamber/index.js)) начиналась с этого шаблона и использует `trussGeometry` / `tubeBetween`; построитель квадратных ферм [`trusses.js`](./trusses.js) используется в [`fest-roof`](../fest-roof/index.js), [`fest-studio`](../fest-studio/index.js) и [`fest-foyer`](../fest-foyer/README.md) (последний также использует `tubeBetween` в лестницах, ткани и фермах).

| Файл | Что делает |
|---|---|
| [`layout.js`](./layout.js) | Чистая раскладка без Three.js: глубины ферм `trussDs`, пролёт `trussXRange`, пояса `trussChords`, подвесы `hangerXs`, ряды и места `rowFrontD` / `seatLayout` / `seatCount`. |
| [`build.js`](./build.js) | `buildBlackBox(ctx, cfg)` — строит всё сразу; отдельно: `trussGeometry(...)` (3 пояса + раскосы + торцевые рамки), `buildSeats`, `buildEmitters`, `tubeBetween`. |
| [`trusses.js`](./trusses.js) | Общий построитель 4-поясных квадратных ферм и вертикальных стоек/вставок (`trussLineTubes`, `trussPostTubes`, `chordOffsets`, `TRUSS_SEG`, `LACE_PITCH`). Потребители: `fest-roof`, `fest-studio`, `fest-foyer`; материал (`M.truss` / `M.trussAlu`) выбирает площадка. |
| [`overlays.js`](./overlays.js) | `blackBoxViews`, `blackBoxDims`, `blackBoxGrid`, `blackBoxOverlays`, `blackBoxAmbient` — виды, 8 размеров, сетка 1 м и источники дежурного/зального света. |
| [`index.js`](./index.js) | Реэкспорт всех 26 публичных символов шаблона. |

Статика идёт через `ctx.batch` (по одному мешу на пару «слой + материал»), кресла — два `InstancedMesh` (`seatsFabric` / `seatsFrame`). На всю площадку выходит ≈ 20 вызовов отрисовки и ≈ 25 тыс. треугольников.

## Interface

Все символы реэкспортируются из [`index.js`](./index.js):

- `[layout.js:triHeight]`, `[layout.js:trussDs]`, `[layout.js:trussXRange]`, `[layout.js:trussChords]`, `[layout.js:trussTopY]`, `[layout.js:hangerXs]` — чистая геометрия треугольных ферм и жёстких подвесов (без Three.js).
- `[layout.js:rowFrontD]`, `[layout.js:rowFloorY]`, `[layout.js:seatCount]`, `[layout.js:seatLayout]`, `[layout.js:lastRowBackD]` — раскладка рядов, кресел и боковин блоков `blockEdges`.
- `[build.js:tubeBetween]` `(p, q, r, seg = 6) => THREE.CylinderGeometry` — открытый цилиндр без торцов между точками `THREE.Vector3`.
- `[build.js:trussGeometry]` `({ x0, x1, d, bottomY, side, tube, pitch, apexUp, seg }) => THREE.BufferGeometry` — склеенная треугольная ферма вдоль `X`.
- `[build.js:buildSeats]` `(M, cfg, mat) => [InstancedMesh, InstancedMesh]` — `seatsFabric` и `seatsFrame` (`userData.seats = true`).
- `[build.js:buildEmitters]` `(M, cfg, mat) => { groups: { duty, house }, dutyRows }` — лампы дежурного и зального света (`userData.emitter`).
- `[build.js:buildBlackBox]` `(ctx, cfg) => { emitters, dutyRows }` — полная сборка коробки, кресел, ферм и ламп в контексте [`../contract.js`](../contract.js).
- `[trusses.js:LACE_PITCH]` (`0.3`), `[trusses.js:TRUSS_SEG]` (`desktop: { chord: 8, lacing: 5 }`, `mobile: { chord: 6, lacing: 4 }`), `[trusses.js:chordOffsets]` `(T)`.
- `[trusses.js:trussLineTubes]` `(l, T, { mobile = false } = {}) => BufferGeometry[]` — 4-поясная квадратная ферма вдоль оси `'d'` (по `X`) или `'x'` (по `d`); при `mobile: true` строит **только 4 пояса** (без раскосов и торцевых рамок).
- `[trusses.js:trussPostTubes]` `(post, T, { mobile = false } = {}) => BufferGeometry[]` — вертикальная стойка/вставка от `y0` до `y1`; при `mobile: true` строит **только 4 пояса** (без диагональных раскосов).
- `[overlays.js:blackBoxViews]`, `[overlays.js:blackBoxDims]`, `[overlays.js:blackBoxGrid]`, `[overlays.js:blackBoxOverlays]`, `[overlays.js:blackBoxAmbient]` — 6 видов, 8 размеров, сетка 1 м с `userData.xLabels`, наложения и свет (`PointLight` дежурки + `SpotLight` зала).

## Invariants

- Модули шаблона не содержат размеров или ID конкретных сцен (SSOT в `cfg` площадки); `[layout.js:*]` полностью независим от Three.js.
- `[trusses.js:trussLineTubes]` и `[trusses.js:trussPostTubes]` при `mobile: true` возвращают строго 4 геометрии поясов (`seg.chord = 6`) без диагональной решётки и торцевых рамок; любые изменения `trusses.js` затрагивают паритет `fest-roof` и `fest-studio` (`status: 'ready'`).
- Стены и потолок в `[build.js:buildBlackBox]` односторонние (видны изнутри), пол площадки и зрителей стыкуется по `stage.d0` без перекрытия; в `[build.js:buildEmitters]` светящиеся меши являются прямыми потомками `groups.duty` / `groups.house` с `userData.emitter` и отключёнными тенями.
- В `[overlays.js:blackBoxAmbient]` начальная интенсивность всех источников `0`, целевая хранится в `userData.base`.

## Side Effects

- `[build.js:buildBlackBox]` наполняет `ctx.batch`, вызывает `ctx.commitBatch()` и добавляет кресла и эмиттеры через `ctx.add(...)`.
- `[build.js:trussGeometry]`, `[build.js:buildSeats]`, `[build.js:buildEmitters]` освобождают временные `BufferGeometry` (`dispose()`) внутри `mergeAll`.
- `[layout.js:*]`, `[trusses.js:*]`, `[overlays.js:*]` чистые (создают и возвращают данные/объекты Three.js без мутации внешнего состояния).

## Verification

```powershell
cd app; npx vitest run tests/unit/trusses.test.js tests/unit/venues.contract.test.js
```

## Как сделать новую площадку

1. **Для новой простой площадки** возьмите функции шаблона `venues/_template/` (или [`venues/fest-chamber`](../fest-chamber/index.js) как эталон нелинейной геометрии).
2. **Размеры** — `config/dimensions.js` (`cfg`): `room: { x0, x1, d0, d1, ceiling }`, `stage: { d0, d1 }` (укажите нулевую линию `d = 0` в шапке), `hall: { rows, blocks, aisle, seatPitch, rowPitch, firstRowGap, riser, seatDepth, eyeY }`, `trusses: { count, step, center?, side, tube, bottomY, apexUp, wallGap, lacingPitch, hangerStep, hangerInset, hangerTube, plate, seg, segMobile }`, `emitters`, `ambient`, опционально `materials`, `layerOf`, `views`, `viewMargin`, `planLegendPad`, `planTopPad`, `gridLabelStep`, `zeroLineLabel`. Оценочные данные помечайте `assumption: true` и заносите в [`ASSUMPTIONS.md`](../../../../ASSUMPTIONS.md).
3. **Приборы** — `config/fixtures.js`: типы из `library/fixtureTypes.js` (свои — через `venueTypes({...})` в конец), уникальные номера, `mount: { on: null, x, y, d }`.
4. **Модуль** — `index.js`: заполните паспорт по [`../contract.js`](../contract.js) (`layers` у опубликованной площадки только добавлять в конец, пол для пятен — `rectFloor(...)`, трансформируемый зал — по образцу [`venues/fest-roof`](../fest-roof/index.js)).
5. **Каталог и реестр** — добавьте запись в [`../catalog.js`](../catalog.js) и загрузчик в `LOADERS` файла [`../registry.js`](../registry.js).
6. **Проверка** — `tests/unit/venues.contract.test.js` подхватит площадку автоматически; из `app`: `npx vitest run`, `node scripts/build.mjs` и визуальная сверка снимков всех видов.

## Ограничения шаблона

- Пол ровный, на одном уровне для площадки и зрителей (подъём рядов — только ступенями `riser`).
- Треугольные фермы `buildBlackBox` — только поперёк зала (вдоль `X`), с равным шагом; механики нет (`rigging: null`).
- Ортогональные виды подобраны под экран компьютера (≈ 1,4 : 1); в книжной ориентации телефона план шире экрана — его можно сдвигать и масштабировать.
