export function SignalControls({ isActive, isWaiting, onGenerate, onStop }) {
  return (
    <div className="actions">
      <button className="button-primary" type="button" onClick={onGenerate} disabled={isWaiting}>
        {isWaiting ? "Nouvelle cote en attente" : "Obtenir le signal"}
      </button>
      <button
        className="button-stop"
        type="button"
        onClick={onStop}
        disabled={!isActive}
      >
        STOP
      </button>
    </div>
  );
}
