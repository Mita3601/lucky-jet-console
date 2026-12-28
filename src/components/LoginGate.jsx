import { useState } from "react";

export function LoginGate({ error, canRetry, onLogIn, onRetry }) {
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      await onLogIn(password);
      setPassword("");
    } catch {
      setPassword("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-screen">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <img src="/assets/lucky-jet-wordmark.png" alt="Lucky Jet" />
          <span>Bot</span>
        </div>

        <p className="login-eyebrow">Accès privé</p>
        <h1 id="login-title">Connexion</h1>
        <p className="login-description">
          Saisissez le mot de passe pour accéder à la console.
        </p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-password-label" htmlFor="login-password">
            Mot de passe
          </label>
          <div className="login-password-field">
            <input
              id="login-password"
              className="login-password-input"
              type={isPasswordVisible ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck="false"
              required
              maxLength={1024}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              className="login-password-toggle"
              type="button"
              aria-controls="login-password"
              aria-pressed={isPasswordVisible}
              onClick={() => setIsPasswordVisible((visible) => !visible)}
            >
              {isPasswordVisible ? "Masquer" : "Afficher"}
            </button>
          </div>

          {error ? (
            <p className="login-error" role="alert">
              {error}
            </p>
          ) : null}

          <button
            className="button-primary login-submit"
            type="submit"
            disabled={isSubmitting || !password}
          >
            {isSubmitting ? "Vérification…" : "Se connecter"}
          </button>
        </form>

        {canRetry ? (
          <button
            className="login-retry"
            type="button"
            onClick={onRetry}
            disabled={isSubmitting}
          >
            Réessayer la vérification
          </button>
        ) : null}
      </section>
    </main>
  );
}
