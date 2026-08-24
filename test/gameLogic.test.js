import assert from 'node:assert/strict'
import test from 'node:test'
import {
  decodeSharedGame,
  encodeGameForShare,
  getRoundError,
  isValidSavedGame,
} from '../src/gameLogic.js'

const manche = {
  id: 'meno-mani',
  type: 'count',
}

const validGame = {
  screen: 'dashboard',
  players: ['Anna', 'Bruno', 'Carla', 'Diego'],
  scores: [0, 0, 0, 0],
  currentRound: 0,
  roundScores: [],
  history: [],
  briscola: '',
}

test('accetta un totale valido per una manche', () => {
  assert.equal(getRoundError(manche, [5, 3, 2, 3], ''), null)
})

test('rifiuta un totale non valido indicando il valore atteso', () => {
  assert.match(
    getRoundError(manche, [5, 3, 2, 2], ''),
    /Hai inserito 12.*deve essere 13/
  )
})

test('richiede una briscola nelle manche positive', () => {
  assert.equal(
    getRoundError({ id: 'positive-1', type: 'positive' }, [13, 0, 0, 0], ''),
    'Seleziona il seme di briscola prima di confermare.'
  )
})

test('richiede un solo giocatore per Kingone', () => {
  assert.equal(
    getRoundError({ id: 'kingone', type: 'kingone' }, [1, 1, 0, 0], ''),
    'Seleziona il giocatore che ha preso il Re di cuori.'
  )
})

test('ripristina solo stati di gioco coerenti', () => {
  assert.equal(isValidSavedGame(validGame, 10), true)
  assert.equal(
    isValidSavedGame({ ...validGame, currentRound: 10 }, 10),
    false
  )
  assert.equal(
    isValidSavedGame({ ...validGame, scores: [0, 0] }, 10),
    false
  )
})

test('codifica e decodifica una partita condivisibile', () => {
  const encodedGame = encodeGameForShare(validGame)

  assert.deepEqual(decodeSharedGame(encodedGame, 10), validGame)
  assert.equal(decodeSharedGame('dati-non-validi', 10), null)
})
