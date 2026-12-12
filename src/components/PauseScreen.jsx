export default function PauseScreen({ onResume, onRestart, onMenu }) {
  return (
    <div className="overlay overlay--pause">
      <div className="overlay__panel">
        <span className="overlay__eyebrow">SISTEMA EM ESPERA</span>
        <h2 className="overlay__title">PAUSADO</h2>
        <p className="overlay__text">O setor aguarda. Retome quando estiver pronto.</p>

        <div className="overlay__actions">
          <button type="button" className="btn btn--primary" onClick={onResume}>
            CONTINUAR
          </button>
          <button type="button" className="btn" onClick={onRestart}>
            REINICIAR
          </button>
          <button type="button" className="btn btn--ghost" onClick={onMenu}>
            MENU
          </button>
        </div>

        <span className="overlay__hint">Pressione ESC para continuar</span>
      </div>
    </div>
  )
}
