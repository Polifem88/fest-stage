# `app/src/engine` — Ядро 3D-сцены, жизненный цикл площадок и сериализация

## Overview

Платформонезависимое ядро 3D-каталога: управление WebGL-рендерером, камерами, видами, выбором и перетаскиванием, рулеткой, режимом «чертёж», трансформируемым залом, переключением площадок и экспортом ([stage.js](stage.js)), 2D-оверлей листа чертежа ([blueprint.js](blueprint.js)), освобождение GPU-ресурсов ([dispose.js](dispose.js)), сериализация состояния v1/v2 в URL ([state.js](state.js)) и программный API автотестов ([testapi.js](testapi.js)). Площадки подключаются исключительно через [../venues/registry.js](../venues/registry.js) по контракту [../venues/contract.js](../venues/contract.js).

## Interface

### Ядро сцены ([stage.js](stage.js))

- [stage.js:PROFILES](stage.js) — пресеты `desktop` (`dpr: 2`, `shadows: true`, `ropes: true`, `haze: true`, `beamSegments: 22`, `lightPlan: 'full'`, `dragRequiresSelect: false`) и `mobile` (`dpr: 1.5`, `shadows: false`, `ropes: false`, `haze: false`, `beamSegments: 12`, `lightPlan: 'lite'`, `dragRequiresSelect: true`).
- [stage.js:Stage](stage.js) `new Stage(container, profileName = 'desktop')`:
  - События и жизненный цикл: [stage.js:Stage.on](stage.js), [stage.js:Stage.off](stage.js), [stage.js:Stage.emit](stage.js), [stage.js:Stage.scope](stage.js) `(fn) -> dispose`, [stage.js:Stage.invalidate](stage.js), [stage.js:Stage.boot](stage.js) `(hash)`, [stage.js:Stage.loadVenue](stage.js) `(id)`, [stage.js:Stage.resize](stage.js), [stage.js:Stage.render](stage.js). События: `venueloading`, `venue`, `venueerror`, `view`, `rig`, `lights`, `portable`, `flags`, `layers`, `layout`, `select`, `drag`, `dragend`, `measure`, `measured`, `state`.
  - Виды и зал: [stage.js:Stage.views](stage.js) (getter), [stage.js:Stage.setView](stage.js) `(key, { instant })`, [stage.js:Stage.setLayout](stage.js) `(partial, { animate })`, [stage.js:Stage.focusFixture](stage.js) `(idx)`.
  - Механика, свет и инструменты: [stage.js:Stage.setHeight](stage.js), [stage.js:Stage.allTo](stage.js), [stage.js:Stage.setFixture](stage.js), [stage.js:Stage.setGroupSet](stage.js), [stage.js:Stage.groupSetState](stage.js), [stage.js:Stage.setAllStage](stage.js), [stage.js:Stage.soloGroupSet](stage.js), [stage.js:Stage.stageState](stage.js), [stage.js:Stage.setPortable](stage.js), [stage.js:Stage.setFlag](stage.js), [stage.js:Stage.setLayer](stage.js), [stage.js:Stage.pick](stage.js), [stage.js:Stage.select](stage.js), [stage.js:Stage.describe](stage.js), [stage.js:Stage.setMeasure](stage.js), [stage.js:Stage.clearMeasure](stage.js).
  - Состояние и экспорт: [stage.js:Stage.getState](stage.js), [stage.js:Stage.stateString](stage.js), [stage.js:Stage.shareUrl](stage.js), [stage.js:Stage.loadState](stage.js), [stage.js:Stage.openState](stage.js), [stage.js:Stage.downloadState](stage.js), [stage.js:Stage.screenshot](stage.js), [stage.js:Stage.exportFormats](stage.js), [stage.js:Stage.exportPlanDXF](stage.js), [stage.js:Stage.exportSectionDXF](stage.js), [stage.js:Stage.export3DDXF](stage.js), [stage.js:Stage.exportGLB](stage.js), [stage.js:Stage.stats](stage.js).

### Лист чертежа, очистка, URL-состояние и API тестов

- [blueprint.js:SheetOverlay](blueprint.js) `new SheetOverlay(stage, { legendOnScreen = true })` — [blueprint.js:SheetOverlay.draw](blueprint.js) и [blueprint.js:SheetOverlay.paint](blueprint.js): рисует 2D-экспликацию (`_legend`, только при `camera.isOrthographicCamera && viewDir === 'top'`) и масштабную линейку (`_scaleBar`) поверх WebGL и в PNG-скриншот.
- [dispose.js:disposeTree](dispose.js) `(root, keep = new Set())`, [dispose.js:sharedSet](dispose.js) `(...materialMaps) -> Set` — рекурсивная утилизация геометрий, материалов (включая `userData.matOrig`), текстур (включая `uniforms`) и теневых карт источников с исключением общих ресурсов `keep`.
- [state.js:parseHash](state.js) `(hash) -> { v, s }`, [state.js:peekVenue](state.js) `(str) -> string | null`, [state.js:encodeState](state.js) `(st, venue) -> string`, [state.js:decodeState](state.js) `(str, venue) -> State | null`, [state.js:normLayout](state.js) `(p, cfg) -> { id, rows, shift }`.
- [testapi.js:exposeTestApi](testapi.js) `(stage)` — публикует полный объект `window.__fest`:
  - Состояние и площадки: `stage`, `views` (getter), `venues`, `venue()`, `loadVenue(id)`, `getState()`, `describe()`, `stats()`, `ready: true`.
  - Камера и рендер: `setView(k)`, `setCamera(pos, target, fov = 50)`, `renderNow()`, `fps(ms = 3000)`, `project(p)`.
  - Управление сценой: `setHeight(id, m)`, `height(id)`, `light(setId, on)`, `portable(mode, count)`, `layout()`, `setLayout(p)`, `flag(k, v)`, `layer(k, v)`, `select(sel)`, `selectFixture(no)`.
  - Экспорт: `exportPlanDXF()`, `exportSectionDXF()`, `export3DDXF()`, `exportGLB()`.

## Invariants

- **Блокировка `batch.add()` после `commitBatch()`**: в [stage.js:Stage._buildVenue](stage.js) вызов `commitBatch()` собирает [../core/geom.js:StaticBatch](../core/geom.js), проверяет наличие каждого слоя в `venue.layers` и перезаписывает `batch.add` функцией, бросающей исключение (`batch.add после commitBatch()/add()`). Хелпер `add(layer, ...objs)` автоматически вызывает `commitBatch()`, поэтому вся статика должна добавляться до первого `commitBatch()` или `add()`.
- **Прямой контракт `userData.emitter` и захват `matOn`**: в [stage.js:Stage._buildVenue](stage.js) обходятся **только прямые потомки** `g.children` (без рекурсивного `traverse`) каждой группы из `built.emitters` (`duty`, `house`); для каждого меша с `m.userData.emitter` включённый материал сохраняется в `m.userData.matOn` до первого [stage.js:Stage._applyFlags](stage.js), иначе изначально выключенный свет затрёт `m.material` на `_offMat()`.
- **Контракт `userData.bpRole`, `userData.static`, `userData.layer`**: в [stage.js:Stage._bpApply](stage.js) меши с `o.userData.bpRole` (или именами `seatsFabric`, `seatsFrame`, `fixtures:*`, `fixtureBases`, `fixtureClamps`, `portable*`) получают соответствующий материал из `this._bp` с сохранением оригинала в `o.userData.matOrig`. Меши с `o.userData.static` окрашиваются через [stage.js:Stage._bpLayer](stage.js) по `o.userData.layer` (либо `this._bp.glass` для прозрачного `'glass'`) и лениво получают рёбра `EdgesGeometry(o.geometry, 28)` в `o.userData.edges` (`raycast = () => {}`).
- **Порядок создания материалов `_bp` (паритет)**: в [stage.js:Stage._applyBlueprint](stage.js) словарь `this._bp` создаётся лениво в строго фиксированном порядке (`BP_LAYER` -> `glass` -> `edges` -> `RIG_KINDS` -> `seatF` -> `seatK` -> `fixture`), чтобы сохранить идентичный порядок отрисовки Three.js.
- **Защита общих материалов через `sharedSet()`**: при разборе площадки ([stage.js:Stage._teardownVenue](stage.js)), смене планировки ([stage.js:Stage._swapHall](stage.js)) и остановке анимации ([stage.js:Stage._stopHallAnim](stage.js)) в [dispose.js:disposeTree](dispose.js) передаётся [dispose.js:sharedSet](dispose.js)`(this.M, this._bp, { off: this._off })`, защищая общие материалы и текстуры движка; `_teardownVenue()` дополнительно вызывает `renderer.renderLists.dispose()`.
- **Сериализация переключений через `this._venueQueue`**: [stage.js:Stage.loadVenue](stage.js) ставит каждый [stage.js:Stage._loadVenue](stage.js) в очередь `this._venueQueue = (...).then(run, run)`, исключая параллельную сборку двух сцен при двойном клике; при ошибке сборки выполняется разбор недостроенного, событие `'venueerror'` и откат к `prevId`.
- **Очистка подписок `stage.scope()` на `'venueloading'`**: [stage.js:Stage.scope](stage.js) перехватывает все вызовы [stage.js:Stage.on](stage.js) внутри `fn` (с откатом при исключении) и возвращает единую функцию `dispose`. Событие `'venueloading'` эмитится в `_loadVenue()` до `_teardownVenue()`, позволяя UI ([../ui/README.md](../ui/README.md)) отписать старые панели до событий новой площадки.
- **Обход и автокоммит анимации зала на орто-камере**: [stage.js:Stage.setLayout](stage.js) не запускает `cfg.animate`, если `this.camera === this.ortho` (выполняя мгновенный `_swapHall`), а [stage.js:Stage.setView](stage.js) при переходе на любой орто-вид вызывает [stage.js:Stage._stopHallAnim](stage.js)`({ commit: true })`, фиксируя финальную геометрию зала.
- **Совместимость URL v1/v2**: [state.js:parseHash](state.js) разбирает `#v=<id>&s=<b64>` и старые `#s=<b64>`; [state.js:peekVenue](state.js) для `v: 1` возвращает `LEGACY_VENUE` (`'big'`); [state.js:encodeState](state.js) пишет `{ v: 2, vn, h, fx, fn, f, l, ln, view, p?, hd?, lo? }` (URL-safe Base64, высоты в см, приборы битовой маской, `lo = [idx, rows, shift]`); [state.js:decodeState](state.js) отклоняет чужую площадку (`null`), подставляет `venue.linkV1` для v1, оставляет добавленные позже приборы (`i >= fn`) включёнными, новые слои (`i >= ln`) не трогает и нормализует планировку через [state.js:normLayout](state.js).
- **Приоритет рейкаста и рулетки**: [stage.js:Stage.pick](stage.js) выбирает трубу с минимальным экранным расстоянием до оси (`±1 px` — ближнюю), а прибор выигрывает, если не перекрыт чужой трубой ближе `fx.distance - 0.05` в пределах `3 px`. [stage.js:Stage._measureClick](stage.js) игнорирует `userData.noMeasure`, `beams`, `pools` и `AdditiveBlending`.

## Side Effects

- **DOM, WebGL и цикл кадров**: [stage.js:Stage._initEngine](stage.js) и [blueprint.js:SheetOverlay](blueprint.js) добавляют `<canvas>` WebGL (`touch-action: none`) и `<canvas class="sheet-overlay">` в `container`, запускают `requestAnimationFrame` ([stage.js:Stage._loop](stage.js)), вешают `window` `resize` и pointer-слушатели ([stage.js:Stage._bindPointer](stage.js)) с `setPointerCapture`.
- **Скачивания и глобальный объект**: [stage.js:Stage.screenshot](stage.js), [stage.js:Stage.downloadState](stage.js) и [stage.js:Stage._downloadBlob](stage.js) создают временные `Blob`/DataURL и кликают `<a download>`; [testapi.js:exposeTestApi](testapi.js) записывает `window.__fest`.

## Verification

Запуск из каталога `app`:

```powershell
cd app; npx vitest run tests/unit/state.test.js tests/unit/venues.contract.test.js tests/unit/boundaries.test.js
cd app; npx playwright test tests/e2e/venues.spec.js
cd app; npm run check
```
