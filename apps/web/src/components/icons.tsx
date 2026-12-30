import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function iconProps(props: IconProps): IconProps {
  return {
    width: 16,
    height: 16,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    ...props,
  };
}

export function IconHome(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M2.5 7.2 8 2.8l5.5 4.4V13a.8.8 0 0 1-.8.8H3.3A.8.8 0 0 1 2.5 13V7.2Z" />
      <path d="M6.2 13.8V9.2h3.6v4.6" />
    </svg>
  );
}

export function IconInbox(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M2.4 8.6 4 3.6h8l1.6 5v3.6a.8.8 0 0 1-.8.8H3.2a.8.8 0 0 1-.8-.8V8.6Z" />
      <path d="M2.4 8.6h3.1l.8 1.6h3.4l.8-1.6h3.1" />
    </svg>
  );
}

export function IconProjects(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <rect x="2.4" y="3.2" width="11.2" height="9.6" rx="1.4" />
      <path d="M2.4 6.4h11.2" />
    </svg>
  );
}

export function IconTeams(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <circle cx="6" cy="6" r="2" />
      <circle cx="10.6" cy="6.4" r="1.6" />
      <path d="M2.6 12.4c.4-1.8 1.8-2.8 3.4-2.8s3 1 3.4 2.8" />
      <path d="M9.4 9.8c1.2.2 2.2 1 2.6 2.6" />
    </svg>
  );
}

export function IconSettings(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <circle cx="8" cy="8" r="2.1" />
      <path d="M8 2.4v1.4M8 12.2v1.4M2.4 8h1.4M12.2 8h1.4M4 4l1 1M11 11l1 1M12 4l-1 1M5 11l-1 1" />
    </svg>
  );
}

export function IconBilling(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <rect x="2.2" y="4" width="11.6" height="8" rx="1.4" />
      <path d="M2.2 6.6h11.6" />
    </svg>
  );
}

export function IconOrgs(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <rect x="2.4" y="4.2" width="5" height="8.4" rx="1" />
      <rect x="8.6" y="2.8" width="5" height="9.8" rx="1" />
    </svg>
  );
}

export function IconAdmin(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M8 2.4 13.2 4.6v3.3c0 3-2.1 5.1-5.2 5.9-3.1-.8-5.2-2.9-5.2-5.9V4.6L8 2.4Z" />
    </svg>
  );
}

export function IconProfile(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <circle cx="8" cy="6" r="2.2" />
      <path d="M3.4 13c.6-2.2 2.3-3.4 4.6-3.4s4 1.2 4.6 3.4" />
    </svg>
  );
}

export function IconChevron(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M4.4 6.2 8 9.8l3.6-3.6" />
    </svg>
  );
}

export function IconPlus(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M8 3.2v9.6M3.2 8h9.6" />
    </svg>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <circle cx="7.2" cy="7.2" r="3.6" />
      <path d="m10 10 3.2 3.2" />
    </svg>
  );
}

export function IconMenu(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M3 5h10M3 8h10M3 11h10" />
    </svg>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={className}
      aria-hidden="true"
      style={{
        display: 'inline-flex',
        width: className?.includes('h-10') ? 40 : 18,
        height: className?.includes('h-10') ? 40 : 18,
        borderRadius: 999,
        background:
          'conic-gradient(from 210deg, currentColor 0 18%, transparent 18% 28%, currentColor 28% 46%, transparent 46% 56%, currentColor 56% 74%, transparent 74% 84%, currentColor 84% 100%)',
        color: 'var(--text)',
        boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 0.12)',
      }}
    />
  );
}
