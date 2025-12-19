import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// PLACEHOLDER CONFIGURATION
// User must replace these values with their actual Firebase project keys
const firebaseConfig = {
    apiKey: "AIzaSyBgi4UbunF_h7D2SQcNDDW8qdm0IqBILCI",
    authDomain: "erp-viande-45f7a.firebaseapp.com",
    projectId: "erp-viande-45f7a",
    storageBucket: "erp-viande-45f7a.firebasestorage.app",
    messagingSenderId: "181337896166",
    appId: "1:181337896166:web:f4ebdb143653a8847c7727"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
