import { WorkProjectLayout } from "@/components/work-project-layout"
import { coreDeliveryAppProject } from "@/lib/work-projects"

export default function CoreDeliveryAppPage() {
  return <WorkProjectLayout {...coreDeliveryAppProject} />
}
