
function createScenePlayer({ steps, run, reset = () => {}, finish = () => {}, wait, loopDelay = 1600 }) {
  const reasons = new Set(['start'])
  let gen = 0, index = 0, running = false, wake = null, finished = false

  const paused = () => reasons.size > 0
  const nap = () => new Promise(resolve => { wake = resolve })
  const poke = () => { const w = wake; wake = null; if (w) w() }

  async function loop(my) {
    running = true
    try {
      while (my === gen) {
        if (paused()) { await nap(); continue }
        if (index >= steps.length) {
          await wait(loopDelay)
          if (my !== gen) return
          if (paused()) continue
          reset(); index = 0
          continue
        }
        const step = steps[index]
        if (step.do === 'wait') await wait(step.ms || 0)
        else await run(step)
        if (my !== gen) return
        index++
      }
    } finally { if (my === gen) running = false }
  }

  function start() { if (!running && !finished) loop(gen) }

  return {
    resume(reason = 'start') { reasons.delete(reason); reasons.delete('start'); if (finished) return; start(); poke() },
    pause(reason = 'start') { reasons.add(reason) },
    restart() { if (finished) return; gen++; index = 0; running = false; poke(); reset(); start() },
    finish() { gen++; finished = true; running = false; poke(); index = steps.length; finish() },
    get state() { return { index, paused: paused(), reasons: [...reasons], finished } },
  }
}

if (typeof module !== 'undefined') module.exports = { createScenePlayer }

if (typeof window !== 'undefined') window.ScenePlayer = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)')
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
  const TOP_GAP = 124
  const ARROW = '<svg viewBox="0 0 28 28" aria-hidden="true"><path class="sim-arrow" d="M4 3 L4 22 L9.2 17.4 L12.6 25 L16 23.5 L12.7 16.1 L19.6 15.6 Z"/></svg>'

  function pointOf(el, app, scroller) {
    let x = el.offsetWidth / 2, y = el.offsetHeight / 2, n = el
    while (n && n !== app) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent }
    if (scroller && scroller.contains(el)) y -= Number(scroller.dataset.y || 0)
    return { x: Math.round(x), y: Math.round(y) }
  }

  function startScene(phone, script) {
    const app = phone.querySelector('.app')
    const ui = app.querySelector('.app-ui')
    const snapshot = ui.innerHTML
    const scroller = () => ui.querySelector('.app-scroll')
    const cursor = document.createElement('div')
    cursor.className = 'sim-cursor'
    cursor.innerHTML = ARROW
    app.appendChild(cursor)
    let at = { x: 300, y: 620 }
    const opening = phone.closest('.hero') && !reduce.matches ? window.AppOpening?.mount(phone.querySelector('.screen')) : null
    const find = sel => (sel ? ui.querySelector(sel) : null)
    const act = (name, target) => { const fn = script.actions[name]; if (fn) fn(ui, target, { animate: !reduce.matches }) }

    function showCursor(on) { cursor.classList.toggle('on', on) }
    async function move(to) {
      const el = find(to)
      if (!el) return
      const p = pointOf(el, app, scroller())
      const dx = p.x - at.x, dy = p.y - at.y
      const dur = Math.max(520, Math.min(1100, 380 + Math.hypot(dx, dy) * 0.9))
      const mid = { x: at.x + dx / 2 - dy * 0.14, y: at.y + dy / 2 + dx * 0.14 }
      const anim = cursor.animate([
        { transform: `translate(${at.x}px,${at.y}px)` },
        { transform: `translate(${mid.x}px,${mid.y}px)`, offset: 0.5 },
        { transform: `translate(${p.x}px,${p.y}px)` },
      ], { duration: dur, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' })
      await anim.finished.catch(() => {})
      cursor.style.transform = `translate(${p.x}px,${p.y}px)`
      anim.cancel()
      at = p
    }
    async function tap(step) {
      cursor.classList.add('press')
      const wave = document.createElement('div')
      wave.className = 'sim-wave'
      wave.style.left = at.x + 'px'
      wave.style.top = at.y + 'px'
      app.appendChild(wave)
      wave.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished.then(() => wave.remove(), () => wave.remove())
      await sleep(160)
      cursor.classList.remove('press')
      act(step.act, find(step.target || step.to))
    }
    async function drag(step) {
      const list = scroller(), el = find(step.to)
      if (!list || !el) return
      const from = Number(list.dataset.y || 0)
      const target = Math.max(0, pointOf(el, app, null).y - el.offsetHeight / 2 - (step.top || TOP_GAP))
      const dur = 1300
      cursor.classList.add('press')
      const go = list.animate([{ transform: `translateY(${-from}px)` }, { transform: `translateY(${-target}px)` }], { duration: dur, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'forwards' })
      const end = { x: at.x, y: at.y - Math.min(target - from, 340) }
      const hand = cursor.animate([{ transform: `translate(${at.x}px,${at.y}px)` }, { transform: `translate(${end.x}px,${end.y}px)` }], { duration: dur * 0.7, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'forwards' })
      await hand.finished.catch(() => {})
      cursor.classList.remove('press')
      cursor.style.transform = `translate(${end.x}px,${end.y}px)`
      hand.cancel()
      at = end
      await go.finished.catch(() => {})
      list.style.transform = `translateY(${-target}px)`
      list.dataset.y = String(target)
      go.cancel()
    }

    async function run(step) {
      if (step.do === 'show') showCursor(true)
      else if (step.do === 'hide') showCursor(false)
      else if (step.do === 'move') await move(step.to)
      else if (step.do === 'tap') { if (step.to) await move(step.to); await tap(step) }
      else if (step.do === 'drag') await drag(step)
      else if (step.do === 'opening') await opening?.play()
      else if (step.do === 'act') act(step.act, find(step.target || step.to))
    }
    function reset() {
      showCursor(false)
      ui.innerHTML = snapshot
      if (!reduce.matches) ui.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' })
    }
    function finalState() {
      showCursor(false)
      ui.innerHTML = snapshot
      for (const step of script.final) {
        if (step.do === 'scroll') {
          const list = scroller(), el = find(step.to)
          if (!list || !el) continue
          const y = Math.max(0, pointOf(el, app, null).y - el.offsetHeight / 2 - (step.top || TOP_GAP))
          list.style.transform = `translateY(${-y}px)`
          list.dataset.y = String(y)
        } else act(step.act, find(step.target || step.to))
      }
    }

    const player = createScenePlayer({ steps: script.steps, run, reset, finish: finalState, wait: sleep, loopDelay: 900 })

    const seen = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (reduce.matches) { if (e.isIntersecting && !phone.dataset.final) { phone.dataset.final = '1'; document.fonts.ready.then(() => player.finish()) } continue }
        e.isIntersecting ? player.resume('offscreen') : player.pause('offscreen')
      }
    }, { threshold: 0.3 })
    player.pause('offscreen')
    seen.observe(phone)
    document.addEventListener('visibilitychange', () => (document.hidden ? player.pause('hidden') : player.resume('hidden')))

    const mouse = e => e.pointerType === 'mouse' && finePointer.matches
    phone.addEventListener('pointerenter', e => {
      if (!mouse(e)) return
      phone.classList.add('your-turn')
      opening?.skip()
      if (!reduce.matches) { player.pause('user'); showCursor(false) }
    })
    phone.addEventListener('pointermove', e => {
      if (!mouse(e) || reduce.matches) return
      const r = phone.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2, y = ((e.clientY - r.top) / r.height - 0.5) * 2
      phone.style.transform = `perspective(1100px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg)`
    })
    phone.addEventListener('pointerleave', e => {
      if (e.pointerType !== 'mouse' || !phone.classList.contains('your-turn')) return
      phone.classList.remove('your-turn')
      phone.style.transform = ''
      if (reduce.matches) { finalState(); return }
      player.restart()
      player.resume('user')
    })
    ui.addEventListener('click', e => {
      if (!phone.classList.contains('your-turn')) return
      const hit = e.target.closest('[data-tap]')
      if (hit) act(hit.dataset.tap, hit.closest('[data-tap-target]') || hit)
    })
    return player
  }

  return { startScene, pointOf }
})()
