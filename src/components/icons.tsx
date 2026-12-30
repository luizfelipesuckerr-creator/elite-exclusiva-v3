import type { SVGProps } from "react";

const P = {
  home: <><path d="M4 11 12 4l8 7" /><path d="M6 9.5V20h12V9.5" /></>,
  hanger: <><path d="M12 9V7.6a2.1 2.1 0 1 0-2-2.1" /><path d="M12 9 3.4 15.4A1.4 1.4 0 0 0 4.2 18h15.6a1.4 1.4 0 0 0 .8-2.6Z" /></>,
  tag: <><path d="M12.6 3.5H20.5v7.9l-8.6 8.7a1.6 1.6 0 0 1-2.3 0l-5.7-5.7a1.6 1.6 0 0 1 0-2.3Z" /><circle cx="16.4" cy="7.6" r="1.2" /></>,
  spark: <path d="M12 3c.7 5 3 8 8.5 9-5.5 1-7.8 4-8.5 9-.7-5-3-8-8.5-9C9 11 11.3 8 12 3Z" />,
  chat: <path d="M20.5 11.7a8.2 8.2 0 0 1-12 7.3L4 20.3l1.3-4.2a8.2 8.2 0 1 1 15.2-4.4Z" />,
  instagram: <><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.7" /><circle cx="16.5" cy="7.5" r=".6" fill="currentColor" /></>,
  whatsapp: <><path d="M20.3 11.7a8.2 8.2 0 0 1-12.1 7.2L4 20l1.2-4.1a8.2 8.2 0 1 1 15.1-4.2Z" /><path d="M9 8.3c-.6 1-.2 2.7 1.5 4.4s3.5 2.3 4.5 1.7l.3-1.3-1.7-.9-.9.8c-.9-.4-1.7-1.2-2.1-2.1l.8-.9-.9-1.8Z" /></>,
  arrow: <><path d="M4 12h16" /><path d="m14 6 6 6-6 6" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  expand: <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  camera: <><path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4Z" /><circle cx="12" cy="13" r="3.5" /></>,
  calendar: <><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>,
  settings: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>,
  exit: <><path d="M10 4H5v16h5" /><path d="M10 12h10M16 8l4 4-4 4" /></>,
  image: <><rect x="4" y="5" width="16" height="14" rx="2" /><circle cx="9" cy="10" r="1.5" /><path d="m5 18 5-4.5 3 2.5 3-3 4 4" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
} as const;
export type IconName = keyof typeof P;

export function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {P[name]}
    </svg>
  );
}
