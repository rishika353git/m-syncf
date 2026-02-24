/**
 * Upgrade: view plans and request upgrade (contact / CTA).
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Check, ExternalLink } from 'lucide-react';
import { api } from '../api';
import { getToken, clearToken } from '../App';
import Layout from '../components/Layout';
import { Card, CardHeader, Button, SkeletonCard, useToast } from '../components/ui';
import { theme } from '../theme';

export default function Upgrade() {
  const [profile, setProfile] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const toast = useToast();

  useEffect(() => {
    if (!getToken()) return;
    Promise.all([
      api('/api/users/profile'),
      api('/api/plans').catch((e) => []),
    ])
      .then(([p, list]) => {
        setProfile(p);
        setPlans(Array.isArray(list) ? list : []);
      })
      .catch((e) => setError(e?.message || 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    clearToken();
    window.location.href = '/login';
  };

  const currentSlug = profile?.plan_slug?.toLowerCase();
  const isFree = currentSlug === 'free';

  const handleRequestUpgrade = (plan) => {
    const subject = encodeURIComponent(`M-Sync: Upgrade request to ${plan.name}`);
    const body = encodeURIComponent(
      `Hi,\n\nI would like to upgrade my M-Sync account to the ${plan.name} plan.\n\nMy email: ${profile?.email || ''}\n\nThanks!`
    );
    window.location.href = `mailto:support@msync.example.com?subject=${subject}&body=${body}`;
    toast.success('Opening email client to request upgrade.');
  };

  if (!profile && loading) return null;

  return (
    <Layout profile={profile} onLogout={handleLogout}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div style={styles.header}>
          <h1 style={styles.title}>Upgrade plan</h1>
          <p style={styles.subtitle}>Get more syncs and features. Your current plan: {profile?.plan_name ?? '—'}</p>
        </div>

        {error && (
          <div style={styles.alertError}>{error}</div>
        )}

        <div style={styles.grid}>
          {loading ? (
            <>
              <Card padding="md"><SkeletonCard /></Card>
              <Card padding="md"><SkeletonCard /></Card>
            </>
          ) : (
            plans.map((plan, i) => {
              const slug = (plan.slug || '').toLowerCase();
              const isCurrent = slug === currentSlug;
              const isPaid = !!plan.is_paid;
              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                >
                  <Card
                    padding="md"
                    style={{
                      ...styles.card,
                      ...(isPaid ? { borderLeft: `4px solid ${theme.dark.accent}` } : {}),
                    }}
                    hover
                  >
                    <CardHeader
                      title={plan.name}
                      subtitle={`${plan.credits_per_month} syncs/month`}
                      action={
                        isCurrent ? (
                          <span style={styles.currentBadge}>Current</span>
                        ) : isPaid ? (
                          <Button
                            variant="accent"
                            size="sm"
                            onClick={() => handleRequestUpgrade(plan)}
                            rightIcon={<ExternalLink size={14} />}
                          >
                            Upgrade
                          </Button>
                        ) : null
                      }
                    />
                    <ul style={styles.features}>
                      <li><Check size={16} style={styles.checkIcon} /> {plan.credits_per_month} email syncs per month</li>
                      {plan.price_cents != null && (
                        <li><Check size={16} style={styles.checkIcon} /> ${(plan.price_cents / 100).toFixed(2)}/month</li>
                      )}
                      {isPaid && <li><Check size={16} style={styles.checkIcon} /> Priority support</li>}
                    </ul>
                    {!isCurrent && isPaid && (
                      <Button
                        variant="accent"
                        fullWidth
                        onClick={() => handleRequestUpgrade(plan)}
                        leftIcon={<Zap size={18} />}
                        style={{ marginTop: theme.spacing[4] }}
                      >
                        Request upgrade to {plan.name}
                      </Button>
                    )}
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>
        <p style={styles.footer}>
          <Link to="/dashboard/settings" style={styles.link}>Back to Settings</Link>
          {' · '}
          <Link to="/dashboard/checkout" style={styles.link}>Buy multiple licenses</Link>
        </p>
      </motion.div>
    </Layout>
  );
}

const styles = {
  header: { marginBottom: theme.spacing[6] },
  title: {
    margin: 0,
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: 700,
    color: theme.dark.text,
  },
  subtitle: { margin: `${theme.spacing[1]} 0 0`, fontSize: theme.typography.fontSize.sm, color: theme.dark.textSecondary },
  alertError: {
    background: 'rgba(239, 68, 68, 0.12)',
    color: theme.colors.error[500],
    padding: theme.spacing[3],
    borderRadius: theme.radii.md,
    marginBottom: theme.spacing[4],
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: theme.spacing[5],
  },
  card: {},
  currentBadge: {
    background: theme.dark.borderLight,
    color: theme.dark.textSecondary,
    padding: `${theme.spacing[1]} ${theme.spacing[2]}`,
    borderRadius: theme.radii.sm,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: 600,
  },
  features: {
    margin: 0,
    paddingLeft: theme.spacing[5],
    color: theme.dark.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    lineHeight: 1.6,
  },
  checkIcon: { color: theme.dark.accent, verticalAlign: 'middle', marginRight: theme.spacing[1], display: 'inline-block' },
  footer: { marginTop: theme.spacing[6], fontSize: theme.typography.fontSize.sm, color: theme.dark.textSecondary },
  link: { color: theme.dark.accent, fontWeight: 600, textDecoration: 'none' },
};
