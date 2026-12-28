import { motion, useReducedMotion } from "framer-motion";
import { formatCountdown, formatLocalTime } from "../lib/formatters";
import { SIGNAL_DURATION_SECONDS } from "../lib/constants";
import { SignalControls } from "./SignalControls";
import { TelemetryRing } from "./TelemetryRing";

export function SignalScene({ consoleState }) {
  const prefersReducedMotion = useReducedMotion();
  const {
    signal,
    remainingSeconds,
    cooldownRemainingSeconds,
    isActive,
    isExpired,
    isWaiting,
    progress,
    createSignal,
    stopSignal,
  } = consoleState;
  const sceneState = isActive
    ? "En cours"
    : isWaiting
      ? "Nouvelle cote dans"
      : isExpired
        ? "Jouez maintenant"
        : "En attente";
  const sessionState = isActive ? "active" : isWaiting ? "waiting" : isExpired ? "play" : "ready";
  const countdown = isWaiting
    ? cooldownRemainingSeconds
    : signal
      ? remainingSeconds
      : SIGNAL_DURATION_SECONDS;

  return (
    <main className="page-main">
      <section className="scene-card" aria-label="Console de signal Lucky Jet">
        <div className="scene-heading">
          <span className="eyebrow">Signal</span>
          <span className={`scene-state scene-state-${sessionState}`}>
            <span className="scene-state-dot" aria-hidden="true" />
            {sceneState}
          </span>
        </div>

        <div className="telemetry-stage">
          <TelemetryRing progress={progress} />
          <div className="pilot-glow" aria-hidden="true" />
          <svg className="visual-filters" aria-hidden="true" focusable="false">
            <defs>
              <filter
                id="pilot-unsharp-mask"
                x="-10%"
                y="-10%"
                width="120%"
                height="120%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur in="SourceGraphic" stdDeviation="0.75" result="softened" />
                <feComposite
                  in="SourceGraphic"
                  in2="softened"
                  operator="arithmetic"
                  k2="1.25"
                  k3="-0.25"
                />
              </filter>
            </defs>
          </svg>
          <motion.div
            key={signal?.id ?? "pilot-idle"}
            className="pilot-disc"
            initial={prefersReducedMotion ? false : { opacity: 0.4, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <img src="/assets/lucky-joe.png" alt="Petit astronaute en combinaison spatiale" />
          </motion.div>
        </div>

        <motion.div
          key={signal?.id ?? "multiplier-idle"}
          className={`multiplier ${signal ? "multiplier-active" : "multiplier-idle"}`}
          initial={prefersReducedMotion ? false : { opacity: 0.7, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          aria-live="polite"
        >
          <span>{signal ? signal.multiplier.toFixed(2) : "1.00"}</span>
          <span className="multiplier-mark">×</span>
        </motion.div>

        <div className="metrics">
          <div className="metric-cell">
            <span className="metric-label">Heure cible</span>
            <span className="metric-value">{formatLocalTime(signal?.targetAt)}</span>
          </div>
          <span className="metric-divider" aria-hidden="true" />
          <div className="metric-cell">
            <span className="metric-label">{isWaiting ? "Nouvelle cote dans" : "Décompte"}</span>
            <span className={`metric-value ${isActive ? "metric-value-active" : ""}`}>
              {formatCountdown(countdown)}
            </span>
          </div>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-label="Progression du signal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <div className="progress-fill" style={{ width: `${progress * 100}%` }} />
        </div>

        <SignalControls
          isActive={isActive}
          isWaiting={isWaiting}
          onGenerate={createSignal}
          onStop={stopSignal}
        />
      </section>
    </main>
  );
}
