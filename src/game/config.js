/**
 * Configurações centrais do jogo.
 * Mantenha aqui os números de balanceamento para facilitar ajustes futuros.
 */

const hasWindow = typeof window !== 'undefined'

/**
 * Modo retrato para celulares: em vez de espremer o jogo 8:5 em uma tela
 * vertical, o campo lógico passa a ser 600x960. O CSS acompanha via
 * .game-stage--portrait.
 */
export const PORTRAIT = hasWindow && window.innerWidth <= 720 && window.innerHeight > window.innerWidth * 1.05
export const TOUCH_DEVICE =
  hasWindow &&
  ((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
    navigator.maxTouchPoints > 0)

export const GAME_WIDTH = PORTRAIT ? 600 : 960
export const GAME_HEIGHT = PORTRAIT ? 960 : 600
export const MAX_DPR = 2

/**
 * Área jogável. Margens maiores em modo toque mantêm a nave longe do HUD
 * e dos controles virtuais.
 */
export const PLAY_BOUNDS = {
  left: 36,
  right: GAME_WIDTH - 36,
  top: PORTRAIT ? 176 : 104,
  bottom: GAME_HEIGHT - (PORTRAIT ? 210 : TOUCH_DEVICE ? 180 : 40),
}

/** Topo permitido durante batalhas de chefe (abaixo da barra do chefe). */
export const BOSS_PLAY_TOP = PORTRAIT ? 250 : 168


export const PLAYER = {
  radius: 20,
  displaySize: 72,
  speed: 330,
  maxHp: 100,
  fireInterval: 0.16,
  bulletDamage: 12,
  bulletSpeed: 690,
  invulnerability: 1.1,
  maxWeapon: 3,
}

export const WEAPON_NAMES = {
  1: 'PULSO SIMPLES',
  2: 'CANHÃO DUPLO',
  3: 'TRI-FÓTON',
}

export const COLORS = {
  cyan: '#5ee7ff',
  blue: '#3b82f6',
  violet: '#a855f7',
  pink: '#f472b6',
  red: '#ff4d6d',
  orange: '#fb923c',
  gold: '#facc15',
  green: '#4ade80',
  white: '#f8fafc',
  danger: '#ff2e63',
}

const grunt = (overrides = {}) => ({
  type: 'grunt',
  hp: 24,
  speed: 80,
  damage: 10,
  radius: 18,
  score: 100,
  elite: false,
  ...overrides,
})

/**
 * Definição declarativa das ondas.
 * Para adicionar uma nova onda, basta incluir um novo objeto neste array.
 * `spawns` aceita grupos com atraso, intervalo e quantidade.
 */
export const WAVES = [
  {
    id: 1,
    title: 'PATRULHA INIMIGA',
    subtitle: 'Contato iminente. Abata os alvos.',
    spawns: [
      { at: 0.6, interval: 0.9, count: 8, enemy: grunt({ hp: 24, speed: 78, score: 100 }) },
    ],
  },
  {
    id: 2,
    title: 'REFORÇOS DETECTADOS',
    subtitle: 'A frota inimiga aumentou.',
    spawns: [
      { at: 0.6, interval: 0.72, count: 12, enemy: grunt({ hp: 34, speed: 92, damage: 11, score: 120 }) },
      { at: 6.5, interval: 0.6, count: 4, enemy: grunt({ hp: 34, speed: 100, damage: 11, score: 120 }) },
    ],
  },
  {
    id: 3,
    title: 'CRISTION SE APROXIMA',
    subtitle: 'Miniboss detectado no setor.',
    spawns: [
      { at: 0.5, interval: 0.75, count: 5, enemy: grunt({ hp: 40, speed: 96, damage: 11, score: 130 }) },
    ],
    boss: {
      kind: 'cristion',
      at: 1.8,
      hp: 700,
      radius: 46,
      score: 2000,
    },
  },
  {
    id: 4,
    title: 'ARMADURA PESADA',
    subtitle: 'Inimigos mais resistentes em todas as direções.',
    spawns: [
      { at: 0.5, interval: 0.55, count: 14, enemy: grunt({ hp: 56, speed: 104, damage: 12, score: 160 }) },
      {
        at: 4.5,
        interval: 0.42,
        count: 8,
        side: true,
        enemy: grunt({ hp: 48, speed: 122, damage: 12, score: 180, elite: true }),
      },
    ],
  },
  {
    id: 5,
    title: 'MARCOS · CONFRONTO FINAL',
    subtitle: 'Destrua o chefão para concluir a missão.',
    spawns: [],
    boss: {
      kind: 'marcos',
      at: 1.4,
      hp: 2600,
      radius: 72,
      score: 8000,
    },
  },
]

export const HIGH_SCORE_KEY = 'brasiro.highscore.v1'
