# WhoCan

**Find someone who can.**

WhoCan is a marketplace for any kind of everyday service: cleaning, makeup, repairs, carpentry, design, tech help and more. A customer posts what they need (or browses pros), pros send offers, and the customer compares, accepts, marks the job done and rates it. Payment happens between the two people, outside the app.

## Team

- Nma Ndidi

## AI tools used

- **Claude (Anthropic):** helped build the app code, tidy the code structure, write this README and prepare the pitch.

## Sprint contributions

Everything in this repo was built during the hackathon. There is no older work in it.

- Customer side: posting requests, comparing offers, booking ready-to-book offers, chat, ratings, reporting an issue and requesting again
- Pro side: jobs matched to their trade, sending offers, posting offers and requests, booking requests, finished-job pages
- Explore, search and filters, a phone layout and a wide desktop layout
- Code quality setup (ESLint and Prettier)

## How it works

1. **Sign up** as someone who needs something done, or as a pro who offers a service.
2. **Customers** post a request (type of work, photo, date or deadline, budget) or browse Explore and pro profiles. Offers arrive, and the customer opens Details, accepts one, chats, marks the job done and rates it. They can report an issue, end the work, or request a finished job again in one tap.
3. **Pros** see jobs that match what they can do, open the details, and send an offer. They can also post ready-to-book offers on their profile, and customers can book those directly.

## Features

- 12 job types, with example jobs for each
- Requests with photo, optional date, time and budget
- Offers matched to the type of work, with times based on the customer's deadline
- Waiting, In progress and Done tabs, with a full job page
- Ready-to-book offers and booking requests for pros
- Ratings, reviews, and reporting an issue
- Chat and notifications
- Explore with search, job type filters and ready-to-book or pro views
- Works on phones and on a wide desktop screen

## Tech

- React 18 and Vite
- Plain CSS (Outfit font)
- State saved in the browser (localStorage), no backend yet
- ESLint and Prettier for code quality

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # outputs /dist, ready to host anywhere
npm run lint      # check the code
npm run format    # tidy the formatting
```

To put it online, push this folder to GitHub and import the repo in Vercel or Netlify. No settings needed (build command `npm run build`, output folder `dist`).

## Project structure

```
src/
  main.jsx            entry point
  App.jsx             router, layout and bottom nav
  store.jsx           all state and actions, saved to localStorage
  data.js             sample pros, ready-to-book offers and jobs
  illustrations.js    the 12 job types and their illustrations
  ui.jsx              shared pieces (buttons, tabs, photo picker, empty states)
  styles.css          the look (black, burnt orange, white)
  screens/
    index.js          lists every screen for the router
    shared.jsx        pieces used by several screens
    onboarding.jsx    welcome, sign up, become a pro
    browse.jsx        home, explore, pro profiles
    requests.jsx      post, offers, job, rate, report, done
    pro.jsx           jobs, job details, send offer, bookings
    account.jsx       Me and settings
    messages.jsx      chats and notifications
public/img            sample photos
```

## Sample data and the pretend people

There is no backend yet, so the pros, jobs and photos are sample data, and your own requests, offers and chats are saved on your device under `whocan:v1`. Logging out clears them.

To make the app feel alive, `simulate()` in `src/store.jsx` runs every second or so. When you post a request, sample pros send offers after a few seconds. When you send an offer, a sample customer replies and can book it. Chat replies are canned. These are the parts to replace with real database calls.

## Next steps

1. Backend (for example Supabase): accounts, requests, offers, real-time chat, photo uploads.
2. Smarter matching using job type, area, distance, urgency and budget.
3. ID verification for pros, and in-app payments if needed.
