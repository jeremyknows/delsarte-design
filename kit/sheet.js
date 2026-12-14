(() => {
  const root = document.documentElement
  const ids = new Set(root.dataset.available.split(' '))
  // Work entirely inside the sandbox. A layer can point at an element that
  // survives both states. Never click, focus or reveal hidden content for it.
  let pending, clear = () => {}
  function locate(selector) {
    cancelAnimationFrame(pending)
    clear()
    if (!selector) return
    pending = requestAnimationFrame(() => {
      let target
      try {
        target = [...document.querySelectorAll(selector)].find(el =>
          el.getClientRects().length && getComputedStyle(el).visibility==='visible')
      } catch {return}
      if (!target) return
      const box = () => target.getBoundingClientRect()
      const start = box()
      if (start.top < 0 || start.bottom > innerHeight || start.left < 0 || start.right > innerWidth) {
        target.scrollIntoView({behavior:'instant',block:'center',inline:'nearest'})
      }
      const mark = document.createElement('div')
      mark.setAttribute('data-preview-mark','')
      mark.setAttribute('aria-hidden','true')
      mark.style.cssText = 'all:initial;position:fixed;pointer-events:none;z-index:2147483647'
      for (const y of ['top','bottom']) for (const x of ['left','right']) {
        const corner = document.createElement('i')
        corner.style.cssText = 'all:initial;position:absolute;pointer-events:none;'+y+':0;'+x+':0;width:14px;height:14px;border-'+y+':4px solid #533482;border-'+x+':4px solid #533482;filter:drop-shadow(0 0 1px white) drop-shadow(0 0 1px white)'
        mark.append(corner)
      }
      function place() {
        const r = box()
        const left = Math.max(2,r.left-7), top = Math.max(2,r.top-7)
        const width = Math.min(root.clientWidth-2,r.right+7)-left
        const height = Math.min(innerHeight-2,r.bottom+7)-top
        if (width<1 || height<1) return clear()
        Object.assign(mark.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
      }
      const events = ['pointerdown','wheel','keydown','touchstart']
      let timer
      clear = () => {
        clearTimeout(timer)
        mark.remove()
        for (const type of events) removeEventListener(type,clear,true)
        removeEventListener('scroll',place,true)
        removeEventListener('resize',place)
        clear = () => {}
      }
      document.body.append(mark)
      for (const type of events) addEventListener(type,clear,{capture:true,passive:true})
      addEventListener('scroll',place,true)
      addEventListener('resize',place)
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setTimeout(clear,3000)
      place()
    })
  }
  function apply({visible,laws,options,target}) {
    if (typeof visible !== 'boolean' || typeof laws !== 'string' ||
        (laws && !laws.split(' ').every(n => ids.has(n)))) return
    root.dataset.comparing = ''
    root.toggleAttribute('data-delsarte',visible)
    root.dataset.laws = visible ? laws : ''
    for (const [id,value] of Object.entries(options || {})) {
      if (ids.has(id) && /^[a-z][a-z0-9-]*$/.test(value)) root.setAttribute('data-choice-'+id,value)
    }
    document.dispatchEvent(new Event('delsarte:change'))
    void root.offsetHeight
    delete root.dataset.comparing
    locate(target)
  }
  // A relative fragment in srcdoc otherwise resolves against the preview file.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]')
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
    let id
    try { id = decodeURIComponent(a.hash.slice(1)) } catch { return }
    const dest = document.getElementById(id) || document.getElementsByName(id)[0]
    if (!dest && id) return
    e.preventDefault()
    if (location.hash !== a.hash) location.hash = a.hash
    if (dest) {
      dest.scrollIntoView()
      if (!dest.hasAttribute('tabindex') && dest.tabIndex<0) dest.tabIndex = -1
      dest.focus({preventScroll:true})
      // A legacy named anchor can report tabIndex 0 yet refuse focus.
      if (document.activeElement !== dest && !dest.hasAttribute('tabindex')) {
        dest.tabIndex = -1
        dest.focus({preventScroll:true})
      }
    } else window.scrollTo(0,0)
  })
  window.setPillars = apply
  addEventListener('message', e => {
    if (e.source !== parent) return
    if (e.data?.type === 'preview:select') apply(e.data)
    if (e.data?.type === 'preview:unmark') locate()
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.defaultPrevented) parent.postMessage({type:'preview:escape'},'*')
  })
})()
