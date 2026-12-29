# Atelier Interactive Studio — starter prototype

## Run locally
1. Install Node.js LTS: https://nodejs.org/
2. Extract this folder and open a terminal in it.
3. Run `npm install` then `npm run dev`.
4. Open the local URL Vite prints.

## Deploy to Vercel
1. Sign in at https://vercel.com/ and create a GitHub repository containing these files.
2. In Vercel choose **Add New → Project** and import that repository.
3. Select **Vite**. Build command: `npm run build`; output directory: `dist`.
4. Deploy. Vercel supplies a free `*.vercel.app` address. No custom domain is needed.

## Included
- React + Phaser 3 starter
- Interactive room prototype with clickable calendar, computer, speakers, projects, door and THE VISION hotspots
- Room status switcher (visual demo only)
- Intro overlay with immediate skip button

## Not connected yet
Bookings, real availability, admin authentication, customer data, file delivery, payments and automatic room-state scheduling are not implemented. Do not enter real customer information.

Next: replace placeholder room geometry with layered pixel-art assets, then connect a database and booking workflow.
