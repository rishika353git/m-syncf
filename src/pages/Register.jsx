/**
 * Register: Sign up with Google or email (free plan). Premium SaaS UI – matches Login.
 */
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, Mail, Lock, User, AlertCircle } from 'lucide-react';
import { API_BASE, setToken } from '../App';
import { Button, Input, Card } from '../components/ui';
import { theme } from '../theme';

const returnTo = typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : '';

const authPageStyles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing[4],
    position: 'relative',
    overflow: 'hidden',
  },
  bgGradient: {
    position: 'absolute',
    inset: 0,
    background: `
      radial-gradient(ellipse 80% 50% at 50% -20%, rgba(99, 102, 241, 0.15) 0%, transparent 50%),
      radial-gradient(ellipse 60% 40% at 100% 100%, rgba(45, 212, 191, 0.08) 0%, transparent 50%),
      radial-gradient(ellipse 50% 30% at 0% 80%, rgba(99, 102, 241, 0.06) 0%, transparent 50%),
      ${theme.dark.bg}
    `,
    zIndex: 0,
  },
  centerWrap: { position: 'relative', zIndex: 1, width: '100%', maxWidth: 440, display: 'flex', justifyContent: 'center', alignItems: 'center' },
  card: {
    width: '100%',
    maxWidth: 420,
    background: theme.dark.surface,
    border: `1px solid ${theme.dark.border}`,
    borderRadius: theme.radii.lg,
    boxShadow: theme.darkShadows.card,
    padding: theme.spacing[8],
  },
  logoWrap: { display: 'flex', justifyContent: 'center', marginBottom: theme.spacing[5] },
  logoImg: { width: 64, height: 64, borderRadius: theme.radii.lg, objectFit: 'cover', boxShadow: theme.darkShadows.card },
  title: { margin: '0 0 6px', fontSize: 28, fontWeight: 700, letterSpacing: '-0.03em', color: theme.dark.text, textAlign: 'center', fontFamily: theme.typography.fontFamily },
  subtitle: { margin: `0 0 ${theme.spacing[6]}`, color: theme.dark.textSecondary, textAlign: 'center', fontSize: theme.typography.fontSize.sm, lineHeight: 1.45 },
  buttonGoogle: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: theme.spacing[3], width: '100%',
    padding: `${theme.spacing[3]} ${theme.spacing[5]}`, minHeight: 48, background: theme.dark.surface, color: theme.dark.text,
    border: `1px solid ${theme.dark.border}`, borderRadius: theme.radii.md, fontSize: theme.typography.fontSize.base, fontWeight: 600,
    cursor: 'pointer', transition: 'background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
    fontFamily: theme.typography.fontFamily, boxShadow: theme.darkShadows.card,
  },
  divider: { display: 'flex', alignItems: 'center', margin: `${theme.spacing[6]} 0`, gap: theme.spacing[4] },
  dividerLine: { flex: 1, height: 1, background: theme.dark.border, borderRadius: 1 },
  dividerText: { fontSize: theme.typography.fontSize.xs, color: theme.dark.textMuted, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em' },
  form: { display: 'flex', flexDirection: 'column', gap: 0 },
  errorAlert: {
    display: 'flex', alignItems: 'center', gap: theme.spacing[2], marginTop: theme.spacing[2], marginBottom: theme.spacing[3],
    padding: theme.spacing[3], background: 'rgba(239, 68, 68, 0.12)', border: `1px solid ${theme.dark.border}`,
    borderRadius: theme.radii.md, fontSize: theme.typography.fontSize.sm, color: theme.colors.error[500],
  },
  submitWrap: { marginTop: theme.spacing[4] },
  buttonSubmit: {
    background: `linear-gradient(135deg, ${theme.colors.primary[500]} 0%, ${theme.colors.primary[600]} 50%, ${theme.colors.accent[600]} 100%)`,
    color: theme.colors.white, border: 'none', boxShadow: `0 4px 20px ${theme.dark.primaryGlow}, 0 0 0 1px rgba(255,255,255,0.08)`,
    borderRadius: theme.radii.md, padding: `${theme.spacing[3]} ${theme.spacing[5]}`, minHeight: 48, fontSize: theme.typography.fontSize.base, fontWeight: 600,
  },
  footer: { marginTop: theme.spacing[6], marginBottom: 0, textAlign: 'center', color: theme.dark.textSecondary, fontSize: theme.typography.fontSize.sm },
  link: { color: theme.dark.accent, fontWeight: 600, textDecoration: 'none' },
};

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (API_BASE.includes('ngrok')) headers['ngrok-skip-browser-warning'] = '1';
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ email, password, full_name: fullName || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setToken(data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const continueWithGoogle = () => {
    const url = `${API_BASE}/api/auth/google?returnTo=${encodeURIComponent(returnTo)}`;
    if (API_BASE.includes('ngrok')) {
      fetch(url, { redirect: 'manual', headers: { 'ngrok-skip-browser-warning': '1' } })
        .then((r) => {
          const loc = r.headers.get('Location');
          if (loc && (r.status === 301 || r.status === 302 || r.status === 303)) window.location.href = loc;
          else window.location.href = url;
        })
        .catch(() => { window.location.href = url; });
      return;
    }
    window.location.href = url;
  };

  return (
    <div style={authPageStyles.page}>
      <div style={authPageStyles.bgGradient} aria-hidden="true" />
      <motion.div style={authPageStyles.centerWrap} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <Card padding="lg" style={authPageStyles.card}>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.05 }}>
            <div style={authPageStyles.logoWrap}>
              <img src="/logo.png" alt="M-Sync" style={authPageStyles.logoImg} />
            </div>
            <h1 style={authPageStyles.title}>M-Sync</h1>
            <p style={authPageStyles.subtitle}>Create your account – free plan: 5 syncs/month</p>
          </motion.div>

          <motion.button
            type="button"
            onClick={continueWithGoogle}
            style={authPageStyles.buttonGoogle}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = theme.dark.surfaceHover;
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)';
              e.currentTarget.style.boxShadow = theme.darkShadows.card;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = theme.dark.surface;
              e.currentTarget.style.borderColor = theme.dark.border;
              e.currentTarget.style.boxShadow = theme.darkShadows.card;
            }}
          >
            <svg width="20" height="20" viewBox="0 0 18 18" style={{ flexShrink: 0 }} aria-hidden="true">
              <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/>
              <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/>
              <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/>
              <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/>
            </svg>
            <span>Continue with Google</span>
          </motion.button>

          <div style={authPageStyles.divider}>
            <span style={authPageStyles.dividerLine} />
            <span style={authPageStyles.dividerText}>or</span>
            <span style={authPageStyles.dividerLine} />
          </div>

          <motion.form
            onSubmit={handleSubmit}
            style={authPageStyles.form}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.15 }}
          >
            <Input
              type="text"
              placeholder="Full name (optional)"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              leftIcon={<User size={18} style={{ color: theme.dark.textMuted }} />}
              containerClassName="msync-auth-input"
            />
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              leftIcon={<Mail size={18} style={{ color: theme.dark.textMuted }} />}
              containerClassName="msync-auth-input"
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              leftIcon={<Lock size={18} style={{ color: theme.dark.textMuted }} />}
              containerClassName="msync-auth-input"
              containerStyle={error ? { marginBottom: 0 } : {}}
            />
            {error && (
              <div style={authPageStyles.errorAlert} role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}
            <motion.div style={authPageStyles.submitWrap} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Button type="submit" fullWidth size="lg" loading={loading} leftIcon={!loading && <UserPlus size={18} />} style={authPageStyles.buttonSubmit}>
                Sign up
              </Button>
            </motion.div>
          </motion.form>

          <motion.p style={authPageStyles.footer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35, delay: 0.2 }}>
            Already have an account? <Link to="/login" className="msync-auth-link" style={authPageStyles.link}>Log in</Link>
          </motion.p>
        </Card>
      </motion.div>
    </div>
  );
}
