// Целостность документации и EGM-контрактов:
//  • все 31 кодовые директории имеют README.md с обязательными EGM-разделами;
//  • все относительные Markdown-ссылки в активной документации указывают на существующие файлы;
//  • в активных документах и хэндофах нет локальных абсолютных путей (file:///, C:\Users\, D:\) и ссылок на удалённый GEMINI.md;
//  • README.md и AGENTS.md согласованы с каталогом площадок и реальным числом подъёмов Большой сцены.
import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { CATALOG } from '../../src/venues/catalog.js';
import { RIGGING as BIG_RIGGING } from '../../src/venues/fest-big/config/rigging.js';

const ROOT = resolve(__dirname, '../../..');

const EGM_DIRS = [
  '.', 'app', 'app/scripts', 'app/src',
  'app/src/core', 'app/src/engine', 'app/src/export', 'app/src/library',
  'app/src/systems', 'app/src/ui', 'app/src/venues', 'app/src/venues/_template',
  'app/src/venues/fest-big', 'app/src/venues/fest-big/build', 'app/src/venues/fest-big/config', 'app/src/venues/fest-big/export',
  'app/src/venues/fest-chamber', 'app/src/venues/fest-chamber/build', 'app/src/venues/fest-chamber/config', 'app/src/venues/fest-chamber/export',
  'app/src/venues/fest-roof', 'app/src/venues/fest-roof/build', 'app/src/venues/fest-roof/config', 'app/src/venues/fest-roof/export',
  'app/src/venues/fest-studio', 'app/src/venues/fest-studio/build', 'app/src/venues/fest-studio/config', 'app/src/venues/fest-studio/export',
  'app/src/venues/fest-foyer', 'app/src/venues/fest-foyer/build', 'app/src/venues/fest-foyer/config',
];

const SKILLS = readdirSync(join(ROOT, '.agents/skills')).map((d) => `.agents/skills/${d}/SKILL.md`);
const ACTIVE_DOCS = [
  'AGENTS.md',
  'ASSUMPTIONS.md',
  'BACKUP.md',
  'docs/superpowers/README.md',
  'app/review/README.md',
  ...SKILLS,
  ...EGM_DIRS.map((d) => (d === '.' ? 'README.md' : `${d}/README.md`)),
];

/** Удалить fenced code blocks, чтобы не ловить примеры из блоков кода. */
const stripFences = (md) => md.replace(/```[\s\S]*?```/g, '');

/** Извлечь относительные цели Markdown-ссылок [text](target). */
function relativeLinks(md) {
  const out = [];
  const text = stripFences(md);
  for (const m of text.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const raw = m[1];
    if (/^(https?:|mailto:|#)/i.test(raw)) continue;
    out.push(raw);
  }
  return out;
}

describe('Целостность документации и EGM-контрактов', () => {
  it('все 31 кодовые директории содержат EGM-совместимый README.md', () => {
    const missing = [];
    const badSections = [];
    for (const dir of EGM_DIRS) {
      const p = dir === '.' ? join(ROOT, 'README.md') : join(ROOT, dir, 'README.md');
      if (!existsSync(p)) {
        missing.push(dir);
        continue;
      }
      const txt = readFileSync(p, 'utf8');
      if (dir === '.') {
        for (const h of ['## Subdirectories & System Boundaries', '## Global Invariants', '## Global Side Effects', '## System Verification']) {
          if (!txt.includes(h)) badSections.push(`${dir}: нет «${h}»`);
        }
      } else if (dir === 'app/src') {
        for (const h of ['## Overview', '## Subdirectories & Boundaries']) {
          if (!txt.includes(h)) badSections.push(`${dir}: нет «${h}»`);
        }
      } else {
        for (const h of ['## Overview', '## Interface', '## Invariants', '## Side Effects', '## Verification']) {
          if (!txt.includes(h)) badSections.push(`${dir}: нет «${h}»`);
        }
      }
    }
    expect(missing, 'директории без README.md').toEqual([]);
    expect(badSections, 'отсутствующие EGM-разделы').toEqual([]);
  });

  it('все относительные Markdown-ссылки в активной документации ведут на существующие файлы', () => {
    const broken = [];
    for (const rel of ACTIVE_DOCS) {
      const abs = join(ROOT, rel);
      const md = readFileSync(abs, 'utf8');
      for (const href of relativeLinks(md)) {
        if (/^file:/i.test(href)) {
          broken.push(`${rel} → непортируемая ссылка ${href}`);
          continue;
        }
        const target = href.split('#')[0];
        if (!target) continue;
        const resolved = resolve(dirname(abs), decodeURIComponent(target));
        if (!existsSync(resolved)) broken.push(`${rel} → ${href}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('в активных документах нет локальных абсолютных путей (file:///, C:\\Users\\, D:\\) и ссылок на GEMINI.md', () => {
    const bad = [];
    const FORBIDDEN = /file:\/\/\/|C:\\Users\\|D:\\Antigravity|GEMINI\.md/i;
    for (const rel of ACTIVE_DOCS) {
      const lines = readFileSync(join(ROOT, rel), 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (FORBIDDEN.test(line)) bad.push(`${rel}:${i + 1}: ${line.trim().slice(0, 90)}`);
      });
    }
    // В хэндофах тоже не должно оставаться личных путей C:\Users\
    for (const name of readdirSync(join(ROOT, 'docs/superpowers/handoffs'))) {
      if (!name.endsWith('.md')) continue;
      const lines = readFileSync(join(ROOT, 'docs/superpowers/handoffs', name), 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (/C:\\Users\\/i.test(line)) bad.push(`docs/superpowers/handoffs/${name}:${i + 1}`);
      });
    }
    expect(bad).toEqual([]);
  });

  it('README.md и AGENTS.md согласованы с CATALOG и числом подъёмов Большой сцены', () => {
    const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
    const agents = readFileSync(join(ROOT, 'AGENTS.md'), 'utf8');
    for (const v of CATALOG) {
      expect(readme, `README.md упоминает ${v.name}`).toContain(v.name);
      expect(agents, `AGENTS.md упоминает ${v.name}`).toContain(v.name);
    }
    const rigCount = BIG_RIGGING.length;
    expect(readme).toContain(`${rigCount} подъёмов`);
    expect(agents).toContain(`${rigCount} подъёмов`);
    expect(readme).not.toContain('17 подъёмов');
    expect(agents).not.toContain('17 подъёмов');
  });
});
