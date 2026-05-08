import type { WorkProjectLayoutProps } from "@/components/work-project-layout"

export const webOrderSystemProject: WorkProjectLayoutProps = {
  label: "Client Web Order Form",
  title: "Optimizing Guest Conversion by Simplifying Complex Shipping Workflows",
  problem:
    "Non-registered guests hit a dense shipping form at checkout—too many fields, unclear dependencies, and fear of errors slowed commitment and inflated abandonment.",
  solutionThesis:
    "I reframed checkout as a calm, three-step path: logic-driven grouping, fewer inputs, and inline guidance so guests could finish bookings faster with less support load.",
  myRole: "Lead Product Designer (Web)",
  processTags: [
    "Expert Review",
    "User Research",
    "Information Architecture",
    "Wireframe",
    "UI Design",
  ],
  solutions: [
    {
      title: "Logic-Driven Grouping",
      description:
        "Reorganized 20+ scattered data fields into 3 intuitive categories (Sender, Recipient, Parcel Details) to align with the user's natural mental model.",
    },
    {
      title: "Streamlined Data Logic",
      description:
        "Consolidated redundant fields and removed repetitive inputs, significantly shortening the path to order completion.",
    },
    {
      title: "Contextual Guidance",
      description:
        "Integrated clear tooltips and inline hints for technical logistics terms, providing help specifically at common drop-off points.",
    },
    {
      title: "Smart Validation",
      description:
        "Implemented auto-complete address features and real-time error feedback to minimize delivery failures caused by manual typos.",
    },
    {
      title: "Pricing Transparency",
      description:
        "Introduced real-time shipping estimates during the form-filling process to build trust and prevent abandonment at the final payment step.",
    },
  ],
  galleryCaption:
    "Strategic grouping and contextual hints reduced form-completion time by 30%.",
}

export const agentOnboardingProject: WorkProjectLayoutProps = {
  label: "Agent Onboarding",
  title: "Reducing User Drop-off Through a Guided, Auto-Saving Registration Flow",
  problem:
    "Agents dropped out mid-registration when verification felt opaque and any interruption meant restarting long forms—support then carried the cost in 1-on-1 tickets.",
  solutionThesis:
    "I rebuilt the journey around expectations and resilience: a upfront checklist, autosave on every step, and a re-upload path so progress and trust survived real-world interruptions.",
  myRole: "Lead Product Designer (Mobile & UX)",
  processTags: ["User Research", "Journey Mapping", "Wireframe", "UI Design", "Prototyping"],
  solutions: [
    {
      title: "Pre-flight Checklist",
      description:
        "Listed all required documents and estimated completion time upfront, ensuring agents are fully prepared before starting.",
    },
    {
      title: "Categorized Step-Form",
      description:
        "Organized the high-friction signup into a clear, stepped progression: Basic Info > Vehicle Info > Document Upload > Bank Details.",
    },
    {
      title: "Data Resilience (Auto-save)",
      description:
        "Implemented background auto-save on every screen to protect data during app switches or technical interruptions.",
    },
    {
      title: "Non-linear Re-submission",
      description:
        'Designed a dedicated "Document Recovery" portal for agents to fix rejected files without having to restart the entire application.',
    },
    {
      title: "Phone Validation Integration",
      description:
        "Streamlined the SMS verification process within the flow to ensure security without breaking the user experience.",
    },
  ],
  galleryCaption:
    "The auto-save mechanism significantly slashed 1-on-1 operational support tickets.",
}

export const coreDeliveryAppProject: WorkProjectLayoutProps = {
  label: "Delivery Agent App",
  title: "Eliminating Delivery Errors Through Field-Tested Information Hierarchy",
  problem:
    "In the field, agents made costly mistakes when weight, timing, and client rules competed with generic UI—sunlight, gloves, and hurry amplified mis-taps and wrong confirmations.",
  solutionThesis:
    "I embedded research into the build: role-playing runs exposed true decision drivers, then I reshaped hierarchy, contrast, and confirmation so the interface matched outdoor, high-stress work.",
  myRole: "Lead Product Designer (Mobile & Research)",
  processTags: [
    "Field Research",
    "Role-playing",
    "Information Hierarchy",
    "UI Design",
    "Usability Testing",
  ],
  solutions: [
    {
      title: "Field-Tested Hierarchy",
      description:
        "Re-prioritized the UI based on role-playing findings, placing Parcel Weight and Dimensions as top-level decision drivers.",
    },
    {
      title: "Error-Proof Interactions",
      description:
        "Replaced tap-buttons with Slide-to-Confirm gestures for critical tasks to prevent accidental triggers during physical handling.",
    },
    {
      title: "Visual Itinerary Planning",
      description:
        "Redesigned the order list with high-contrast distance and timing indicators to help agents plan routes at a glance.",
    },
    {
      title: "Special Requirement Highlights",
      description:
        "Introduced bold visual cues for client-specific instructions, ensuring high-value or fragile items are handled correctly.",
    },
    {
      title: "Operational Transparency",
      description:
        "Added clear breakdowns of rewards and potential late-delivery deductions to help agents manage their earnings and expectations.",
    },
  ],
  galleryCaption:
    "Real-world testing led to a high-contrast UI designed for outdoor, high-stress environments.",
}

export const logisticInnovationProject: WorkProjectLayoutProps = {
  label: "Mobile Warehouse System",
  title: "Digitizing Manual Logistics with a High-Precision Bulk Dispatching System",
  problem:
    "District-scale dispatch relied on paper, phone tags, and ad-hoc van coordination—accuracy broke under volume and leadership lacked a live picture of stock in motion.",
  solutionThesis:
    "I designed the “Mobile Warehouse” logic: vans as moving hubs, batch scanning at hand-off, and a digital ledger so bulk flows stayed precise and auditable without the old manual chaos.",
  myRole: "Lead Product Designer (System Architecture)",
  processTags: [
    "Service Design",
    "Field Trip",
    "System Architecture",
    "Workflow Mapping",
    "UI Design",
  ],
  solutions: [
    {
      title: "Moving Hub Logic",
      description:
        'Architected the system logic that treats vans as moving distribution hubs, enabling efficient "Van-to-Agent" local dispatching.',
    },
    {
      title: "Batch Scanning Workflow",
      description:
        "Designed a high-speed scanning interface for drivers and agents to reconcile large volumes of parcels in seconds.",
    },
    {
      title: "Instant Visual Feedback",
      description:
        'Implemented a "Success/Error" signaling system during scanning to ensure 100% data accuracy during the physical hand-off.',
    },
    {
      title: "Real-time Reconciliation",
      description:
        "Digitized all hand-off records into a synchronized ledger, eliminating manual paper logs and providing instant admin visibility.",
    },
    {
      title: "Role-Specific Dashboards",
      description:
        "Created tailored views for both drivers (managing bulk load) and agents (accepting individual district orders).",
    },
  ],
  galleryCaption:
    "Digitizing the manual dispatch process enabled the business to scale district-level operations with full transparency.",
}
