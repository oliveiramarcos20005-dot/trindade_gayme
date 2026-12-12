import { assetUrls } from '../game/assets'
import { formatScore } from '../game/utils'

const THREATS = [
  { key: 'grunt', image: assetUrls.grunt, name: 'INIMIGO', role: 'Ondas 1, 2 e 4', tone: 'red' },
  { key: 'cristion', image: assetUrls.cristion, name: 'CRISTION', role: 'Miniboss · Onda 3', tone: 'violet' },
  { key: 'marcos', image: assetUrls.marcos, name: 'MARCOS', role: 'Chefão final · Onda 5', tone: 'orange' },
]

export default function MenuScreen({ best, onStart }) {
  return (
    <section className="menu">
      <div className="menu__stars menu__stars--far" />
      <div className="menu__stars menu__stars--mid" />
      <div className="menu__stars menu__stars--near" />
      <div className="menu__nebula" />

      <div className="menu__content">
        <span className="menu__eyebrow">SETOR ORION · PROTOCOLO DE DEFESA</span>

        <div className="menu__hero">
          <div className="menu__avatar">
            <span className="menu__avatar-ring" />
            <img src={assetUrls.player} alt="Brasiru, o piloto da missão" />
          </div>
          <div className="menu__headline">
            <h1 className="menu__title">BRASIRU</h1>
            <p className="menu__tagline">A última linha de defesa do setor.</p>
          </div>
        </div>

        <p className="menu__intro">
          Uma frota hostil cruzou a órbita. Pilote Brasiru, sobreviva a cinco ondas e derrube
          Marcos antes que o setor seja perdido.
        </p>

        <div className="menu__actions">
          <button type="button" className="btn btn--primary btn--large" onClick={onStart}>
            <span className="btn__icon">▶</span> INICIAR MISSÃO
          </button>
          <div className="menu__best">
            <span>RECORDE ATUAL</span>
            <strong>{formatScore(best)}</strong>
          </div>
        </div>

        <div className="menu__controls">
          <div className="menu__control">
            <span className="keys">
              <kbd>W</kbd>
              <kbd>A</kbd>
              <kbd>S</kbd>
              <kbd>D</kbd>
            </span>
            <span>Mover</span>
          </div>
          <div className="menu__control">
            <kbd className="kbd-wide">ESPAÇO</kbd>
            <span>Atirar</span>
          </div>
          <div className="menu__control">
            <kbd className="kbd-wide">ESC</kbd>
            <span>Pausar</span>
          </div>
          <div className="menu__control menu__control--touch">
            <span className="keys">✥ + FOGO</span>
            <span>Controles de toque</span>
          </div>
        </div>

        <div className="menu__threats">
          {THREATS.map((threat) => (
            <article key={threat.key} className={`threat threat--${threat.tone}`}>
              <div className="threat__avatar">
                <img src={threat.image} alt="" />
              </div>
              <div className="threat__info">
                <strong>{threat.name}</strong>
                <span>{threat.role}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
