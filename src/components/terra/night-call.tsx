import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/** Fixed star field (deterministic, so server and client agree). */
const STARS = Array.from({ length: 46 }, (_, i) => {
  const x = (i * 73.13) % 100;
  const y = (i * 37.71) % 52;
  const r = i % 7 === 0 ? 1.4 : i % 3 === 0 ? 1 : 0.7;
  const o = 0.35 + ((i * 13) % 50) / 100;
  return { x, y, r, o };
});

/**
 * The closing call: night over rolling green hills, a quiet headline with one
 * italic word, and a single way in. Pure SVG and CSS, no images.
 */
export function NightCall() {
  return (
    <section
      aria-labelledby="chamada"
      className="relative isolate mx-2 mt-24 overflow-hidden rounded-[1.75rem] bg-[#1d2537] text-papel sm:mx-6 sm:mt-32 sm:rounded-[2.25rem]"
    >
      <svg aria-hidden className="absolute inset-0 -z-10 size-full" preserveAspectRatio="none" viewBox="0 0 1440 620">
        <defs>
          <linearGradient id="nc-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a2132" />
            <stop offset="0.55" stopColor="#2b3650" />
            <stop offset="1" stopColor="#3a4762" />
          </linearGradient>
          <radialGradient id="nc-moon" cx="0.78" cy="0.08" r="0.45">
            <stop offset="0" stopColor="#c9d3e6" stopOpacity="0.45" />
            <stop offset="1" stopColor="#c9d3e6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="nc-h1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a5a70" />
            <stop offset="1" stopColor="#36485a" />
          </linearGradient>
          <linearGradient id="nc-h2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3f5a52" />
            <stop offset="1" stopColor="#2c443c" />
          </linearGradient>
          <linearGradient id="nc-h3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a5a40" />
            <stop offset="1" stopColor="#24382a" />
          </linearGradient>
          <linearGradient id="nc-h4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f4a33" />
            <stop offset="1" stopColor="#16241a" />
          </linearGradient>
          <filter id="nc-soft" x="-5%" y="-20%" width="110%" height="140%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        <rect width="1440" height="620" fill="url(#nc-sky)" />
        <rect width="1440" height="620" fill="url(#nc-moon)" />
        {STARS.map((s, i) => (
          <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="#e8edf7" opacity={s.o} />
        ))}
        <path filter="url(#nc-soft)" fill="url(#nc-h1)" opacity="0.85" d="M0 300 C160 250 300 240 470 275 C640 310 760 250 930 238 C1110 226 1280 262 1440 250 V620 H0Z" />
        <path filter="url(#nc-soft)" fill="url(#nc-h2)" d="M0 372 C200 330 360 342 520 362 C700 384 860 330 1040 326 C1220 322 1340 350 1440 342 V620 H0Z" />
        <path filter="url(#nc-soft)" fill="url(#nc-h3)" d="M0 446 C180 412 340 420 560 440 C760 458 920 414 1120 410 C1280 406 1370 428 1440 424 V620 H0Z" />
        <path fill="url(#nc-h4)" d="M0 522 C220 490 420 500 640 516 C860 532 1040 492 1240 494 C1350 495 1410 506 1440 504 V620 H0Z" />
        <rect width="1440" height="620" fill="#0f1a14" opacity="0.12" />
      </svg>

      <div className="mx-auto flex max-w-4xl flex-col items-center px-6 py-24 text-center sm:py-32">
        <h2 id="chamada" className="display text-[clamp(2.6rem,7vw,5.6rem)] leading-[1.02] [text-shadow:0_2px_30px_rgb(10_16_28/0.35)]">
          Comece pelo <span className="accent">seu chão</span>
          <br />
          com o Gatoterra hoje.
        </h2>
        <p className="mt-7 max-w-md text-[0.95rem] leading-relaxed text-papel/80">
          Dados abertos, a fonte de cada número à vista e nenhuma localização pedida. Basta escolher um município.
        </p>
        <Link
          href="/territorios/meu-territorio/"
          className="group mt-9 inline-flex h-12 items-center gap-3 rounded-full bg-papel pr-1.5 pl-5 text-[0.95rem] text-floresta-2 transition-transform hover:-translate-y-0.5"
        >
          Explore seu território
          <span className="grid size-9 place-items-center rounded-full bg-floresta-2 text-papel transition-transform group-hover:rotate-45">
            <ArrowUpRight className="size-4" aria-hidden />
          </span>
        </Link>
      </div>
    </section>
  );
}
