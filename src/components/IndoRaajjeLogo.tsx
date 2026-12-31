export function IndoRaajjeLogo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/indoraajje-express-logo.jpg"
        alt="IndoRaajje Express"
        width={34}
        height={34}
        className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-black/10"
      />
      <span className="flex flex-col leading-[0.95]">
        <span
          className={`text-base font-extrabold tracking-tight uppercase transition-colors duration-300 ${
            dark ? "text-[#0068A8]" : "text-[#f9f9ff]"
          }`}
        >
          INDORAAJJE
        </span>
        <span
          className={`-mt-0.5 text-[10px] font-bold tracking-[0.22em] uppercase transition-colors duration-300 ${
            dark ? "text-[#E01A35]" : "text-white/85"
          }`}
        >
          EXPRESS
        </span>
      </span>
    </span>
  );
}
