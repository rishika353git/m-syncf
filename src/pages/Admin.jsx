/**
 * Admin Dashboard: analytics, user management, synced emails, system settings.
 * Premium SaaS UI with theme and toasts.
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Mail, Link2, Package, Key, Copy, Check } from 'lucide-react';
import { API_BASE, getToken, clearToken } from '../App';
import Layout from '../components/Layout';
import { Card, CardHeader, Button, SkeletonTable, Skeleton, useToast } from '../components/ui';
import { theme } from '../theme';

function api(path, options = {}) {
  const token = getToken();
  const headers = { ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (API_BASE.includes('ngrok')) headers['ngrok-skip-browser-warning'] = '1';
  return fetch(`${API_BASE}${path}`, { ...options, headers }).then(async (res) => {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || res.statusText);
    return data;
  });
}

export default function Admin() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [syncedEmails, setSyncedEmails] = useState([]);
  const [syncedTotal, setSyncedTotal] = useState(0);
  const [syncLogs, setSyncLogs] = useState([]);
  const [syncLogsTotal, setSyncLogsTotal] = useState(0);
  const [syncLogsPage, setSyncLogsPage] = useState(0);
  const [syncLogsUserId, setSyncLogsUserId] = useState('');
  const [syncLogsDateFrom, setSyncLogsDateFrom] = useState('');
  const [syncLogsDateTo, setSyncLogsDateTo] = useState('');
  const [syncLogsErrorsOnly, setSyncLogsErrorsOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({ plan_id: '', credits_remaining: '', role: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [featureFlags, setFeatureFlags] = useState([]);
  const [flagToggling, setFlagToggling] = useState(null);
  const [apiKeys, setApiKeys] = useState([]);
  const [apiKeyCreateModal, setApiKeyCreateModal] = useState(false);
  const [apiKeyCreateForm, setApiKeyCreateForm] = useState({ name: '', user_id: '' });
  const [createdKeyOnce, setCreatedKeyOnce] = useState(null);
  const [hoveredRow, setHoveredRow] = useState(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const toast = useToast();

  // Modal: close on Escape
  useEffect(() => {
    if (!editUser) return;
    const onKeyDown = (e) => { if (e.key === 'Escape') setEditUser(null); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editUser]);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    Promise.all([
      api('/api/users/profile'),
      api('/api/admin/stats'),
      api('/api/admin/users'),
      api('/api/admin/plans'),
      api('/api/admin/synced-emails').catch(() => ({ emails: [], total: 0 })),
      api('/api/admin/sync-logs?limit=50&offset=0').catch(() => ({ logs: [], total: 0 })),
      api('/api/admin/feature-flags').catch(() => []),
      api('/api/admin/api-keys').catch(() => []),
    ])
      .then(([p, st, u, pl, em, sl, flags, keys]) => {
        setProfile(p);
        setStats(st);
        setUsers(u);
        setPlans(pl);
        setSyncedEmails(em.emails || []);
        setSyncedTotal(em.total ?? 0);
        setSyncLogs(sl.logs || []);
        setSyncLogsTotal(sl.total ?? 0);
        setFeatureFlags(Array.isArray(flags) ? flags : []);
        setApiKeys(Array.isArray(keys) ? keys : []);
      })
      .catch((e) => {
        if (e.message === 'Admin access required' || (e.message && e.message.includes('403'))) setError('Admin access required');
        else setError(e.message);
      })
      .finally(() => setLoading(false));
  }, []);

  const openEdit = (user) => {
    setEditUser(user);
    setEditForm({
      plan_id: user.plan_id ?? '',
      credits_remaining: String(user.credits_remaining ?? 0),
      role: user.role ?? 'user',
    });
    setMessage('');
  };

  const saveUser = async () => {
    if (!editUser) return;
    setSaving(true);
    setMessage('');
    try {
      const body = {};
      if (editForm.plan_id !== '') body.plan_id = parseInt(editForm.plan_id, 10);
      if (editForm.credits_remaining !== '') body.credits_remaining = parseInt(editForm.credits_remaining, 10);
      if (editForm.role !== '') body.role = editForm.role;
      await api(`/api/admin/users/${editUser.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      setUsers((prev) => prev.map((u) => (u.id === editUser.id ? { ...u, ...body } : u)));
      setMessage('Saved.');
      toast.success('User updated.');
      setTimeout(() => { setEditUser(null); setMessage(''); }, 800);
    } catch (e) {
      setMessage(e.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const addCredits = async (user, amount = 10) => {
    try {
      const newVal = (user.credits_remaining || 0) + amount;
      await api(`/api/admin/users/${user.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ credits_remaining: newVal }) });
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, credits_remaining: newVal } : u)));
      toast.success(`Added ${amount} credits to ${user.email}`);
    } catch (e) {
      setMessage(e.message);
      toast.error(e.message);
    }
  };

  const setFlag = async (flagKey, enabled) => {
    setFlagToggling(flagKey);
    try {
      await api('/api/admin/feature-flags', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ flag_key: flagKey, enabled }),
      });
      setFeatureFlags((prev) => prev.map((f) => (f.flag_key === flagKey ? { ...f, enabled: enabled ? 1 : 0 } : f)));
      toast.success(enabled ? `${flagKey} enabled` : `${flagKey} disabled`);
    } catch (e) {
      toast.error(e.message || 'Failed to update flag');
    } finally {
      setFlagToggling(null);
    }
  };

  const loadSyncLogs = async (page = 0) => {
    try {
      const params = new URLSearchParams({ limit: 50, offset: String(page * 50) });
      if (syncLogsUserId) params.set('user_id', syncLogsUserId);
      if (syncLogsDateFrom) params.set('date_from', syncLogsDateFrom);
      if (syncLogsDateTo) params.set('date_to', syncLogsDateTo);
      if (syncLogsErrorsOnly) params.set('errors_only', '1');
      const data = await api(`/api/admin/sync-logs?${params}`);
      setSyncLogs(data.logs || []);
      setSyncLogsTotal(data.total ?? 0);
      setSyncLogsPage(page);
    } catch (e) {
      toast.error(e.message || 'Failed to load sync logs');
    }
  };

  const createApiKey = async () => {
    if (!apiKeyCreateForm.name.trim() || !apiKeyCreateForm.user_id) {
      toast.error('Name and user required');
      return;
    }
    try {
      const data = await api('/api/admin/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: apiKeyCreateForm.name.trim(), user_id: parseInt(apiKeyCreateForm.user_id, 10) }),
      });
      setCreatedKeyOnce(data.key);
      const keys = await api('/api/admin/api-keys');
      setApiKeys(Array.isArray(keys) ? keys : []);
      toast.success('API key created. Copy it now.');
    } catch (e) {
      toast.error(e.message || 'Failed to create API key');
    }
  };

  const revokeApiKey = async (id) => {
    if (!window.confirm('Revoke this API key? It will stop working immediately.')) return;
    try {
      await api(`/api/admin/api-keys/${id}`, { method: 'DELETE' });
      setApiKeys((prev) => prev.filter((k) => k.id !== id));
      setCreatedKeyOnce(null);
      toast.success('API key revoked');
    } catch (e) {
      toast.error(e.message || 'Failed to revoke');
    }
  };

  const copyCreatedKey = () => {
    if (createdKeyOnce && navigator.clipboard?.writeText(createdKeyOnce)) {
      setCopiedKey(true);
      toast.success('API key copied');
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const deleteUser = async (user) => {
    if (user.id === profile?.id) { setMessage('Cannot delete yourself'); return; }
    if (!window.confirm(`Delete user ${user.email}? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/users/${user.id}`, { method: 'DELETE' });
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setEditUser(null);
      setMessage('User deleted.');
      toast.success('User deleted.');
    } catch (e) {
      setMessage(e.message || 'Delete failed');
      toast.error(e.message || 'Delete failed');
    }
  };

  const handleLogout = () => {
    clearToken();
    window.location.href = '/login';
  };

  if (loading && !profile) {
    return (
      <Layout profile={null} onLogout={() => {}}>
        <div style={{ marginBottom: theme.spacing[6] }}>
          <Skeleton height={28} width={220} style={{ marginBottom: theme.spacing[2] }} />
          <Skeleton height={16} width={320} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: theme.spacing[4], marginBottom: theme.spacing[6] }}>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} padding="md"><Skeleton height={40} width="60%" style={{ margin: '0 auto' }} /><Skeleton height={14} width="40%" style={{ margin: '8px auto 0' }} /></Card>
          ))}
        </div>
        <Card padding="none"><SkeletonTable rows={5} cols={6} /></Card>
      </Layout>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', padding: theme.spacing[6], background: theme.dark.bg }}>
        <Card style={{ maxWidth: 480, margin: '0 auto' }}>
          <p style={{ color: theme.colors.error[500], marginBottom: theme.spacing[4] }}>{error}</p>
          <Link to="/dashboard"><Button variant="primary">← Back to Dashboard</Button></Link>
        </Card>
      </div>
    );
  }

  return (
    <Layout profile={profile} onLogout={handleLogout}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div style={styles.header}>
        <h1 style={styles.title}>Admin Dashboard</h1>
        <p style={styles.subtitle}>Users, sync logs, feature flags, and system settings</p>
      </div>

      {message && <div style={styles.message}>{message}</div>}

      {/* Analytics */}
      <section style={styles.section} aria-label="Overview">
      <h2 style={styles.sectionTitle}>Overview</h2>
      <div style={styles.statsGrid}>
        <Card padding="md" hover>
          <div style={styles.statCard}>
            <Users size={24} style={{ color: theme.dark.primary, marginBottom: theme.spacing[2] }} />
            <span style={styles.statNum}>{stats?.total_users ?? 0}</span>
            <span style={styles.statLabel}>Total users</span>
          </div>
        </Card>
        <Card padding="md" hover>
          <div style={styles.statCard}>
            <Mail size={24} style={{ color: theme.dark.accent, marginBottom: theme.spacing[2] }} />
            <span style={styles.statNum}>{stats?.total_synced_emails ?? 0}</span>
            <span style={styles.statLabel}>Emails synced</span>
          </div>
        </Card>
        <Card padding="md" hover>
          <div style={styles.statCard}>
            <Link2 size={24} style={{ color: theme.dark.primary, marginBottom: theme.spacing[2] }} />
            <span style={styles.statNum}>{stats?.total_ghl_connections ?? 0}</span>
            <span style={styles.statLabel}>GHL connections</span>
          </div>
        </Card>
        <Card padding="md" hover>
          <div style={styles.statCard}>
            <Package size={24} style={{ color: theme.dark.textMuted, marginBottom: theme.spacing[2] }} />
            <span style={styles.statNum}>{stats?.total_plans ?? 0}</span>
            <span style={styles.statLabel}>Plans</span>
          </div>
        </Card>
      </div>
      </section>

      {/* Users */}
      <section style={styles.section} aria-label="Users">
      <Card padding="md" style={styles.sectionCard}>
        <CardHeader title="Users" subtitle="Edit plan, credits, and role" />
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Plan</th>
                <th style={styles.th}>Credits</th>
                <th style={styles.th}>Synced</th>
                <th style={styles.th}>Last sync</th>
                <th style={styles.th}>Role</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  style={{
                    ...styles.tr,
                    ...(hoveredRow === `user-${u.id}` ? styles.trHover : {}),
                  }}
                  onMouseEnter={() => setHoveredRow(`user-${u.id}`)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <td style={styles.td}>{u.email}</td>
                  <td style={styles.td}>{u.full_name || '—'}</td>
                  <td style={styles.td}>{u.plan_name}</td>
                  <td style={styles.td}>{u.credits_remaining}</td>
                  <td style={styles.td}>{u.synced_count ?? 0}</td>
                  <td style={styles.td}>{u.last_synced_at ? new Date(u.last_synced_at).toLocaleString() : '—'}</td>
                  <td style={styles.td}><span style={u.role === 'admin' ? styles.badgeAdmin : {}}>{u.role}</span></td>
                  <td style={{ ...styles.td, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(u)}>Edit</Button>
                    <Button size="sm" variant="secondary" onClick={() => addCredits(u, 10)}>+10</Button>
                    {u.id !== profile?.id && (
                      <Button size="sm" variant="danger" onClick={() => deleteUser(u)}>Delete</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      </section>

      {/* Synced emails (all users) */}
      <section style={styles.section} aria-label="Synced emails">
      <Card padding="md" style={styles.sectionCard}>
        <CardHeader title="Synced emails (all users)" subtitle={`${syncedTotal} total`} />
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Subject</th>
                <th style={styles.th}>User</th>
                <th style={styles.th}>GHL Contact ID</th>
                <th style={styles.th}>Email body</th>
                <th style={styles.th}>Synced at</th>
              </tr>
            </thead>
            <tbody>
              {syncedEmails.map((e) => (
                <tr
                  key={e.id}
                  style={{
                    ...styles.tr,
                    ...(hoveredRow === `email-${e.id}` ? styles.trHover : {}),
                  }}
                  onMouseEnter={() => setHoveredRow(`email-${e.id}`)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <td style={styles.td}>{e.subject || '—'}</td>
                  <td style={styles.td}>{e.user_email}</td>
                  <td style={styles.td}><code style={styles.code}>{e.ghl_contact_id || '—'}</code></td>
                  <td style={styles.tdBody}>{e.email_body ? String(e.email_body).slice(0, 150) + (String(e.email_body).length > 150 ? '…' : '') : '—'}</td>
                  <td style={styles.td}>{e.synced_at ? new Date(e.synced_at).toLocaleString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {syncedEmails.length === 0 && !loading && <p style={styles.muted}>No synced emails.</p>}
      </Card>
      </section>

      {/* Sync logs (all attempts: success + failure) */}
      <section style={styles.section} aria-label="Sync logs">
      <Card padding="md" style={styles.sectionCard}>
        <CardHeader title="Sync logs" subtitle={syncLogsErrorsOnly ? `${syncLogsTotal} errors` : `${syncLogsTotal} attempts (success + failure)`} />
        <div style={styles.filterRow}>
          <label style={styles.filterLabel}>
            <span style={styles.filterLabelText}>User</span>
            <select
              value={syncLogsUserId}
              onChange={(e) => setSyncLogsUserId(e.target.value)}
              style={styles.filterSelect}
              aria-label="Filter by user"
            >
              <option value="">All users</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.email}</option>
              ))}
            </select>
          </label>
          <label style={styles.filterLabel}>
            <span style={styles.filterLabelText}>From</span>
            <input
              type="date"
              value={syncLogsDateFrom}
              onChange={(e) => setSyncLogsDateFrom(e.target.value)}
              style={styles.filterInput}
              aria-label="From date"
            />
          </label>
          <label style={styles.filterLabel}>
            <span style={styles.filterLabelText}>To</span>
            <input
              type="date"
              value={syncLogsDateTo}
              onChange={(e) => setSyncLogsDateTo(e.target.value)}
              style={styles.filterInput}
              aria-label="To date"
            />
          </label>
          <label style={styles.filterLabelCheckbox}>
            <input
              type="checkbox"
              checked={syncLogsErrorsOnly}
              onChange={(e) => setSyncLogsErrorsOnly(e.target.checked)}
              style={styles.checkbox}
            />
            <span style={styles.filterLabelText}>Errors only</span>
          </label>
          <Button size="sm" variant="secondary" onClick={() => loadSyncLogs(0)} style={{ alignSelf: 'flex-end' }}>Apply</Button>
        </div>
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>User</th>
                <th style={styles.th}>Subject</th>
                <th style={styles.th}>GHL Contact ID</th>
                <th style={styles.th}>Synced at</th>
                <th style={styles.th}>Error</th>
              </tr>
            </thead>
            <tbody>
              {syncLogs.map((log) => (
                <tr
                  key={log.id}
                  style={{
                    ...styles.tr,
                    ...(hoveredRow === `log-${log.id}` ? styles.trHover : {}),
                  }}
                  onMouseEnter={() => setHoveredRow(`log-${log.id}`)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <td style={styles.td}>{log.user_email}</td>
                  <td style={styles.td}>{log.subject || '—'}</td>
                  <td style={styles.td}><code style={styles.code}>{log.ghl_contact_id || '—'}</code></td>
                  <td style={styles.td}>{log.synced_at ? new Date(log.synced_at).toLocaleString() : '—'}</td>
                  <td style={{ ...styles.td, color: log.error_message ? theme.colors.error[500] : theme.dark.textMuted, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }} title={log.error_message || ''}>
                    {log.error_message || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {syncLogs.length === 0 && !loading && <p style={styles.muted}>No sync attempts yet. Logs will appear here after emails are synced from the extension.</p>}
        <div style={styles.paginationRow}>
          <Button size="sm" variant="secondary" disabled={syncLogsPage === 0} onClick={() => loadSyncLogs(syncLogsPage - 1)}>Previous</Button>
          <span style={styles.paginationText}>
            Page {syncLogsPage + 1} of {Math.max(1, Math.ceil(syncLogsTotal / 50))} · {syncLogsTotal} total
          </span>
          <Button size="sm" variant="secondary" disabled={(syncLogsPage + 1) * 50 >= syncLogsTotal} onClick={() => loadSyncLogs(syncLogsPage + 1)}>Next</Button>
        </div>
      </Card>
      </section>

      {/* Feature flags */}
      <section style={styles.section} aria-label="Feature flags">
      <Card padding="md" style={styles.sectionCard}>
        <CardHeader title="Feature flags" subtitle="Toggle features for extension and app" />
        {featureFlags.length === 0 && !loading && <p style={styles.muted}>No feature flags. Table is created on first backend start.</p>}
        {featureFlags.map((flag) => (
          <div key={flag.flag_key} style={styles.flagRow}>
            <div style={styles.flagInfo}>
              <span style={styles.flagKey}>{flag.flag_key}</span>
              {flag.description && <span style={styles.flagDesc}>{flag.description}</span>}
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={!!flag.enabled}
              disabled={flagToggling === flag.flag_key}
              onClick={() => setFlag(flag.flag_key, !flag.enabled)}
              style={{
                ...styles.toggle,
                ...(flag.enabled ? styles.toggleOn : styles.toggleOff),
              }}
            >
              <span style={styles.toggleThumb}>{flag.enabled ? 'On' : 'Off'}</span>
            </button>
          </div>
        ))}
        <p style={{ ...styles.muted, marginTop: featureFlags.length ? theme.spacing[4] : 0 }}>Extension and app read flags via GET /api/users/feature-flags.</p>
      </Card>
      </section>

      {/* API keys */}
      <section style={styles.section} aria-label="API keys">
      <Card padding="md" style={styles.sectionCard}>
        <CardHeader
          title="API keys"
          subtitle="Programmatic access; use Bearer token or X-API-Key header"
          action={
            <Button size="sm" variant="primary" leftIcon={<Key size={14} />} onClick={() => { setApiKeyCreateModal(true); setCreatedKeyOnce(null); setApiKeyCreateForm({ name: '', user_id: users[0]?.id ? String(users[0].id) : '' }); }}>
              Create key
            </Button>
          }
        />
        {apiKeys.length === 0 && !loading && <p style={styles.muted}>No API keys. Create one to allow API access without browser login.</p>}
        {apiKeys.length > 0 && (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Key (prefix)</th>
                  <th style={styles.th}>User</th>
                  <th style={styles.th}>Created</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {apiKeys.map((k) => (
                  <tr key={k.id}>
                    <td style={styles.td}>{k.name}</td>
                    <td style={styles.td}><code style={styles.code}>{k.key_prefix}</code></td>
                    <td style={styles.td}>{k.user_email}</td>
                    <td style={styles.td}>{k.created_at ? new Date(k.created_at).toLocaleString() : '—'}</td>
                    <td style={styles.td}>
                      <Button size="sm" variant="danger" onClick={() => revokeApiKey(k.id)}>Revoke</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      </section>

      {/* Create API key modal */}
      {apiKeyCreateModal && (
        <div style={styles.modalOverlay} onClick={() => { setApiKeyCreateModal(false); setCreatedKeyOnce(null); }} role="dialog" aria-modal="true" aria-labelledby="api-key-title">
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 id="api-key-title" style={styles.modalTitle}>{createdKeyOnce ? 'API key created' : 'Create API key'}</h3>
            {!createdKeyOnce ? (
              <>
                <div style={styles.formRow}>
                  <label style={styles.label}>Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Production script"
                    value={apiKeyCreateForm.name}
                    onChange={(e) => setApiKeyCreateForm((f) => ({ ...f, name: e.target.value }))}
                    style={styles.input}
                  />
                </div>
                <div style={styles.formRow}>
                  <label style={styles.label}>User</label>
                  <select
                    value={apiKeyCreateForm.user_id}
                    onChange={(e) => setApiKeyCreateForm((f) => ({ ...f, user_id: e.target.value }))}
                    style={styles.select}
                  >
                    <option value="">Select user</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>{u.email}</option>
                    ))}
                  </select>
                </div>
                <div style={styles.modalActions}>
                  <Button onClick={createApiKey}>Create</Button>
                  <Button variant="secondary" onClick={() => { setApiKeyCreateModal(false); }}>Cancel</Button>
                </div>
              </>
            ) : (
              <>
                <p style={styles.muted}>Copy the key now. It won&apos;t be shown again.</p>
                <div style={styles.keyDisplay}>
                  <code style={styles.keyCode}>{createdKeyOnce}</code>
                  <button type="button" onClick={copyCreatedKey} style={styles.copyKeyBtn}>
                    {copiedKey ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </div>
                <div style={styles.modalActions}>
                  <Button variant="secondary" onClick={() => { setApiKeyCreateModal(false); setCreatedKeyOnce(null); }}>Done</Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Edit user modal */}
      {editUser && (
        <div
          style={styles.modalOverlay}
          onClick={() => setEditUser(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-user-title"
        >
          <div style={styles.modal} onClick={(e) => e.stopPropagation()} role="document">
            <h3 id="edit-user-title" style={styles.modalTitle}>Edit user: {editUser.email}</h3>
            <div style={styles.formRow}>
              <label style={styles.label}>Plan</label>
              <select
                value={editForm.plan_id}
                onChange={(e) => setEditForm((f) => ({ ...f, plan_id: e.target.value }))}
                style={styles.select}
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div style={styles.formRow}>
              <label style={styles.label}>Credits remaining</label>
              <input
                type="number"
                min="0"
                value={editForm.credits_remaining}
                onChange={(e) => setEditForm((f) => ({ ...f, credits_remaining: e.target.value }))}
                style={styles.input}
              />
            </div>
            <div style={styles.formRow}>
              <label style={styles.label}>Role</label>
              <select
                value={editForm.role}
                onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value }))}
                style={styles.select}
              >
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>
            {message && <p style={styles.modalMessage}>{message}</p>}
            <div style={styles.modalActions}>
              <Button onClick={saveUser} loading={saving}>Save</Button>
              <Button variant="secondary" onClick={() => setEditUser(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
      </motion.div>
    </Layout>
  );
}

const styles = {
  header: { marginBottom: theme.spacing[6] },
  title: { margin: 0, fontSize: theme.typography.fontSize['2xl'], fontWeight: 700, color: theme.dark.text },
  subtitle: { margin: `${theme.spacing[1]} 0 0`, fontSize: theme.typography.fontSize.sm, color: theme.dark.textSecondary },
  message: { background: 'rgba(34, 197, 94, 0.12)', color: theme.colors.success[500], padding: theme.spacing[3], borderRadius: theme.radii.md, marginBottom: theme.spacing[4] },
  section: { marginBottom: theme.spacing[6] },
  sectionTitle: { margin: `0 0 ${theme.spacing[3]}`, fontSize: theme.typography.fontSize.lg, fontWeight: 600, color: theme.dark.textSecondary, letterSpacing: '-0.01em' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: theme.spacing[4], marginBottom: theme.spacing[4] },
  statCard: { textAlign: 'center' },
  statNum: { display: 'block', fontSize: theme.typography.fontSize['2xl'], fontWeight: 700, color: theme.dark.accent },
  statLabel: { fontSize: theme.typography.fontSize.xs, color: theme.dark.textMuted },
  sectionCard: { marginBottom: theme.spacing[5] },
  tableWrap: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tr: { transition: 'background 0.15s ease' },
  trHover: { background: theme.dark.surfaceHover },
  th: { textAlign: 'left', padding: `${theme.spacing[3]} ${theme.spacing[4]}`, fontSize: theme.typography.fontSize.xs, fontWeight: 600, color: theme.dark.textMuted, textTransform: 'uppercase', borderBottom: `2px solid ${theme.dark.border}` },
  td: { padding: theme.spacing[4], fontSize: theme.typography.fontSize.sm, color: theme.dark.text, borderBottom: `1px solid ${theme.dark.border}` },
  badgeAdmin: { background: theme.dark.primary, color: theme.colors.white, padding: '2px 8px', borderRadius: theme.radii.sm, fontSize: theme.typography.fontSize.xs },
  code: { background: theme.dark.surfaceHover, padding: '2px 6px', borderRadius: theme.radii.sm, fontSize: theme.typography.fontSize.xs, color: theme.dark.textSecondary },
  tdBody: { padding: theme.spacing[4], fontSize: theme.typography.fontSize.sm, color: theme.dark.textSecondary, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' },
  muted: { margin: '0 0 12px', fontSize: theme.typography.fontSize.sm, color: theme.dark.textMuted },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: theme.dark.surface, borderRadius: theme.radii.lg, padding: theme.spacing[6], minWidth: 360, boxShadow: theme.darkShadows.card, border: `1px solid ${theme.dark.border}` },
  modalTitle: { margin: `0 0 ${theme.spacing[5]}`, fontSize: theme.typography.fontSize.lg, color: theme.dark.text },
  formRow: { marginBottom: theme.spacing[4] },
  label: { display: 'block', marginBottom: theme.spacing[1], fontSize: theme.typography.fontSize.sm, fontWeight: 600, color: theme.dark.textSecondary },
  input: { width: '100%', padding: `${theme.spacing[2]} ${theme.spacing[3]}`, border: `1px solid ${theme.dark.borderLight}`, borderRadius: theme.radii.md, fontSize: theme.typography.fontSize.sm, boxSizing: 'border-box', background: theme.dark.surfaceHover, color: theme.dark.text },
  select: { width: '100%', padding: `${theme.spacing[2]} ${theme.spacing[3]}`, border: `1px solid ${theme.dark.borderLight}`, borderRadius: theme.radii.md, fontSize: theme.typography.fontSize.sm, boxSizing: 'border-box', background: theme.dark.surfaceHover, color: theme.dark.text },
  modalMessage: { margin: `0 0 ${theme.spacing[3]}`, fontSize: theme.typography.fontSize.sm, color: theme.colors.error[500] },
  modalActions: { display: 'flex', gap: theme.spacing[3], marginTop: theme.spacing[5] },
  filterRow: { display: 'flex', gap: theme.spacing[4], alignItems: 'flex-end', marginBottom: theme.spacing[4], flexWrap: 'wrap' },
  filterLabel: { display: 'flex', flexDirection: 'column', gap: theme.spacing[1] },
  filterLabelText: { fontSize: theme.typography.fontSize.xs, fontWeight: 600, color: theme.dark.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em' },
  filterSelect: { padding: `${theme.spacing[2]} ${theme.spacing[3]}`, border: `1px solid ${theme.dark.borderLight}`, borderRadius: theme.radii.md, fontSize: theme.typography.fontSize.sm, background: theme.dark.surfaceHover, color: theme.dark.text, minWidth: 180 },
  filterInput: { padding: `${theme.spacing[2]} ${theme.spacing[3]}`, border: `1px solid ${theme.dark.borderLight}`, borderRadius: theme.radii.md, fontSize: theme.typography.fontSize.sm, background: theme.dark.surfaceHover, color: theme.dark.text, minWidth: 140 },
  paginationRow: { display: 'flex', alignItems: 'center', gap: theme.spacing[4], marginTop: theme.spacing[4] },
  paginationText: { fontSize: theme.typography.fontSize.sm, color: theme.dark.textMuted },
  flagRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing[4], padding: `${theme.spacing[3]} 0`, borderBottom: `1px solid ${theme.dark.border}` },
  flagInfo: { display: 'flex', flexDirection: 'column', gap: theme.spacing[1] },
  flagKey: { fontSize: theme.typography.fontSize.sm, fontWeight: 600, color: theme.dark.text, fontFamily: 'monospace' },
  flagDesc: { fontSize: theme.typography.fontSize.xs, color: theme.dark.textMuted, maxWidth: 420 },
  toggle: { minWidth: 56, height: 28, borderRadius: theme.radii.full, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s ease', fontFamily: theme.typography.fontFamily, fontSize: theme.typography.fontSize.xs, fontWeight: 600 },
  toggleOn: { background: theme.colors.primary[500], color: theme.colors.white, boxShadow: theme.darkShadows.glowPrimary },
  toggleOff: { background: theme.dark.surfaceHover, color: theme.dark.textMuted, border: `1px solid ${theme.dark.border}` },
  toggleThumb: { pointerEvents: 'none' },
  filterLabelCheckbox: { display: 'flex', alignItems: 'center', gap: theme.spacing[2] },
  checkbox: { width: 18, height: 18, accentColor: theme.dark.accent },
  keyDisplay: { display: 'flex', alignItems: 'center', gap: theme.spacing[2], marginBottom: theme.spacing[4] },
  keyCode: { flex: 1, padding: theme.spacing[3], background: theme.dark.surfaceHover, borderRadius: theme.radii.md, fontSize: theme.typography.fontSize.sm, fontFamily: 'monospace', wordBreak: 'break-all' },
  copyKeyBtn: { padding: theme.spacing[2], background: theme.dark.surfaceHover, border: `1px solid ${theme.dark.border}`, borderRadius: theme.radii.md, color: theme.dark.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
};
