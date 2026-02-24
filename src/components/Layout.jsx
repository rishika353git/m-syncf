/**
 * Shared layout: dark sidebar + dark main. Premium SaaS (Indigo/Teal, dark theme).
 */
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Mail, Users, CheckSquare, Shield, Settings as SettingsIcon, LogOut, ChevronRight } from 'lucide-react';
import { theme } from '../theme';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', exact: true, icon: LayoutDashboard },
  { path: '/dashboard/crm', label: 'Synced Emails', icon: Mail },
  { path: '/dashboard/contacts', label: 'Contacts', icon: Users },
  { path: '/dashboard/tasks', label: 'Tasks', icon: CheckSquare },
  { path: '/dashboard/settings', label: 'Settings', icon: SettingsIcon },
  { path: '/admin', label: 'Admin', adminOnly: true, icon: Shield },
];

export default function Layout({ children, profile, onLogout }) {
  const location = useLocation();
  const isAdmin = profile?.role === 'admin';

  return (
    <div style={styles.wrapper}>
      <aside style={styles.sidebar}>
        <div style={styles.logoRow}>
          <img src="/logo.png" alt="M-Sync" style={styles.logoImg} />
          <span style={styles.brand}>M-Sync</span>
        </div>
        <nav style={styles.nav}>
          {navItems.map((item, i) => {
            if (item.adminOnly && !isAdmin) return null;
            const isActive = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03, duration: 0.2 }}
              >
                <Link
                  to={item.path}
                  style={{
                    ...styles.navItem,
                    ...(isActive ? styles.navItemActive : {}),
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                      e.currentTarget.style.color = 'rgba(255,255,255,0.95)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = '';
                      e.currentTarget.style.color = '';
                    }
                  }}
                >
                  {Icon && <Icon size={20} style={{ flexShrink: 0, opacity: isActive ? 1 : 0.9 }} />}
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {isActive && <ChevronRight size={18} style={{ flexShrink: 0 }} />}
                </Link>
              </motion.div>
            );
          })}
        </nav>
        <div style={styles.sidebarFooter}>
          <span style={styles.userEmail} title={profile?.email}>
            {profile?.email}
          </span>
          <motion.button
            type="button"
            onClick={onLogout}
            style={styles.logoutBtn}
            whileHover={{ background: 'rgba(255,255,255,0.15)' }}
            whileTap={{ scale: 0.98 }}
          >
            <LogOut size={16} />
            Log out
          </motion.button>
        </div>
      </aside>
      <main style={styles.main}>{children}</main>
    </div>
  );
}

const styles = {
  wrapper: {
    display: 'flex',
    minHeight: '100vh',
    background: theme.dark.bg,
    position: 'relative',
    zIndex: 1,
  },
  sidebar: {
    width: 280,
    minWidth: 280,
    background: `linear-gradient(180deg, ${theme.dark.bgElevated} 0%, #0f172a 100%)`,
    color: theme.colors.white,
    display: 'flex',
    flexDirection: 'column',
    borderRight: `1px solid ${theme.dark.border}`,
    boxShadow: '4px 0 24px rgba(0,0,0,0.2)',
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing[3],
    padding: theme.spacing[6],
    borderBottom: `1px solid ${theme.dark.border}`,
  },
  logoImg: {
    width: 40,
    height: 40,
    borderRadius: theme.radii.md,
    objectFit: 'cover',
    flexShrink: 0,
    boxShadow: theme.darkShadows.card,
  },
  brand: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    letterSpacing: '-0.02em',
  },
  nav: {
    flex: 1,
    padding: theme.spacing[4],
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing[1],
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing[3],
    padding: `${theme.spacing[3]} ${theme.spacing[4]}`,
    minHeight: 44,
    color: 'rgba(255,255,255,0.78)',
    textDecoration: 'none',
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.medium,
    borderRadius: theme.radii.md,
    transition: 'background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease',
  },
  navItemActive: {
    background: 'rgba(45, 212, 191, 0.18)',
    color: theme.dark.accent,
    borderLeft: `4px solid ${theme.dark.accent}`,
    boxShadow: `0 0 24px ${theme.dark.accentGlow}`,
    paddingLeft: theme.spacing[4] - 4,
  },
  sidebarFooter: {
    padding: theme.spacing[4],
    borderTop: `1px solid ${theme.dark.border}`,
  },
  userEmail: {
    display: 'block',
    fontSize: theme.typography.fontSize.xs,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: theme.spacing[2],
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  logoutBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: theme.spacing[1],
    background: 'rgba(255,255,255,0.08)',
    border: `1px solid ${theme.dark.borderLight}`,
    color: theme.colors.white,
    padding: `${theme.spacing[2]} ${theme.spacing[3]}`,
    borderRadius: theme.radii.md,
    cursor: 'pointer',
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.medium,
  },
  main: {
    flex: 1,
    padding: theme.spacing[6],
    overflow: 'auto',
    position: 'relative',
    zIndex: 1,
  },
};
