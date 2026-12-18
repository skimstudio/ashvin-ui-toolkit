/* Whole screens assembled from the components, for the Patterns pages.
   Each pattern is web component markup; data tables name a spec in TABLES whose cell templates use
   {{field}} placeholders and {{#field}}…{{/field}} sections. The preview fills them in; the code view
   converts everything to the framework picked in the top bar (see convert.js). */
import { esc } from '../../packages/core/index.js';

const j = (v) => JSON.stringify(v).replace(/&/g, '&amp;').replace(/'/g, '&#39;');
const ea = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const TEAM = ['J. Park', 'M. Ruiz', 'Delivery team'];
const NAV_ITEMS = [{ value: 'home', label: 'Home' }, { value: 'dash', label: 'Dashboard' }, { value: 'orders', label: 'Orders' }, { value: 'tasks', label: 'Tasks' }];
const NAV_MORE = [{ value: 'files', label: 'Files' }, { value: 'pa', label: 'Prior auth' }, { value: 'subs', label: 'Subscriptions' }, { value: 'ri', label: 'Referral intelligence' }, { value: 'rent', label: 'Rentals' }];
const nav = (value) => `<ash-top-nav value="${value}" items='${j(NAV_ITEMS)}' more='${j(NAV_MORE)}'></ash-top-nav>`;

const TABLES = {
  orders: {
    columns: [
      { key: 'patient', label: 'Patient', sortable: true, width: '19%', template: '<span style="display:grid;padding-left:13px"><b style="font-weight:600">{{#dot}}<ash-activity-dot hang label="New activity since you last looked"></ash-activity-dot>{{/dot}}{{name}}</b><small style="display:flex;align-items:center;gap:6px;color:var(--ash-muted);font-size:12px"><span>DOB {{dob}}</span>{{#urgent}}<ash-tag tone="urgent">Urgent</ash-tag>{{/urgent}}</small></span>' },
      { key: 'service', label: 'Service', sortable: true },
      { key: 'stage', label: 'Stage', sortable: true, width: '19%', template: '<ash-stage-cell stage="{{stage}}" name="{{stageName}}" time="{{time}}" since="{{since}}" moved-ahead="{{moved}}"></ash-stage-cell>' },
      { key: 'status', label: 'Status', width: '138px', template: '<ash-stage-chits stages="{{stages}}"></ash-stage-chits>' },
      { key: 'insurance', label: 'Insurance', width: '15%', template: '<ash-verify-check status="{{verify}}" label="{{payer}}"></ash-verify-check>' },
      { key: 'age', label: 'Age', sortable: true, width: '76px' },
      { key: 'owner', label: 'Owner', width: '64px', template: '<ash-avatar name="{{owner}}" variant="{{ownerVariant}}"></ash-avatar>' }
    ],
    rows: [
      { id: '6HP1T', name: 'Pruitt, Harold', dob: '05/09/1947', dot: true, urgent: true, service: 'Oxygen concentrator', stage: 'dc', stageName: 'Delivery clearance', time: '2 days', since: 'Nov 13', moved: true,
        stages: [{ id: 'qual', name: 'Qualification', state: 'open', counts: { you: 1 }, time: '6 days' }, { id: 'dc', name: 'Delivery clearance', state: 'current', counts: { rej: 1, wait: 1 }, time: '2 days' }, { id: 'bc', name: 'Billing clearance', state: 'idle' }],
        verify: 'verified', payer: 'Aetna Medicare', age: '7 days', owner: 'M. Ruiz', ownerVariant: 'person' },
      { id: '3SK7D', name: 'Okafor, Sam', dob: '11/22/1958', dot: true, urgent: false, service: 'Hospital bed', stage: 'qual', stageName: 'Qualification', time: '5 days', since: 'Nov 10', moved: false,
        stages: [{ id: 'qual', name: 'Qualification', state: 'current', counts: { you: 2 }, time: '5 days' }, { id: 'dc', name: 'Delivery clearance', state: 'idle' }, { id: 'bc', name: 'Billing clearance', state: 'idle' }],
        verify: 'unverified', payer: 'Humana Gold Plus', age: '5 days', owner: 'J. Park', ownerVariant: 'person' },
      { id: '4C2KQ', name: 'Whitfield, Dana', dob: '02/14/1971', dot: false, urgent: false, service: 'Replacement CPAP', stage: 'bc', stageName: 'Billing clearance', time: '1 day', since: 'Nov 14', moved: false,
        stages: [{ id: 'qual', name: 'Qualification', state: 'done', time: '1 day' }, { id: 'dc', name: 'Delivery clearance', state: 'done', time: '2 days' }, { id: 'bc', name: 'Billing clearance', state: 'current', counts: { run: 1 }, time: '1 day' }],
        verify: 'checking', payer: 'Checking', age: '4 days', owner: 'Ashvin', ownerVariant: 'ashvin' }
    ]
  }
};

const taskColumns = [
  { key: 'status', label: '', width: '44px', template: '<ash-status-icon status="{{status}}" size="sm"></ash-status-icon>' },
  { key: 'task', label: 'Task', sortable: true, template: '<span style="display:grid"><b style="font-weight:600">{{title}}</b><small style="color:var(--ash-muted);font-size:12px">{{why}}</small></span>' },
  { key: 'patient', label: 'Patient', sortable: true, width: '20%' },
  { key: 'age', label: 'Age', sortable: true, width: '80px' },
  { key: 'owner', label: 'Owner', width: '64px', template: `<ash-assignee-picker value="{{owner}}" people='${j(TEAM)}'></ash-assignee-picker>` },
  { key: 'action', label: '', width: '190px', sticky: true, template: `<span style="display:flex;justify-content:flex-end;gap:6px">{{#more}}<ash-split-button label="{{action}}" variant="{{variant}}" items="{{more}}"></ash-split-button>{{/more}}{{^more}}<ash-button size="sm">{{action}}</ash-button>{{/more}}<ash-menu align="end" items='${j([{ label: 'Open order', value: 'open' }, { separator: true }, { heading: 'Remind later' }, { label: 'In 1 day', value: 'r1', hint: 'Nov 16' }, { label: 'In 3 days', value: 'r3', hint: 'Nov 18' }, { separator: true }, { label: 'Close without completing', value: 'close' }])}'></ash-menu></span>` }
];
const task = (id, status, title, why, patient, age, owner, action, more) => ({ id, status, title, why, patient, age, owner, action, variant: status === 'wait' ? 'secondary' : 'primary', more: more || null });
TABLES.attention = {
  columns: taskColumns,
  rows: [
    task('t1', 'rej', 'Prior auth', 'Denied on 2 items', 'Pruitt, Harold', '7 days', 'M. Ruiz', 'Re-request', [{ label: 'Appeal', value: 'appeal' }]),
    task('t2', 'you', 'Documentation gathering', 'Sleep study missing', 'Whitfield, Dana', '4 days', 'J. Park', 'Fax sleep clinic'),
    task('t3', 'you', 'Item selection', 'Pick a mattress size', 'Okafor, Sam', '5 days', '', 'Choose item')
  ]
};
TABLES.waiting = { columns: taskColumns, rows: [task('t4', 'wait', 'Scheduling', 'Patient hasn’t confirmed a window', 'Lopez, Marisol', '3 days', 'Delivery team', 'Resend', [{ label: 'Call patient', value: 'call' }])] };
TABLES.items = {
  columns: [{ key: 'item', label: 'Item' }, { key: 'code', label: 'HCPCS', mono: true }, { key: 'qty', label: 'Qty', align: 'end', width: '56px' }, { key: 'billed', label: 'Billed as', width: '110px' }],
  rows: [{ id: 1, item: 'Oxygen concentrator', code: 'E1390', qty: 1, billed: 'Rental' }, { id: 2, item: 'Portable oxygen tank', code: 'E0431', qty: 1, billed: 'Rental' }]
};

const TASKS = [
  { status: 'done', heading: 'Item selection', reason: 'Items confirmed', meta: 'M. Ruiz · Nov 13' },
  { status: 'rej', heading: 'Prior auth', reason: 'Denied on 2 items (oxygen test older than 30 days, denied Nov 15)', action: 'Re-request', menu: [{ label: 'Appeal', value: 'appeal' }, { label: 'Reject order', value: 'reject', danger: true }], assignee: 'M. Ruiz' },
  { status: 'you', heading: 'Payer rule adjudication', menu: [{ label: 'Decide later', value: 'later' }], assignee: 'J. Park', subtasks: [{ status: 'you', text: 'Oxygen test older than 30 days', action: 'Fax referrer' }, { status: 'you', text: 'Physician notes missing a signature', action: 'Fax referrer' }] },
  { status: 'wait', heading: 'Scheduling', reason: 'Waiting on the patient to confirm a window', meta: 'Texted Nov 15 · Delivery team', assignee: 'Delivery team' },
  { status: 'idle', heading: 'Delivery ticket', reason: 'Not started' }
];
const taskCard = (t) => `<ash-task-card status="${t.status}" heading="${ea(t.heading)}"${t.reason ? ` reason="${ea(t.reason)}"` : ''}${t.meta ? ` meta="${ea(t.meta)}"` : ''}${t.action ? ` action="${ea(t.action)}"` : ''}${t.menu ? ` menu='${j(t.menu)}'` : ''}${t.assignee !== undefined ? ` assignee="${ea(t.assignee)}" people='${j(TEAM)}'` : ''}${t.subtasks ? ` subtasks='${j(t.subtasks)}'` : ''}></ash-task-card>`;

const MARKUP = {
  'orders-row': `
<ash-toolbar>
  <ash-search-field slot="search" grow placeholder="Search patients, orders, referrers"></ash-search-field>
  <ash-segmented-control label="Status" value="all" options='${j([{ value: 'all', label: 'All open', count: 15 }, { value: 'you', label: 'Needs attention', count: 8, tone: 'you' }, { value: 'wait', label: 'Waiting', count: 3, tone: 'wait' }, { value: 'rej', label: 'Failed', count: 1, tone: 'bad' }, { value: 'closed', label: 'Closed', count: 412 }])}'></ash-segmented-control>
  <ash-dropdown slot="end" icon="stages" value="all" default-value="all" options='${j([{ value: 'all', label: 'All stages' }, { value: 'qual', label: 'Qualification', hint: 9 }, { value: 'dc', label: 'Delivery clearance', hint: 5 }, { value: 'bc', label: 'Billing clearance', hint: 1 }])}'></ash-dropdown>
  <ash-filter-panel slot="end" value='${j({ branch: 'Downtown' })}' categories='${j([{ key: 'branch', label: 'Branch', options: [{ value: 'Downtown', label: 'Downtown', count: 9 }, { value: 'Eastside', label: 'Eastside', count: 6 }] }, { key: 'service', label: 'Service', multi: true, options: [{ value: 'o2', label: 'Oxygen', count: 5 }, { value: 'bed', label: 'Hospital bed', count: 4 }, { value: 'cpap', label: 'CPAP', count: 6 }] }])}'></ash-filter-panel>
</ash-toolbar>
<div style="padding:0 20px;background:#fff"><ash-filter-chips chips='${j([{ key: 'branch', label: 'Branch', value: 'Downtown' }])}'></ash-filter-chips></div>
<div style="padding:8px 8px 14px;background:#fff">
  <ash-data-table data-table="orders" label="Orders" selectable sort-key="age" sort-dir="desc" selected='["3SK7D"]'></ash-data-table>
</div>`,
  'order-page': `
${nav('orders')}
<ash-page-header heading="Pruitt, Harold" back="Back to Orders" status='${j({ label: 'Failed', tone: 'failed' })}' subtitle="DOB 05/09/1947 · Oxygen concentrator · Aetna Medicare" fields='${j([{ label: 'Referred by', value: 'Valley Pulmonary' }, { label: 'Order', value: '6HP1T', copy: true }, { label: 'Age', value: '7 days' }, { label: 'Waiting on', value: 'M. Ruiz' }])}'>
  <ash-menu slot="actions" label="Actions" align="end" items='${j([{ label: 'Assign to me', value: 'me' }, { label: 'Move to stage', value: 'move' }, { separator: true }, { label: 'Cancel order', value: 'cancel', danger: true }])}'></ash-menu>
  <ash-panel-tools slot="actions"></ash-panel-tools>
</ash-page-header>
<div class="pat-cols">
  <div class="pat-stack">
    <ash-side-card heading="Insurance" icon="shield" chip='${j({ label: 'Verified', tone: 'done' })}' summary="Aetna Medicare · DME covered">
      <ash-key-value-list items='${j([{ label: 'Payer', value: 'Aetna Medicare' }, { label: 'Member ID', value: 'MCD 0048 2193', mono: true }, { label: 'DME', value: 'Covered' }, { label: 'Prior auth', value: 'Required' }])}'></ash-key-value-list>
    </ash-side-card>
    <ash-side-card heading="Documents" icon="document" count="4">
      <ash-segmented-control fill size="sm" value="req" options='${j([{ value: 'req', label: 'Required' }, { value: 'rq', label: 'Requests' }, { value: 'other', label: 'Other', count: 2 }])}'></ash-segmented-control>
      <ash-document-list items='${j([{ icon: 'rx', title: 'Prescription', meta: 'Referral fax · p. 2', state: 'done' }, { icon: 'file', title: 'Discharge summary', meta: 'Referral fax · p. 3–6', state: 'done' }, { icon: 'clipboard', title: 'Physician notes', meta: 'Referral fax · p. 7–9', state: 'done' }, { icon: 'history', title: 'Order history', meta: 'From your ERP', state: 'missing' }])}'></ash-document-list>
    </ash-side-card>
    <ash-side-card heading="Prescription" icon="rx" collapsed summary="Dr. Lena Ortiz · signed Nov 6"></ash-side-card>
  </div>
  <div class="pat-stage">
    <ash-stage-tabs value="dc" stages='${j([{ id: 'qual', name: 'Qualification', time: '6 days', since: 'Nov 9', counts: { you: 1 } }, { id: 'dc', name: 'Delivery clearance', time: '2 days', since: 'Nov 13', counts: { rej: 1, you: 1, wait: 1 } }, { id: 'bc', name: 'Billing clearance', state: 'idle' }])}'></ash-stage-tabs>
    <div class="pat-stage__body">
      <ash-section-card heading="Tasks" count="1/5" count-tone="bad">
        ${TASKS.map(taskCard).join('\n        ')}
      </ash-section-card>
      <ash-section-card heading="Items" count="2">
        <ash-data-table data-table="items"></ash-data-table>
      </ash-section-card>
    </div>
  </div>
  <div class="pat-stack">
    <ash-side-card heading="Activity" icon="pulse">
      <ash-activity-feed items='${j([{ kind: 'check', date: 'Nov 8', stage: 'Qualification', actor: 'Ashvin', text: 'verified prescriber', chips: ['NPPES', 'PECOS'] }, { kind: 'status', date: 'Nov 9', stage: 'Qualification', actor: 'Ashvin', text: 'updated status to', statusChip: 'Qualified' }, { kind: 'event', date: 'Nov 15', stage: 'Delivery clearance', text: 'Aetna denied the prior auth' }, { kind: 'note', date: 'Nov 15', author: 'M. Ruiz', comment: 'Calling the clinic for a new oxygen test before we appeal.' }])}'></ash-activity-feed>
      <ash-comment-box></ash-comment-box>
    </ash-side-card>
  </div>
</div>`,
  'tasks-screen': `
${nav('tasks')}
<ash-page-header heading="Tasks" subtitle="23 open across 14 orders"><ash-panel-tools slot="actions" right-open="false"></ash-panel-tools></ash-page-header>
<ash-toolbar>
  <ash-search-field slot="search" grow placeholder="Search tasks"></ash-search-field>
  <ash-segmented-control value="all" options='${j([{ value: 'mine', label: 'My work', count: 8 }, { value: 'un', label: 'Unassigned', count: 3 }, { value: 'all', label: 'All open', count: 23 }, { value: 'rem', label: 'Reminded', count: 2 }, { value: 'done', label: 'Completed', count: 16 }])}'></ash-segmented-control>
  <ash-dropdown slot="end" icon="group" prefix="Group by: " heading="Group rows by" value="status" default-value="none" options='${j([{ value: 'none', label: 'None' }, { value: 'status', label: 'Status' }, { value: 'type', label: 'Task type' }, { value: 'as', label: 'Owner' }])}'></ash-dropdown>
  <ash-filter-panel slot="end" categories='${j([{ key: 'type', label: 'Task type', multi: true, searchable: true, options: [{ value: 'docs', label: 'Documentation gathering', count: 4 }, { value: 'pa', label: 'Prior auth', count: 2 }, { value: 'sched', label: 'Scheduling', count: 2 }] }, { key: 'src', label: 'Referral source', searchable: true, options: [{ value: 'vp', label: 'Valley Pulmonary', count: 3 }, { value: 'lsc', label: 'Lakeside Sleep Clinic', count: 2 }] }])}'></ash-filter-panel>
</ash-toolbar>
<div class="pat-tasks">
  <div class="pat-stack">
    <ash-section-card heading="Needs attention" count="3" count-tone="bad" collapsible>
      <ash-data-table data-table="attention" selectable label="Needs attention"></ash-data-table>
    </ash-section-card>
    <ash-section-card heading="Waiting" count="1" count-tone="wait" collapsible>
      <ash-data-table data-table="waiting" selectable label="Waiting"></ash-data-table>
    </ash-section-card>
    <ash-section-card heading="In progress" count="6" collapsible collapsed></ash-section-card>
  </div>
  <ash-collapsed-rail items='${j([{ icon: 'people', label: 'Team workload' }, { icon: 'check-circle', label: 'Recent completions' }, { icon: 'history-alt', label: 'Task activity' }])}'></ash-collapsed-rail>
</div>`,
  'edit-item': `
<div style="padding:16px">
  <ash-dialog open inline width="600" heading="Edit item" context="Pruitt, Harold · Oxygen concentrator · 6HP1T" note="1 change">
    <ash-dialog-section label="Item">
      <ash-field label="Name"><ash-input value="Oxygen concentrator"></ash-input></ash-field>
      <ash-field label="Brand" optional><ash-input value="Inogen"></ash-input></ash-field>
      <ash-field label="SKU"><ash-input value="NMS-30110" mono></ash-input></ash-field>
    </ash-dialog-section>
    <ash-dialog-section label="Quantity and billing" aside="Payer allows 1. The extra may not be reimbursed." aside-warn>
      <ash-field label="Quantity" error="Payer allows 1"><ash-input type="number" value="2" invalid></ash-input></ash-field>
      <ash-field label="HCPCS code"><ash-select value="E1390" options='${j([{ value: 'E1390', label: 'E1390 · Oxygen concentrator' }, { value: 'E1392', label: 'E1392 · Portable concentrator' }])}'></ash-select></ash-field>
      <ash-field label="Billed as"><ash-select value="rental" options='${j([{ value: 'rental', label: 'Rental' }, { value: 'purchase', label: 'Purchase' }])}'></ash-select></ash-field>
    </ash-dialog-section>
    <ash-button slot="footer" variant="secondary" size="lg">Cancel</ash-button>
    <ash-button slot="footer" size="lg">Save changes</ash-button>
  </ash-dialog>
</div>`
};

/** Fills a cell template for one row: {{field}} → the value (escaped), sections kept or dropped. */
function fill(template, row) {
  return template
    .replace(/\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, f, body) => (row[f] ? body : ''))
    .replace(/\{\{\^(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, f, body) => (row[f] ? '' : body))
    .replace(/\{\{(\w+)\}\}/g, (_, f) => esc(typeof row[f] === 'object' && row[f] !== null ? JSON.stringify(row[f]) : String(row[f] ?? '')));
}

/** Web component markup for the preview and the Web Components code view: tables get their rows inline. */
export function patternHtml(id) {
  const markup = MARKUP[id] || MARKUP['orders-row'];
  return markup.replace(/<ash-data-table data-table="(\w+)"/g, (_, name) => {
    const t = TABLES[name];
    const cols = t.columns.map(({ template, ...c }) => (template ? { ...c, html: true } : c));
    const rows = t.rows.map((r) => {
      const out = { id: r.id };
      for (const c of t.columns) out[c.key] = c.template ? fill(c.template, r) : r[c.key];
      return out;
    });
    return `<ash-data-table columns='${j(cols)}' rows='${j(rows)}'`;
  }).trim();
}

/** The neutral spec, for converting to React, Vue or Svelte. */
export function patternSpec(id) {
  return { markup: (MARKUP[id] || MARKUP['orders-row']).trim(), tables: TABLES };
}
