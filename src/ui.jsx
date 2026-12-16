/* Small shared UI pieces: buttons, tabs, photo picker, empty states, icons. */
import React, { useRef, useState } from 'react'
import { CATEGORIES, EXAMPLES, illustration, illustrationBg } from './illustrations.js'
import { img } from './data.js'

const P = {
  home: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.5-4.5',
  plus: 'M12 5v14M5 12h14',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  bell: 'M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7zM10 20a2 2 0 0 0 4 0',
  chat: 'M4 5h16v11H9l-5 4z',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  photo: 'M4 7h3l2-2h6l2 2h3v12H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  check: 'M5 12l5 5 9-10',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9c.6.5 1.3.9 2 1.2l.4 2.6h4l.4-2.6c.7-.3 1.4-.7 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z',
  close: 'M6 6l12 12M18 6L6 18',
}
export const Icon = ({ n, s = 20 }) => (
  <svg
    width={s}
    height={s}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={P[n]} />
  </svg>
)

export const Btn = ({ kind = 'dark', children, style, ...p }) => (
  <button className={'btn ' + kind} style={style} {...p}>
    {children}
  </button>
)
export const Stars = ({ n }) => (
  <span className="stars">
    {'★'.repeat(n)}
    <span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span>
  </span>
)
export const Photo = ({ src, h = 140, cat, style }) => {
  const s = src
    ? src.startsWith('data:') || src.startsWith('http')
      ? src
      : img(src)
    : cat
      ? illustration(cat)
      : null
  const sq = h === 'sq' // square tile: the picture keeps most of its frame
  const box = sq ? { aspectRatio: '1 / 1', height: 'auto' } : { height: h }
  if (!src && cat)
    return (
      <div className="ph" style={{ ...box, background: illustrationBg(cat), ...style }}>
        <img
          src={s}
          alt=""
          style={sq ? { width: '62%', height: '62%' } : { height: Math.min(h, 120), width: Math.min(h, 120) }}
        />
      </div>
    )
  return <img className="ph" src={s || ''} alt="" style={{ ...box, ...style }} />
}
export const Avatar = ({ src, name = '?', size = 44 }) =>
  src ? (
    <img className="av" src={img(src)} alt="" style={{ width: size, height: size }} />
  ) : (
    <span className="av ini" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {name.trim()[0]?.toUpperCase()}
    </span>
  )

export const Field = ({ label, hint, ...p }) => (
  <label className="field">
    <span className="lbl">
      {label}
      {hint && <em> {hint}</em>}
    </span>
    <input {...p} />
  </label>
)
export const Area = ({ label, hint, ...p }) => (
  <label className="field">
    <span className="lbl">
      {label}
      {hint && <em> {hint}</em>}
    </span>
    <textarea rows={3} {...p} />
  </label>
)

// Broad job-type pills. single = pick one, otherwise pick many. The grey box explains who gets the request.
export function CategoryPicker({ value, onChange, single = true, label, dflt }) {
  const [more, setMore] = useState(false)
  const [touched, setTouched] = useState(null)
  const sel = Array.isArray(value) ? value : value ? [value] : []
  const tap = (c) => {
    setTouched(sel.includes(c) && !single ? null : c)
    if (single) onChange(sel[0] === c ? '' : c)
    else onChange(sel.includes(c) ? sel.filter((x) => x !== c) : sel.concat(c))
  }
  const list = more ? CATEGORIES : CATEGORIES.slice(0, 7)
  return (
    <div className="field">
      {label && <span className="lbl">{label}</span>}
      <div className="pills">
        {list.map((c) => (
          <button
            type="button"
            key={c}
            className={'pill' + (sel.includes(c) ? ' on' : '')}
            onClick={() => tap(c)}
          >
            {c}
          </button>
        ))}
        <button type="button" className="pill more" onClick={() => setMore(!more)}>
          {more ? 'Less' : 'More +'}
        </button>
      </div>
      <div className="info">{touched && sel.includes(touched) ? EXAMPLES[touched] : dflt}</div>
    </div>
  )
}

// Photo box: tap to add your own photo. With none, the picked category's illustration fills in.
export function PhotoBox({ value, onChange, cat, note }) {
  const ref = useRef()
  const pick = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const r = new FileReader()
    r.onload = () => {
      const im = new Image()
      im.onload = () => {
        const k = Math.min(1, 800 / Math.max(im.width, im.height))
        const c = document.createElement('canvas')
        c.width = im.width * k
        c.height = im.height * k
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height)
        onChange(c.toDataURL('image/jpeg', 0.72))
      }
      im.src = r.result
    }
    r.readAsDataURL(f)
  }
  const bg = !value && cat ? illustrationBg(cat) : '#fff'
  return (
    <div className="field">
      <button
        type="button"
        className="photobox"
        style={{ background: bg }}
        onClick={() => ref.current.click()}
      >
        {value ? (
          <img src={value} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : cat ? (
          <img src={illustration(cat)} alt="" style={{ width: 124, height: 124 }} />
        ) : (
          <span className="muted addphoto">
            <Icon n="photo" s={18} /> Add a photo
          </span>
        )}
      </button>
      <span className="note">{value ? 'Tap to change your photo' : note}</span>
      <input ref={ref} type="file" accept="image/*" hidden onChange={pick} />
    </div>
  )
}

const ART = {
  list: '<rect x="14" y="10" width="36" height="46" rx="5"/><path d="M24 10v-3h16v3"/><path d="M22 26h20M22 36h14"/><path d="M22 46l4 4 8-8" stroke="#B04A12"/>',
  tools:
    '<rect x="10" y="22" width="44" height="30" rx="5"/><path d="M24 22v-6h16v6M10 36h44"/><circle cx="32" cy="36" r="3" stroke="#B04A12"/>',
  chat: '<path d="M10 14h44v30H30l-12 10V44h-8z"/><path d="M22 26h20M22 34h12" /><circle cx="46" cy="34" r="0"/>',
}
export const Empty = ({ title, text, action, art }) => {
  const k =
    art || (/offer|booking|jobs/i.test(title) ? 'tools' : /chat|message/i.test(title) ? 'chat' : 'list')
  return (
    <div className="empty">
      <svg
        width="72"
        height="72"
        viewBox="0 0 64 64"
        fill="none"
        stroke="#1C1C1A"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        dangerouslySetInnerHTML={{ __html: ART[k] }}
      />
      <b>{title}</b>
      <p>{text}</p>
      {action}
    </div>
  )
}
export const Tabs = ({ items, value, onChange }) => (
  <div className="tabs">
    {items.map(([k, l]) => (
      <button key={k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}>
        {l}
      </button>
    ))}
  </div>
)
export const H2 = ({ children }) => <h2 className="h2">{children}</h2>

export const Header = ({ title, onBack, right }) => (
  <div className="bar">
    {onBack ? (
      <button className="ib" onClick={onBack} aria-label="Back">
        <Icon n="back" />
      </button>
    ) : (
      <span style={{ width: 40 }} />
    )}
    <h1>{title}</h1>
    <div className="right">{right}</div>
  </div>
)
export const IconBtn = ({ n, dot, onClick, label }) => (
  <button className="ib" onClick={onClick} aria-label={label}>
    <Icon n={n} s={18} />
    {dot ? <i className="dot" /> : null}
  </button>
)
