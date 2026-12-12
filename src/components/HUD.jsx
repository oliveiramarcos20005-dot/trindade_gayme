import { assetUrls } from '../game/assets'
import { formatScore } from '../game/utils'
import HealthBar from './HealthBar'

const MAX_WEAPON_LEVEL = 3

function BossBar({ boss }) {
  const isMarcos = boss.kind === 'marcos'
  const status = boss.enraged
    ? 'FÚRIA'
    : isMarcos
      ? `FASE ${boss.phase}/3`
      : 'MINIBOSS'

  return (
    <section className={`boss-hud boss-hud--${boss.kind}`}>
      <div className="boss-hud__head">
        <div className="boss-hud__identity">
          <img
            className="boss-hud__avatar"
            src={isMarcos ? assetUrls.marcos : assetUrls.cristion}
            alt=""
          />
          <div>
            <span className="hud-kicker">AMEAÇA CRÍTICA</span>
            <h2 className="boss-hud__name">{boss.name}</h2>
          </div>
        </div>
        <div className="boss-hud__status">
          <span className={`boss-hud__phase ${boss.enraged ? 'is-enraged' : ''}`}>{status}</span>
          <span className="boss-hud__hp">
            {formatScore(boss.hp)} <small>/ {formatScore(boss.maxHp)}</small>
          </span>
        </div>
      </div>
      <HealthBar
        value={boss.hp}
        max={boss.maxHp}
        variant={isMarcos ? 'boss-marcos' : 'boss-cristion'}
        segments={isMarcos ? 3 : 0}
      />
    </section>
  )
}

export default function HUD({ hud, best, onPause }) {
  if (!hud) return null

  return (
    <div className="hud">
      <header className="hud__top">
        <section className="hud-panel hud-player">
          <img className="hud-player__avatar" src={assetUrls.player} alt="" />
          <div className="hud-player__body">
            <div className="hud-player__row">
              <span className="hud-kicker">BRASIRU</span>
              <span className="hud-value">
                {hud.hp}
                <small>/{hud.maxHp}</small>
              </span>
            </div>
            <HealthBar value={hud.hp} max={hud.maxHp} variant="player" />
            <div className="weapon">
              <span className="weapon__name">{hud.weaponName}</span>
              <span className="weapon__pips" aria-label={`Arma nível ${hud.weaponLevel}`}>
                {Array.from({ length: MAX_WEAPON_LEVEL }, (_, index) => (
                  <span
                    key={index}
                    className={`weapon__pip ${index < hud.weaponLevel ? 'is-filled' : ''}`}
                  />
                ))}
              </span>
            </div>
          </div>
        </section>

        <section className="hud-wave">
          <span className="hud-kicker">ONDA</span>
          <div className="hud-wave__number">
            {hud.wave}
            <small>/{hud.waveTotal}</small>
          </div>
          <span className="hud-wave__title">{hud.waveTitle}</span>
          <div className="hud-wave__dots" aria-hidden="true">
            {Array.from({ length: hud.waveTotal }, (_, index) => (
              <span
                key={index}
                className={`hud-wave__dot ${index + 1 < hud.wave ? 'is-done' : ''} ${
                  index + 1 === hud.wave ? 'is-current' : ''
                }`}
              />
            ))}
          </div>
        </section>

        <section className="hud-panel hud-score">
          <div className="hud-score__stat">
            <span className="hud-kicker">PONTOS</span>
            <strong>{formatScore(hud.score)}</strong>
          </div>
          <div className="hud-score__stat hud-score__stat--best">
            <span className="hud-kicker">RECORDE</span>
            <strong>{formatScore(Math.max(best, hud.score))}</strong>
          </div>
          <button type="button" className="hud-pause" onClick={onPause} aria-label="Pausar jogo">
            <span />
            <span />
          </button>
        </section>
      </header>

      {hud.boss && <BossBar boss={hud.boss} />}

      {hud.banner && (
        <div className="wave-banner" key={`banner-${hud.banner.id}`}>
          <span className="wave-banner__line" />
          <strong>{hud.banner.title}</strong>
          <span className="wave-banner__sub">{hud.banner.subtitle}</span>
        </div>
      )}

      {hud.toast && (
        <div className={`toast toast--${hud.toast.kind}`} key={`toast-${hud.toast.id}`}>
          {hud.toast.text}
        </div>
      )}
    </div>
  )
}
