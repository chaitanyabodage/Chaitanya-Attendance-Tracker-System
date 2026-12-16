# Chaitanya Attendance Tracker

The app uses React and Vite for its frontend, Firebase for sign-in and cloud data, and an Express server for local development. npm is the package manager.

## Run locally

From the repository folder:

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verify and build

```sh
npm run lint
npm run build
```

The local Express production server can be started after building:

```sh
npm start
```

## Deploy to Vercel

Connect this GitHub repository to a Vercel project. The included `vercel.json` builds the Vite frontend into `dist`. Firebase handles cloud storage and authentication; add the deployed Vercel hostname to Firebase Authentication's authorized domains to enable Google sign-in there.
