# `app/src/systems` — Системы световых приборов и реального освещения

## Overview

Две общие подсистемы сценического света, работающие поверх данных любой площадки (`venue.fixtures`, `venue.lightPlans`, `built.ambient`): инстансинг корпусов приборов, линз, объёмных лучей («дымки») и напольных пятен ([fixtures.js](fixtures.js)) и управление реальными источниками света Three.js — групповыми `SpotLight`, дежурным и зальным светом ([lighting.js](lighting.js)).

## Interface

### Система приборов ([fixtures.js](fixtures.js))

- [fixtures.js:HAZE_DEFAULT](fixtures.js) `= 0.3` — плотность дымки по умолчанию (`0..1`).
- [fixtures.js:typeColors](fixtures.js) `(types) -> Record<string, string>` — отображение ключей `types` на 17-цветную палитру [fixtures.js:TYPE_PALETTE](fixtures.js) по порядку ключей (для режима «чертёж»).
- [fixtures.js:FixtureSystem](fixtures.js) `new FixtureSystem(M, rigging, opts, cfg)` — поля `root`, `list`, `byNo`, `shapes`, `bases`, `clamps`, `lenses`, `beams`, `pools`, `stands`, `floorStands`, `portable`, `typeColors`:
  - [fixtures.js:FixtureSystem.mountPos](fixtures.js) `(f, out)` — мировая позиция крепления прибора (с учётом подвижной трубы `rigging.height(m.on)` и `cfg.barDepth[m.on]`).
  - [fixtures.js:FixtureSystem.updateAll](fixtures.js) `()`, [fixtures.js:FixtureSystem.updateBar](fixtures.js) `(barId)` — пересчёт матриц, цветов, лучей, пятен и `f.world = { head, dir, lensPos, throw, onFloor }`.
  - [fixtures.js:FixtureSystem.setOn](fixtures.js) `(idx, on)`, [fixtures.js:FixtureSystem.setMany](fixtures.js) `(pred, on)`, [fixtures.js:FixtureSystem.select](fixtures.js) `(idx)` — включение и выделение приборов.
  - [fixtures.js:FixtureSystem.setHaze](fixtures.js) `(v)`, [fixtures.js:FixtureSystem.setHazeDensity](fixtures.js) `(v)`, [fixtures.js:FixtureSystem.setPools](fixtures.js) `(v)`, [fixtures.js:FixtureSystem.setColorByType](fixtures.js) `(v)`, [fixtures.js:FixtureSystem.setLabels](fixtures.js) `(v)`, [fixtures.js:FixtureSystem.setPortable](fixtures.js) `(mode, count)`.
- [fixtures.js:rectFloor](fixtures.js) `({ x0, x1, d0, d1, y = 0, maxDist = 30 }) -> { trace, zone, clip }` — стандартный прямоугольный пол для простых площадок (пересечение луча с полом/крайними стенами и шейдерная обрезка пятен).

### Система реального освещения ([lighting.js](lighting.js))

- [lighting.js:LightingSystem](lighting.js) `new LightingSystem(fixtures, opts)` — поля `root`, `hemi`, `groupLights`, `dutyLights`, `blueLights`, `houseLights`, `level`:
  - [lighting.js:LightingSystem.placeGroupLights](lighting.js) `()` — пересчёт позиций, целей, углов раскрытия и яркости всех групповых `SpotLight`.
  - [lighting.js:LightingSystem.setStage](lighting.js) `(level)`, [lighting.js:LightingSystem.setDuty](lighting.js) `(on)`, [lighting.js:LightingSystem.setHouse](lighting.js) `(on)`, [lighting.js:LightingSystem.setAmbient](lighting.js) `(v)`.

## Invariants

- **`MaxEquation`-смешивание пятен на полу**: [fixtures.js:FixtureSystem._build](fixtures.js) настраивает `this.poolMat` с [../core/materials.js:radialTexRGB](../core/materials.js), `blending: THREE.CustomBlending`, `blendEquation: THREE.MaxEquation`, `blendSrc/Dst: THREE.OneFactor`, `depthWrite: false`, `toneMapped: false`, `polygonOffsetFactor: -2`, `renderOrder: 4`. В результате перекрытие десятков пятен не выгорает в белое; яркость пятна масштабируется `cfg.poolK(f) * POOL_GAIN (0.4)`.
- **Константы `WARM` и `HAZE_DEFAULT = 0.3`**: тёплый сценический цвет задаётся [fixtures.js:WARM](fixtures.js) `THREE.Color(1.0, 0.8, 0.55)` (линзы, лучи, пятна) и [lighting.js:WARM](lighting.js) `0xffd2a0` (групповые `SpotLight`). Плотность дымки в [fixtures.js:FixtureSystem.setHazeDensity](fixtures.js) вычисляется как `uStrength = HAZE_MIN (0.004) + HAZE_RANGE (0.05) * clamp(v, 0, 1)` (при `HAZE_DEFAULT = 0.3` это `0.019`); [fixtures.js:beamMaterial](fixtures.js) использует `ShaderMaterial` с `USE_INSTANCING_COLOR` и `AdditiveBlending` (`renderOrder: 5`).
- **Обязательность `customProgramCacheKey` для `floor.clip()`**: [fixtures.js:FixtureSystem._build](fixtures.js) навешивает на `poolGeo` инстансный атрибут `aZone` и передаёт `this.poolMat` в `cfg.floor.clip(mat)`. Как показывает [fixtures.js:rectFloor](fixtures.js), любая модификация шейдера через `mat.onBeforeCompile` **обязана** задавать уникальный `mat.customProgramCacheKey` (`pool-rect:${x0}:${x1}:${d0}:${d1}`), иначе кэш программ Three.js смешает границы обрезки между разными площадками.
- **Инстансинг и рейкаст-метки приборов**: [fixtures.js:FixtureSystem._build](fixtures.js) именует меши форм `fixtures:${shape}` с `userData.pickInstanced = { kind: 'fixture', map }` для [../engine/stage.js:Stage.pick](../engine/stage.js) и помечает все инстанс-меши `userData.layer = 'lights'`. Скрытые (`f.hidden`) и выключенные элементы масштабируются в `makeScale(0, 0, 0)` в [fixtures.js:FixtureSystem._update](fixtures.js).
- **Групповые `SpotLight` и контракт `userData.base`**: [lighting.js:LightingSystem._build](lighting.js) добавляет технический `HemisphereLight(0xb8c4d6, 0x1a1816, 0.25)` и по одному `SpotLight` (`spot:${g.id}`, карта теней `1024×1024` при `opts.shadows && g.shadow`) на элемент `opts.groups`. [lighting.js:LightingSystem.placeGroupLights](lighting.js) усредняет позиции крепления (`c`) и цели (`a`), выставляет угол `min(PI/2.3, atan((spread + 2.2) / max(1, dist)))` и вычисляет `L.userData.base = per * on * dist^1.6 * 0.032 * GROUP_GAIN (1.5)` (`per = g.per ?? 3.2`, с коэффициентом `0.7` при `plan === 'lite'`). Все источники из `opts.ambient` (`duty`, `blue`, `house`) **обязаны** задавать номинальную яркость в `L.userData.base`, которую читают [lighting.js:LightingSystem.setDuty](lighting.js) и [lighting.js:LightingSystem.setHouse](lighting.js).
- **Граница модулей**: `systems/` не импортирует `venues/*` (проверяется [../../tests/unit/boundaries.test.js](../../tests/unit/boundaries.test.js)).

## Side Effects

- **GPU-ресурсы и подписи**: [fixtures.js:FixtureSystem._build](fixtures.js) и [lighting.js:LightingSystem._build](lighting.js) выделяют `InstancedMesh`, `BufferGeometry`, `ShaderMaterial`, `SpotLight` (с теневыми картами) и `HemisphereLight`; регистрируют спрайты номеров в `opts.labels` ([../core/labels.js:LabelManager.make](../core/labels.js)) и модифицируют `this.poolMat` через `cfg.floor.clip()`.
- **Мутация записей `fixtures.list`**: [fixtures.js:FixtureSystem._update](fixtures.js) и [fixtures.js:FixtureSystem._placePortable](fixtures.js) обновляют поля `mount`, `aim`, `hidden`, `world` и видимость `f.label` на элементах `this.list`.

## Verification

Запуск из каталога `app`:

```powershell
cd app; npx vitest run tests/unit/venues.contract.test.js tests/unit/boundaries.test.js
cd app; npm test
```
