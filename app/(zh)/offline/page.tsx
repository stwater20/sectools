import { OfflinePage, offlineMetadata } from "@/components/pages/offline-page";

export const metadata = offlineMetadata("zh");

export default function Page() {
  return <OfflinePage locale="zh" />;
}
