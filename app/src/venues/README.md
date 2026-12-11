# `app/src/venues` — Каталог, контракт и модули площадок

## Overview

Реестр, валидатор контракта и изолированные модули всех 5 площадок театра «ФЭСТ» плюс параметрический шаблон `_template`. Общий код (`engine/`, `ui/`, `systems/`, `export/`) взаимодействует с площадками **только** через `catalog.js` и `registry.js`; каждая площадка экспортирует паспорт `VenueModule` по контракту `contract.js`.

## Interface

- **Каталог метаданных (без 3D-кода, используется и стартовой `index.html`):**
  - `[catalog.js:THEATRE_NAME]`, `[catalog.js:APP_TITLE]`, `[catalog.js:DEFAULT_VENUE]` (`'big'`), `[catalog.js:LEGACY_VENUE]` (`'big'`).
  - `[catalog.js:CATALOG]` — массив метаданных 5 площадок (`big`, `chamber`, `roof`, `foyer`, `studio`: `id`, `name`, `short`, `status`, `type`, `seats?`).
  - `[catalog.js:seatsLabel]` — русское склонение числа мест (`«390 мест»`, `«102 места»`).
- **Реестр и ленивые загрузчики:**
  - `[registry.js:VENUES]` — `CATALOG` с полем `load: () => Promise<{ default: VenueModule }>` (`null` для `status: 'soon'`).
  - `[registry.js:venueEntry]`, `[registry.js:isOpenable]` — поиск площадки и проверка открываемости; реэкспорт `THEATRE_NAME`, `APP_TITLE`, `DEFAULT_VENUE`, `LEGACY_VENUE`.
- **Контракт и валидатор:**
  - `[contract.js:validateVenue]` — проверка паспорта `VenueModule` (`id`, `name`, `status`, `meta`, `caps` из 6 булевых флагов, `layers` ≤ 30 с обязательным `'lights'`, `views` + перспективный `defaultView`, `layouts` при `caps.layouts`, `rigging` с видами из `library/rigKinds.js` и `min <= rest <= max`, `fixtures` с уникальными `no` и паспортами из `fixtures.specs` / `library/specs.js`, `lightPlans.full/lite`, `exports`, `texts`).
- **Дочерние подсистемы и площадки:**
  - [`_template`](./_template/README.md) — параметрический шаблон «чёрный кабинет» и общий построитель 4-поясных квадратных ферм `trusses.js` (`fest-roof`, `fest-studio`, `fest-foyer`).
  - [`fest-big`](./fest-big/README.md) — Большая сцена (`ready`, 390 мест, 20 подъёмов с противовесами, 124 прибора, `linkV1`, DXF/GLB).
  - [`fest-chamber`](./fest-chamber/README.md) — Камерная сцена (`ready`, 102 места, 12 треугольных ферм, 72 прибора, DXF/GLB).
  - [`fest-roof`](./fest-roof/README.md) — Сцена под крышей (`ready`, 6 планировок до 90 мест, 49 приборов, 20 куполов дежурки, DXF/GLB).
  - [`fest-studio`](./fest-studio/README.md) — Студия мультимедиа (`ready`, 40 мест с телескопическим блитчером, циклорама `R = 0,70`, подъёмная ферма `MF`, 15 приборов, DXF/GLB).
  - [`fest-foyer`](./fest-foyer/README.md) — Фойе (`draft`, 2 этажа, витражи ВБ6/ВБ3, лестница с тканью, фермы `Q25/31`, дежурка, без приборов и кастомных DXF).

## Invariants

- **Границы модулей (`tests/unit/boundaries.test.js`):** общий код не импортирует `venues/*` (кроме `catalog.js` и `registry.js`); площадка не импортирует другую площадку (допускается только `_template/`).
- **Синхронность с каталогом (`tests/unit/venues.contract.test.js`):** `id`, `name`, `status`, `meta.type` и `meta.seats` в `index.js` каждой открываемой площадки обязаны совпадать с записью в `[catalog.js:CATALOG]`, а `validateVenue(venue)` — возвращать `[]`.
- **Обратная совместимость ссылок:** порядок `layers`, `rigging.list`, `fixtures.list` и `layouts.list` у опубликованных площадок — append-only (только добавлять в конец); для `v1`-ссылок (`#s=…`) всегда используется `[catalog.js:LEGACY_VENUE]` (`'big'`).
- **Обязательность 6 флагов `caps` (`[contract.js:validateVenue]`):** `rigging`, `counterweights`, `portable`, `duty`, `houseLight`, `layouts` обязаны быть `boolean`; `counterweights: true` допустим только при `rigging: true`; `layouts: true` требует слой `'hall'` и функции `build`, `range`, `seats`.
- **Паритет (`tests/unit/parity-config.test.js`):** каждая площадка со статусом `'ready'` в `[catalog.js:CATALOG]` обязана входить в `VENUES` скрипта `app/scripts/parity.mjs`; черновики (`draft`) и `soon` в паритет не входят.

## Side Effects

- None (чистые метаданные, ленивые фабрики `import()` и чистый валидатор `[contract.js:validateVenue]`).

## Verification

- Run: `cd app; npx vitest run tests/unit/venues.contract.test.js tests/unit/boundaries.test.js tests/unit/parity-config.test.js`
