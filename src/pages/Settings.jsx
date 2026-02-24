/**
 * User Settings: GHL connection, email sync toggle, upgrade CTA.
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, ExternalLink } from 'lucide-react';
import { api } from '../api';
import { API_BASE, getToken, clearToken } from '../App';
import Layout from '../components/Layout';
import { Card, CardHeader, Button, useToast } from '../components/ui';
import { theme } from '../theme';

export default function Settings() {
  const [profile, setProfile] = useState(null);
  const [ghlStatus, setGhlStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ghlError, setGhlError] = useState('');
  const toast = useToast();

  useEffect(() => {
    if (!getToken()) return;
    Promise.all([
      api('/api/users/profile'),
      api('/api/ghl/status'),
    ])
      .then(([p, ghl]) => {
        setProfile(p);
        setGhlStatus(ghl);
      })
      .catch(() => setLoading(false))
      .finally(() => setLoading(false));
  }, []);

  const handleConnectGhl = async () => {
    const token = getToken();
    if (!token) return;
    if (API_BASE.includes('ngrok')) {
      try {
        const res = await fetch(`${API_BASE}/api/ghl/connect`, {
          redirect: 'manual',
          credentials: 'include',
          headers: {
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': '1',
          },
        });
        const loc = res.headers.get('Location');
        if ((res.status === 301 || res.status === 302 || res.status === 303) && loc) {
          window.location.href = loc;
          return;
        }
        setGhlError('Connection failed. Try again.');
      } catch (e) {
        setGhlError('Connection failed. Try again.');
      }
      return;
    }
    window.location.href = `${API_BASE}/api/ghl/connect?token=${encodeURIComponent(token)}`;
  };

  const handleDisconnectGhl = async () => {
    try {
      await api('/api/ghl/disconnect', { method: 'POST' });
      setGhlStatus({ connected: false, location_id: null });
      toast.success('GoHighLevel disconnected.');
    } catch (e) {
      setGhlError(e?.message || 'Failed to disconnect');
      toast.error(e?.message || 'Failed to disconnect');
    }
  };

  const handleLogout = () => {
    clearToken();
    window.location.href = '/login';
  };

  if (!profile && loading) return null;

  return (
    <Layout profile={profile} onLogout={handleLogout}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div style={styles.header}>
        <h1 style={styles.title}>Settings</h1>
        <p style={styles.subtitle}>Manage your account and integrations</p>
      </div>

      {ghlError && (
        <div style={styles.alertError}>{ghlError}</div>
      )}

      <div style={styles.grid}>
        <Card padding="md" style={styles.card}>
          <CardHeader
            title="GoHighLevel"
            subtitle="CRM connection for syncing contacts and emails"
            action={
              ghlStatus?.connected ? (
                <span style={styles.connectedBadge}>Connected</span>
              ) : null
            }
          />
          {ghlStatus?.connected ? (
            <>
              <p style={styles.muted}>Your account is linked. Use the M-Sync extension in Gmail to sync emails.</p>
              <Button variant="secondary" onClick={handleDisconnectGhl} leftIcon={<Zap size={18} />}>
                Disconnect
              </Button>
            </>
          ) : (
            <>
              <p style={styles.muted}>Connect once to sync Gmail with your CRM.</p>
              <Button variant="primary" onClick={handleConnectGhl} leftIcon={<Zap size={18} />}>
                Connect GoHighLevel
              </Button>
            </>
          )}
        </Card>

        <Card padding="md" style={styles.card}>
          <CardHeader
            title="Sync preferences"
            subtitle="Where to control email sync"
          />
          <ul style={styles.preferencesList}>
            <li style={styles.preferencesItem}><strong>Save to CRM</strong> – Toggle in the M-Sync extension (Gmail sidebar) when composing or replying. Turn it on to sync that thread to the selected contact.</li>
            <li style={styles.preferencesItem}><strong>Auto-save on send</strong> – When enabled by your admin (Feature flags), the extension can automatically sync the email after you click Send. Requires &quot;Save to CRM&quot; to be on.</li>
          </ul>
          <p style={styles.muted}>
            Open Gmail and click the M-Sync extension icon to open the sidebar and use these options.
          </p>
        </Card>

        {profile?.plan_name?.toLowerCase() === 'free' && (
          <Card padding="md" style={{ ...styles.card, borderLeft: `4px solid ${theme.dark.accent}` }}>
            <CardHeader
              title="Upgrade plan"
              subtitle="Get more syncs and features"
              action={
                <Link to="/dashboard/upgrade"><Button variant="accent" size="sm" rightIcon={<ExternalLink size={14} />}>Upgrade</Button></Link>
              }
            />
            <p style={styles.muted}>
              You're on the Free plan ({profile?.credits_remaining ?? 0} credits left this month). Upgrade for more syncs and priority support.
            </p>
          </Card>
        )}
      </div>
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
  grid: { display: 'flex', flexDirection: 'column', gap: theme.spacing[5] },
  card: {},
  connectedBadge: {
    background: theme.colors.success[500],
    color: theme.colors.white,
    padding: `${theme.spacing[1]} ${theme.spacing[2]}`,
    borderRadius: theme.radii.sm,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: 600,
  },
  muted: { margin: 0, fontSize: theme.typography.fontSize.sm, color: theme.dark.textSecondary },
  preferencesList: { margin: `0 0 ${theme.spacing[3]}`, paddingLeft: theme.spacing[5], fontSize: theme.typography.fontSize.sm, color: theme.dark.textSecondary, lineHeight: 1.6 },
  preferencesItem: { marginBottom: theme.spacing[2] },
};
