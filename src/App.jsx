import { useEffect, useState } from 'react'
import './App.css'

const manches = [
  {
    id: 'meno-mani',
    name: 'Meno mani',
    icon: '✋',
    type: 'count',
    multiplier: -25,
    description: 'Evita di prendere mani. Ogni mano presa vale -25 punti.',
  },
  {
    id: 'jk',
    name: 'JK',
    icon: '🃏',
    type: 'count',
    multiplier: -25,
    description: 'Evita di prendere Jack e Re. Ogni J o K preso vale -25 punti.',
  },
  {
    id: 'meno-donne',
    name: 'Meno donne',
    icon: '👸',
    type: 'count',
    multiplier: -50,
    description: 'Evita di prendere le donne. Ogni donna presa vale -50 punti.',
  },
  {
    id: 'meno-cuori',
    name: 'Meno cuori',
    icon: '❤️',
    type: 'count',
    multiplier: -25,
    description: 'Evita di prendere cuori. Ogni cuore preso vale -25 punti.',
  },
  {
    id: 'tre-mani',
    name: '3 mani',
    icon: '3️⃣',
    type: 'count',
    multiplier: -50,
    description: 'Evita le ultime 3 mani. Ogni ultima mano presa vale -50 punti.',
  },
  {
    id: 'kingone',
    name: 'Kingone',
    icon: '👑',
    type: 'kingone',
    multiplier: -200,
    description: 'Evita il Re di cuori. Chi lo prende riceve -200 punti.',
  },
  {
    id: 'positive-1',
    name: 'Positiva',
    icon: '➕',
    type: 'positive',
    multiplier: 25,
    description: 'Ogni mano presa vale +25 punti.',
  },
  {
    id: 'positive-2',
    name: 'Positiva',
    icon: '➕',
    type: 'positive',
    multiplier: 25,
    description: 'Ogni mano presa vale +25 punti.',
  },
  {
    id: 'positive-3',
    name: 'Positiva',
    icon: '➕',
    type: 'positive',
    multiplier: 25,
    description: 'Ogni mano presa vale +25 punti.',
  },
  {
    id: 'positive-4',
    name: 'Positiva',
    icon: '➕',
    type: 'positive',
    multiplier: 25,
    description: 'Ogni mano presa vale +25 punti.',
  },
]

const emptyGame = {
  screen: 'home',
  players: ['', '', '', ''],
  scores: [0, 0, 0, 0],
  currentRound: 0,
  roundScores: [],
  history: [],
  briscola: '',
}

function App() {
  const [game, setGame] = useState(() => {
    const savedGame = localStorage.getItem('kingone-game')

    if (savedGame) {
      try {
        return JSON.parse(savedGame)
      } catch {
        return emptyGame
      }
    }

    return emptyGame
  })

  useEffect(() => {
    localStorage.setItem('kingone-game', JSON.stringify(game))
  }, [game])

  const {
    screen,
    players,
    scores,
    currentRound,
    roundScores,
    history,
    briscola,
  } = game

  const currentManche = manches[currentRound]
  const isPositive = currentManche?.type === 'positive'
  const positivePlayerIndex = currentRound - 6

  const updateGame = (updates) => {
    setGame((previous) => ({
      ...previous,
      ...updates,
    }))
  }

  const updatePlayer = (index, value) => {
    const newPlayers = [...players]
    newPlayers[index] = value
    updateGame({ players: newPlayers })
  }

  const startGame = () => {
    if (players.some((player) => player.trim() === '')) {
      alert('Inserisci il nome di tutti e 4 i giocatori!')
      return
    }

    updateGame({
      screen: 'dashboard',
      scores: [0, 0, 0, 0],
      currentRound: 0,
      roundScores: [],
      history: [],
      briscola: '',
    })
  }

  const startRound = () => {
    updateGame({
      screen: 'round',
      roundScores: [0, 0, 0, 0],
      briscola: '',
    })
  }

  const updateRoundScore = (index, value) => {
    const newRoundScores = [...roundScores]
    const parsedValue = Math.max(0, Number(value) || 0)

    newRoundScores[index] = parsedValue

    updateGame({ roundScores: newRoundScores })
  }

  const selectKingonePlayer = (index) => {
    const newRoundScores = [0, 0, 0, 0]
    newRoundScores[index] = 1

    updateGame({ roundScores: newRoundScores })
  }

  const calculateRoundPoints = () => {
    return roundScores.map(
      (value) => value * currentManche.multiplier
    )
  }

  const finishRound = () => {
    if (currentManche.type === 'kingone' && !roundScores.includes(1)) {
      alert('Seleziona chi ha preso il Re di cuori!')
      return
    }

    if (isPositive && !briscola) {
      alert('Seleziona la briscola!')
      return
    }

    const points = calculateRoundPoints()

    const newScores = scores.map(
      (score, index) => score + points[index]
    )

    const roundData = {
      mancheId: currentManche.id,
      mancheName: currentManche.name,
      icon: currentManche.icon,
      positivePlayer: isPositive
        ? players[positivePlayerIndex]
        : null,
      briscola: isPositive ? briscola : null,
      values: [...roundScores],
      points,
    }

    updateGame({
      scores: newScores,
      history: [...history, roundData],
      screen: 'result',
    })
  }

  const nextRound = () => {
    if (currentRound === manches.length - 1) {
      updateGame({
        currentRound: currentRound + 1,
        screen: 'final',
      })
      return
    }

    updateGame({
      currentRound: currentRound + 1,
      screen: 'dashboard',
      roundScores: [],
      briscola: '',
    })
  }

  const newGame = () => {
    const confirmed = window.confirm(
      'Vuoi iniziare una nuova partita? La partita attuale verrà cancellata.'
    )

    if (!confirmed) return

    localStorage.removeItem('kingone-game')
    setGame(emptyGame)
  }

  const sortedPlayers = [...players]
    .map((player, index) => ({
      name: player,
      score: scores[index],
      index,
    }))
    .sort((a, b) => b.score - a.score)

  const getInputLabel = () => {
    switch (currentManche?.id) {
      case 'meno-mani':
        return 'Mani prese'
      case 'jk':
        return 'J e K presi'
      case 'meno-donne':
        return 'Donne prese'
      case 'meno-cuori':
        return 'Cuori presi'
      case 'tre-mani':
        return 'Ultime 3 mani prese'
      default:
        return 'Mani prese'
    }
  }

  if (screen === 'home') {
    return (
      <main className="app">
        <div className="card home-card">
          <div className="logo">🃏</div>
          <h1>KINGONE</h1>
          <p className="subtitle">Il tabellone digitale per la tua partita</p>

          <div className="players-form">
            <h2>I giocatori</h2>

            {players.map((player, index) => (
              <div className="player-input" key={index}>
                <span>{index + 1}</span>
                <input
                  type="text"
                  placeholder={`Giocatore ${index + 1}`}
                  value={player}
                  onChange={(event) =>
                    updatePlayer(index, event.target.value)
                  }
                />
              </div>
            ))}
          </div>

          <button className="primary-button" onClick={startGame}>
            Inizia la partita →
          </button>
        </div>
      </main>
    )
  }

  if (screen === 'dashboard') {
    return (
      <main className="app">
        <div className="game-container">
          <header className="game-header">
            <div>
              <div className="small-title">🃏 KINGONE</div>
              <h1>Tabellone</h1>
            </div>

            <div className="round-badge">
              {currentRound + 1} / {manches.length}
            </div>
          </header>

          <section className="scoreboard">
            <div className="section-title">
              <h2>Classifica</h2>
              <span>Totale punti</span>
            </div>

            {sortedPlayers.map((player, position) => (
              <div className="player-row" key={player.index}>
                <div className="player-position">
                  <span className="position">
                    {position === 0 ? '🥇' : position + 1}
                  </span>
                  <span>{player.name}</span>
                </div>

                <strong
                  className={
                    player.score > 0
                      ? 'positive-score'
                      : player.score < 0
                        ? 'negative-score'
                        : ''
                  }
                >
                  {player.score > 0 ? '+' : ''}
                  {player.score}
                </strong>
              </div>
            ))}
          </section>

          <section className="next-manche">
            <div className="next-manche-icon">
              {currentManche.icon}
            </div>

            <div className="next-manche-info">
              <span>PROSSIMA MANCHE</span>
              <h2>
                {currentManche.name}
                {isPositive &&
                  ` di ${players[positivePlayerIndex]}`}
              </h2>
            </div>

            <button
              className="primary-button"
              onClick={() => updateGame({ screen: 'intro' })}
            >
              Inizia →
            </button>
          </section>

          {history.length > 0 && (
            <section className="history-preview">
              <h2>Manche giocate</h2>

              {history.map((round, index) => (
                <div className="history-item" key={index}>
                  <span>
                    {round.icon} {round.mancheName}
                    {round.positivePlayer &&
                      ` — ${round.positivePlayer}`}
                  </span>
                  <span>✓</span>
                </div>
              ))}
            </section>
          )}

          <button className="text-button" onClick={newGame}>
            Termina e cancella partita
          </button>
        </div>
      </main>
    )
  }

  if (screen === 'intro') {
    return (
      <main className="app">
        <div className="card intro-card">
          <div className="big-icon">{currentManche.icon}</div>

          <div className="round-label">
            MANCHE {currentRound + 1} DI {manches.length}
          </div>

          <h1>
            {currentManche.name}
            {isPositive && ` di ${players[positivePlayerIndex]}`}
          </h1>

          <p className="description">
            {currentManche.description}
          </p>

          {isPositive && (
            <div className="special-info">
              <strong>👤 Sceglie la briscola:</strong>
              <span>{players[positivePlayerIndex]}</span>
            </div>
          )}

          <div className="intro-placeholder">
            <span>📖</span>
            <p>
              Qui inseriremo in seguito la spiegazione completa
              e la preparazione di questa manche.
            </p>
          </div>

          <button className="primary-button" onClick={startRound}>
            Vai alla preparazione →
          </button>

          <button
            className="secondary-button"
            onClick={() => updateGame({ screen: 'dashboard' })}
          >
            ← Torna al tabellone
          </button>
        </div>
      </main>
    )
  }

  if (screen === 'round') {
    return (
      <main className="app">
        <div className="card round-card">
          <div className="round-top">
            <button
              className="back-button"
              onClick={() => updateGame({ screen: 'intro' })}
            >
              ←
            </button>

            <div>
              <span>MANCHE {currentRound + 1}</span>
              <h1>
                {currentManche.icon} {currentManche.name}
              </h1>
            </div>
          </div>

          {isPositive && (
            <div className="briscola-section">
              <h2>Qual è la briscola?</h2>

              <div className="suits">
                {[
                  { value: '♥', name: 'Cuori' },
                  { value: '♦', name: 'Quadri' },
                  { value: '♣', name: 'Fiori' },
                  { value: '♠', name: 'Picche' },
                ].map((suit) => (
                  <button
                    key={suit.value}
                    className={`suit-button ${
                      briscola === suit.value ? 'selected' : ''
                    }`}
                    onClick={() => updateGame({ briscola: suit.value })}
                  >
                    <span>{suit.value}</span>
                    {suit.name}
                  </button>
                ))}
              </div>

              <p className="chosen-by">
                Briscola scelta da{' '}
                <strong>{players[positivePlayerIndex]}</strong>
              </p>
            </div>
          )}

          {currentManche.type === 'kingone' ? (
            <div className="kingone-selection">
              <h2>Chi ha preso il Re di cuori? 👑❤️</h2>

              <div className="kingone-players">
                {players.map((player, index) => (
                  <button
                    key={index}
                    className={`kingone-player ${
                      roundScores[index] === 1 ? 'selected' : ''
                    }`}
                    onClick={() => selectKingonePlayer(index)}
                  >
                    {player}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="results-section">
              <h2>Inserisci i risultati</h2>

              {players.map((player, index) => (
                <div className="result-row" key={index}>
                  <div>
                    <strong>{player}</strong>
                    <span>{getInputLabel()}</span>
                  </div>

                  <div className="number-control">
                    <button
                      onClick={() =>
                        updateRoundScore(
                          index,
                          Math.max(
                            0,
                            (roundScores[index] || 0) - 1
                          )
                        )
                      }
                    >
                      −
                    </button>

                    <input
                      type="number"
                      min="0"
                      value={roundScores[index] ?? 0}
                      onChange={(event) =>
                        updateRoundScore(index, event.target.value)
                      }
                    />

                    <button
                      onClick={() =>
                        updateRoundScore(
                          index,
                          (roundScores[index] || 0) + 1
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="round-preview">
            <span>Punteggio della manche</span>

            {players.map((player, index) => {
              const points =
                (roundScores[index] || 0) *
                currentManche.multiplier

              return (
                <div key={index}>
                  <span>{player}</span>
                  <strong>
                    {points > 0 ? '+' : ''}
                    {points}
                  </strong>
                </div>
              )
            })}
          </div>

          <button className="primary-button" onClick={finishRound}>
            Conferma risultati →
          </button>
        </div>
      </main>
    )
  }

  if (screen === 'result') {
    const lastRound = history[history.length - 1]

    return (
      <main className="app">
        <div className="card result-card">
          <div className="big-icon">✓</div>

          <h1>Manche completata</h1>
          <p className="subtitle">
            {lastRound.icon} {lastRound.mancheName}
            {lastRound.positivePlayer &&
              ` — ${lastRound.positivePlayer}`}
          </p>

          {lastRound.briscola && (
            <div className="briscola-result">
              Briscola: <strong>{lastRound.briscola}</strong>
            </div>
          )}

          <div className="round-results">
            {players.map((player, index) => (
              <div key={index}>
                <span>{player}</span>
                <strong
                  className={
                    lastRound.points[index] > 0
                      ? 'positive-score'
                      : 'negative-score'
                  }
                >
                  {lastRound.points[index] > 0 ? '+' : ''}
                  {lastRound.points[index]}
                </strong>
              </div>
            ))}
          </div>

          <section className="mini-scoreboard">
            <h2>Classifica aggiornata</h2>

            {sortedPlayers.map((player, position) => (
              <div key={player.index}>
                <span>
                  {position + 1}. {player.name}
                </span>
                <strong>
                  {player.score > 0 ? '+' : ''}
                  {player.score}
                </strong>
              </div>
            ))}
          </section>

          <button className="primary-button" onClick={nextRound}>
            {currentRound === manches.length - 1
              ? 'Vedi risultato finale 🏆'
              : 'Prossima manche →'}
          </button>
        </div>
      </main>
    )
  }

  if (screen === 'final') {
    return (
      <main className="app">
        <div className="card final-card">
          <div className="winner-icon">🏆</div>

          <p className="round-label">PARTITA TERMINATA</p>
          <h1>Ha vinto {sortedPlayers[0].name}!</h1>
          <p className="subtitle">
            Congratulazioni al vincitore della partita di Kingone.
          </p>

          <div className="final-ranking">
            {sortedPlayers.map((player, position) => (
              <div
                className={`final-player ${
                  position === 0 ? 'winner' : ''
                }`}
                key={player.index}
              >
                <span className="final-position">
                  {position === 0
                    ? '🥇'
                    : position === 1
                      ? '🥈'
                      : position === 2
                        ? '🥉'
                        : '4'}
                </span>

                <span>{player.name}</span>

                <strong>
                  {player.score > 0 ? '+' : ''}
                  {player.score}
                </strong>
              </div>
            ))}
          </div>

          <section className="final-history">
            <h2>Riepilogo delle manche</h2>

            {history.map((round, roundIndex) => (
              <div className="final-history-round" key={roundIndex}>
                <div className="final-history-title">
                  <span>
                    {roundIndex + 1}. {round.icon} {round.mancheName}
                    {round.positivePlayer &&
                      ` — ${round.positivePlayer}`}
                  </span>

                  {round.briscola && (
                    <strong>{round.briscola}</strong>
                  )}
                </div>
              </div>
            ))}
          </section>

          <button className="primary-button" onClick={newGame}>
            Nuova partita 🃏
          </button>
        </div>
      </main>
    )
  }

  return null
}

export default App