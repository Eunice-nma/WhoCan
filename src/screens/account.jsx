/* The Me page and Settings. */
import React, { useState } from 'react'
import { useApp, proById } from '../store.jsx'

import { Icon, Btn, Avatar, Field, CategoryPicker, Empty, Tabs, H2, Header, IconBtn } from '../ui.jsx'
import { first, Grid, Tile } from './shared.jsx'

export function Me({ params }) {
  const { s, go, act, reset } = useApp()
  const isPro = s.view === 'pro'
  const u = s.user
  const done = s.requests.filter((r) => r.status === 'done')
  const open = s.requests.filter((r) => r.status !== 'done')
  const sentActive = s.sent.filter((x) => x.status === 'waiting')
  const doneFirst = !!s.user.pro?.doneFirst
  const [tab, setTab] = useState(params.tab || (doneFirst ? 'done' : 'ready'))
  const mine = s.listings,
    closed = s.sent.filter((x) => x.status === 'closed')
  const rated = done.filter((r) => r.rating).length
  const recent = s.recent.map(proById).filter(Boolean)
  return (
    <>
      <div className="bar">
        <IconBtn
          n="bell"
          dot={s.notifs.some((n) => n.role === s.view && !n.read)}
          onClick={() => go('notifs')}
          label="Notifications"
        />
        <h1>Me</h1>
        <div className="right">
          <IconBtn n="chat" onClick={() => go('chats')} label="Chats" />
          <IconBtn n="gear" onClick={() => go('settings')} label="Settings" />
        </div>
      </div>
      <div className="body">
        <div className="hero">
          <Avatar name={u.name} size={64} />
          <div className="grow">
            <b>{u.name}</b>
            <small>{isPro ? `${u.pro?.trade || 'Pro'} · ${u.area}` : u.area}</small>
            {isPro && <small className="ok">ID not yet checked</small>}
          </div>
        </div>
        <div className="stats">
          {(isPro
            ? [
                ['New', 'Rating'],
                [closed.length, 'Jobs done'],
                [s.sent.filter((x) => x.status === 'progress').length, 'In progress'],
              ]
            : [
                [open.length, 'Open requests'],
                [done.length, 'Jobs done'],
                [rated, 'Pros rated'],
              ]
          ).map(([a, b]) => (
            <div key={b}>
              <b>{a}</b>
              <small>{b}</small>
            </div>
          ))}
        </div>
        {isPro ? (
          <>
            <Tile
              title="Requests I posted"
              sub={open[0] ? open[0].title : 'Need something done? Post a request'}
              badge={open.length ? String(open.length) : ''}
              onClick={() => go(open.length ? 'requests' : 'post')}
            />
            <Tile
              title="My offers"
              sub="Offers you have sent"
              badge={sentActive.length ? `${sentActive.length} waiting` : ''}
              onClick={() => go('offers')}
            />
            <Tabs
              items={
                doneFirst
                  ? [
                      ['done', 'Recently done'],
                      ['ready', 'Ready to book'],
                    ]
                  : [
                      ['ready', 'Ready to book'],
                      ['done', 'Recently done'],
                    ]
              }
              value={tab}
              onChange={setTab}
            />
            {tab === 'ready' &&
              (mine.length ? (
                <Grid items={mine.map((l) => ({ ...l, meta: `${l.price} · ${l.time}` }))} onOpen={() => {}} />
              ) : (
                <Empty
                  title="Nothing to book yet"
                  text="Post what you offer, with a price and how long it takes, so people can book you straight away."
                  action={
                    <Btn kind="orange" onClick={() => go('newOffer')}>
                      Post an offer
                    </Btn>
                  }
                />
              ))}
            {tab === 'done' &&
              (closed.length ? (
                <Grid
                  items={closed.map((x) => ({
                    id: x.id,
                    title: x.title,
                    cat: x.cat,
                    img: x.img,
                    meta: x.rating ? `✓ Verified by client · ★ ${x.rating}` : 'Waiting for client to confirm',
                  }))}
                  onOpen={() => {}}
                />
              ) : (
                <Empty
                  title="No finished jobs yet"
                  text="Jobs you complete show up here with their ratings."
                />
              ))}
          </>
        ) : (
          <>
            <Tile
              title="My requests"
              sub={open[0] ? `${open[0].title}` : 'Nothing posted yet'}
              badge={open.length ? String(open.length) : ''}
              onClick={() => go('requests')}
            />
            <H2>Recently interacted with</H2>
            {recent.length ? (
              <div className="hrow">
                {recent.map((p) => (
                  <button key={p.id} className="mini" onClick={() => go('profile', { id: p.id })}>
                    <Avatar src={p.av} name={p.name} size={52} />
                    <small>{first(p.name)}</small>
                  </button>
                ))}
              </div>
            ) : (
              <Empty
                art="chat"
                title="No one yet"
                text="Pros you chat with or look at will show up here, so you can find them again fast."
                action={
                  <Btn kind="light" onClick={() => reset('explore')}>
                    Browse pros
                  </Btn>
                }
              />
            )}
            <H2>Recently completed</H2>
            {done.length ? (
              <Grid
                items={done.map((r) => ({
                  id: r.id,
                  title: r.title,
                  cat: r.cat,
                  img: r.photo,
                  meta: r.rating ? `★ ${r.rating}` : 'Done',
                }))}
                onOpen={(it) => go('doneDetail', { reqId: it.id })}
              />
            ) : (
              <Empty
                art="list"
                title="Nothing finished yet"
                text="When a job is marked done, it shows up here and you can request it again in one tap."
                action={
                  <Btn kind="orange" onClick={() => go('post')}>
                    Post a request
                  </Btn>
                }
              />
            )}
            {!u.roles.includes('pro') ? (
              <button className="link" onClick={() => go('becomePro')}>
                Got a skill? Tap to offer services
              </button>
            ) : (
              <button className="link" onClick={() => act.switchView('pro')}>
                Got a skill? Switch to offering services
              </button>
            )}
          </>
        )}
      </div>
    </>
  )
}

export function Settings() {
  const { s, act, back } = useApp()
  const u = s.user
  const [f, setF] = useState({ name: u.name, phone: u.phone, area: u.area })
  const [edit, setEdit] = useState(false)
  const [help, setHelp] = useState(false)
  const cats = u.pro?.cats || []
  return (
    <>
      <Header title="Settings" onBack={back} />
      <div className="body">
        <button className="srow" onClick={() => setEdit(!edit)}>
          <span>
            <b>Edit profile</b>
            <small>Name, phone, area</small>
          </span>
          <Icon n="next" s={16} />
        </button>
        {edit && (
          <div className="pad">
            <Field label="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <Field label="Phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            <Field label="Area" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} />
            <Btn
              kind="dark"
              onClick={() => {
                act.updateUser(f)
                setEdit(false)
                act.toast('Saved')
              }}
            >
              Save
            </Btn>
          </div>
        )}
        {s.view === 'pro' && (
          <div className="pad sblock">
            <CategoryPicker
              single={false}
              value={cats}
              onChange={(c) => act.setPro({ cats: c })}
              label="Jobs I can do"
              dflt={
                cats.length >= 3
                  ? `${cats.length} picked. You will see more jobs.`
                  : `Pick at least 3. We use this to show you the right requests. (${cats.length} of 3)`
              }
            />
          </div>
        )}
        {s.view === 'customer' && (
          <div className="pad sblock">
            <CategoryPicker
              single={false}
              value={s.interests}
              onChange={act.setInterests}
              label="Show me more of"
              dflt="You will still see everything. These come first on Home and Explore."
            />
          </div>
        )}
        {s.view === 'pro' && (
          <button className="srow" onClick={() => act.setPro({ doneFirst: !u.pro?.doneFirst })}>
            <span>
              <b>Show recently done first</b>
              <small>On your profile, before Ready to book</small>
            </span>
            <span className={'sw' + (u.pro?.doneFirst ? ' on' : '')}>
              <i />
            </span>
          </button>
        )}
        <button className="srow" onClick={() => setHelp(!help)}>
          <span>
            <b>Help and safety</b>
            <small>Report a problem</small>
          </span>
          <Icon n="next" s={16} />
        </button>
        {help && (
          <p className="pad muted">
            Meet in public places when you can, agree on price and time in the chat, and use Report an issue
            on any job if something goes wrong.
          </p>
        )}
        <button
          className="logout"
          onClick={() => {
            if (window.confirm('Log out? This clears everything saved on this device.')) act.logout()
          }}
        >
          Log out
        </button>
      </div>
    </>
  )
}
