# Firebase Setup Guide

To check if the application works with real data, you need to connect it to a Firebase project.

## 1. Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Click **"Add project"** and name it `erp-viande` (or similar).
3. Disable Google Analytics (not needed for now) and create the project.

## 2. Enable Services
### Authentication
1. Go to **Build > Authentication**.
2. Click **"Get Started"**.
3. Select **"Email/Password"** and enable the **"Email/Password"** switch. Click **Save**.
4. Go to the **Users** tab and click **"Add user"**.
   - Email: `admin@example.com`
   - Password: `password123`
   (We will use this to log in).

### Firestore Database
1. Go to **Build > Firestore Database**.
2. Click **"Create database"**.
3. Choose a location (e.g., `eur3` for Europe).
4. **Important**: Start in **Salesforce Mode** or **Test Mode**.
   - Choose **Test Mode** for now to avoid permission issues during development.
   - Click **Create**.

## 3. Get Configuration Keys
1. Click the **Gear icon** (Project Settings) next to "Project Overview".
2. Scroll down to "Your apps" and click the **Web icon (`</>`)**.
3. Register the app (nickname: `erp-web`).
4. You will see a `firebaseConfig` object looks like this:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   };
   ```

## 4. Update the Code
1. Open the file `src/services/firebase.ts` in your editor.
2. Replace the `firebaseConfig` variable with the values from your console.

Once done, save the file. The app will now connect to your real database.
