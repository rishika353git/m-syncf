/**
 * Checkout: buy multiple licenses – select plan, quantity, proceed to payment.
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import { api } from '../api';
import { getToken, clearToken } from '../App';
import Layout from '../components/Layout';
import { Card, Button, SkeletonCard, useToast } from '../components/ui';
import { theme } from '../theme';

const CHECKOUT_EMAIL = 'support@msync.example.com';
const STRIPE_CHECKOUT_URL = import.meta.env.VITE_STRIPE_CHECKOUT_URL || '';

export default function Checkout() {
  const [profile, setProfile] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const toast = useToast();

  useEffect(() => {
    if (!getToken()) return;
    Promise.all([
      api('/api/users/profile'),
      api('/api/plans').catch(() => []),
    ])
      .then(([p, list]) => {
        setProfile(p);
        setPlans(Array.isArray(list) ? list : []);
        if (list?.length > 0 && !selectedPlan) setSelectedPlan(list.find((x) => x.is_paid) || list[0]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    clearToken();
    window.location.href = '/login';
  };

  const handleProceedToPayment = () => {
    const plan = selectedPlan || plans[0];
    if (!plan) {
      toast.error('Select a plan first.');
      return;
    }
    if (STRIPE_CHECKOUT_URL) {
      const url = new URL(STRIPE_CHECKOUT_URL);
      url.searchParams.set('plan', plan.slug || plan.id);
      url.searchParams.set('quantity', String(quantity));
      url.searchParams.set('email', profile?.email || '');
      window.location.href = url.toString();
      toast.success('Redirecting to payment…');
    } else {
      const subject = encodeURIComponent(`M-Sync: Buy ${quantity} license(s) – ${plan.name}`);
      const body = encodeURIComponent(
        `Hi,\n\nI would like to purchase ${quantity} license(s) for the ${plan.name} plan.\n\nMy email: ${profile?.email || ''}\n\nThanks!`
      );
      window.location.href = `mailto:${CHECKOUT_EMAIL}?subject=${subject}&body=${body}`;
      toast.success('Opening email to complete purchase.');
    }
  };

  if (!profile && loading) return null;

  return (
    <Layout profile={profile} onLogout={handleLogout}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 style={{ margin: 0, marginBottom: theme.spacing[2], fontSize: theme.typography.fontSize['2xl'], fontWeight: 700, color: theme.dark.text }}>
          Buy licenses
        </h1>
        <p style={{ margin: 0, marginBottom: theme.spacing[6], color: theme.dark.textSecondary, fontSize: theme.typography.fontSize.sm }}>
          Select a plan and number of licenses. You can request upgrade via email or use Stripe when configured.
        </p>

        {loading ? (
          <Card padding="md"><SkeletonCard /></Card>
        ) : (
          <Card padding="md" style={{ maxWidth: 480 }}>
            <label style={{ display: 'block', marginBottom: theme.spacing[2], fontWeight: 600, color: theme.dark.text }}>Plan</label>
            <select
              value={selectedPlan?.id ?? ''}
              onChange={(e) => setSelectedPlan(plans.find((p) => String(p.id) === e.target.value) || null)}
              style={{
                width: '100%',
                padding: theme.spacing[2],
                background: theme.dark.surface,
                border: `1px solid ${theme.dark.border}`,
                borderRadius: theme.radii.md,
                color: theme.dark.text,
                marginBottom: theme.spacing[4],
              }}
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} – {p.credits_per_month} syncs/mo {p.price_cents != null ? `– $${(p.price_cents / 100).toFixed(2)}/mo` : ''}
                </option>
              ))}
            </select>
            <label style={{ display: 'block', marginBottom: theme.spacing[2], fontWeight: 600, color: theme.dark.text }}>Number of licenses</label>
            <input
              type="number"
              min={1}
              max={100}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
              style={{
                width: '100%',
                padding: theme.spacing[2],
                background: theme.dark.surface,
                border: `1px solid ${theme.dark.border}`,
                borderRadius: theme.radii.md,
                color: theme.dark.text,
                marginBottom: theme.spacing[4],
              }}
            />
            <Button
              variant="accent"
              fullWidth
              onClick={handleProceedToPayment}
              leftIcon={<ShoppingCart size={18} />}
            >
              {STRIPE_CHECKOUT_URL ? 'Proceed to payment' : 'Request purchase via email'}
            </Button>
          </Card>
        )}
        <p style={{ marginTop: theme.spacing[6], fontSize: theme.typography.fontSize.sm, color: theme.dark.textSecondary }}>
          <Link to="/dashboard/upgrade" style={{ color: theme.dark.accent, fontWeight: 600 }}>Back to Upgrade</Link>
        </p>
      </motion.div>
    </Layout>
  );
}
