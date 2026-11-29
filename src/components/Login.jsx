import { useState } from "react";
import {
  createDemoAccount,
  getRememberedIdentifier,
  signIn,
} from "../services/mockClinicAuth";

const demoEmail = import.meta.env.VITE_DEMO_EMAIL || "mulu@gmail.com";

export default function Login({ onSuccess, onBackHome }) {
  const [mode, setMode] = useState("signin");
  const [identifier, setIdentifier] = useState(() => getRememberedIdentifier() || demoEmail);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      if (mode === "create") {
        if (!name.trim() || !email.trim() || !password) {
          throw new Error("Complete all fields to create your account.");
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
          throw new Error("Enter a valid email address.");
        }
        if (password.length < 8) {
          throw new Error("Password must be at least 8 characters.");
        }
        if (password !== confirmPassword) {
          throw new Error("The passwords do not match.");
        }
        await createDemoAccount({ name, email, password });
        const session = await signIn(email, password, rememberMe);
        onSuccess(session, "Your demo account was created.");
        return;
      }

      if (!identifier.trim() || !password) {
        throw new Error("Enter your email/username and password.");
      }
      const session = await signIn(identifier, password, rememberMe);
      onSuccess(session);
    } catch (submitError) {
      setError(submitError.message || "Unable to complete sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-glow auth-glow-one" />
      <div className="auth-glow auth-glow-two" />
      <section className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark">MAU</div>
          <p className="eyebrow">Mekdela Amba University Clinic</p>
          <h1>{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
          <p className="auth-description">
            {mode === "signin"
              ? "Sign in to continue to the clinic workspace."
              : "Create a local demo account to explore the clinic workspace."}
          </p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Account options">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            className={mode === "signin" ? "auth-tab active" : "auth-tab"}
            onClick={() => changeMode("signin")}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "create"}
            className={mode === "create" ? "auth-tab active" : "auth-tab"}
            onClick={() => changeMode("create")}
          >
            Create account
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "create" ? (
            <>
              <label className="form-field">
                <span>Full name</span>
                <input
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  required
                />
              </label>
              <label className="form-field">
                <span>Email address</span>
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </label>
            </>
          ) : (
            <label className="form-field">
              <span>Email or username</span>
              <input
                autoComplete="username"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="Enter your email or username"
                required
              />
            </label>
          )}

          <label className="form-field">
            <span>Password</span>
            <div className="password-input">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          {mode === "create" && (
            <label className="form-field">
              <span>Confirm password</span>
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repeat your password"
                required
              />
            </label>
          )}

          <div className="auth-options">
            <label className="check-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              <span>Remember me</span>
            </label>
            {mode === "signin" && (
              <button
                type="button"
                className="text-button"
                onClick={() => setError("For this local demo, create a new account or ask your system administrator for help.")}
              >
                Need help?
              </button>
            )}
          </div>

          {error && <div className="form-alert error-alert" role="alert">{error}</div>}
          {success && <div className="form-alert success-alert" role="status">{success}</div>}

          <button type="submit" className="primary-button auth-submit" disabled={loading}>
            {loading ? <span className="button-spinner" /> : mode === "signin" ? "Sign in to workspace" : "Create account & continue"}
          </button>
        </form>

        <div className="demo-notice">
          <span className="demo-dot" />
          <p><strong>Demo mode</strong> · Data and accounts stay in this browser only.</p>
        </div>
        <button type="button" className="back-home-button" onClick={onBackHome}>
          <span aria-hidden="true">←</span> Back to home
        </button>
      </section>
    </main>
  );
}
