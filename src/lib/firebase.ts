// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  "projectId": "baqra-mandi-manager",
  "appId": "1:73441582169:web:91b08839dfd9c9ad04e548",
  "storageBucket": "baqra-mandi-manager.firebasestorage.app",
  "apiKey": "AIzaSyCKW-35VeZKE956fG4Px5wyFIHs8qj9mYI",
  "authDomain": "baqra-mandi-manager.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "73441582169"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, db, storage };
