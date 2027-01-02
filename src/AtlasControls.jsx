import React, {useEffect, useMemo, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {createPortal, flushSync} from 'react-dom'

const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()

function PlaceSearch({places, choose}) {
  const [query, setQuery] = useState('')
  const terms = normalize(query.trim()).split(/\s+/)
  const matches = terms[0] ? places.filter(p => terms.every(t => p.index.includes(t))).slice(0,10) : []
  function pick(place) {
    setQuery('')
    choose(place.point)
  }
  return <>
    <input id="lookup42" type="search" placeholder="Search places or fires"
      aria-label="Search country, region, town or fire" autoComplete="off"
      value={query} onChange={e => setQuery(e.target.value)}
      onKeyDown={e => {
        if (e.nativeEvent.isComposing) return
        if (e.key === 'Escape') setQuery('')
        if (e.key === 'Enter' && matches.length) pick(matches[0])
      }} />
    <div id="matches42" aria-live="polite">
      {matches.map(place => <button key={place.point.id} onClick={() => pick(place)}>{place.label}</button>)}
      {terms[0] && !matches.length ? 'No study site found' : null}
    </div>
  </>
}

const cache = new Map()
const labels = {events: 'Recent Wildfires', firms: 'Recent Fires'}
let lastFeed = 'events', lastHours = '24'

function RecentPanel({close, layer, fly, wildfires}) {
  const [feed, setFeed] = useState(lastFeed)
  const [hours, setHours] = useState(lastHours)
  const [status, setStatus] = useState('')
  const [refresh, setRefresh] = useState(0)
  const [snapshot, setSnapshot] = useState(() => cache.get(lastFeed))
  const wild = feed === 'events'
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      const saved = cache.get(feed)
      if (!refresh && saved && Date.now() - saved.asOf < 300000) return
      setStatus('loading')
      try {
        if (location.protocol === 'file:') throw Error()
        const response = await fetch('/api/' + feed, {signal:controller.signal})
        if (!response.ok) throw Error()
        const data = await response.json()
        if (controller.signal.aborted) return
        if (wild ? !Array.isArray(data.events) : !Array.isArray(data.points) || !Number.isFinite(data.asOf)) throw Error()
        const result = wild ? {events:data.events, asOf:Date.now()} : data
        cache.set(feed, result)
        setSnapshot(result)
        setStatus('')
      } catch {
        if (!controller.signal.aborted) setStatus('failed')
      }
    }
    load()
    return () => controller.abort()
  }, [feed, wild, refresh])

  const points = useMemo(() => {
    if (!snapshot) return []
    const now = Date.now()
    if (wild) return wildfires(snapshot.events, Number(hours), now)
    return snapshot.points.filter(([y,x,t]) => Number.isFinite(y) && Number.isFinite(x)
      && t <= now && t >= now - hours * 3600000)
      .map(([y,x,time,confidence]) => ({y,x,time,firms:true,
        name:y.toFixed(2)+', '+x.toFixed(2)+' · '+confidence+' confidence · '+new Date(time).toISOString().slice(0,16).replace('T',' ')+' UTC'}))
  }, [snapshot, wild, hours, wildfires])
  useEffect(() => {
    layer(points, snapshot ? '▲ '+labels[feed]+' · '+hours+'h' : 'Recent Fires')
  }, [points, snapshot, feed, hours, layer])

  const summary = snapshot ? (points.length ? points.length+' markers'+(points.length>50?' · newest 50 listed':'') : 'No matches in this period')+' · Updated '+new Date(snapshot.asOf).toLocaleString() : ''
  return <aside className="fieldPanel">
    <button style={{float:'right'}} aria-label="Close panel" onClick={close}>×</button>
    <h3>Recent Fires</h3>
    <label>Show<select id="feed42" value={feed} onChange={e => {
      lastFeed = e.target.value
      setFeed(lastFeed)
      setSnapshot(cache.get(lastFeed))
      setRefresh(0)
      setStatus('')
    }}>
      {Object.entries(labels).map(([key,name]) => <option key={key} value={key}>{name}</option>)}
    </select></label>
    <select id="period42" aria-label="Observation period" value={hours} onChange={e => setHours(lastHours=e.target.value)}>
      <option value="24">Last 24 hours</option><option value="48">Last 48 hours</option><option value="168">Last 7 days</option>
    </select>
    <button id="reload42" disabled={status==='loading'} onClick={() => setRefresh(n => n+1)}>Refresh</button>
    <button id="off42" onClick={() => {layer([], 'Recent Fires'); close()}}>Hide layer</button>
    <p id="source42">{wild ? '▲ NASA EONET · Open wildfires by latest reported location. Coverage may be incomplete.' : '▲ NASA FIRMS · Satellite heat detections, including possible non-wildfire sources. One point per 1° cell per time band.'}</p>
    <div role="status" id="note42">{status==='loading' ? 'Reading NASA '+(wild?'EONET':'FIRMS')+'…' : summary}
      {status==='failed' && (summary?' · ':'')+'Refresh unavailable. Use the signed-in online app or retry later.'}
    </div>
    <div id="list42">{points.slice(0,50).map((p,i) => <button key={i} onClick={() => fly(p.y,p.x,7)}>{p.name}</button>)}</div>
  </aside>
}

// The canvas renderer owns the globe. React owns the search, layer button and panel.
export function mount(globe, places, select, publish, fly, wildfires) {
  const host = globe.querySelector('.search7')
  const slot = document.createElement('div')
  const actions = document.createElement('div')
  slot.style.display = actions.style.display = 'contents'
  host.querySelector('#country7').before(slot)
  host.append(actions)
  places = places.map(p => ({...p,index:normalize(p.index)}))
  const root = createRoot(slot)
  function Controls() {
    const [open,setOpen] = useState(false)
    const [label,setLabel] = useState('Recent Fires')
    const layer = React.useCallback((points,title) => {publish(points); setLabel(title)}, [])
    React.useLayoutEffect(() => {
      globe.closeRecent = () => flushSync(() => setOpen(false))
      return () => {delete globe.closeRecent}
    }, [])
    return <>
      <PlaceSearch places={places} choose={p => {select(p); host.scrollTop=0}} />
      {createPortal(<button id="recent42" onClick={() => {
        if (!open) globe.querySelector('.fieldPanel')?.remove()
        setOpen(true)
      }}>{label}</button>, actions)}
      {open && createPortal(<RecentPanel close={() => setOpen(false)} {...{layer,fly,wildfires}} />, globe)}
    </>
  }
  flushSync(() => root.render(<Controls />))
  return () => {root.unmount(); slot.remove(); actions.remove()}
}
