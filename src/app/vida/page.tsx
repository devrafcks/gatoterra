import { DomainPage, domainMetadata } from "@/components/terra/domain-page";

export const metadata = domainMetadata("vida");

export default function Page() {
  return <DomainPage slug="vida" />;
}
