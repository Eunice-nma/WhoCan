/* Chats and notifications. */
import React, { useEffect, useState } from 'react'
import { useApp } from '../store.jsx'
import { Icon, Btn, Avatar, Empty, Header } from '../ui.jsx'
import { first } from './shared.jsx'

export function Chats() {
  const { s, act, back } = useApp()
  const keys = Object.keys(s.threads)
  return (
    <>
      <Header title="Chats" onBack={back} />
      <div className="body">
        {keys.length ? (
          keys.map((k) => {
            const t = s.threads[k]
            const m = t.msgs[t.msgs.length - 1]
            return (
              <button key={k} className="prorow" onClick={() => act.openThread(k, t.name, t.av)}>
                <div className="who">
                  <Avatar src={t.av} name={t.name} />
                  <span>
                    <b>{t.name}</b>
                    <small>{m ? m.text : 'Say hello'}</small>
                  </span>
                </div>
              </button>
            )
          })
        ) : (
          <Empty title="No chats yet" text="When you message someone, the conversation shows up here." />
        )}
      </div>
    </>
  )
}

export function Chat({ params }) {
  const { s, act, back } = useApp()
  const t = s.threads[params.key]
  const [m, setM] = useState('')
  const end = React.useRef()
  useEffect(() => {
    end.current?.scrollIntoView()
  }, [t?.msgs.length])
  if (!t) return null
  const submit = (e) => {
    e.preventDefault()
    if (m.trim()) {
      act.send(params.key, m.trim())
      setM('')
    }
  }
  return (
    <>
      <Header title={t.name} onBack={back} />
      <div className="body chat">
        {t.msgs.length === 0 && (
          <p className="muted center">Say hello to {first(t.name)}. Agree on the details here.</p>
        )}
        {t.msgs.map((x, i) => (
          <div key={i} className={'bubble' + (x.me ? ' me' : '')}>
            {x.text}
          </div>
        ))}
        <div ref={end} />
      </div>
      <form className="foot" onSubmit={submit}>
        <input className="msg" value={m} onChange={(e) => setM(e.target.value)} placeholder="Message" />
        <Btn kind="dark" type="submit">
          Send
        </Btn>
      </form>
    </>
  )
}

export function Notifs() {
  const { s, go, back, act } = useApp()
  const list = s.notifs.filter((n) => n.role === s.view)
  useEffect(() => {
    act.markRead()
  }, []) // eslint-disable-line
  return (
    <>
      <Header title="Notifications" onBack={back} />
      <div className="body">
        {list.length ? (
          list.map((n) => (
            <button key={n.id} className="prorow" onClick={() => go(...n.go)}>
              <div className="who">
                <span className="av ini" style={{ width: 40, height: 40 }}>
                  <Icon n="bell" s={16} />
                </span>
                <span>
                  <b>{n.text}</b>
                  <small>{n.sub}</small>
                </span>
              </div>
            </button>
          ))
        ) : (
          <Empty
            title="Nothing yet"
            text={
              s.view === 'pro'
                ? 'You will hear here when an offer is accepted or a new job matches.'
                : 'Offers on your requests show up here, one by one.'
            }
          />
        )}
      </div>
    </>
  )
}
