# WhoCan

Find someone who can. A marketplace for any kind of service: customers post a job, pros send offers, the customer compares and picks, then rates the work.

This first version runs entirely in the browser. Everything you create (requests, offers, chats, notifications) is saved on your device in localStorage under `whocan:v1`. Your own lists start empty. The people and jobs you see (the pros, "You might like", the jobs a pro sees) are sample data.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs /dist, ready to host anywhere
```

To put it online: push this folder to GitHub, then import the repo in Vercel or Netlify. No settings needed (build command `npm run build`, output folder `dist`).

## What you can do

- **Sign up** and choose I need something done or I offer a service. Pros pick their trade and the broad job types they can do (at least 3 is encouraged).
- **Customer:** post a request (type of work, photo, date or deadline, budget) and watch offers arrive, open Details, accept, mark done, rate, or report an issue. Chat with any pro. Browse Explore and pro profiles.
- **Pro:** see jobs that match your picked job types (your main type first, then the others), send an offer, post ready-to-book offers on your profile, and mark accepted jobs as done.
- A customer can become a pro from Me or Settings, and then switch sides with the small link at the bottom of Me.
- Log out clears everything saved on this device, so you can sign up again and see the empty states.

## How the pretend people work

With no backend yet, `src/store.jsx` has a `simulate()` function that runs every second or so. When you post a request, three sample pros send offers after about 5, 11 and 18 seconds. When you send an offer, the sample customer accepts after about 14 seconds. Chat replies are canned. Replace these with real database calls when you add a backend.

## Files

- `src/data.js` sample pros and jobs
- `src/illustrations.js` the 12 job types, their example jobs, and illustrations
- `src/store.jsx` all state and actions, saved to localStorage
- `src/screens.jsx` every screen
- `src/ui.jsx` shared pieces (pills, photo box, tabs)
- `src/styles.css` the look (black, burnt orange, white, Outfit)
- `public/img` sample photos (low resolution)

## Next steps

1. Backend (for example Supabase): accounts, requests, offers, chat in real time, photo uploads.
2. Matching: use job type, area and distance, urgency and budget to decide who sees which request.
3. Replace the sample photos and write real ID verification for pros.
