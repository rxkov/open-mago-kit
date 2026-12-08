/**
 * @file packages/app/src/shell/titlebar/sidebar-customized.standalone.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { NavigationStory } from "./navigation-story"

type Args = { width: number }

export default {
  title: "App/Desktop/Project sidebar",
  id: "app-desktop-project-sidebar",
  args: { width: 304 },
  argTypes: { width: { control: { type: "range", min: 192, max: 480, step: 8 } } },
}

/** ProjectGroups — documented for Open MAGO Kit API/type reference. */
export const ProjectGroups = { render: (args: Args) => <NavigationStory preset="projects" width={args.width} /> }

/** CollapsedCurrentProject — documented for Open MAGO Kit API/type reference. */
export const CollapsedCurrentProject = {
  render: (args: Args) => <NavigationStory preset="collapsed" width={args.width} />,
}
