export function IndoRaajjeLogo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M12 2L22 12L12 22L2 12L12 2Z" fill="#2cac66" />
        <path
          d="M12 6.5L17.5 12L12 17.5L6.5 12L12 6.5Z"
          fill={dark ? "#f9f9ff" : "#05051e"}
        />
      </svg>
      <span
        className={`text-xl md:text-[22px] font-bold tracking-[0.14em] uppercase transition-colors duration-300 ${
          dark ? "text-[#05051e]" : "text-[#f9f9ff]"
        }`}
      >
        INDORAAJJE
      </span>
    </span>
  );
}
