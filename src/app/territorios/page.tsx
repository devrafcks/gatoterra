import { DomainPage, domainMetadata } from "@/components/terra/domain-page";

export const metadata = domainMetadata("territorios");

export default function Page() {
  return <DomainPage slug="territorios" />;
}
