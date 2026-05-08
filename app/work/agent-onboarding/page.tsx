import { WorkProjectLayout } from "@/components/work-project-layout"
import { agentOnboardingProject } from "@/lib/work-projects"

export default function AgentOnboardingPage() {
  return <WorkProjectLayout {...agentOnboardingProject} />
}
