import { formatScore } from '../game/utils'

export default function EndScreen({ victory, score, best, wave, waveTotal, newRecord, onRestart, onMenu }) {
  return (
    <div className={`overlay overlay--${victory ? 'victory' : 'defeat'}`}>
      <div className="overlay__panel end-panel">
        <span className="overlay__eyebrow">
          {victory ? 'SETOR LIBERADO' : 'SINAL PERDIDO'}
        </span>
        <h2 className="overlay__title">{victory ? 'VITÓRIA' : 'NAVE DESTRUÍDA'}</h2>
        <p className="overlay__text">
          {victory
            ? 'Marcos foi derrotado. A órbita está segura graças a Brasiru.'
            : 'A frota inimiga venceu esta batalha. Reagrupe e tente novamente.'}
        </p>

        {newRecord && <span className="record-badge">NOVO RECORDE</span>}

        <div className="end-stats">
          <div className="end-stat">
            <span>PONTUAÇÃO</span>
            <strong>{formatScore(score)}</strong>
          </div>
          <div className="end-stat">
            <span>RECORDE</span>
            <strong>{formatScore(best)}</strong>
          </div>
          <div className="end-stat">
            <span>ONDA</span>
            <strong>
              {wave}
              <small>/{waveTotal}</small>
            </strong>
          </div>
        </div>

        <div className="overlay__actions">
          <button type="button" className="btn btn--primary" onClick={onRestart}>
            JOGAR NOVAMENTE
          </button>
          <button type="button" className="btn btn--ghost" onClick={onMenu}>
            MENU
          </button>
        </div>
      </div>
    </div>
  )
}
