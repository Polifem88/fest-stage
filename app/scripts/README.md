# `app/scripts` — Сборка, паритет, QA-скрипты и резервное копирование

## Overview

Служебные скрипты Node.js (`.mjs`) и PowerShell (`.ps1`) для однофайловой сборки офлайн-страниц, автоматического регрессионного паритета готовых площадок, headless-проверок рендера, освещённости и рейкаста в Playwright, а также трёхуровневого полного резервного копирования проекта. Предназначены для запуска из каталога `app/`.

## Interface

- [build.mjs:build](build.mjs) (`npm run build`) — удаляет `dist/` и последовательно собирает через Vite (`vite-plugin-singlefile`) страницы `PAGE=index`, `desktop`, `mobile`, выводя итоговые размеры `dist/{index,desktop,mobile}.html` в КБ.
- [parity.mjs:capture](parity.mjs) / [parity.mjs:compare](parity.mjs) — регрессионный паритет-харнесс для 4 готовых площадок (`big`, `chamber`, `roof`, `studio`):
  - `node scripts/parity.mjs capture <distDir>` — снимает эталон с **явно указанного** каталога свежей сборки (без `<distDir>` завершается с кодом `2`) в `review/modular/baseline/<venue>/` + `manifest.json`.
  - `node scripts/parity.mjs compare [distDir]` — сравнивает сборку (по умолчанию `dist`) с эталоном, пишет `review/modular/parity-report.{json,md}` и diff-изображения в `review/modular/compare/<venue>/diff/` (код `0` при успехе, `1` при расхождении, `2` при ошибке CLI).
  - Env: [parity.mjs:CHROME_ARGS](parity.mjs) проверяет `FEST_GPU` (при задании включает D3D11 GPU вместо SwiftShader).
- [smoke.mjs:views](smoke.mjs) — быстрая проверка загрузки без ошибок и снятие JPEG-превью (`960×540` desktop, `iPhone 13` `dpr=1` mobile):
  - `node scripts/smoke.mjs [page='desktop'] [views='overview'] [out='review/shots/smoke']`
  - Env: `FEST_URL` (по умолчанию `http://localhost:5173/`).
  - Модификаторы видов через `+`: `bp`, `nobp`, `dims`, `off`, `on`, `house`, `noduty`, `nums`, `pfloor`, `pstand`, `p6`, `wing`, `nohaze`, `nopools`, `flat`, `low`.
- [lightcheck.ps1:Variants](lightcheck.ps1) — прогоняет `smoke.mjs` по вариантам освещения в `review/shots/light` и измеряет яркость пола/стены через `luma.ps1`:
  - `powershell -ExecutionPolicy Bypass -File scripts/lightcheck.ps1 [Page='desktop'] [Variants...]` (по умолчанию `hall`, `hall+nohaze`, `hall+noduty`, `hall+off`).
- [luma.ps1:Files](luma.ps1) — расчёт средней яркости Rec.709 (`0.2126R + 0.7152G + 0.0722B`, шаг 4 px) и доли почти белых пикселей (`luma > 235`) без просмотра картинок:
  - `powershell -ExecutionPolicy Bypass -File scripts/luma.ps1 <glob...>`
  - Env: [luma.ps1:LUMA_RECT](luma.ps1) `="x0,y0,x1,y1"` задаёт прямоугольник замера.
- [pickcheck.mjs:which](pickcheck.mjs) — проверка точности 3D-рейкаста (`stage.pick()`) для видимых штанкетов и приборов на запущенном dev-сервере `http://localhost:5173/`:
  - `node scripts/pickcheck.mjs [desktop|mobile]` (`desktop`: `1920×1080`, `mobile`: `iPhone 13 landscape`).
- [livecheck.mjs:BASE](livecheck.mjs) — проверка опубликованного сайта на GitHub Pages (`index-desktop`, `index-phone`, `desktop` `1600×900`, `mobile` `iPhone 13`, `window.__fest.ready`, смена вида и round-trip ссылки):
  - `node scripts/livecheck.mjs <outDir>` (обязательный 1-й аргумент `<outDir>` для `live-*.jpg`).
- [backup.ps1:param](backup.ps1) (`npm run backup`) — трёхуровневый полный бэкап (зеркало `robocopy /MIR`, датированный снимок `robocopy /E`, ZIP-архив `tar.exe -a -cf`) со 100% проверкой числа файлов, суммарных байтов и `tar.exe -tf`:
  - `powershell -ExecutionPolicy Bypass -File scripts/backup.ps1 [-Force] [-CheckOnly] [-BackupBase <dir>]` (подробности в [../../BACKUP.md](../../BACKUP.md)).

## Invariants

- **Реестр 4 готовых площадок `VENUES`**: [parity.mjs:VENUES](parity.mjs) содержит `big` (22 снимка [parity.mjs:SHOTS](parity.mjs)), `chamber`, `roof` (`layouts: true`) и `studio` (`layouts: true`). Совпадение списка со всеми `status: 'ready'` из [../src/venues/catalog.js](../src/venues/catalog.js) проверяет [../tests/unit/parity-config.test.js](../tests/unit/parity-config.test.js).
- **Критерии паритета**: [parity.mjs:compare](parity.mjs) требует точного совпадения SHA-256 для `plan`/`section`/`3d` DXF и GLB (с перекрёстной проверкой хеша в браузере и Node); [parity.mjs:diffState](parity.mjs) сравнивает `STATE_KEYS` (+ `'layout'` при `layouts: true`, допуск `1e-9`) для живого сценария и обратной загрузки ссылки эталона (`stateString()` -> `loadState()`) в профилях `desktop` (`1920×1080`) и `iphone` (`iPhone 13`, `dpr=1`); [parity.mjs:pixelDiff](parity.mjs) допускает `<= PIX_MAX_PCT (0.5%)` отличающихся пикселей при пороге канала `PIX_THRESHOLD = 24`. Снимки применяются через [../tests/e2e/helpers.js:applyShot](../tests/e2e/helpers.js) с принудительным скрытием `.toast` и `.mhint`.
- **Зашитые предположения QA-скриптов**:
  - [livecheck.mjs:BASE](livecheck.mjs) жёстко указывает на `https://polifem88.github.io/fest-stage/` и проверяет Большую сцену (`Sh5 = 2 м`, софит `C2`).
  - [pickcheck.mjs:which](pickcheck.mjs) жёстко привязан к `http://localhost:5173/`, 5 видам Большой сцены (`overview`, `hall`, `booth`, `upperGallery`, `stageToHall`) и X-отметкам `[-3.3, 1.1, 4.4]`.
  - [lightcheck.ps1:rects](lightcheck.ps1) задаёт фиксированные области `LUMA_RECT` (`floor`/`wall`): `420,360,900,425` и `450,180,850,300` на desktop; `40,420,350,520` и `60,250,330,380` на mobile.
- **Правило 10-го коммита в бэкапе**: [backup.ps1:isMilestone](backup.ps1) запускает копирование без `-Force` только при `git rev-list --count HEAD > 0` и кратности 10 (`$commitCount % 10 -eq 0`), иначе выходит с кодом `0`; `-CheckOnly` только выводит статус рубежа. Любое расхождение числа файлов или байтов между источником, зеркалом и снимком аварийно останавливает скрипт (`$ErrorActionPreference = "Stop"`).
- **Опора на стабильный `window.__fest`**: все Playwright-скрипты используют публичный контракт [../src/engine/testapi.js:exposeTestApi](../src/engine/testapi.js) (см. [../src/engine/README.md](../src/engine/README.md)).

## Side Effects

- **Файловая система**: [build.mjs:build](build.mjs) удаляет и пересоздаёт `dist/`; [parity.mjs:capture](parity.mjs) и [parity.mjs:compare](parity.mjs) перезаписывают `review/modular/baseline/`, `review/modular/compare/` и `parity-report.{json,md}`; [smoke.mjs:views](smoke.mjs) и [lightcheck.ps1:Variants](lightcheck.ps1) очищают и записывают `review/shots/`; [livecheck.mjs:BASE](livecheck.mjs) пишет `live-*.jpg` в переданный каталог; [backup.ps1:param](backup.ps1) зеркалирует проект, создаёт снимок и `.zip` в каталоге `-BackupBase`.
- **Внешние процессы и сеть**: Playwright-скрипты запускают headless Chrome (`channel: 'chrome'`); [livecheck.mjs:BASE](livecheck.mjs) выполняет HTTPS-запросы к GitHub Pages; [smoke.mjs:views](smoke.mjs), [lightcheck.ps1:Variants](lightcheck.ps1) и [pickcheck.mjs:which](pickcheck.mjs) обращаются к локальному HTTP-серверу (`FEST_URL` / `localhost:5173`); [backup.ps1:param](backup.ps1) вызывает `git`, `robocopy.exe` и `tar.exe`.

## Verification

Запуск из каталога `app`:

```powershell
cd app; npx vitest run tests/unit/parity-config.test.js
cd app; npm run build
cd app; powershell -ExecutionPolicy Bypass -File scripts/backup.ps1 -CheckOnly
cd app; node scripts/parity.mjs compare
```
