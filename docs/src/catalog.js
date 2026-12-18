/* The component catalog: one entry per component, shared by the docs site.
   Each entry lists the public API (the same in all four packages), the events and slots,
   and the stories shown in the docs. Prop names are camelCase; web components take them
   as kebab-case attributes (JSON for arrays and objects) or as properties. */

const STAGES = [
  { id: 'qual', name: 'Qualification', state: 'done', time: '6 days' },
  { id: 'dc', name: 'Delivery clearance', state: 'current', counts: { you: 1, wait: 1 }, time: '2 days' },
  { id: 'bc', name: 'Billing clearance', state: 'idle' }
];
const TEAM = ['J. Park', 'M. Ruiz', 'Delivery team'];

export const CATEGORIES = [
  ['actions', 'Actions'],
  ['forms', 'Forms'],
  ['status', 'Status and badges'],
  ['data', 'Data display'],
  ['layout', 'Layout and navigation'],
  ['overlays', 'Overlays']
];

export const COMPONENTS = [
  /* ---------------- Actions ---------------- */
  {
    id: 'button', name: 'Button', tag: 'ash-button', category: 'actions',
    description: 'The main way to act. Primary is the filled teal button for the one thing to do next; secondary is the outlined button for everything else; link is for quiet inline actions such as Clear or Decide later; danger is for Reject and other destructive choices.',
    usedIn: ['Task actions on the order page and the Tasks table', 'Dialog footers', 'Attach and Download all in Documents', 'Clear all in Filters'],
    props: [
      { name: 'variant', type: 'enum', options: ['primary', 'secondary', 'link', 'danger'], default: 'primary', desc: 'Visual weight.' },
      { name: 'size', type: 'enum', options: ['sm', 'md', 'lg'], default: 'md', desc: '28px in tables and task rows, 32px in toolbars, 36px in dialogs.' },
      { name: 'icon', type: 'icon', default: '', desc: 'Optional leading icon name.' },
      { name: 'disabled', type: 'boolean', default: false, desc: 'Fades the button and blocks clicks.' },
      { name: 'type', type: 'enum', options: ['button', 'submit', 'reset'], default: 'button', desc: 'Native button type.' }
    ],
    events: [['click', 'Native click.']],
    slots: [['default', 'The label.']],
    stories: [
      { name: 'Primary', args: { variant: 'primary' }, slot: 'Fax referrer' },
      { name: 'Secondary', args: { variant: 'secondary' }, slot: 'Cancel' },
      { name: 'With icon', args: { variant: 'secondary', size: 'sm', icon: 'paperclip' }, slot: 'Attach' },
      { name: 'Link', args: { variant: 'link' }, slot: 'Decide later' },
      { name: 'Danger', args: { variant: 'danger' }, slot: 'Reject order' },
      { name: 'Dialog size, disabled', args: { size: 'lg', disabled: true }, slot: 'Save changes' }
    ]
  },
  {
    id: 'icon-button', name: 'IconButton', tag: 'ash-icon-button', category: 'actions',
    description: 'A square button with only an icon, for Back, Edit, panel tools and similar. Always give it a label; it becomes the accessible name and the tooltip.',
    usedIn: ['Back to Orders in the page header', 'Panel tools (expand all, collapse panels)', 'Edit on item rows'],
    props: [
      { name: 'icon', type: 'icon', default: 'pencil', desc: 'Icon name.' },
      { name: 'label', type: 'string', default: 'Edit', desc: 'Accessible name and tooltip. Required.' },
      { name: 'variant', type: 'enum', options: ['outline', 'ghost'], default: 'outline', desc: 'Outline has a border; ghost has none until hover.' },
      { name: 'size', type: 'enum', options: ['sm', 'md'], default: 'md', desc: '28px or 32px.' },
      { name: 'pressed', type: 'boolean', default: false, desc: 'Shows a toggled-on state.' }
    ],
    events: [['click', 'Native click.']],
    slots: [],
    stories: [
      { name: 'Back', args: { icon: 'chevron-left', label: 'Back to Orders' } },
      { name: 'Ghost panel tool', args: { icon: 'panel-right', label: 'Collapse right panel', variant: 'ghost' } },
      { name: 'Pressed', args: { icon: 'expand-all', label: 'Expand all cards', variant: 'ghost', pressed: true } }
    ]
  },
  {
    id: 'split-button', name: 'SplitButton', tag: 'ash-split-button', category: 'actions',
    description: 'A task\'s main action with its other actions behind a chevron. The label always names the whole action ("Fax referrer", not "Fax"). Without a main action, use a Menu with the dots trigger instead.',
    usedIn: ['Task cards on the order page', 'The action column of the Tasks table'],
    props: [
      { name: 'label', type: 'string', default: 'Re-request', desc: 'The main action.' },
      { name: 'variant', type: 'enum', options: ['primary', 'secondary'], default: 'primary', desc: 'Primary when it needs you; secondary when it is waiting.' },
      { name: 'size', type: 'enum', options: ['sm', 'md'], default: 'sm', desc: 'Height.' },
      { name: 'items', type: 'json', default: [{ label: 'Appeal', value: 'appeal' }, { label: 'Reject order', value: 'reject', danger: true }], desc: 'Menu items: { label, value, hint?, danger?, heading?, separator? }.' },
      { name: 'menuLabel', type: 'string', default: 'More actions', desc: 'Accessible name for the chevron.' }
    ],
    events: [['action', 'The main button was pressed.'], ['select', 'A menu item was chosen. detail: { value }']],
    slots: [],
    stories: [
      { name: 'Primary', args: {} },
      { name: 'Secondary', args: { label: 'Resend', variant: 'secondary', items: [{ label: 'Open order', value: 'open' }, { separator: true }, { heading: 'Remind later' }, { label: 'In 3 days', value: 'r3', hint: 'Nov 18' }] } }
    ]
  },
  {
    id: 'menu', name: 'Menu', tag: 'ash-menu', category: 'actions',
    description: 'A popover list of actions or choices, opened from any trigger. Supports headings, separators, hints on the right, a selected state and destructive items. Closes on Escape or a click outside.',
    usedIn: ['More in the top navigation', 'Row menus in the Tasks table (Open order, Remind later, Close without completing)', 'Group by', 'Actions in the page header'],
    props: [
      { name: 'items', type: 'json', default: [{ label: 'Open order', value: 'open' }, { separator: true }, { heading: 'Remind later' }, { label: 'In 1 day', value: 'r1', hint: 'Nov 16' }, { label: 'In 3 days', value: 'r3', hint: 'Nov 18' }, { separator: true }, { heading: 'Close without completing' }, { label: 'Duplicate task', value: 'dup' }], desc: 'Items: { label, value, hint?, selected?, danger?, heading?, separator? }.' },
      { name: 'label', type: 'string', default: '', desc: 'Text for the built-in trigger. Empty shows the dots icon.' },
      { name: 'triggerIcon', type: 'icon', default: 'dots', desc: 'Icon for the built-in trigger when there is no label.' },
      { name: 'align', type: 'enum', options: ['start', 'end'], default: 'start', desc: 'Which edge the panel lines up with.' },
      { name: 'open', type: 'boolean', default: false, desc: 'Controlled open state.' }
    ],
    events: [['select', 'detail: { value }'], ['openChange', 'detail: { open }']],
    slots: [['trigger', 'Replaces the built-in trigger button.']],
    stories: [
      { name: 'Row menu', args: {} },
      { name: 'Text trigger', args: { label: 'Actions', align: 'start', items: [{ label: 'Assign to me', value: 'me' }, { label: 'Move to stage', value: 'move' }, { separator: true }, { label: 'Cancel order', value: 'cancel', danger: true }] } },
      { name: 'Selected item', args: { label: 'Group by: Status', items: [{ heading: 'Group rows by' }, { label: 'None', value: 'none' }, { label: 'Status', value: 'status', selected: true }, { label: 'Task type', value: 'type' }, { label: 'Owner', value: 'as' }] } }
    ]
  },
  {
    id: 'copy-button', name: 'CopyButton', tag: 'ash-copy-button', category: 'actions',
    description: 'Shows a value in mono type with a copy icon. Clicking copies it and confirms with a check.',
    usedIn: ['Order ID in the page header'],
    props: [
      { name: 'value', type: 'string', default: '6HP1T', desc: 'Text to show and copy.' },
      { name: 'label', type: 'string', default: 'Copy order ID', desc: 'Accessible name.' }
    ],
    events: [['copy', 'detail: { value }']],
    slots: [],
    stories: [{ name: 'Order ID', args: {} }]
  },
  {
    id: 'drag-handle', name: 'DragHandle', tag: 'ash-drag-handle', category: 'actions',
    description: 'The six-dot grip for moving cards between columns. Keyboard users move with Alt and the arrow keys, which fire the move event.',
    usedIn: ['Side card headers', 'The stage card and Tasks card toolbars'],
    props: [{ name: 'label', type: 'string', default: 'Drag to move this card', desc: 'Accessible name.' }],
    events: [['move', 'detail: { direction: "left" | "right" | "up" | "down" }']],
    slots: [],
    stories: [{ name: 'Grip', args: {} }]
  },

  /* ---------------- Forms ---------------- */
  {
    id: 'search-field', name: 'SearchField', tag: 'ash-search-field', category: 'forms',
    description: 'Search box with an icon. In toolbars it comes first and grows to fill the free space.',
    usedIn: ['Orders toolbar', 'Tasks toolbar', 'Searching inside the Filters panel'],
    props: [
      { name: 'value', type: 'string', default: '', desc: 'Current text.' },
      { name: 'placeholder', type: 'string', default: 'Search', desc: 'Placeholder.' },
      { name: 'label', type: 'string', default: 'Search', desc: 'Accessible name.' },
      { name: 'grow', type: 'boolean', default: false, desc: 'Fill the free space in a flex row.' }
    ],
    events: [['input', 'detail: { value } on every keystroke']],
    slots: [],
    stories: [{ name: 'Default', args: { placeholder: 'Search tasks' } }, { name: 'Grows', args: { grow: true, placeholder: 'Search' } }]
  },
  {
    id: 'dropdown', name: 'Dropdown', tag: 'ash-dropdown', category: 'forms',
    description: 'A toolbar control that picks one option from a menu. Highlights when it holds a non-default choice.',
    usedIn: ['All stages on Orders', 'All activity in the Activity card', 'Group by on Tasks'],
    props: [
      { name: 'options', type: 'json', default: [{ value: 'all', label: 'All stages' }, { value: 'qual', label: 'Qualification', hint: '9' }, { value: 'dc', label: 'Delivery clearance', hint: '5' }, { value: 'bc', label: 'Billing clearance', hint: '1' }], desc: 'Options: { value, label, hint? }.' },
      { name: 'value', type: 'string', default: 'all', desc: 'Selected value.' },
      { name: 'icon', type: 'icon', default: 'stages', desc: 'Leading icon.' },
      { name: 'prefix', type: 'string', default: '', desc: 'Text before the selected label, such as "Group by: ".' },
      { name: 'defaultValue', type: 'string', default: 'all', desc: 'When value differs from this, the control is highlighted.' },
      { name: 'heading', type: 'string', default: '', desc: 'Optional heading at the top of the menu.' }
    ],
    events: [['change', 'detail: { value }']],
    slots: [],
    stories: [
      { name: 'Stage filter', args: {} },
      { name: 'Group by', args: { icon: 'group', prefix: 'Group by: ', heading: 'Group rows by', value: 'status', defaultValue: 'none', options: [{ value: 'none', label: 'None' }, { value: 'status', label: 'Status' }, { value: 'type', label: 'Task type' }, { value: 'stage', label: 'Stage' }, { value: 'src', label: 'Referral source' }, { value: 'as', label: 'Owner' }] } }
    ]
  },
  {
    id: 'field', name: 'Field', tag: 'ash-field', category: 'forms',
    description: 'Label, control, and a hint or error underneath. Wraps any input.',
    usedIn: ['Every dialog form: Edit item, Set delivery date, Edit insurance'],
    props: [
      { name: 'label', type: 'string', default: 'Delivery date', desc: 'Label above the control.' },
      { name: 'hint', type: 'string', default: 'The patient is discharged Nov 20.', desc: 'Helper text.' },
      { name: 'error', type: 'string', default: '', desc: 'Error text; replaces the hint.' },
      { name: 'optional', type: 'boolean', default: false, desc: 'Adds "(optional)" to the label.' }
    ],
    events: [],
    slots: [['default', 'The control.']],
    stories: [
      { name: 'With hint', args: {}, slot: '<ash-input type="date" value="2026-11-20"></ash-input>', fw: { react: '<Input type="date" value="2026-11-20" />', vue: '<AshInput type="date" model-value="2026-11-20" />' } },
      { name: 'With error', args: { label: 'Quantity', hint: '', error: 'Payer allows 1. The extra may not be reimbursed.' }, slot: '<ash-input type="number" value="3" invalid></ash-input>', fw: { react: '<Input type="number" value="3" invalid />', vue: '<AshInput type="number" model-value="3" invalid />' } }
    ]
  },
  {
    id: 'input', name: 'Input', tag: 'ash-input', category: 'forms',
    description: 'Single-line text, number, date or email input in the dialog style.',
    usedIn: ['Edit item (name, brand, SKU, quantity)', 'Set delivery date', 'Edit insurance'],
    props: [
      { name: 'value', type: 'string', default: 'Oxygen concentrator', desc: 'Value. In Vue use v-model.' },
      { name: 'type', type: 'enum', options: ['text', 'number', 'date', 'email', 'tel'], default: 'text', desc: 'Input type.' },
      { name: 'placeholder', type: 'string', default: '', desc: 'Placeholder.' },
      { name: 'mono', type: 'boolean', default: false, desc: 'Mono type for codes such as SKUs.' },
      { name: 'invalid', type: 'boolean', default: false, desc: 'Red border.' },
      { name: 'disabled', type: 'boolean', default: false, desc: 'Disabled.' },
      { name: 'label', type: 'string', default: '', desc: 'Accessible name when there is no Field around it.' }
    ],
    events: [['input', 'detail: { value }'], ['change', 'detail: { value }']],
    slots: [],
    stories: [{ name: 'Text', args: {} }, { name: 'Mono', args: { value: 'NMS-30110', mono: true } }, { name: 'Invalid', args: { type: 'number', value: '3', invalid: true } }]
  },
  {
    id: 'textarea', name: 'Textarea', tag: 'ash-textarea', category: 'forms',
    description: 'Multi-line input for notes, such as the note to the provider on a fax.',
    usedIn: ['Fax referrer', 'Appeal'],
    props: [
      { name: 'value', type: 'string', default: '', desc: 'Value.' },
      { name: 'placeholder', type: 'string', default: 'Add a note for the provider', desc: 'Placeholder.' },
      { name: 'rows', type: 'number', default: 3, desc: 'Visible rows.' },
      { name: 'label', type: 'string', default: '', desc: 'Accessible name when there is no Field around it.' }
    ],
    events: [['input', 'detail: { value }']],
    slots: [],
    stories: [{ name: 'Default', args: {} }]
  },
  {
    id: 'select', name: 'Select', tag: 'ash-select', category: 'forms',
    description: 'Native select in the dialog style, for choices inside forms. In toolbars use Dropdown.',
    usedIn: ['HCPCS code and Billed as in Edit item', 'Payer in Edit insurance'],
    props: [
      { name: 'options', type: 'json', default: [{ value: 'rental', label: 'Rental' }, { value: 'purchase', label: 'Purchase' }], desc: 'Options: { value, label }.' },
      { name: 'value', type: 'string', default: 'rental', desc: 'Selected value.' },
      { name: 'label', type: 'string', default: '', desc: 'Accessible name when there is no Field around it.' },
      { name: 'disabled', type: 'boolean', default: false, desc: 'Disabled.' }
    ],
    events: [['change', 'detail: { value }']],
    slots: [],
    stories: [{ name: 'Billed as', args: {} }]
  },
  {
    id: 'checkbox', name: 'Checkbox', tag: 'ash-checkbox', category: 'forms',
    description: 'Checkbox with optional label. The indeterminate state shows when some, not all, rows are selected.',
    usedIn: ['Row selection in Orders and Tasks', 'Items to ask for in Fax referrer and Appeal'],
    props: [
      { name: 'checked', type: 'boolean', default: true, desc: 'Checked.' },
      { name: 'indeterminate', type: 'boolean', default: false, desc: 'Partly selected.' },
      { name: 'label', type: 'string', default: 'Updated oxygen test', desc: 'Visible label. Leave empty and set ariaLabel for a bare box.' },
      { name: 'ariaLabel', type: 'string', default: '', desc: 'Accessible name for a box without a visible label.' },
      { name: 'disabled', type: 'boolean', default: false, desc: 'Disabled.' }
    ],
    events: [['change', 'detail: { checked }']],
    slots: [],
    stories: [{ name: 'Checked', args: {} }, { name: 'Indeterminate', args: { label: '', ariaLabel: 'Select all', checked: false, indeterminate: true } }, { name: 'Unchecked', args: { checked: false, label: 'Physician notes' } }]
  },
  {
    id: 'segmented-control', name: 'SegmentedControl', tag: 'ash-segmented-control', category: 'forms',
    description: 'A row of mutually exclusive tabs with optional counts. Counts can carry a status tone.',
    usedIn: ['Status tabs on Orders (All open, Needs attention, Waiting...)', 'Scope tabs on Tasks (My work, Unassigned...)', 'Required, Requests, Other in Documents'],
    props: [
      { name: 'options', type: 'json', default: [{ value: 'all', label: 'All open', count: 15 }, { value: 'you', label: 'Needs attention', count: 8, tone: 'you' }, { value: 'wait', label: 'Waiting', count: 3, tone: 'wait' }, { value: 'run', label: 'In progress', count: 3, tone: 'run' }, { value: 'rej', label: 'Failed', count: 1, tone: 'bad' }, { value: 'closed', label: 'Closed', count: 412 }], desc: 'Options: { value, label, count?, tone? }.' },
      { name: 'value', type: 'string', default: 'all', desc: 'Selected value.' },
      { name: 'size', type: 'enum', options: ['sm', 'md'], default: 'md', desc: 'Height.' },
      { name: 'fill', type: 'boolean', default: false, desc: 'Stretch to the container width with equal tabs.' },
      { name: 'label', type: 'string', default: 'Status', desc: 'Accessible group name.' }
    ],
    events: [['change', 'detail: { value }']],
    slots: [],
    stories: [{ name: 'Status tabs', args: {} }, { name: 'Documents', args: { fill: true, size: 'sm', value: 'req', label: 'Documents', options: [{ value: 'req', label: 'Required' }, { value: 'rq', label: 'Requests' }, { value: 'other', label: 'Other', count: 2 }] } }]
  },
  {
    id: 'comment-box', name: 'CommentBox', tag: 'ash-comment-box', category: 'forms',
    description: 'One-line comment input with a round send button, pinned under the activity feed.',
    usedIn: ['Bottom of the Activity card'],
    props: [{ name: 'placeholder', type: 'string', default: 'Add a comment', desc: 'Placeholder.' }],
    events: [['submit', 'detail: { value }. The box clears itself after sending.']],
    slots: [],
    stories: [{ name: 'Default', args: {} }]
  },

  /* ---------------- Status and badges ---------------- */
  {
    id: 'chip', name: 'Chip', tag: 'ash-chip', category: 'status',
    description: 'A rounded label for a state. Failed is the only solid chip, so it stands out in a header.',
    usedIn: ['Verified next to Insurance', 'Complete in Recent completions', 'Failed or Needs attention beside the patient name', 'NPPES and PECOS checks in Activity'],
    props: [
      { name: 'tone', type: 'enum', options: ['neutral', 'done', 'you', 'wait', 'run', 'warn', 'failed'], default: 'done', desc: 'Color.' },
      { name: 'icon', type: 'icon', default: '', desc: 'Optional leading icon, such as check-sm.' }
    ],
    events: [], slots: [['default', 'Text.']],
    stories: [{ name: 'Verified', args: {}, slot: 'Verified' }, { name: 'Failed', args: { tone: 'failed' }, slot: 'Failed' }, { name: 'Check', args: { icon: 'check-sm' }, slot: 'NPPES' }, { name: 'Waiting', args: { tone: 'wait' }, slot: 'Waiting' }]
  },
  {
    id: 'count', name: 'Count', tag: 'ash-count', category: 'status',
    description: 'A small number pill. Soft counts sit beside labels; solid counts sit before a status word in stage tabs.',
    usedIn: ['Tab counts', 'Section headings (TASKS 1/6)', 'Stage tab status lines (1 Needs attention)'],
    props: [
      { name: 'value', type: 'string', default: '1/6', desc: 'The number or fraction.' },
      { name: 'tone', type: 'enum', options: ['neutral', 'bad', 'you', 'wait', 'run', 'done', 'rej'], default: 'bad', desc: 'Color.' },
      { name: 'solid', type: 'boolean', default: false, desc: 'Filled circle style.' }
    ],
    events: [], slots: [],
    stories: [{ name: 'Fraction', args: {} }, { name: 'Neutral', args: { value: '412', tone: 'neutral' } }, { name: 'Solid', args: { value: '1', tone: 'wait', solid: true } }]
  },
  {
    id: 'tag', name: 'Tag', tag: 'ash-tag', category: 'status',
    description: 'Small descriptor attached to a name or title.',
    usedIn: ['Urgent under a patient name', 'Reopened and Doesn\'t block on tasks', 'Returns Nov 18 on reminded tasks'],
    props: [{ name: 'tone', type: 'enum', options: ['neutral', 'urgent', 'reminder'], default: 'urgent', desc: 'Color.' }],
    events: [], slots: [['default', 'Text.']],
    stories: [{ name: 'Urgent', args: {}, slot: 'Urgent' }, { name: 'Neutral', args: { tone: 'neutral' }, slot: 'Doesn\'t block' }, { name: 'Reminder', args: { tone: 'reminder' }, slot: 'Returns Nov 18' }]
  },
  {
    id: 'status-icon', name: 'StatusIcon', tag: 'ash-status-icon', category: 'status',
    description: 'The rounded square at the start of every task. Its color and glyph carry the task state.',
    usedIn: ['Task cards', 'Tasks table', 'Sub-tasks', 'The Stages popover'],
    props: [
      { name: 'status', type: 'enum', options: ['you', 'rej', 'wait', 'run', 'done', 'idle'], default: 'you', desc: 'you = needs attention, rej = failed, wait = waiting, run = Ashvin is working on it, done, idle = not started.' },
      { name: 'size', type: 'enum', options: ['sm', 'md', 'lg'], default: 'lg', desc: '20, 28 or 32px.' },
      { name: 'label', type: 'string', default: '', desc: 'Accessible name. Defaults to the status name.' }
    ],
    events: [], slots: [],
    stories: [{ name: 'Needs attention', args: {} }, { name: 'Failed', args: { status: 'rej' } }, { name: 'Waiting', args: { status: 'wait' } }, { name: 'In progress', args: { status: 'run' } }, { name: 'Complete', args: { status: 'done' } }, { name: 'Not started', args: { status: 'idle' } }]
  },
  {
    id: 'stage-icon', name: 'StageIcon', tag: 'ash-stage-icon', category: 'status',
    description: 'The icon for each stage. Used everywhere a stage appears, including the Status chits.',
    usedIn: ['Stage column', 'Status chits', 'Stage filter', 'Group cards by stage'],
    props: [
      { name: 'stage', type: 'enum', options: ['qual', 'dc', 'bc', 'done'], default: 'dc', desc: 'Qualification, Delivery clearance, Billing clearance, Complete.' },
      { name: 'boxed', type: 'boolean', default: false, desc: 'Puts the icon in a small bordered square.' }
    ],
    events: [], slots: [],
    stories: [{ name: 'Delivery clearance', args: {} }, { name: 'Boxed', args: { stage: 'qual', boxed: true } }]
  },
  {
    id: 'icon', name: 'Icon', tag: 'ash-icon', category: 'status',
    description: 'Any icon from @ashvin-ui/icons. Icons draw in the current text color.',
    usedIn: ['Everywhere'],
    props: [{ name: 'name', type: 'icon', default: 'clock', desc: 'Icon name.' }, { name: 'size', type: 'number', default: 16, desc: 'Pixel size.' }, { name: 'label', type: 'string', default: '', desc: 'Accessible name. Empty hides it from screen readers.' }],
    events: [], slots: [],
    stories: [{ name: 'Clock', args: {} }]
  },
  {
    id: 'avatar', name: 'Avatar', tag: 'ash-avatar', category: 'status',
    description: 'Initials in a circle. Unassigned shows a dashed ring; Ashvin is filled teal.',
    usedIn: ['Owner column', 'Managed by in the header', 'Team workload', 'Comments'],
    props: [
      { name: 'name', type: 'string', default: 'M. Ruiz', desc: 'Full name; initials are derived from it.' },
      { name: 'variant', type: 'enum', options: ['person', 'unassigned', 'ashvin'], default: 'person', desc: 'Style.' },
      { name: 'size', type: 'enum', options: ['sm', 'md'], default: 'sm', desc: '22 or 28px.' }
    ],
    events: [], slots: [],
    stories: [{ name: 'Person', args: {} }, { name: 'Unassigned', args: { name: '', variant: 'unassigned', size: 'md' } }, { name: 'Ashvin', args: { name: 'Ashvin', variant: 'ashvin', size: 'md' } }]
  },
  {
    id: 'activity-dot', name: 'ActivityDot', tag: 'ash-activity-dot', category: 'status',
    description: 'A small teal dot that marks new activity. With hang, it sits in the gutter before a name so names stay aligned.',
    usedIn: ['Patient names on Orders'],
    props: [{ name: 'label', type: 'string', default: 'New activity since you last looked', desc: 'Tooltip and accessible name.' }, { name: 'hang', type: 'boolean', default: false, desc: 'Hang in the 13px gutter to the left.' }],
    events: [], slots: [],
    stories: [{ name: 'Dot', args: {} }]
  },
  {
    id: 'tooltip', name: 'Tooltip', tag: 'ash-tooltip', category: 'status',
    description: 'Dark bubble shown on hover and focus. For text that explains, not for essential information.',
    usedIn: ['Moved ahead', 'Time in stage', 'Owner avatars', 'Activity dot'],
    props: [{ name: 'text', type: 'string', default: 'In this stage 2 days, since Nov 13', desc: 'Tooltip text.' }, { name: 'placement', type: 'enum', options: ['top', 'bottom'], default: 'top', desc: 'Where the bubble appears.' }],
    events: [], slots: [['default', 'The element the tooltip describes.']],
    stories: [{ name: 'On text', args: {}, slot: '<ash-time-in-stage value="2 days"></ash-time-in-stage>', fw: { react: '<TimeInStage value="2 days" />', vue: '<AshTimeInStage value="2 days" />' } }]
  },
  {
    id: 'verify-check', name: 'VerifyCheck', tag: 'ash-verify-check', category: 'status',
    description: 'Insurance or eligibility result with an icon: verified, unverified, or still checking.',
    usedIn: ['Insurance column on Orders'],
    props: [{ name: 'status', type: 'enum', options: ['verified', 'unverified', 'checking'], default: 'verified', desc: 'Result.' }, { name: 'label', type: 'string', default: 'Aetna Medicare', desc: 'Payer or text.' }],
    events: [], slots: [],
    stories: [{ name: 'Verified', args: {} }, { name: 'Unverified', args: { status: 'unverified', label: 'Humana Gold Plus' } }, { name: 'Checking', args: { status: 'checking', label: 'Checking' } }]
  },
  {
    id: 'progress-bar', name: 'ProgressBar', tag: 'ash-progress-bar', category: 'status',
    description: 'A thin stacked bar. Each segment is a share of the total in a status color.',
    usedIn: ['Team workload', 'Completed vs open at the top of Team workload'],
    props: [{ name: 'segments', type: 'json', default: [{ value: 6, tone: 'you' }, { value: 2, tone: 'wait' }], desc: 'Segments: { value, tone }.' }, { name: 'max', type: 'number', default: 10, desc: 'Total. Defaults to the sum of the segments.' }, { name: 'label', type: 'string', default: '6 need attention, 2 waiting', desc: 'Accessible description.' }],
    events: [], slots: [],
    stories: [{ name: 'Workload', args: {} }, { name: 'Completed', args: { segments: [{ value: 16, tone: 'done' }], max: 39, label: '16 of 39 completed' } }]
  },
  {
    id: 'toast', name: 'Toast', tag: 'ash-toast', category: 'status',
    description: 'Short confirmation at the bottom of the screen that fades after a few seconds.',
    usedIn: ['After assigning, reminding, closing or sending'],
    props: [{ name: 'message', type: 'string', default: 'Back in the queue Nov 18', desc: 'Text.' }, { name: 'open', type: 'boolean', default: true, desc: 'Visible.' }, { name: 'duration', type: 'number', default: 0, desc: 'Milliseconds before it closes itself; 0 keeps it open.' }, { name: 'inline', type: 'boolean', default: true, desc: 'Render in place instead of fixed to the screen (for docs and tests).' }],
    events: [['close', 'Fired when it closes itself.']],
    slots: [],
    stories: [{ name: 'Message', args: {} }]
  },
  {
    id: 'empty-state', name: 'EmptyState', tag: 'ash-empty-state', category: 'status',
    description: 'What a list shows when nothing matches, with a way out.',
    usedIn: ['Tables with no matching rows', 'Empty filter options'],
    props: [{ name: 'heading', type: 'string', default: 'No tasks match', desc: 'Main line.' }, { name: 'description', type: 'string', default: 'Try a different search or clear the filters.', desc: 'Detail.' }],
    events: [], slots: [['default', 'Actions, such as a Clear filters link.']],
    stories: [{ name: 'With action', args: {}, slot: '<ash-button variant="link">Clear filters</ash-button>', fw: { react: '<Button variant="link">Clear filters</Button>', vue: '<AshButton variant="link">Clear filters</AshButton>' } }]
  },

  /* ---------------- Data display ---------------- */
  {
    id: 'data-table', name: 'DataTable', tag: 'ash-data-table', category: 'data',
    description: 'The list table behind Orders, Tasks and Items: sortable headers that stick while scrolling, optional row selection with select-all, and an action column that stays pinned on narrow screens. Cells take plain values; for rich cells use the framework\'s cell template (React renderCell, Vue #cell-<key> slots, Svelte cell snippet). The web component renders cell values as text, or as HTML for columns marked html.',
    usedIn: ['Orders list', 'Tasks table', 'Items on the order page'],
    props: [
      { name: 'columns', type: 'json', default: [{ key: 'patient', label: 'Patient', sortable: true, width: '30%' }, { key: 'service', label: 'Service', sortable: true }, { key: 'age', label: 'Age', sortable: true, width: '90px' }, { key: 'source', label: 'Referral source' }], desc: 'Columns: { key, label, sortable?, width?, align?: "start" | "end", sticky?, html?, mono? }.' },
      { name: 'rows', type: 'json', default: [{ id: '6HP1T', patient: 'Pruitt, Harold', service: 'Oxygen concentrator', age: '7 days', source: 'Valley Pulmonary' }, { id: '3SK7D', patient: 'Okafor, Sam', service: 'Hospital bed', age: '5 days', source: 'St. Anne\'s Hospital' }, { id: '4C2KQ', patient: 'Whitfield, Dana', service: 'Replacement CPAP', age: '4 days', source: 'Lakeside Sleep Clinic' }], desc: 'Row objects. Each needs the rowKey field.' },
      { name: 'rowKey', type: 'string', default: 'id', desc: 'Field that identifies a row.' },
      { name: 'sortKey', type: 'string', default: 'age', desc: 'Sorted column.' },
      { name: 'sortDir', type: 'enum', options: ['asc', 'desc'], default: 'desc', desc: 'Sort direction.' },
      { name: 'selectable', type: 'boolean', default: true, desc: 'Adds row checkboxes and select-all.' },
      { name: 'selected', type: 'json', default: ['3SK7D'], desc: 'Selected row keys.' },
      { name: 'clickableRows', type: 'boolean', default: false, desc: 'Hover state and rowclick event. Leave off when actions live in a column.' },
      { name: 'emptyText', type: 'string', default: 'No rows match.', desc: 'Shown when there are no rows.' }
    ],
    events: [['sort', 'detail: { key, dir }. The table does not reorder rows itself.'], ['selectionChange', 'detail: { selected }'], ['rowClick', 'detail: { row }']],
    slots: [],
    stories: [{ name: 'Orders', args: {} }, { name: 'No selection', args: { selectable: false, selected: [] } }]
  },
  {
    id: 'key-value-list', name: 'KeyValueList', tag: 'ash-key-value-list', category: 'data',
    description: 'Label and value pairs. Grid suits cards (Insurance, Prescription); inline suits the page header with small uppercase labels.',
    usedIn: ['Insurance, Prescription and Patient information cards', 'Order, Age, Waiting on and Managed by in the page header', 'Read-only facts in dialogs'],
    props: [
      { name: 'items', type: 'json', default: [{ label: 'Payer', value: 'Aetna Medicare' }, { label: 'Member ID', value: 'MCD 0048 2193', mono: true }, { label: 'DME', value: 'Covered' }, { label: 'Prior auth', value: 'Required' }], desc: 'Items: { label, value, mono? }.' },
      { name: 'variant', type: 'enum', options: ['grid', 'inline'], default: 'grid', desc: 'Layout.' },
      { name: 'columns', type: 'number', default: 2, desc: 'Columns for the grid variant.' }
    ],
    events: [], slots: [],
    stories: [{ name: 'Card grid', args: {} }, { name: 'Header inline', args: { variant: 'inline', items: [{ label: 'Order', value: '6HP1T', mono: true }, { label: 'Age', value: '7 days' }, { label: 'Waiting on', value: 'M. Ruiz' }] } }]
  },
  {
    id: 'stage-cell', name: 'StageCell', tag: 'ash-stage-cell', category: 'data',
    description: 'The Stage column: stage icon and name, then time in stage, then Moved ahead when it applies. The second line lines up with the stage name.',
    usedIn: ['Stage column on Orders'],
    props: [
      { name: 'stage', type: 'enum', options: ['qual', 'dc', 'bc', 'done'], default: 'dc', desc: 'Stage id.' },
      { name: 'name', type: 'string', default: 'Delivery clearance', desc: 'Stage name.' },
      { name: 'time', type: 'string', default: '2 days', desc: 'Time in this stage.' },
      { name: 'since', type: 'string', default: 'Nov 13', desc: 'Start date for the time tooltip.' },
      { name: 'movedAhead', type: 'boolean', default: true, desc: 'Shows Moved ahead.' },
      { name: 'movedReason', type: 'string', default: 'M. Ruiz moved this order ahead while Qualification was still open.', desc: 'Tooltip for Moved ahead.' }
    ],
    events: [], slots: [],
    stories: [{ name: 'Moved ahead', args: {} }, { name: 'Plain', args: { stage: 'qual', name: 'Qualification', time: '12 days', since: 'Nov 3', movedAhead: false } }]
  },
  {
    id: 'stage-chits', name: 'StageChits', tag: 'ash-stage-chits', category: 'data',
    description: 'The Status column: one chit per started stage with its icon, a check when done, or its open task counts by status. Hover or focus opens the Stages popover listing every stage with its time and counts.',
    usedIn: ['Status column on Orders'],
    props: [
      { name: 'stages', type: 'json', default: STAGES, desc: 'Stages: { id, name, state: "done" | "current" | "open" | "idle", counts?: { you, rej, wait, run }, time? }. Idle stages stay out of the chits but appear in the popover.' }
    ],
    events: [], slots: [],
    stories: [{ name: 'Two open stages', args: { stages: [{ id: 'qual', name: 'Qualification', state: 'open', counts: { you: 1 }, time: '6 days' }, { id: 'dc', name: 'Delivery clearance', state: 'current', counts: { you: 1, wait: 1 }, time: '2 days' }, { id: 'bc', name: 'Billing clearance', state: 'idle' }] } }, { name: 'Qualification done', args: {} }]
  },
  {
    id: 'time-in-stage', name: 'TimeInStage', tag: 'ash-time-in-stage', category: 'data',
    description: 'Clock icon and a duration. Each open stage keeps its own time.',
    usedIn: ['Stage tabs', 'Stage column', 'Stages popover'],
    props: [{ name: 'value', type: 'string', default: '5 days', desc: 'Duration.' }, { name: 'since', type: 'string', default: 'Nov 10', desc: 'Start date for the tooltip.' }],
    events: [], slots: [],
    stories: [{ name: 'Days', args: {} }]
  },
  {
    id: 'activity-feed', name: 'ActivityFeed', tag: 'ash-activity-feed', category: 'data',
    description: 'The order\'s timeline. Each entry has a kind icon, a date with the stage it belongs to, who did what, optional chips, and an optional comment bubble.',
    usedIn: ['Activity card on the order page', 'Task activity on Tasks'],
    props: [
      { name: 'items', type: 'json', default: [
        { kind: 'check', date: 'Nov 8', stage: 'Qualification', actor: 'Ashvin', text: 'verified prescriber', chips: ['NPPES', 'PECOS'] },
        { kind: 'person', date: 'Nov 8', actor: 'Ashvin', text: 'assigned order to', sub: 'M. Ruiz' },
        { kind: 'status', date: 'Nov 9', stage: 'Qualification', actor: 'Ashvin', text: 'updated status to', statusChip: 'Qualified' },
        { kind: 'event', date: 'Nov 15', stage: 'Delivery clearance', text: 'Aetna denied the prior auth: the oxygen test is more than 30 days old' },
        { kind: 'note', date: 'Nov 15', author: 'M. Ruiz', comment: 'Aetna wants a new oxygen test. Calling the clinic before we decide on an appeal.' }
      ], desc: 'Entries: { kind: "new" | "doc" | "check" | "person" | "status" | "edit" | "sent" | "event" | "note", date, stage?, actor?, text?, sub?, chips?, statusChip?, author?, comment? }.' }
    ],
    events: [], slots: [],
    stories: [{ name: 'Order activity', args: {} }]
  },
  {
    id: 'document-list', name: 'DocumentList', tag: 'ash-document-list', category: 'data',
    description: 'Documents on an order with an icon per type, where each came from, and whether it is in.',
    usedIn: ['Documents card'],
    props: [{ name: 'items', type: 'json', default: [{ icon: 'rx', title: 'Prescription', meta: 'Referral fax · p. 2', state: 'done' }, { icon: 'file', title: 'Discharge summary', meta: 'Referral fax · p. 3–6', state: 'done' }, { icon: 'clipboard', title: 'Physician notes', meta: 'Referral fax · p. 7–9', state: 'done' }, { icon: 'history', title: 'Order history', meta: 'From your ERP', state: 'missing' }], desc: 'Items: { icon, title, meta, state: "done" | "missing" | "" }.' }],
    events: [['open', 'detail: { index }']],
    slots: [],
    stories: [{ name: 'Required', args: {} }]
  },
  {
    id: 'workload-row', name: 'WorkloadRow', tag: 'ash-workload-row', category: 'data',
    description: 'One person in Team workload: avatar, name, open count, a bar split by status, and a caption. Clicking it filters to their queue.',
    usedIn: ['Team workload card on Tasks'],
    props: [
      { name: 'name', type: 'string', default: 'J. Park', desc: 'Person or team.' },
      { name: 'attention', type: 'number', default: 6, desc: 'Tasks that need attention.' },
      { name: 'waiting', type: 'number', default: 2, desc: 'Tasks waiting on someone else.' },
      { name: 'max', type: 'number', default: 8, desc: 'Scale for the bar, usually the largest count on the team.' },
      { name: 'selected', type: 'boolean', default: false, desc: 'Their queue is showing.' },
      { name: 'unassigned', type: 'boolean', default: false, desc: 'Show the unassigned avatar.' }
    ],
    events: [['click', 'Native click.']],
    slots: [],
    stories: [{ name: 'Person', args: {} }, { name: 'Unassigned', args: { name: 'Unassigned', unassigned: true, attention: 2, waiting: 1 } }]
  },

  /* ---------------- Layout and navigation ---------------- */
  {
    id: 'top-nav', name: 'TopNav', tag: 'ash-top-nav', category: 'layout',
    description: 'The product bar: brand, main sections, and a More menu for the rest.',
    usedIn: ['Top of every screen'],
    props: [
      { name: 'brand', type: 'string', default: 'ashvin', desc: 'Product name next to the mark.' },
      { name: 'items', type: 'json', default: [{ value: 'home', label: 'Home' }, { value: 'dash', label: 'Dashboard' }, { value: 'orders', label: 'Orders' }, { value: 'tasks', label: 'Tasks' }], desc: 'Main items: { value, label }.' },
      { name: 'more', type: 'json', default: [{ value: 'files', label: 'Files' }, { value: 'pa', label: 'Prior auth' }, { value: 'subs', label: 'Subscriptions' }, { value: 'ri', label: 'Referral intelligence' }, { value: 'rent', label: 'Rentals' }], desc: 'Items under More.' },
      { name: 'value', type: 'string', default: 'orders', desc: 'Current section.' }
    ],
    events: [['navigate', 'detail: { value }']],
    slots: [['brand', 'Replaces the default brand mark and name.']],
    stories: [{ name: 'Orders', args: {} }]
  },
  {
    id: 'page-header', name: 'PageHeader', tag: 'ash-page-header', category: 'layout',
    description: 'Top of an order or list page: optional Back, the title with a status chip, a subtitle, key facts, and actions on the right.',
    usedIn: ['Order page header', 'Tasks header'],
    props: [
      { name: 'heading', type: 'string', default: 'Pruitt, Harold', desc: 'Title.' },
      { name: 'status', type: 'json', default: { label: 'Failed', tone: 'failed' }, desc: 'Chip after the title: { label, tone }.' },
      { name: 'subtitle', type: 'string', default: 'DOB 05/09/1947 · Oxygen concentrator · Aetna Medicare', desc: 'Line under the title.' },
      { name: 'back', type: 'string', default: 'Back to Orders', desc: 'Label for a Back button; empty hides it.' },
      { name: 'fields', type: 'json', default: [{ label: 'Referred by', value: 'Valley Pulmonary' }, { label: 'Order', value: '6HP1T', copy: true }, { label: 'Age', value: '7 days' }, { label: 'Waiting on', value: 'M. Ruiz' }], desc: 'Facts: { label, value, mono?, copy? }. copy shows a CopyButton.' }
    ],
    events: [['back', 'Back was pressed.']],
    slots: [['actions', 'Buttons and tools on the right.']],
    stories: [{ name: 'Order', args: {}, slot: '<ash-menu slot="actions" label="Actions" align="end" items=\'[{"label":"Assign to me","value":"me"},{"label":"Cancel order","value":"cancel","danger":true}]\'></ash-menu><ash-panel-tools slot="actions"></ash-panel-tools>', fw: { svelte: { children: '{#snippet actions()}<Menu label="Actions" align="end" {items} /><PanelTools />{/snippet}' }, react: { attrs: 'actions={<><Menu label="Actions" align="end" items={actions} /><PanelTools /></>}' }, vue: '<template #actions><AshMenu label="Actions" align="end" :items="actions" /><AshPanelTools /></template>' } }]
  },
  {
    id: 'panel-tools', name: 'PanelTools', tag: 'ash-panel-tools', category: 'layout',
    description: 'The four layout controls in the page header: expand or collapse every card, collapse every panel, and collapse the left or right panel.',
    usedIn: ['Order page header', 'Tasks header'],
    props: [
      { name: 'cardsCollapsed', type: 'boolean', default: false, desc: 'Every card is folded.' },
      { name: 'leftOpen', type: 'boolean', default: true, desc: 'Left panel is open.' },
      { name: 'rightOpen', type: 'boolean', default: true, desc: 'Right panel is open.' }
    ],
    events: [['toggle', 'detail: { control: "cards" | "panels" | "left" | "right" }']],
    slots: [],
    stories: [{ name: 'Default', args: {} }, { name: 'Right collapsed', args: { rightOpen: false } }]
  },
  {
    id: 'side-card', name: 'SideCard', tag: 'ash-side-card', category: 'layout',
    description: 'A card in the side panels: icon, uppercase title, optional count or chip, a drag grip, and a fold button. Folded, it shows a one-line summary.',
    usedIn: ['Insurance, Documents, Prescription, Patient information, Activity', 'Team workload, Recent completions, Task activity'],
    props: [
      { name: 'heading', type: 'string', default: 'Insurance', desc: 'Title.' },
      { name: 'icon', type: 'icon', default: 'shield', desc: 'Leading icon.' },
      { name: 'count', type: 'string', default: '', desc: 'Optional count after the title.' },
      { name: 'chip', type: 'json', default: { label: 'Verified', tone: 'done' }, desc: 'Optional chip after the title: { label, tone }.' },
      { name: 'collapsed', type: 'boolean', default: false, desc: 'Folded.' },
      { name: 'summary', type: 'string', default: 'Aetna Medicare · DME covered', desc: 'One line shown while folded.' },
      { name: 'draggable', type: 'boolean', default: true, desc: 'Show the drag grip.' }
    ],
    events: [['toggle', 'detail: { collapsed }']],
    slots: [['default', 'Card body.']],
    stories: [{ name: 'Insurance', args: {}, slot: '<ash-key-value-list items=\'[{"label":"Payer","value":"Aetna Medicare"},{"label":"Member ID","value":"MCD 0048 2193","mono":true},{"label":"DME","value":"Covered"},{"label":"Prior auth","value":"Required"}]\'></ash-key-value-list>', fw: { react: '<KeyValueList items={insurance} />', vue: '<AshKeyValueList :items="insurance" />' } }, { name: 'Folded', args: { collapsed: true }, slot: '' }]
  },
  {
    id: 'section-card', name: 'SectionCard', tag: 'ash-section-card', category: 'layout',
    description: 'An outlined card with a teal uppercase heading and a count, used for sections in the stage panel and for groups in the Tasks table. Collapsible ones fold from the heading.',
    usedIn: ['TASKS and ITEMS on the order page', 'Group cards when the Tasks table is grouped'],
    props: [
      { name: 'heading', type: 'string', default: 'Tasks', desc: 'Title.' },
      { name: 'count', type: 'string', default: '1/6', desc: 'Count after the title.' },
      { name: 'countTone', type: 'enum', options: ['neutral', 'bad', 'done', 'wait'], default: 'bad', desc: 'Count color.' },
      { name: 'meta', type: 'string', default: '', desc: 'Quiet text after the count, such as the stage of a task type group.' },
      { name: 'collapsible', type: 'boolean', default: false, desc: 'Heading folds the card.' },
      { name: 'collapsed', type: 'boolean', default: false, desc: 'Folded.' }
    ],
    events: [['toggle', 'detail: { collapsed }']],
    slots: [['default', 'Body.'], ['aside', 'Controls at the right of the heading (non-collapsible cards).']],
    stories: [
      { name: 'Tasks section', args: {}, slot: '<ash-task-card status="done" heading="Item selection" reason="Items confirmed"></ash-task-card><ash-task-card status="rej" heading="Prior auth" reason="Denied on 2 items (oxygen test older than 30 days, denied Nov 15)" action="Re-request" assignee="M. Ruiz"></ash-task-card>', fw: { react: '<TaskCard status="done" heading="Item selection" reason="Items confirmed" />\n<TaskCard status="rej" heading="Prior auth" reason="Denied on 2 items" action="Re-request" assignee="M. Ruiz" />', vue: '<AshTaskCard status="done" heading="Item selection" reason="Items confirmed" />\n<AshTaskCard status="rej" heading="Prior auth" reason="Denied on 2 items" action="Re-request" assignee="M. Ruiz" />' } },
      { name: 'Group card', args: { heading: 'Needs attention', count: '11', collapsible: true }, slot: '<p style="margin:10px 0;color:var(--ash-muted)">Rows for this group</p>', fw: { svelte: '{@render rows()}', react: '{rows}', vue: '<!-- rows -->' } }
    ]
  },
  {
    id: 'stage-tabs', name: 'StageTabs', tag: 'ash-stage-tabs', category: 'layout',
    description: 'Tabs across the top of the stage card. Each shows the stage name with its own time in stage, then every open status with a count before the word, worst first. Complete reads green; not started stays grey.',
    usedIn: ['Stage card on the order page'],
    props: [
      { name: 'stages', type: 'json', default: [{ id: 'qual', name: 'Qualification', state: 'done' }, { id: 'dc', name: 'Delivery clearance', time: '2 days', since: 'Nov 13', counts: { you: 1, wait: 1 } }, { id: 'bc', name: 'Billing clearance', state: 'idle' }], desc: 'Stages: { id, name, state?: "done" | "idle", time?, since?, counts?: { rej, you, wait, run } }.' },
      { name: 'value', type: 'string', default: 'dc', desc: 'Selected stage.' }
    ],
    events: [['change', 'detail: { value }']],
    slots: [],
    stories: [{ name: 'Mixed statuses', args: {} }]
  },
  {
    id: 'task-card', name: 'TaskCard', tag: 'ash-task-card', category: 'layout',
    description: 'A task on the order page: status icon, title, the reason, a meta line, then the split action button and the owner. Sub-tasks hang off the parent icon on a guide line, each with its own light button.',
    usedIn: ['Tasks section of every stage'],
    props: [
      { name: 'status', type: 'enum', options: ['you', 'rej', 'wait', 'run', 'done', 'idle'], default: 'rej', desc: 'Task state.' },
      { name: 'heading', type: 'string', default: 'Prior auth', desc: 'Task name.' },
      { name: 'reason', type: 'string', default: 'Denied on 2 items (oxygen test older than 30 days, denied Nov 15)', desc: 'Why it is in this state.' },
      { name: 'meta', type: 'string', default: '', desc: 'Who and when, under the reason.' },
      { name: 'action', type: 'string', default: 'Re-request', desc: 'Main action label; empty hides the button.' },
      { name: 'menu', type: 'json', default: [{ label: 'Appeal', value: 'appeal' }, { label: 'Reject order', value: 'reject', danger: true }], desc: 'Other actions for the chevron, or the ⋯ menu when there is no main action.' },
      { name: 'assignee', type: 'string', default: 'M. Ruiz', desc: 'Owner name; "" shows unassigned; omit to hide.' },
      { name: 'people', type: 'json', default: TEAM, desc: 'Names offered in the owner picker.' },
      { name: 'subtasks', type: 'json', default: [], desc: 'Sub-tasks: { status, text, action? }.' }
    ],
    events: [['action', 'Main action.'], ['select', 'detail: { value } from the menu'], ['assign', 'detail: { name }'], ['subaction', 'detail: { index }']],
    slots: [],
    stories: [
      { name: 'Failed', args: {} },
      { name: 'With sub-tasks', args: { status: 'you', heading: 'Payer rule adjudication', reason: '', action: '', menu: [{ label: 'Appeal', value: 'appeal' }], assignee: 'J. Park', subtasks: [{ status: 'you', text: 'Sleep study score not met (AHI 4.2)', action: 'Fax referrer' }, { status: 'you', text: 'F2F within 6 months not found', action: 'Fax referrer' }] } },
      { name: 'Waiting', args: { status: 'wait', heading: 'Prior auth', reason: 'Decision pending on 2 items', meta: 'Waiting on Humana Gold Plus (answer due Nov 21)', action: '', menu: [], assignee: undefined } },
      { name: 'Not started', args: { status: 'idle', heading: 'Scheduling', reason: 'Not started', action: '', menu: [], assignee: undefined } }
    ]
  },
  {
    id: 'toolbar', name: 'Toolbar', tag: 'ash-toolbar', category: 'layout',
    description: 'The row above a table: search first and filling the free space, then tabs, then controls at the end. Wraps cleanly on narrow screens.',
    usedIn: ['Orders toolbar', 'Tasks toolbar'],
    props: [],
    events: [],
    slots: [['search', 'The search field (grows).'], ['default', 'Tabs and other controls.'], ['end', 'Controls pinned to the right.']],
    stories: [{ name: 'Tasks toolbar', args: {}, slot: '<ash-search-field slot="search" grow placeholder="Search tasks"></ash-search-field><ash-segmented-control value="all" options=\'[{"value":"mine","label":"My work","count":8},{"value":"un","label":"Unassigned","count":3},{"value":"all","label":"All open","count":23},{"value":"done","label":"Completed","count":16}]\'></ash-segmented-control><ash-dropdown slot="end" icon="group" prefix="Group by: " value="none" default-value="none" options=\'[{"value":"none","label":"None"},{"value":"status","label":"Status"}]\'></ash-dropdown><ash-filter-panel slot="end"></ash-filter-panel>', fw: { svelte: { children: '{#snippet search()}<SearchField grow placeholder="Search tasks" />{/snippet}\n<SegmentedControl options={scopes} value="all" />\n{#snippet end()}<Dropdown icon="group" prefix="Group by: " options={groupBy} defaultValue="none" /><FilterPanel categories={filters} />{/snippet}' }, react: { attrs: 'search={<SearchField grow placeholder="Search tasks" />}\n  end={<><Dropdown icon="group" prefix="Group by: " options={groupBy} defaultValue="none" /><FilterPanel categories={filters} /></>}', children: '<SegmentedControl options={scopes} value="all" />' }, vue: '<template #search><AshSearchField grow placeholder="Search tasks" /></template>\n<AshSegmentedControl :options="scopes" model-value="all" />\n<template #end><AshDropdown icon="group" prefix="Group by: " :options="groupBy" default-value="none" /><AshFilterPanel :categories="filters" /></template>' } }]
  },
  {
    id: 'filter-panel', name: 'FilterPanel', tag: 'ash-filter-panel', category: 'layout',
    description: 'One Filters button that opens a two-pane panel: filter types on the left, options with counts on the right. Some types allow several choices; long lists get a search box.',
    usedIn: ['Filters on Orders', 'Filters on Tasks'],
    props: [
      { name: 'categories', type: 'json', default: [
        { key: 'type', label: 'Task type', multi: true, searchable: true, options: [{ value: 'docs', label: 'Documentation gathering', count: 4 }, { value: 'item', label: 'Item selection', count: 3 }, { value: 'pa', label: 'Prior auth', count: 2 }, { value: 'sched', label: 'Scheduling', count: 2 }] },
        { key: 'branch', label: 'Branch', options: [{ value: 'Downtown', label: 'Downtown', count: 9 }, { value: 'Eastside', label: 'Eastside', count: 6 }] },
        { key: 'source', label: 'Referral source', searchable: true, options: [{ value: 'vp', label: 'Valley Pulmonary', count: 3 }, { value: 'lsc', label: 'Lakeside Sleep Clinic', count: 2 }] }
      ], desc: 'Filter types: { key, label, multi?, searchable?, anyLabel?, options: [{ value, label, count? }] }.' },
      { name: 'value', type: 'json', default: { type: ['docs', 'item'], branch: 'Downtown' }, desc: 'Current choices by key: a string, or an array for multi.' },
      { name: 'open', type: 'boolean', default: false, desc: 'Panel is open.' },
      { name: 'align', type: 'enum', options: ['end', 'start'], default: 'end', desc: 'Which edge the panel lines up with.' }
    ],
    events: [['change', 'detail: { value }'], ['openChange', 'detail: { open }']],
    slots: [],
    stories: [{ name: 'Open', args: { open: true, align: 'start' }, height: 470 }, { name: 'Closed', args: { align: 'start' } }]
  },
  {
    id: 'filter-chips', name: 'FilterChips', tag: 'ash-filter-chips', category: 'layout',
    description: 'Active filters as removable chips under the toolbar, with Clear all. Only shows when something is filtered.',
    usedIn: ['Under the Orders and Tasks toolbars'],
    props: [{ name: 'chips', type: 'json', default: [{ key: 'type', label: 'Task type', value: 'Documentation gathering, Item selection' }, { key: 'branch', label: 'Branch', value: 'Downtown' }], desc: 'Chips: { key, label, value }.' }],
    events: [['remove', 'detail: { key }'], ['clear', 'Clear all was pressed.']],
    slots: [],
    stories: [{ name: 'Two filters', args: {} }]
  },
  {
    id: 'bulk-bar', name: 'BulkBar', tag: 'ash-bulk-bar', category: 'layout',
    description: 'Replaces the toolbar while rows are selected: the count, bulk actions, and Clear selection.',
    usedIn: ['Orders and Tasks with rows selected'],
    props: [{ name: 'count', type: 'number', default: 2, desc: 'Selected rows.' }, { name: 'noun', type: 'string', default: 'selected', desc: 'Text after the count.' }],
    events: [['clear', 'Clear selection was pressed.']],
    slots: [['default', 'Bulk actions.']],
    stories: [{ name: 'Tasks', args: {}, slot: '<ash-menu label="Assign to" items=\'[{"label":"J. Park","value":"jp"},{"label":"M. Ruiz","value":"mr"}]\'></ash-menu><ash-menu label="Remind later" items=\'[{"label":"In 3 days","value":"3","hint":"Nov 18"}]\'></ash-menu>', fw: { react: '<Menu label="Assign to" items={people} /><Menu label="Remind later" items={dates} />', vue: '<AshMenu label="Assign to" :items="people" /><AshMenu label="Remind later" :items="dates" />' } }]
  },
  {
    id: 'assignee-picker', name: 'AssigneePicker', tag: 'ash-assignee-picker', category: 'layout',
    description: 'The owner avatar that opens an "Assign to" menu. Ashvin\'s own tasks show its avatar without a menu.',
    usedIn: ['Owner column on Tasks', 'Task cards on the order page'],
    props: [{ name: 'value', type: 'string', default: 'M. Ruiz', desc: 'Current owner; empty means unassigned.' }, { name: 'people', type: 'json', default: TEAM, desc: 'Names to offer.' }, { name: 'readonly', type: 'boolean', default: false, desc: 'No menu (Ashvin is doing it).' }, { name: 'showName', type: 'boolean', default: false, desc: 'Show the name beside the avatar.' }],
    events: [['change', 'detail: { value }']],
    slots: [],
    stories: [{ name: 'Assigned', args: {} }, { name: 'Unassigned with name', args: { value: '', showName: true } }]
  },
  {
    id: 'rail', name: 'CollapsedRail', tag: 'ash-collapsed-rail', category: 'layout',
    description: 'What a side panel folds into: a narrow strip with one button per card icon. Pressing one expands the panel.',
    usedIn: ['Task activity on Tasks (collapsed by default)', 'Either side panel on the order page when collapsed'],
    props: [{ name: 'items', type: 'json', default: [{ icon: 'history-alt', label: 'Task activity' }], desc: 'Buttons: { icon, label }.' }],
    events: [['expand', 'detail: { index }']],
    slots: [],
    stories: [{ name: 'Task activity', args: {} }]
  },

  /* ---------------- Overlays ---------------- */
  {
    id: 'dialog', name: 'Dialog', tag: 'ash-dialog', category: 'overlays',
    description: 'Every dialog uses one shell: a header with the title, which patient and order it is for, and a plain close x; a body; and a footer with an optional note on the left and the buttons on the right. Escape and the scrim close it.',
    usedIn: ['Fax referrer, Edit item, Set delivery date, Edit insurance, Appeal, Send cost estimate, Review qualification'],
    props: [
      { name: 'open', type: 'boolean', default: true, desc: 'Visible.' },
      { name: 'heading', type: 'string', default: 'Set delivery date', desc: 'Title.' },
      { name: 'context', type: 'string', default: 'Pruitt, Harold · Oxygen concentrator · 6HP1T', desc: 'Which patient and order.' },
      { name: 'note', type: 'string', default: '', desc: 'Quiet text on the left of the footer.' },
      { name: 'width', type: 'number', default: 480, desc: 'Maximum width in pixels.' },
      { name: 'inline', type: 'boolean', default: true, desc: 'Render in place instead of over the page (for docs).' }
    ],
    events: [['close', 'Close x, Escape, or the scrim.']],
    slots: [['default', 'Body.'], ['footer', 'Footer buttons.']],
    stories: [
      { name: 'Form', args: {}, height: 400, slot: '<ash-field label="Delivery date" hint="The patient is discharged Nov 20."><ash-input type="date" value="2026-11-20"></ash-input></ash-field><ash-button slot="footer" variant="secondary" size="lg">Cancel</ash-button><ash-button slot="footer" size="lg">Set date</ash-button>', fw: { svelte: { children: '<Field label="Delivery date" hint="The patient is discharged Nov 20."><Input type="date" value="2026-11-20" /></Field>\n{#snippet footer()}<Button variant="secondary" size="lg">Cancel</Button><Button size="lg">Set date</Button>{/snippet}' }, react: { attrs: 'footer={<><Button variant="secondary" size="lg">Cancel</Button><Button size="lg">Set date</Button></>}', children: '<Field label="Delivery date" hint="The patient is discharged Nov 20."><Input type="date" defaultValue="2026-11-20" /></Field>' }, vue: '<AshField label="Delivery date" hint="The patient is discharged Nov 20."><AshInput v-model="date" type="date" /></AshField>\n<template #footer><AshButton variant="secondary" size="lg">Cancel</AshButton><AshButton size="lg">Set date</AshButton></template>' } },
      { name: 'Sections and note', args: { heading: 'Edit item', context: 'Pruitt, Harold · Oxygen concentrator · 6HP1T', note: 'No changes yet', width: 600 }, height: 560, slot: '<ash-dialog-section label="Item"><ash-field label="Name"><ash-input value="Oxygen concentrator"></ash-input></ash-field><ash-field label="SKU"><ash-input value="NMS-30110" mono></ash-input></ash-field></ash-dialog-section><ash-dialog-section label="Quantity and billing" aside="Payer allows 1"><ash-field label="Billed as"><ash-select value="rental" options=\'[{"value":"rental","label":"Rental"},{"value":"purchase","label":"Purchase"}]\'></ash-select></ash-field></ash-dialog-section><ash-button slot="footer" variant="secondary" size="lg">Cancel</ash-button><ash-button slot="footer" size="lg" disabled>Save changes</ash-button>', fw: { react: '<DialogSection label="Item">…</DialogSection>', vue: '<AshDialogSection label="Item">…</AshDialogSection>' } }
    ]
  },
  {
    id: 'dialog-section', name: 'DialogSection', tag: 'ash-dialog-section', category: 'overlays',
    description: 'A labeled section inside a dialog body, with an optional note on the right of the label (such as the payer\'s allowed quantity).',
    usedIn: ['Edit item', 'Fax referrer (To, Asking for, Note)'],
    props: [{ name: 'label', type: 'string', default: 'Quantity and billing', desc: 'Section label.' }, { name: 'aside', type: 'string', default: 'Payer allows 1', desc: 'Note on the right.' }, { name: 'asideWarn', type: 'boolean', default: false, desc: 'Show the note in red.' }],
    events: [], slots: [['default', 'Section content.']],
    stories: [{ name: 'Over the limit', args: { aside: 'Payer allows 1. The extra may not be reimbursed.', asideWarn: true }, slot: '<ash-field label="Quantity"><ash-input type="number" value="3" invalid></ash-input></ash-field>', fw: { react: '<Field label="Quantity"><Input type="number" value="3" invalid /></Field>', vue: '<AshField label="Quantity"><AshInput type="number" model-value="3" invalid /></AshField>' } }]
  },
  {
    id: 'option-list', name: 'OptionList', tag: 'ash-option-list', category: 'overlays',
    description: 'A bordered list of choices with a line of detail each, used when a dialog asks you to decide. Destructive options read red.',
    usedIn: ['Review qualification', 'Choose the mattress', 'Pick a visit time'],
    props: [{ name: 'options', type: 'json', default: [{ value: 'qualified', label: 'Qualified', description: 'Move on to Delivery clearance' }, { value: 'docs', label: 'Need more documents', description: 'Fax the referrer for what is missing' }, { value: 'dnq', label: 'Reject order', description: 'Does not qualify; tell the referrer', danger: true }], desc: 'Options: { value, label, description?, danger? }.' }],
    events: [['select', 'detail: { value }']],
    slots: [],
    stories: [{ name: 'Decision', args: {} }]
  }
];

export const PATTERNS = [
  { id: 'orders-row', name: 'Orders list', description: 'Toolbar, filter chips and a row built from Checkbox, ActivityDot, Tag, StageCell, StageChits, VerifyCheck and Avatar; age is plain text.' },
  { id: 'order-page', name: 'Order page', description: 'TopNav, PageHeader, side cards, StageTabs with a Tasks SectionCard, and the Activity feed.' },
  { id: 'tasks-screen', name: 'Tasks screen', description: 'Toolbar with FilterPanel and Group by, grouped SectionCards, Team workload, and the collapsed Task activity rail.' },
  { id: 'edit-item', name: 'Edit item dialog', description: 'Dialog with DialogSections, Fields, Inputs and a Select.' }
];
