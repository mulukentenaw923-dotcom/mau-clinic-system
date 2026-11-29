import { useEffect, useState } from 'react';
import { safeStorage } from '../../services/safeStorage.js';

const styles = {
  page: {
    display: 'grid',
    minHeight: '100vh',
    placeItems: 'center',
    padding: 16,
    background: 'linear-gradient(135deg, #07191c, #061518 55%, #0b2a29)',
    color: '#fff',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  card: {
    width: 'min(448px, 100%)',
    padding: 32,
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    background: 'rgba(14, 24, 28, 0.95)',
    boxShadow: '0 24px 70px rgba(0, 0, 0, 0.35)',
  },
  brand: {
    display: 'grid',
    width: 48,
    height: 48,
    margin: '0 auto 16px',
    placeItems: 'center',
    borderRadius: 12,
    background: '#0d7568',
    fontSize: 13,
    fontWeight: 800,
    letterSpacing: '0.08em',
  },
  title: { margin: 0, fontSize: 24, textAlign: 'center' },
  subtitle: { margin: '8px 0 26px', color: '#94a3b8', fontSize: 14, textAlign: 'center' },
  form: { display: 'grid', gap: 18 },
  label: { display: 'grid', gap: 8, color: '#e2e8f0', fontSize: 14, fontWeight: 600 },
  input: {
    width: '100%',
    minHeight: 44,
    padding: '10px 12px',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: 8,
    background: '#142025',
    color: '#fff',
    fontSize: 14,
  },
  passwordRow: { display: 'flex', gap: 8 },
  secondaryButton: {
    flex: '0 0 auto',
    padding: '0 14px',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: 8,
    background: '#162227',
    color: '#e2e8f0',
    fontSize: 13,
  },
  formOptions: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    color: '#cbd5e1',
    fontSize: 13,
  },
  remember: { display: 'flex', alignItems: 'center', gap: 8 },
  error: {
    margin: 0,
    padding: '10px 12px',
    border: '1px solid rgba(248, 113, 113, 0.4)',
    borderRadius: 8,
    background: 'rgba(127, 29, 29, 0.35)',
    color: '#fecaca',
    fontSize: 13,
  },
  submit: {
    minHeight: 46,
    border: 0,
    borderRadius: 8,
    background: '#0d7568',
    color: '#fff',
    fontSize: 14,
    fontWeight: 700,
  },
  back: {
    display: 'block',
    margin: '20px auto 0',
    padding: '9px 14px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    background: '#131e22',
    color: '#cbd5e1',
    fontSize: 12,
  },
};

export default function LoginPage({ onBackHome, onSuccess }) {
  const [email, setEmail] = useState('mulu@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedEmail = safeStorage.getItem('mau_remember_user');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const cleanIdentifier = email.trim().toLowerCase();
    if (!cleanIdentifier || !password) {
      setError('Please enter both email/username and password.');
      return;
    }

    setLoading(true);
    try {
      if (
        (cleanIdentifier !== 'mulu@gmail.com' && cleanIdentifier !== 'mulu') ||
        password !== '12345678'
      ) {
        throw new Error('Email or password is incorrect. Use mulu@gmail.com / 12345678.');
      }

      const user = {
        name: 'Muluwork Tadesse',
        email: 'mulu@gmail.com',
        role: 'System Administrator',
      };
      const data = {
        accessToken: `mau-clinic-demo-${Date.now()}`,
        user,
      };

      safeStorage.setItem('token', data.accessToken);
      safeStorage.setItem('user', JSON.stringify(user));
      if (rememberMe) {
        safeStorage.setItem('mau_remember_user', email.trim());
      } else {
        safeStorage.removeItem('mau_remember_user');
      }

      onSuccess(data);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <section aria-labelledby="login-title" style={styles.card}>
        <div style={styles.brand}>MAU</div>
        <h1 id="login-title" style={styles.title}>System Login</h1>
        <p style={styles.subtitle}>Enter your credentials to continue.</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label htmlFor="login-email" style={styles.label}>
            Email or username
            <input
              autoComplete="username"
              id="login-email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@university.edu"
              required
              style={styles.input}
              type="text"
              value={email}
            />
          </label>

          <div style={styles.label}>
            <label htmlFor="login-password">Password</label>
            <span style={styles.passwordRow}>
              <input
                autoComplete="current-password"
                id="login-password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
                style={{ ...styles.input, flex: 1, minWidth: 0 }}
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                style={styles.secondaryButton}
                type="button"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
          </div>

          <div style={styles.formOptions}>
            <label style={styles.remember}>
              <input
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                type="checkbox"
              />
              <span>Remember me</span>
            </label>
          </div>

          {error && <p role="alert" style={styles.error}>{error}</p>}

          <button disabled={loading} style={styles.submit} type="submit">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <button onClick={onBackHome} style={styles.back} type="button">
          Back to Home
        </button>
      </section>
    </main>
  );
}
