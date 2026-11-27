import type { TuiAgent } from '../../../../shared/agent-launch/catalog/tui-agent'
import {
  buildAgentLaunchRouteInput,
  type AgentLaunchRouteStore,
  type ProspectiveWorkspace
} from '@/lib/agent-session/launch/routing/agent-launch-route-input'
import { resolveAgentLaunchRoute } from '@/lib/agent-session/launch/routing/agent-launch-routing'

export function onboardingAgentChatIntent(
  store: AgentLaunchRouteStore,
  agent: TuiAgent,
  workspace: ProspectiveWorkspace
): 'chat' | undefined {
  return resolveAgentLaunchRoute(
    buildAgentLaunchRouteInput(store, {
      agent,
      workspace
    })
  ) === 'structured-native-chat'
    ? 'chat'
    : undefined
}
