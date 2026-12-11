# fest-chamber / config

## Overview

Единый источник правды (SSOT) габаритов, раскладки зрительного зала, 12 подвесных треугольных ферм и светового развеса Камерной сцены театра «ФЭСТ». Содержит два модуля: [dimensions.js](./dimensions.js) и [fixtures.js](./fixtures.js). Подвижной механики на площадке нет (`rigging.js` отсутствует, `caps.rigging: false`).

Система координат (1 ед. = 1,0 м; Three.js `z = -d`):
- `X = 0` — продольная ось симметрии зрительного зала (стены зала `x = -5.85` и `+5.85`, ширина `11.70 м`); сценическая коробка несимметрична: слева `-8.35 м` (левый карман `2.50 м`), справа `+5.65 м` (уступ `0.20 м`, полная ширина сцены `14.0 м`);
- `Y = 0` — отметка чистого пола планшета сцены и 1-го ряда; единый потолок `+4.40 м`;
- `d = 0` — нулевая линия: задняя (сценическая) грань передних портальных колонн и переднего ригеля (она же плоскость стены с дверью в левый карман); `+d` вглубь сцены (задняя стена `+9.75 м`, задняя левая ниша выхода `+11.10 м`), `-d` в зал (задняя стена зала `-6.65 м`).

## Interface

- **[dimensions.js](./dimensions.js):**
  - `[dimensions.js:CHAMBER]` (алиас `[dimensions.js:DIM]`) — полные габариты:
    - `room` (`x: -8.35..5.85`, `d: -6.65..9.75`, `ceiling: 4.4`), `stage` (`width: 14.0`, `d1: 9.75`, `portalCenterX: -0.1375`, `portalWidth: 11.275`);
    - `rigels` (передний `d = -0.45..0.0` и задний `d = 6.15..6.6` с продолжением в кармане `x = -8.35..-6.475`, `bottomY: 3.6`), `columns` (4 несущие колонны `frontLeft`, `backLeft`, `frontRight`, `backRight`), `ducts` (`vent`, `elecHigh`, `elecLow` у левой стены `-8.35`);
    - `niche` (задняя левая ниша выхода `x = -8.35..-6.1`, `d = 9.75..11.1`, `height: 4.4`), `doors` (9 дверей, включая дверь кармана, вход в зал, 3 двери в нише, 2 двери операторской и 2 задние правые двери);
    - `trusses` (`side: 0.2`, `tube: 0.032`, `bottomY: 3.75`, `apexUp: true`, 9 ферм над сценой `F1`–`F9` длиной `12.65 м`, 3 фермы над залом `ZF1`–`ZF3` длиной `11.40 м`, рамки прострелов `prosceniumFrame`/`sideDrops` на `d = +0.08`);
    - `equipment` (`curtainTrack` и 2 `monitors` на `F1`, 2 `paSpeakers` на `F3`, 2 потолочных `acUnits`), `emitters` (6 светильников дежурки + 20 ламп зала), `ambient`;
    - `hall` (`rows: 7`, `stepHeight: 0.25`, `stepDepth: 0.9`, `topPlatformY: 1.5`, `seatPitch: 0.54`, `foldingPitch: 0.16`, `seatsTotal: 102`, `sideStairs`, `booth` `4.60 × 1.70 м`).
  - `[dimensions.js:ALL_TRUSSES]` (12 ферм в порядке `ZF1..ZF3, F1..F9`), `[dimensions.js:TRUSS_BY_ID]`, `[dimensions.js:triHeight]`, `[dimensions.js:trussChordsAt]`, `[dimensions.js:trussTopY]`, `[dimensions.js:hangerXsFor]`, `[dimensions.js:rowFloorY]`, `[dimensions.js:rowFrontD]`, `[dimensions.js:hallFloorY]`, `[dimensions.js:chamberSeatLayout]`.
- **[fixtures.js](./fixtures.js):**
  - `[fixtures.js:TYPES]` (`venueTypes()` без локальных типов из [fixtureTypes.js](../../../library/fixtureTypes.js)), `[fixtures.js:SPECS]` (из [specs.js](../../../library/specs.js)).
  - `[fixtures.js:INVENTORY]` — сводка оборудования по 9 зонам подвеса (сверяется тестом).
  - `[fixtures.js:DMX_BOXES]` — 5 сплиттерных коробок (`DMX-1`..`DMX-5` на фермах `ZF2`, `F2`, `F5`, `F8`).
  - `[fixtures.js:GROUPS]` (15 групп), `[fixtures.js:GROUP_SETS]` (7 наборов), `[fixtures.js:AIM_NOTE]`.
  - `[fixtures.js:FIXTURES]` — 72 прибора (`mount.on = null`), `[fixtures.js:countByType]`, `[fixtures.js:powerOf]`.

## Invariants

- Вместимость зала `[dimensions.js:chamberSeatLayout]`: ровно 102 места (`15 + 1` откидное в рядах 1–2, по 16 стационарных в рядах 3–6, `2 + 4` в 7-м ряду по бокам от операторской), что совпадает с `CHAMBER.hall.seatsTotal = 102`.
- Все 12 ферм `[dimensions.js:ALL_TRUSSES]` (`ZF1–ZF3`, `F1–F9`) стационарны на отметке `bottomY = 3.75 м`; у всех 72 приборов `[fixtures.js:FIXTURES]` задано `mount.on = null`.
- Порядок записей в `[fixtures.js:FIXTURES]` (72 шт.) является частью битовой маски ссылок состояния — допускается только добавление в конец; все номера `no` уникальны (дубль №30 со схемы на `F5` разведён как `'30А'`).
- Количества по зонам в `[fixtures.js:FIXTURES]` обязаны совпадать с ведомостью `[fixtures.js:INVENTORY]`.
- Допущения конфигурации (зазор `1.275 м` между `backLeft` и венткоробом, остаток `0.75 м` за `F9`) зафиксированы в комментариях `[dimensions.js:CHAMBER]` и реестре допущений проекта.

## Side Effects

- None (чистые функции/данные без внешних побочных эффектов).

## Verification

Запуск модульных проверок из директории `app`:

```powershell
cd app; npx vitest run tests/unit/chamber.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
