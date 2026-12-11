# `app/src` — Исходный код приложения

## Overview

Модульное ядро и изолированные площадки интерактивного 3D-каталога сцен театра «ФЭСТ». Архитектура разделена на 6 общих подсистем без знания конкретных сцен (`core`, `engine`, `export`, `library`, `systems`, `ui`) и изолированный реестр модулей площадок (`venues`).

## Subdirectories & Boundaries

- [`core`](./core/README.md) — Базовые 3D-примитивы (`Z(d) = -d`), упаковщик статики `StaticBatch`, 59 процедурных материалов, спрайт-подписи `LabelManager` и оверлеи размеров/сетки. Не зависит от движка, UI и площадок.
- [`engine`](./engine/README.md) — Ядро 3D-сцены `Stage`, 2D-оверлей чертежа `SheetOverlay`, утилизация GPU-ресурсов `disposeTree`/`sharedSet`, сериализация URL v1/v2 (`state.js`) и тест-API `window.__fest` (`testapi.js`).
- [`export`](./export/README.md) — Автономный сериализатор AutoCAD DXF R12 в Windows-1251 (`DxfWriter`) и универсальный экспортёр Binary glTF 2.0 (`glbGeneric.js`).
- [`library`](./library/README.md) — Единый чистый справочник театра: 30 типов приборов (`TYPES`), 5 видов подвижной механики (`RIG_KINDS`) и 30 паспортов производителей (`SPECS`). Не зависит от Three.js, DOM и площадок.
- [`systems`](./systems/README.md) — Общие 3D-системы световых приборов (`FixtureSystem`, инстансинг корпусов/линз/лучей/пятен `MaxEquation`, `rectFloor`) и реального освещения (`LightingSystem`).
- [`ui`](./ui/README.md) — Бесфреймворковый интерфейс десктопа (`desktop.js`), мобильной версии (`mobile.js`), общих панелей (`common.js`), модального выбора сцен (`venuePicker.js`) и стилей (`style.css`).
- [`venues`](./venues/README.md) — Каталог (`catalog.js`), ленивый реестр (`registry.js`), валидатор контракта (`contract.js`), шаблон [`_template`](./venues/_template/README.md) и 5 изолированных модулей площадок (`fest-big`, `fest-chamber`, `fest-roof`, `fest-studio`, `fest-foyer`).
