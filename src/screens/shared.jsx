/* Small pieces and helpers used by several screens. */
import React, { useEffect, useState } from 'react'
import { useApp } from '../store.jsx'
import { PROS } from '../data.js'
import { Icon, Photo, IconBtn } from '../ui.jsx'

export const first = (n) => (n || '').split(' ')[0]

export const ALL_LISTINGS = PROS.flatMap((p) => p.ready.map((l) => ({ ...l, pro: p })))

export const heights = [170, 130, 150, 190, 140, 160]

export const byInterest = (items, interests) =>
  !interests.length
    ? items
    : items
        .filter((i) => interests.includes(i.cat || i.pro?.cat))
        .concat(items.filter((i) => !interests.includes(i.cat || i.pro?.cat)))

export const whenOf = (j) => [j.when, j.clock].filter(Boolean).join(', ')

export function TopTabs({ title, settings }) {
  const { s, go } = useApp()
  const unread = s.notifs.filter((n) => n.role === s.view && !n.read).length
  return (
    <div className="bar">
      <IconBtn n="bell" dot={unread > 0} onClick={() => go('notifs')} label="Notifications" />
      <h1>{title}</h1>
      <div className="right">
        <IconBtn n="chat" onClick={() => go('chats')} label="Chats" />
        {settings && <IconBtn n="gear" onClick={() => go('settings')} label="Settings" />}
      </div>
    </div>
  )
}

export function useCols() {
  const calc = () => (window.innerWidth >= 1200 ? 4 : window.innerWidth >= 900 ? 3 : 2)
  const [n, setN] = useState(calc)
  useEffect(() => {
    const f = () => setN(calc())
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return n
}

export function Grid({ items, onOpen }) {
  const n = useCols()
  const cols = Array.from({ length: n }, () => [])
  items.forEach((it, i) => cols[i % n].push([it, i]))
  return (
    <div className="grid">
      {cols.map((c, ci) => (
        <div key={ci} className="col">
          {c.map(([it, i]) => (
            <button key={it.id || i} className="gcard" onClick={() => onOpen(it)}>
              <Photo src={it.img} cat={!it.img ? it.cat : null} h={heights[i % heights.length]} />
              <b>{it.title}</b>
              <span>{it.meta || it.price}</span>
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}

export const Tile = ({ img: im, title, sub, badge, onClick }) => (
  <button className="bigtile" onClick={onClick}>
    {im ? (
      <Photo src={im} h={64} style={{ width: 64, borderRadius: 12 }} />
    ) : (
      <span className="tileic">
        <Icon n="list" />
      </span>
    )}
    <span className="t">
      <b>{title}</b>
      <small>{sub}</small>
    </span>
    {badge ? <span className="badge">{badge}</span> : null}
    <Icon n="next" s={16} />
  </button>
)

export const Ask = ({ title, sub, onClick }) => (
  <button className="ask" onClick={onClick}>
    <span>
      <b>{title}</b>
      <small>{sub}</small>
    </span>
    <Icon n="next" s={16} />
  </button>
)
