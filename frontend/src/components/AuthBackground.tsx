import React from 'react';

const grain = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

/** Shared mesh-gradient backdrop. Use `fixed` for long, scrolling pages. */
export const AuthBackground: React.FC<{ fixed?: boolean }> = ({ fixed = false }) => {
  const pos = fixed ? 'fixed' : 'absolute';
  return (
  <>
    <div
      aria-hidden
      className={`${pos} inset-0 pointer-events-none`}
      style={{
        background: `
          radial-gradient(ellipse 60% 55% at 5% 8%, #60a5fa 0%, transparent 65%),
          radial-gradient(ellipse 50% 50% at 95% 15%, #a5b4fc 0%, transparent 65%),
          radial-gradient(ellipse 55% 55% at 100% 80%, #7dd3fc 0%, transparent 65%),
          radial-gradient(ellipse 60% 55% at 0% 95%, #3b82f6 0%, transparent 65%),
          radial-gradient(ellipse 45% 40% at 50% 50%, #ffffff 0%, transparent 75%),
          linear-gradient(to bottom, #dbeafe, #f1f5f9)
        `,
      }}
    />
    <div
      aria-hidden
      className={`${pos} inset-0 pointer-events-none opacity-20 mix-blend-multiply`}
      style={{ backgroundImage: grain }}
    />
  </>
  );
};