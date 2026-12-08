/**
 * @file packages/session-ui/src/message/agent-label.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export function agentLabel(agent: string | undefined, visible: boolean) {
  return visible && agent ? agent[0]?.toUpperCase() + agent.slice(1) : ""
}
