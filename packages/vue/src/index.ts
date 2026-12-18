/* Ashvin UI Toolkit for Vue 3. Import '@ashvin-ui/styles' once in your app for the styles. */
import type { App } from 'vue';
import AshActivityDot from './components/AshActivityDot.vue';
import AshActivityFeed from './components/AshActivityFeed.vue';
import AshAssigneePicker from './components/AshAssigneePicker.vue';
import AshAvatar from './components/AshAvatar.vue';
import AshBulkBar from './components/AshBulkBar.vue';
import AshButton from './components/AshButton.vue';
import AshCheckbox from './components/AshCheckbox.vue';
import AshChip from './components/AshChip.vue';
import AshCollapsedRail from './components/AshCollapsedRail.vue';
import AshCommentBox from './components/AshCommentBox.vue';
import AshCopyButton from './components/AshCopyButton.vue';
import AshCount from './components/AshCount.vue';
import AshDataTable from './components/AshDataTable.vue';
import AshDialog from './components/AshDialog.vue';
import AshDialogSection from './components/AshDialogSection.vue';
import AshDocumentList from './components/AshDocumentList.vue';
import AshDragHandle from './components/AshDragHandle.vue';
import AshDropdown from './components/AshDropdown.vue';
import AshEmptyState from './components/AshEmptyState.vue';
import AshField from './components/AshField.vue';
import AshFilterChips from './components/AshFilterChips.vue';
import AshFilterPanel from './components/AshFilterPanel.vue';
import AshIcon from './components/AshIcon.vue';
import AshIconButton from './components/AshIconButton.vue';
import AshInput from './components/AshInput.vue';
import AshKeyValueList from './components/AshKeyValueList.vue';
import AshMenu from './components/AshMenu.vue';
import AshOptionList from './components/AshOptionList.vue';
import AshPageHeader from './components/AshPageHeader.vue';
import AshPanelTools from './components/AshPanelTools.vue';
import AshProgressBar from './components/AshProgressBar.vue';
import AshSearchField from './components/AshSearchField.vue';
import AshSectionCard from './components/AshSectionCard.vue';
import AshSegmentedControl from './components/AshSegmentedControl.vue';
import AshSelect from './components/AshSelect.vue';
import AshSideCard from './components/AshSideCard.vue';
import AshSplitButton from './components/AshSplitButton.vue';
import AshStageCell from './components/AshStageCell.vue';
import AshStageChits from './components/AshStageChits.vue';
import AshStageIcon from './components/AshStageIcon.vue';
import AshStageTabs from './components/AshStageTabs.vue';
import AshStatusIcon from './components/AshStatusIcon.vue';
import AshTag from './components/AshTag.vue';
import AshTaskCard from './components/AshTaskCard.vue';
import AshTextarea from './components/AshTextarea.vue';
import AshTimeInStage from './components/AshTimeInStage.vue';
import AshToast from './components/AshToast.vue';
import AshToolbar from './components/AshToolbar.vue';
import AshTooltip from './components/AshTooltip.vue';
import AshTopNav from './components/AshTopNav.vue';
import AshVerifyCheck from './components/AshVerifyCheck.vue';
import AshWorkloadRow from './components/AshWorkloadRow.vue';

export { AshActivityDot, AshActivityFeed, AshAssigneePicker, AshAvatar, AshBulkBar, AshButton, AshCheckbox, AshChip, AshCollapsedRail, AshCommentBox, AshCopyButton, AshCount, AshDataTable, AshDialog, AshDialogSection, AshDocumentList, AshDragHandle, AshDropdown, AshEmptyState, AshField, AshFilterChips, AshFilterPanel, AshIcon, AshIconButton, AshInput, AshKeyValueList, AshMenu, AshOptionList, AshPageHeader, AshPanelTools, AshProgressBar, AshSearchField, AshSectionCard, AshSegmentedControl, AshSelect, AshSideCard, AshSplitButton, AshStageCell, AshStageChits, AshStageIcon, AshStageTabs, AshStatusIcon, AshTag, AshTaskCard, AshTextarea, AshTimeInStage, AshToast, AshToolbar, AshTooltip, AshTopNav, AshVerifyCheck, AshWorkloadRow };
export { usePopover, type MenuItem } from './internal';

/** app.use(AshvinUI) registers every component globally. */
export default {
  install(app: App) {
    const all = { AshActivityDot, AshActivityFeed, AshAssigneePicker, AshAvatar, AshBulkBar, AshButton, AshCheckbox, AshChip, AshCollapsedRail, AshCommentBox, AshCopyButton, AshCount, AshDataTable, AshDialog, AshDialogSection, AshDocumentList, AshDragHandle, AshDropdown, AshEmptyState, AshField, AshFilterChips, AshFilterPanel, AshIcon, AshIconButton, AshInput, AshKeyValueList, AshMenu, AshOptionList, AshPageHeader, AshPanelTools, AshProgressBar, AshSearchField, AshSectionCard, AshSegmentedControl, AshSelect, AshSideCard, AshSplitButton, AshStageCell, AshStageChits, AshStageIcon, AshStageTabs, AshStatusIcon, AshTag, AshTaskCard, AshTextarea, AshTimeInStage, AshToast, AshToolbar, AshTooltip, AshTopNav, AshVerifyCheck, AshWorkloadRow };
    for (const [name, c] of Object.entries(all)) app.component(name, c);
  }
};
