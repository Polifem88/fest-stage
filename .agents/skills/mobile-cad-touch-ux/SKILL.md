---
name: mobile-cad-touch-ux
description: >-
  Provides UX patterns and technical implementations for complex mobile CAD, 3D, and engineering tools on touch devices.
  Use this skill when developing mobile bottom sheets, handling portrait vs landscape layout switching,
  implementing touch gestures (pinch-zoom, two-finger pan, long-press with haptics), or enforcing touch target sizing standards.
---

# Mobile CAD & 3D Touch UX Engineering

Руководство по разработке мобильных интерфейсов для сложных 3D-приложений, инженерных планов и САПР-инструментов.

## 1. Компоновка экрана: Портрет vs Альбомная ориентация

В инженерных 3D-инструментах экран смартфона имеет критически мало полезного пространства. Панели управления не должны перекрывать ключевую область сцены:

### Портретный режим (`portrait`)
* **Паттерн:** Нижняя вытяжная шторка (Bottom Sheet — `section.sheet[data-state]` в `app/src/ui/mobile.js`).
* **Состояния шторки (2 состояния):**
  1. `peek` (свёрнута): виден язычок `.handle` и нижняя панель вкладок `.mtabs`, содержимое `.sheet-body` скрыто (`display: none`), сцена максимально открыта.
  2. `open` (развёрнута): открыта активная вкладка (списки механики, свет, зал, виды, слои); открытая шторка скрывает карточку `.card` (`.mobile[data-sheet=open] .card { display: none }`).
* **Язычок шторки (`.handle`):** поддерживает тап и свайп по вертикали (`pointerdown`/`pointerup`, порог `±30 px`), высота кликабельной зоны $\ge 44$ px.

### Альбомный режим (`landscape`)
* **Паттерн:** Боковая колонка справа (`.mobile .sheet`).
* В альбомной ориентации шторка автоматически перестраивается к правому краю под шапкой (`width: min(420px, 50vw)`), карточка `.card` уходит к левому краю (`width: min(360px, 46vw)`), а тосты сдвигаются вправо.

```css
/* app/src/ui/style.css */
@media (orientation: landscape) {
  .mobile .toasts { left: auto; right: max(12px, env(safe-area-inset-right)); transform: none; max-width: 48vw; }
  .mobile .sheet { left: auto; width: min(420px, 50vw); right: env(safe-area-inset-right); }
  .mobile .sheet[data-state=open] { height: calc(100vh - 62px - env(safe-area-inset-top)); }
  .mobile .card { left: max(8px, env(safe-area-inset-left)); right: auto; width: min(360px, 46vw); bottom: 8px; }
}
```

## 2. Изоляция холста от паразитных жестов браузера

Чтобы манипуляции с 3D-моделью не вызывали случайное обновление страницы (pull-to-refresh) или системный зум, `Stage._initEngine` выставляет `renderer.domElement.style.touchAction = 'none'` на холсте внутри `.viewport`, а фишки приборов `.mobile .chip` отключают выделение и контекстное меню (`user-select: none; -webkit-touch-callout: none`).

## 3. Жесты и тактильный отклик (Haptic Feedback)

### Долгое нажатие (Long-Press 500 мс)
В панели «Свет» (`app/src/ui/common.js`, `compact: true`) для фишек приборов `.chip` реализовано долгое нажатие на **Pointer Events** (единая модель для тач-экранов и стилусов) с отменой при прокрутке и подавлением системного `contextmenu`:

```javascript
let timer = null, long = false, sx = 0, sy = 0;
chip.addEventListener('pointerdown', (e) => {
  long = false; sx = e.clientX; sy = e.clientY;
  timer = setTimeout(() => {
    long = true;
    stage.setFixture(f.idx, !f.on);
    navigator.vibrate?.(40); // тактильный импульс 40 мс
    toast(`№ ${f.no} ${f.on ? 'включён' : 'выключен'}`, 1200);
  }, 500);
});
chip.addEventListener('pointermove', (e) => {
  if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) { clearTimeout(timer); timer = null; }
});
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) {
  chip.addEventListener(ev, () => { clearTimeout(timer); timer = null; });
}
chip.addEventListener('contextmenu', (e) => e.preventDefault());
```

## 4. Стандарт интерактивных зон ($\ge 44 \times 44$ px)

1. Все интерактивные кнопки, табы, значки и переключатели должны иметь размер кликабельной зоны не менее $44 \times 44$ px.
2. Для визуально компактных иконок (например, $20 \times 20$ px) кликабельная область расширяется с помощью прозрачного псевдоэлемента:
   ```css
   .small-icon-btn {
     position: relative;
     width: 24px;
     height: 24px;
   }
   .small-icon-btn::before {
     content: '';
     position: absolute;
     top: 50%;
     left: 50%;
     transform: translate(-50%, -50%);
     min-width: 44px;
     min-height: 44px;
   }
   ```
3. В карточке выбранного подъёма (`infoCard`, `.card-btns` в `app/src/ui/common.js`) размещаются кнопки точной подстройки «$\pm 0{,}1 \text{ м}$», пределов `⤒ max` / `⤓ min` и сброса `↺` (в списке `rigPanel` используется ползунок с шагом `0,05 м` и числовое поле ввода `<input type="number" step="0.05">`).

## 5. Всплывающие уведомления (Toasts)

* Не должны перекрывать активные управляющие элементы (при открытии `.share-menu` существующие `.toast` удаляются).
* В портретном режиме: выводятся сверху под шапкой (`top: calc(env(safe-area-inset-top) + 58px)`, по центру).
* В альбомном режиме: сдвигаются к правому краю (`left: auto; right: max(12px, env(safe-area-inset-right)); max-width: 48vw`), не перекрывая карточку слева.
* Время жизни по умолчанию: `2200 мс` (для отменяемых действий «Всё вверх/вниз/исходное» — `4000 мс`).
