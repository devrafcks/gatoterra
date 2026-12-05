import { DomainPage, domainMetadata } from "@/components/terra/domain-page";

export const metadata = domainMetadata("memoria");

export default function Page() {
  return <DomainPage slug="memoria" />;
}
