import { useAppStore } from '@/store'
import { resolveDefaultAgentForWorktree } from '@/lib/agent-session/launch/shortcuts/agent-tab-shortcuts'
import { agentTabLaunchStore } from '@/lib/agent-session/launch/new-tab/launch-agent-execution-context'
import type { TuiAgent } from '../../../../shared/agent-launch/catalog/tui-agent'
import type { ExecutionHostId } from '../../../../shared/execution-host/execution-host'
import { launchAgentInNewTabWithOutcome } from '@/lib/agent-session/launch/new-tab/launch-agent-in-new-tab'

import { createNonSecureContextUuid } from '../../../../shared/identifiers/non-secure-context-uuid'
import { onboardingAgentChatIntent } from './onboarding-agent-chat-intent'
import { captureAgentTabLaunchContext } from '@/lib/agent-session/launch/pane/agent-tab-launch-context'
import { activateAndRevealWorkspaceWithOutcome } from '@/lib/workspace/activation/worktree-activation'
import { reportAgentWorkspaceActivation } from '@/lib/workspace/activation/worktree-activation-outcome'
import { workspaceKindForWorktreeId } from '../../../../shared/agent-launch/contracts/workspace-launch-kind'

export async function launchOnboardingCompletionAgent(
  worktreeId: string,
  agent: TuiAgent | null | undefined,
  workspaceExecutionHostId?: ExecutionHostId
): Promise<void> {
  if (agent === undefined) {
    agent = await resolveDefaultAgentForWorktree(
      () => agentTabLaunchStore(useAppStore.getState(), { worktreeId, workspaceExecutionHostId }),
      worktreeId
    ).catch(() => null)
  }
  if (!agent) {
    return
  }
  const store = agentTabLaunchStore(useAppStore.getState(), {
    worktreeId,
    workspaceExecutionHostId
  })
  launchAgentInNewTabWithOutcome({
    requestId: createNonSecureContextUuid(),
    ...captureAgentTabLaunchContext(worktreeId),
    agent,
    worktreeId,
    workspaceExecutionHostId,
    requestedSurface: onboardingAgentChatIntent(store, agent, {
      kind: workspaceKindForWorktreeId(worktreeId),
      worktreeId,
      executionHostId: workspaceExecutionHostId
    }),
    launchSource: 'onboarding',
    beforeSurfaceOpen: () =>
      reportAgentWorkspaceActivation(
        activateAndRevealWorkspaceWithOutcome(worktreeId, {
          agent,
          providesInitialSurface: true,
          executionHostId: workspaceExecutionHostId,
          sidebarRevealBehavior: 'auto'
        }),
        agent
      )
  })
}
