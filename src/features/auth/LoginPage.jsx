const styles = {
  wrap: {
    display: 'grid',
    minHeight: 'calc(100vh - 180px)',
    placeItems: 'center',
    padding: '20px 0',
  },
  card: {
    width: 'min(448px, 100%)',
    padding: 'clamp(24px, 5vw, 32px)',
    border: '1px solid rgba(20, 184, 166, 0.2)',
    borderRadius: 16,
    background: 'rgba(14, 24, 28, 0.95)',
    boxShadow: '0 24px 64px rgba(0, 0, 0, 0.34)',
  },
  mark: {
    display: 'grid',
    width: 48,
    height: 48,
    margin: '0 auto 12px',
    placeItems: 'center',
    borderRadius: 12,
    background: '#0d7568',
    color: '#eafff8',
    fontSize: 13,
    fontWeight: 800,
    letterSpacing: '0.08em',
  },
  eyebrow: {
    display: 'block',
    marginBottom: 4,
    color: '#2dd4bf',
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: '0.2em',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  title: {
    margin: 0,
    color: '#f1f8f5',
    fontSize: 24,
    textAlign: 'center',
  },
  subtitle: {
    margin: '8px 0 24px',
    color: '#a8bfba',
    fontSize: 14,
    lineHeight: 1.6,
    textAlign: 'center',
  },
  form: { display: 'grid', gap: 20 },
  label: { display: 'grid', gap: 8, color: '#e2e8f0', fontSize: 14, fontWeight: 600 },
  input: {
    width: '100%',
    minHeight: 44,
    padding: '10px 12px',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: 8,
    background: '#111d22',
    color: '#f3faf7',
    fontSize: 13,
  },
  passwordRow: { display: 'flex', gap: 8 },
  showPassword: {
    flex: '0 0 auto',
    padding: '0 14px',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: 8,
    background: '#162227',
    color: '#e2e8f0',
    fontSize: 13,
  },
  options: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    color: '#b9cec8',
    fontSize: 13,
  },
  remember: { display: 'flex', alignItems: 'center', gap: 8 },
  linkButton: {
    padding: 0,
    border: 0,
    background: 'transparent',
    color: '#8ee2c9',
    fontSize: 13,
  },
  error: {
    margin: 0,
    padding: '10px 12px',
    border: '1px solid rgba(255, 130, 120, 0.35)',
    borderRadius: 8,
    background: 'rgba(126, 43, 40, 0.2)',
    color: '#ffc6bf',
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
    transition: 'background 0.18s ease, opacity 0.18s ease',
  },
  back: {
    display: 'block',
    margin: '18px auto 0',
    padding: '9px 14px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    background: '#131e22',
    color: '#cbd5e1',
    fontSize: 12,
  },
  footer: {
    margin: '20px 0 0',
    paddingTop: 16,
    borderTop: '1px solid rgba(166, 204, 194, 0.12)',
    color: '#829b96',
    fontSize: 11,
    lineHeight: 1.6,
    textAlign: 'center',
  },
};

export default function LoginPage({
  email,
  password,
  error,
  isSubmitting,
  isLoading,
  rememberMe,
  showPassword,
  onEmailChange,
  onPasswordChange,
  onRememberMeChange,
  onTogglePassword,
  onSubmit,
  onForgotPassword,
  onBackHome,
}) {
  const disabled = isSubmitting || isLoading;

  return (
    <section style={styles.wrap}>
      <div style={styles.card}>
        <div style={styles.mark}>MAU</div>
        <span style={styles.eyebrow}>Mekdela Amba University Clinic</span>
        <h1 style={styles.title}>System Login</h1>
        <p style={styles.subtitle}>Sign in with your registered email or username to continue.</p>

        <form onSubmit={onSubmit} style={styles.form}>
          <label htmlFor="login-identifier" style={styles.label}>
            Email or username
            <input
              autoComplete="username"
              className="staff-login-input"
              id="login-identifier"
              onChange={(event) => onEmailChange(event.target.value)}
              placeholder="Email or username"
              required
              style={styles.input}
              value={email}
            />
          </label>

          <div style={styles.label}>
            <label htmlFor="login-password">Password</label>
            <span style={styles.passwordRow}>
              <input
                autoComplete="current-password"
                className="staff-login-input"
                id="login-password"
                onChange={(event) => onPasswordChange(event.target.value)}
                placeholder="Enter your password"
                required
                style={{ ...styles.input, flex: 1, minWidth: 0 }}
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={onTogglePassword}
                style={styles.showPassword}
                type="button"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
          </div>

          <div style={styles.options}>
            <label style={styles.remember}>
              <input
                checked={rememberMe}
                onChange={(event) => onRememberMeChange(event.target.checked)}
                type="checkbox"
              />
              <span>Remember me</span>
            </label>
            <button onClick={onForgotPassword} style={styles.linkButton} type="button">
              Forgot password?
            </button>
          </div>

          {error && <p role="alert" style={styles.error}>{error}</p>}

          <button
            disabled={disabled}
            style={{ ...styles.submit, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.65 : 1 }}
            type="submit"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <button onClick={onBackHome} style={styles.back} type="button">
          Back to Home
        </button>
        <p style={styles.footer}>Secure access for authorized clinic personnel.</p>
      </div>
    </section>
  );
}
