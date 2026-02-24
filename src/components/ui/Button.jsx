import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { theme } from '../../theme';

const isDark = true;

const variants = {
  primary: {
    background: theme.colors.accent[500],
    color: theme.colors.white,
    border: 'none',
    boxShadow: isDark ? `0 0 20px ${theme.dark.accentGlow}` : theme.shadows.sm,
  },
  secondary: {
    background: isDark ? theme.dark.surfaceHover : theme.colors.white,
    color: isDark ? theme.dark.text : theme.colors.neutral[700],
    border: `1px solid ${isDark ? theme.dark.borderLight : theme.colors.neutral[300]}`,
  },
  accent: {
    background: theme.colors.accent[500],
    color: theme.colors.white,
    border: 'none',
    boxShadow: isDark ? `0 0 20px ${theme.dark.accentGlow}` : theme.shadows.sm,
  },
  ghost: {
    background: 'transparent',
    color: isDark ? theme.dark.textSecondary : theme.colors.neutral[600],
    border: 'none',
  },
  danger: {
    background: theme.colors.error[500],
    color: theme.colors.white,
    border: 'none',
  },
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  leftIcon,
  rightIcon,
  fullWidth,
  type = 'button',
  ...props
}) {
  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing[2],
    fontFamily: theme.typography.fontFamily,
    fontWeight: theme.typography.fontWeight.semibold,
    borderRadius: theme.radii.md,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1,
    transition: `all ${theme.transition.fast}`,
    border: 'none',
    outline: 'none',
    width: fullWidth ? '100%' : 'auto',
  };
  const sizes = {
    sm: { padding: `${theme.spacing[1]} ${theme.spacing[3]}`, fontSize: theme.typography.fontSize.xs },
    md: { padding: `${theme.spacing[2]} ${theme.spacing[4]}`, fontSize: theme.typography.fontSize.sm },
    lg: { padding: `${theme.spacing[3]} ${theme.spacing[5]}`, fontSize: theme.typography.fontSize.base },
  };
  const hoverGlow = (variant === 'primary' || variant === 'accent') && isDark ? { boxShadow: theme.darkShadows.glowAccent } : { boxShadow: theme.shadows.lg };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      style={{
        ...base,
        ...variants[variant],
        ...sizes[size],
      }}
      whileHover={!(disabled || loading) ? { scale: 1.02, ...hoverGlow } : {}}
      whileTap={!(disabled || loading) ? { scale: 0.98 } : {}}
      {...props}
    >
      {loading ? (
        <Loader2 size={size === 'sm' ? 14 : 18} style={{ animation: 'spin 0.8s linear infinite' }} />
      ) : (
        <>
          {leftIcon}
          {children}
          {rightIcon}
        </>
      )}
    </motion.button>
  );
}
