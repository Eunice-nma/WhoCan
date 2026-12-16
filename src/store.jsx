import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { PROS, AUTO_REPLIES } from './data.js'

const KEY = 'whocan:v1'
const blank = { user: null, view: 'customer', requests: [], sent: [], listings: [], threads: {}, notifs: [], interests: [], recent: [] }

const load = () => { try { return { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return { ...blank } } }
const uid = (p) => p + Math.random().toString(36).slice(2, 9)
export const num = (s) => Number(String(s || '').replace(/[^0-9]/g, '')) || 0
export const naira = (n) => '₦' + Number(n).toLocaleString('en-NG')
export const proById = (id) => PROS.find((p) => p.id === id)

// Who will "send offers" for a new request (the people already on WhoCan)
const pickPros = (cat, forPro) => {
  const same = PROS.filter((p) => p.cat === cat)
  const rest = PROS.filter((p) => p.cat !== cat)
  const list = (cat === 'Other' ? PROS : same.concat(rest)).filter((p) => p.id !== forPro)
  const out = (forPro ? [proById(forPro)] : []).concat(list).filter(Boolean)
  return out.slice(0, 3)
}

// Runs every second or so: other people reply to your stuff.
const simulate = (s, now) => {
  let changed = false
  const next = { ...s, requests: s.requests.map((r) => r), sent: s.sent.map((x) => x), notifs: s.notifs.slice() }
  next.requests = next.requests.map((r) => {
    if (r.status !== 'waiting') return r
    let rr = r
    ;(r.sim || []).forEach((m) => {
      if (now >= r.createdAt + m.delay && !rr.offers.some((o) => o.proId === m.proId)) {
        const pro = proById(m.proId)
        const offer = { id: uid('o'), proId: m.proId, price: m.price, time: m.time, note: m.note, at: now }
        rr = { ...rr, offers: rr.offers.concat(offer) }
        next.notifs.unshift({ id: uid('n'), role: 'customer', text: `${pro.name} made an offer`, sub: `${r.title} · ${naira(m.price)}`, go: ['offerDetail', { reqId: r.id, offerId: offer.id }], at: now, read: false })
        changed = true
      }
    })
    return rr
  })
  next.sent = next.sent.map((x) => {
    if (x.status === 'waiting' && now >= x.acceptAt) {
      changed = true
      next.notifs.unshift({ id: uid('n'), role: 'pro', text: `${x.customer} accepted your offer`, sub: `${x.title} · ${naira(x.price)}`, go: ['offers', { tab: 'progress' }], at: now, read: false })
      return { ...x, status: 'progress' }
    }
    if (x.status === 'closed' && !x.rating && x.rateAt && now >= x.rateAt) {
      changed = true
      next.notifs.unshift({ id: uid('n'), role: 'pro', text: `${x.customer} rated you 5 stars`, sub: x.title, go: ['offers', { tab: 'closed' }], at: now, read: false })
      return { ...x, rating: 5, review: 'Great work, thank you.' }
    }
    return x
  })
  return changed ? next : s
}

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

export function AppProvider({ children }) {
  const [s, setS] = useState(load)
  const [route, setRoute] = useState(() => ({ name: load().user ? (load().view === 'pro' ? 'jobs' : 'home') : 'welcome', params: {} }))
  const hist = useRef([])
  const [toast, setToast] = useState('')

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) { setToast('Storage is full, so photos may not save.') } }, [s])
  useEffect(() => { const t = setInterval(() => setS((p) => simulate(p, Date.now())), 1200); return () => clearInterval(t) }, [])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t) }, [toast])

  const home = (view) => (view === 'pro' ? 'jobs' : 'home')
  const go = useCallback((name, params = {}) => { hist.current.push(route); setRoute({ name, params }) }, [route])
  const reset = useCallback((name, params = {}) => { hist.current = []; setRoute({ name, params }) }, [])
  const back = useCallback(() => { const p = hist.current.pop(); setRoute(p || { name: home(s.view), params: {} }) }, [s.view])
  const upd = (fn) => setS((p) => ({ ...p, ...fn(p) }))

  const act = useMemo(() => ({
    signUp: ({ name, phone, area, role, trade, cats }) => {
      const user = { name, phone, area, roles: [role], pro: role === 'pro' ? { trade, cats } : null }
      const notifs = role === 'pro' ? [{ id: uid('n'), role: 'pro', text: 'Welcome to WhoCan', sub: 'Jobs that match what you picked will show on your Jobs tab.', go: ['jobs', {}], at: Date.now(), read: false }] : []
      setS({ ...blank, user, view: role, notifs })
      hist.current = []; setRoute({ name: home(role), params: {} })
    },
    logout: () => { localStorage.removeItem(KEY); setS({ ...blank }); hist.current = []; setRoute({ name: 'welcome', params: {} }) },
    becomePro: ({ trade, cats, area, photo }) => { upd((p) => ({ user: { ...p.user, area: area || p.user.area, roles: Array.from(new Set(p.user.roles.concat('pro'))), pro: { trade, cats } }, view: 'pro' })); hist.current = []; setRoute({ name: 'jobs', params: {} }); setToast('You are now set up as a pro.') },
    switchView: (v) => { upd(() => ({ view: v })); hist.current = []; setRoute({ name: home(v), params: {} }) },
    updateUser: (f) => upd((p) => ({ user: { ...p.user, ...f } })),
    setPro: (f) => upd((p) => ({ user: { ...p.user, pro: { ...(p.user.pro || {}), ...f } } })),
    setInterests: (v) => upd(() => ({ interests: v })),
    reportSent: (id, reason, text) => { upd((p) => ({ sent: p.sent.map((x) => (x.id === id ? { ...x, reported: { reason, text } } : x)) })); back(); setToast('Report sent. We will look into it.') },
    postRequest: (d) => {
      const now = Date.now()
      const budget = num(d.budget)
      const pros = pickPros(d.cat, d.forPro)
      const times = ['2 days', '3 days', '1 week']
      const sim = pros.map((pr, i) => {
        const base = budget || num(pr.ready[0]?.price) || 20000
        const price = Math.max(1000, Math.round((base * [1, 0.92, 1.1][i]) / 500) * 500)
        return { proId: pr.id, delay: [5000, 11000, 18000][i], price, time: times[i], note: i === 0 ? 'I can do this and I have done similar work before.' : 'Happy to help. I can start this week.' }
      })
      const req = { id: uid('r'), title: d.title, detail: d.detail, cat: d.cat, budget: d.budget, date: d.date, time: d.time, photo: d.photo, forPro: d.forPro || null, status: 'waiting', createdAt: now, offers: [], accepted: null, sim }
      upd((p) => ({ requests: [req].concat(p.requests) }))
      hist.current = []; setRoute({ name: 'requests', params: { tab: 'waiting' } }); setToast('Request posted. Offers will start coming in.')
    },
    acceptOffer: (reqId, offerId) => { upd((p) => ({ requests: p.requests.map((r) => (r.id === reqId ? { ...r, status: 'progress', accepted: offerId, offers: r.offers.filter((o) => o.id === offerId) } : r)) })); hist.current = []; setRoute({ name: 'job', params: { reqId } }) },
    seeOffers: (reqId) => upd((p) => ({ requests: p.requests.map((r) => (r.id === reqId && (r.seenN || 0) !== r.offers.length ? { ...r, seenN: r.offers.length } : r)) })),
    rateQuick: (reqId, rating) => { upd((p) => ({ requests: p.requests.map((r) => (r.id === reqId ? { ...r, rating, review: '' } : r)) })); setToast('Thanks for rating.') },
    markDone: (reqId) => { upd((p) => ({ requests: p.requests.map((r) => (r.id === reqId ? { ...r, status: 'done', doneAt: Date.now() } : r)) })); setRoute({ name: 'rate', params: { reqId } }) },
    rate: (reqId, rating, review) => { upd((p) => ({ requests: p.requests.map((r) => (r.id === reqId ? { ...r, rating, review } : r)) })); hist.current = []; setRoute({ name: 'requests', params: { tab: 'done' } }); setToast('Thanks for rating.') },
    report: (reqId, reason, text) => { upd((p) => ({ requests: p.requests.map((r) => (r.id === reqId ? { ...r, reported: { reason, text } } : r)) })); back(); setToast('Report sent. We will look into it.') },
    sendOffer: (job, d) => {
      const now = Date.now()
      const x = { id: uid('s'), jobId: job.id, title: job.title, cat: job.cat, customer: job.who, area: job.area, img: job.img || null, price: num(d.price), time: d.time, note: d.note, at: now, acceptAt: now + 14000, status: 'waiting' }
      upd((p) => ({ sent: [x].concat(p.sent) })); hist.current = []; setRoute({ name: 'offers', params: { tab: 'waiting' } }); setToast('Offer sent.')
    },
    proDone: (id) => upd((p) => ({ sent: p.sent.map((x) => (x.id === id ? { ...x, status: 'closed', rateAt: Date.now() + 4000 } : x)) })),
    addListing: (d) => { upd((p) => ({ listings: [{ id: uid('l'), ...d, at: Date.now() }].concat(p.listings) })); hist.current = []; setRoute({ name: 'me', params: { tab: 'ready' } }); setToast('Offer posted on your profile.') },
    markRead: () => upd((p) => ({ notifs: p.notifs.map((n) => ({ ...n, read: true })) })),
    openThread: (key, name, av) => { upd((p) => (p.threads[key] ? {} : { threads: { ...p.threads, [key]: { name, av, msgs: [] } } })); setRoute((r) => { hist.current.push(r); return { name: 'chat', params: { key } } }) },
    send: (key, text) => {
      upd((p) => ({ threads: { ...p.threads, [key]: { ...p.threads[key], msgs: p.threads[key].msgs.concat({ me: true, text, at: Date.now() }) } } }))
      setTimeout(() => setS((p) => (p.threads[key] ? { ...p, threads: { ...p.threads, [key]: { ...p.threads[key], msgs: p.threads[key].msgs.concat({ me: false, text: AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)], at: Date.now() }) } } } : p)), 1800)
    },
    touch: (proId) => upd((p) => ({ recent: [proId].concat(p.recent.filter((x) => x !== proId)).slice(0, 6) })),
    toast: setToast,
  }), []) // eslint-disable-line

  return <Ctx.Provider value={{ s, route, go, reset, back, act, toast }}>{children}</Ctx.Provider>
}
