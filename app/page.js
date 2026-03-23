'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import styles from './page.module.css'

// ─── Indices révélés dans cet ordre ───────────────────────────────────────────
const HINT_DEFS = [
  { icon: '🌍', cat: "Pays d'origine",      key: 'pays'         },
  { icon: '🏆', cat: 'Distinctions',         key: 'distinctions' },
  { icon: '✨', cat: 'Emoji',                key: 'emoji'        },
  { icon: '📅', cat: 'Année de son prime',   key: 'prime'        },
  { icon: '▶️', cat: 'Vues du clip le + vu', key: 'vues'         },
]

const TOTAL_ROUNDS = 5

// ─── Normalise une saisie pour comparaison souple ─────────────────────────────
function normalize(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// ─── Écran d'intro ────────────────────────────────────────────────────────────
function Intro({ onStart, loading }) {
  const [n1, setN1] = useState('')
  const [n2, setN2] = useState('')

  return (
    <div className={styles.intro}>
      <div className={styles.logo}>GUESS THE<br />RAPPER</div>
      <div className={styles.logoSub}>Qui connaît le mieux le rap ?</div>

      {loading ? (
        <div className={styles.loadingMsg}>Chargement des rappeurs…</div>
      ) : (
        <>
          <div className={styles.namesRow}>
            <input
              className={styles.nameInput}
              placeholder="Joueur 1"
              maxLength={14}
              value={n1}
              onChange={e => setN1(e.target.value)}
            />
            <input
              className={styles.nameInput}
              placeholder="Joueur 2"
              maxLength={14}
              value={n2}
              onChange={e => setN2(e.target.value)}
            />
          </div>

          <div className={styles.rulesBox}>
            <p>
              <strong>Comment jouer ?</strong><br />
              Un rappeur mystère apparaît. <strong>J1 commence</strong> avec un avantage : il devine en premier, sans indice.<br />
              Chaque tentative ratée <strong>révèle un nouvel indice</strong> visible par les deux joueurs.<br />
              <strong>Le premier qui trouve gagne la manche.</strong>
            </p>
          </div>

         <button
           className={styles.btnPrimary}
           onClick={() => onStart(n1.trim() || 'Joueur 1', n2.trim() || 'Joueur 2')}
           disabled={loading}
         >
         {loading ? 'CHARGEMENT…' : 'LANCER LE DUEL'}
         </button>
        </>
      )}
    </div>
  )
}

// ─── Écran de jeu ─────────────────────────────────────────────────────────────
function Game({ players, rappeur, roundIndex, hintsRevealed, currentTurn, feedbacks, onGuess }) {
  const [val0, setVal0] = useState('')
  const [val1, setVal1] = useState('')

  // Reset les inputs à chaque nouveau rappeur
  useEffect(() => { setVal0(''); setVal1('') }, [rappeur])

  const submit = (idx) => {
    const val = idx === 0 ? val0 : val1
    if (!val.trim()) return
    onGuess(idx, val.trim())
    if (idx === 0) setVal0('')
    else setVal1('')
  }

  return (
    <div className={styles.game}>
      {/* Barre du haut */}
      <div className={styles.topBar}>
        <div className={styles.mancheTag}>MANCHE {roundIndex + 1}/{TOTAL_ROUNDS}</div>
        <div className={styles.pills}>
          {players.map((p, i) => (
            <div key={i} className={`${styles.pill} ${currentTurn === i ? styles.pillActive : ''}`}>
              {p}
            </div>
          ))}
        </div>
      </div>

      {/* Carte mystère + indices */}
      <div className={styles.mysteryCard}>
        <div className={styles.mysteryLabel}>Qui est ce rappeur ?</div>
        {hintsRevealed === 0 ? (
          <div className={styles.noHint}>Aucun indice encore — J1 tente sa chance !</div>
        ) : (
          <div className={styles.indicesList}>
            {HINT_DEFS.slice(0, hintsRevealed).map((h, i) => (
              <div key={i} className={styles.indiceRow}>
                <span className={styles.indiceIcon}>{h.icon}</span>
                <div>
                  <div className={styles.indiceCat}>{h.cat}</div>
                  <div className={styles.indiceVal}>{rappeur[h.key]}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Zone saisie J1 */}
      <PlayerInput
        label={`Tour de ${players[0]}`}
        value={val0}
        onChange={setVal0}
        disabled={currentTurn !== 0}
        onSubmit={() => submit(0)}
        feedback={feedbacks[0]}
      />

      {/* Zone saisie J2 */}
      <PlayerInput
        label={`Tour de ${players[1]}`}
        value={val1}
        onChange={setVal1}
        disabled={currentTurn !== 1}
        onSubmit={() => submit(1)}
        feedback={feedbacks[1]}
      />
    </div>
  )
}

function PlayerInput({ label, value, onChange, disabled, onSubmit, feedback }) {
  return (
    <div className={styles.inputZone}>
      <div className={styles.playerLabel}>{label}</div>
      <div className={styles.guessWrap}>
        <input
          className={styles.guessInput}
          placeholder="Tape le nom…"
          value={value}
          disabled={disabled}
          onChange={e => onChange(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && onSubmit()}
        />
        <button className={styles.btnGuess} disabled={disabled} onClick={onSubmit}>
          OK
        </button>
      </div>
      {feedback && (
        <div className={`${styles.feedbackBar} ${feedback.ok ? styles.feedbackOk : styles.feedbackWrong}`}>
          {feedback.msg}
        </div>
      )}
    </div>
  )
}

// ─── Écran de résultat ────────────────────────────────────────────────────────
function Result({ players, rappeur, winnerIdx, hintsRevealed, roundIndex, onNext }) {
  const isLast = roundIndex >= TOTAL_ROUNDS

  return (
    <div className={styles.result}>
      <div className={styles.crown}>{winnerIdx !== null ? '🏆' : '😤'}</div>

      {winnerIdx !== null ? (
        <>
          <div className={styles.winnerTitle}>
            VICTOIRE DE<br />
            <span className={styles.goldText}>{players[winnerIdx]}</span>
          </div>
          <div className={styles.winnerSub}>
            Trouvé avec {hintsRevealed} indice{hintsRevealed > 1 ? 's' : ''} révélé{hintsRevealed > 1 ? 's' : ''} !
          </div>
        </>
      ) : (
        <>
          <div className={styles.winnerTitle} style={{ color: 'var(--muted)' }}>
            PERSONNE N'A TROUVÉ
          </div>
          <div className={styles.winnerSub}>Tous les indices étaient là pourtant…</div>
        </>
      )}

      {/* Révélation complète */}
      <div className={styles.revealCard}>
        <div className={styles.revealName}>{rappeur.nom}</div>
        <div className={styles.revealIndices}>
          {HINT_DEFS.map((h, i) => (
            <div key={i} className={styles.revealRow}>
              <span className={styles.indiceIcon}>{h.icon}</span>
              <div>
                <div className={styles.indiceCat}>{h.cat}</div>
                <div className={styles.indiceVal}>{rappeur[h.key]}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button className={styles.btnPrimary} onClick={onNext}>
        {isLast ? 'TERMINER' : `MANCHE ${roundIndex + 1} →`}
      </button>
    </div>
  )
}

// ─── Composant principal ──────────────────────────────────────────────────────
export default function Home() {
  const [rappeurs, setRappeurs]         = useState([])
  const [loading, setLoading]           = useState(true)

  // État de la partie
  const [screen, setScreen]             = useState('intro')   // intro | game | result
  const [players, setPlayers]           = useState(['J1', 'J2'])
  const [roundIndex, setRoundIndex]     = useState(0)
  const [usedIds, setUsedIds]           = useState([])
  const [currentRappeur, setCurrentRappeur] = useState(null)
  const [hintsRevealed, setHintsRevealed]   = useState(0)
  const [currentTurn, setCurrentTurn]       = useState(0)
  const [feedbacks, setFeedbacks]           = useState([null, null])
  const [winnerIdx, setWinnerIdx]           = useState(null)

  // Chargement depuis Supabase
    useEffect(() => {
        async function load() {
            if (!supabase) {
                console.error('Supabase non configuré — vérifie ton fichier .env.local')
                setLoading(false)
                return
            }
            const { data, error } = await supabase
                .from('rappeurs')
                .select('*')
                .eq('actif', true)

            console.log('data:', data)
            console.log('error:', error)

            if (!error && data && data.length > 0) {
                setRappeurs(data)
            }
            setLoading(false)
        }
        load()
    }, [])

  // ─── Helpers ──────────────────────────────────────────────────────────────
  function pickRappeur(used) {
    const pool = rappeurs.filter(r => !used.includes(r.id))
    const source = pool.length > 0 ? pool : rappeurs
    return source[Math.floor(Math.random() * source.length)]
  }

  function setFb(idx, msg, ok) {
    setFeedbacks(prev => {
      const next = [...prev]
      next[idx] = { msg, ok }
      return next
    })
  }

  function clearFb(idx) {
    setFeedbacks(prev => {
      const next = [...prev]
      next[idx] = null
      return next
    })
  }

  // ─── Démarrer la partie ────────────────────────────────────────────────────
  function startGame(n1, n2) {
      if (rappeurs.length === 0) return
      setPlayers([n1, n2])
      setRoundIndex(0)
      const newUsed = []
      const r = pickRappeur(newUsed)
      if (!r) return
      setUsedIds([r.id])
      setCurrentRappeur(r)
      setHintsRevealed(0)
      setCurrentTurn(0)
      setFeedbacks([null, null])
      setScreen('game')
  }

  // ─── Nouvelle manche ──────────────────────────────────────────────────────
  function newRound(nextRoundIndex, currentUsedIds) {
    const r = pickRappeur(currentUsedIds)
    const newUsed = [...currentUsedIds, r.id]
    setCurrentRappeur(r)
    setUsedIds(newUsed)
    setHintsRevealed(0)
    setCurrentTurn(0)
    setFeedbacks([null, null])
    setRoundIndex(nextRoundIndex)
    setScreen('game')
  }

  // ─── Soumettre une réponse ────────────────────────────────────────────────
  function handleGuess(playerIdx, val) {
    const correct = normalize(val) === normalize(currentRappeur.nom)

    if (correct) {
      setFb(playerIdx, '✓ Bonne réponse !', true)
      setWinnerIdx(playerIdx)
      setTimeout(() => setScreen('result'), 900)
      return
    }

    // Mauvaise réponse → révéler un indice
    const nextHints = hintsRevealed < HINT_DEFS.length ? hintsRevealed + 1 : hintsRevealed

    if (playerIdx === 0) {
      setFb(0, '✗ Raté — un indice est apparu !', false)
      setHintsRevealed(nextHints)
      setCurrentTurn(1)
    } else {
      // Plus d'indices → personne ne gagne
      if (hintsRevealed >= HINT_DEFS.length) {
        setFb(1, '✗ Plus aucun indice !', false)
        setWinnerIdx(null)
        setTimeout(() => setScreen('result'), 900)
        return
      }
      setFb(1, '✗ Raté — un nouvel indice est apparu !', false)
      setHintsRevealed(nextHints)
      setCurrentTurn(0)
    }
  }

  // ─── Passer à la manche suivante ou terminer ──────────────────────────────
  function handleNext() {
    const next = roundIndex + 1
    if (next >= TOTAL_ROUNDS) {
      setScreen('intro')
      setRoundIndex(0)
      setUsedIds([])
    } else {
      newRound(next, usedIds)
    }
  }

  // ─── Rendu ────────────────────────────────────────────────────────────────
  if (screen === 'intro') {
    return <Intro onStart={startGame} loading={loading} />
  }

  if (screen === 'game' && currentRappeur) {
    return (
      <Game
        players={players}
        rappeur={currentRappeur}
        roundIndex={roundIndex}
        hintsRevealed={hintsRevealed}
        currentTurn={currentTurn}
        feedbacks={feedbacks}
        onGuess={handleGuess}
      />
    )
  }

  if (screen === 'result' && currentRappeur) {
    return (
      <Result
        players={players}
        rappeur={currentRappeur}
        winnerIdx={winnerIdx}
        hintsRevealed={hintsRevealed}
        roundIndex={roundIndex + 1}
        onNext={handleNext}
      />
    )
  }

  return null
}
