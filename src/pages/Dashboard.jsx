/**
 * Dashboard: profile, credits, GHL connection, recent synced emails.
 * Premium SaaS UI with skeletons, empty states, toasts.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, User, Mail, ExternalLink, Copy, Check, Circle, CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import { API_BASE, getToken, clearToken } from '../App';
import Layout from '../components/Layout';
import { Card, CardHeader, Button, Skeleton, SkeletonCard, EmptyState, useToast } from '../components/ui';
import { theme } from '../theme';

const DEBUG_GHL = import.meta.env.DEV;

function logGhl(...args) {
  if (DEBUG_GHL) console.log('[GHL Connect]', ...args);
}

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [profile, setProfile] = useState(null);
  const [ghlStatus, setGhlStatus] = useState(null);
  const [recentEmails, setRecentEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ghlError, setGhlError] = useState('');
  const [copied, setCopied] = useState(false);
  const [hoveredEmailId, setHoveredEmailId] = useState(null);
  const loggedNotConnectedRef = useRef(false);
  const ghlToastShownRef = useRef(false);
  const toast = useToast();

  // Handle GHL redirect query params only (toast + clean URL). Does not block render or data fetch.
  useEffect(() => {
    const ghl = searchParams.get('ghl');
    const msg = searchParams.get('msg');
    if (ghl === 'error' && msg) {
      setGhlError(decodeURIComponent(msg));
      setSearchParams({}, { replace: true });
    } else if (ghl === 'connected') {
      if (!ghlToastShownRef.current) {
        ghlToastShownRef.current = true;
        toast.success('GoHighLevel connected successfully.');
      }
      setSearchParams({}, { replace: true });
    }
    if (ghl) logGhl('GHL param handled', { ghl, msg });
  }, [searchParams, setSearchParams, toast]);

  // Data fetch: run once on mount. Query params do not affect this.
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    Promise.all([
      api('/api/users/profile'),
      api('/api/ghl/status'),
      api('/api/users/synced-emails').then((d) => d).catch(() => ({ emails: [], total: 0 })),
    ])
      .then(([profileData, ghlData, emailData]) => {
        if (cancelled) return;
        setProfile(profileData);
        setGhlStatus(ghlData);
        setRecentEmails((emailData.emails || []).slice(0, 5));
        if (!ghlData?.connected && DEBUG_GHL && !loggedNotConnectedRef.current) {
          loggedNotConnectedRef.current = true;
          console.info('[GHL Connect] Not connected.');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load dashboard');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  // Fallback: if still loading after 10s, stop loading so user sees content or error state
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 10000);
    return () => clearTimeout(t);
  }, [loading]);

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

  const copyLocationId = () => {
    if (ghlStatus?.location_id && navigator.clipboard?.writeText(ghlStatus.location_id)) {
      setCopied(true);
      toast.success('Location ID copied.');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLogout = () => {
    clearToken();
    window.location.href = '/login';
  };

  const showLoading = loading && !profile;
  const showError = !!error;

  return (
    <Layout profile={profile || undefined} onLogout={handleLogout}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      {showLoading ? (
        <>
          <div style={styles.header}>
            <Skeleton height={32} width={200} style={{ marginBottom: theme.spacing[2] }} />
            <Skeleton height={18} width={280} />
          </div>
          <div style={{ ...styles.grid, marginTop: theme.spacing[6] }}>
            <Card><SkeletonCard /></Card>
            <Card><SkeletonCard /></Card>
            <Card><SkeletonCard /></Card>
          </div>
        </>
      ) : showError ? (
        <Card style={{ maxWidth: 480 }}>
          <p style={{ color: theme.colors.error[500], marginBottom: theme.spacing[3] }}>{error}</p>
          <p style={{ color: theme.dark.textSecondary, marginBottom: theme.spacing[4] }}>
            Ensure the backend is running at {API_BASE} and you are logged in.
          </p>
          <div style={{ display: 'flex', gap: theme.spacing[3], flexWrap: 'wrap' }}>
            <Button variant="primary" onClick={() => { setError(''); setLoading(true); setProfile(null); window.location.href = '/dashboard'; }}>
              Try again
            </Button>
            <Link to="/login"><Button variant="secondary">Back to Login</Button></Link>
          </div>
        </Card>
      ) : (
        <>
      <div style={styles.header}>
        <h1 style={styles.title}>Dashboard</h1>
        <p style={styles.subtitle}>Manage your account, credits, and CRM sync</p>
      </div>

      {ghlError && (
        <div style={styles.alertError} role="alert">
          <span style={styles.alertErrorLabel}>GoHighLevel</span>
          <span>{ghlError}</span>
        </div>
      )}

      {(!ghlStatus?.connected || recentEmails.length === 0) && (
        <Card padding="md" style={styles.onboardingCard}>
          <CardHeader title="Get started" subtitle="Complete these steps to sync Gmail with GoHighLevel" />
          <ol style={styles.onboardingList}>
            <li style={styles.onboardingItem}>
              {ghlStatus?.connected ? <CheckCircle2 size={20} style={{ color: theme.colors.success[500], flexShrink: 0 }} /> : <Circle size={20} style={{ color: theme.dark.textMuted, flexShrink: 0 }} />}
              <span>Connect GoHighLevel</span>
              {!ghlStatus?.connected && <Button size="sm" variant="primary" onClick={handleConnectGhl} style={{ marginLeft: theme.spacing[2] }}>Connect</Button>}
            </li>
            <li style={styles.onboardingItem}>
              {recentEmails.length > 0 ? <CheckCircle2 size={20} style={{ color: theme.colors.success[500], flexShrink: 0 }} /> : <Circle size={20} style={{ color: theme.dark.textMuted, flexShrink: 0 }} />}
              <span>Open Gmail, use the M-Sync extension sidebar, and sync your first email</span>
            </li>
          </ol>
        </Card>
      )}

      <div style={styles.grid}>
        <Card padding="md" hover>
          <CardHeader title="Profile" subtitle="Your account" />
          <div style={styles.row}>
            <User size={18} style={{ color: theme.dark.textMuted, flexShrink: 0 }} />
            <span>{profile?.email}</span>
          </div>
          {profile?.full_name && (
            <div style={styles.row}>
              <span style={styles.label}>Name</span>
              <span>{profile.full_name}</span>
            </div>
          )}
          <div style={styles.row}>
            <span style={styles.label}>Plan</span>
            <span>{profile?.plan_name ?? '—'}</span>
          </div>
        </Card>

        <Card padding="md" hover>
          <CardHeader title="Credits" subtitle="Sync usage" />
          <div style={styles.creditsRow}>
            <Zap size={24} style={{ color: theme.dark.accent, flexShrink: 0 }} />
            <span style={styles.creditsNum}>{profile?.credits_remaining ?? 0}</span>
            <span style={styles.muted}>remaining</span>
          </div>
          {profile?.credits_per_month != null && (
            <p style={styles.muted}>{profile.credits_per_month} per month</p>
          )}
          {profile?.credits_reset_at && (
            <p style={styles.muted}>Resets {new Date(profile.credits_reset_at).toLocaleDateString()}</p>
          )}
          {profile?.plan_name?.toLowerCase() === 'free' && (
            <Link to="/dashboard/upgrade" style={{ display: 'inline-block', marginTop: theme.spacing[3] }}>
              <Button variant="accent" size="sm">Upgrade plan</Button>
            </Link>
          )}
        </Card>

        <Card padding="md" style={{ gridColumn: '1 / -1' }} hover>
          <CardHeader title="GoHighLevel" subtitle="CRM connection" />
          {ghlStatus?.connected ? (
            <>
              <div style={styles.statusConnected}>
                <span style={styles.statusDot} />
                Connected
              </div>
              {ghlStatus.location_id && (
                <div style={styles.row}>
                  <span style={styles.label}>Location ID</span>
                  <code style={styles.code}>{ghlStatus.location_id}</code>
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={copied ? <Check size={14} /> : <Copy size={14} />}
                    onClick={copyLocationId}
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              )}
              <p style={styles.muted}>Use the M-Sync extension in Gmail to sync emails to your CRM.</p>
              <Button variant="secondary" onClick={handleDisconnectGhl} style={{ marginTop: theme.spacing[3] }}>
                Disconnect GHL
              </Button>
            </>
          ) : (
            <>
              <p style={styles.statusDisconnected}>Not connected</p>
              <p style={styles.muted}>Connect your GoHighLevel account to sync Gmail with your CRM.</p>
              <Button
                variant="primary"
                onClick={handleConnectGhl}
                leftIcon={<Zap size={18} />}
                style={{ marginTop: theme.spacing[3] }}
              >
                Connect GoHighLevel
              </Button>
            </>
          )}
        </Card>

        <Card padding="md" style={{ gridColumn: '1 / -1' }} hover>
          <CardHeader
            title="Recent synced emails"
            subtitle="Latest activity"
            action={
              <Link to="/dashboard/crm" style={styles.link}>
                View all <ExternalLink size={14} style={{ verticalAlign: 'middle' }} />
              </Link>
            }
          />
          {recentEmails.length === 0 ? (
            <EmptyState
              icon="inbox"
              title="No emails synced yet"
              description="Sync from Gmail using the M-Sync extension to see them here."
              action={
                <Link to="/dashboard/crm"><Button variant="secondary">View CRM</Button></Link>
              }
            />
          ) : (
            <ul style={styles.emailList}>
              {recentEmails.map((e) => (
                <li
                  key={e.id}
                  style={{
                    ...styles.emailItem,
                    ...(hoveredEmailId === e.id ? { background: theme.dark.surfaceHover } : {}),
                  }}
                  onMouseEnter={() => setHoveredEmailId(e.id)}
                  onMouseLeave={() => setHoveredEmailId(null)}
                >
                  <Mail size={16} style={{ color: theme.dark.textMuted, flexShrink: 0 }} />
                  <div style={styles.emailMain}>
                    <span style={styles.emailSubject}>{e.subject || '(No subject)'}</span>
                    <code style={styles.emailGhlId}>GHL: {(e.ghl_contact_id ?? e.ghlContactId) || '—'}</code>
                  </div>
                  <span style={styles.emailDate}>
                    {e.synced_at ? new Date(e.synced_at).toLocaleString() : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
        </>
      )}
      </motion.div>
    </Layout>
  );
}

const styles = {
  header: { marginBottom: theme.spacing[6] },
  title: {
    margin: 0,
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.dark.text,
    letterSpacing: '-0.02em',
  },
  subtitle: { margin: `${theme.spacing[1]} 0 0`, fontSize: theme.typography.fontSize.sm, color: theme.dark.textSecondary },
  alertError: {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing[1],
    background: 'rgba(239, 68, 68, 0.1)',
    color: theme.colors.error[500],
    padding: theme.spacing[4],
    borderRadius: theme.radii.md,
    marginBottom: theme.spacing[5],
    border: `1px solid rgba(239, 68, 68, 0.25)`,
    borderLeft: `4px solid ${theme.colors.error[500]}`,
  },
  alertErrorLabel: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'rgba(239, 68, 68, 0.9)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: theme.spacing[5],
    alignItems: 'start',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing[2],
    margin: `${theme.spacing[2]} 0`,
    fontSize: theme.typography.fontSize.sm,
    color: theme.dark.text,
  },
  label: { color: theme.dark.textMuted, marginRight: theme.spacing[1] },
  creditsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing[2],
    marginBottom: theme.spacing[1],
  },
  creditsNum: { fontSize: theme.typography.fontSize['2xl'], fontWeight: 700, color: theme.dark.accent },
  statusConnected: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: theme.spacing[1],
    color: theme.colors.success[500],
    fontWeight: 600,
    marginBottom: theme.spacing[2],
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: theme.colors.success[500],
  },
  statusDisconnected: { color: theme.dark.textMuted, marginBottom: theme.spacing[2] },
  muted: { margin: 0, fontSize: theme.typography.fontSize.sm, color: theme.dark.textSecondary },
  code: {
    background: theme.dark.surfaceHover,
    padding: '2px 8px',
    borderRadius: theme.radii.sm,
    fontSize: theme.typography.fontSize.xs,
    fontFamily: 'monospace',
    color: theme.dark.textSecondary,
  },
  link: {
    color: theme.dark.accent,
    fontWeight: 600,
    textDecoration: 'none',
    fontSize: theme.typography.fontSize.sm,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
  },
  emailList: { listStyle: 'none', margin: 0, padding: 0 },
  emailItem: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing[2],
    padding: theme.spacing[3],
    borderBottom: `1px solid ${theme.dark.border}`,
    fontSize: theme.typography.fontSize.sm,
    transition: 'background 0.15s ease',
  },
  emailMain: { flex: 1, minWidth: 0 },
  emailSubject: { display: 'block', color: theme.dark.text, fontWeight: 500 },
  emailGhlId: {
    display: 'inline-block',
    marginTop: 4,
    background: theme.dark.surfaceHover,
    padding: '2px 6px',
    borderRadius: theme.radii.sm,
    fontSize: 11,
    color: theme.dark.textMuted,
  },
  emailDate: { flexShrink: 0, color: theme.dark.textMuted, fontSize: theme.typography.fontSize.xs },
  onboardingCard: { marginBottom: theme.spacing[5], borderLeft: `4px solid ${theme.dark.accent}` },
  onboardingList: { listStyle: 'none', margin: 0, padding: 0 },
  onboardingItem: { display: 'flex', alignItems: 'center', gap: theme.spacing[2], marginBottom: theme.spacing[2], fontSize: theme.typography.fontSize.sm, color: theme.dark.text },
};
