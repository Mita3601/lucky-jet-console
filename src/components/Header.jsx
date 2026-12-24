import { ActivePlayers } from "./ActivePlayers";
import { ThemeToggle } from "./ThemeToggle";

const SESSION_LABELS = {
  ready: "Prêt",
  active: "Session active",
  expired: "Signal expiré",
};

export function Header({ sessionState, players, theme, onToggleTheme }) {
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
        </div>
      </div>
    </header>
  );
}
