import { DomainPage, domainMetadata } from "@/components/terra/domain-page";

export const metadata = domainMetadata("monitor");

export default function Page() {
  return <DomainPage slug="monitor" />;
}
