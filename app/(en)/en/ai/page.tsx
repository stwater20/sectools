import { AiPage, aiMetadata } from "@/components/pages/ai-page";

export const metadata = aiMetadata("en");

export default function Page() {
  return <AiPage locale="en" />;
}
