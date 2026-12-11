# Конфигурация площадки «Сцена под крышей» (`fest-roof/config`)

## Overview

Единственный источник правды (SSOT) для геометрии помещения и несущих конструкций ([dimensions.js](./dimensions.js)), 6 планировок трансформируемого зала ([layouts.js](./layouts.js)) и постоянного развеса 49 световых приборов ([fixtures.js](./fixtures.js)).

**Система координат и нулевая линия (метры; в Three.js `z = −d`):**
- `X = 0` — продольная ось симметрии 10-метровых рядов «Стандарта» и центральная линия ферм `Д0`; `+X` — вправо при взгляде из зала к стенам 2–3–4 (`x1 = +8,15`), `−X` — к стенам 10–11–12 (`x0 = −6,45`); полная ширина `14,60` м.
- `Y = 0` — чистый пол (чёрная крашеная доска); потолок (низ рифлёного настила) — `+4,70` м.
- `d = 0` (нулевая линия, `[dimensions.js:ROOF.zeroLineLabel]`) — передний край 1-го ряда «Стандарта» на полу и ось поперечной линии ферм `П0` (приборы № 1–7); портала нет; `+d` — вглубь игровой площадки к стене 13 (`d1 = +7,75`), `−d` — в зал к мольтону и складу у стен 8–9 (`d0 = −9,65`); полная глубина `17,40` м.

## Interface

### Геометрия и конструкции ([dimensions.js](./dimensions.js))
- `[dimensions.js:ROOF]` — сводный конфиг площадки: `room`, `walls` (21 сегмент по обходу 1→14 с углами 90°), `rects` (8 ортогональных прямоугольников пола), `doors` (3 двери на стенах `1`, `5`, `6`), `corridor`, `vent11` (с решёткой `grille`), `vent9` (высота `2,50` м), `plinths` (2 цоколя), `columns` (4 видимых I-колонны К1–К4 и 6 замурованных К5–К10 с шагом `6,5` м), `capital` (`3,45..4,45`, 5 линий), `diagonals` (6 пролётов через колонну), `vFrames` (2 пары V-косынок), `channels` (`4,45..4,70`), `trusses` (`30×30`, `3,15..3,45`, 19 линий — 12 основных и 7 `extra`, 3 вертикальные стойки `legs`), `domes` (20 куполов, `clear: 0,35`, `bottomY: 3,30`, `r: 0,225`), `molton` (`d: −5,15`), `ambient`, `zeroLineLabel`.
- `[dimensions.js:NICHE9]`, `[dimensions.js:CEIL_RECTS]` — ниша над сегментом B стены 9 (`y > 2,50`) и потолочный контур `[...ROOF.rects, NICHE9]` для обрезки конструкций.
- `[dimensions.js:insideRoom]` — проверка `(x, d, y = 0)` на принадлежность помещению (с `NICHE9` при `y > 2,50`).
- `[dimensions.js:wallEnds]`, `[dimensions.js:roomPolygon]` — координаты концов стены и замкнутый многоугольник пола по обходу стен.
- `[dimensions.js:OBSTACLES]` — кэшированный массив преград в плане (колонны, ноги V-косынок, стойки ферм, цоколи, короб 11, зоны `1,0` м у дверей и проёма коридора, мольтон).

### Трансформируемый зал ([layouts.js](./layouts.js))
- `[layouts.js:LAYOUTS]` — 6 планировок: `std` (90 мест), `empty` (0), `cross` (90), `crossRev` (90), `traverse` (84), `arena` (82).
- `[layouts.js:SEAT_PITCH]`, `[layouts.js:STOCK]`, `[layouts.js:STAND]`, `[layouts.js:SHIFT_STEP]`, `[layouts.js:SHIFT_MAX]`, `[layouts.js:CLEAR]` — шаг мест `10/18`, инвентарь (`stands: 20`, `pultStands: 2`, `chairs: 90`, `heights: [0.2, 0.4, 0.6, 0.8]`), станок `2×1`, шаг сдвига `0,5` м (до `±10`), зазор `0,05` м.
- `[layouts.js:rowsMax]`, `[layouts.js:placed]`, `[layouts.js:seatCount]`, `[layouts.js:fits]`, `[layouts.js:shiftRange]` — макс. ранг рядов, раскладка `{ rows, stands, seats, pults }`, подсчёт мест, проверка на вписывание с `CLEAR` и мемоизированный диапазон сдвига `[min, max]`.

### Световой развес ([fixtures.js](./fixtures.js))
- `[fixtures.js:TYPES]`, `[fixtures.js:SPECS]`, `[fixtures.js:INVENTORY]` — типы из [fixtureTypes.js](../../../library/fixtureTypes.js), паспорта из [specs.js](../../../library/specs.js) и состав 8 типов (`FRESNEL100: 7, PROF100_CW: 9, PROF_RGB: 2, P7X40: 9, BEYE640: 9, RAVEN150: 4, COMPC500: 8, LEDPAR933: 1`).
- `[fixtures.js:GROUPS]`, `[fixtures.js:GROUP_SETS]`, `[fixtures.js:AIM_NOTE]` — 10 групп, 7 наборов быстрого управления и примечание об условном наведении.
- `[fixtures.js:FIXTURES]`, `[fixtures.js:ASSUMED_NOS]` — 49 приборов с жёстким подвесом и условные номера `[13, 104, 108]`.
- `[fixtures.js:onTruss]`, `[fixtures.js:countByType]`, `[fixtures.js:powerOf]` — точка подвеса под нижним поясом фермы (`y = y0 − 0,02`, `on: null`), агрегация по типам и описание линии питания.

## Invariants

- Ортогональный контур `[dimensions.js:ROOF.walls]` замкнут (с проёмом коридора `2,25` м у стены 13), габарит `14,60 × 17,40` м; площадь объединения 8 прямоугольников `[dimensions.js:ROOF.rects]` совпадает с площадью `[dimensions.js:roomPolygon]`. Подгонки стен 6 и 9, высоты дверей, тупик коридора, решётка балок, швеллеры и купола помечены `assumption: true` / `webAssumption: true`.
- Каждый из 20 куполов `[dimensions.js:ROOF.domes]` лежит внутри ячейки сетки ферм `2,5 × 2,5` м и отстоит в плане ≥ `0,35` м от осей `[dimensions.js:ROOF.capital]` и `[dimensions.js:ROOF.diagonals]`; ниша `[dimensions.js:NICHE9]` учитывается в `[dimensions.js:insideRoom]` только при `y > 2,50`.
- Порядок `[layouts.js:LAYOUTS]` (`std, empty, cross, crossRev, traverse, arena`) и `[fixtures.js:FIXTURES]` (номера `1–24, 26, 28, 29, 50–62, 101–109`) — часть формата ссылки (`#v=roof&s=…`): только добавлять в конец.
- Для любой планировки из `[layouts.js:LAYOUTS]`, числа рядов `1..rowsMax` и шага из `[layouts.js:shiftRange]` соблюдаются лимиты `[layouts.js:STOCK]` (≤ 20 станков, ≤ 2 пультовых, ≤ 90 стульев) и зазор `CLEAR = 0,05` м до стен и всех `[dimensions.js:OBSTACLES]` (`[layouts.js:fits]`).
- Все 49 приборов `[fixtures.js:FIXTURES]` закреплены на линиях `[dimensions.js:ROOF.trusses.lines]` с `mount.on = null` (`HANG = 0,02`); состав равен `[fixtures.js:INVENTORY]`; номера из `[fixtures.js:ASSUMED_NOS]` (`[13, 104, 108]`) помечены `assumed: true`.

## Side Effects

- `[layouts.js:shiftRange]` — лениво заполняет модульный кэш `rangeCache` (`Map`) по ключу `` `${id}/${rows}` ``.
- `[fixtures.js:FIXTURES]` — при загрузке модуля проставляет `f.assumed = true` для номеров из `[fixtures.js:ASSUMED_NOS]`.
- Внешних побочных эффектов (DOM, WebGL, I/O) нет.

## Verification

```powershell
cd app; npx vitest run tests/unit/roof.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
