# Площадка «Фойе» театра ФЭСТ (`venues/fest-foyer`)

## Overview

Модуль двухсветного лофт-фойе театра «ФЭСТ» по контракту [`venues/contract.js`](../contract.js) (Этап 1, `status: 'draft'`: архитектура 1-го и 2-го этажей, панорамные витражи `ВБ6`/`ВБ3`, трапециевидный проём второго света, ломаная парадная лестница `13 + 9` ступеней с ограждениями ОГ-2, 5-сегментный односторонний потолок, алюминиевая сетка ферм Q25/31 + периметральная Г-ферма `+2,70`, стационарный интерьер с LED-экраном Ancomp P2, оранжевая ткань на лестнице и дежурный свет; без сценических приборов и трансформируемого зала).

**Система координат и нулевая линия (`[index.js:default]`, `[config/dimensions.js:FOYER]`):**
- `d = 0` (`Z = 0`) — внутреннее стекло фасадного витража 1-го этажа (`ВБ6`); `+d` (`−Z`) вглубь здания до `20,22` м (стена витрин 2 эт.), `−d` (`+Z`) наружу до `−0,80` м (витраж `ВБ3`).
- `X = 0` — строительная ось Г (середина 24-метровой сетки); `−X` — сторона буфета и подъёмника МГН (`−11,93`), `+X` — сторона LED-экрана и гардероба (`+11,56`).
- `Y = 0` — чистый пол 1-го этажа; `Y = +3,00` — чистый пол 2-го этажа.

**Подпакеты:**
- [`./config/README.md`](./config/README.md) — SSOT габаритов, 5-сегментный профиль потолка `foyerCeilY`, наклонный уступ `foyerEndWallStepD`, профиль ферм `foyerTrussY0`, пустой развес `FIXTURES = []`.
- [`./build/README.md`](./build/README.md) — 9 построителей архитектуры, лестниц, витражей, ферм, интерьера, ткани, дежурных светильников, `PointLight` и 3D-наложений.
- Каталога `export/` нет (`exports: {}` — работает штатный экспорт GLB движка).

## Interface

- `[index.js:default]` — паспорт площадки (`id: 'foyer'`, `name: 'Фойе'`, `status: 'draft'`, подключается в [`../catalog.js`](../catalog.js) и [`../registry.js`](../registry.js)):
  - `caps` — `{ rigging: false, counterweights: false, portable: false, duty: true, houseLight: false, layouts: false }`.
  - `layers` — 9 слоёв: `walls`, `windows`, `stairs`, `curtain`, `furniture`, `ceiling`, `trusses`, `lights`, `duty`.
  - `views` (`[index.js:VIEWS]`) — 8 точек обзора (`defaultView: 'overview'` с `portraitPullback: true`, `atrium1f`, `gallery2f`, `stairs`, `windows2f`, `ceiling`, ортогональные `plan` и `section`), `camera: { maxDistance: 55 }`.
  - `rigging: null`, `layouts: null`, `exports: {}`, `lightPlans: { full: [], lite: [] }`.
  - `fixtures` — пустой список `FIXTURES = []`, прямоугольный пол `rectFloor({ x0: -11.93, x1: 11.56, d0: -0.80, d1: 20.22 })`, заглушки `hangs: () => true`, `poolK: () => 0.5`.
- `[index.js:default.build]` `(ctx) => { rigging: null, emitters, ambient, overlays }` — последовательно запускает 6 статических построителей с флагом `mobile = ctx.profile?.name === 'mobile'`, вызывает `ctx.commitBatch()`, строит дежурные эмиттеры (`buildEmitters(ctx.M)`), регистрирует `em.groups.duty` в `'duty'` и пустую `em.groups.house` в `'lights'`, и возвращает фабрики `ambient(plan)` и `overlays(labels)`.

## Invariants

- Площадка находится в статусе `status: 'draft'` (`[index.js:default]`): не входит в регрессию паритета `parity.mjs` до перевода в `'ready'`, а все оценочные параметры отмечены `assumption: true` и занесены в [`ASSUMPTIONS.md`](../../../../ASSUMPTIONS.md).
- Пустой `[config/fixtures.js:FIXTURES]` (`[]`) заставляет общий UI автоматически скрыть управление сценическим светом, дымку, поиск приборов, слой `'lights'` и номера приборов, оставив дежурный свет (`caps.duty: true`).
- Порядок 9 слоёв в `[index.js:default.layers]` определяет биты состояния в URL `#v=foyer&s=…`: при развитии на Этапе 2 новые слои допустимо **только добавлять в конец**.
- Нет кросс-импортов других площадок; из общих шаблонов переиспользуются только [`../_template/README.md`](../_template/README.md) (`trusses.js` и `build.js:tubeBetween`).
- В `[index.js:default.build]` все 6 построителей геометрии добавляются в `ctx.batch` строго до `ctx.commitBatch()`, а эмиттеры (`duty` / `house`) — отдельно через `ctx.add(...)`.

## Side Effects

- `[index.js:default.build]` мутирует контекст сцены `ctx`: наполняет и коммитит `ctx.batch` (`ctx.commitBatch()`), добавляет группы эмиттеров через `ctx.add('duty', ...)` и `ctx.add('lights', ...)`. Импорт [`index.js`](./index.js) побочных эффектов не имеет.

## Verification

```powershell
cd app; npx vitest run tests/unit/foyer.config.test.js tests/unit/foyer.arch.test.js tests/unit/foyer.trusses.test.js tests/unit/foyer.interior.test.js tests/unit/venues.contract.test.js
```
