/* What a pro sees: jobs, job details, sending offers and booking requests. */
import React, { useState } from 'react'
import { useApp, naira } from '../store.jsx'
import { JOBS } from '../data.js'
import {
  Icon,
  Btn,
  Photo,
  Avatar,
  Field,
  Area,
  CategoryPicker,
  PhotoBox,
  Empty,
  Tabs,
  H2,
  Header,
} from '../ui.jsx'
import { whenOf, TopTabs, Ask, Tile } from './shared.jsx'

function JobCard({ j }) {
  const { s, go } = useApp()
  const sent = s.sent.some((x) => x.jobId === j.id)
  return (
    <div className="card jobcard">
      <button className="jobtap" onClick={() => go('jobDetail', { jobId: j.id })}>
        <Photo src={j.img} cat={!j.img ? j.cat : null} h="sq" style={{ width: 112, flex: 'none' }} />
        <span className="grow">
          <b>{j.title}</b>
          <small>
            {j.who} · {j.area} · {j.offers} offer{j.offers === 1 ? '' : 's'}
          </small>
          {whenOf(j) && <small className="when">Needed {whenOf(j)}</small>}
          <b className="price">{j.budget || 'Open budget'}</b>
        </span>
      </button>
      <div className="row between">
        {sent ? (
          <span className="chip ok">Offer sent</span>
        ) : (
          <Btn kind="orange" onClick={() => go('sendOffer', { jobId: j.id })}>
            Send offer
          </Btn>
        )}
      </div>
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
        <Photo src={j.img} cat={!j.img ? j.cat : null} h={150} />
        <div>
          <b className="big">{j.title}</b>
          <small>
            {j.who} · {j.area}
          </small>
        </div>
        <div className="kv">
          <div>
            <small>Budget</small>
            <b>{j.budget || 'Open'}</b>
          </div>
          <div>
            <small>Needed</small>
            <b>{whenOf(j) || 'Flexible'}</b>
          </div>
          <div>
            <small>Offers</small>
            <b>{j.offers}</b>
          </div>
        </div>
        <div className="card">
          <small>What {j.who} wrote</small>
          <p>{j.detail}</p>
        </div>
      </div>
      <div className="foot">
        {sent ? (
          <span className="muted">You sent an offer for this job.</span>
        ) : (
          <Btn kind="orange" onClick={() => go('sendOffer', { jobId: j.id })}>
            Send offer
          </Btn>
        )}
      </div>
    </>
  )
}

const TRADE_KEYS = [
  [/design|ui|ux|graphic|brand/i, /\b(design|logo|app|brand|ui|ux)\b/i],
  [/develop|code|web|software|engineer/i, /website|web|app|build|code/i],
  [/carpent|wood|furnit/i, /shelf|shelves|console|chair|wardrobe|carpent|wood|furniture|desk|cabinet|door/i],
  [/makeup|beaut|glam/i, /makeup|glam|bridal/i],
  [/hair|braid/i, /hair|braid|wig/i],
  [/tailor|seam|fashion/i, /sew|asoebi|tailor|alter|outfit/i],
  [/driver|mover|transport/i, /move|truck|deliver|offload|pickup/i],
  [/plumb/i, /tap|leak|plumb|tank/i],
  [/paint/i, /paint/i],
  [/clean/i, /clean/i],
  [/cook|cater|bak|chef/i, /cake|chops|cook|food|bake/i],
  [/photo|video/i, /photo|video/i],
]

const tradeMatch = (trade, j) => {
  const t = trade || ''
  if (TRADE_KEYS.some(([a, b]) => a.test(t) && b.test(j.title))) return true
  return t
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .some((w) => j.title.toLowerCase().includes(w))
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
        <Ask
          title="Make something people can book?"
          sub="Tap to post an offer"
          onClick={() => go('newOffer')}
        />
        {book.map((b) => (
          <button key={b.id} className="upd" onClick={() => go('booking', { id: b.id })}>
            <Avatar name={b.customer} size={30} />
            <span className="grow">
              <b>
                {b.customer} wants to book "{b.title}"
              </b>
              <small className="ac">{naira(b.price)}</small>
            </span>
            <Icon n="next" s={16} />
          </button>
        ))}
        <div className="joblist">
          {top.map((j) => (
            <JobCard key={j.id} j={j} />
          ))}
        </div>
        {rest.length > 0 && <H2>Other jobs</H2>}
        <div className="joblist">
          {rest.map((j) => (
            <JobCard key={j.id} j={j} />
          ))}
        </div>
        {!top.length && (
          <Empty
            title="No jobs yet"
            text="Pick more job types in Settings to see more requests."
            action={
              <Btn kind="light" onClick={() => go('settings')}>
                Open settings
              </Btn>
            }
          />
        )}
      </div>
    </>
  )
}

export function ProOffers({ params }) {
  const { s, act, go } = useApp()
  const [tab, setTab] = useState(params.tab || 'waiting')
  const list = s.sent.filter((x) => x.status === tab)
  const msg = {
    waiting: 'Offers you send show up here until the customer decides.',
    progress: 'Accepted offers show up here while you work on them.',
    closed: 'Finished jobs and their ratings show up here.',
  }[tab]
  return (
    <>
      <TopTabs title="Your offers" />
      <p className="sub">The offers you have sent to customers.</p>
      <Tabs
        items={[
          ['waiting', 'Waiting'],
          ['progress', 'In progress'],
          ['closed', 'Closed'],
        ]}
        value={tab}
        onChange={setTab}
      />
      <div className="body">
        {list.length ? (
          list.map((x) => (
            <div key={x.id} className="card">
              <div className="row">
                <Photo src={x.img} cat={x.cat} h={64} style={{ width: 64, borderRadius: 10 }} />
                <div className="grow">
                  <b>{x.title}</b>
                  <small>
                    {x.customer} · {x.area}
                  </small>
                  <b className="price">
                    {naira(x.price)} · {x.time}
                  </b>
                </div>
              </div>
              {x.status === 'waiting' && <span className="chip">Waiting for {x.customer} to decide</span>}
              {x.status === 'progress' && (
                <div className="row gap">
                  <Btn onClick={() => act.proDone(x.id)}>Mark as done</Btn>
                  <Btn kind="light" onClick={() => go('report', { sentId: x.id })}>
                    Report an issue
                  </Btn>
                </div>
              )}
              {x.status === 'closed' && (
                <span className="chip ok">
                  {x.rating ? `★ ${x.rating} · ${x.review}` : 'Done. Waiting for a rating'}
                </span>
              )}
            </div>
          ))
        ) : (
          <Empty title="Nothing here yet" text={msg} />
        )}
      </div>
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
        <Field
          label="What are you offering?"
          value={d.title}
          onChange={set('title')}
          placeholder="Floating shelves"
        />
        <Field
          label="Price"
          value={d.price}
          onChange={set('price')}
          placeholder="₦18,000"
          inputMode="numeric"
        />
        <Field label="How long does it take?" value={d.time} onChange={set('time')} placeholder="3 days" />
        <CategoryPicker
          value={d.cat}
          onChange={(c) => setD({ ...d, cat: c })}
          label="What kind of work is it?"
          dflt="Pick the one that fits best. We use this to show your offer to the right customers."
        />
        <PhotoBox
          value={d.photo}
          onChange={(p) => setD({ ...d, photo: p })}
          cat={d.cat}
          note="Add a photo of your work so customers can see it."
        />
      </div>
      <div className="foot">
        <Btn
          kind="orange"
          disabled={!d.title.trim() || !d.price.trim() || !d.cat}
          onClick={() =>
            act.addListing({
              title: d.title,
              price: d.price.startsWith('₦') ? d.price : '₦' + d.price,
              time: d.time || 'Ask me',
              cat: d.cat,
              img: d.photo || null,
            })
          }
        >
          Post offer
        </Btn>
      </div>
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
        <div className="card">
          <Photo src={j.img} cat={!j.img ? j.cat : null} h={140} />
          <b>{j.title}</b>
          <small>
            {j.who} · {j.area} · {j.budget ? `budget ${j.budget}` : 'open budget'}
            {whenOf(j) ? ' · needed ' + whenOf(j) : ''}
          </small>
        </div>
        <Field
          label="Your price"
          value={d.price}
          onChange={set('price')}
          placeholder={j.budget || '₦15,000'}
          inputMode="numeric"
        />
        <Field label="How long will it take?" value={d.time} onChange={set('time')} placeholder="3 days" />
        <Area
          label="Note"
          hint="(optional)"
          value={d.note}
          onChange={set('note')}
          placeholder="Tell them why you are a good fit"
        />
      </div>
      <div className="foot">
        <Btn
          kind="orange"
          disabled={!d.price.trim()}
          onClick={() => act.sendOffer(j, { ...d, time: d.time || 'Ask me' })}
        >
          Send offer
        </Btn>
      </div>
    </>
  )
}

export function Booking({ params }) {
  const { s, act, back } = useApp()
  const b = (s.bookings || []).find((x) => x.id === params.id)
  if (!b)
    return (
      <>
        <Header title="Booking" onBack={back} />
        <Empty title="Booking not found" text="It may have been removed." />
      </>
    )
  return (
    <>
      <Header title="Booking request" onBack={back} />
      <div className="body pad">
        <div className="who card">
          <Avatar name={b.customer} size={52} />
          <span className="grow">
            <b>{b.customer}</b>
            <small>Wants to book your offer</small>
          </span>
        </div>
        <div className="kv">
          <div>
            <small>Offer</small>
            <b>{b.title}</b>
          </div>
          <div>
            <small>Price</small>
            <b>{naira(b.price)}</b>
          </div>
          <div>
            <small>When</small>
            <b>{b.when}</b>
          </div>
        </div>
        <div className="card">
          <small>Their message</small>
          <p>{b.note}</p>
        </div>
        <p className="muted">You can accept it, or chat first to agree the details.</p>
      </div>
      {b.status === 'new' ? (
        <div className="foot">
          <Btn kind="light" onClick={() => act.declineBooking(b.id)}>
            Decline
          </Btn>
          <Btn kind="orange" onClick={() => act.acceptBooking(b.id)}>
            Accept
          </Btn>
        </div>
      ) : (
        <div className="foot">
          <span className="muted">
            {b.status === 'accepted' ? 'You accepted this booking.' : 'You declined this booking.'}
          </span>
        </div>
      )}
    </>
  )
}

export function Create() {
  const { go, back } = useApp()
  return (
    <>
      <Header title="Post" onBack={back} />
      <div className="body pad">
        <Tile
          title="Post an offer"
          sub="Something people can book you for, with a price"
          onClick={() => go('newOffer')}
        />
        <Tile
          title="Request something"
          sub="Need something done? Ask for offers from other pros"
          onClick={() => go('post')}
        />
      </div>
    </>
  )
}
