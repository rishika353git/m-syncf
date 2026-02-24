/**
 * Contacts: list GHL contacts for the user's location.
 */
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { api } from '../api';
import { getToken, clearToken } from '../App';
import Layout from '../components/Layout';
import { Card, CardHeader, SkeletonTable, EmptyState, DataTable } from '../components/ui';
import { theme } from '../theme';

function contactName(c) {
  const first = c?.firstName ?? c?.first_name ?? '';
  const last = c?.lastName ?? c?.last_name ?? '';
  const name = [first, last].filter(Boolean).join(' ').trim();
  return name || '—';
}

function contactEmail(c) {
  const e = c?.email ?? c?.emails?.[0];
  if (typeof e === 'string') return e;
  if (e?.value) return e.value;
  if (e?.address) return e.address;
  return '—';
}

export default function Contacts() {
  const [profile, setProfile] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!getToken()) return;
    Promise.all([
      api('/api/users/profile'),
      api('/api/ghl/contacts?limit=100').catch(() => ({ contacts: [], total: 0 })),
    ])
      .then(([p, data]) => {
        setProfile(p);
        setContacts(data.contacts || []);
        setTotal(data.total ?? (data.contacts || []).length);
      })
      .catch((e) => setError(e?.message || 'Failed to load contacts'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    clearToken();
    window.location.href = '/login';
  };

  const columns = [
    { key: 'name', label: 'Name', flex: '1 1 22%', minWidth: 120, render: (_, row) => contactName(row) },
    { key: 'email', label: 'Email', flex: '1 1 28%', minWidth: 160, render: (_, row) => contactEmail(row) },
    { key: 'company', label: 'Company', flex: '1 1 20%', minWidth: 100, render: (_, row) => row?.companyName ?? row?.company_name ?? '—' },
    { key: 'id', label: 'Contact ID', flex: '0 0 140px', render: (_, row) => (row?.id ? <code style={styles.code}>{row.id}</code> : '—') },
  ];

  if (!profile && !loading) return null;

  return (
    <Layout profile={profile} onLogout={handleLogout}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div style={styles.header}>
          <h1 style={styles.title}>Contacts</h1>
          <p style={styles.subtitle}>GoHighLevel contacts in your location</p>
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
              <h2 style={styles.cardTitle}>Contacts</h2>
              <p style={styles.cardSubtitle}>{total} total</p>
            </div>
            {total > 0 && <span style={styles.badge}>{total}</span>}
          </div>
          {loading ? (
            <SkeletonTable rows={8} cols={4} />
          ) : contacts.length === 0 ? (
            <EmptyState icon="contacts" title="No contacts" description="Connect GoHighLevel in Settings, or add contacts in your CRM to see them here." />
          ) : (
            <DataTable columns={columns} rows={contacts} getRowKey={(row) => row.id || row.contactId || String(row.email)} emptyMessage="No contacts." />
          )}
        </Card>
      </motion.div>
    </Layout>
  );
}

const styles = {
  header: { marginBottom: theme.spacing[6] },
  title: { margin: 0, fontSize: theme.typography.fontSize['2xl'], fontWeight: 700, color: theme.dark.text, letterSpacing: '-0.02em' },
  subtitle: { margin: `${theme.spacing[1]} 0 0`, fontSize: theme.typography.fontSize.sm, color: theme.dark.textSecondary },
  alertError: { display: 'flex', alignItems: 'center', gap: theme.spacing[2], background: 'rgba(239, 68, 68, 0.12)', color: theme.colors.error[500], padding: theme.spacing[3], borderRadius: theme.radii.md, marginBottom: theme.spacing[4], borderLeft: `4px solid ${theme.colors.error[500]}` },
  card: { overflow: 'hidden' },
  cardHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing[4], padding: theme.spacing[5], borderBottom: `1px solid ${theme.dark.border}` },
  cardTitle: { margin: 0, fontSize: theme.typography.fontSize.lg, fontWeight: 600, color: theme.dark.text },
  cardSubtitle: { margin: `${theme.spacing[1]} 0 0`, fontSize: theme.typography.fontSize.sm, color: theme.dark.textSecondary },
  badge: { display: 'inline-block', padding: `${theme.spacing[1]} ${theme.spacing[3]}`, borderRadius: theme.radii.full, fontSize: theme.typography.fontSize.xs, fontWeight: 600, background: 'rgba(45, 212, 191, 0.2)', color: theme.dark.accent },
  code: { background: theme.dark.surfaceHover, padding: '2px 8px', borderRadius: theme.radii.sm, fontSize: theme.typography.fontSize.xs, fontFamily: 'monospace', color: theme.dark.textMuted },
};
