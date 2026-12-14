# AGENTS.md — Contexto e Regras do Projeto Brasiru

> Documento de contexto para agentes de IA e desenvolvedores.
> Última atualização: **2026-12-13**.
> Leia este arquivo antes de qualquer alteração no projeto.

---

## 1. Visão geral

**Brasiru · Defesa Orbital** é um jogo de nave 2D feito com **React + Vite + JavaScript puro + HTML5 Canvas**, sem bibliotecas de jogo.

O jogador pilota a nave **Brasiru**, enfrenta ondas de inimigos comuns e derrota dois chefes:

1. **Cristion** — miniboss da onda 3.
2. **Marcos** — chefão final da onda 5. Derrotá-lo conclui a campanha com vitória.

A primeira versão jogável **já está implementada e funcional** (commits `f3586c3`, `297091f`, `92809b8`). O trabalho a partir daqui é evolução, correção e refinamento — não recriar o projeto do zero.

---

## 2. Estado atual (importante)

| Item | Situação |
| --- | --- |
| Menu inicial | Implementado |
| Movimento WASD | Implementado |
| Disparo com ESPAÇO | Implementado |
| Controles de toque (joystick + FOGO + AUTO) | Implementado |
| Inimigos comuns (somente dano por contato) | Implementado |
| Miniboss Cristion | Implementado |
| Chefão Marcos com 3 fases | Implementado |
| Colisões, vida, invulnerabilidade, pontuação | Implementado |
| Ondas 1 a 5 | Implementado |
| Pausa (ESC + botão + perda de foco) | Implementado |
| Telas de derrota/vitória e reinício | Implementado |
| Recorde em LocalStorage | Implementado |
| Layout paisagem e retrato (mobile) | Implementado |
| Áudio | **Não implementado** (evolução futura) |
| Testes automatizados versionados | **Não existem no repositório** |

Última validação realizada em 2026-12-13:

- `npm run lint` — sem erros.
- `npm run build` — build concluído com sucesso.
- Teste funcional real em navegador (Edge headless via CDP, sem instalar dependências): **16/16 verificações passaram**, cobrindo menu, início, movimento, tiro, pausa/retomada, dano por contato, invulnerabilidade, projéteis de chefe, derrota, reinício, Cristion + recompensa, Marcos + vitória, retorno ao menu e encerramento do loop.

---

## 3. Stack e restrições técnicas

- **React 19** (`react`, `react-dom`)
- **Vite 8** (`vite`, `@vitejs/plugin-react`)
- **JavaScript** — **NUNCA usar TypeScript** neste projeto.
- **HTML5 Canvas** para o jogo.
- **CSS** para interface.
- **LocalStorage** para recorde.
- **Oxlint** para análise estática.
- Renderização com `requestAnimationFrame`.
- Sem bibliotecas de jogo, sem engine externa, sem dependências novas sem autorização.

Comandos disponíveis:

```bash
npm run dev      # servidor de desenvolvimento (Vite, padrão http://localhost:5173)
npm run lint     # análise estática
npm run build    # build de produção em dist/
npm run preview  # pré-visualização do build
```

---

## 4. Regras de ouro para agentes (PERMISSÕES)

1. **NÃO instalar, atualizar ou remover dependências sem autorização explícita do usuário.**
   Isso inclui `npm install`, `npm i <pacote>`, `npm update`, `npx <pacote>` que baixe algo, `pip`, downloads de engines, fontes, áudio, sprites etc.
2. **NÃO apagar, renomear, mover ou substituir as imagens do projeto.** Elas são assets originais e insubstituíveis.
3. **NÃO criar imagens genéricas** (placeholders, retângulos, naves desenhadas) para substituir personagens. Fallbacks em canvas só podem existir enquanto uma imagem carrega, como já ocorre no código.
4. **NÃO alterar `vite.config.js` sem necessidade real.** A configuração atual é mínima e suficiente.
5. **NÃO commitar, fazer push, criar branches ou executar comandos git destrutivos sem o pedido do usuário.**
6. **NÃO refazer o projeto do zero nem reescrever arquivos inteiros** sem confirmar. Preserve o trabalho existente e faça mudanças incrementais.
7. **NÃO alterar o nome dos arquivos de imagem**, inclusive o typo `crition_projetil.png`.
8. **NÃO usar TypeScript.**
9. **Manter a interface em português (pt-BR)** e os comentários do código em português, seguindo o padrão atual.
10. **Pedir confirmação** antes de mudanças grandes de arquitetura, remoções de funcionalidades, alterações de balanceamento drásticas ou introdução de novas dependências.
11. **Sempre validar** com `npm run lint` e `npm run build` após mudanças. Se possível, testar o jogo no navegador.
12. **Não deixar botões ou funcionalidades decorativas.** Todo controle visível deve funcionar.
13. **Não criar múltiplos loops de animação nem vazar listeners.** Ver seção 12.

---

## 5. Assets (fonte da verdade)

Os assets ficam em `src/imgs/` e `src/imgs_projeteis/`. **Estes são os nomes reais e não podem ser alterados.**

| Arquivo | Papel | Usado em |
| --- | --- | --- |
| `src/imgs/brasiru.webp` | Protagonista Brasiru | `player.js`, HUD, menu |
| `src/imgs/lula.webp` | Inimigo comum | `enemies.js`, menu |
| `src/imgs/cristion.jpeg` | Miniboss Cristion | `bosses.js`, HUD, menu |
| `src/imgs/marcos.jpeg` | Chefão final Marcos | `bosses.js`, HUD, menu |
| `src/imgs_projeteis/brasiru_projetil.png` | Projétil do jogador | `projectiles.js` |
| `src/imgs_projeteis/crition_projetil.png` | Projétil do Cristion | `projectiles.js` |
| `src/imgs_projeteis/marcos_projetil.png` | Projétil do Marcos | `projectiles.js` |

Observações:

- O prompt original chama o inimigo comum de "Inimigo"; o arquivo real é **`lula.webp`**.
- O prompt escreve "Cristion"; o arquivo é **`cristion.jpeg`**.
- O projétil do Cristion tem um typo no nome real: **`crition_projetil.png`**. Não corrigir o nome.
- O mapeamento central está em `src/game/assets.js` (`assetUrls`). Toda nova imagem deve ser importada lá e pré-carregada pelo mesmo mecanismo.
- As imagens são importadas via Vite (`import ... from '../imgs/...'`), gerando URLs com hash no build. Não trocar por caminhos absolutos `/src/...`.
- `src/assets/` contém sobras do template Vite (`hero.png`, `react.svg`, `vite.svg`) e **não** são usadas pelo jogo. Não apagar sem autorização.

---

## 6. Como executar e testar

### Executar

```bash
npm run dev
```

Abrir a URL mostrada pelo Vite (normalmente `http://localhost:5173`).

### Validar antes de concluir qualquer tarefa

```bash
npm run lint
npm run build
```

### Checklist manual de teste

1. Menu abre, recorde é exibido e "INICIAR MISSÃO" inicia a partida.
2. WASD move a nave em todas as direções; a nave não sai da área jogável.
3. ESPAÇO dispara; projéteis somem ao acertar ou sair da tela.
4. Inimigos comuns perseguem e causam dano **somente por contato**.
5. Após levar dano, a nave fica invulnerável por um curto período (não perde vida a cada frame).
6. ESC pausa/retoma; botão do HUD também pausa; overlay de pausa tem CONTINUAR, REINICIAR e MENU funcionando.
7. Cristion aparece na onda 3, atira com `crition_projetil.png` e possui barra de vida própria.
8. Ao derrotar Cristion: recompensa de arma/HP + item de cura.
9. Marcos aparece na onda 5, usa `marcos_projetil.png` e muda de fase conforme perde vida.
10. Derrotar Marcos exibe **VITÓRIA**; morrer exibe **NAVE DESTRUÍDA**.
11. "JOGAR NOVAMENTE" reinicia limpo, sem loops duplicados.
12. Recorde é salvo no LocalStorage e sobrevive a reload.
13. Em viewport de celular, joystick e botões FOGO/AUTO aparecem e funcionam.

### Depuração

Em modo desenvolvimento, o jogo expõe `window.__brasiruGame` (somente `import.meta.env.DEV`). Ele é removido no cleanup. Útil para inspecionar ondas, vida, chefes e projéteis pelo console.

---

## 7. Arquitetura

```text
src/
  main.jsx                  Bootstrap do React (StrictMode)
  App.jsx                   Estado das telas, HUD, recorde e fluxo da partida
  App.css                   Estilos da interface, HUD, overlays e responsividade
  index.css                 Reset e estilos globais
  components/
    GameCanvas.jsx          Cria/destrói a instância de Game; única dona do loop
    HUD.jsx                 Vida, pontos, onda, arma, barra dos chefes, banners
    HealthBar.jsx           Barra de vida reutilizável (com segmentos)
    MenuScreen.jsx          Menu inicial e apresentação dos inimigos
    PauseScreen.jsx         Overlay de pausa
    EndScreen.jsx           Overlay de derrota/vitória
    TouchControls.jsx       Joystick virtual, FOGO e AUTO
  game/
    Game.js                 Orquestrador: loop, update/render, colisões, fluxo
    config.js               Dimensões, balanceamento, ondas e bounds
    player.js               Movimento, tiro, níveis de arma e render
    enemies.js              Inimigo comum, perseguição e render
    bosses.js               Cristion, Marcos, padrões de tiro e fases
    projectiles.js          Spawn, update, prune e render dos projéteis
    waves.js                Máquina de estados das ondas
    particles.js            Faíscas, explosões e anéis de choque
    background.js           Fundo espacial offscreen e estrelas animadas
    assets.js               Importação, cache e sprites com glow
    input.js                Teclado + vetor/fire/auto de toque
    score.js                Leitura/gravação do recorde
    utils.js                Math, colisão circular, clamp, lerp, ângulo
  imgs/                     Imagens originais (NÃO ALTERAR)
  imgs_projeteis/           Projéteis originais (NÃO ALTERAR)
```

### Fluxo de dados

```text
App (screen, hud, best, runId)
  └─ GameCanvas (key={runId})
       └─ Game (instância única por partida)
            ├─ InputController  ← teclado/touch
            ├─ WaveManager      → spawn de inimigos/chefes
            ├─ Player/Enemies/Bosses/Projectiles/Particles/Background
            └─ callbacks: onHud, onPauseChange, onEnd
                 └─ App atualiza HUD, pausa, derrota ou vitória
```

- `App` usa `runId` como `key` do `GameCanvas`: reiniciar = remontar o canvas e criar um novo `Game`.
- O HUD é atualizado no máximo a cada ~0,1 s e só quando o estado muda (`emitHud` compara JSON).
- O loop usa `requestAnimationFrame`; `dt` é limitado a `0.05 s` para evitar saltos após travadas.
- `Game.destroy()` cancela o RAF, remove listeners de input/visibilidade e é chamado no cleanup do `useEffect`.
- `StrictMode` monta/desmonta efeitos duas vezes em desenvolvimento; o cleanup precisa continuar idempotente.

### Telas (`screen` em `App.jsx`)

`menu` → `playing` ↔ `paused` → `gameover` | `victory` → `menu` (ou nova partida).

---

## 8. Mecânicas e balanceamento atuais

Todos os números principais ficam em `src/game/config.js` e nos objetos de `bosses.js`. Ajuste preferencialmente lá.

### Jogador (`PLAYER`)

| Atributo | Valor |
| --- | --- |
| Vida | 100 |
| Raio de colisão | 20 |
| Tamanho visual | 72 px |
| Velocidade | 330 px/s |
| Intervalo de tiro | 0.16 s |
| Dano por projétil | 12 |
| Velocidade do projétil | 690 px/s |
| Invulnerabilidade após dano | 1.1 s |
| Níveis de arma | 3 |

Armas: **Pulso Simples** (1 tiro), **Canhão Duplo** (2 tiros), **Tri-Fóton** (3 tiros).

### Inimigo comum

- Usa `lula.webp`.
- **Nunca dispara projéteis.** Dano apenas por contato.
- Persegue o jogador com leve oscilação senoidal.
- Possui vida inferior aos chefes; variantes `elite` aparecem na onda 4.
- Ao colidir com o jogador, empurra e sofre dano (comportamento de "carneiro").
- Pode dropar item de cura com ~7,5% de chance ao morrer.

### Cristion (miniboss, onda 3)

| Atributo | Valor |
| --- | --- |
| Vida | 700 |
| Raio | 46 |
| Dano de contato | 16 |
| Projétil | `crition_projetil.png` |
| Recompensa | 2000 pts + arma +1 (até 3) + 20 HP + item de cura |

Padrões: leque mirado, cortina de projéteis e rajada rápida. Abaixo de 45% de vida entra em **FÚRIA** (mais tiros e cadência maior).

### Marcos (chefão final, onda 5)

| Atributo | Valor |
| --- | --- |
| Vida | 2600 |
| Raio | 72 |
| Dano de contato | 22 |
| Projétil | `marcos_projetil.png` |
| Recompensa | 8000 pts + vitória |

Fases por vida:

1. **Fase 1** (> 66%): leque mirado de 3 tiros.
2. **Fase 2** (33%–66%): leque de 5 tiros, anéis radiais maiores e espiral de 2 braços.
3. **Fase 3** (< 33%): leque de 7 tiros, anéis mais rápidos e espiral de 4 braços.

### Pontuação e itens

- Inimigo comum: 100–180 pts conforme a onda.
- Bônus ao concluir onda: `250 × número da onda`.
- Cristion: 2000 pts; Marcos: 8000 pts.
- Item de cura: +24 HP e +50 pts.
- O tipo `weapon` já é suportado em `collectPickup`, mas **não é dropado atualmente** (ideia de evolução).
- Recorde persistente: chave **`brasiro.highscore.v1`** em `localStorage`.

---

## 9. Sistema de ondas

As ondas são **declarativas** em `WAVES` (`src/game/config.js`). O `WaveManager` (`waves.js`) monta a linha do tempo, dispara spawns, detecta arena limpa e avança.

Estados: `idle` → `active` → `cleared` → `active` (próxima) → … → `done`.

Formato de uma onda:

```js
{
  id: 6,
  title: 'NOVA AMEAÇA',
  subtitle: 'Descrição exibida no banner.',
  spawns: [
    { at: 0.5, interval: 0.8, count: 10, enemy: grunt({ hp: 60, speed: 105, score: 170 }) },
    // side: true cria inimigos entrando pelas laterais
  ],
  boss: {
    kind: 'cristion', // precisa existir em BOSS_INFO (bosses.js)
    at: 1.8,
    hp: 900,
    radius: 46,
    score: 2500,
  },
}
```

Regras atuais:

- A onda só termina quando **todos os spawns agendados saíram**, não há inimigos vivos e **não há chefe vivo**.
- Ao concluir uma onda: +12 HP e bônus de pontos.
- Onda 4 concluída concede +1 nível de arma.
- Adicionar ondas comuns exige **apenas** novo objeto em `WAVES`.
- Para um novo tipo de chefe, além da onda, é necessário adicionar entrada em `BOSS_INFO` e a lógica de update/render em `bosses.js`.
- O HUD já usa `WAVES.length`, então novas ondas aparecem automaticamente como `x/total`.

---

## 10. Controles

| Ação | Teclado | Toque |
| --- | --- | --- |
| Mover | `W` `A` `S` `D` | Joystick virtual |
| Mover (alternativo) | Setas | — |
| Atirar | `ESPAÇO` | Botão **FOGO** |
| Tiro automático | — | Botão **AUTO** (toggle) |
| Pausar/retomar | `ESC` | Botão de pausa no HUD |
| Pausa automática | Perda de foco da aba | — |

- Teclas de movimento e ESPAÇO têm `preventDefault` para não rolar a página.
- O vetor de teclado e o de toque são somados e normalizados.
- Ao perder foco, as teclas são limpas.
- Em telas de toque, os controles são exibidos via CSS (`pointer: coarse` / largura reduzida).

---

## 11. Responsividade e mobile

- Paisagem/desktop: campo lógico **960 × 600**.
- Retrato: campo lógico **600 × 960** quando `window.innerWidth <= 720` e a tela é mais alta que larga.
- `PORTRAIT` e `TOUCH_DEVICE` são calculados **no carregamento do módulo**.
- **Ao girar o celular, é necessário recarregar a página** para alternar o layout (limitação conhecida; candidata a melhoria).
- `PLAY_BOUNDS` reserva margens para HUD e controles; durante chefes, o topo sobe para `BOSS_PLAY_TOP`.
- O canvas usa DPR limitado a 2 para equilibrar nitidez e desempenho.

---

## 12. Padrões de código e armadilhas

1. **Configuração centralizada:** novos números de balanceamento vão em `config.js` (ou nos defs de onda/chefe), não espalhados pelo código.
2. **Colisão circular:** use `circleHit` de `utils.js`; não duplique cálculo.
3. **Iteração reversa:** ao remover itens de arrays durante colisões, percorra de trás para frente (padrão já usado).
4. **Invulnerabilidade:** dano ao jogador passa por `Game.damagePlayer`; nunca subtraia HP direto no loop.
5. **Inimigos comuns não atiram:** projéteis inimigos só podem vir de chefes (`spawnEnemyBullet` é chamado por `bosses.js`).
6. **HUD:** não atualize estado React a cada frame. Use o throttle de 0,1 s e o cache `lastHudKey`.
7. **Loop único:** somente `Game.start()` inicia RAF; somente `Game.destroy()` cancela. Não crie RAF em componentes.
8. **Callbacks React:** `GameCanvas` guarda callbacks em `callbacksRef` para não recriar o jogo a cada render.
9. **Cleanup:** ao adicionar listeners/timers, remova-os em `destroy()` ou no cleanup do `useEffect`.
10. **Imagens:** use `getCharacterSprite`, `getPortraitSprite` e `getProjectileSprite` (cache offscreen). Não redesenhe sombras/recortes por frame.
11. **Performance:** sprites são pré-renderizados; fundo é offscreen; DPR limitado. Evite alocações grandes no loop.
12. **LocalStorage:** sempre com `try/catch` (navegadores podem bloquear).
13. **Fallbacks de carregamento:** existem desenhos simples apenas enquanto a imagem não está pronta; nunca substituem o asset final.
14. **`window.__brasiruGame`:** exposto apenas em DEV; não usar em produção.
15. **Português:** UI, banners, toasts e comentários seguem pt-BR.

### Pontos de atenção conhecidos

- `Game.js` concentra orquestração, colisões, pickups e fluxo (~800 linhas). Funciona, mas pode ser dividido em módulos (`collisions.js`, `pickups.js`, `hudFeed.js`) numa refatoração futura.
- O clamp de contato com chefe usa `PLAY_BOUNDS` em vez de `BOSS_PLAY_TOP`; impacto visual mínimo.
- O tipo de pickup `weapon` está implementado na coleta, mas nenhum drop o utiliza.
- Não há áudio.
- Não há testes automatizados versionados; a validação atual é lint + build + checklist manual.
- A orientação só muda ao recarregar.

---

## 13. Roadmap sugerido (não implementar sem pedir)

### Prioridade alta

- **Áudio** com WebAudio API (sem dependências): música, tiro, impacto, explosão, alerta de chefe; botão de mute persistido.
- **Dividir `Game.js`** em módulos de colisão, pickups e fluxo de HUD.
- **Testes automatizados** (necessita autorização para adicionar devDependency, ex.: Vitest).
- **Drop de arma** usando o tipo `weapon` já suportado.
- **Ajustar orientação mobile** sem reload (recalcular dimensões e recriar a partida ao redimensionar).

### Prioridade média

- Novas ondas (6+) e novos inimigos (kamikaze, tanque, atirador) — lembrando que "inimigo comum não atira" é requisito do produto.
- Loja/upgrades entre ondas (vida máxima, cadência, velocidade).
- Dificuldades (fácil/normal/difícil) com multiplicadores em `config.js`.
- Acessibilidade: opção de reduzir partículas/shake, remapeamento de teclas.
- Telegraph visual dos ataques dos chefes.
- Hitstop leve e feedback de acerto.

### Prioridade baixa / escala

- Object pooling para projéteis e partículas.
- Atlas de sprites e carregamento com indicador de progresso.
- Persistência de configurações (volume, dificuldade, mute) versionada.
- Leaderboard local com top 5 e data.
- Modo endless com ondas geradas proceduralmente.
- Build/PWA para instalação mobile.
- Separação de `config.js` em `balance.js` + `waves.js` se o conteúdo crescer.

### Regras ao evoluir

- Manter tudo em JavaScript.
- Não adicionar dependências sem autorização.
- Não alterar imagens nem nomes de arquivos.
- Preservar o fluxo de telas e os controles existentes.
- Atualizar este `AGENTS.md` e o `README.md` quando o comportamento mudar.
- Validar com `npm run lint` e `npm run build` antes de concluir.

---

## 14. Checklist de conclusão para qualquer alteração

- [ ] Entendi o pedido e conferi o estado atual do código.
- [ ] Não instalei/atualizei dependências sem autorização.
- [ ] Não alterei/apaguei/renomeei imagens.
- [ ] Usei JavaScript (sem TypeScript).
- [ ] Mantive UI e comentários em português.
- [ ] `npm run lint` passou.
- [ ] `npm run build` passou.
- [ ] Testei o fluxo afetado no navegador.
- [ ] Não criei loop de animação duplicado nem listener sem cleanup.
- [ ] Atualizei a documentação, se necessário.

---

## 15. Registro de decisões

- **2026-12-13** — Análise completa do projeto já implementado; lint e build validados; teste funcional em navegador via CDP com 16 verificações aprovadas; criação deste `AGENTS.md` como memória do projeto. Nenhum arquivo de jogo foi alterado nesta sessão.
- **v1** — Implementação inicial completa do jogo: loop, ondas, chefes, HUD, mobile, recorde e telas de fim.
