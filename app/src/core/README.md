# `app/src/core` — Геометрия, материалы, спрайт-подписи и оверлеи

## Overview

Базовый слой общих 3D-примитивов и ресурсов Three.js, независимый от конкретных площадок. Объединяет параметрическую геометрию и батчер статики ([geom.js](geom.js)), процедурные материалы и текстуры ([materials.js](materials.js)), экранно-масштабируемые текстовые спрайты ([labels.js](labels.js)) и оверлеи размерных линий/сетки ([overlays.js](overlays.js)). Используется движком ([../engine/README.md](../engine/README.md)), системами света ([../systems/README.md](../systems/README.md)) и модулями площадок.

## Interface

### Геометрия и батчинг ([geom.js](geom.js))

- [geom.js:box](geom.js) `(x0, x1, y0, y1, d0, d1) -> THREE.BoxGeometry` — параллелепипед в координатах площадки `(x, y, d)`.
- [geom.js:rect](geom.js) `(axis, at, a0, a1, b0, b1, facing) -> THREE.PlaneGeometry` — односторонний прямоугольник по оси `'x' | 'd' | 'y'` с нормалью `facing` (`±1`).
- [geom.js:wallWithHoles](geom.js) `(axis, at, a0, a1, b0, b1, facing, holes = []) -> THREE.PlaneGeometry[]` — нарезка стены на полосы вокруг прямоугольных проёмов `{ a0, a1, b0, b1 }`.
- [geom.js:cylBetween](geom.js) `(p, q, r, seg = 6) -> THREE.CylinderGeometry` — цилиндр между мировыми точками `p`, `q` (`THREE.Vector3`).
- [geom.js:P](geom.js) `(x, y, d) -> THREE.Vector3` — точка в мировых координатах `(x, y, -d)`.
- [geom.js:prism](geom.js) `(pts, y0, y1) -> THREE.ExtrudeGeometry` — вертикальная призма по 2D-контуру `[[x, d], ...]` от `y0` до `y1`.
- [geom.js:clipSegmentToRects](geom.js) `(a, b, rects) -> Array<[[number, number], [number, number]]>` — отсечение 2D-отрезка `a -> b` в плоскости `(x, d)` по объединению ортогональных прямоугольников `[[x0, x1, d0, d1], ...]`.
- [geom.js:worldUV](geom.js) `(g, scale = 1) -> BufferGeometry` — «коробочная» UV-развёртка в метрах по доминирующей нормали вершины.
- [geom.js:StaticBatch](geom.js) — батчер статической геометрии:
  - [geom.js:StaticBatch.add](geom.js) `(layer, material, geoms, opts = {})` — группирует геометрию по ключу `layer|material.uuid|tag|shadow` (`opts.uv`, `opts.tag`, `opts.shadow`).
  - [geom.js:StaticBatch.build](geom.js) `() -> Record<string, THREE.Group>` — сливает бакеты через `mergeGeometries`, возвращает словарь групп `layer:<k>`.

### Спрайты, материалы и оверлеи

- [labels.js:LabelManager](labels.js) — менеджер текстовых WebGL-спрайтов (попадают в PNG):
  - [labels.js:LabelManager.make](labels.js) `(text, opts = {}) -> THREE.Sprite` — рендер на 2×-холсте (`px = 16`, `color`, `bg`, `border`, `bold`, `depthTest`, `kind`, `cx`, `cy`).
  - [labels.js:LabelManager.setText](labels.js) `(sprite, text, opts = {})` — пересоздаёт `CanvasTexture` с освобождением предыдущей.
  - [labels.js:LabelManager.update](labels.js) `(camera, viewportH)` — пересчёт масштаба всех видимых подписей под текущую камеру.
- [materials.js:createMaterials](materials.js) `() -> Record<string, THREE.Material>` — библиотека 59 общих материалов (`floor`, `brick*`, `steel*`, `pipe`, `rope`, `mesh`, `seat*`, `truss`, `trussAlu`, `dutyBulb`, `houseLamp`, `brickRed`, `deckRibbed`, `walnutWall`, `cyc`, `tileFloorDark`, `grilyato`, `velvetOrange`, `plasterCream` и др.) с `name` и `userData.uvScale`.
- [materials.js:radialTex](materials.js) `() -> THREE.CanvasTexture` — радиальный альфа-градиент 128×128 (линейный, без повтора).
- [materials.js:radialTexRGB](materials.js) `() -> THREE.CanvasTexture` — радиальный RGB-градиент (чёрный фон, белый центр) для `MaxEquation`-смешивания пятен.
- [overlays.js:buildDimsFromList](overlays.js) `(labels, list) -> THREE.Group` — размерные линии с засечками и подписями по массиву `[p1, p2, text, t = 0.5]`, разложенные в `userData.axes = { x, y, d }`.
- [overlays.js:setDimsView](overlays.js) `(g, dir)` — скрытие схлопывающейся оси размеров на орто-видах (`'top' | 'side' | null`).
- [overlays.js:setGridView](overlays.js) `(g, dir)` — скрытие поперечных меток сетки (`userData.xLabels`) на разрезе сбоку.
- [overlays.js:fmtM](overlays.js) `(m) -> string` — форматирование метров с запятой без хвостовых нулей (`2,5 м`).

## Invariants

- **Преобразование глубины `Z(d) = -d`**: [geom.js:Z](geom.js), [geom.js:P](geom.js) и [overlays.js:buildDimsFromList](overlays.js) переводят координату глубины `d` в мировую ось `z = -d`. [geom.js:prism](geom.js) поворачивает `Shape(x, d)` на `-PI/2` вокруг оси X, сохраняя соответствие `(x, y0..y1, -d)`.
- **Очистка атрибутов и освобождение геометрии в `StaticBatch`**: [geom.js:StaticBatch.add](geom.js) переводит индексированные геометрии в неиндексированные (`toNonIndexed()`), достраивает нормали и UV (по `material.userData.uvScale`, если `opts.uv !== false` и есть `map`/`alphaMap`) и удаляет все атрибуты кроме `['position', 'normal', 'uv']` ради совместимости `mergeGeometries`. В [geom.js:StaticBatch.build](geom.js) итоговые меши получают `userData.{layer, tag, static: true}` и `matrixAutoUpdate = false`, а все исходные `b.geoms` немедленно уничтожаются через `g.dispose()`.
- **Детерминированное отсечение отрезков**: [geom.js:clipSegmentToRects](geom.js) реализует алгоритм Лианга — Барски с допуском `EPS = 1e-9`, сливает смежные/перекрывающиеся параметрические интервалы и округляет вершины до `1e-9` с `+ 0` (без `-0`).
- **Append-only хвост `createMaterials()` (паритет)**: [materials.js:createMaterials](materials.js) требует добавлять новые материалы **строго в конец** словаря (после комментария `добавлять только в конец`), поскольку порядок создания материалов влияет на порядок отрисовки готовых площадок. Процедурные текстуры используют детерминированный PRNG [materials.js:rng](materials.js) для попиксельного паритета.
- **Экранно-постоянный размер подписей**: [labels.js:LabelManager.make](labels.js) рисует текст с `scale = 2`, `renderOrder = 10`, `toneMapped = false` и сохраняет `userData.label = { px, aspect, text, kind }`. [labels.js:LabelManager.update](labels.js) поддерживает постоянную высоту `L.px` на экране как для `OrthographicCamera` (`(top - bottom) / zoom / viewportH`), так и для `PerspectiveCamera` (`2 * dist * tan(fov/2) / viewportH`).
- **Фильтрация осей на орто-видах**: [overlays.js:setDimsView](overlays.js) скрывает ось `'y'` при `dir === 'top'` и ось `'x'` при `dir === 'side'`; [overlays.js:setGridView](overlays.js) скрывает `g.userData.xLabels` при `dir === 'side'`.
- **Граница модулей**: `core/` не импортирует `venues/*` (проверяется [../../tests/unit/boundaries.test.js](../../tests/unit/boundaries.test.js)).

## Side Effects

- **DOM Canvas и WebGL-ресурсы**: [materials.js:canvasTex](materials.js), [materials.js:walnutPerfTex](materials.js) и [labels.js:LabelManager.make](labels.js) создают offscreen-элементы `<canvas>` (`document.createElement('canvas')`) и выделяют `THREE.CanvasTexture`, `BufferGeometry` и `Material`.
- **Освобождение входных геометрий**: [geom.js:StaticBatch.build](geom.js) вызывает `g.dispose()` на всех входных геометриях из бакетов после слияния.
- **Замена текстуры спрайта**: [labels.js:LabelManager.setText](labels.js) освобождает старую `sprite.material.map.dispose()`, переназначает `map`/`userData.label` и удаляет временный спрайт из `this.labels`.

## Verification

Запуск из каталога `app`:

```powershell
cd app; npx vitest run tests/unit/geom.test.js tests/unit/boundaries.test.js
cd app; npm test
cd app; npm run check
```
