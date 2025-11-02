import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDh8mWRXhDjof6shUyzjIF4pTQt3IkTzXI",
  authDomain: "test-8f85b.firebaseapp.com",
  projectId: "test-8f85b",
  storageBucket: "test-8f85b.firebasestorage.app",
  messagingSenderId: "936742634141",
  appId: "1:936742634141:web:61fc2a227c909a653cca74",
  measurementId: "G-HEH2GE8JH5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export default app;