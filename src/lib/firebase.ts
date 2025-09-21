// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  "projectId": "studio-7490628185-e3236",
  "appId": "1:998796283591:web:8acb758b7e78d89fc7f8e2",
  "apiKey": "AIzaSyCZCxsGmY5QkOwS-SnonwsEfT7-3H2IkgY",
  "authDomain": "studio-7490628185-e3236.firebaseapp.com",
  "storageBucket": "studio-7490628185-e3236.appspot.com",
  "messagingSenderId": "998796283591",
  "measurementId": "G-5G01SM8D3K"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { db, auth, storage };
