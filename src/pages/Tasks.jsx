/**
 * Tasks: list GHL tasks for the user's location.
 */
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckSquare, AlertCircle } from 'lucide-react';
import { api } from '../api';
import { getToken, clearToken } from '../App';
import Layout from '../components/Layout';
import { Card, CardHeader, SkeletonTable, EmptyState, DataTable } from '../components/ui';
import { theme } from '../theme';

export default function Tasks() {
  const [profile, setProfile] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!getToken()) return;
    Promise.all([
      api('/api/users/profile'),
      api('/api/ghl/tasks').catch((e) => ({ tasks: [] })),
    ])
      .then(([p, data]) => {
        setProfile(p);
        setTasks(data.tasks || []);
      })
      .catch((e) => setError(e?.message || 'Failed to load tasks'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    clearToken();
    window.location.href = '/login';
  };

  const columns = [
    {
      key: 'title',
      label: 'Title',
      flex: '1 1 35%',
      minWidth: 160,
      render: (_, row) => (row?.title ?? row?.name ?? '—'),
    },
    {
      key: 'dueDate',
      label: 'Due date',
      flex: '0 0 140px',
      render: (_, row) => {
        const d = row?.dueDate ?? row?.due_date ?? row?.due;
        return d ? new Date(d).toLocaleDateString() : '—';
      },
    },
    {
      key: 'completed',
      label: 'Status',
      flex: '0 0 90px',
      render: (_, row) => {
        const done = !!(row?.completed || row?.status === 'complete' || row?.status === 'completed');
        return (
          <span style={done ? styles.doneBadge : styles.pendingBadge}>
            {done ? 'Done' : 'Pending'}
          </span>
        );
      },
    },
    {
      key: 'contactId',
      label: 'Contact ID',
      flex: '0 0 120px',
      render: (_, row) => (row?.contactId ?? row?.contact_id ? <code style={styles.code}>{row.contactId ?? row.contact_id}</code> : '—'),
    },
  ];

  if (!profile && !loading) return null;

  return (
    <Layout profile={profile} onLogout={handleLogout}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div style={styles.header}>
          <h1 style={styles.title}>Tasks</h1>
          <p style={styles.subtitle}>Your GoHighLevel tasks</p>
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
              <h2 style={styles.cardTitle}>Tasks</h2>
              <p style={styles.cardSubtitle}>{tasks.length} total</p>
            </div>
            {tasks.length > 0 && <span style={styles.badge}>{tasks.length}</span>}
          </div>
          {loading ? (
            <SkeletonTable rows={6} cols={4} />
          ) : tasks.length === 0 ? (
            <EmptyState
              icon="check-square"
              title="No tasks"
              description="Tasks from GoHighLevel will appear here. Create tasks in your CRM or in the M-Sync extension."
            />
          ) : (
            <DataTable
              columns={columns}
              rows={tasks}
              getRowKey={(row) => row.id || row.taskId || row.task_id || String(row.title)}
              emptyMessage="No tasks."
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
  },
  code: {
    background: theme.dark.surfaceHover,
    padding: '2px 8px',
    borderRadius: theme.radii.sm,
    fontSize: theme.typography.fontSize.xs,
    fontFamily: 'monospace',
    color: theme.dark.textMuted,
  },
  doneBadge: {
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: theme.radii.sm,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: 600,
    background: 'rgba(34, 197, 94, 0.2)',
    color: theme.colors.success[500],
  },
  pendingBadge: {
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: theme.radii.sm,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: 600,
    background: 'rgba(245, 158, 11, 0.2)',
    color: theme.colors.warning[500],
  },
};
