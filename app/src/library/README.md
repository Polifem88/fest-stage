# `app/src/library` — Общие справочники театра

## Overview

Единый справочник сценического оборудования театра «ФЭСТ», общий для всех площадок: каталог типов световых приборов ([fixtureTypes.js](fixtureTypes.js)), словарь видов подвижной механики ([rigKinds.js](rigKinds.js)) и справочные паспортные характеристики производителей ([specs.js](specs.js)). Используется движком ([../engine/README.md](../engine/README.md)), системами света ([../systems/README.md](../systems/README.md)), UI-панелями ([../ui/README.md](../ui/README.md)) и конфигами площадок.

## Interface

- [fixtureTypes.js:TYPES](fixtureTypes.js) — справочник из 30 типов приборов театра (`SPOT585` … `LEDPAR933`). Формат записи:
  - `name` — отображаемое название модели;
  - `shape` — упрощённая 3D-форма корпуса: `'spot'`, `'wash'`, `'beam'`, `'ledpar'`, `'profile'`, `'fresnel'`, `'par'`, `'follow'`;
  - `beam` — угол луча в модели (градусы);
  - `scale?` — множитель габарита головы (по умолчанию `1`);
  - `lamp?: true` — признак лампового прибора на диммерной линии (номер = линия `D`);
  - `note?` — примечание для карточки прибора.
- [fixtureTypes.js:venueTypes](fixtureTypes.js) `(localTypes = {}) -> Record<string, FixtureType>` — возвращает `{ ...TYPES, ...localTypes }`, добавляя собственные (например, неуточнённые) типы площадки в конец общего справочника.
- [rigKinds.js:RIG_KINDS](rigKinds.js) — словарь 5 видов подвижной механики (`{ letter, name, short, legend, color }`):

| Ключ | Буква | Название | Цвет в «чертеже» |
|---|---|---|---|
| `batten` | `Ш` | Штанкет | `0x2f6fde` |
| `light` | `С` | Софит | `0xe8590c` |
| `track` | `З` | Дорога занавеса | `0x8b3fd6` |
| `side` | `Б` | Боковой штанкет | `0x1a9e6a` |
| `truss` | `Ф` | Подъёмная ферма | `0x0ea5a4` |

- [rigKinds.js:cssColor](rigKinds.js) `(c) -> string` — перевод 24-битного числа цвета `RIG_KINDS[k].color` в CSS-строку `#rrggbb`.
- [rigKinds.js:kindsPresent](rigKinds.js) `(list = []) -> string[]` — ключи из `RIG_KINDS`, реально присутствующие в списке механики `list` (в порядке словаря).
- [specs.js:SPECS](specs.js) — открытые паспортные данные производителей/дистрибьюторов по ключам `TYPES`: `{ power, source, zoom, color, weight, dmx, ip, confidence, url }` (`'—'` — данных в источнике нет).

## Invariants

- **Append-only порядок ключей `TYPES` и `venueTypes()`**: [fixtureTypes.js:TYPES](fixtureTypes.js) и [fixtureTypes.js:venueTypes](fixtureTypes.js) определяют порядок ключей, по которому [../systems/fixtures.js:typeColors](../systems/fixtures.js) назначает цвета корпусов в режиме «чертёж» (`TYPE_PALETTE[i % 17]`). Запрещено переупорядочивать или удалять существующие ключи в `TYPES`; новые общие типы добавляются **только в конец** `TYPES`, а локальные типы площадки — **только в конец** через `venueTypes(localTypes)` без перезаписи общих ключей (сохранение паритета готовых площадок).
- **Канонический порядок видов механики**: [rigKinds.js:kindsPresent](rigKinds.js) фильтрует `Object.keys(RIG_KINDS)`, гарантируя одинаковый порядок легенды в UI ([../ui/common.js:rigPanel](../ui/common.js)) и в экспликации чертежа ([../engine/blueprint.js:rigLegend](../engine/blueprint.js)).
- **Справочный приоритет `SPECS`**: ключи [specs.js:SPECS](specs.js) зеркалят ключи [fixtureTypes.js:TYPES](fixtureTypes.js). В [../engine/stage.js:Stage.describe](../engine/stage.js) площадка может переопределить паспорт через `venue.fixtures.specs?.[type]`, иначе берётся `SPECS[type]` с обязательной оговоркой о степени достоверности `confidence`.
- **Граница модулей**: `library/` содержит только чистые данные и утилиты, не импортирует `venues/*` и не зависит от DOM/Three.js (проверяется [../../tests/unit/boundaries.test.js](../../tests/unit/boundaries.test.js)).

## Side Effects

- None (чистые функции/данные без внешних побочных эффектов)

## Verification

Запуск из каталога `app`:

```powershell
cd app; npx vitest run tests/unit/config.test.js tests/unit/venues.contract.test.js tests/unit/boundaries.test.js
cd app; npm test
```
