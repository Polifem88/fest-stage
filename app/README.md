# `app` — Веб-приложение, сборка и инструментарий

## Overview

Корневой пакет приложения `fest-stage` (Vite 5 + `vite-plugin-singlefile` + Three.js 0.170 + Vitest 2 + Playwright 1.48). Собирает три полностью автономных однофайловых HTML-файла (`dist/index.html`, `dist/desktop.html`, `dist/mobile.html`) для работы как с GitHub Pages, так и двойным кликом по `file://` без интернета.

## Interface

- **Точки входа HTML:**
  - `[index.html]` — стартовая страница каталога: строит карточки всех сцен из `src/venues/catalog.js`, пробрасывает хэш `#v=…&s=…` / `#s=…` (`parseHash`/`peekVenue`) в кнопки «Компьютер» (`desktop.html`) и «Телефон» (`mobile.html`) и показывает текстовую рекомендацию `#rec` без авторедиректа. Не импортирует Three.js.
  - `[desktop.html]` — точка входа десктопной версии (`[src/ui/desktop.js:startDesktop]`).
  - `[mobile.html]` — точка входа мобильной версии (`[src/ui/mobile.js:startMobile]`, `viewport-fit=cover`, `maximum-scale=1`).
- **Конфигурация сборки и тестов:**
  - `[vite.config.js:default]` — `base: './'`, режим `PAGE=index|desktop|mobile` с `viteSingleFile({ removeViteModuleLoader: true })` и `assetsInlineLimit: 100_000_000`; игнорирование `review/`, `dist/`, `test-results/` в вотчере Vite от Windows `EBUSY`; Vitest включает `tests/unit/**/*.test.js`.
  - `[playwright.config.js:default]` — системный `channel: 'chrome'`, SwiftShader по умолчанию (`FEST_GPU=1` включает d3d11), `workers: 1`, 4 профиля (`desktop` 1920×1080, `iphone` iPhone 13, `iphone-land`, `android` Pixel 5), автоподъём `vite --port 5173`.
  - `[package.json:scripts]` — `dev`, `build`, `preview`, `test`, `shots`, `perf`, `e2e`, `check`, `backup`.
- **Дочерние подсистемы:**
  - [`scripts`](./scripts/README.md) — 8 Node.js/PowerShell-скриптов сборки, паритета 4 готовых площадок, headless QA и 3-уровневого бэкапа.
  - [`src`](./src/README.md) — исходный код движка, систем, UI, экспорта, справочников и 5 модулей площадок.

## Invariants

- **Бюджеты однофайловой сборки (`tests/e2e/perf.spec.js`, CI `check.yml` и `pages.yml`):** `dist/index.html <= 0,1 МБ` (без 3D-движка), `dist/desktop.html <= 1,3 МБ`, `dist/mobile.html <= 1,3 МБ`.
- **Полная офлайн-автономность:** запрещены внешние CDN/шрифты; при открытии `file://` в офлайн-режиме Playwright запрещены любые не-`file:`/`data:`/`blob:` запросы (`tests/e2e/perf.spec.js`).
- **Изоляция файлового вотчера на Windows (`[vite.config.js:default]`):** каталоги `review/`, `dist/`, `test-results/` исключены из `server.watch.ignored`, чтобы избежать блокировок `EBUSY`.
- **Рабочий каталог команд:** все npm-скрипты и Vitest/Playwright запускаются из директории `app/`.

## Side Effects

- `npm run build` (`scripts/build.mjs`) очищает и перезаписывает `app/dist/`.
- `npm run e2e` / `npm run shots` / `npm run perf` запускают dev-сервер Vite на порту `5173` (если не задан `FEST_URL`) и пишут снимки/отчёты в `app/review/shots/` и `app/test-results/`.
- `npm run backup` запускает `scripts/backup.ps1` и пишет в `C:\Backups`.

## Verification

- Run: `cd app; npm test` (быстрые юнит-тесты Vitest)
- Run: `cd app; npm run check` (полный цикл DoD: Vitest + single-file сборка + Playwright E2E)
