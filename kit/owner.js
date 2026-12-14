(() => {
  const $ = id => document.getElementById(id)
  const frame = $('page')
  const choices = [...$('layers').querySelectorAll('select')]
  const declined = $('why').textContent
  const layers = [...$('layers').querySelectorAll('input')]
  let applied = true, holding = false
  function render(target) {
    const active = layers.filter(i => i.checked).map(i => i.value)
    const visible = holding ? !applied : applied
    const options = Object.fromEntries(choices.map(c=>[c.dataset.pillar,c.value]))
    const selection = {type:'preview:select',visible,laws:visible ? active.join(' ') : '',options}
    if (target) selection.target = target
    if (frame.contentDocument) frame.contentWindow.setPillars?.(selection)
    else frame.contentWindow.postMessage(selection,'*')
    $('delsarte').setAttribute('aria-pressed', visible)
    $('original').setAttribute('aria-pressed', !visible)
    $('hold').setAttribute('aria-pressed', holding)
    $('count').textContent = active.length
    $('reading').textContent = visible ? 'Delsarte, '+active.length+(active.length===1?' pillar on':' pillars on') : 'Original'
  }
  function choose(value,target) {hold(false); applied = value; render(target)}
  const narrow = matchMedia('(max-width: 760px)')
  const panel = $('panel'), score = $('score'), strip = $('strip')
  let current, drawerScroll = 0
  function drawer(open) {
    if (!strip.hidden) frame.contentWindow.postMessage({type:'preview:unmark'},'*')
    strip.hidden = true
    score.hidden = !open
    panel.setAttribute('aria-expanded', open)
    $('panel-label').textContent = open ? 'Close' : 'Pillars'
    if (open) {sizePurpose(); score.scrollTop = 0}
  }
  function inspect() {
    drawer(true)
    const layer = current.closest('.layer')
    layer.querySelector('details').open = true
    score.scrollTop += layer.getBoundingClientRect().top - score.getBoundingClientRect().top - 6
    current.focus({preventScroll:true})
  }
  function compare(input, focus) {
    if (!narrow.matches) {choose(true); return}
    current = input
    if (!score.hidden) drawer(false)
    strip.hidden = false
    const title = input.dataset.title
    const name = title.replace(/^\d+\. /,'').replace(/^Option · /,'')
    const short = {'1':name, '3':'Form & meaning', '10':'Idle parts rest', '16':'Contested altitude',
                   '19':'Type voices', '21':'Voice & gesture'}
    $('current').textContent = input.value+' · '+(short[input.value] || name.split(',')[0])
    $('inspect').setAttribute('aria-label',title+' · Details and sources')
    $('flip').setAttribute('aria-label',title)
    $('flip').setAttribute('aria-pressed',input.checked)
    $('state').textContent = input.checked ? 'On' : 'Off'
    choose(true,input.dataset.target)
    $('reading').textContent = title+' · '+$('state').textContent
    if (focus) $('flip').focus({preventScroll:true})
  }
  for (const c of choices) c.onchange = () => {
    const input = layers.find(i=>i.value===c.dataset.pillar)
    input.checked = true
    compare(input,true)
  }
  $('original').onclick = () => {strip.hidden = true; choose(false)}
  $('delsarte').onclick = () => choose(true)
  layers.forEach(i => i.onchange = () => compare(i,true))
  $('flip').onclick = () => {
    current.checked = !current.checked
    clearNote()
    compare(current,false)
  }
  $('inspect').onclick = inspect
  function step(direction) {
    compare(layers[(layers.indexOf(current)+direction+layers.length)%layers.length],false)
  }
  $('prev').hidden = $('next').hidden = layers.length < 2
  $('prev').onclick = () => step(-1)
  $('next').onclick = () => step(1)
  strip.onkeydown = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    step(e.key==='ArrowLeft' ? -1 : 1)
  }
  narrow.addEventListener('change',()=>{if (!narrow.matches && !strip.hidden) inspect()})
  function showDeclines(open) {
    $('why').setAttribute('aria-expanded',open)
    $('why').textContent = open ? 'Back to pillars' : declined
    $('layers').hidden = open
    $('declines').hidden = !open
    $('score').scrollTop = 0
  }
  $('why').onclick = () => showDeclines($('declines').hidden)
  for (const id of ['all','none']) $(id).onclick = () => {
    showDeclines(false)
    layers.forEach(i => i.checked = id === 'all')
    choose(true)
    clearNote()
  }
  const button = $('hold')
  let heldPointer
  function hold(value) {
    if (!value && heldPointer != null) {
      const id = heldPointer
      heldPointer = undefined
      if (button.hasPointerCapture(id)) button.releasePointerCapture(id)
    }
    if (holding === value) return
    holding = value
    if (holding) drawerScroll = score.scrollTop
    // Keep disclosure state, focus, and the exact citation being read.
    score.style.display = strip.style.display = holding ? 'none' : ''
    if (!holding) {
      score.scrollTop = drawerScroll
      if (!narrow.matches && !strip.hidden) inspect()
    }
    render()
  }
  button.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    if (e.pointerType === 'mouse') e.preventDefault()
    heldPointer = e.pointerId
    // Touch pointers may already have implicit capture.
    if (!button.hasPointerCapture(e.pointerId) && e.isTrusted) button.setPointerCapture(e.pointerId)
    hold(true)
  }
  button.oncontextmenu = e => e.preventDefault()
  for (const name of ['pointercancel','lostpointercapture','pointerup','blur']) button.addEventListener(name, () => hold(false))
  window.addEventListener('blur', () => hold(false))
  document.addEventListener('visibilitychange', () => hold(false))
  for (const type of ['keydown','keyup']) button.addEventListener(type,e => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    hold(type === 'keydown')
  })
  button.onclick = e => {
    // WebKit can deliver a mouse click without a preceding pointerup.
    // Release capture as well so the next press reaches its own button.
    if (holding) hold(false)
    else if (e.detail === 0) choose(!applied) // Assistive click without a hold.
  }
  const purpose = $('purpose'), note = $('note')
  const clean = value => value.replace(/\s+/g,' ').trim()
  const names = on => layers.filter(i=>i.checked===on).map(i=>i.dataset.title).join(', ') || 'none'
  function summary() {
    const lines = [
      'Delsarte Design · '+frame.title,
      'Purpose'+($('correction').hidden?'':' (edited)')+' · '+(clean(purpose.value)||'unknown'),
      'On · '+names(true), 'Off · '+names(false)
    ]
    for (const c of choices) lines.push('Pillar '+c.dataset.pillar+' · '+c.selectedOptions[0].textContent)
    return lines.join('\n')
  }
  function clearNote() {
    note.hidden = true
    $('feedback').textContent = ''
  }
  function sizePurpose() {
    purpose.style.height = 'auto'
    purpose.style.height = purpose.scrollHeight+2+'px'
  }
  purpose.oninput = () => {
    clearNote()
    sizePurpose()
    $('correction').hidden = clean(purpose.value)===clean(purpose.defaultValue)
  }
  $('layers').addEventListener('change',clearNote)
  $('copy').onclick = async () => {
    clearNote()
    const text = summary()
    try {
      await navigator.clipboard.writeText(text)
      if (text===summary()) $('feedback').textContent = 'Copied'
    } catch {
      if (text!==summary()) return
      note.value = text
      note.hidden = false
      $('feedback').textContent = 'Select and copy this note.'
      note.focus()
      note.select()
    }
  }
  window.addEventListener('resize',()=>{if (!score.hidden) sizePurpose()})
  panel.onclick = () => drawer(score.hidden)
  function escape(e) {
    if (e.key !== 'Escape' || e.defaultPrevented) return
    if (holding) hold(false)
    else if (!score.hidden || !strip.hidden) {drawer(false);panel.focus({preventScroll:true})}
  }
  document.addEventListener('keydown',escape)
  window.addEventListener('message', e => {
    if (e.source === frame.contentWindow && e.data?.type === 'preview:escape') escape({key:'Escape'})
  })
  frame.addEventListener('load', () => render())
  render()

  // A host can give the iframe thousands of CSS pixels and expose only a
  // small slice. The browser reports that slice even across origins. Read
  // neither the host document nor its scroll position.
  const view = $('view'), extent = $('extent')
  function fit(top, height) {
    if (height < 140) return
    const start = Math.max(0, Math.ceil(top))
    const size = Math.floor(top + height) - start
    if (view.style.getPropertyValue('--offset') === start+'px' &&
        view.style.getPropertyValue('--visible') === size+'px') return
    view.style.setProperty('--offset', start+'px')
    view.style.setProperty('--visible', size+'px')
    return true
  }
  fit(0,innerHeight)
  if (self !== top && 'IntersectionObserver' in window) {
    const measure = new IntersectionObserver(([entry]) => {
      const rect = entry.intersectionRect
      if (fit(rect.top,rect.height)) {
        // A continuous swipe can clip the next view before it ever reaches
        // full visibility. Check the new bounds even in that case.
        edges.unobserve(view)
        edges.observe(view)
      }
    }, {threshold:Array.from({length:1001},(_,i)=>i/1000)})
    function sample() {
      measure.unobserve(extent)
      measure.observe(extent)
    }
    // Host scrolling can move the slice without changing the visible ratio.
    // Re-sample when an edge of the previously fitted view becomes clipped.
    const edges = new IntersectionObserver(([entry]) => {
      if (entry.boundingClientRect.height - entry.intersectionRect.height > .5) sample()
    }, {threshold:[0,.5,.999,1]})
    edges.observe(view)
    addEventListener('resize',sample)
    sample()
  } else addEventListener('resize',()=>fit(0,innerHeight))
})()
