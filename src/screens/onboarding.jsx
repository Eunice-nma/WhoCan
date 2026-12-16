/* Welcome, sign up and becoming a pro. */
import React, { useState } from 'react'
import { useApp } from '../store.jsx'
import { Btn, Field, CategoryPicker, PhotoBox, Header } from '../ui.jsx'
import { Tile } from './shared.jsx'

const DOTS = [
  [44, 48],
  [49, 37],
  [59, 31],
  [70, 34],
  [77, 43],
  [74, 54],
  [66, 62],
  [60, 72],
]

export function Welcome() {
  const { go } = useApp()
  return (
    <div className="welcome">
      <svg viewBox="0 0 120 120" width="150" height="150" aria-label="WhoCan">
        {DOTS.map(([x, y], i) => (
          <circle
            key={i}
            className="dotp"
            cx={x}
            cy={y}
            r="6"
            fill="#1C1C1A"
            style={{ animationDelay: i * 0.13 + 's' }}
          />
        ))}
        <circle
          className="dotp last"
          cx="60"
          cy="92"
          r="8"
          fill="#B04A12"
          style={{ animationDelay: '1.5s' }}
        />
      </svg>
      <h1>
        Who<span style={{ color: '#B04A12' }}>Can</span>
      </h1>
      <p>Find someone who can.</p>
      <div className="stack">
        <Btn kind="orange" onClick={() => go('signup')}>
          Get started
        </Btn>
        <Btn kind="light" onClick={() => go('signin')}>
          I already have an account
        </Btn>
      </div>
    </div>
  )
}

export function SignIn() {
  const { act, back } = useApp()
  return (
    <>
      <Header title="Sign in" onBack={back} />
      <div className="body pad">
        <p className="muted">Pick an account to go in with. Both start clean, with nothing in them yet.</p>
        <Tile
          title="Sign in as a customer"
          sub="Post requests and book pros"
          onClick={() => act.signIn('customer')}
        />
        <Tile title="Sign in as a pro" sub="Send offers and get booked" onClick={() => act.signIn('pro')} />
      </div>
    </>
  )
}

export function Signup() {
  const { act, back } = useApp()
  const [role, setRole] = useState(null)
  const [f, setF] = useState({ name: '', phone: '', area: '', trade: '' })
  const [cats, setCats] = useState(['Other'])
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const ok = f.name.trim() && f.area.trim() && (role !== 'pro' || (f.trade.trim() && cats.length))
  if (!role)
    return (
      <>
        <Header title="Create your account" onBack={back} />
        <div className="body pad">
          <p className="lead">How do you want to start? You can add the other side later.</p>
          <button className="choice" onClick={() => setRole('customer')}>
            <b>I need something done</b>
            <span>Post a job and get offers from people nearby.</span>
          </button>
          <button className="choice" onClick={() => setRole('pro')}>
            <b>I offer a service</b>
            <span>See jobs that match your skills and send offers.</span>
          </button>
        </div>
      </>
    )
  return (
    <>
      <Header
        title={role === 'pro' ? 'Set up your profile' : 'Create your account'}
        onBack={() => setRole(null)}
      />
      <div className="body pad">
        <Field label="Your name" value={f.name} onChange={set('name')} placeholder="Nma" />
        <Field
          label="Phone number"
          value={f.phone}
          onChange={set('phone')}
          placeholder="080..."
          inputMode="tel"
        />
        <Field
          label="Where are you?"
          value={f.area}
          onChange={set('area')}
          placeholder="Your area, e.g. Lekki, Lagos"
        />
        {role === 'pro' && (
          <>
            <Field label="What do you do?" value={f.trade} onChange={set('trade')} placeholder="Carpenter" />
            <CategoryPicker
              single={false}
              value={cats}
              onChange={setCats}
              label="Jobs I can do"
              dflt={
                cats.length >= 3
                  ? `${cats.length} picked. You will see more jobs.`
                  : `Pick at least 3. We use this to show you the right requests, so you still see jobs when your trade is quiet. (${cats.length} of 3)`
              }
            />
          </>
        )}
      </div>
      <div className="foot">
        <Btn
          kind={role === 'pro' ? 'orange' : 'dark'}
          disabled={!ok}
          onClick={() => act.signUp({ ...f, role, cats })}
        >
          {role === 'pro' ? 'Start getting requests' : 'Continue'}
        </Btn>
      </div>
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
        <Field
          label="What do you do?"
          value={trade}
          onChange={(e) => setTrade(e.target.value)}
          placeholder="Carpenter"
        />
        <Field
          label="Where do you work?"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="Your area, e.g. Lekki"
        />
        <CategoryPicker
          single={false}
          value={cats}
          onChange={setCats}
          label="Jobs I can do"
          dflt={
            cats.length >= 3
              ? `${cats.length} picked. You will see more jobs.`
              : `Pick at least 3. We use this to show you the right requests, so you still see jobs when your trade is quiet. (${cats.length} of 3)`
          }
        />
        <button
          className="btn light"
          style={{ minHeight: 52, borderRadius: 12 }}
          onClick={() => setIdOk(!idOk)}
        >
          {idOk ? 'ID added ✓' : 'Upload an ID for verification'}
        </button>
        <PhotoBox value={photo} onChange={setPhoto} note="Add photos of your work" />
      </div>
      <div className="foot">
        <Btn
          kind="orange"
          disabled={!trade.trim() || !cats.length}
          onClick={() => act.becomePro({ trade, cats, area, photo })}
        >
          Start getting requests
        </Btn>
      </div>
    </>
  )
}
