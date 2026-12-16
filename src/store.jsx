/* App state and every action (post a request, send an offer, rate...). Saved in localStorage. Also holds simulate(), which plays the part of other people until there is a real backend. */
import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { PROS, AUTO_REPLIES } from './data.js'

const KEY = 'whocan:v1'
const blank = {
  user: null,
  view: 'customer',
  requests: [],
  sent: [],
  listings: [],
  threads: {},
  notifs: [],
  interests: [],
  recent: [],
  bookings: [],
}

const load = () => {
  try {
    return { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return { ...blank }
  }
}
const uid = (p) => p + Math.random().toString(36).slice(2, 9)
export const num = (s) => Number(String(s || '').replace(/[^0-9]/g, '')) || 0
export const naira = (n) => '₦' + Number(n).toLocaleString('en-NG')
export const proById = (id) => PROS.find((p) => p.id === id)

// Who will "send offers" for a new request: people who really do that kind of work
const TAGS = [
  ['makeup', /makeup|glam|bridal|lash|gele/i],
  ['hair', /hair|braid|wig|cornrow|twist|silk press|locs/i],
  ['sewing', /sew|asoebi|tailor|alter|outfit|dress|gown/i],
  ['carpentry', /shelf|shelves|cabinet|wardrobe|console|chair|table|carpent|wood|furniture|desk|door/i],
]
const tagOf = (text) => (TAGS.find(([, re]) => re.test(text)) || [])[0]
const pickPros = (cat, forPro, text = '') => {
  const tag = tagOf(text)
  const tagged = tag
    ? PROS.filter((p) => p.tags && p.tags.includes(tag)).sort((a, b) => b.rating - a.rating)
    : []
  const same = PROS.filter((p) => p.cat === cat && !tagged.includes(p))
  const rest = PROS.filter((p) => p.cat !== cat && !tagged.includes(p))
  const list = tagged
    .concat(cat === 'Other' ? PROS.filter((p) => !tagged.includes(p)) : same.concat(rest))
    .filter((p) => p.id !== forPro)
  const out = (forPro ? [proById(forPro)] : []).concat(list).filter(Boolean)
  return { pros: out.slice(0, 3), tag }
}

// Offer times follow what the customer asked for: hours before a deadline, or days and weeks when there is none
const fmtH = (h) => {
  const hh = Math.floor(h)
  const mm = Math.round((h - hh) * 60)
  const ap = hh >= 12 ? 'p.m.' : 'a.m.'
  const h12 = hh % 12 || 12
  return mm ? `${h12}:${String(mm).padStart(2, '0')} ${ap}` : `${h12} ${ap}`
}
export const clock = (t) => {
  const [H, M] = String(t).split(':').map(Number)
  return fmtH(H + (M || 0) / 60)
}
const HOURLY = ['Beauty & Fashion', 'Events', 'Care']
// the date a few days before the deadline, written the same way as the deadline ("Tue, 30 Dec")
const daysBefore = (iso, n) => {
  if (!iso) return ''
  const t = new Date(iso)
  t.setDate(t.getDate() - n)
  return t.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}
const offerTimes = (d) => {
  if (d.time) {
    const [H, M] = d.time.split(':').map(Number)
    const t = H + (M || 0) / 60
    const day = d.date ? d.date + ', ' : ''
    return [t - 1, t - 2, t - 0.5].map((x) => day + fmtH(Math.max(5, x)))
  }
  if (d.date)
    return HOURLY.includes(d.cat)
      ? [8, 10, 9].map((h) => `${d.date}, ${fmtH(h)}`)
      : [
          'By ' + d.date,
          daysBefore(d.dateISO, 1) || '1 day before',
          daysBefore(d.dateISO, 2) || '2 days before',
        ]
  if (HOURLY.includes(d.cat)) return ['Tomorrow, 9 a.m.', 'Tomorrow, 11 a.m.', 'Today, 5 p.m.']
  return (
    {
      'Home Services': ['3 days', '5 days', '1 week'],
      Repairs: ['Tomorrow', '2 days', '3 days'],
      Technology: ['1 week', '2 weeks', '3 weeks'],
      Creative: ['1 week', '2 weeks', '3 weeks'],
      Transport: ['Today', 'Tomorrow', '2 days'],
      Food: ['Tomorrow', '2 days', '3 days'],
      Education: ['Tomorrow', '2 days', 'This week'],
      Cleaning: ['Tomorrow', '2 days', 'This week'],
    }[d.cat] || ['2 days', '3 days', '1 week']
  )
}
const NOTES = {
  makeup: [
    'Soft glam, lashes included. I bring everything.',
    'Natural or full glam, your choice. I come to you.',
    'I can do your friends too if you want.',
  ],
  carpentry: [
    'I make this often. I bring my own tools.',
    'Made to your exact measurements. Materials included.',
    'I can start this week and finish on time.',
  ],
}
const CUSTOMERS = ['Tolu', 'Esther', 'Bisi', 'Kunle', 'Amara']

// Runs every second or so: other people reply to your stuff.
const simulate = (s, now) => {
  let changed = false
  const next = {
    ...s,
    requests: s.requests.map((r) => r),
    sent: s.sent.map((x) => x),
    notifs: s.notifs.slice(),
  }
  next.requests = next.requests.map((r) => {
    if (r.status !== 'waiting') return r
    let rr = r
    ;(r.sim || []).forEach((m) => {
      if (now >= r.createdAt + m.delay && !rr.offers.some((o) => o.proId === m.proId)) {
        const pro = proById(m.proId)
        const offer = { id: uid('o'), proId: m.proId, price: m.price, time: m.time, note: m.note, at: now }
        rr = { ...rr, offers: rr.offers.concat(offer) }
        next.notifs.unshift({
          id: uid('n'),
          role: 'customer',
          text: `${pro.name} made an offer`,
          sub: `${r.title} · ${naira(m.price)}`,
          go: ['offerDetail', { reqId: r.id, offerId: offer.id }],
          at: now,
          read: false,
        })
        changed = true
      }
    })
    return rr
  })
  next.sent = next.sent.map((x) => {
    if (x.status === 'waiting' && now >= x.acceptAt) {
      changed = true
      next.notifs.unshift({
        id: uid('n'),
        role: 'pro',
        text: `${x.customer} accepted your offer`,
        sub: `${x.title} · ${naira(x.price)}`,
        go: ['offers', { tab: 'progress' }],
        at: now,
        read: false,
      })
      return { ...x, status: 'progress' }
    }
    if (x.status === 'closed' && !x.rating && x.rateAt && now >= x.rateAt) {
      changed = true
      next.notifs.unshift({
        id: uid('n'),
        role: 'pro',
        text: `${x.customer} rated you 5 stars`,
        sub: x.title,
        go: ['offers', { tab: 'closed' }],
        at: now,
        read: false,
      })
      return { ...x, rating: 5, review: 'Great work, thank you.' }
    }
    return x
  })
  next.bookings = (s.bookings || []).map((b) => {
    if (b.status === 'pending' && now >= b.showAt) {
      changed = true
      next.notifs.unshift({
        id: uid('n'),
        role: 'pro',
        text: `${b.customer} wants to book your offer`,
        sub: `${b.title} · ${naira(b.price)}`,
        go: ['booking', { id: b.id }],
        at: now,
        read: false,
      })
      return { ...b, status: 'new' }
    }
    return b
  })
  return changed ? next : s
}

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

export function AppProvider({ children }) {
  const [s, setS] = useState(load)
  const [route, setRoute] = useState(() => ({
    name: load().user ? (load().view === 'pro' ? 'jobs' : 'home') : 'welcome',
    params: {},
  }))
  const hist = useRef([])
  const [toast, setToast] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- only runs when saving fails
      setToast('Storage is full, so photos may not save.')
    }
  }, [s])
  useEffect(() => {
    const t = setInterval(() => setS((p) => simulate(p, Date.now())), 1200)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const home = (view) => (view === 'pro' ? 'jobs' : 'home')
  const go = useCallback(
    (name, params = {}) => {
      hist.current.push(route)
      setRoute({ name, params })
    },
    [route],
  )
  const reset = useCallback((name, params = {}) => {
    hist.current = []
    setRoute({ name, params })
  }, [])
  const back = useCallback(() => {
    const p = hist.current.pop()
    setRoute(p || { name: home(s.view), params: {} })
  }, [s.view])
  const upd = (fn) => setS((p) => ({ ...p, ...fn(p) }))

  const act = useMemo(
    () => ({
      signUp: ({ name, phone, area, role, trade, cats }) => {
        const user = { name, phone, area, roles: [role], pro: role === 'pro' ? { trade, cats } : null }
        const notifs =
          role === 'pro'
            ? [
                {
                  id: uid('n'),
                  role: 'pro',
                  text: 'Welcome to WhoCan',
                  sub: 'Jobs that match what you picked will show on your Jobs tab.',
                  go: ['jobs', {}],
                  at: Date.now(),
                  read: false,
                },
              ]
            : []
        setS({ ...blank, user, view: role, notifs })
        hist.current = []
        setRoute({ name: home(role), params: {} })
      },
      // demo sign in: a clean account with nothing in it, so there is no sign up to fill in
      signIn: (role) =>
        act.signUp(
          role === 'pro'
            ? {
                name: 'Nma',
                phone: '',
                area: 'Lekki, Lagos',
                role,
                trade: 'Makeup artist',
                cats: ['Beauty & Fashion', 'Other'],
              }
            : { name: 'Nma', phone: '', area: 'Lekki, Lagos', role },
        ),
      logout: () => {
        localStorage.removeItem(KEY)
        setS({ ...blank })
        hist.current = []
        setRoute({ name: 'welcome', params: {} })
      },
      becomePro: ({ trade, cats, area }) => {
        upd((p) => ({
          user: {
            ...p.user,
            area: area || p.user.area,
            roles: Array.from(new Set(p.user.roles.concat('pro'))),
            pro: { trade, cats },
          },
          view: 'pro',
        }))
        hist.current = []
        setRoute({ name: 'jobs', params: {} })
        setToast('You are now set up as a pro.')
      },
      switchView: (v) => {
        upd(() => ({ view: v }))
        hist.current = []
        setRoute({ name: home(v), params: {} })
      },
      updateUser: (f) => upd((p) => ({ user: { ...p.user, ...f } })),
      setPro: (f) => upd((p) => ({ user: { ...p.user, pro: { ...(p.user.pro || {}), ...f } } })),
      setInterests: (v) => upd(() => ({ interests: v })),
      reportSent: (id, reason, text) => {
        upd((p) => ({ sent: p.sent.map((x) => (x.id === id ? { ...x, reported: { reason, text } } : x)) }))
        setRoute({ name: 'endAsk', params: { sentId: id } })
      },
      endWork: (reqId) => {
        upd((p) => ({
          requests: p.requests.map((r) =>
            r.id === reqId ? { ...r, status: 'done', doneAt: Date.now() } : r,
          ),
        }))
        setRoute({ name: 'rate', params: { reqId } })
      },
      repeatRequest: (r) => {
        act.postRequest({
          title: r.title,
          detail: r.detail,
          cat: r.cat,
          budget: r.budget,
          photo: r.photo,
          forPro: r.forPro,
        })
        setToast('Request posted again. Offers will start coming in.')
      },
      postRequest: (d) => {
        const now = Date.now()
        const budget = num(d.budget)
        const { pros, tag } = pickPros(d.cat, d.forPro, `${d.title} ${d.detail || ''}`)
        const times = offerTimes(d)
        const sim = pros.map((pr, i) => {
          const words = String(d.title)
            .toLowerCase()
            .split(/\s+/)
            .filter((w) => w.length > 3)
          const near = pr.ready.find((x) =>
            words.some((w) => x.title.toLowerCase().includes(w.replace(/s$/, ''))),
          )
          const cheapest = pr.ready.length ? Math.min(...pr.ready.map((x) => num(x.price))) : 0
          const base = budget || num(near && near.price) || cheapest || 20000
          const price = Math.max(1000, Math.round((base * [1, 0.92, 1.1][i]) / 500) * 500)
          return {
            proId: pr.id,
            delay: [5000, 11000, 18000][i],
            price,
            time: times[i],
            note:
              (NOTES[tag] && NOTES[tag][i]) ||
              (i === 0
                ? 'I can do this and I have done similar work before.'
                : 'Happy to help. I can start this week.'),
          }
        })
        const req = {
          id: uid('r'),
          title: d.title,
          detail: d.detail,
          cat: d.cat,
          budget: d.budget,
          date: d.date,
          time: d.time,
          photo: d.photo,
          forPro: d.forPro || null,
          status: 'waiting',
          createdAt: now,
          offers: [],
          accepted: null,
          sim,
        }
        upd((p) => ({ requests: [req].concat(p.requests) }))
        hist.current = []
        setRoute({ name: 'requests', params: { tab: 'waiting' } })
        setToast('Request posted. Offers will start coming in.')
      },
      acceptOffer: (reqId, offerId) => {
        upd((p) => ({
          requests: p.requests.map((r) =>
            r.id === reqId
              ? {
                  ...r,
                  status: 'progress',
                  accepted: offerId,
                  offers: r.offers.filter((o) => o.id === offerId),
                }
              : r,
          ),
        }))
        hist.current = []
        setRoute({ name: 'job', params: { reqId } })
      },
      seeOffers: (reqId) =>
        upd((p) => ({
          requests: p.requests.map((r) =>
            r.id === reqId && (r.seenN || 0) !== r.offers.length ? { ...r, seenN: r.offers.length } : r,
          ),
        })),
      rateQuick: (reqId, rating) => {
        upd((p) => ({ requests: p.requests.map((r) => (r.id === reqId ? { ...r, rating, review: '' } : r)) }))
        setToast('Thanks for rating.')
      },
      markDone: (reqId) => {
        upd((p) => ({
          requests: p.requests.map((r) =>
            r.id === reqId ? { ...r, status: 'done', doneAt: Date.now() } : r,
          ),
        }))
        setRoute({ name: 'rate', params: { reqId } })
      },
      rate: (reqId, rating, review) => {
        upd((p) => ({ requests: p.requests.map((r) => (r.id === reqId ? { ...r, rating, review } : r)) }))
        hist.current = []
        setRoute({ name: 'requests', params: { tab: 'done' } })
        setToast('Thanks for rating.')
      },
      report: (reqId, reason, text) => {
        upd((p) => ({
          requests: p.requests.map((r) => (r.id === reqId ? { ...r, reported: { reason, text } } : r)),
        }))
        setRoute({ name: 'endAsk', params: { reqId } })
      },
      sendOffer: (job, d) => {
        const now = Date.now()
        const x = {
          id: uid('s'),
          jobId: job.id,
          title: job.title,
          cat: job.cat,
          customer: job.who,
          area: job.area,
          img: job.img || null,
          price: num(d.price),
          time: d.time,
          note: d.note,
          at: now,
          acceptAt: now + 14000,
          status: 'waiting',
        }
        upd((p) => ({ sent: [x].concat(p.sent) }))
        hist.current = []
        setRoute({ name: 'offers', params: { tab: 'waiting' } })
        setToast('Offer sent.')
      },
      proDone: (id) =>
        upd((p) => ({
          sent: p.sent.map((x) =>
            x.id === id ? { ...x, status: 'closed', rateAt: Date.now() + 4000, doneAt: Date.now() } : x,
          ),
        })),
      updateSent: (id, d) => {
        upd((p) => ({ sent: p.sent.map((x) => (x.id === id ? { ...x, ...d } : x)) }))
        setToast('Saved.')
      },
      addListing: (d) => {
        const now = Date.now()
        const price = num(d.price)
        const text = `${d.title} ${d.cat}`
        const tech = /web|site|app|logo|design|brand/i.test(text)
        const customer = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)]
        const offer = Math.max(
          1000,
          Math.round((price * [1, 0.95, 1.05][Math.floor(Math.random() * 3)]) / 500) * 500,
        )
        const when = /hour/i.test(d.time || '') ? 'This week' : tech ? 'Within 2 weeks' : 'Next week'
        const note = tech
          ? `Hi, I want to build my portfolio website and I saw your "${d.title}" offer. Can you help me?`
          : `Hi, I saw your "${d.title}" offer. Can you do it for me this week?`
        const listingId = uid('l')
        const booking = {
          id: uid('b'),
          listingId,
          mine: { price: d.price, time: d.time || 'Ask me', note: d.note || '' },
          title: d.title,
          cat: d.cat,
          img: d.img || null,
          customer,
          price: offer,
          when,
          note,
          status: 'pending',
          showAt: now + 8000,
        }
        upd((p) => ({
          listings: [{ id: listingId, ...d, at: now }].concat(p.listings),
          bookings: (p.bookings || []).concat(booking),
        }))
        hist.current = []
        setRoute({ name: 'me', params: { tab: 'ready' } })
        setToast('Offer posted on your profile.')
      },
      updateListing: (id, d) => {
        upd((p) => ({ listings: p.listings.map((l) => (l.id === id ? { ...l, ...d } : l)) }))
        hist.current = []
        setRoute({ name: 'me', params: { tab: 'ready' } })
        setToast('Offer updated.')
      },
      deleteListing: (id) => {
        upd((p) => ({ listings: p.listings.filter((l) => l.id !== id) }))
        hist.current = []
        setRoute({ name: 'me', params: { tab: 'ready' } })
        setToast('Offer removed.')
      },
      acceptBooking: (id) => {
        setS((p) => {
          const b = (p.bookings || []).find((x) => x.id === id)
          if (!b) return p
          const x = {
            id: uid('s'),
            jobId: 'b' + b.id,
            title: b.title,
            cat: b.cat,
            customer: b.customer,
            area: 'Lagos',
            img: b.img,
            price: b.price,
            time: b.when,
            note: b.note,
            at: Date.now(),
            status: 'progress',
          }
          return {
            ...p,
            sent: [x].concat(p.sent),
            bookings: p.bookings.map((y) => (y.id === id ? { ...y, status: 'accepted' } : y)),
          }
        })
        hist.current = []
        setRoute({ name: 'offers', params: { tab: 'progress' } })
        setToast('Booking accepted.')
      },
      declineBooking: (id) => {
        upd((p) => ({ bookings: p.bookings.map((y) => (y.id === id ? { ...y, status: 'declined' } : y)) }))
        hist.current = []
        setRoute({ name: 'jobs', params: {} })
        setToast('Booking declined.')
      },
      markRead: () => upd((p) => ({ notifs: p.notifs.map((n) => ({ ...n, read: true })) })),
      openThread: (key, name, av) => {
        upd((p) => (p.threads[key] ? {} : { threads: { ...p.threads, [key]: { name, av, msgs: [] } } }))
        setRoute((r) => {
          hist.current.push(r)
          return { name: 'chat', params: { key } }
        })
      },
      send: (key, text) => {
        upd((p) => ({
          threads: {
            ...p.threads,
            [key]: {
              ...p.threads[key],
              msgs: p.threads[key].msgs.concat({ me: true, text, at: Date.now() }),
            },
          },
        }))
        setTimeout(
          () =>
            setS((p) =>
              p.threads[key]
                ? {
                    ...p,
                    threads: {
                      ...p.threads,
                      [key]: {
                        ...p.threads[key],
                        msgs: p.threads[key].msgs.concat({
                          me: false,
                          text: AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)],
                          at: Date.now(),
                        }),
                      },
                    },
                  }
                : p,
            ),
          1800,
        )
      },
      touch: (proId) =>
        upd((p) => ({ recent: [proId].concat(p.recent.filter((x) => x !== proId)).slice(0, 6) })),
      toast: setToast,
    }),
    [],
  )

  return <Ctx.Provider value={{ s, route, go, reset, back, act, toast }}>{children}</Ctx.Provider>
}
