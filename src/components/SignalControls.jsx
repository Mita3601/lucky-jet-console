export function SignalControls({ isActive, onGenerate, onStop }) {
  return (
    <div className="actions">
      <button className="button-primary" type="button" onClick={onGenerate}>
        Obtenir le signal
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
