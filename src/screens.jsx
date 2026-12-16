import React, { useEffect, useMemo, useState } from 'react'
import { useApp, proById, naira, num, clock } from './store.jsx'
import { PROS, JOBS, REASONS, img } from './data.js'
import { CATEGORIES } from './illustrations.js'
import { Icon, Btn, Stars, Photo, Avatar, Field, Area, CategoryPicker, PhotoBox, Empty, Tabs, H2, Header, IconBtn } from './ui.jsx'

const first = (n) => (n || '').split(' ')[0]
const ALL_LISTINGS = PROS.flatMap((p) => p.ready.map((l) => ({ ...l, pro: p })))
const heights = [170, 130, 150, 190, 140, 160]
const byInterest = (items, interests) => (!interests.length ? items : items.filter((i) => interests.includes(i.cat || i.pro?.cat)).concat(items.filter((i) => !interests.includes(i.cat || i.pro?.cat))))

/* ---------- shared bits ---------- */
function TopTabs({ title, settings }) {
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
function useCols() {
  const calc = () => (window.innerWidth >= 1200 ? 4 : window.innerWidth >= 900 ? 3 : 2)
  const [n, setN] = useState(calc)
  useEffect(() => { const f = () => setN(calc()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  return n
}
function Grid({ items, onOpen }) {
  const n = useCols()
  const cols = Array.from({ length: n }, () => []); items.forEach((it, i) => cols[i % n].push([it, i]))
  return (
    <div className="grid">{cols.map((c, ci) => (
      <div key={ci} className="col">{c.map(([it, i]) => (
        <button key={it.id || i} className="gcard" onClick={() => onOpen(it)}>
          <Photo src={it.img} cat={!it.img ? it.cat : null} h="sq" />
          <b>{it.title}</b>
          <span>{it.meta || it.price}</span>
        </button>
      ))}</div>
    ))}</div>
  )
}
const Tile = ({ img: im, title, sub, badge, onClick }) => (
  <button className="bigtile" onClick={onClick}>
    {im ? <Photo src={im} h={64} style={{ width: 64, borderRadius: 12 }} /> : <span className="tileic"><Icon n="list" /></span>}
    <span className="t"><b>{title}</b><small>{sub}</small></span>
    {badge ? <span className="badge">{badge}</span> : null}
    <Icon n="next" s={16} />
  </button>
)
const Ask = ({ title, sub, onClick }) => (
  <button className="ask" onClick={onClick}><span><b>{title}</b><small>{sub}</small></span><Icon n="next" s={16} /></button>
)

/* ---------- welcome + sign up ---------- */
const DOTS = [[44, 48], [49, 37], [59, 31], [70, 34], [77, 43], [74, 54], [66, 62], [60, 72]]
export function Welcome() {
  const { go } = useApp()
  return (
    <div className="welcome">
      <svg viewBox="0 0 120 120" width="150" height="150" aria-label="WhoCan">
        {DOTS.map(([x, y], i) => <circle key={i} className="dotp" cx={x} cy={y} r="6" fill="#1C1C1A" style={{ animationDelay: i * 0.13 + 's' }} />)}
        <circle className="dotp last" cx="60" cy="92" r="8" fill="#B04A12" style={{ animationDelay: '1.5s' }} />
      </svg>
      <h1>Who<span style={{ color: '#B04A12' }}>Can</span></h1>
      <p>Find someone who can.</p>
      <div className="stack"><Btn kind="orange" onClick={() => go('signup')}>Get started</Btn></div>
    </div>
  )
}

export function Signup() {
  const { act, back } = useApp()
  const [role, setRole] = useState(null)
  const [f, setF] = useState({ name: '', phone: '', area: '', trade: '' })
  const [cats, setCats] = useState(['Other'])
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const ok = f.name.trim() && f.area.trim() && (role !== 'pro' || (f.trade.trim() && cats.length))
  if (!role) return (
    <>
      <Header title="Create your account" onBack={back} />
      <div className="body pad">
        <p className="lead">How do you want to start? You can add the other side later.</p>
        <button className="choice" onClick={() => setRole('customer')}><b>I need something done</b><span>Post a job and get offers from people nearby.</span></button>
        <button className="choice" onClick={() => setRole('pro')}><b>I offer a service</b><span>See jobs that match your skills and send offers.</span></button>
      </div>
    </>
  )
  return (
    <>
      <Header title={role === 'pro' ? 'Set up your profile' : 'Create your account'} onBack={() => setRole(null)} />
      <div className="body pad">
        <Field label="Your name" value={f.name} onChange={set('name')} placeholder="Nma" />
        <Field label="Phone number" value={f.phone} onChange={set('phone')} placeholder="080..." inputMode="tel" />
        <Field label="Where are you?" value={f.area} onChange={set('area')} placeholder="Your area, e.g. Lekki, Lagos" />
        {role === 'pro' && <>
          <Field label="What do you do?" value={f.trade} onChange={set('trade')} placeholder="Carpenter" />
          <CategoryPicker single={false} value={cats} onChange={setCats} label="Jobs I can do" dflt={cats.length >= 3 ? `${cats.length} picked. You will see more jobs.` : `Pick at least 3. We use this to show you the right requests, so you still see jobs when your trade is quiet. (${cats.length} of 3)`} />
        </>}
      </div>
      <div className="foot"><Btn kind={role === 'pro' ? 'orange' : 'dark'} disabled={!ok} onClick={() => act.signUp({ ...f, role, cats })}>{role === 'pro' ? 'Start getting requests' : 'Continue'}</Btn></div>
    </>
  )
}

export function BecomePro() {
  const { s, act, back } = useApp()
  const [trade, setTrade] = useState('')
  const [cats, setCats] = useState(['Other'])
  const [area, setArea] = useState(s.user.area || '')
  const [idOk, setIdOk] = useState(false)
  const [photo, setPhoto] = useState(null)
  return (
    <>
      <Header title="Offer a service" onBack={back} />
      <div className="body pad">
        <Field label="What do you do?" value={trade} onChange={(e) => setTrade(e.target.value)} placeholder="Carpenter" />
        <Field label="Where do you work?" value={area} onChange={(e) => setArea(e.target.value)} placeholder="Your area, e.g. Lekki" />
        <CategoryPicker single={false} value={cats} onChange={setCats} label="Jobs I can do" dflt={cats.length >= 3 ? `${cats.length} picked. You will see more jobs.` : `Pick at least 3. We use this to show you the right requests, so you still see jobs when your trade is quiet. (${cats.length} of 3)`} />
        <button className="btn light" style={{ minHeight: 52, borderRadius: 12 }} onClick={() => setIdOk(!idOk)}>{idOk ? 'ID added ✓' : 'Upload an ID for verification'}</button>
        <PhotoBox value={photo} onChange={setPhoto} note="Add photos of your work" />
      </div>
      <div className="foot"><Btn kind="orange" disabled={!trade.trim() || !cats.length} onClick={() => act.becomePro({ trade, cats, area, photo })}>Start getting requests</Btn></div>
    </>
  )
}

/* ---------- customer tabs ---------- */
export function Home() {
  const { s, go, act } = useApp()
  const fresh = s.requests.filter((r) => r.status === 'waiting' && r.offers.length > (r.seenN || 0))
  const toRate = s.requests.filter((r) => r.status === 'done' && !r.rating && r.accepted)
  return (
    <>
      <TopTabs title={`Hi, ${first(s.user.name)}`} />
      <div className="body">
        <Ask title="Need something specific?" sub="Tap to post" onClick={() => go('post')} />
        {fresh.map((r) => {
          const n = r.offers.length - (r.seenN || 0)
          const ps = r.offers.map((o) => proById(o.proId))
          const low = Math.min(...r.offers.map((o) => o.price))
          return (
            <button key={r.id} className="upd" onClick={() => go('offersList', { reqId: r.id })}>
              <span className="avs">{ps.slice(0, 2).map((p, i) => <Avatar key={p.id} src={p.av} name={p.name} size={30} />)}</span>
              <span className="grow"><b>{n} new offer{n > 1 ? 's' : ''} · {r.title}</b><small className="ac">From {naira(low)}</small></span>
              <Icon n="next" s={16} />
            </button>
          )
        })}
        {toRate.map((r) => {
          const p = proById(r.offers.find((o) => o.id === r.accepted)?.proId)
          return (
            <div key={r.id} className="upd rate">
              <Avatar src={p.av} name={p.name} size={30} />
              <b className="grow">Rate {first(p.name)}</b>
              <span className="starrow">{[1, 2, 3, 4, 5].map((i) => <button key={i} aria-label={i + ' stars'} onClick={() => act.rateQuick(r.id, i)}>☆</button>)}</span>
            </div>
          )
        })}
        <H2>You might like</H2>
        <Grid items={byInterest(ALL_LISTINGS, s.interests).map((l) => ({ ...l, cat: l.pro.cat, meta: `${l.price} · ${l.pro.name}` }))} onOpen={(l) => { act.touch(l.pro.id); go('profile', { id: l.pro.id }) }} />
      </div>
    </>
  )
}

export function Explore() {
  const { s, go, act } = useApp()
  const [tab, setTab] = useState('work')
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  const has = (...t) => !q.trim() || t.some((x) => (x || '').toLowerCase().includes(q.trim().toLowerCase()))
  const works = byInterest(ALL_LISTINGS, s.interests).filter((l) => (cat === 'All' || l.cat === cat || (l.pro && l.pro.cat === cat)) && has(l.title, l.pro && l.pro.name, l.cat))
  const pros = byInterest(PROS, s.interests).filter((p) => (cat === 'All' || p.cat === cat) && has(p.name, p.trade, p.cat, p.area))
  return (
    <>
      <TopTabs title="Explore" />
      <div className="pad"><input className="search" aria-label="Search" placeholder="Search a service or pro" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="chips">{['All'].concat(CATEGORIES).map((c) => <button key={c} className={'pill' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}>{c}</button>)}</div>
      <Tabs items={[['work', 'Ready to book'], ['pros', 'Pros']]} value={tab} onChange={setTab} />
      <div className="body">
        {tab === 'work'
          ? (works.length ? <Grid items={works.map((l) => ({ ...l, meta: `${l.price} · ${l.pro.name}` }))} onOpen={(l) => { act.touch(l.pro.id); go('profile', { id: l.pro.id }) }} /> : <Empty title="Nothing here yet" text="Try another category." />)
          : (pros.length ? pros.map((p) => (
            <button key={p.id} className="prorow" onClick={() => { act.touch(p.id); go('profile', { id: p.id }) }}>
              <div className="who"><Avatar src={p.av} name={p.name} /><span><b>{p.name}</b><small>{p.trade} · ★ {p.rating} · {p.area}</small></span></div>
              <div className="thumbs">{p.ready.concat(p.done).slice(0, 3).map((w, i) => <Photo key={i} src={w.img} h="sq" />)}</div>
            </button>)) : <Empty title="No pros here yet" text="Try another category." />)}
      </div>
    </>
  )
}

function ReqCard({ r }) {
  const { go, act } = useApp()
  const pro = r.accepted ? proById(r.offers.find((o) => o.id === r.accepted)?.proId) : null
  return (
    <div className="card">
      <button className="row reqtop" onClick={() => (r.status === 'progress' ? go('job', { reqId: r.id }) : r.status === 'done' ? go('doneDetail', { reqId: r.id }) : null)}><Photo src={r.photo} cat={r.cat} h={64} style={{ width: 64, borderRadius: 10 }} />
        <div className="grow"><b>{r.title}</b><small>{r.status === 'progress' && pro ? `${pro.name} · in progress` : r.status === 'done' ? `Done${r.rating ? ' · ★ ' + r.rating : ''}` : [r.budget, [r.date, r.time && clock(r.time)].filter(Boolean).join(', ')].filter(Boolean).join(' · ') || r.cat}</small></div>{(r.status === 'progress' || r.status === 'done') && <Icon n="next" s={16} />}</button>
      {r.status === 'waiting' && (r.offers.length
        ? <Btn onClick={() => go('offersList', { reqId: r.id })}>See {r.offers.length} offer{r.offers.length > 1 ? 's' : ''}</Btn>
        : <span className="chip">No offers yet</span>)}
      {r.status === 'progress' && <div className="row gap"><Btn onClick={() => act.markDone(r.id)}>Mark as done</Btn><Btn kind="light" onClick={() => go('report', { reqId: r.id })}>Report an issue</Btn></div>}
      {r.status === 'done' && <div className="row gap"><Btn kind="light" onClick={() => go('doneDetail', { reqId: r.id })}>Details</Btn><Btn kind="orange" onClick={() => act.repeatRequest(r)}>Request again</Btn></div>}
    </div>
  )
}

export function Requests({ params }) {
  const { s, go } = useApp()
  const [tab, setTab] = useState(params.tab || 'waiting')
  const list = s.requests.filter((r) => r.status === tab)
  const msg = { waiting: ['Nothing waiting', 'Post a request and the offers will show up here.'], progress: ['No jobs in progress', 'When you accept an offer, the job shows up here.'], done: ['No finished jobs yet', 'Jobs you have completed and rated will show up here.'] }[tab]
  return (
    <>
      <TopTabs title="Requests" />
      <p className="sub">Track your accepted offers.</p>
      <Tabs items={[['waiting', 'Waiting'], ['progress', 'In progress'], ['done', 'Done']]} value={tab} onChange={setTab} />
      <div className="body">
        {list.length ? list.map((r) => <ReqCard key={r.id} r={r} />) : <Empty title={msg[0]} text={msg[1]} action={tab === 'waiting' ? <Btn kind="orange" onClick={() => go('post')}>Post a request</Btn> : null} />}
      </div>
    </>
  )
}

export function Me({ params }) {
  const { s, go, act } = useApp()
  const isPro = s.view === 'pro'
  const u = s.user
  const done = s.requests.filter((r) => r.status === 'done')
  const open = s.requests.filter((r) => r.status !== 'done')
  const sentActive = s.sent.filter((x) => x.status === 'waiting')
  const doneFirst = !!s.user.pro?.doneFirst
  const [tab, setTab] = useState(params.tab || (doneFirst ? 'done' : 'ready'))
  const mine = s.listings, closed = s.sent.filter((x) => x.status === 'closed')
  const rated = done.filter((r) => r.rating).length
  const recent = s.recent.map(proById).filter(Boolean)
  return (
    <>
      <div className="bar">
        <IconBtn n="bell" dot={s.notifs.some((n) => n.role === s.view && !n.read)} onClick={() => go('notifs')} label="Notifications" />
        <h1>Me</h1>
        <div className="right"><IconBtn n="chat" onClick={() => go('chats')} label="Chats" /><IconBtn n="gear" onClick={() => go('settings')} label="Settings" /></div>
      </div>
      <div className="body">
        <div className="hero"><Avatar name={u.name} size={64} /><div className="grow"><b>{u.name}</b><small>{isPro ? `${u.pro?.trade || 'Pro'} · ${u.area}` : u.area}</small>{isPro && <small className="ok">ID not yet checked</small>}</div></div>
        <div className="stats">
          {(isPro ? [['New', 'Rating'], [closed.length, 'Jobs done'], [s.sent.filter((x) => x.status === 'progress').length, 'In progress']] : [[open.length, 'Open requests'], [done.length, 'Jobs done'], [rated, 'Pros rated']]).map(([a, b]) => <div key={b}><b>{a}</b><small>{b}</small></div>)}
        </div>
        {isPro ? (
          <>
            <Tile title="My requests" sub="Offers you have sent" badge={sentActive.length ? `${sentActive.length} waiting` : ''} onClick={() => go('offers')} />
            <Tabs items={doneFirst ? [['done', 'Recently done'], ['ready', 'Ready to book']] : [['ready', 'Ready to book'], ['done', 'Recently done']]} value={tab} onChange={setTab} />
            {tab === 'ready' && (mine.length
              ? <Grid items={mine.map((l) => ({ ...l, meta: `${l.price} · ${l.time}` }))} onOpen={() => {}} />
              : <Empty title="Nothing to book yet" text="Post what you offer, with a price and how long it takes, so people can book you straight away." action={<Btn kind="orange" onClick={() => go('newOffer')}>Post an offer</Btn>} />)}
            {tab === 'done' && (closed.length
              ? <Grid items={closed.map((x) => ({ id: x.id, title: x.title, cat: x.cat, img: x.img, meta: x.rating ? `✓ Verified by client · ★ ${x.rating}` : 'Waiting for client to confirm' }))} onOpen={() => {}} />
              : <Empty title="No finished jobs yet" text="Jobs you complete show up here with their ratings." />)}
          </>
        ) : (
          <>
            <Tile title="My requests" sub={open[0] ? `${open[0].title}` : 'Nothing posted yet'} badge={open.length ? String(open.length) : ''} onClick={() => go('requests')} />
            <H2>Recently interacted with</H2>
            {recent.length ? <div className="hrow">{recent.map((p) => <button key={p.id} className="mini" onClick={() => go('profile', { id: p.id })}><Avatar src={p.av} name={p.name} size={52} /><small>{first(p.name)}</small></button>)}</div> : <p className="muted pad">People you view or message will show up here.</p>}
            <H2>Recently completed</H2>
            {done.length ? <Grid items={done.map((r) => ({ id: r.id, title: r.title, cat: r.cat, img: r.photo, meta: r.rating ? `★ ${r.rating}` : 'Done' }))} onOpen={(it) => go('doneDetail', { reqId: it.id })} /> : <p className="muted pad">Finished jobs show up here.</p>}
            {!u.roles.includes('pro') ? <button className="link" onClick={() => go('becomePro')}>Got a skill? Tap to offer services</button> : <button className="link" onClick={() => act.switchView('pro')}>Got a skill? Switch to offering services</button>}
          </>
        )}
      </div>
    </>
  )
}

/* ---------- pro tabs ---------- */
const whenOf = (j) => [j.when, j.clock].filter(Boolean).join(', ')
function JobCard({ j }) {
  const { s, go } = useApp()
  const sent = s.sent.some((x) => x.jobId === j.id)
  return (
    <div className="card jobcard">
      <button className="jobtap" onClick={() => go('jobDetail', { jobId: j.id })}>
        <Photo src={j.img} cat={!j.img ? j.cat : null} h={150} />
        <span className="grow"><b>{j.title}</b><small>{j.who} · {j.area} · {j.offers} offer{j.offers === 1 ? '' : 's'}</small>{whenOf(j) && <small className="when">Needed {whenOf(j)}</small>}<b className="price">{j.budget}</b></span>
      </button>
      <div className="row between">{sent ? <span className="chip ok">Offer sent</span> : <Btn kind="orange" onClick={() => go('sendOffer', { jobId: j.id })}>Send offer</Btn>}</div>
    </div>
  )
}
export function JobDetail({ params }) {
  const { s, go, back } = useApp()
  const j = JOBS.find((x) => x.id === params.jobId)
  const sent = s.sent.some((x) => x.jobId === j.id)
  return (
    <>
      <Header title="Job details" onBack={back} />
      <div className="body pad">
        <Photo src={j.img} cat={!j.img ? j.cat : null} h="sq" />
        <div><b className="big">{j.title}</b><small>{j.who} · {j.area}</small></div>
        <div className="kv"><div><small>Budget</small><b>{j.budget}</b></div><div><small>Needed</small><b>{whenOf(j) || 'Flexible'}</b></div><div><small>Offers</small><b>{j.offers}</b></div></div>
        <div className="card"><small>What {j.who} wrote</small><p>{j.detail}</p></div>
      </div>
      <div className="foot">{sent ? <span className="muted">You sent an offer for this job.</span> : <Btn kind="orange" onClick={() => go('sendOffer', { jobId: j.id })}>Send offer</Btn>}</div>
    </>
  )
}
const TRADE_KEYS = [
  [/design|ui|ux|graphic|brand/i, /\b(design|logo|app|brand|ui|ux)\b/i], [/develop|code|web|software|engineer/i, /website|web|app|build|code/i],
  [/carpent|wood|furnit/i, /shelf|shelves|console|chair|wardrobe|carpent|wood|furniture|desk|cabinet|door/i], [/makeup|beaut|glam/i, /makeup|glam|bridal/i],
  [/hair|braid/i, /hair|braid|wig/i], [/tailor|seam|fashion/i, /sew|asoebi|tailor|alter|outfit/i], [/driver|mover|transport/i, /move|truck|deliver|offload|pickup/i],
  [/plumb/i, /tap|leak|plumb|tank/i], [/paint/i, /paint/i], [/clean/i, /clean/i], [/cook|cater|bak|chef/i, /cake|chops|cook|food|bake/i], [/photo|video/i, /photo|video/i],
]
const tradeMatch = (trade, j) => {
  const t = trade || ''
  if (TRADE_KEYS.some(([a, b]) => a.test(t) && b.test(j.title))) return true
  return t.toLowerCase().split(/\s+/).filter((w) => w.length > 3).some((w) => j.title.toLowerCase().includes(w))
}
export function ProJobs() {
  const { s, go } = useApp()
  const cats = s.user.pro?.cats || []
  const trade = s.user.pro?.trade || ''
  const gone = (j) => s.sent.some((x) => x.jobId === j.id && Date.now() - x.at > 10000) // an offer you sent leaves the list after a few seconds
  const A = JOBS.filter((j) => !gone(j) && tradeMatch(trade, j) && (!cats.length || cats.includes(j.cat)))
  const B = JOBS.filter((j) => !gone(j) && cats.includes(j.cat) && j.cat !== 'Other' && !A.includes(j))
  const C = JOBS.filter((j) => !gone(j) && cats.includes('Other') && j.cat === 'Other')
  const groups = [A, B, C].filter((g) => g.length)
  const top = groups[0] || []
  const rest = groups.slice(1).flat()
  const book = (s.bookings || []).filter((b) => b.status === 'new')
  return (
    <>
      <TopTabs title="Jobs for you" />
      <div className="body">
        <Ask title="Make something people can book?" sub="Tap to post an offer" onClick={() => go('newOffer')} />
        {book.map((b) => (
          <button key={b.id} className="upd" onClick={() => go('booking', { id: b.id })}>
            <Avatar name={b.customer} size={30} />
            <span className="grow"><b>{b.customer} wants to book "{b.title}"</b><small className="ac">{naira(b.price)}</small></span>
            <Icon n="next" s={16} />
          </button>
        ))}
        {top.map((j) => <JobCard key={j.id} j={j} />)}
        {rest.length > 0 && <H2>Other jobs</H2>}
        {rest.map((j) => <JobCard key={j.id} j={j} />)}
        {!top.length && <Empty title="No jobs yet" text="Pick more job types in Settings to see more requests." action={<Btn kind="light" onClick={() => go('settings')}>Open settings</Btn>} />}
      </div>
    </>
  )
}
export function ProOffers({ params }) {
  const { s, act, go } = useApp()
  const [tab, setTab] = useState(params.tab || 'waiting')
  const list = s.sent.filter((x) => x.status === tab)
  const msg = { waiting: 'Offers you send show up here until the customer decides.', progress: 'Accepted offers show up here while you work on them.', closed: 'Finished jobs and their ratings show up here.' }[tab]
  return (
    <>
      <TopTabs title="Your offers" />
      <p className="sub">The offers you have sent to customers.</p>
      <Tabs items={[['waiting', 'Waiting'], ['progress', 'In progress'], ['closed', 'Closed']]} value={tab} onChange={setTab} />
      <div className="body">
        {list.length ? list.map((x) => (
          <div key={x.id} className="card">
            <div className="row"><Photo src={x.img} cat={x.cat} h={64} style={{ width: 64, borderRadius: 10 }} /><div className="grow"><b>{x.title}</b><small>{x.customer} · {x.area}</small><b className="price">{naira(x.price)} · {x.time}</b></div></div>
            {x.status === 'waiting' && <span className="chip">Waiting for {x.customer} to decide</span>}
            {x.status === 'progress' && <div className="row gap"><Btn onClick={() => act.proDone(x.id)}>Mark as done</Btn><Btn kind="light" onClick={() => go('report', { sentId: x.id })}>Report an issue</Btn></div>}
            {x.status === 'closed' && <span className="chip ok">{x.rating ? `★ ${x.rating} · ${x.review}` : 'Done. Waiting for a rating'}</span>}
          </div>)) : <Empty title="Nothing here yet" text={msg} />}
      </div>
    </>
  )
}

/* ---------- forms ---------- */
export function Post({ params }) {
  const { act, back, s } = useApp()
  const pre = params.prefill || {}
  const [d, setD] = useState({ title: pre.title || '', detail: '', date: '', time: '', budget: '', cat: pre.cat || '', photo: '', forPro: pre.forPro || '' })
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value })
  return (
    <>
      <Header title="New request" onBack={back} />
      <div className="body pad">
        {pre.forPro && <div className="info">For {proById(pre.forPro)?.name}. They will be the first to reply.</div>}
        <Field label="What do you need done?" value={d.title} onChange={set('title')} placeholder="Makeup for Saturday" />
        <Area label="Details" value={d.detail} onChange={set('detail')} placeholder="Soft glam, at my place" />
        <div className="field"><span className="lbl">Date or deadline <em>(optional)</em></span><span className="note">Need it on a particular day, or done by a certain day? Add it here.</span>
          <div className="two"><input type="date" value={d.date} onChange={set('date')} /><input type="time" value={d.time} onChange={set('time')} /></div></div>
        <Field label="Your budget" hint="(optional)" value={d.budget} onChange={set('budget')} placeholder="₦15,000" inputMode="numeric" />
        <CategoryPicker value={d.cat} onChange={(c) => setD({ ...d, cat: c })} label="What kind of work is it?" dflt="Pick the one that fits best. We use this to show your request to the right people." />
        <PhotoBox value={d.photo} onChange={(p) => setD({ ...d, photo: p })} cat={d.cat} note="Tap to add an image of what you want or something similar, to guide the pro." />
      </div>
      <div className="foot"><Btn kind="orange" disabled={!d.title.trim() || !d.cat} onClick={() => act.postRequest({ ...d, date: d.date && new Date(d.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), time: d.time })}>Post request</Btn></div>
    </>
  )
}

export function NewOffer() {
  const { act, back } = useApp()
  const [d, setD] = useState({ title: '', price: '', time: '', cat: '', photo: '' })
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value })
  return (
    <>
      <Header title="Post an offer" onBack={back} />
      <div className="body pad">
        <Field label="What are you offering?" value={d.title} onChange={set('title')} placeholder="Floating shelves" />
        <Field label="Price" value={d.price} onChange={set('price')} placeholder="₦18,000" inputMode="numeric" />
        <Field label="How long does it take?" value={d.time} onChange={set('time')} placeholder="3 days" />
        <CategoryPicker value={d.cat} onChange={(c) => setD({ ...d, cat: c })} label="What kind of work is it?" dflt="Pick the one that fits best. We use this to show your offer to the right customers." />
        <PhotoBox value={d.photo} onChange={(p) => setD({ ...d, photo: p })} cat={d.cat} note="Add a photo of your work so customers can see it." />
      </div>
      <div className="foot"><Btn kind="orange" disabled={!d.title.trim() || !d.price.trim() || !d.cat} onClick={() => act.addListing({ title: d.title, price: d.price.startsWith('₦') ? d.price : '₦' + d.price, time: d.time || 'Ask me', cat: d.cat, img: d.photo || null })}>Post offer</Btn></div>
    </>
  )
}

export function SendOffer({ params }) {
  const { act, back } = useApp()
  const j = JOBS.find((x) => x.id === params.jobId)
  const [d, setD] = useState({ price: '', time: '', note: '' })
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value })
  return (
    <>
      <Header title="Send offer" onBack={back} />
      <div className="body pad">
        <div className="card"><Photo src={j.img} cat={!j.img ? j.cat : null} h={140} /><b>{j.title}</b><small>{j.who} · {j.area} · budget {j.budget}{whenOf(j) ? ' · needed ' + whenOf(j) : ''}</small></div>
        <Field label="Your price" value={d.price} onChange={set('price')} placeholder={j.budget} inputMode="numeric" />
        <Field label="How long will it take?" value={d.time} onChange={set('time')} placeholder="3 days" />
        <Area label="Note" hint="(optional)" value={d.note} onChange={set('note')} placeholder="Tell them why you are a good fit" />
      </div>
      <div className="foot"><Btn kind="orange" disabled={!d.price.trim()} onClick={() => act.sendOffer(j, { ...d, time: d.time || 'Ask me' })}>Send offer</Btn></div>
    </>
  )
}

/* ---------- offers → job → rating ---------- */
export function OffersList({ params }) {
  const { s, go, back, act } = useApp()
  const r = s.requests.find((x) => x.id === params.reqId)
  useEffect(() => { act.seeOffers(params.reqId) }, [r && r.offers.length]) // eslint-disable-line
  return (
    <>
      <Header title="Offers" onBack={back} />
      <p className="sub">Compare the offers you got for this request.</p>
      <div className="body">
        <div className="pad"><b>{r.title}</b><small className="muted block">{[r.budget, r.date].filter(Boolean).join(' · ') || r.cat}</small></div>
        {r.offers.length ? r.offers.map((o) => { const p = proById(o.proId); return (
          <div key={o.id} className="card">
            <div className="who"><Avatar src={p.av} name={p.name} /><span className="grow"><b>{p.name}</b><small>{p.trade} · ★ {p.rating} · {p.area}</small></span></div>
            <Photo src={p.ready[0]?.img || p.done[0]?.img} h={120} />
            <div className="row between"><b className="price">{naira(o.price)}</b><small>{o.time}</small></div>
            <div className="row gap"><Btn kind="light" onClick={() => act.openThread(p.id, p.name, p.av)}>Chat</Btn><Btn onClick={() => go('offerDetail', { reqId: r.id, offerId: o.id })}>Details</Btn></div>
          </div>) }) : <Empty title="No offers yet" text="Offers usually start coming in within a minute." />}
      </div>
    </>
  )
}
export function OfferDetail({ params }) {
  const { s, go, back, act } = useApp()
  const r = s.requests.find((x) => x.id === params.reqId)
  const o = r?.offers.find((x) => x.id === params.offerId)
  if (!o) return <><Header title="Offer" onBack={back} /><Empty title="Offer not found" text="It may have been removed." /></>
  const p = proById(o.proId)
  return (
    <>
      <Header title="Offer details" onBack={back} />
      <div className="body pad">
        <button className="who card" onClick={() => go('profile', { id: p.id })}><Avatar src={p.av} name={p.name} size={52} /><span className="grow"><b>{p.name}</b><small>{p.trade} · ★ {p.rating} · {p.jobs} jobs · {p.area}</small></span><Icon n="next" s={16} /></button>
        <div className="kv"><div><small>Price</small><b>{naira(o.price)}</b></div><div><small>Time</small><b>{o.time}</b></div><div><small>For</small><b>{r.title}</b></div></div>
        <div className="card"><small>Their note</small><p>{o.note}</p></div>
        <H2>Their work</H2>
        <div className="thumbs">{p.ready.concat(p.done).slice(0, 3).map((w, i) => <Photo key={i} src={w.img} h="sq" />)}</div>
      </div>
      <div className="foot"><Btn kind="light" onClick={() => act.openThread(p.id, p.name, p.av)}>Chat</Btn>{r.status === 'waiting' && <Btn kind="orange" onClick={() => act.acceptOffer(r.id, o.id)}>Accept</Btn>}</div>
    </>
  )
}
export function Job({ params }) {
  const { s, go, back, act } = useApp()
  const r = s.requests.find((x) => x.id === params.reqId)
  const o = r.offers.find((x) => x.id === r.accepted)
  const p = proById(o.proId)
  const asked = [r.date, r.time && clock(r.time)].filter(Boolean).join(', ')
  return (
    <>
      <Header title="Job" onBack={back} />
      <div className="body pad">
        <div className="card"><span className="chip ok">In progress</span><b>{r.title}</b></div>
        <div className="who card"><Avatar src={p.av} name={p.name} size={52} /><span className="grow"><b>{p.name}</b><small>{p.trade} · ★ {p.rating}</small></span><Btn kind="light" onClick={() => act.openThread(p.id, p.name, p.av)}>Chat</Btn></div>
        <div className="kv"><div><small>Agreed price</small><b>{naira(o.price)}</b></div><div><small>Agreed time</small><b>{o.time}</b></div></div>
        <div className="card"><small>What you asked for</small><p>{r.detail || 'No extra details added.'}</p>
          {(asked || r.budget) && <small>{[asked && 'You asked for ' + asked, r.budget && 'Budget ' + r.budget].filter(Boolean).join(' · ')}</small>}</div>
        {r.photo && <Photo src={r.photo} h="sq" />}
        <div className="card"><small>{p.name.split(' ')[0]}'s note</small><p>{o.note}</p></div>
        <p className="muted">When the work is finished, either of you can mark it as done.</p>
        <button className="link" onClick={() => go('report', { reqId: r.id })}>Report an issue</button>
      </div>
      <div className="foot"><Btn onClick={() => act.markDone(r.id)}>Mark as done</Btn></div>
    </>
  )
}
export function Booking({ params }) {
  const { s, act, back } = useApp()
  const b = (s.bookings || []).find((x) => x.id === params.id)
  if (!b) return <><Header title="Booking" onBack={back} /><Empty title="Booking not found" text="It may have been removed." /></>
  return (
    <>
      <Header title="Booking request" onBack={back} />
      <div className="body pad">
        <div className="who card"><Avatar name={b.customer} size={52} /><span className="grow"><b>{b.customer}</b><small>Wants to book your offer</small></span></div>
        <div className="kv"><div><small>Offer</small><b>{b.title}</b></div><div><small>Price</small><b>{naira(b.price)}</b></div><div><small>When</small><b>{b.when}</b></div></div>
        <div className="card"><small>Their message</small><p>{b.note}</p></div>
        <p className="muted">You can accept it, or chat first to agree the details.</p>
      </div>
      {b.status === 'new'
        ? <div className="foot"><Btn kind="light" onClick={() => act.declineBooking(b.id)}>Decline</Btn><Btn kind="orange" onClick={() => act.acceptBooking(b.id)}>Accept</Btn></div>
        : <div className="foot"><span className="muted">{b.status === 'accepted' ? 'You accepted this booking.' : 'You declined this booking.'}</span></div>}
    </>
  )
}
export function Rate({ params }) {
  const { s, act, reset } = useApp()
  const r = s.requests.find((x) => x.id === params.reqId)
  const o = r.offers.find((x) => x.id === r.accepted)
  const p = proById(o.proId)
  const [n, setN] = useState(0); const [t, setT] = useState('')
  return (
    <>
      <Header title="Rate the job" />
      <div className="body pad center">
        <Avatar src={p.av} name={p.name} size={72} /><b>How was {p.name}?</b>
        <div className="starpick">{[1, 2, 3, 4, 5].map((i) => <button key={i} onClick={() => setN(i)} style={{ color: i <= n ? '#B04A12' : '#D8D4CB' }}>★</button>)}</div>
        <Area label="Add a note" hint="(optional)" value={t} onChange={(e) => setT(e.target.value)} placeholder="What went well?" />
      </div>
      <div className="foot"><Btn kind="light" onClick={() => reset('requests', { tab: 'done' })}>Skip</Btn><Btn kind="orange" disabled={!n} onClick={() => act.rate(r.id, n, t)}>Submit</Btn></div>
    </>
  )
}
export function Report({ params }) {
  const { act, back } = useApp()
  const [why, setWhy] = useState(''); const [t, setT] = useState('')
  return (
    <>
      <Header title="Report an issue" onBack={back} />
      <div className="body pad">
        <div className="pills">{REASONS.map((r) => <button key={r} className={'pill' + (why === r ? ' on' : '')} onClick={() => setWhy(r)}>{r}</button>)}</div>
        <Area label="Tell us more" hint="(optional)" value={t} onChange={(e) => setT(e.target.value)} placeholder="What happened?" />
      </div>
      <div className="foot"><Btn disabled={!why} onClick={() => (params.sentId ? act.reportSent(params.sentId, why, t) : act.report(params.reqId, why, t))}>Send report</Btn></div>
    </>
  )
}
export function EndAsk({ params }) {
  const { act, reset } = useApp()
  const keep = () => reset(params.sentId ? 'offers' : 'requests', params.sentId ? {} : { tab: 'progress' })
  return (
    <>
      <Header title="Report sent" />
      <div className="body pad center" style={{ justifyContent: 'center' }}>
        <b style={{ fontSize: 18 }}>Do you want to end the work?</b>
        <p className="muted">We will look into it. You can keep going and sort it out with them, or end it now. Rating is optional.</p>
      </div>
      <div className="foot"><Btn kind="light" onClick={keep}>Keep going</Btn><Btn kind="orange" onClick={() => (params.sentId ? (act.proDone(params.sentId), reset('offers', {})) : act.endWork(params.reqId))}>End the work</Btn></div>
    </>
  )
}
export function DoneDetail({ params }) {
  const { s, back, go, act } = useApp()
  const r = s.requests.find((x) => x.id === params.reqId)
  const o = r.offers.find((x) => x.id === r.accepted); const p = o && proById(o.proId)
  return (
    <>
      <Header title="Completed job" onBack={back} />
      <div className="body pad">
        <Photo src={r.photo} cat={r.cat} h={160} />
        <b>{r.title}</b>
        {p && <button className="who card" onClick={() => go('profile', { id: p.id })}><Avatar src={p.av} name={p.name} /><span className="grow"><b>{p.name}</b><small>{p.trade}</small></span><Icon n="next" s={16} /></button>}
        <div className="kv"><div><small>Date</small><b>{new Date(r.doneAt || r.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</b></div><div><small>Price</small><b>{o ? naira(o.price) : '-'}</b></div><div><small>Your rating</small><b>{r.rating ? '★ ' + r.rating : '-'}</b></div></div>
        {r.review && <div className="card"><small>Your note</small><p>{r.review}</p></div>}
      </div>
      <div className="foot"><Btn kind="orange" onClick={() => act.repeatRequest(r)}>Request again</Btn></div>
    </>
  )
}

/* ---------- pro profile (customer view) ---------- */
export function Profile({ params }) {
  const { act, back, go } = useApp()
  const p = proById(params.id)
  const [tab, setTab] = useState('ready')
  return (
    <>
      <Header title="Profile" onBack={back} />
      <div className="body">
        <div className="pad phead">
          <div className="who"><Avatar src={p.av} name={p.name} size={76} /><span className="grow"><b style={{ fontSize: 18 }}>{p.name}</b><small>{p.trade} · {p.area}</small><small className="ok">ID checked</small></span>
            <button className="ib" aria-label="Chat" onClick={() => act.openThread(p.id, p.name, p.av)}><Icon n="chat" s={18} /></button></div>
          <div className="stats"><div><b>★ {p.rating}</b><small>{p.reviews.length + 24} reviews</small></div><div><b>{p.jobs}</b><small>Jobs done</small></div><div><b>{p.area.split(',')[0]}</b><small>Area</small></div></div>
          <p>{p.bio}</p>
        </div>
        <Tabs items={[['ready', 'Ready to book'], ['done', 'Recently done'], ['reviews', 'Reviews']]} value={tab} onChange={setTab} />
        {tab === 'ready' && <Grid items={p.ready.map((l) => ({ ...l, meta: `${l.price} · ${l.time}` }))} onOpen={(l) => go('post', { prefill: { title: l.title, cat: p.cat, forPro: p.id } })} />}
        {tab === 'done' && <Grid items={p.done.map((l, i) => ({ id: 'd' + i, ...l, meta: `✓ Verified by client · ★ ${l.rate}` }))} onOpen={() => {}} />}
        {tab === 'reviews' && p.reviews.map((r, i) => <div key={i} className="card"><div className="row between"><b>{r.who}</b><Stars n={r.rate} /></div><small>{r.job}</small><p>{r.text}</p></div>)}
      </div>
    </>
  )
}

/* ---------- chat + notifications ---------- */
export function Chats() {
  const { s, act, back } = useApp()
  const keys = Object.keys(s.threads)
  return (
    <>
      <Header title="Chats" onBack={back} />
      <div className="body">
        {keys.length ? keys.map((k) => { const t = s.threads[k]; const m = t.msgs[t.msgs.length - 1]; return (
          <button key={k} className="prorow" onClick={() => act.openThread(k, t.name, t.av)}><div className="who"><Avatar src={t.av} name={t.name} /><span><b>{t.name}</b><small>{m ? m.text : 'Say hello'}</small></span></div></button>) })
          : <Empty title="No chats yet" text="When you message someone, the conversation shows up here." />}
      </div>
    </>
  )
}
export function Chat({ params }) {
  const { s, act, back } = useApp()
  const t = s.threads[params.key]
  const [m, setM] = useState('')
  const end = React.useRef()
  useEffect(() => { end.current?.scrollIntoView() }, [t?.msgs.length])
  if (!t) return null
  const submit = (e) => { e.preventDefault(); if (m.trim()) { act.send(params.key, m.trim()); setM('') } }
  return (
    <>
      <Header title={t.name} onBack={back} />
      <div className="body chat">
        {t.msgs.length === 0 && <p className="muted center">Say hello to {first(t.name)}. Agree on the details here.</p>}
        {t.msgs.map((x, i) => <div key={i} className={'bubble' + (x.me ? ' me' : '')}>{x.text}</div>)}<div ref={end} />
      </div>
      <form className="foot" onSubmit={submit}><input className="msg" value={m} onChange={(e) => setM(e.target.value)} placeholder="Message" /><Btn kind="dark" type="submit">Send</Btn></form>
    </>
  )
}
export function Notifs() {
  const { s, go, back, act } = useApp()
  const list = s.notifs.filter((n) => n.role === s.view)
  useEffect(() => { act.markRead() }, []) // eslint-disable-line
  return (
    <>
      <Header title="Notifications" onBack={back} />
      <div className="body">
        {list.length ? list.map((n) => <button key={n.id} className="prorow" onClick={() => go(...n.go)}><div className="who"><span className="av ini" style={{ width: 40, height: 40 }}><Icon n="bell" s={16} /></span><span><b>{n.text}</b><small>{n.sub}</small></span></div></button>)
          : <Empty title="Nothing yet" text={s.view === 'pro' ? 'You will hear here when an offer is accepted or a new job matches.' : 'Offers on your requests show up here, one by one.'} />}
      </div>
    </>
  )
}

/* ---------- settings ---------- */
export function Settings() {
  const { s, act, go, back } = useApp()
  const u = s.user
  const [f, setF] = useState({ name: u.name, phone: u.phone, area: u.area })
  const [edit, setEdit] = useState(false)
  const [help, setHelp] = useState(false)
  const cats = u.pro?.cats || []
  return (
    <>
      <Header title="Settings" onBack={back} />
      <div className="body">
        <button className="srow" onClick={() => setEdit(!edit)}><span><b>Edit profile</b><small>Name, phone, area</small></span><Icon n="next" s={16} /></button>
        {edit && <div className="pad"><Field label="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><Field label="Phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /><Field label="Area" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} /><Btn kind="dark" onClick={() => { act.updateUser(f); setEdit(false); act.toast('Saved') }}>Save</Btn></div>}
        {s.view === 'pro' && <div className="pad sblock">
          <CategoryPicker single={false} value={cats} onChange={(c) => act.setPro({ cats: c })} label="Jobs I can do" dflt={cats.length >= 3 ? `${cats.length} picked. You will see more jobs.` : `Pick at least 3. We use this to show you the right requests. (${cats.length} of 3)`} />
        </div>}
        {s.view === 'customer' && <div className="pad sblock">
          <CategoryPicker single={false} value={s.interests} onChange={act.setInterests} label="Show me more of" dflt="You will still see everything. These come first on Home and Explore." />
        </div>}
        {s.view === 'pro' && <button className="srow" onClick={() => act.setPro({ doneFirst: !u.pro?.doneFirst })}><span><b>Show recently done first</b><small>On your profile, before Ready to book</small></span><span className={'sw' + (u.pro?.doneFirst ? ' on' : '')}><i /></span></button>}
        <button className="srow" onClick={() => setHelp(!help)}><span><b>Help and safety</b><small>Report a problem</small></span><Icon n="next" s={16} /></button>
        {help && <p className="pad muted">Meet in public places when you can, agree on price and time in the chat, and use Report an issue on any job if something goes wrong.</p>}
        <button className="logout" onClick={() => { if (window.confirm('Log out? This clears everything saved on this device.')) act.logout() }}>Log out</button>
      </div>
    </>
  )
}
