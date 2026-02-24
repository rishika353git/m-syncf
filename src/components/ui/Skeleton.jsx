import React from 'react';
import { theme } from '../../theme';

export function Skeleton({ width, height = 16, borderRadius = theme.radii.sm, style }) {
  return (
    <div
      style={{
        width: width || '100%',
        height,
        borderRadius,
        background: `linear-gradient(90deg, ${theme.dark.surfaceHover} 25%, ${theme.dark.surface} 50%, ${theme.dark.surfaceHover} 75%)`,
        backgroundSize: '200% 100%',
        animation: 'skeleton-shimmer 1.2s ease-in-out infinite',
        ...style,
      }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div style={{ padding: theme.spacing[5] }}>
      <Skeleton height={20} width="60%" style={{ marginBottom: theme.spacing[3] }} />
      <Skeleton height={14} style={{ marginBottom: theme.spacing[2] }} />
      <Skeleton height={14} width="80%" style={{ marginBottom: theme.spacing[2] }} />
      <Skeleton height={14} width="40%" />
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div style={{ padding: theme.spacing[4] }}>
      <div style={{ display: 'flex', gap: theme.spacing[4], marginBottom: theme.spacing[4] }}>
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} height={14} width={`${100 / cols}%`} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: 'flex', gap: theme.spacing[4], marginBottom: theme.spacing[3] }}>
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} height={12} width={`${100 / cols}%`} />
          ))}
        </div>
      ))}
    </div>
  );
}
