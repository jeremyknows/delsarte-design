// Evaluate this function in the page. No clicks, focus, DOM writes or network calls.
async options => {
  const {selector = 'a[href], button, input, select, textarea, summary, [role=button]', frames = 1} = options ?? {}
  if (!Number.isInteger(frames) || frames < 1 || frames > 120) throw RangeError('Use 1 to 120 frames')
  const matches = document.querySelectorAll(selector)
  const nodes = [...matches].slice(0, 40)
  const box = el => {
    if (!el.isConnected || !el.getClientRects().length) return null
    const {x, y, width, height} = el.getBoundingClientRect()
    return {x, y, width, height}
  }
  // A link inside a label owns its clicks. Plain label text belongs to the control.
  const interactive = 'a[href],button,input,select,textarea,summary,label,[role=button],[role=link]'
  const control = el => {
    const owner = el.closest(interactive)
    return owner?.localName === 'label' ? owner.control || owner : owner
  }
  function hitTest(el, rect) {
    if (!rect || !rect.width || !rect.height || !el.matches(interactive)) return null
    const {x, y, width, height} = rect
    const style = getComputedStyle(el)
    // Compute each corner ellipse, including percentages and CSS's common
    // scale factor when adjacent radii exceed the available edge.
    const length = (v,size) => v.endsWith('%') ? parseFloat(v)*size/100 : parseFloat(v)
    const radii = ['TopLeft','TopRight','BottomRight','BottomLeft'].map(key => {
      const [a,b=a] = style['border'+key+'Radius'].split(' ')
      return [length(a,width),length(b,height)]
    })
    const [tl,tr,br,bl] = radii
    const scale = Math.min(1,width/(tl[0]+tr[0]),width/(bl[0]+br[0]),
                           height/(tl[1]+bl[1]),height/(tr[1]+br[1]))
    // Fractional boxes and hit testing need not round to the same pixel.
    const positions = size => [Math.min(2,size/2),size/2,Math.max(size-2,size/2)]
    const points = []
    for (const v of positions(height)) for (const u of positions(width)) {
      let dx=u, dy=v
      for (const [i,[a,b]] of radii.entries()) {
        const rx=a*scale, ry=b*scale
        const right=i===1 || i===2, bottom=i>=2
        const sx=right ? width-u : u, sy=bottom ? height-v : v
        if (!(sx<rx && sy<ry)) continue
        // Fit the outside corner of the sample inside the ellipse. Using
        // just its centre can still miss a 4px curve on a fractional box.
        const margin=Math.min(1.25,sx,sy)
        const xFromCentre=rx-sx+margin, yFromCentre=ry-sy+margin
        const distance=Math.hypot(xFromCentre/rx,yFromCentre/ry)
        if (distance<=1) continue
        const ix=rx-xFromCentre/distance+margin, iy=ry-yFromCentre/distance+margin
        dx=right ? width-ix : ix
        dy=bottom ? height-iy : iy
        break
      }
      const hit = document.elementFromPoint(x+dx, y+dy)
      const ok = !hit ? null : control(hit) === control(el)
      points.push({x:x+dx, y:y+dy, ok})
    }
    return {size44:width>=44 && height>=44, points}
  }
  // Only ordinary, opaque sRGB text over a known flat field. Never guess white.
  function luminance(value) {
    const m = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(value)
    if (!m) return null
    const [r,g,b] = m.slice(1).map(v => v/255).map(v => v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
    return .2126*r+.7152*g+.0722*b
  }
  function contrast(el) {
    if (!(el instanceof HTMLElement) || !el.getClientRects().length) return null
    const ink = getComputedStyle(el)
    if (ink.visibility !== 'visible' || ink.textShadow !== 'none') return null
    const fg = luminance(ink.color)
    if (fg === null) return null
    let bg = null
    for (let node=el; node; node=node.parentElement) {
      const s = getComputedStyle(node)
      if (+s.opacity !== 1 || s.filter !== 'none' || s.mixBlendMode !== 'normal') return null
      if (bg !== null) continue
      if (s.backgroundImage !== 'none') return null
      if (s.backgroundColor === 'rgba(0, 0, 0, 0)') continue
      bg = luminance(s.backgroundColor)
      if (bg === null) return null
    }
    return bg === null ? null : (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)
  }
  const samples = []
  const start = performance.now()
  for (let i=0; i<frames; i++) {
    if (i) await new Promise(resolve => requestAnimationFrame(resolve))
    const running = document.getAnimations().filter(a => a.playState === 'running' || a.pending)
    samples.push({
      ms: performance.now()-start,
      boxes: nodes.map(box),
      active: running.length,
      animations: running.slice(0,40).map(a => ({
        target: nodes.indexOf(a.effect?.target),
        time: a.currentTime, duration: a.effect?.getTiming().duration, pending: a.pending
      }))
    })
  }
  const targets = nodes.map((el,i) => {
    const rect = samples.at(-1).boxes[i]
    return {index:i, tag:el.localName, rect, hit:hitTest(el,rect), contrast:contrast(el)}
  })
  return {matched:matches.length, reduced:matchMedia('(prefers-reduced-motion: reduce)').matches, targets, samples}
}
