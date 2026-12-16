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

## Security setup

- Enable **Email/Password** in Firebase Authentication. Email registrations must verify their address before the app allows access.
- Set Firebase's server-side password policy to require at least 12 characters; the registration form enforces the same minimum.
- Deploy the checked-in `firestore.rules`. They restrict user documents to the matching signed-in UID, disallow listing users, and permit an owner to delete their own document for account deletion.
- Add the production Vercel hostname to Firebase Authentication's authorized domains.

Passwords are handled by Firebase Authentication and are never written to Firestore or browser storage. The Vercel build deploys the Firebase-backed frontend; Express is used for local development.

Users can permanently remove their account from **Profile → Delete my account**. Deletion requires reauthentication and removes that user's Firestore document, Firebase Authentication account, and local cache.
