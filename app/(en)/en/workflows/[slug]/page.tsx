import { WorkflowPage, workflowMetadata } from "@/components/pages/workflow-page";
import { workflows } from "@/lib/workflows";

export const dynamicParams = false;
export function generateStaticParams() { return workflows.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return workflowMetadata((await params).slug, "en");
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <WorkflowPage slug={(await params).slug} locale="en" />;
}
