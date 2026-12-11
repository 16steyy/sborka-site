// Небольшой набор иконок. Штрих 1.6, без заливки, чтобы рядом с текстом они не спорили с ним.

const S = ({ children, size = 18, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...p}>
    {children}
  </svg>
);

export const IconSearch = (p) => (
  <S {...p}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></S>
);
export const IconDownload = (p) => (
  <S {...p}><path d="M12 4v11" /><path d="m7 10.5 5 5 5-5" /><path d="M5 19.5h14" /></S>
);
export const IconMenu = (p) => (
  <S {...p}><path d="M4 7h16M4 12h16M4 17h16" /></S>
);
export const IconClose = (p) => (
  <S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>
);
export const IconSun = (p) => (
  <S {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></S>
);
export const IconMoon = (p) => (
  <S {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></S>
);
export const IconCheck = (p) => (
  <S {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></S>
);
export const IconDash = (p) => (
  <S {...p}><path d="M7 12h10" /></S>
);
export const IconExternal = (p) => (
  <S size={14} {...p}><path d="M14 5h5v5" /><path d="M19 5l-8 8" /><path d="M17 14v4.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H10" /></S>
);
export const IconTelegram = (p) => (
  <S {...p}><path d="M21 4.5 2.8 11.4c-.7.3-.7 1.2 0 1.4l4.4 1.4 1.7 5.3c.2.6.9.8 1.4.4l2.5-2.1 4.6 3.4c.5.4 1.3.1 1.4-.6L21.9 5.4c.1-.6-.4-1.1-.9-.9Z" /><path d="m7.2 14.2 9.3-6.2-7 7.6" /></S>
);
export const IconWindows = (p) => (
  <S {...p}><path d="M3.5 5.5 10.5 4.5v7h-7zM13 4.1l7.5-1.1v8.5H13zM3.5 13h7v6.5l-7-1zM13 13h7.5v8l-7.5-1.1z" /></S>
);
export const IconLinux = (p) => (
  <S {...p}><path d="M12 3c-2 0-3.2 1.7-3.2 4 0 1.2.2 2-.6 3.3C7 12 5.5 14 5.8 16.6c.1.9-1.6 1.2-1.3 2.4.3 1.1 2.2.8 3.5 1.6 1.2.7 2.5.6 3-.4h2c.5 1 1.8 1.1 3 .4 1.3-.8 3.2-.5 3.5-1.6.3-1.2-1.4-1.5-1.3-2.4.3-2.6-1.2-4.6-2.4-6.3-.8-1.3-.6-2.1-.6-3.3 0-2.3-1.2-4-3.2-4Z" /><circle cx="10.6" cy="7.4" r=".5" /><circle cx="13.4" cy="7.4" r=".5" /><path d="M10.6 9.4 12 10.4l1.4-1" /></S>
);
export const IconArrowUpRight = (p) => (
  <S {...p}><path d="M8 16 16 8M9 8h7v7" /></S>
);
export const IconPlus = (p) => (
  <S {...p}><path d="M12 5v14M5 12h14" /></S>
);
export const IconRss = (p) => (
  <S {...p}><path d="M5 5a14 14 0 0 1 14 14M5 11a8 8 0 0 1 8 8" /><circle cx="6" cy="18" r="1" /></S>
);
