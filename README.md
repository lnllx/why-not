# WHY NOT. — starter PWA

A mobile-first, international social discovery prototype.

## Run locally
1. Install Node.js on a computer.
2. In this folder run `npm install`
3. Run `npm run dev`
4. Open the local URL shown by Vite.

## Included in this first prototype
- Responsive web app layout
- English / French language toggle
- Worldwide city/place search against sample content
- Discover, friendship/dating filters
- Create a sample outing and send simulated join requests
- Installable-PWA manifest starter

## Important
This is a front-end prototype. Profiles, plans, join requests and messages are sample/local UI state only. It is not connected to a live database, authentication, maps, notifications, or real users. Do not publish it as a live social network until backend, privacy, moderation, reporting/blocking, age-gating and security controls are implemented and tested.

## Next development milestone
Connect Supabase authentication and database with strict Row Level Security. Store only approximate public location; never expose a member's exact GPS coordinates. Require mutual consent before private messaging. Add report/block and robust 18+ onboarding before any public launch.
