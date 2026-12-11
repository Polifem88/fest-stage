# Конфигурация площадки «Студия мультимедиа» (`fest-studio/config`)

## Overview

Единственный источник правды (SSOT) для площадки «Студия мультимедиа» (`fest-studio`): габариты павильона, угловой циклорамы, двухъярусных ферм, подъёмной фермы и блитчера ([dimensions.js](./dimensions.js)), конфиг подвижной механики ([rigging.js](./rigging.js)), раскладка и двухфазная кинематика телескопического блитчера ([layouts.js](./layouts.js)) и постоянный развес 15 световых приборов ([fixtures.js](./fixtures.js)).

**Система координат и нулевая линия (метры; в Three.js `z = −d`):**
- `X = 0` — продольная ось симметрии павильона (ширина `6,10` м: `x0 = −3,05..x1 = +3,05`); `+X` — правая стена (с технической дверью) при взгляде от операторской на циклораму, `−X` — левая стена.
- `Y = 0` — чистый пол (серый полуматовый наливной); потолок (низ панелей) — `+5,65` м.
- `d = 0` (нулевая линия, `[dimensions.js:STUDIO.zeroLineLabel]`) — передний край циклорамы (передние торцы её боковых стенок, `4,00` м от стены за циклорамой); портала нет; `+d` — в циклораму (`d1 = +4,00`), `−d` — к операторской и блитчеру (`d0 = −8,60`, до полотна выхода `−8,95`); основная глубина `12,60` м.

## Interface

### Геометрия павильона ([dimensions.js](./dimensions.js))
- `[dimensions.js:STUDIO]` — полные параметры: `room`, `canopy` (`y: 2,40`, `d: −8,60..−7,90`), `doors` (`exit` 1,80×2,15 в нише `0,35` и `tech` 1,05×2,15 в углублении `0,45`), `window` (5 секций), `cyc` (`x: ±3,025`, `d: 0..3,975`, `h: 3,90`, `r: 0,70`), `trusses` (`upper` `5,20..5,50` — 8 линий, `lower` `3,25..3,55` — 3 П-линии, `posts` — 3 вставки `3,55..5,20`), `movableTruss` (оси `4,10×5,00` на `x = ±2,05`, `d = −3,20..+1,80`, `0..4,50` м, 4 лебёдки `hoist`), `bleacher` (4 яруса `x: −2,90..+1,60`, шаг `0,30`, глубина `0,95`, `row0D: −3,60`, `sideSplayDeg`), `panels` (`wall: 1,20×2,40+0,02`, `ceil: 1,20×0,60+0,02`), `duty` (12 шт.), `cassettes` (2), `diffusers` (4), `ambient`.
- `[dimensions.js:dutyLights]`, `[dimensions.js:ceilingItems]`, `[dimensions.js:trussFootprints]` — список 12 точек дежурки и плановые прямоугольники врезных элементов потолка и ярусов ферм для проверок неперекрытия.

### Подвижная механика ([rigging.js](./rigging.js))
- `[rigging.js:RIGGING]`, `[rigging.js:RIG_BY_ID]` — 1 подвижный фермовый контур `MF` (`name: 'ФП'`, `kind: 'truss'`, `min: 0`, `max: 4,50`, `rest: 4,50`).
- `[rigging.js:describeRig]` — строки описания карточки `MF` (с компактным вариантом для `profile.name === 'mobile'`).

### Телескопический блитчер ([layouts.js](./layouts.js))
- `[layouts.js:LAYOUTS]`, `[layouts.js:DEFAULT_LAYOUT]`, `[layouts.js:SHIFT_STEP]`, `[layouts.js:shiftRange]`, `[layouts.js:seatCount]` — 2 состояния (`folded` по умолчанию — 0 мест; `unfolded` — 40 мест: 32 кресла + 8 стульев 0-го ряда), нулевой диапазон сдвига `[0, 0]`.
- `[layouts.js:bleacherPose]`, `[layouts.js:placedAt]`, `[layouts.js:placed]` — расчёт двухфазной позы `{ tSlide, tFold, tChairs }` по прогрессу `p ∈ [0, 1]` и геометрической раскладки ярусов, полуступеней, кресел, стульев и ограждений.

### Световой развес ([fixtures.js](./fixtures.js))
- `[fixtures.js:LOCAL_TYPES]`, `[fixtures.js:LOCAL_SPECS]`, `[fixtures.js:TYPES]`, `[fixtures.js:SPECS]`, `[fixtures.js:INVENTORY]` — локальный прибор `BSW200` («Showlee BSW 200»), слияние с [fixtureTypes.js](../../../library/fixtureTypes.js) через `venueTypes(LOCAL_TYPES)` и [specs.js](../../../library/specs.js), состав 4 типов (`PROF_CW: 3, BSW200: 2, PROF100_RGB: 2, BEYE640: 8`).
- `[fixtures.js:GROUPS]`, `[fixtures.js:GROUP_SETS]`, `[fixtures.js:LIGHT_PLANS]`, `[fixtures.js:AIM_NOTE]`, `[fixtures.js:FIXTURES]` — 5 групп, 4 набора, 2 профиля `full`/`lite` и список 15 приборов.
- `[fixtures.js:onTruss]`, `[fixtures.js:countByType]`, `[fixtures.js:powerOf]`, `[fixtures.js:lineText]` — точка подвеса под нижним поясом ферм (`y = y0 − 0,02`, `on: null`), подсчёт по типам, строки свитчера `CommuPack 24` и пульта `ETC Cobalt Congo Kid`.

## Invariants

- Все 18 врезных элементов потолка (`[dimensions.js:ceilingItems]`: 12 дежурных + 2 кассеты + 4 диффузора) лежат внутри потолка и не перекрываются друг с другом и с 8 верхними фермами из `[dimensions.js:trussFootprints]` для уровня `'upper'`.
- Подвижная ферма `[dimensions.js:STUDIO.movableTruss]` (`[rigging.js:RIGGING]`, `MF`) подвешена строго под `Ф3` (`d = −3,20`) и `Ф5` (`d = +1,80`), имеет внешний габарит `4,40 × 5,30` м (зазор `0,35` м до нижних ферм, `0,40` м до верхних при парковке `4,50` м) и целиком помещается на плоском дне циклорамы до выкружек `R = 0,70`.
- Порядок `[rigging.js:RIGGING]`, `[layouts.js:LAYOUTS]` (`folded, unfolded`) и `[fixtures.js:FIXTURES]` (`1..15`) — часть формата URL: только добавлять в конец.
- Двухфазная кинематика `[layouts.js:bleacherPose]`: при `p ∈ [0; 0,55]` выполняется выезд ярусов `tSlide` и сведение боковых поручней (`tFold = tChairs = 0`), при `p ∈ (0,55; 1]` поднимаются спинки `tFold`, при `p > 0,70` появляется 0-й ряд `tChairs`; в `unfolded` 0-й ряд оставляет запас ≥ `0,025` м до грани `MF` (`d = −3,35`), а в `folded` концы 8 поручней не выходят за стены `±3,05`.
- Локальный тип `[fixtures.js:LOCAL_TYPES.BSW200]` и паспорт `[fixtures.js:LOCAL_SPECS.BSW200]` подключаются через `venueTypes(LOCAL_TYPES)` без изменения [fixtureTypes.js](../../../library/fixtureTypes.js), сохраняя палитру других сцен; все 15 приборов имеют `mount.on = null`, `HANG = 0,02` и `assumed: true`.

## Side Effects

- None (чистые функции/данные без внешних побочных эффектов).

## Verification

```powershell
cd app; npx vitest run tests/unit/studio.test.js tests/unit/export.test.js tests/unit/venues.contract.test.js
```
