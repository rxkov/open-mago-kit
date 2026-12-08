/**
 * @file packages/app/src/providers/connect/chatgpt-usage-limit.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Button } from "@opencode/ui/button"
import { useDialog } from "@opencode/ui/context/dialog"
import { onMount } from "solid-js"
import { DialogChatGPTUsageLimit } from "./chatgpt-usage-limit"

function UsageLimitStory(props: { workspace?: boolean }) {
  const dialog = useDialog()
  const open = () => dialog.show(() => <DialogChatGPTUsageLimit workspace={props.workspace} />)
  onMount(open)

  return (
    <Button variant="neutral" onClick={open}>
      Open ChatGPT usage limit
    </Button>
  )
}

export default {
  title: "App/Dialogs/ChatGPT usage limit",
  id: "app-dialog-chatgpt-usage-limit",
}

/** ChatGPTUsageLimit — documented for Open MAGO Kit API/type reference. */
export const ChatGPTUsageLimit = { render: () => <UsageLimitStory /> }

/** ChatGPTWorkspaceUsageLimit — documented for Open MAGO Kit API/type reference. */
export const ChatGPTWorkspaceUsageLimit = { render: () => <UsageLimitStory workspace /> }
