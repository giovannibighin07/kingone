export const requiredTotals = {
  'meno-mani': 13,
  jk: 8,
  'meno-donne': 4,
  'meno-cuori': 13,
  'tre-mani': 3,
  positive: 13,
}

const validScreens = new Set([
  'home',
  'dashboard',
  'intro',
  'round',
  'result',
  'final',
])

const validBriscole = new Set(['', '♥', '♦', '♣', '♠'])

const isScoreArray = (value, allowEmpty = false) =>
  Array.isArray(value) &&
  (allowEmpty ? value.length === 0 || value.length === 4 : value.length === 4) &&
  value.every((score) =>
    Number.isFinite(score) && Number.isInteger(score) && score >= 0
  )

const isValidHistoryRound = (round) =>
  round &&
  typeof round === 'object' &&
  typeof round.mancheId === 'string' &&
  typeof round.mancheName === 'string' &&
  typeof round.icon === 'string' &&
  (round.positivePlayer === null || typeof round.positivePlayer === 'string') &&
  (round.briscola === null || validBriscole.has(round.briscola)) &&
  isScoreArray(round.values) &&
  Array.isArray(round.points) &&
  round.points.length === 4 &&
  round.points.every(Number.isFinite)

export const getRoundError = (manche, roundScores, briscola) => {
  const kingoneTakers = roundScores.filter((score) => score === 1).length

  if (manche.type === 'kingone' && kingoneTakers !== 1) {
    return 'Seleziona il giocatore che ha preso il Re di cuori.'
  }

  if (manche.type === 'positive' && !briscola) {
    return 'Seleziona il seme di briscola prima di confermare.'
  }

  if (manche.type === 'kingone') return null

  const totalKey = manche.type === 'positive' ? 'positive' : manche.id
  const requiredTotal = requiredTotals[totalKey]
  const total = roundScores.reduce((sum, value) => sum + value, 0)

  if (total !== requiredTotal) {
    return `Hai inserito ${total}. In questa manche il totale deve essere ${requiredTotal}: correggi i risultati per continuare.`
  }

  return null
}

export const isValidSavedGame = (savedGame, totalRounds) => {
  if (!savedGame || typeof savedGame !== 'object') return false

  const {
    screen,
    players,
    scores,
    currentRound,
    roundScores,
    history,
    briscola,
  } = savedGame

  if (
    !validScreens.has(screen) ||
    !Array.isArray(players) ||
    players.length !== 4 ||
    !players.every((player) => typeof player === 'string') ||
    !Array.isArray(scores) ||
    scores.length !== 4 ||
    !scores.every(Number.isFinite) ||
    !Number.isInteger(currentRound) ||
    !isScoreArray(roundScores, true) ||
    !Array.isArray(history) ||
    !history.every(isValidHistoryRound) ||
    !validBriscole.has(briscola)
  ) {
    return false
  }

  if (screen === 'final') {
    return currentRound === totalRounds && history.length === totalRounds
  }

  if (currentRound < 0 || currentRound >= totalRounds) return false

  return screen === 'result'
    ? history.length === currentRound + 1
    : history.length === currentRound
}

export const encodeGameForShare = (game) => {
  const bytes = new TextEncoder().encode(JSON.stringify(game))
  return btoa(String.fromCharCode(...bytes))
}

export const decodeSharedGame = (encodedGame, totalRounds) => {
  try {
    const bytes = Uint8Array.from(atob(encodedGame), (character) =>
      character.charCodeAt(0)
    )
    const game = JSON.parse(new TextDecoder().decode(bytes))
    return isValidSavedGame(game, totalRounds) ? game : null
  } catch {
    return null
  }
}
