import { ActivePlayers } from "./ActivePlayers";
import { ThemeToggle } from "./ThemeToggle";

const SESSION_LABELS = {
  ready: "Prêt",
  active: "Session active",
  play: "Jouez maintenant",
  waiting: "Nouvelle cote en attente",
};

export function Header({ sessionState, players, theme, onToggleTheme, onLogout }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="/" aria-label="Lucky Jet Bot, accueil">
          <img className="brand-logo" src="/assets/lucky-jet-wordmark.png" alt="Lucky Jet" />
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-caption">Bot</span>
        </a>
        <div className="header-right">
          <ActivePlayers count={players.count} history={players.history} />
          <span className="header-divider" aria-hidden="true" />
          <div className={`session-status session-status-${sessionState}`}>
            <span className="session-dot" aria-hidden="true" />
            <span>{SESSION_LABELS[sessionState]}</span>
          </div>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <button
            className="header-logout"
            type="button"
            onClick={onLogout}
            aria-label="Se déconnecter"
            title="Se déconnecter"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M8 3.5H4.75A1.25 1.25 0 0 0 3.5 4.75v10.5a1.25 1.25 0 0 0 1.25 1.25H8" />
              <path d="M11.5 6.5 15 10l-3.5 3.5M15 10H7.5" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
