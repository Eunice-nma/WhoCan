/* Router and layout: picks the screen from the route and draws the bottom nav. */
import React from 'react'
import { AppProvider, useApp } from './store.jsx'
import { Icon } from './ui.jsx'
import * as S from './screens/index.js'

const ROUTES = {
  welcome: S.Welcome,
  signup: S.Signup,
  signin: S.SignIn,
  becomePro: S.BecomePro,
  home: S.Home,
  explore: S.Explore,
  requests: S.Requests,
  me: S.Me,
  jobs: S.ProJobs,
  offers: S.ProOffers,
  post: S.Post,
  newOffer: S.NewOffer,
  create: S.Create,
  proDoneDetail: S.ProDoneDetail,
  sendOffer: S.SendOffer,
  offersList: S.OffersList,
  offerDetail: S.OfferDetail,
  job: S.Job,
  booking: S.Booking,
  jobDetail: S.JobDetail,
  rate: S.Rate,
  report: S.Report,
  endAsk: S.EndAsk,
  doneDetail: S.DoneDetail,
  profile: S.Profile,
  chats: S.Chats,
  chat: S.Chat,
  notifs: S.Notifs,
  settings: S.Settings,
}
const NAV_CUSTOMER = [
  ['home', 'Home', 'home'],
  ['explore', 'Explore', 'search'],
  ['post', '', 'plus'],
  ['requests', 'Requests', 'list'],
  ['me', 'Me', 'user'],
]
const NAV_PRO = [
  ['jobs', 'Jobs', 'home'],
  ['explore', 'Explore', 'search'],
  ['newOffer', '', 'plus'],
  ['offers', 'Offers', 'list'],
  ['me', 'Me', 'user'],
]
const TABS = new Set(['home', 'explore', 'requests', 'me', 'jobs', 'offers'])

function Shell() {
  const { s, route, reset, go, toast } = useApp()
  const Screen = ROUTES[route.name] || S.Welcome
  const nav = s.view === 'pro' ? NAV_PRO : NAV_CUSTOMER
  const showNav = TABS.has(route.name) && s.user
  return (
    <div className={'phone' + (showNav ? ' hasnav' : '') + (TABS.has(route.name) ? '' : ' narrow')}>
      <div className="screen" key={route.name + JSON.stringify(route.params).slice(0, 40)}>
        <Screen params={route.params} />
      </div>
      {showNav && (
        <nav className="nav">
          <div className="brand" style={{ display: 'none' }}>
            Who<i>Can</i>
          </div>
          {nav.map(([k, l, ic]) =>
            k === 'post' ? (
              <button
                key={k}
                className="plus"
                aria-label="New"
                data-label="Post a request"
                onClick={() => go(k)}
              >
                <Icon n="plus" s={22} />
              </button>
            ) : k === 'newOffer' ? (
              <React.Fragment key={k}>
                <button
                  className="plus plus-m"
                  aria-label="Post"
                  data-label="Post"
                  onClick={() => go('create')}
                >
                  <Icon n="plus" s={22} />
                </button>
                <div className="postbtns">
                  <button className="pb solid" onClick={() => go('newOffer')}>
                    <Icon n="plus" s={18} /> Post an offer
                  </button>
                  <button className="pb line" onClick={() => go('post')}>
                    <Icon n="plus" s={18} /> Post a request
                  </button>
                </div>
              </React.Fragment>
            ) : (
              <button key={k} className={route.name === k ? 'on' : ''} onClick={() => reset(k)}>
                <Icon n={ic} s={20} />
                <span>{l}</span>
              </button>
            ),
          )}
        </nav>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
