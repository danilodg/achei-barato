
function pickActive(boxes, middle) {
  let best = 0, distance = Infinity
  boxes.forEach((box, i) => {
    const d = Math.abs((box.top + box.bottom) / 2 - middle)
    if (d < distance) { distance = d; best = i }
  })
  return best
}

function createFeatureStage(items) {
  let current = -1
  return {
    show(i) {
      if (i === current || i < 0 || i >= items.length) return
      const previous = current
      current = i
      if (previous >= 0) items[previous].deactivate()
      else items.forEach((item, k) => { if (k !== i) item.deactivate() })
      items[i].activate()
    },
    showAll() {
      current = -1
      items.forEach(item => item.activate())
    },
    reset() { current = -1 },
    get current() { return current },
  }
}

function featureItem({ text, shot, player, replay }, mode) {
  return {
    activate() {
      text?.classList.add('on')
      shot?.classList.add('on')
      if (player) {
        if (mode.staged()) player.restart()
        player.resume('inactive')
      }
      if (replay && mode.staged()) replay()
    },
    deactivate() {
      text?.classList.remove('on')
      shot?.classList.remove('on')
      player?.pause('inactive')
    },
  }
}

if (typeof module !== 'undefined') module.exports = { pickActive, createFeatureStage, featureItem }

if (typeof window !== 'undefined') (() => {
  const track = document.querySelector('[data-feature-track]')
  if (!track) return
  const texts = [...track.querySelectorAll('[data-feature]')]
  const shots = [...track.querySelectorAll('.feature-shot')]
  const staged = matchMedia('(min-width: 860px) and (prefers-reduced-motion: no-preference)')
  const mode = { staged: () => staged.matches }
  const items = texts.map((text, i) => {
    const shot = shots[i]
    const phone = shot?.querySelector('[data-app-scene]')
    const scene = shot?.querySelector('[data-scene]')
    return featureItem({
      text, shot,
      player: phone?.scenePlayer,
      replay: scene && window.LandingScenes ? () => window.LandingScenes.play(scene) : undefined,
    }, mode)
  })
  const stage = createFeatureStage(items)

  let queued = false
  function update() {
    queued = false
    if (!staged.matches) return
    const header = document.querySelector('.top')?.getBoundingClientRect().height || 0
    const middle = header + (innerHeight - header) / 2
    stage.show(pickActive(texts.map(t => t.getBoundingClientRect()), middle))
  }
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update) } }
  function apply() {
    if (staged.matches) { stage.reset(); update() }
    else stage.showAll()
  }
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', onScroll)
  staged.addEventListener('change', apply)
  apply()
})()
