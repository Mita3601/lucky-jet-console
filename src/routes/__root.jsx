import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { useActivePlayers } from "../hooks/useActivePlayers";
import { useConsentGate } from "../hooks/useConsentGate";
import { useSignalConsole } from "../hooks/useSignalConsole";
import { useThemeMode } from "../hooks/useThemeMode";
import { ConsentGate } from "../components/ConsentGate";
import { Header } from "../components/Header";
import { SignalScene } from "../components/SignalScene";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Lucky Jet Bot — Console de signaux" },
      { name: "theme-color", content: "#08070d" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500&family=Instrument+Sans:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,300..500&display=swap",
      },
    ],
  }),
  component: RootDocument,
});

function RootDocument() {
  const consent = useConsentGate();
  const players = useActivePlayers();
  const consoleState = useSignalConsole();
  const { theme, toggleTheme } = useThemeMode();
  const sessionState = consoleState.isActive ? "active" : consoleState.isExpired ? "expired" : "ready";

  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        <div className="app-shell min-h-screen">
          {!consent.isReady ? (
            <div className="consent-loading" role="status" aria-live="polite">
              Chargement de la console…
            </div>
          ) : consent.hasAccepted ? (
            <>
              <Header
                sessionState={sessionState}
                players={players}
                theme={theme}
                onToggleTheme={toggleTheme}
              />
              <SignalScene consoleState={consoleState} />
              <Outlet />
            </>
          ) : (
            <ConsentGate onAccept={consent.accept} />
          )}
        </div>
        <Scripts />
      </body>
    </html>
  );
}
