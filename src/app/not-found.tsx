import Link from "next/link";
import { Guardian } from "@/components/mascot/guardian";

export default function NotFound() {
  return (
    <div className="mx-auto grid max-w-[88rem] gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[auto_1fr] lg:items-center">
      <Guardian mood="quiet" className="size-44" />
      <div>
        <p className="meta text-folha">Erro 404</p>
        <h1 className="display mt-3 text-[clamp(2.8rem,7vw,5rem)]">Esta trilha ainda não foi aberta.</h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">A página que você procurou não existe ou mudou de lugar. O guardião sugere voltar pelo começo.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">Voltar ao início</Link>
          <Link href="/territorios/meu-territorio/" className="btn btn-outline">Explorar meu território</Link>
        </div>
      </div>
    </div>
  );
}
