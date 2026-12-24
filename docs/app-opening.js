(root => {
  const MAP = {
    ground: '#F5F3F4', block: '#FBEFD6', plaza: '#FBE3E3', street: '#CFD9E0', avenue: '#D3DEE4', water: '#8EDAEC',
    canal: 'M18 -20C30 70 62 170 104 262Q128 330 190 372L286 436Q322 462 334 520L396 780L424 920',
    branch: 'M322 478Q352 522 430 540',
    blocks: 'M62 592L118 582 122 640 176 632 196 920 58 920ZM170 520L212 512 220 624 262 616 270 700 306 692 314 780 214 800 206 700 178 706Z',
    square: 'M50 592L88 584 94 640 54 648Z',
    avenues: 'M-20 668L150 566Q196 540 222 478L420 118M420 500L322 652Q306 690 312 740L320 920M78 210V920M168 494L196 920',
    streets: 'M-20 30L420 330M100 -20L420 200M210 -20L420 120M-20 190L140 214 420 420M60 -20L-20 92M176 -20L36 262M262 -20L118 262M330 -20L172 330M262 300L206 380M330 150L250 290M214 60L190 112M-20 330L100 300M-20 420L78 414M112 380L-20 470M-20 540L168 490 236 470M140 330L112 430M148 280Q172 300 160 340M60 634L186 616M-20 730L320 654 420 640M-20 812L200 770 420 742M-20 884L204 846 420 826M264 690L272 920M250 560L302 552 M370 640L384 700M30 734V920M132 706L140 860',
  }
  const LENS = {
    handle: 'M772 772L1020 1020',
    joint: 'M831.5 625.2L870.9 664.6A150 150 0 0 0 902.9 829.3L829.3 902.9A150 150 0 0 0 664.6 870.9L625.2 831.5Z',
    radius: 346, stroke: 88, handleStroke: 104,
  }
  const TAG = {
    shape: 'M282 512L366 408H728V616H366Z',
    price: 'M506.4 596.7 489.6 531.6Q489.4 530.6 488.4 530.6H484.7Q483.5 530.6 483.5 531.8V596.3Q483.5 597.5 482.6 598.3Q481.8 599.2 480.5 599.2H445.6Q444.4 599.2 443.5 598.3Q442.6 597.5 442.6 596.3V430Q442.6 428.7 443.5 427.9Q444.4 427 445.6 427H498.5Q512.7 427 523.8 433.8Q534.9 440.5 540.9 452.7Q546.9 464.9 546.9 480.4Q546.9 494.2 541.9 505.1Q536.9 516.1 527.8 522.7Q527.3 522.9 527 523.3Q526.8 523.7 527 524.2L548.2 595.8L548.4 596.7Q548.4 599.2 545.7 599.2H509.8Q507.1 599.2 506.4 596.7ZM483.5 463.2V498.1Q483.5 499.3 484.7 499.3H491.6Q498.2 499.3 502.2 494.4Q506.1 489.5 506.1 480.9Q506.1 471.8 502.2 466.9Q498.2 461.9 491.6 461.9H484.7Q483.5 461.9 483.5 463.2ZM623.2 599.7Q622 600.2 622 601.2L622.5 614Q622.5 615.2 621.6 616.1Q620.7 616.9 619.5 616.9H595.2Q593.9 616.9 593.1 616.1Q592.2 615.2 592.2 614L592.5 600.2Q592.5 599.2 591.5 599Q576.2 594.5 567.5 582.8Q558.7 571.2 558.7 555.4V547.8Q558.7 546.6 559.6 545.7Q560.5 544.8 561.7 544.8H596.1Q597.4 544.8 598.2 545.7Q599.1 546.6 599.1 547.8V553.5Q599.1 559.4 601.9 562.8Q604.8 566.2 609.2 566.2Q613.6 566.2 616.4 562.9Q619.3 559.6 619.3 554.4Q619.3 548.8 614.8 544.2Q610.4 539.7 597.1 530.1Q584.8 521.2 577 514.2Q569.1 507.2 563.4 496.7Q557.8 486.3 557.8 472.5Q557.8 455.5 566.9 443.4Q576 431.2 591.7 427Q592.7 426.8 592.7 425.8L592.5 410Q592.5 408.8 593.3 407.9Q594.2 407.1 595.4 407.1H619.3Q620.5 407.1 621.4 407.9Q622.2 408.8 622.2 410L622 425.3Q622 426.5 623 426.8Q639.4 430.9 648.9 443.2Q658.4 455.5 658.4 473.3V479.2Q658.4 480.4 657.5 481.2Q656.7 482.1 655.4 482.1H621.2Q620 482.1 619.1 481.2Q618.3 480.4 618.3 479.2V472.3Q618.3 466.9 615.3 463.4Q612.4 460 607.9 460Q603.5 460 600.8 463.4Q598.1 466.9 598.1 472.5Q598.1 478.7 602.3 483.6Q606.5 488.5 619.3 497.9Q634.8 509.4 642.6 516.6Q650.5 523.7 654.9 532.4Q659.4 541.2 659.4 553Q659.4 571.2 649.6 583.6Q639.9 596 623.2 599.7Z',
  }
  const TAGS = [[-92, -168], [98, -86], [-104, 128], [86, 196], [28, -278], [-34, 286]]
  const START = 250, MOVE = 450, LOOK = 180, EXIT_MS = 450
  const FOUND = START + 3 * MOVE + 2 * LOOK
  const EXIT = FOUND + 450
  const UNIT = 126 / 1024, GROWN = 1.25
  const HOLE = (LENS.radius - LENS.stroke / 2) * UNIT

  const line = (d, color, width) => `<path d="${d}" stroke="${color}" stroke-width="${width}"/>`
  const lens = `<g transform="scale(${UNIT}) translate(-512 -512)" fill="none" stroke="#FFD23F"><path d="${LENS.handle}" stroke-width="${LENS.handleStroke}" stroke-linecap="round"/><path d="${LENS.joint}" fill="#FFD23F" stroke="none"/><circle cx="512" cy="512" r="${LENS.radius}" stroke-width="${LENS.stroke}"/></g>`
  const tag = size => `<g transform="scale(${size / 1024}) rotate(-8) translate(-512 -512)"><path d="${TAG.shape}" fill="#5B1F73" stroke="#5B1F73" stroke-width="40" stroke-linejoin="round"/><circle cx="330" cy="512" r="24" fill="#fff"/><path d="${TAG.price}" fill="#fff"/></g>`
  const art = `<svg viewBox="-192 -416 384 832" preserveAspectRatio="xMidYMid slice"><defs><mask id="opening-hole" maskUnits="userSpaceOnUse" x="-300" y="-600" width="600" height="1200"><rect x="-300" y="-600" width="600" height="1200" fill="#fff"/><circle data-o="hole" r="${HOLE}" fill="#000"/></mask></defs>
<g mask="url(#opening-hole)"><g transform="scale(.97) translate(-200 -450)" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="-200" y="-200" width="800" height="1300" fill="${MAP.ground}"/><path d="${MAP.blocks}" fill="${MAP.block}"/><path d="${MAP.square}" fill="${MAP.plaza}"/>${line(MAP.streets, MAP.street, 6)}${line(MAP.branch, MAP.water, 5)}${line(MAP.canal, MAP.street, 24)}${line(MAP.canal, MAP.water, 11)}${line(MAP.avenues, MAP.avenue, 14)}</g>
${TAGS.map(([x, y]) => `<g transform="translate(${x} ${y})"><g data-o="tag">${tag(74)}</g></g>`).join('')}
<rect data-o="cover" x="-300" y="-600" width="600" height="1200" fill="#5B1F73"/></g>
<g data-o="found">${tag(126 * GROWN)}</g><g data-o="lens">${lens}</g></svg>`

  function mount(screen) {
    const layer = document.createElement('div')
    layer.className = 'app-opening'
    layer.setAttribute('aria-hidden', 'true')
    layer.innerHTML = art
    screen.appendChild(layer)
    const part = name => [...layer.querySelectorAll(`[data-o="${name}"]`)]
    const skip = () => layer.remove()

    async function play() {
      if (!layer.isConnected) return
      const total = EXIT + EXIT_MS
      const at = ms => ms / total
      const run = (el, frames) => el.animate(frames, { duration: total, fill: 'both' })
      const [first, second] = TAGS
      const place = ([x, y], scale) => `translate(${x}px, ${y}px) scale(${scale})`
      const glide = 'cubic-bezier(.65,0,.35,1)', leave = 'cubic-bezier(.32,0,.67,0)'
      const center = [0, 0], cover = (Math.hypot(384, 832) / 2 / HOLE) * 1.1
      const arrive = START + MOVE, go = arrive + LOOK, arrive2 = go + MOVE, go2 = arrive2 + LOOK
      const shadow = 'drop-shadow(0 3px 5px rgba(20,24,34,.4))', none = 'drop-shadow(0 0 0 rgba(20,24,34,0))'
      const moves = [
        run(part('cover')[0], [{ opacity: 1 }, { opacity: 0, offset: at(200) }, { opacity: 0 }]),
        run(part('lens')[0], [
          { transform: place(center, 1), filter: none },
          { transform: place(center, GROWN), filter: shadow, offset: at(START), easing: glide },
          { transform: place(first, GROWN), filter: shadow, offset: at(arrive) },
          { transform: place(first, GROWN), filter: shadow, offset: at(go), easing: glide },
          { transform: place(second, GROWN), filter: shadow, offset: at(arrive2) },
          { transform: place(second, GROWN), filter: shadow, offset: at(go2), easing: glide },
          { transform: place(center, GROWN), filter: shadow, offset: at(FOUND) },
          { transform: place(center, GROWN), filter: none, offset: at(EXIT), easing: leave },
          { transform: place(center, cover), filter: none },
        ]),
        run(part('found')[0], [
          { transform: 'scale(.4)', opacity: 0 },
          { transform: 'scale(.4)', opacity: 0, offset: at(FOUND - 40), easing: 'cubic-bezier(.3,1.9,.5,1)' },
          { transform: 'scale(1)', opacity: 1, offset: at(FOUND + 200) },
          { transform: 'scale(1)', opacity: 1, offset: at(EXIT) },
          { transform: 'scale(1)', opacity: 0, offset: at(EXIT + 120) },
          { transform: 'scale(1)', opacity: 0 },
        ]),
        run(part('hole')[0], [
          { transform: 'scale(0)' },
          { transform: 'scale(0)', offset: at(EXIT - 1) },
          { transform: `scale(${GROWN})`, offset: at(EXIT), easing: leave },
          { transform: `scale(${cover})` },
        ]),
        ...[arrive, arrive2].map((ms, i) => run(part('tag')[i], [
          { transform: 'scale(1)' },
          { transform: 'scale(1)', offset: at(ms - 160) },
          { transform: 'scale(1.35)', offset: at(ms) },
          { transform: 'scale(1.35)', offset: at(ms + LOOK) },
          { transform: 'scale(1)', offset: at(ms + LOOK + 160) },
          { transform: 'scale(1)' },
        ])),
      ]
      await Promise.all(moves.map(move => move.finished)).catch(() => {})
      skip()
    }
    return { play, skip }
  }

  root.AppOpening = { mount }
  if (typeof module !== 'undefined') module.exports = { MAP, LENS, TAG, TAGS, START, MOVE, LOOK, EXIT, EXIT_MS }
})(typeof window !== 'undefined' ? window : globalThis)
