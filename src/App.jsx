import { useEffect, useState } from 'react'
import {
  decodeSharedGame,
  encodeGameForShare,
  getRoundError,
  isValidSavedGame,
} from './gameLogic'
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
  startedAt: null,
}

function BrandMark({ small = false }) {
  return (
    <span
      className={`brand-mark ${small ? 'brand-mark-small' : ''}`}
      aria-label="Re di cuori"
    >
      <span className="brand-rank">K</span>
      <span className="brand-suit">♥</span>
    </span>
  )
}

function App() {
  const [errorMessage, setErrorMessage] = useState('')
  const [shareMessage, setShareMessage] = useState('')
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false)
  const [now, setNow] = useState(new Date())
  const [isPenaltyOpen, setIsPenaltyOpen] = useState(false)
  const [penalties, setPenalties] = useState([0, 0, 0, 0])
  const [cappottoPlayer, setCappottoPlayer] = useState(null)
  const [game, setGame] = useState(() => {
    const sharedGame = decodeSharedGame(
      new URLSearchParams(window.location.hash.slice(1)).get('game'),
      manches.length
    )

    if (sharedGame) return sharedGame

    const savedGame = localStorage.getItem('kingone-game')

    if (savedGame) {
      try {
        const parsedGame = JSON.parse(savedGame)
        return isValidSavedGame(parsedGame, manches.length)
          ? parsedGame
          : emptyGame
      } catch {
        return emptyGame
      }
    }

    return emptyGame
  })

  useEffect(() => {
    localStorage.setItem('kingone-game', JSON.stringify(game))
  }, [game])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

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
    setErrorMessage('')
    updateGame({ players: newPlayers })
  }

  const startGame = () => {
    if (players.some((player) => player.trim() === '')) {
      setErrorMessage('Inserisci il nome di tutti e 4 i giocatori per iniziare.')
      return
    }

    setErrorMessage('')
    updateGame({
      screen: 'dashboard',
      scores: [0, 0, 0, 0],
      currentRound: 0,
      roundScores: [],
      history: [],
      briscola: '',
      startedAt: Date.now(),
    })
  }

  const startRound = () => {
    setErrorMessage('')
    updateGame({
      screen: 'round',
      roundScores: [0, 0, 0, 0],
      briscola: '',
      cappottoPlayer: null,
    })
  }

  const updateRoundScore = (index, value) => {
    const newRoundScores = [...roundScores]
    const numericValue = Number(value)
    const parsedValue =
      Number.isFinite(numericValue) && Number.isInteger(numericValue)
        ? Math.max(0, numericValue)
        : 0

    newRoundScores[index] = parsedValue

    setErrorMessage('')
    updateGame({ roundScores: newRoundScores })
  }

  const selectKingonePlayer = (index) => {
    const newRoundScores = [0, 0, 0, 0]
    newRoundScores[index] = 1

    setErrorMessage('')
    updateGame({ roundScores: newRoundScores })
  }

  const calculateRoundPoints = () => {
    if (currentManche?.id === 'meno-cuori' && cappottoPlayer !== null) {
      return players.map((_, index) => (index === cappottoPlayer ? 0 : -200))
    }

    return roundScores.map((value) => value * currentManche.multiplier)
  }

  const finishRound = () => {
    const roundError = getRoundError(currentManche, roundScores, isPositive ? 'ok' : briscola)

    if (roundError) {
      setErrorMessage(roundError)
      return
    }

    setErrorMessage('')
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
      briscola: null,
      cappottoPlayer: currentManche.id === 'meno-cuori' ? cappottoPlayer : null,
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
      cappottoPlayer: null,
    })
  }

  const newGame = () => {
    setIsResetConfirmOpen(true)
  }

  const confirmNewGame = () => {
    setErrorMessage('')
    setShareMessage('')
    setIsResetConfirmOpen(false)
    setGame(emptyGame)
  }

  const formatDuration = () => {
    if (!game.startedAt) return '00:00:00'
    const seconds = Math.max(0, Math.floor((now.getTime() - game.startedAt) / 1000))
    const h = String(Math.floor(seconds / 3600)).padStart(2, '0')
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')
    const sec = String(seconds % 60).padStart(2, '0')
    return `${h}:${m}:${sec}`
  }

  const applyPenalties = () => {
    updateGame({ scores: scores.map((score, index) => score + penalties[index]) })
    setPenalties([0, 0, 0, 0])
    setIsPenaltyOpen(false)
  }

  const renderEmergencyReset = () => (
    <>
      <button className="emergency-reset" onClick={newGame}>
        ↻ Riavvia partita
      </button>
      <div className="game-time">
        <span>🕒 {now.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}</span>
        <span>⏱️ {formatDuration()}</span>
      </div>
      <button className="penalty-button" onClick={() => setIsPenaltyOpen(true)}>
        Penalità
      </button>

      {isPenaltyOpen && (
        <div className="reset-dialog-backdrop" role="presentation">
          <section className="reset-dialog penalty-dialog" role="dialog" aria-modal="true">
            <h2>Penalità</h2>
            <p>Aggiungi o togli manualmente dei punti ai giocatori.</p>
            {players.map((player, index) => (
              <div className="penalty-row" key={index}>
                <span>{player}</span>
                <div className="number-control">
                  <button onClick={() => setPenalties((values) => values.map((v, i) => i === index ? v - 1 : v))}>−</button>
                  <input type="number" value={penalties[index]} onChange={(e) => { const value = Number(e.target.value); setPenalties((values) => values.map((v, i) => i === index ? (Number.isFinite(value) ? value : 0) : v)) }} />
                  <button onClick={() => setPenalties((values) => values.map((v, i) => i === index ? v + 1 : v))}>+</button>
                </div>
              </div>
            ))}
            <div className="reset-dialog-actions">
              <button className="dialog-cancel-button" onClick={() => setIsPenaltyOpen(false)}>Annulla</button>
              <button className="dialog-confirm-button" onClick={applyPenalties}>Applica</button>
            </div>
          </section>
        </div>
      )}

      {isResetConfirmOpen && (
        <div className="reset-dialog-backdrop" role="presentation">
          <section
            className="reset-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reset-dialog-title"
            aria-describedby="reset-dialog-description"
          >
            <div className="reset-dialog-icon" aria-hidden="true">↻</div>
            <h2 id="reset-dialog-title">Riavviare la partita?</h2>
            <p id="reset-dialog-description">
              I risultati e i nomi della partita corrente verranno cancellati.
            </p>
            <div className="reset-dialog-actions">
              <button
                className="dialog-cancel-button"
                onClick={() => setIsResetConfirmOpen(false)}
              >
                Annulla
              </button>
              <button className="dialog-confirm-button" onClick={confirmNewGame}>
                Sì, riavvia
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )

  const editLastRound = () => {
    const lastRound = history[history.length - 1]

    if (!lastRound) return

    setErrorMessage('')
    updateGame({
      scores: scores.map((score, index) => score - lastRound.points[index]),
      history: history.slice(0, -1),
      currentRound: screen === 'final' ? currentRound - 1 : currentRound,
      roundScores: [...lastRound.values],
      briscola: lastRound.briscola ?? '',
      screen: 'round',
    })
  }

  const sortedPlayers = [...players]
    .map((player, index) => ({
      name: player,
      score: scores[index],
      index,
    }))
    .sort((a, b) => b.score - a.score)

  const rankedPlayers = sortedPlayers.map((player) => ({
    ...player,
    rank: sortedPlayers.findIndex(({ score }) => score === player.score) + 1,
  }))
  const winners = rankedPlayers.filter((player) => player.rank === 1)

  const shareGame = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#game=${encodeURIComponent(encodeGameForShare(game))}`
    const winnerText =
      winners.length === 1
        ? `Vincitore: ${winners[0].name}`
        : `Vincitori: ${winners.map((player) => player.name).join(', ')}`
    const rankingText = rankedPlayers
      .map((player) => `${player.rank}. ${player.name}: ${player.score}`)
      .join('\n')
    const shareText = `Kingone — ${winnerText}\n\n${rankingText}\n\n${shareUrl}`

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Risultato Kingone',
          text: shareText,
        })
        setShareMessage('Riepilogo condiviso.')
        return
      }

      await navigator.clipboard.writeText(shareText)
      setShareMessage('Riepilogo e link della partita copiati.')
    } catch {
      setShareMessage('Non è stato possibile condividere il riepilogo.')
    }
  }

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
        {renderEmergencyReset()}
        <div className="card home-card">
          <div className="logo"><BrandMark /></div>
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

          {errorMessage && (
            <p className="error-message" role="alert">
              <span aria-hidden="true">!</span>
              {errorMessage}
            </p>
          )}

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
        {renderEmergencyReset()}
        <div className="game-container">
          <header className="game-header">
            <div>
              <div className="small-title"><BrandMark small /> KINGONE</div>
              <h1>Tabellone</h1>
            </div>

            <div className="round-badge">
              {currentRound + 1} / {manches.length}
            </div>
          </header>

          <section className={`next-manche ${isPositive ? 'positive-manche' : ''}`}>
            <div className="next-manche-icon">
              {currentManche.icon}
            </div>

            <div className="next-manche-info">
              <span>PROSSIMA MANCHE</span>
              <h2>
                {currentManche.name}
              </h2>
            </div>

            <button
              className="primary-button"
              onClick={() => updateGame({ screen: 'intro' })}
            >
              Inizia →
            </button>
          </section>

          <section className="scoreboard">
            <div className="section-title">
              <h2>Classifica</h2>
              <span>Totale punti</span>
            </div>

            {rankedPlayers.map((player) => (
              <div className="player-row" key={player.index}>
                <div className="player-position">
                  <span className="position">
                    {player.rank === 1 ? '🥇' : player.rank}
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

          {history.length > 0 && (
            <section className="history-preview">
              <h2>Manche giocate</h2>

              {history.map((round, index) => (
                <div className="history-item" key={index}>
                  <div>
                    <span>
                      {round.icon} {round.mancheName}
                    </span>
                    <small>
                      {players
                        .map(
                          (player, playerIndex) =>
                            `${player} ${round.points[playerIndex] > 0 ? '+' : ''}${round.points[playerIndex]}`
                        )
                        .join(' · ')}
                    </small>
                  </div>
                  <span aria-label="Manche completata">✓</span>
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
        {renderEmergencyReset()}
        <div className="card intro-card">
          <div className="big-icon">{currentManche.icon}</div>

          <div className="round-label">
            MANCHE {currentRound + 1} DI {manches.length}
          </div>

          <h1>{currentManche.name}</h1>

          <p className="description">
            {currentManche.description}
          </p>

          {currentManche.id === 'meno-cuori' && (
            <div className="special-info">
              <strong>❤️ Regola speciale</strong>
              <span>Nelle prime tre mani non si possono giocare cuori, ma si possono scartare.</span>
            </div>
          )}

          <button className="primary-button" onClick={startRound}>
            Vai alla Manche →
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
        {renderEmergencyReset()}
        <div className="card round-card">
          <div className="round-top">
            <button
              className="back-button"
              aria-label="Torna alla spiegazione della manche"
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
                      aria-label={`Diminuisci il risultato di ${player}`}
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
                      step="1"
                      value={roundScores[index] ?? 0}
                      onChange={(event) =>
                        updateRoundScore(index, event.target.value)
                      }
                    />

                    <button
                      aria-label={`Aumenta il risultato di ${player}`}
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

          {currentManche.id === 'meno-cuori' && (
            <div className="cappotto-section">
              <h2>Aggiungi cappotto</h2>
              <p>Se un giocatore prende tutti i cuori, gli altri tre ricevono -200 punti.</p>
              <div className="kingone-players">
                {players.map((player, index) => (
                  <button key={index} className={`kingone-player ${cappottoPlayer === index ? 'selected' : ''}`} onClick={() => setCappottoPlayer(cappottoPlayer === index ? null : index)}>
                    {player}
                  </button>
                ))}
              </div>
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

          {errorMessage && (
            <p className="error-message" role="alert">
              <span aria-hidden="true">!</span>
              {errorMessage}
            </p>
          )}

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
        {renderEmergencyReset()}
        <div className="card result-card">
          <div className="big-icon">✓</div>

          <h1>Manche completata</h1>
          <p className="subtitle">{lastRound.icon} {lastRound.mancheName}</p>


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

            {rankedPlayers.map((player) => (
              <div key={player.index}>
                <span>
                  {player.rank}. {player.name}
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

          <button className="secondary-button" onClick={editLastRound}>
            ← Modifica questa manche
          </button>
        </div>
      </main>
    )
  }

  if (screen === 'final') {
    return (
      <main className="app">
        {renderEmergencyReset()}
        <div className="card final-card">
          <div className="winner-icon">🏆</div>

          <p className="round-label">PARTITA TERMINATA</p>
          <h1>
            {winners.length === 1
              ? `Ha vinto ${winners[0].name}!`
              : `Hanno vinto ${winners.map((player) => player.name).join(', ')}!`}
          </h1>
          <p className="subtitle">
            Congratulazioni al vincitore della partita di Kingone.
          </p>

          <div className="final-ranking">
            {rankedPlayers.map((player) => (
              <div
                className={`final-player ${
                  player.rank === 1 ? 'winner' : ''
                }`}
                key={player.index}
              >
                <span className="final-position">
                  {player.rank === 1
                    ? '🥇'
                    : player.rank === 2
                      ? '🥈'
                      : player.rank === 3
                        ? '🥉'
                        : player.rank}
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
                  </span>
                </div>
                <div className="final-history-scores">
                  {players.map((player, playerIndex) => (
                    <span key={playerIndex}>
                      {player}: {round.points[playerIndex] > 0 ? '+' : ''}
                      {round.points[playerIndex]}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </section>

          {shareMessage && (
            <p className="share-message" role="status">
              {shareMessage}
            </p>
          )}

          <button className="secondary-button share-button" onClick={shareGame}>
            Condividi risultato ↗
          </button>

          <button className="secondary-button share-button" onClick={editLastRound}>
            ← Modifica l'ultima manche
          </button>

          <button className="primary-button" onClick={newGame}>
            Nuova partita <BrandMark small />
          </button>
        </div>
      </main>
    )
  }

  return null
}

export default App
