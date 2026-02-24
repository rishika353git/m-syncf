/**
 * Landing page for sales/marketing – public, no auth required.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Zap, Check, ArrowRight } from 'lucide-react';
import { theme } from '../theme';

const styles = {
  wrap: {
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #0b0f1a 0%, #1a2234 50%, #0f172a 100%)',
    color: theme.dark.text,
    fontFamily: "'Google Sans', Roboto, sans-serif",
  },
  container: { maxWidth: 900, margin: '0 auto', padding: theme.spacing[8] },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing[10] },
  logo: { fontSize: 24, fontWeight: 700, color: theme.dark.accent },
  nav: { display: 'flex', gap: theme.spacing[4] },
  navLink: { color: theme.dark.textSecondary, textDecoration: 'none', fontWeight: 600 },
  hero: { textAlign: 'center', marginBottom: theme.spacing[12] },
  title: { fontSize: 42, fontWeight: 800, margin: 0, marginBottom: theme.spacing[3], lineHeight: 1.2 },
  subtitle: { fontSize: 18, color: theme.dark.textSecondary, maxWidth: 560, margin: '0 auto', marginBottom: theme.spacing[6], lineHeight: 1.6 },
  ctaRow: { display: 'flex', gap: theme.spacing[3], justifyContent: 'center', flexWrap: 'wrap' },
  btnPrimary: { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 28px', background: theme.dark.accent, color: theme.colors.black, border: 'none', borderRadius: theme.radii.lg, fontSize: 16, fontWeight: 700, cursor: 'pointer', textDecoration: 'none' },
  btnSecondary: { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 28px', background: 'transparent', color: theme.dark.accent, border: '2px solid ' + theme.dark.accent, borderRadius: theme.radii.lg, fontSize: 16, fontWeight: 600, cursor: 'pointer', textDecoration: 'none' },
  features: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: theme.spacing[5], marginTop: theme.spacing[10] },
  featureCard: { padding: theme.spacing[5], background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: theme.radii.lg },
  featureIcon: { marginBottom: theme.spacing[2], color: theme.dark.accent },
  featureTitle: { fontSize: 18, fontWeight: 700, marginBottom: theme.spacing[1] },
  featureText: { fontSize: 14, color: theme.dark.textSecondary, lineHeight: 1.5 },
  footer: { marginTop: theme.spacing[12], paddingTop: theme.spacing[6], borderTop: '1px solid rgba(255,255,255,0.08)', textAlign: 'center', color: theme.dark.textSecondary, fontSize: 14 },
};

export default function Landing() {
  return (
    <div style={styles.wrap}>
      <div style={styles.container}>
        <header style={styles.header}>
          <span style={styles.logo}>M-Sync</span>
          <nav style={styles.nav}>
            <Link to="/login" style={styles.navLink}>Log in</Link>
            <Link to="/register" style={styles.navLink}>Sign up</Link>
          </nav>
        </header>
        <motion.section style={styles.hero} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 style={styles.title}>Sync Gmail with GoHighLevel CRM</h1>
          <p style={styles.subtitle}>Log emails to your CRM from Gmail, see contact profile, tasks, deals, and sync replies — without leaving your inbox.</p>
          <div style={styles.ctaRow}>
            <Link to="/register" style={styles.btnPrimary}>Get started <ArrowRight size={18} /></Link>
            <Link to="/login" style={styles.btnSecondary}>Log in</Link>
          </div>
        </motion.section>
        <motion.section style={styles.features} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }}>
          <div style={styles.featureCard}>
            <Mail style={styles.featureIcon} size={28} />
            <div style={styles.featureTitle}>Email in CRM</div>
            <div style={styles.featureText}>One-click sync of threads and replies to GoHighLevel. In-email card and sidebar.</div>
          </div>
          <div style={styles.featureCard}>
            <Zap style={styles.featureIcon} size={28} />
            <div style={styles.featureTitle}>Templates and snippets</div>
            <div style={styles.featureText}>Insert templates, snippets, and meeting links from your CRM while composing.</div>
          </div>
          <div style={styles.featureCard}>
            <Check style={styles.featureIcon} size={28} />
            <div style={styles.featureTitle}>Contacts and tasks</div>
            <div style={styles.featureText}>View and edit contact profile, tasks, deals, tags, appointments, and custom fields.</div>
          </div>
        </motion.section>
        <footer style={styles.footer}>M-Sync – Gmail and GoHighLevel integration. Free tier includes limited syncs per month.</footer>
      </div>
    </div>
  );
}
