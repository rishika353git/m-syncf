/**
 * CRM: Synced Emails – card/table hybrid, aligned columns, row hover, expandable preview.
 */
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, AlertCircle, List, GitBranch } from 'lucide-react';
import { api } from '../api';
import { getToken, clearToken } from '../App';
import Layout from '../components/Layout';
import { Card, CardHeader, SkeletonTable, EmptyState, useToast, DataTable, Button } from '../components/ui';
import { theme } from '../theme';

const ROW_PADDING_H = 24;
const ROW_PADDING_V = 16;
const VIEW_TABLE = 'table';
const VIEW_TIMELINE = 'timeline';

export default function Crm() {
  const [profile, setProfile] = useState(null);
  const [emails, setEmails] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState(VIEW_TABLE);
  const toast = useToast();

  useEffect(() => {
    if (!getToken()) return;
    Promise.all([
      api('/api/users/profile'),
      api('/api/users/synced-emails').catch((e) => ({ emails: [], total: 0 })),
    ])
      .then(([p, data]) => {
        setProfile(p);
        setEmails(data.emails || []);
        setTotal(data.total ?? 0);
      })
      .catch((e) => {
        const msg = e?.message || 'Failed to load synced emails';
        setError(msg);
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  }, [toast]);

  const handleLogout = () => {
    clearToken();
    window.location.href = '/login';
  };

  if (!profile && !loading) return null;

  // Normalize rows for DataTable: ensure preview and synced_at for display
  const tableRows = emails.map((e) => ({
    ...e,
    id: e.id,
    subject: e.subject || null,
    ghl_contact_id: e.ghl_contact_id || e.ghlContactId || null,
    preview: e.email_body ? String(e.email_body).slice(0, 120) + (String(e.email_body).length > 120 ? '…' : '') : null,
    synced_at: e.synced_at,
  }));

  const columns = [
    {
      key: 'subject',
      label: 'Subject',
      flex: '1 1 26%',
      minWidth: 120,
      truncate: true,
      render: (val) => (val ? String(val) : '—'),
    },
    {
      key: 'ghl_contact_id',
      label: 'GHL Contact ID',
      flex: '0 0 140px',
      render: (_, row) => {
        const id = row.ghl_contact_id || row.ghlContactId;
        return id ? <code style={styles.code}>{id}</code> : '—';
      },
    },
    {
      key: 'preview',
      label: 'Preview',
      flex: '1 1 30%',
      minWidth: 160,
      truncate: true,
      render: (val) => (val ? String(val) : '—'),
    },
    {
      key: 'synced_at',
      label: 'Synced at',
      flex: '0 0 148px',
      render: (val) => (val ? new Date(val).toLocaleString() : '—'),
    },
    {
      key: '_status',
      label: 'Status',
      flex: '0 0 72px',
      render: () => <span style={styles.syncedBadge}>Synced</span>,
    },
  ];

  return (
    <Layout profile={profile} onLogout={handleLogout}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div style={styles.header}>
          <h1 style={styles.title}>Synced Emails</h1>
          <p style={styles.subtitle}>Emails synced from Gmail to GoHighLevel</p>
        </div>

        {error && (
          <div style={styles.alertError}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            {error}
          </div>
        )}

        <Card padding="none" style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <h2 style={styles.cardTitle}>Synced emails</h2>
              <p style={styles.cardSubtitle}>{total} total</p>
            </div>
            <div style={styles.headerRight}>
              <div style={styles.viewToggle}>
                <Button
                  variant={view === VIEW_TABLE ? 'accent' : 'secondary'}
                  size="sm"
                  leftIcon={<List size={14} />}
                  onClick={() => setView(VIEW_TABLE)}
                >
                  Table
                </Button>
                <Button
                  variant={view === VIEW_TIMELINE ? 'accent' : 'secondary'}
                  size="sm"
                  leftIcon={<GitBranch size={14} />}
                  onClick={() => setView(VIEW_TIMELINE)}
                >
                  Timeline
                </Button>
              </div>
              {total > 0 && <span style={styles.badge}>{total}</span>}
            </div>
          </div>
          {loading ? (
            <SkeletonTable rows={6} cols={4} />
          ) : emails.length === 0 ? (
            <EmptyState
              icon="inbox"
              title="No emails synced yet"
              description="Use the M-Sync extension in Gmail to sync emails to your CRM. Open any email and click the M-Sync sidebar to log it."
            />
          ) : view === VIEW_TIMELINE ? (
            <div style={styles.timelineWrap}>
              <div style={styles.timelineLine} />
              {(tableRows || []).map((row, i) => (
                <div key={row.id} style={styles.timelineItem}>
                  <div style={styles.timelineDot} />
                  <div style={styles.timelineContent}>
                    <span style={styles.timelineDate}>
                      {row.synced_at ? new Date(row.synced_at).toLocaleString() : '—'}
                    </span>
                    <span style={styles.timelineSubject}>{row.subject || '(No subject)'}</span>
                    {(row.ghl_contact_id || row.ghlContactId) && (
                      <code style={styles.code}>{row.ghl_contact_id || row.ghlContactId}</code>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <DataTable
              columns={columns}
              rows={tableRows}
              getRowKey={(row) => row.id}
              renderExpand={(row) =>
                row.email_body ? (
                  <div style={styles.expandBody}>
                    <strong style={{ color: theme.dark.textMuted }}>Full preview</strong>
                    <p style={{ margin: `${theme.spacing[2]} 0 0`, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                      {String(row.email_body)}
                    </p>
                  </div>
                ) : null
              }
              emptyMessage="No synced emails."
            />
          )}
        </Card>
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
    letterSpacing: '-0.02em',
  },
  subtitle: {
    margin: `${theme.spacing[1]} 0 0`,
    fontSize: theme.typography.fontSize.sm,
    color: theme.dark.textSecondary,
  },
  alertError: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing[2],
    background: 'rgba(239, 68, 68, 0.12)',
    color: theme.colors.error[500],
    padding: theme.spacing[3],
    borderRadius: theme.radii.md,
    marginBottom: theme.spacing[4],
    borderLeft: `4px solid ${theme.colors.error[500]}`,
  },
  card: { overflow: 'hidden' },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing[4],
    padding: theme.spacing[5],
    borderBottom: `1px solid ${theme.dark.border}`,
  },
  headerRight: { display: 'flex', alignItems: 'center', gap: theme.spacing[3] },
  viewToggle: { display: 'flex', gap: theme.spacing[2] },
  timelineWrap: { position: 'relative', padding: theme.spacing[5], paddingLeft: theme.spacing[6] },
  timelineLine: {
    position: 'absolute',
    left: 19,
    top: theme.spacing[6],
    bottom: theme.spacing[6],
    width: 2,
    background: theme.dark.border,
    borderRadius: 1,
  },
  timelineItem: { position: 'relative', display: 'flex', alignItems: 'flex-start', gap: theme.spacing[4], marginBottom: theme.spacing[4] },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: '50%',
    background: theme.dark.accent,
    flexShrink: 0,
    marginTop: 4,
    boxShadow: `0 0 12px ${theme.dark.accentGlow}`,
  },
  timelineContent: { display: 'flex', flexDirection: 'column', gap: theme.spacing[1], minWidth: 0 },
  timelineDate: { fontSize: theme.typography.fontSize.xs, color: theme.dark.textMuted },
  timelineSubject: { fontSize: theme.typography.fontSize.sm, color: theme.dark.text, fontWeight: 500 },
  cardTitle: {
    margin: 0,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 600,
    color: theme.dark.text,
  },
  cardSubtitle: {
    margin: `${theme.spacing[1]} 0 0`,
    fontSize: theme.typography.fontSize.sm,
    color: theme.dark.textSecondary,
  },
  badge: {
    display: 'inline-block',
    padding: `${theme.spacing[1]} ${theme.spacing[3]}`,
    borderRadius: theme.radii.full,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: 600,
    background: 'rgba(45, 212, 191, 0.2)',
    color: theme.dark.accent,
    boxShadow: `0 0 16px ${theme.dark.accentGlow}`,
  },
  code: {
    background: theme.dark.surfaceHover,
    padding: '2px 8px',
    borderRadius: theme.radii.sm,
    fontSize: theme.typography.fontSize.xs,
    fontFamily: 'monospace',
    color: theme.dark.textMuted,
  },
  syncedBadge: {
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: theme.radii.sm,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: 600,
    background: 'rgba(45, 212, 191, 0.2)',
    color: theme.dark.accent,
  },
  expandBody: {
    padding: theme.spacing[2],
    maxHeight: 200,
    overflow: 'auto',
  },
};
