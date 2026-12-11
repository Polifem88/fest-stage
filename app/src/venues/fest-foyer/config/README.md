# Конфигурация площадки «Фойе» (`venues/fest-foyer/config`)

## Overview

Единый источник правды (SSOT) по геометрии, архитектуре, фермам, интерьеру, дежурному свету и (заделу под) развес сценического света двухсветного Фойе театра «ФЭСТ» (Этап 1, статус `'draft'`). Содержит два чистых модуля без зависимостей от Three.js: [`dimensions.js`](./dimensions.js) и [`fixtures.js`](./fixtures.js).

**Система координат и нулевая линия (`[dimensions.js:FOYER]`):**
- `d = 0` (`Z = 0`) — внутреннее стекло фасадного витража 1-го этажа (`ВБ6`, `room.dGlass1`); `+d` (в Three.js `−Z`) направлен вглубь здания к белой стене 1-го этажа (`14,13` м) и стене витрин 2-го этажа (`20,22` м), `−d` (`+Z`) — наружу к консольному витражу 2-го этажа `ВБ3` (`d = −0,80` м).
- `X = 0` — строительная ось Г (середина 24-метровой сетки осей А–И); `−X` — сторона буфета и подъёмника МГН (ось И, кирпич `−11,93`), `+X` — сторона LED-экрана и гардероба (ось А, кирпич `+11,56`).
- `Y = 0` — чистый пол 1-го этажа; `Y = +3,00` (`room.y2`) — чистый пол 2-го этажа.

## Interface

- `[dimensions.js:FOYER]` — SSOT-дерево размеров и параметров (в метрах):
  - `room`, `ceil1`, `ceil2` — габариты 23,49 × 21,02 м (2 эт.), перекрытие (`slabThick: 0.30`), потолки 1-го этажа (`2,35..2,82` м) и 5-сегментный профиль потолка 2-го этажа (`9,20 → 6,37` м).
  - `columns` — 5 наружных (`К1*-1..5`), 4 внутренних (`К1-1..4`), `К1-Б` (итого 10 колонн) и 2 кирпичные пилястры (`assumption: true`).
  - `endWallStep` — наклонный уступ кирпичных торцов M8 (`outset: 0.30`, `xWin0: -12.23`, `xWin1: 11.86`).
  - `atrium` — трапециевидный проём второго света (8-вершинный замкнутый `cutout`, скос `southEdge`).
  - `stairs`, `railing`, `smallStairs` — парадная ломаная лестница (`13 + 9` ступеней, площадка `Y = 1,75`, `underStorage`), ограждения ОГ-2 (`balusterStep: 0.10` / `balusterStepMobile: 0.28`), малая 5-ступенчатая лестница 2-го этажа (`Y = 3,00 → 3,84`).
  - `zones` — `elevator`, `vestibule`, `wardrobe` (Г-стойка `armD`/`armX`, 2 `fireBoxes`, 3 ряда вешалок `rackRowsX`), `buffet` (`pier`, `passageW: 1.15`, `serviceDoor`), `passage` (`x1: -4.79`), `sideCorridor`, 2 коридора `corridors`, 4 двери `doors` (`ДВ5Б*`, `ДВ5*`, `ДВ1Б**`, `ДВ1**`).
  - `windows` — `vb6` (`d = 0,00`), `vb3` (`d = −0,80`, рёбра `ribDepth: 0.25`, `sill`, 2 `rails`), 2 торцевых окна `ok16`.
  - `trusses` — сетка Q25/31 (`size: 0.25`, `tube: 0.04`, `brace: 0.016`, `pitch: 0.25`): 5 продольных линий `longitudinal` (`ФВ-1..ФВ-4`, включая `ФВ-2М`), 6 поперечных осей `transverseX`, 2 стойки `posts` (`С-1`, `С-2` с `tieTo`), периметральная Г-ферма `perimeter` (`y0: 2.70`).
  - `screen` — LED-экран Ancomp P2 (`5,12 × 2,88` м на `x = 11,56`, `y0: 3.885`, `d = 8,90..14,02`).
  - `furniture` — стойки `receptionB1` (2 плеча) и `buffetB2`, диваны единого модуля `1,20 × 0,70` м (`sofas1f`: 10 модулей, `sofas2f`: 23 модуля), 5 витрин `showcases` (`В-1..В-5`).
  - `curtain`, `duty`, `ambient` — ткань на лестнице (`stopStepFromBottom: 4`), 70 точек дежурного света (`18` потолочных 1 эт., `42` 2 эт., `4` бра, `6` подвесов буфета) и настройки `PointLight` (`full: 18`, `lite: 44`, `south1f`).
- `[dimensions.js:foyerCeilY]` `(d) => number` — 5-сегментный профиль высоты потолка 2-го этажа `Y(d)`: `[-0.80..1.10]` (`9.20→8.50`), `[1.10..4.10]` (`8.50`), `[4.10..5.03]` (`8.50→7.45`), `[5.03..9.60]` (`7.45`), `[9.60..20.22]` (`7.45→6.37`).
- `[dimensions.js:foyerEndWallStepD]` `(y) => number` — линейная линия уступа кирпичных торцов `d_step(Y)` через точки `(3.00, 3.35)` и `(8.50, 4.10)`.
- `[dimensions.js:foyerTrussY0]` `(d) => number` — отметка низа потолочной фермы `Y0(d)`: `8.00` (`d < 4.10`), `7.00` (`4.10..9.60`), линейный уклон `7.00→6.00` (`9.60..19.10`), `6.00` (`d >= 19.10`).
- `[fixtures.js:FIXTURES]`, `[fixtures.js:TYPES]`, `[fixtures.js:SPECS]`, `[fixtures.js:GROUPS]`, `[fixtures.js:GROUP_SETS]`, `[fixtures.js:LIGHT_PLANS]` — пустые заглушки Этапа 1 (`FIXTURES = []`, `LIGHT_PLANS = { full: [], lite: [] }`).

## Invariants

- Узлы перелома архитектурного и ферменного профилей строго совпадают (`[dimensions.js:FOYER]`): `ceil2.rampFromD === endWallStep.dAt2fCeil === trusses.stepD === 4.10`, `ceil2.bendD === trusses.bendD === 9.60`.
- `[dimensions.js:foyerCeilY]` монотонно не возрастает по `d` и всегда лежит выше верхнего пояса потолочных ферм (`[dimensions.js:foyerTrussY0]` + `trusses.size = 0.25`).
- Верх LED-экрана (`screen.y0 + screen.h = 6.765` м) строго ниже низа ферм атриума (`trusses.atriumY0 = 7.00` м, зазор `0.235` м).
- Оценочные параметры помечены `assumption: true` / `rampAssumption: true` / `rackAssumption: true` в `[dimensions.js:FOYER]` и синхронизированы с [`ASSUMPTIONS.md`](../../../../../ASSUMPTIONS.md).
- `[fixtures.js:FIXTURES]` остаётся пустым массивом на Этапе 1 (`status: 'draft'`), что переводит UI движка в режим без сценического света.

## Side Effects

- None (чистые функции/данные без внешних побочных эффектов)

## Verification

```powershell
cd app; npx vitest run tests/unit/foyer.config.test.js tests/unit/foyer.arch.test.js tests/unit/foyer.trusses.test.js tests/unit/foyer.interior.test.js tests/unit/venues.contract.test.js
```
