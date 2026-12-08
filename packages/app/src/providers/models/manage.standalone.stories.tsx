/**
 * @file packages/app/src/providers/models/manage.standalone.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Button } from "@opencode/ui/button"
import { useDialog } from "@opencode/ui/context/dialog"
import { createEffect, on, onMount } from "solid-js"
import { DialogStoryRuntime } from "@/components-lab/dialog-story-runtime"
import { DialogManageModels } from "./manage"

function ManageModelsStory(props: { query: string }) {
  const dialog = useDialog()

  // The dialog owns its filter. Send inspector edits through the same field as keyboard input.
  const open = () =>
    void dialog.show(() => {
      let host!: HTMLDivElement

      createEffect(
        on(
          () => props.query,
          (query) => {
            const field = host.querySelector<HTMLInputElement>('input[type="search"]')

            if (!field || field.value === query) return
            field.value = query
            field.dispatchEvent(new InputEvent("input", { bubbles: true }))
          },
        ),
      )

      return (
        <div class="contents" ref={host}>
          <DialogManageModels />
        </div>
      )
    })

  onMount(open)

  return (
    <Button variant="neutral" onClick={open}>
      Open manage models dialog
    </Button>
  )
}

export default {
  title: "App/Dialogs/Manage Models",
  id: "app-dialog-manage-models",
  args: { query: "" },
  render: (args: { query: string }) => (
    <DialogStoryRuntime>
      <ManageModelsStory query={args.query} />
    </DialogStoryRuntime>
  ),
}

/** Default — documented for Open MAGO Kit API/type reference. */
export const Default = {}

/** ProviderSearch — documented for Open MAGO Kit API/type reference. */
export const ProviderSearch = { args: { query: "anthropic" } }

/** NoMatches — documented for Open MAGO Kit API/type reference. */
export const NoMatches = { args: { query: "missing-model-xyz" } }
