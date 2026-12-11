# `app/src/ui` — Интерфейс десктопа, мобильной версии и выбора площадок

## Overview

Интерфейсный слой без внешних фреймворков поверх [../engine/stage.js](../engine/stage.js): переиспользуемые конструкторы панелей, карточки, поиска, тостов и экспорта ([common.js](common.js)), точки входа десктопной ([desktop.js](desktop.js)) и мобильной ([mobile.js](mobile.js)) версий, модальный переключатель площадок ([venuePicker.js](venuePicker.js)) и общая таблица стилей ([style.css](style.css)). Постоянная оболочка живёт весь сеанс, а панели текущей площадки пересобираются по `stage.venue.caps`, `layouts`, `fixtures` и `exports`.

## Interface

- [desktop.js:startDesktop](desktop.js) `() -> Promise<Stage>` — монтирует `.topbar`, `.side`, `.collapse`, `.export-menu`, `.help`, `.card`, `.status`, `.drag-badge`, запускает `stage.boot()`, навешивает горячие клавиши и вызывает [../engine/testapi.js:exposeTestApi](../engine/testapi.js).
- [mobile.js:startMobile](mobile.js) `() -> Promise<Stage>` — монтирует `.mtop`, `.share-menu`, 2-состоятельную шторку `.sheet`, `.card`, `.mhint`, `.drag-badge`, запускает `stage.boot()` и `exposeTestApi(stage)`.
- [venuePicker.js:venueBrand](venuePicker.js) `(stage, { compact = false, onBefore }) -> HTMLButtonElement` — кнопка заголовка «ФЭСТ · `<сцена>` ▾» в шапке с привязанным `<dialog class="venue-picker">` (`btn.picker`).
- Базовые примитивы ([common.js](common.js)):
  - [common.js:h](common.js) `(tag, attrs, ...children)` — DOM-фабрика (`class`, `style`, `on*`, `html`, прочие атрибуты); [common.js:fmt](common.js) `(v, n = 2)` — форматирование чисел с запятой.
  - [common.js:toast](common.js) `(text, ms = 2200, { action })` — всплывающее уведомление (`aria-live="polite"`) с опциональной кнопкой действия.
  - [common.js:toggle](common.js) `(label, get, set, { icon, id })` — трёхсостоятельный переключатель `role="switch"` (`true | false | 'mixed'`, метод `_upd()`).
- Панели и виджеты ([common.js](common.js)):
  - [common.js:rigPanel](common.js) `(stage, { compact })` — слайдеры и числовые поля высот (`0.05 м`, всегда 2 знака), легенда `RIG_KINDS` и кнопки «Всё вверх / вниз / исходное» с 4-секундной отменой ([common.js:allToWithUndo](common.js)).
  - [common.js:lightPanel](common.js) `(stage, { compact })` — мастер-свет, слайдер дымки (`0..100 %`, шаг `5`), группы с «соло», переносные приборы, поиск и фишки приборов по группам.
  - [common.js:fixtureSearch](common.js) `(stage, { compact })` — поиск прибора по номеру с нормализацией латиницы `K/A/O/P -> К/А/О/П` и уникальным поиском по цифрам.
  - [common.js:layoutPanel](common.js) `(stage, { compact })` — кнопки планировок зала со счётчиком мест ([../venues/catalog.js:seatsLabel](../venues/catalog.js)) и степперы «Рядов» / «Сдвиг».
  - [common.js:layersPanel](common.js), [common.js:exportButtons](common.js), [common.js:viewsPanel](common.js), [common.js:infoCard](common.js), [common.js:quickBar](common.js), [common.js:dragBadge](common.js), [common.js:shareLink](common.js).

## Invariants

- **Управление подписками через `stage.scope()`**: в [desktop.js:startDesktop](desktop.js) и [mobile.js:startMobile](mobile.js) все панели площадки монтируются внутри `unmount = stage.scope(...)` по событию `'venue'`. При `'venueloading'` вызывается `unmount?.()` и выставляется `inert = true` на `.side`/`.sheet` и `.quick-slot` до завершения загрузки новой площадки — старые обработчики не протекают.
- **Автоскрытие при `noFixtures` (`fixtures.list.length === 0`)**: [common.js:lightPanel](common.js), [common.js:layersPanel](common.js), [common.js:quickBar](common.js), [desktop.js:startDesktop](desktop.js) и [mobile.js:startMobile](mobile.js) скрывают мастер-выключатель сцены, дымку, группы, поиск (`topSearch.hidden`), фишки приборов, слой `'lights'`, переключатель «Номера приборов» и быстрые кнопки `q-stage`/`q-haze`, оставляя дежурный/зальный свет и пометку «Развес света — в следующей версии».
- **Тач-цели `>= 44×44 px` и брейкпоинты**: [style.css:.mobile](style.css) задаёт минимум `44×44 px` для всех интерактивных контролов (`.btn`, `.tgl`, `.quick .tgl`, `.share-btn`, `.handle` 160×44, `.mtab` 48 px, `.rig-name`, `.rig-row input[type=range]`, `.haze-row input`, `.num`, `.solo`, `.chip` 48×44, `.search`, `details.grp summary`, `.card .x`, `.card-btns .btn`, `.layout-btn`, `.step-btn`, `.extra-eq summary`, `.brand-btn`, `.venue-head .x`, `.venue-item` 52–56 px). Брейкпоинты [style.css:.desktop](style.css) / [style.css:.mobile](style.css):
  - `max-width: 1440px` — десктопная панель сужается до `300px`, скрываются `.tab .ico`, `.panel-light .master` в 1 колонку;
  - `max-width: 1400px` — скрывается `.desktop .top-search` (поиск остаётся во вкладке «Свет»);
  - `min-width: 560px` — мобильный заголовок `.brand-btn` переходит в строчный вид;
  - `max-width: 380px` — скрываются `q-haze` и `q-bp` в мобильной шапке;
  - `orientation: landscape` — шторка переезжает направо (`min(420px, 50vw)`), карточка — налево (`min(360px, 46vw)`), тосты — вправо.
- **Двухсостоятельная шторка `.sheet[data-state=peek|open]`**: [mobile.js:startMobile](mobile.js) и [style.css:.sheet](style.css) синхронно меняют `sheet.dataset.state`, `document.body.dataset.sheet` и вызывают `stage.resize()`. В `peek` (`70px + safe-area`) скрыт `.sheet-body`; в `open` (`min(62vh, 560px)` в портрете) скрывается `.card` правилом `.mobile[data-sheet=open] .card`. Язычок `.handle` (`touch-action: none`) обрабатывает свайп по порогу `±30 px`; выбор прибора с `{ keepSheet: true }` не сворачивает шторку.
- **Pointer Events long-press `500 ms` + `vibrate(40)`**: в [common.js:lightPanel](common.js) при `compact: true` фишки `.chip` (`user-select: none`) запускают на `pointerdown` таймер `500 мс` для переключения прибора с `navigator.vibrate?.(40)`; сдвиг пальца `> 10 px` (`pointermove`) или `pointerup`/`pointerleave`/`pointercancel` сбрасывают таймер, `contextmenu` отменяется; короткий клик выбирает прибор с `{ keepSheet: true }`. На десктопе — `click` (выбор) и `dblclick` (вкл/выкл).
- **Модальный `<dialog class="venue-picker">`**: [venuePicker.js:venueBrand](venuePicker.js) и [style.css:.venue-picker](style.css) открывают диалог через `showModal()` с `closedby="any"` + ручным фоллбэком клика мимо (для Safari) и циклической навигацией `ArrowUp`/`ArrowDown`. Десктоп — выпадающий блок `340px` под шапкой; мобильный (`.sheet-picker`) — шторка снизу. Площадки `soon` видны с `aria-disabled="true"` и выводят статус в `.venue-note` внутри диалога.
- **Поведение `steppers: false` и `layoutHint`**: [common.js:layoutPanel](common.js) скрывает `.steppers` при `cfg.steppers === false || it.rowsMax === 0` и вычисляет подсказку как `stage.venue.texts?.layoutHint ?? (cfg.steppers === false ? '' : defaultText)` — флаг `steppers: false` отключает дефолтную подсказку о рядах/сдвиге, если не задан явный `layoutHint`. [desktop.js:startDesktop](desktop.js) также подбирает формулировки справки `?` по `steppers === false` и `caps.counterweights === false`.
- **Форматы экспорта по профилю**: [common.js:exportButtons](common.js) на `mobile` отдаёт только 2D DXF (`planDXF`, `sectionDXF`), на `desktop` добавляет `dxf3d` и `glb`.

## Side Effects

- **DOM и жизненный цикл страницы**: [desktop.js:startDesktop](desktop.js), [mobile.js:startMobile](mobile.js), [venuePicker.js:venueBrand](venuePicker.js) и [common.js:toast](common.js) монтируют интерфейс в `document.body`, меняют `document.title` и добавляют `.venue-veil` в `stage.container` на время `venueloading`.
- **Браузерные API и глобальные слушатели**: [common.js:shareLink](common.js), [common.js:lightPanel](common.js) и [venuePicker.js:venueBrand](venuePicker.js) вызывают `history.replaceState`, `navigator.share` (при `pointer: coarse`), `navigator.clipboard.writeText`, `prompt` и `navigator.vibrate(40)`. [desktop.js:startDesktop](desktop.js) вешает `window` `keydown` (`Esc`, `ArrowUp`/`ArrowDown` `±0.05 м` / `Shift ±0.5 м`); [mobile.js:startMobile](mobile.js) вешает одноразовый `window` `pointerdown` для скрытия `.mhint`.

## Verification

Запуск из каталога `app`:

```powershell
cd app; npx vitest run tests/unit/boundaries.test.js
cd app; npx playwright test tests/e2e/venues.spec.js tests/e2e/perf.spec.js
cd app; npm run check
```
