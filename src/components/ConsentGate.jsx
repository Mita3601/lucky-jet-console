import { useState } from "react";

export function ConsentGate({ onAccept }) {
  const [hasReadAndAccepted, setHasReadAndAccepted] = useState(false);

  return (
    <main className="consent-screen">
      <section className="consent-card" aria-labelledby="consent-title">
        <div className="consent-brand">
          <img src="/assets/lucky-jet-wordmark.png" alt="Lucky Jet" />
          <span>Bot</span>
        </div>

        <p className="consent-eyebrow">Accès à la console</p>
        <h1 id="consent-title">Avant de continuer</h1>
        <p className="consent-description">
          Prenez connaissance de cette confirmation avant d’accéder à la console.
        </p>

        <label className="consent-check">
          <input
            type="checkbox"
            checked={hasReadAndAccepted}
            onChange={(event) => setHasReadAndAccepted(event.target.checked)}
          />
          <span>
            J’ai lu et compris que je suis responsable de mes décisions et de mon
            utilisation du site.
          </span>
        </label>

        <button
          className="button-primary consent-submit"
          type="button"
          disabled={!hasReadAndAccepted}
          onClick={onAccept}
        >
          Continuer vers la console
        </button>
      </section>
    </main>
  );
}
