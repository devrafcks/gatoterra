"use client";

import { useRouter } from "next/navigation";
import { MunicipioPicker } from "@/components/terra/municipio-picker";

export function HeroSearch() {
  const router = useRouter();
  return (
    <MunicipioPicker
      size="lg"
      label="Busque o seu município"
      placeholder="Busque o seu município"
      onSelect={(m) => router.push(`/territorios/meu-territorio/?ibge=${m.id}`)}
    />
  );
}
