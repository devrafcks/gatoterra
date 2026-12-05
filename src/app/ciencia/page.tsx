import { DomainPage, domainMetadata } from "@/components/terra/domain-page";

export const metadata = domainMetadata("ciencia");

export default function Page() {
  return <DomainPage slug="ciencia" />;
}
