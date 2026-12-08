/**
 * @file packages/session-ui/src/storybook/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export {
  CURRENT_SESSION_ID,
  STORY_MODEL,
  STORY_TIME,
  activePermissionRequest,
  activeQuestionRequest,
  attachmentsAndCommentsDocument,
  attachmentsAndCommentsPresentation,
  compactionCancelledDocument,
  compactionDocument,
  compactionFailedDocument,
  compactionRunningDocument,
  editThenTestDocument,
  emptySessionDocument,
  fileChangeLoadingDocument,
  fileChangeRunningDocument,
  inspectAndExplainDocument,
  largeCompletedDocument,
  multiFilePatchDocument,
  pendingAndQueuedDocument,
  permissionPendingDocument,
  questionPendingDocument,
  queuedPrompts,
  recoveryDocument,
  requestHistoryDocument,
  retryDocument,
  revertDocument,
  reviewDiffs,
  loadedResourcesDocument,
  standaloneShellCompletedDocument,
  standaloneShellRunningDocument,
  streamingDocument,
  subagentDocument,
  subagentReport,
  terminalFailedDocument,
  terminalPassedDocument,
  terminalRunningDocument,
  thinkingDocument,
  webResearchDocument,
  writeFileDocument,
} from "./current-session-fixtures"

/** export — documented for Open MAGO Kit API/type reference. */
export { CurrentSessionProviders, CurrentSessionTimelineStory } from "./current-session-story"
