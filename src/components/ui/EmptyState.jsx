import React from 'react';
import { theme } from '../../theme';

const icons = {
  inbox: '📬',
  contacts: '👤',
  tasks: '✅',
  sync: '🔄',
  search: '🔍',
  settings: '⚙️',
  default: '📭',
};

export function EmptyState({
  icon = 'default',
  title = 'No data yet',
  description,
  action,
  emoji,
}) {
  const displayIcon = emoji || icons[icon] || icons.default;
  return (
    <div
      style={{
        textAlign: 'center',
        padding: theme.spacing[10],
        color: theme.dark.textMuted,
      }}
    >
      <div style={{ fontSize: 48, marginBottom: theme.spacing[4], lineHeight: 1 }}>
        {displayIcon}
      </div>
      <h3
        style={{
          margin: 0,
          fontSize: theme.typography.fontSize.lg,
          fontWeight: theme.typography.fontWeight.semibold,
          color: theme.dark.text,
        }}
      >
        {title}
      </h3>
      {description && (
        <p
          style={{
            margin: `${theme.spacing[2]} 0 ${theme.spacing[4]}`,
            fontSize: theme.typography.fontSize.sm,
            maxWidth: 320,
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: theme.spacing[4] }}>{action}</div>}
    </div>
  );
}
