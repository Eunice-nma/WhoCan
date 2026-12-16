/* A customer request from posting, to offers, to the finished job, rating and reports. */
import React, { useEffect, useState } from 'react'
import { useApp, proById, naira, clock } from '../store.jsx'
import { REASONS } from '../data.js'
import {
  Icon,
  Btn,
  Photo,
  Avatar,
  Stars,
  Field,
  Area,
  CategoryPicker,
  PhotoBox,
  Empty,
  Tabs,
  H2,
  Header,
} from '../ui.jsx'
import { TopTabs } from './shared.jsx'

function ReqCard({ r }) {
  const { go, act } = useApp()
  const pro = r.accepted ? proById(r.offers.find((o) => o.id === r.accepted)?.proId) : null
  return (
    <div className="card">
      <button
        className="row reqtop"
        onClick={() =>
          r.status === 'progress'
            ? go('job', { reqId: r.id })
            : r.status === 'done'
              ? go('doneDetail', { reqId: r.id })
              : null
        }
      >
        <Photo src={r.photo} cat={r.cat} h={64} style={{ width: 64, borderRadius: 10 }} />
        <div className="grow">
          <b>{r.title}</b>
          <small>
            {r.status === 'progress' && pro
              ? `${pro.name} · in progress`
              : r.status === 'done'
                ? `Done${r.rating ? ' · ★ ' + r.rating : ''}`
                : [r.budget, [r.date, r.time && clock(r.time)].filter(Boolean).join(', ')]
                    .filter(Boolean)
                    .join(' · ') || r.cat}
          </small>
        </div>
        {(r.status === 'progress' || r.status === 'done') && <Icon n="next" s={16} />}
      </button>
      {r.status === 'waiting' &&
        (r.offers.length ? (
          <Btn onClick={() => go('offersList', { reqId: r.id })}>
            See {r.offers.length} offer{r.offers.length > 1 ? 's' : ''}
          </Btn>
        ) : (
          <span className="chip">No offers yet</span>
        ))}
      {r.status === 'progress' && (
        <div className="row gap">
          <Btn onClick={() => act.markDone(r.id)}>Mark as done</Btn>
          <Btn kind="light" onClick={() => go('report', { reqId: r.id })}>
            Report an issue
          </Btn>
        </div>
      )}
      {r.status === 'done' && (
        <div className="row gap">
          <Btn kind="light" onClick={() => go('doneDetail', { reqId: r.id })}>
            Details
          </Btn>
          <Btn kind="orange" onClick={() => act.repeatRequest(r)}>
            Request again
          </Btn>
        </div>
      )}
    </div>
  )
}

export function Requests({ params }) {
  const { s, go } = useApp()
  const [tab, setTab] = useState(params.tab || 'waiting')
  const list = s.requests.filter((r) => r.status === tab)
  const msg = {
    waiting: ['Nothing waiting', 'Post a request and the offers will show up here.'],
    progress: ['No jobs in progress', 'When you accept an offer, the job shows up here.'],
    done: ['No finished jobs yet', 'Jobs you have completed and rated will show up here.'],
  }[tab]
  return (
    <>
      <TopTabs title="Requests" />
      <p className="sub">Track your accepted offers.</p>
      <Tabs
        items={[
          ['waiting', 'Waiting'],
          ['progress', 'In progress'],
          ['done', 'Done'],
        ]}
        value={tab}
        onChange={setTab}
      />
      <div className="body">
        {list.length ? (
          list.map((r) => <ReqCard key={r.id} r={r} />)
        ) : (
          <Empty
            title={msg[0]}
            text={msg[1]}
            action={
              tab === 'waiting' ? (
                <Btn kind="orange" onClick={() => go('post')}>
                  Post a request
                </Btn>
              ) : null
            }
          />
        )}
      </div>
    </>
  )
}

export function Post({ params }) {
  const { act, back, go } = useApp()
  const pre = params.prefill || {}
  const [d, setD] = useState({
    title: pre.title || '',
    detail: '',
    date: '',
    time: '',
    budget: pre.budget || '',
    cat: pre.cat || '',
    photo: '',
    forPro: pre.forPro || '',
  })
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value })
  return (
    <>
      <Header title="New request" onBack={back} />
      <div className="body pad">
        {pre.forPro && (
          <button className="forpro" onClick={() => go('profile', { id: pre.forPro })}>
            <Avatar src={proById(pre.forPro)?.av} name={proById(pre.forPro)?.name} size={40} />
            <span>
              <small>Request for</small>
              <b>{proById(pre.forPro)?.name}</b>
              <small>They will be the first to reply.</small>
            </span>
            <Icon n="next" />
          </button>
        )}
        {pre.note && (
          <div className="info">
            <b>Note from {proById(pre.forPro)?.name}</b>
            <br />
            {pre.note}
          </div>
        )}
        <Field
          label="What do you need done?"
          value={d.title}
          onChange={set('title')}
          placeholder="Makeup for Saturday"
        />
        <Area
          label="Details"
          value={d.detail}
          onChange={set('detail')}
          placeholder="Soft glam, at my place"
        />
        <div className="field">
          <span className="lbl">
            Date or deadline <em>(optional)</em>
          </span>
          <span className="note">Need it on a particular day, or done by a certain day? Add it here.</span>
          <div className="two">
            <input type="date" value={d.date} onChange={set('date')} />
            <input type="time" value={d.time} onChange={set('time')} />
          </div>
        </div>
        <Field
          label="Your budget"
          hint="(optional)"
          value={d.budget}
          onChange={set('budget')}
          placeholder="₦15,000"
          inputMode="numeric"
        />
        <CategoryPicker
          value={d.cat}
          onChange={(c) => setD({ ...d, cat: c })}
          label="What kind of work is it?"
          dflt="Pick the one that fits best. We use this to show your request to the right people."
        />
        <PhotoBox
          value={d.photo}
          onChange={(p) => setD({ ...d, photo: p })}
          cat={d.cat}
          note="Tap to add an image of what you want or something similar, to guide the pro."
        />
      </div>
      <div className="foot">
        <Btn
          kind="orange"
          disabled={!d.title.trim() || !d.cat}
          onClick={() =>
            act.postRequest({
              ...d,
              dateISO: d.date,
              date:
                d.date &&
                new Date(d.date).toLocaleDateString('en-GB', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                }),
              time: d.time,
            })
          }
        >
          Post request
        </Btn>
      </div>
    </>
  )
}

export function OffersList({ params }) {
  const { s, go, back, act } = useApp()
  const r = s.requests.find((x) => x.id === params.reqId)
  useEffect(() => {
    act.seeOffers(params.reqId)
  }, [r && r.offers.length]) // eslint-disable-line
  return (
    <>
      <Header title="Offers" onBack={back} />
      <p className="sub">Compare the offers you got for this request.</p>
      <div className="body">
        <div className="pad">
          <b>{r.title}</b>
          <small className="muted block">{[r.budget, r.date].filter(Boolean).join(' · ') || r.cat}</small>
        </div>
        {r.offers.length ? (
          r.offers.map((o) => {
            const p = proById(o.proId)
            return (
              <div key={o.id} className="card">
                <div className="who">
                  <Avatar src={p.av} name={p.name} />
                  <span className="grow">
                    <b>{p.name}</b>
                    <small>
                      {p.trade} · ★ {p.rating} · {p.area}
                    </small>
                  </span>
                </div>
                <Photo src={p.ready[0]?.img || p.done[0]?.img} h={120} />
                <div className="row between">
                  <b className="price">{naira(o.price)}</b>
                  <small>{o.time}</small>
                </div>
                <div className="row gap">
                  <Btn kind="light" onClick={() => go('offerDetail', { reqId: r.id, offerId: o.id })}>
                    Details
                  </Btn>
                  <Btn kind="orange" onClick={() => act.acceptOffer(r.id, o.id)}>
                    Accept
                  </Btn>
                </div>
              </div>
            )
          })
        ) : (
          <Empty title="No offers yet" text="Offers usually start coming in within a minute." />
        )}
      </div>
    </>
  )
}

export function OfferDetail({ params }) {
  const { s, go, back, act } = useApp()
  const r = s.requests.find((x) => x.id === params.reqId)
  const o = r?.offers.find((x) => x.id === params.offerId)
  if (!o)
    return (
      <>
        <Header title="Offer" onBack={back} />
        <Empty title="Offer not found" text="It may have been removed." />
      </>
    )
  const p = proById(o.proId)
  return (
    <>
      <Header title="Offer details" onBack={back} />
      <div className="body pad">
        <button className="who card" onClick={() => go('profile', { id: p.id })}>
          <Avatar src={p.av} name={p.name} size={52} />
          <span className="grow">
            <b>{p.name}</b>
            <small>
              {p.trade} · ★ {p.rating} · {p.jobs} jobs · {p.area}
            </small>
          </span>
          <Icon n="next" s={16} />
        </button>
        <div className="kv">
          <div>
            <small>Price</small>
            <b>{naira(o.price)}</b>
          </div>
          <div>
            <small>Time</small>
            <b>{o.time}</b>
          </div>
          <div>
            <small>For</small>
            <b>{r.title}</b>
          </div>
        </div>
        <div className="card">
          <small>Their note</small>
          <p>{o.note}</p>
        </div>
        <H2>Their work</H2>
        <div className="thumbs">
          {p.ready
            .concat(p.done)
            .slice(0, 3)
            .map((w, i) => (
              <Photo key={i} src={w.img} h={92} />
            ))}
        </div>
        <H2>Reviews</H2>
        {p.reviews?.length ? (
          p.reviews.map((rv, i) => (
            <div key={i} className="card">
              <div className="row between">
                <b>{rv.who}</b>
                <Stars n={rv.rate} />
              </div>
              <small>{rv.job}</small>
              <p>{rv.text}</p>
            </div>
          ))
        ) : (
          <p className="muted">No reviews yet.</p>
        )}
      </div>
      <div className="foot">
        {r.status === 'waiting' && (
          <Btn kind="orange" onClick={() => act.acceptOffer(r.id, o.id)}>
            Accept
          </Btn>
        )}
      </div>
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
        <div className="card">
          <span className="chip ok">In progress</span>
          <b>{r.title}</b>
        </div>
        <div className="who card">
          <Avatar src={p.av} name={p.name} size={52} />
          <span className="grow">
            <b>{p.name}</b>
            <small>
              {p.trade} · ★ {p.rating}
            </small>
          </span>
          <Btn kind="light" onClick={() => act.openThread(p.id, p.name, p.av)}>
            Chat
          </Btn>
        </div>
        <div className="kv">
          <div>
            <small>Agreed price</small>
            <b>{naira(o.price)}</b>
          </div>
          <div>
            <small>Agreed time</small>
            <b>{o.time}</b>
          </div>
        </div>
        <div className="card">
          <small>What you asked for</small>
          <p>{r.detail || 'No extra details added.'}</p>
          {(asked || r.budget) && (
            <small>
              {[asked && 'You asked for ' + asked, r.budget && 'Budget ' + r.budget]
                .filter(Boolean)
                .join(' · ')}
            </small>
          )}
        </div>
        {r.photo && <Photo src={r.photo} h="sq" />}
        <div className="card">
          <small>{p.name.split(' ')[0]}'s note</small>
          <p>{o.note}</p>
        </div>
        <p className="muted">When the work is finished, either of you can mark it as done.</p>
        <button className="link" onClick={() => go('report', { reqId: r.id })}>
          Report an issue
        </button>
      </div>
      <div className="foot">
        <Btn onClick={() => act.markDone(r.id)}>Mark as done</Btn>
      </div>
    </>
  )
}

export function Rate({ params }) {
  const { s, act, reset } = useApp()
  const r = s.requests.find((x) => x.id === params.reqId)
  const o = r.offers.find((x) => x.id === r.accepted)
  const p = proById(o.proId)
  const [n, setN] = useState(0)
  const [t, setT] = useState('')
  return (
    <>
      <Header title="Rate the job" />
      <div className="body pad center">
        <Avatar src={p.av} name={p.name} size={72} />
        <b>How was {p.name}?</b>
        <div className="starpick">
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} onClick={() => setN(i)} style={{ color: i <= n ? '#B04A12' : '#D8D4CB' }}>
              ★
            </button>
          ))}
        </div>
        <Area
          label="Add a note"
          hint="(optional)"
          value={t}
          onChange={(e) => setT(e.target.value)}
          placeholder="What went well?"
        />
      </div>
      <div className="foot">
        <Btn kind="light" onClick={() => reset('requests', { tab: 'done' })}>
          Skip
        </Btn>
        <Btn kind="orange" disabled={!n} onClick={() => act.rate(r.id, n, t)}>
          Submit
        </Btn>
      </div>
    </>
  )
}

export function Report({ params }) {
  const { act, back } = useApp()
  const [why, setWhy] = useState('')
  const [t, setT] = useState('')
  return (
    <>
      <Header title="Report an issue" onBack={back} />
      <div className="body pad">
        <div className="pills">
          {REASONS.map((r) => (
            <button key={r} className={'pill' + (why === r ? ' on' : '')} onClick={() => setWhy(r)}>
              {r}
            </button>
          ))}
        </div>
        <Area
          label="Tell us more"
          hint="(optional)"
          value={t}
          onChange={(e) => setT(e.target.value)}
          placeholder="What happened?"
        />
      </div>
      <div className="foot">
        <Btn
          disabled={!why}
          onClick={() =>
            params.sentId ? act.reportSent(params.sentId, why, t) : act.report(params.reqId, why, t)
          }
        >
          Send report
        </Btn>
      </div>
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
        <p className="muted">
          We will look into it. You can keep going and sort it out with them, or end it now. Rating is
          optional.
        </p>
      </div>
      <div className="foot">
        <Btn kind="light" onClick={keep}>
          Keep going
        </Btn>
        <Btn
          kind="orange"
          onClick={() =>
            params.sentId ? (act.proDone(params.sentId), reset('offers', {})) : act.endWork(params.reqId)
          }
        >
          End the work
        </Btn>
      </div>
    </>
  )
}

export function DoneDetail({ params }) {
  const { s, back, go, act } = useApp()
  const r = s.requests.find((x) => x.id === params.reqId)
  const o = r.offers.find((x) => x.id === r.accepted)
  const p = o && proById(o.proId)
  return (
    <>
      <Header title="Completed job" onBack={back} />
      <div className="body pad">
        <Photo src={r.photo} cat={r.cat} h={160} />
        <b>{r.title}</b>
        {p && (
          <button className="who card" onClick={() => go('profile', { id: p.id })}>
            <Avatar src={p.av} name={p.name} />
            <span className="grow">
              <b>{p.name}</b>
              <small>{p.trade}</small>
            </span>
            <Icon n="next" s={16} />
          </button>
        )}
        <div className="kv">
          <div>
            <small>Date</small>
            <b>
              {new Date(r.doneAt || r.createdAt).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
              })}
            </b>
          </div>
          <div>
            <small>Price</small>
            <b>{o ? naira(o.price) : '-'}</b>
          </div>
          <div>
            <small>Your rating</small>
            <b>{r.rating ? '★ ' + r.rating : '-'}</b>
          </div>
        </div>
        {r.review && (
          <div className="card">
            <small>Your note</small>
            <p>{r.review}</p>
          </div>
        )}
      </div>
      <div className="foot">
        <Btn kind="orange" onClick={() => act.repeatRequest(r)}>
          Request again
        </Btn>
      </div>
    </>
  )
}
