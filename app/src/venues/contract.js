// =============================================================================
//  КОНТРАКТ ПЛОЩАДКИ — что модуль сцены обязан отдать движку (engine/stage.js).
//  Модуль: venues/<театр>-<сцена>/index.js, экспорт по умолчанию — объект VenueModule.
//  validateVenue() проверяется юнит-тестом для каждой площадки реестра.
// =============================================================================
import { RIG_KINDS } from '../library/rigKinds.js';
import { SPECS } from '../library/specs.js';

/**
 * @typedef {Object} VenueModule
 * @property {string} id                       'big' — совпадает с id в registry.js и с #v= в ссылке
 * @property {string} name                     'Большая сцена'
 * @property {'ready'|'draft'} status
 * @property {{type:string, seats?:number, note?:string}} meta   — паспорт; type/seats сверяются тестом с catalog.js
 *           (список сцен и стартовая страница берут данные из catalog.js)
 * @property {Capabilities} caps               — что есть на площадке; интерфейс скрывает остальное
 * @property {Array<[string, string, {bp?:number, hidden?:boolean, default?:boolean}?]>} layers
 *           слои [ключ, подпись, {bp: цвет в «чертеже», hidden?: скрыт по умолчанию}]; порядок = порядок битов в ссылке, НЕ МЕНЯТЬ
 *           у опубликованной площадки (только добавлять в конец). Слой 'lights' обязателен.
 * @property {Record<string, View>} views      — готовые точки обзора; порядок = порядок кнопок
 * @property {string} defaultView
 * @property {{list: RigCfg[], describe?: (cfg: RigCfg, stage) => Array<[string, string]>}|null} rigging
 *           подвижная механика; null — механики нет. Порядок list — часть формата ссылки:
 *           у опубликованной площадки только ДОБАВЛЯТЬ в конец, не удалять и не переставлять
 * @property {FixturesCfg} fixtures            — порядок fixtures.list — часть формата ссылки (только добавлять в конец;
 *           списанный прибор не удалять, а оставить с пометкой)
 * @property {{full: LightPlan[], lite: LightPlan[]}} lightPlans   — групповые источники по профилю
 * @property {(ctx: BuildCtx) => Built} build  — строит геометрию площадки
 * @property {Partial<Record<'planDXF'|'sectionDXF'|'dxf3d'|'glb', (stage) => any>>} exports
 * @property {{maxDistance?: number}} [camera]
 * @property {{fixtures:number, layers:number}} [linkV1]  — только у площадки ссылок формата v1 (Большая сцена)
 * @property {{rigDrag?: string, rigHint?: string, layoutHint?: string, extraEquipment?: string}} [texts]   — extraEquipment: оборудование под спектакль (текст внизу панели «Свет»)
 * @property {LayoutsCfg|null} layouts        — трансформируемый зал (caps.layouts); null — зал неизменный.
 *           Порядок layouts.list — часть формата ссылки (поле lo): только добавлять в конец
 *
 * @typedef {{rigging:boolean, counterweights:boolean, portable:boolean, duty:boolean, houseLight:boolean, layouts:boolean}} Capabilities
 *           counterweights — информационный флаг (противовесы строит сама площадка; вкладки не скрывает, уточняет текст справки ? в ui/desktop.js)
 * @typedef {{id:string, rows:number, shift:number}} LayoutState   — shift в шагах shiftStep
 * @typedef {{list: Array<{id:string, name:string, rowsMax:number}>, default:string, shiftStep:number,
 *            steppers?:boolean,
 *            range:(id:string, rows:number)=>[number, number], seats:(st:LayoutState)=>number,
 *            build:(st:LayoutState, ctx:{M:Object, profile:Object})=>Object,
 *            animate?:(from:LayoutState, to:LayoutState, ctx:{M:Object, profile:Object})=>{group:Object, duration:number, update:(k:number)=>void, dispose?:()=>void}|null}} LayoutsCfg
 *           range — допустимые шаги сдвига [min, max] (всегда содержит 0); build — группа слоя 'hall'
 * @typedef {{name:string, type:'persp'|'ortho', pos?:number[], target?:number[], dir?:'top'|'side',
 *            center?:number[], height?:number, width?:number, portraitPullback?:boolean|number, allRopeLabels?:boolean, legendRows?:number}} View
 * @typedef {{id:string, name:string, kind:string, min:number, max:number, rest:number}} RigCfg
 * @typedef {{list:Object[], types:Object, groups:Object, groupSets:Object[], barDepth:Object,
 *            specs?:Object, portable:Object|null, floor:{trace:Function, zone:Function, clip:Function},
 *            hangs:Function, poolK:Function, powerOf?:Function, lineText?:Function, aimNote?:string}} FixturesCfg
 * @typedef {{id:string, members:string[], shadow?:boolean, per?:number}} LightPlan
 * @typedef {{batch:Object, M:Object, labels:Object, profile:Object, commitBatch:Function, add:Function}} BuildCtx
 * @typedef {{rigging?:Object|null, emitters?:{duty:Object, house:Object}|null,
 *            ambient?:(plan:string)=>Object, overlays?:(labels:Object)=>{dims?:Object, grid?:Object}}} Built
 */

const CAPS = ['rigging', 'counterweights', 'portable', 'duty', 'houseLight', 'layouts'];

/** Проверка трансформируемого зала (caps.layouts). */
function validateLayouts(v, need) {
  const lo = v.layouts;
  need(!!lo === !!v.caps?.layouts, 'caps.layouts не совпадает с наличием layouts');
  if (!lo) return;
  const list = Array.isArray(lo.list) ? lo.list : [];
  need(list.length > 0, 'layouts.list пуст');
  const ids = list.map((l) => l.id);
  need(new Set(ids).size === ids.length, 'повторяются id планировок');
  for (const l of list) need(typeof l.id === 'string' && typeof l.name === 'string' && Number.isInteger(l.rowsMax) && l.rowsMax >= 0, `планировка ${l.id}: id, name, rowsMax ≥ 0`);
  need(ids.includes(lo.default), `layouts.default «${lo.default}» нет в списке`);
  need(lo.shiftStep > 0, 'layouts.shiftStep > 0');
  need((v.layers || []).some((l) => l[0] === 'hall'), "layouts: нет слоя 'hall' (в него движок кладёт зал)");
  for (const k of ['build', 'range', 'seats']) need(typeof lo[k] === 'function', `нет layouts.${k}()`);
  if (lo.steppers !== undefined) need(typeof lo.steppers === 'boolean', 'layouts.steppers должен быть boolean');
  if (lo.animate !== undefined) need(typeof lo.animate === 'function', 'layouts.animate должна быть функцией');
}

/** Проверка модуля площадки. @returns {string[]} список ошибок (пустой — всё в порядке) */
export function validateVenue(v) {
  const err = [];
  const need = (cond, msg) => { if (!cond) err.push(msg); };
  need(v && typeof v === 'object', 'модуль не объект');
  if (!v || typeof v !== 'object') return err;
  need(typeof v.id === 'string' && /^[a-z][a-z0-9-]*$/.test(v.id), `id «${v.id}»: латиница, цифры, дефис`);
  need(typeof v.name === 'string' && v.name.length > 0, 'нет name');
  need(['ready', 'draft'].includes(v.status), `status «${v.status}»: ready | draft`);
  need(v.meta && typeof v.meta.type === 'string', 'нет meta.type');
  need(typeof v.build === 'function', 'нет build(ctx)');
  // возможности
  need(v.caps && typeof v.caps === 'object', 'нет caps');
  for (const k of CAPS) need(typeof v.caps?.[k] === 'boolean', `caps.${k} должен быть true/false`);
  // слои
  const layerKeys = (v.layers || []).map((l) => l[0]);
  need(Array.isArray(v.layers) && v.layers.length > 0, 'нет layers');
  need(new Set(layerKeys).size === layerKeys.length, 'повторяются ключи слоёв');
  need(layerKeys.includes('lights'), "нет обязательного слоя 'lights'");
  need(layerKeys.length <= 30, 'слоёв больше 30 (битовая маска ссылки)');
  // виды
  const views = v.views || {};
  need(Object.keys(views).length > 0, 'нет views');
  need(!!views[v.defaultView], `defaultView «${v.defaultView}» нет среди views`);
  need(views[v.defaultView]?.type === 'persp', 'defaultView должен быть перспективным');
  for (const [k, w] of Object.entries(views)) {
    need(typeof w.name === 'string', `вид ${k}: нет name`);
    if (w.type === 'persp') need(Array.isArray(w.pos) && w.pos.length === 3 && Array.isArray(w.target) && w.target.length === 3, `вид ${k}: pos/target [x,y,d]`);
    else if (w.type === 'ortho') need(['top', 'side'].includes(w.dir) && Array.isArray(w.center) && w.height > 0, `вид ${k}: dir/center/height`);
    else err.push(`вид ${k}: type persp | ortho`);
  }
  // трансформируемый зал
  validateLayouts(v, need);
  // механика
  const rig = v.rigging;
  need(!!rig === !!v.caps?.rigging, 'caps.rigging не совпадает с наличием rigging');
  need(!v.caps?.counterweights || v.caps?.rigging, 'counterweights без rigging');
  if (rig) {
    const ids = rig.list.map((r) => r.id);
    need(new Set(ids).size === ids.length, 'повторяются id механики');
    for (const r of rig.list) {
      need(!!RIG_KINDS[r.kind], `механика ${r.id}: неизвестный вид «${r.kind}» (library/rigKinds.js)`);
      need(r.min <= r.rest && r.rest <= r.max, `механика ${r.id}: rest вне хода`);
    }
  }
  // приборы
  const fx = v.fixtures;
  need(fx && Array.isArray(fx.list), 'нет fixtures.list');
  if (fx && Array.isArray(fx.list)) {
    const nos = fx.list.map((f) => String(f.no));
    need(new Set(nos).size === nos.length, 'повторяются номера приборов');
    for (const f of fx.list) {
      need(!!fx.types?.[f.type], `прибор ${f.no}: тип «${f.type}» нет в справочнике`);
      need(!!(fx.specs?.[f.type] || SPECS[f.type]), `прибор ${f.no}: у типа «${f.type}» нет паспорта (library/specs.js или fixtures.specs)`);
      need(!!fx.groups?.[f.group], `прибор ${f.no}: группа «${f.group}» не описана`);
      const nums = [f.mount?.x, f.mount?.y, f.mount?.d, f.aim?.x, f.aim?.y, f.aim?.d];
      need(nums.every(Number.isFinite), `прибор ${f.no}: mount/aim — конечные числа x, y, d`);
      if (f.mount?.on) need(!!rig && rig.list.some((r) => r.id === f.mount.on) && fx.barDepth?.[f.mount.on] != null, `прибор ${f.no}: висит на «${f.mount.on}», которого нет в механике/barDepth`);
    }
    for (const s of fx.groupSets || []) for (const g of s.groups) need(!!fx.groups?.[g], `набор ${s.id}: группа «${g}» не описана`);
    const inSets = new Set((fx.groupSets || []).flatMap((s) => s.groups));
    for (const g of Object.keys(fx.groups || {})) need(inSets.has(g), `группа «${g}» не входит ни в один набор groupSets (её нельзя включить кнопкой)`);
    need(!!fx.portable === !!v.caps?.portable, 'caps.portable не совпадает с наличием fixtures.portable');
    need(typeof fx.floor?.trace === 'function' && typeof fx.floor?.zone === 'function' && typeof fx.floor?.clip === 'function', 'fixtures.floor: trace/zone/clip');
    need(typeof fx.hangs === 'function' && typeof fx.poolK === 'function', 'fixtures.hangs / poolK');
  }
  // световые планы
  for (const plan of ['full', 'lite']) {
    need(Array.isArray(v.lightPlans?.[plan]), `нет lightPlans.${plan}`);
    for (const g of v.lightPlans?.[plan] || []) for (const m of g.members) need(!!fx?.groups?.[m], `lightPlans.${plan}.${g.id}: группа «${m}» не описана`);
  }
  need(v.exports && typeof v.exports === 'object', 'нет exports (может быть пустым объектом)');
  if (v.texts !== undefined) {
    need(v.texts && typeof v.texts === 'object', 'texts должен быть объектом');
    for (const k of ['rigDrag', 'rigHint', 'layoutHint', 'extraEquipment']) {
      if (v.texts?.[k] !== undefined) need(typeof v.texts[k] === 'string', `texts.${k} должен быть строкой`);
    }
  }
  return err;
}
