export function IndoRaajjeLogo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/indoraajje-icon-transparent.png"
        alt=""
        width={28}
        height={28}
        aria-hidden="true"
        className="h-7 w-7 shrink-0 rounded-[4px] object-contain"
      />
      <span
        className={`text-xl md:text-[22px] font-bold tracking-[0.14em] uppercase transition-colors duration-300 ${
          dark ? "text-[var(--dark-main)]" : "text-[#f9f9ff]"
        }`}
      >
        INDORAAJJE
      </span>
    </span>
  );
}
