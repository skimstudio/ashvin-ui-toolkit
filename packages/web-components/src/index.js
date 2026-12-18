/* Ashvin UI Toolkit web components. Import this module to register every ash-* element. */
import * as C from './components.js';
export * from './components.js';
export { AshElement } from './base.js';

export const TAGS = {
  'ash-button': C.AshButton,
  'ash-icon-button': C.AshIconButton,
  'ash-split-button': C.AshSplitButton,
  'ash-menu': C.AshMenu,
  'ash-copy-button': C.AshCopyButton,
  'ash-drag-handle': C.AshDragHandle,
  'ash-search-field': C.AshSearchField,
  'ash-input': C.AshInput,
  'ash-textarea': C.AshTextarea,
  'ash-select': C.AshSelect,
  'ash-dropdown': C.AshDropdown,
  'ash-field': C.AshField,
  'ash-checkbox': C.AshCheckbox,
  'ash-segmented-control': C.AshSegmentedControl,
  'ash-comment-box': C.AshCommentBox,
  'ash-chip': C.AshChip,
  'ash-count': C.AshCount,
  'ash-tag': C.AshTag,
  'ash-status-icon': C.AshStatusIcon,
  'ash-stage-icon': C.AshStageIcon,
  'ash-icon': C.AshIcon,
  'ash-avatar': C.AshAvatar,
  'ash-activity-dot': C.AshActivityDot,
  'ash-tooltip': C.AshTooltip,
  'ash-verify-check': C.AshVerifyCheck,
  'ash-progress-bar': C.AshProgressBar,
  'ash-toast': C.AshToast,
  'ash-empty-state': C.AshEmptyState,
  'ash-data-table': C.AshDataTable,
  'ash-key-value-list': C.AshKeyValueList,
  'ash-stage-cell': C.AshStageCell,
  'ash-stage-chits': C.AshStageChits,
  'ash-time-in-stage': C.AshTimeInStage,
  'ash-activity-feed': C.AshActivityFeed,
  'ash-document-list': C.AshDocumentList,
  'ash-workload-row': C.AshWorkloadRow,
  'ash-top-nav': C.AshTopNav,
  'ash-page-header': C.AshPageHeader,
  'ash-panel-tools': C.AshPanelTools,
  'ash-side-card': C.AshSideCard,
  'ash-section-card': C.AshSectionCard,
  'ash-stage-tabs': C.AshStageTabs,
  'ash-task-card': C.AshTaskCard,
  'ash-toolbar': C.AshToolbar,
  'ash-filter-panel': C.AshFilterPanel,
  'ash-filter-chips': C.AshFilterChips,
  'ash-bulk-bar': C.AshBulkBar,
  'ash-assignee-picker': C.AshAssigneePicker,
  'ash-collapsed-rail': C.AshCollapsedRail,
  'ash-dialog': C.AshDialog,
  'ash-dialog-section': C.AshDialogSection,
  'ash-option-list': C.AshOptionList,
};

/** Register every element. Safe to call more than once. */
export function defineAll() {
  for (const [tag, cls] of Object.entries(TAGS)) cls.define(tag);
}

defineAll();
