import React from 'react';
import { theme } from '../../theme';

const isDark = true;
const iconSize = 18;
const inputBase = {
  width: '100%',
  padding: `${theme.spacing[3]} ${theme.spacing[4]}`,
  fontFamily: theme.typography.fontFamily,
  fontSize: theme.typography.fontSize.sm,
  color: isDark ? theme.dark.text : theme.colors.neutral[800],
  background: isDark ? theme.dark.surfaceHover : theme.colors.white,
  border: `1px solid ${isDark ? theme.dark.borderLight : theme.colors.neutral[300]}`,
  borderRadius: theme.radii.md,
  outline: 'none',
  transition: `border-color ${theme.transition.fast}, box-shadow ${theme.transition.fast}`,
  minHeight: 44,
  boxSizing: 'border-box',
};

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  containerStyle,
  containerClassName,
  ...props
}) {
  const labelColor = isDark ? theme.dark.textSecondary : theme.colors.neutral[700];
  const iconColor = isDark ? theme.dark.textMuted : theme.colors.neutral[500];
  return (
    <div className={containerClassName} style={{ marginBottom: theme.spacing[4], ...containerStyle }}>
      {label && (
        <label
          style={{
            display: 'block',
            marginBottom: theme.spacing[1],
            fontSize: theme.typography.fontSize.sm,
            fontWeight: theme.typography.fontWeight.medium,
            color: labelColor,
          }}
        >
          {label}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {leftIcon && (
          <span style={{ position: 'absolute', left: theme.spacing[4], color: iconColor, display: 'flex', pointerEvents: 'none' }}>
            {leftIcon}
          </span>
        )}
        <input
          style={{
            ...inputBase,
            paddingLeft: leftIcon ? theme.spacing[4] + iconSize + theme.spacing[2] : undefined,
            paddingRight: rightIcon ? theme.spacing[4] + iconSize + theme.spacing[2] : undefined,
            borderColor: error ? theme.colors.error[500] : undefined,
            boxShadow: error ? `0 0 0 2px ${theme.colors.error[500]}30` : undefined,
          }}
          aria-invalid={!!error}
          {...props}
        />
        {rightIcon && (
          <span style={{ position: 'absolute', right: theme.spacing[4], color: iconColor, display: 'flex', alignItems: 'center' }}>
            {rightIcon}
          </span>
        )}
      </div>
      {error && (
        <p style={{ margin: `${theme.spacing[1]} 0 0`, fontSize: theme.typography.fontSize.xs, color: theme.colors.error[500] }}>
          {error}
        </p>
      )}
      {hint && !error && (
        <p style={{ margin: `${theme.spacing[1]} 0 0`, fontSize: theme.typography.fontSize.xs, color: theme.dark.textMuted }}>
          {hint}
        </p>
      )}
    </div>
  );
}
