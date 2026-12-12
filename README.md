# BRASIRU · Defesa Orbital

Jogo de nave 2D feito com **React + Vite + JavaScript + Canvas**, sem bibliotecas de jogo.
Pilote a Brasiru, sobreviva às ondas inimigas e derrote Cristion e Marcos para concluir a missão.

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço exibido pelo Vite (por padrão, `http://localhost:5173`).

Outros comandos:

```bash
npm run lint     # análise estática com Oxlint
npm run build    # build de produção em dist/
npm run preview  # pré-visualização do build
```

## Controles

| Ação | Teclado | Toque |
| --- | --- | --- |
| Mover | `W` `A` `S` `D` ou setas | Joystick virtual |
| Atirar | `ESPAÇO` | Botão **FOGO** |
| Tiro automático | — | Botão **AUTO** |
| Pausar / retomar | `ESC` | Botão de pausa no HUD |

O jogo também pausa automaticamente quando a aba perde o foco.

## Mecânicas

- **Jogador:** movimento omnidirecional, 100 HP, invulnerabilidade temporária após levar dano,
  mira para cima e três níveis de arma (Pulso Simples, Canhão Duplo e Tri-Fóton).
- **Inimigos comuns:** usam `lula.webp`, perseguem o jogador e causam **somente dano por contato**.
  Nunca disparam projéteis.
- **Cristion (miniboss):** usa `cristion.jpeg` e `crition_projetil.png`, tem barra de vida,
  leque mirado, cortina de projéteis, rajadas rápidas e fúria abaixo de 45% de HP.
  Ao ser derrotado, concede +1 nível de arma (até o máximo), +20 HP e um item de cura.
- **Marcos (chefão final):** usa `marcos.jpeg` e `marcos_projetil.png`, tem 2600 HP e três fases
  (leques maiores, anéis radiais e espirais contínuas). Derrotá-lo encerra a campanha em vitória.
- **Pontuação:** cada inimigo, chefe e onda concluída soma pontos. O recorde é salvo no
  `localStorage` (`brasiro.highscore.v1`).
- **Itens:** inimigos podem soltar reparos de HP; itens são atraídos pelo jogador quando próximos.

## Ondas

1. **Patrulha inimiga** — inimigos básicos.
2. **Reforços detectados** — mais inimigos, mais rápidos e resistentes.
3. **Cristion se aproxima** — miniboss + escolta.
4. **Armadura pesada** — frota reforçada e inimigos de elite pelas laterais.
5. **Marcos · Confronto final** — chefão com três fases.

As ondas são declarativas em `src/game/config.js` e o `WaveManager` aceita novas entradas
sem alterar o restante do código.

## Estrutura

```text
src/
  components/        UI React (menu, HUD, pausa, fim, canvas e controles de toque)
  game/
    Game.js          Loop principal, colisões, pontuação e fluxo de partida
    config.js        Balanceamento, dimensões, ondas e áreas jogáveis
    player.js        Movimento, tiro e renderização do jogador
    enemies.js       Inimigos comuns e perseguição
    bosses.js        Padrões, fases e renderização dos chefes
    projectiles.js   Projéteis, colisões e sprites
    waves.js         Máquina de estados das ondas
    particles.js     Explosões, rastros e efeitos
    background.js    Nebulosa, planeta e campo de estrelas
    assets.js        Carregamento das imagens e cache de sprites
    input.js         Teclado e entrada de toque
    score.js         Recorde persistente
  imgs/              Imagens originais do jogo (não modificadas)
```

## Layout responsivo

- **Paisagem / desktop:** campo lógico de `960 × 600` (proporção 8:5).
- **Retrato / celular em pé:** campo lógico de `600 × 960` (proporção 5:8), ativado
  automaticamente quando a tela tem até 720 px de largura e é mais alta que larga.
  O HUD, a área jogável e os controles de toque se ajustam a esse formato.

O modo de orientação é definido ao carregar a página; ao girar o celular, recarregue para
alternar entre os layouts.

## Assets

As imagens originais do projeto não foram alteradas:

- `src/imgs/`: `brasiru.webp`, `lula.webp`, `cristion.jpeg`, `marcos.jpeg`
- `src/imgs_projeteis/`: `brasiru_projetil.png`, `crition_projetil.png`, `marcos_projetil.png`
