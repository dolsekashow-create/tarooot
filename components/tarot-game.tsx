'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CARDS, CARD_BACK, type TarotCard } from '@/lib/tarot-cards'

/* ---------------- helpers ---------------- */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const rand = (min: number, max: number) => Math.random() * (max - min) + min
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

/* ---------------- synthesized audio ---------------- */
function useMysticAudio() {
  const ctxRef = useRef<AudioContext | null>(null)

  const ctx = useCallback(() => {
    if (!ctxRef.current) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctxRef.current = new AC()
    }
    return ctxRef.current
  }, [])

  const tone = useCallback(
    (
      freq: number,
      dur: number,
      type: OscillatorType,
      gainVal: number,
      delay = 0,
      sweepTo: number | null = null,
    ) => {
      try {
        const ac = ctx()
        const t0 = ac.currentTime + delay
        const osc = ac.createOscillator()
        const gain = ac.createGain()
        osc.type = type
        osc.frequency.setValueAtTime(freq, t0)
        if (sweepTo) osc.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur)
        gain.gain.setValueAtTime(0.0001, t0)
        gain.gain.exponentialRampToValueAtTime(gainVal, t0 + dur * 0.12)
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
        osc.connect(gain).connect(ac.destination)
        osc.start(t0)
        osc.stop(t0 + dur + 0.05)
      } catch {
        /* audio unavailable */
      }
    },
    [ctx],
  )

  const noiseBurst = useCallback(
    (dur: number, gainVal: number, delay = 0) => {
      try {
        const ac = ctx()
        const t0 = ac.currentTime + delay
        const bufferSize = ac.sampleRate * dur
        const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
        const src = ac.createBufferSource()
        src.buffer = buffer
        const filt = ac.createBiquadFilter()
        filt.type = 'bandpass'
        filt.frequency.value = 1200 + Math.random() * 800
        const gain = ac.createGain()
        gain.gain.setValueAtTime(0.0001, t0)
        gain.gain.exponentialRampToValueAtTime(gainVal, t0 + dur * 0.2)
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
        src.connect(filt).connect(gain).connect(ac.destination)
        src.start(t0)
      } catch {
        /* audio unavailable */
      }
    },
    [ctx],
  )

  return useMemo(
    () => ({
      unlock: () => ctx(),
      whoosh: () => {
        noiseBurst(0.5, 0.14)
        tone(600, 0.4, 'sine', 0.05, 0, 200)
      },
      heartbeat: () => {
        tone(70, 0.16, 'sine', 0.35, 0)
        tone(60, 0.18, 'sine', 0.28, 0.22)
      },
      chime: () => {
        ;[660, 990, 1320, 1980].forEach((f, i) => tone(f, 1.1, 'sine', 0.06, i * 0.03))
        noiseBurst(0.6, 0.08)
      },
      click: () => tone(500, 0.08, 'triangle', 0.05, 0, 900),
    }),
    [ctx, tone, noiseBurst],
  )
}

/* ---------------- starfield ---------------- */
type Star = { top: string; left: string; size: number; dur: string; delay: string }

function makeStars(count: number): Star[] {
  return Array.from({ length: count }, () => ({
    top: `${rand(2, 96).toFixed(1)}%`,
    left: `${rand(2, 96).toFixed(1)}%`,
    size: rand(1.5, 3.5),
    dur: `${rand(2.5, 6).toFixed(2)}s`,
    delay: `${rand(0, 5).toFixed(2)}s`,
  }))
}

/* ---------------- ambient float particles ---------------- */
type FloatP = { dx: string; dy: string; dur: string; delay: string; key: number }

function makeFloatParticles(count: number): FloatP[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.random() * Math.PI * 2
    const dist = 100 + Math.random() * 80
    return {
      dx: `${(Math.cos(angle) * dist).toFixed(1)}px`,
      dy: `${(Math.sin(angle) * dist - 30).toFixed(1)}px`,
      dur: `${(3 + Math.random() * 3.5).toFixed(2)}s`,
      delay: `${(Math.random() * 3).toFixed(2)}s`,
      key: i + Math.random(),
    }
  })
}

/* ---------------- main component ---------------- */
type Screen = 'name' | 'main' | 'result'

export default function TarotGame() {
  const [screen, setScreen] = useState<Screen>('name')
  const [playerName, setPlayerName] = useState('')
  const [nameInput, setNameInput] = useState('')
  const [winner, setWinner] = useState<TarotCard | null>(null)
  const [typed, setTyped] = useState('')
  const [typingDone, setTypingDone] = useState(true)
  const [cineOn, setCineOn] = useState(false)
  const [statusText, setStatusText] = useState('')
  const [statusShow, setStatusShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [floatParticles, setFloatParticles] = useState<FloatP[]>([])

  const stars = useMemo(() => makeStars(40), [])
  const sfx = useMysticAudio()

  const frameRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const welcomeRef = useRef<HTMLDivElement>(null)
  const fogRef = useRef<HTMLDivElement>(null)
  const beamRef = useRef<HTMLDivElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)
  const circleRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  /* ---------- canvas particle burst ---------- */
  const particlesRef = useRef<
    { x: number; y: number; vx: number; vy: number; life: number; decay: number; size: number; hue: number }[]
  >([])

  useEffect(() => {
    const canvas = canvasRef.current
    const frame = frameRef.current
    if (!canvas || !frame) return
    const ctx2d = canvas.getContext('2d')
    if (!ctx2d) return

    const resize = () => {
      const rect = frame.getBoundingClientRect()
      canvas.width = rect.width * devicePixelRatio
      canvas.height = rect.height * devicePixelRatio
      canvas.style.width = `${rect.width}px`
      canvas.style.height = `${rect.height}px`
      ctx2d.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    let raf = 0
    const animate = () => {
      ctx2d.clearRect(0, 0, canvas.width, canvas.height)
      particlesRef.current.forEach((p) => {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.01
        p.life -= p.decay
        if (p.life > 0) {
          ctx2d.beginPath()
          ctx2d.fillStyle = `hsla(${p.hue}, 90%, 70%, ${p.life})`
          ctx2d.shadowColor = `hsla(${p.hue}, 90%, 70%, ${p.life})`
          ctx2d.shadowBlur = 8
          ctx2d.arc(p.x, p.y, p.size, 0, Math.PI * 2)
          ctx2d.fill()
        }
      })
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0)
      raf = requestAnimationFrame(animate)
    }
    raf = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(raf)
    }
  }, [])

  const burstParticles = useCallback((count: number) => {
    const frame = frameRef.current
    if (!frame) return
    const rect = frame.getBoundingClientRect()
    const cx = rect.width / 2
    const cy = rect.height / 2
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = rand(1.5, 7)
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: rand(0.008, 0.02),
        size: rand(1.5, 3.5),
        hue: pick([45, 40, 50, 38]),
      })
    }
  }, [])

  /* ---------- typing effect ---------- */
  const typeMessage = useCallback((text: string) => {
    if (typingTimer.current) clearTimeout(typingTimer.current)
    setTyped('')
    setTypingDone(false)
    let i = 0
    const speed = 26
    const step = () => {
      i++
      setTyped(text.slice(0, i))
      if (i < text.length) {
        typingTimer.current = setTimeout(step, speed)
      } else {
        setTypingDone(true)
      }
    }
    typingTimer.current = setTimeout(step, speed)
  }, [])

  useEffect(() => {
    return () => {
      if (typingTimer.current) clearTimeout(typingTimer.current)
    }
  }, [])

  /* ---------- card scatter placement ---------- */
  const placeRandom = useCallback((el: HTMLDivElement, radius: number, animate?: boolean) => {
    const angle = Math.random() * Math.PI * 2
    const dist = Math.random() * radius
    const x = Math.cos(angle) * dist
    const y = Math.sin(angle) * dist * 0.7
    const rotY = rand(-70, 70)
    const rotX = rand(-25, 25)
    const rotZ = rand(-30, 30)
    const scale = rand(0.7, 1.05)
    el.style.transition = animate
      ? `transform ${rand(0.28, 0.5)}s cubic-bezier(.3,.6,.3,1)`
      : 'none'
    el.style.zIndex = String(Math.floor(Math.random() * 50))
    el.style.opacity = '1'
    el.style.transform = `translate(${x}px, ${y}px) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg) scale(${scale})`
  }, [])

  /* ---------- name entry ---------- */
  const enterWorld = useCallback(() => {
    const val = nameInput.trim()
    setPlayerName(val || 'الغريب الحكيم')
    sfx.unlock()
    sfx.click()
    setScreen('main')
    setFloatParticles(makeFloatParticles(14))
  }, [nameInput, sfx])

  /* ---------- the cinematic reveal sequence ---------- */
  const startReveal = useCallback(async () => {
    if (busy) return
    setBusy(true)
    sfx.unlock()

    // step 1: welcome name fades + camera zoom
    welcomeRef.current?.classList.add('fadeout')
    sfx.whoosh()
    const stage = stageRef.current
    if (stage) {
      stage.style.transform = `scale(${rand(1.25, 1.55)}) translate(${rand(-14, 14)}px, ${rand(-10, 10)}px)`
      stage.style.filter = 'brightness(1.2) blur(1px)'
    }
    await wait(900)

    // step 2: enter cinematic layer
    setCineOn(true)
    setStatusText(pick(['...الأقدار بتتحرك', '...الكون بيرتب الأوراق', '...الطاقة بتتجمع']))
    setStatusShow(true)
    fogRef.current?.classList.add('show')
    circleRef.current?.classList.add('show')

    await wait(80)

    const els = cardRefs.current.filter(Boolean) as HTMLDivElement[]
    els.forEach((el) => {
      el.classList.remove('dim', 'glow')
      el.style.opacity = '1'
      el.style.zIndex = '1'
      placeRandom(el, 130)
    })

    await wait(60)
    sfx.whoosh()

    // step 3: shuffle beats
    const totalShuffleMs = rand(3000, 5000)
    const beats = Math.round(rand(5, 9))
    const beatGap = totalShuffleMs / beats
    for (let b = 0; b < beats; b++) {
      els.forEach((el) => placeRandom(el, 150, true))
      if (b % 2 === 0) sfx.whoosh()
      await wait(beatGap)
    }

    // step 4: pick the winner
    const winnerIndex = Math.floor(Math.random() * CARDS.length)
    const winnerCard = CARDS[winnerIndex]
    const winnerEl = els[winnerIndex]

    setStatusText('...الكارت بيختارك دلوقتي')
    els.forEach((el, i) => {
      if (i === winnerIndex) {
        el.classList.add('glow')
        el.style.transition = 'transform .9s cubic-bezier(.2,.8,.2,1), filter .9s ease, box-shadow .9s ease'
        el.style.transform = `translate(0px,-6px) scale(${rand(1.05, 1.2)}) rotateY(${rand(-8, 8)}deg) rotateX(${rand(-6, 6)}deg)`
      } else {
        el.classList.add('dim')
        el.style.transition = 'transform .9s ease, filter .9s ease, opacity .9s ease'
        el.style.opacity = '.35'
      }
    })
    beamRef.current?.classList.add('show')
    sfx.heartbeat()
    await wait(500)
    sfx.heartbeat()
    await wait(700)

    // step 5: winner to center, spin, flash, flip
    setStatusShow(false)
    if (winnerEl) {
      winnerEl.style.zIndex = '100'
      winnerEl.classList.remove('dim')
      winnerEl.style.transition = 'transform 1.1s cubic-bezier(.2,.8,.2,1), filter 1.1s ease'
      winnerEl.style.transform = 'translate(0,0) scale(1.9) rotateY(0deg) rotateX(0deg)'
    }
    await wait(1500)

    const spinDeg = pick([340, 380, 400, 420])
    if (winnerEl) {
      winnerEl.style.transition = 'transform 1.3s cubic-bezier(.4,.1,.2,1)'
      winnerEl.style.transform = `translate(0,0) scale(2.05) rotateY(${spinDeg}deg)`
    }
    await wait(1300)

    flashRef.current?.classList.add('pop')
    sfx.chime()
    burstParticles(60 + Math.floor(Math.random() * 30))
    await wait(150)
    if (winnerEl) {
      winnerEl.style.transition = 'transform .9s cubic-bezier(.2,.8,.2,1)'
      winnerEl.style.transform = `translate(0,0) scale(2.1) rotateY(${spinDeg + 180}deg)`
    }
    flashRef.current?.classList.remove('pop')
    await wait(1100)

    // step 6: result
    setWinner(winnerCard)
    setScreen('result')
    setCineOn(false)
    fogRef.current?.classList.remove('show')
    circleRef.current?.classList.remove('show')
    beamRef.current?.classList.remove('show')
    if (stage) {
      stage.style.transform = ''
      stage.style.filter = ''
    }
    welcomeRef.current?.classList.remove('fadeout')
    setBusy(false)
    typeMessage(winnerCard.message)
  }, [busy, sfx, placeRandom, burstParticles, typeMessage])

  const drawAgain = useCallback(() => {
    setScreen('main')
    setFloatParticles(makeFloatParticles(14))
    // give React a tick to mount main screen before starting
    setTimeout(() => startReveal(), 60)
  }, [startReveal])

  const goHome = useCallback(() => {
    setScreen('main')
    setFloatParticles(makeFloatParticles(14))
  }, [])

  /* ---------------- render ---------------- */
  return (
    <main className="tarot-root flex min-h-dvh items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#14100a_0%,#020204_60%)] p-0 sm:p-4">
      <div
        ref={frameRef}
        className="relative h-dvh w-full max-w-[430px] overflow-hidden bg-[radial-gradient(ellipse_120%_80%_at_50%_-10%,#191106_0%,transparent_55%),radial-gradient(ellipse_100%_60%_at_50%_110%,#120c04_0%,transparent_60%),linear-gradient(180deg,#0a0710_0%,#020204_100%)] shadow-[0_0_0_1px_rgba(212,175,55,0.18),0_0_80px_rgba(212,175,55,0.08),0_40px_90px_rgba(0,0,0,0.8)] sm:h-[min(92dvh,900px)] sm:rounded-[38px]"
      >
        {/* starfield */}
        {stars.map((s, i) => (
          <div
            key={i}
            className="tarot-star"
            style={{
              top: s.top,
              left: s.left,
              width: s.size,
              height: s.size,
              animationDuration: s.dur,
              animationDelay: s.delay,
            }}
          />
        ))}

        {/* fx canvas */}
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-[5]" />

        {/* ============ SCREEN 1: NAME ============ */}
        <div
          className={`absolute inset-0 z-10 flex flex-col items-center justify-center px-7 text-center transition-opacity duration-700 ${
            screen === 'name' ? 'opacity-100' : 'pointer-events-none invisible opacity-0'
          }`}
        >
          {/* medallion with the card-back art */}
          <div className="relative mb-7 h-28 w-28 overflow-hidden rounded-full border border-[rgba(212,175,55,0.5)] shadow-[0_0_50px_rgba(212,175,55,0.25),inset_0_0_24px_rgba(0,0,0,0.6)]">
            <img
              src={CARD_BACK || '/placeholder.svg'}
              alt=""
              className="h-full w-full scale-[1.7] object-cover"
              style={{ animation: 'tarot-slowspin 24s linear infinite' }}
            />
          </div>

          <div className="mb-2 font-serif text-[11px] uppercase tracking-[4px] text-[var(--tarot-gold-2)] opacity-85">
            {'Tarot · قراءة الطالع'}
          </div>
          <h1 className="tarot-title-gradient mb-2 text-balance font-serif text-[26px] font-bold leading-snug">
            اعرف كارت حظك الليلادي
          </h1>
          <p className="mx-auto max-w-[280px] text-pretty text-sm leading-relaxed text-[#c9bfa6]">
            اكتب اسمك وخلي الكون يختارلك الكارت اللي يخصك دلوقتي
          </p>

          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === 'Enter' &&
                !e.nativeEvent.isComposing &&
                (e as unknown as { keyCode?: number }).keyCode !== 229
              )
                enterWorld()
            }}
            placeholder="اكتب اسمك هنا"
            maxLength={18}
            aria-label="اسمك"
            className="mt-7 w-full max-w-[260px] rounded-2xl border border-[rgba(212,175,55,0.35)] bg-white/[0.03] px-5 py-4 text-center text-[15px] text-[var(--tarot-cream)] outline-none placeholder:text-[#8a7f68] focus:border-[var(--tarot-gold-2)] focus:shadow-[0_0_0_4px_rgba(212,175,55,0.12)]"
          />
          <button
            type="button"
            onClick={enterWorld}
            className="mt-6 rounded-full border border-[rgba(212,175,55,0.55)] bg-gradient-to-b from-[rgba(212,175,55,0.16)] to-[rgba(212,175,55,0.03)] px-9 py-3.5 font-serif text-[13px] uppercase tracking-[3px] text-[var(--tarot-gold-1)] transition-transform active:scale-95"
          >
            ادخل العالم الخفي
          </button>
        </div>

        {/* ============ SCREEN 2: MAIN ============ */}
        <div
          className={`absolute inset-0 z-10 flex flex-col items-center justify-center px-7 text-center transition-opacity duration-700 ${
            screen === 'main' && !cineOn ? 'opacity-100' : 'pointer-events-none invisible opacity-0'
          }`}
        >
          <div className="font-serif text-[11px] uppercase tracking-[4px] text-[var(--tarot-gold-2)] opacity-85">
            Your Name
          </div>
          <div
            ref={welcomeRef}
            className="tarot-fadeable mt-1 font-serif text-[22px] font-bold text-[var(--tarot-gold-1)]"
          >
            {playerName || '—'}
          </div>

          <div
            ref={stageRef}
            className="relative mt-5 flex h-[340px] w-full items-center justify-center transition-[transform,filter] duration-[1400ms] ease-[cubic-bezier(.2,.7,.2,1)]"
          >
            {/* reveal button: the card-back art itself */}
            <button
              type="button"
              onClick={startReveal}
              disabled={busy}
              aria-label="اكشف كارتك"
              className="tarot-reveal-btn relative h-[280px] w-[185px] cursor-pointer overflow-visible rounded-2xl border border-[rgba(212,175,55,0.55)] p-0 transition-transform active:scale-[.97]"
            >
              <span className="absolute inset-0 overflow-hidden rounded-2xl">
                <img
                  src={CARD_BACK || '/placeholder.svg'}
                  alt=""
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
              </span>
              <span className="tarot-shine" />
              <span className="relative z-[2] flex h-full flex-col items-center justify-end pb-6 font-serif text-[15px] font-bold leading-relaxed text-[var(--tarot-gold-1)] [text-shadow:0_0_16px_rgba(246,217,138,0.8),0_2px_8px_rgba(0,0,0,0.9)]">
                {'✦ اكشف كارتك ✦'}
              </span>
            </button>

            {floatParticles.map((p) => (
              <div
                key={p.key}
                className="tarot-float-particle left-1/2 top-1/2"
                style={
                  {
                    '--dx': p.dx,
                    '--dy': p.dy,
                    animationDuration: p.dur,
                    animationDelay: p.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <div className="mt-6 font-serif text-xs tracking-[2px] text-[#a0916b]">
            دوس على الكارت عشان تبدأ
          </div>
        </div>

        {/* ============ CINEMATIC SHUFFLE LAYER ============ */}
        <div
          className={`absolute inset-0 z-20 overflow-hidden [perspective:900px] ${cineOn ? 'block' : 'hidden'}`}
        >
          {/* fog */}
          <div
            ref={fogRef}
            className="absolute -inset-[10%] opacity-0 blur-[4px] transition-opacity duration-1000 [&.show]:opacity-100"
            style={{
              background:
                'radial-gradient(ellipse 60% 40% at 20% 90%, rgba(120,80,180,.16), transparent 60%), radial-gradient(ellipse 60% 40% at 85% 15%, rgba(212,175,55,.12), transparent 60%)',
            }}
          />
          <div ref={circleRef} className="tarot-magic-circle" />
          <div ref={beamRef} className="tarot-beam" />

          {/* the 22 cards */}
          <div className="absolute inset-0 [transform-style:preserve-3d]">
            {CARDS.map((card, i) => (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[i] = el
                }}
                className="tarot-card3d"
              >
                <div className="tarot-card-face tarot-card-back">
                  <img src={CARD_BACK || '/placeholder.svg'} alt="" loading="eager" />
                </div>
                <div className="tarot-card-face tarot-card-front">
                  <img src={card.img || '/placeholder.svg'} alt={card.name} loading="eager" />
                </div>
              </div>
            ))}
          </div>

          <div
            className={`absolute inset-x-0 bottom-[9%] z-50 text-center font-serif text-xs tracking-[3px] text-[var(--tarot-gold-2)] transition-opacity duration-500 ${
              statusShow ? 'opacity-85' : 'opacity-0'
            }`}
          >
            {statusText}
          </div>

          <div
            ref={flashRef}
            className="tarot-flash pointer-events-none absolute inset-0 z-[60] bg-[#fff6df] opacity-0"
          />
        </div>

        {/* ============ SCREEN 3: RESULT ============ */}
        <div
          className={`absolute inset-0 z-10 flex flex-col items-center justify-start overflow-y-auto px-7 pb-8 pt-10 text-center transition-opacity duration-700 ${
            screen === 'result' ? 'opacity-100' : 'pointer-events-none invisible opacity-0'
          }`}
        >
          <div className="font-serif text-[12.5px] tracking-[2px] text-[#a99a72]">
            {playerName || '—'}
          </div>

          <div className="relative mx-auto mb-4 mt-2 h-[248px] w-[160px] shrink-0">
            <div className="tarot-result-card h-full w-full overflow-hidden rounded-xl border border-[rgba(212,175,55,0.6)] shadow-[0_0_50px_rgba(212,175,55,0.3),inset_0_0_24px_rgba(212,175,55,0.12)]">
              {winner && (
                <img
                  src={winner.img || '/placeholder.svg'}
                  alt={winner.name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>

          <div className="mb-3 font-serif text-[22px] font-bold text-[var(--tarot-gold-1)] [text-shadow:0_0_20px_rgba(212,175,55,0.4)]">
            {winner?.name ?? '—'}
          </div>

          <p className="min-h-[110px] max-w-[290px] text-pretty text-sm leading-loose text-[var(--tarot-cream)]">
            {typed}
            {!typingDone && <span className="tarot-cursor" />}
          </p>

          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={drawAgain}
              className="rounded-full border border-[rgba(212,175,55,0.5)] bg-gradient-to-b from-[rgba(212,175,55,0.14)] to-[rgba(212,175,55,0.02)] px-5 py-3 font-serif text-[11.5px] tracking-[1.5px] text-[var(--tarot-gold-1)] transition-transform active:scale-95"
            >
              اكشف تاني
            </button>
            <button
              type="button"
              onClick={goHome}
              className="rounded-full border border-white/20 bg-transparent px-5 py-3 font-serif text-[11.5px] tracking-[1.5px] text-[#cfc4a6] transition-transform active:scale-95"
            >
              الرئيسية
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
