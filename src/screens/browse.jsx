/* Home, Explore and pro profiles (what customers browse). */
import React, { useState } from 'react'
import { useApp, proById, naira } from '../store.jsx'
import { PROS } from '../data.js'
import { CATEGORIES } from '../illustrations.js'
import { Icon, Stars, Photo, Avatar, Empty, Tabs, H2, Header } from '../ui.jsx'
import { first, ALL_LISTINGS, byInterest, TopTabs, Grid, Ask } from './shared.jsx'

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
              <span className="avs">
                {ps.slice(0, 2).map((p) => (
                  <Avatar key={p.id} src={p.av} name={p.name} size={30} />
                ))}
              </span>
              <span className="grow">
                <b>
                  {n} new offer{n > 1 ? 's' : ''} · {r.title}
                </b>
                <small className="ac">From {naira(low)}</small>
              </span>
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
              <span className="starrow">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button key={i} aria-label={i + ' stars'} onClick={() => act.rateQuick(r.id, i)}>
                    ☆
                  </button>
                ))}
              </span>
            </div>
          )
        })}
        <H2>You might like</H2>
        <Grid
          items={byInterest(ALL_LISTINGS, s.interests).map((l) => ({
            ...l,
            cat: l.pro.cat,
            meta: `${l.price} · ${l.pro.name}`,
          }))}
          onOpen={(l) => {
            act.touch(l.pro.id)
            go('post', {
              prefill: { title: l.title, cat: l.pro.cat, forPro: l.pro.id, budget: l.price, note: l.note },
            })
          }}
        />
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
  const works = byInterest(ALL_LISTINGS, s.interests).filter(
    (l) =>
      (cat === 'All' || l.cat === cat || (l.pro && l.pro.cat === cat)) &&
      has(l.title, l.pro && l.pro.name, l.cat),
  )
  const pros = byInterest(PROS, s.interests).filter(
    (p) => (cat === 'All' || p.cat === cat) && has(p.name, p.trade, p.cat, p.area),
  )
  return (
    <>
      <TopTabs title="Explore" />
      <div className="pad">
        <input
          className="search"
          aria-label="Search"
          placeholder="Search a service or pro"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <div className="chips">
        {['All'].concat(CATEGORIES).map((c) => (
          <button key={c} className={'pill' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <Tabs
        items={[
          ['work', 'Ready to book'],
          ['pros', 'Pros'],
        ]}
        value={tab}
        onChange={setTab}
      />
      <div className="body">
        {tab === 'work' ? (
          works.length ? (
            <Grid
              items={works.map((l) => ({ ...l, meta: `${l.price} · ${l.pro.name}` }))}
              onOpen={(l) => {
                act.touch(l.pro.id)
                go('post', {
                  prefill: {
                    title: l.title,
                    cat: l.pro.cat,
                    forPro: l.pro.id,
                    budget: l.price,
                    note: l.note,
                  },
                })
              }}
            />
          ) : (
            <Empty title="Nothing here yet" text="Try another category." />
          )
        ) : pros.length ? (
          pros.map((p) => (
            <button
              key={p.id}
              className="prorow"
              onClick={() => {
                act.touch(p.id)
                go('profile', { id: p.id })
              }}
            >
              <div className="who">
                <Avatar src={p.av} name={p.name} />
                <span>
                  <b>{p.name}</b>
                  <small>
                    {p.trade} · ★ {p.rating} · {p.area}
                  </small>
                </span>
              </div>
              <div className="thumbs">
                {p.ready
                  .concat(p.done)
                  .slice(0, 3)
                  .map((w, i) => (
                    <Photo key={i} src={w.img} h={92} />
                  ))}
              </div>
            </button>
          ))
        ) : (
          <Empty title="No pros here yet" text="Try another category." />
        )}
      </div>
    </>
  )
}

export function Profile({ params }) {
  const { act, back, go } = useApp()
  const p = proById(params.id)
  const [tab, setTab] = useState('ready')
  return (
    <>
      <Header title="Profile" onBack={back} />
      <div className="body">
        <div className="pad phead">
          <div className="who">
            <Avatar src={p.av} name={p.name} size={76} />
            <span className="grow">
              <b style={{ fontSize: 18 }}>{p.name}</b>
              <small>
                {p.trade} · {p.area}
              </small>
              <small className="ok">ID checked</small>
            </span>
            <button className="ib" aria-label="Chat" onClick={() => act.openThread(p.id, p.name, p.av)}>
              <Icon n="chat" s={18} />
            </button>
          </div>
          <div className="stats">
            <div>
              <b>★ {p.rating}</b>
              <small>{p.reviews.length + 24} reviews</small>
            </div>
            <div>
              <b>{p.jobs}</b>
              <small>Jobs done</small>
            </div>
            <div>
              <b>{p.area.split(',')[0]}</b>
              <small>Area</small>
            </div>
          </div>
          <p>{p.bio}</p>
        </div>
        <Tabs
          items={[
            ['ready', 'Ready to book'],
            ['done', 'Recently done'],
            ['reviews', 'Reviews'],
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'ready' && (
          <Grid
            items={p.ready.map((l) => ({ ...l, meta: `${l.price} · ${l.time}` }))}
            onOpen={(l) =>
              go('post', {
                prefill: { title: l.title, cat: p.cat, forPro: p.id, budget: l.price, note: l.note },
              })
            }
          />
        )}
        {tab === 'done' && (
          <Grid
            items={p.done.map((l, i) => ({ id: 'd' + i, ...l, meta: `✓ Verified by client · ★ ${l.rate}` }))}
            onOpen={() => {}}
          />
        )}
        {tab === 'reviews' &&
          p.reviews.map((r, i) => (
            <div key={i} className="card">
              <div className="row between">
                <b>{r.who}</b>
                <Stars n={r.rate} />
              </div>
              <small>{r.job}</small>
              <p>{r.text}</p>
            </div>
          ))}
      </div>
    </>
  )
}
