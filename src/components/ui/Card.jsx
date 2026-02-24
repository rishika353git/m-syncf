import React from 'react';
import { motion } from 'framer-motion';
import { theme } from '../../theme';

const isDark = true; // app uses dark theme

export function Card({ children, padding = 'md', hover, style, ...props }) {
  const paddingMap = {
    none: 0,
    sm: theme.spacing[3],
    md: theme.spacing[5],
    lg: theme.spacing[6],
  };
  const bg = isDark ? theme.dark.surface : theme.colors.white;
  const shadow = isDark ? theme.darkShadows.card : theme.shadows.md;
  const shadowHover = isDark ? theme.darkShadows.cardHover : theme.shadows.lg;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      style={{
        background: bg,
        borderRadius: theme.radii.lg,
        boxShadow: shadow,
        padding: paddingMap[padding],
        transition: `box-shadow ${theme.transition.normal}, border-color ${theme.transition.normal}`,
        border: isDark ? `1px solid ${theme.dark.border}` : undefined,
        ...style,
      }}
      whileHover={hover ? { boxShadow: shadowHover } : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function CardHeader({ title, subtitle, action, style }) {
  const titleColor = isDark ? theme.dark.text : theme.colors.neutral[800];
  const subtitleColor = isDark ? theme.dark.textSecondary : theme.colors.neutral[500];
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: theme.spacing[3],
        marginBottom: theme.spacing[4],
        ...style,
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: theme.typography.fontSize.lg, fontWeight: theme.typography.fontWeight.semibold, color: titleColor }}>
          {title}
        </h2>
        {subtitle && (
          <p style={{ margin: `${theme.spacing[1]} 0 0`, fontSize: theme.typography.fontSize.sm, color: subtitleColor }}>
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
