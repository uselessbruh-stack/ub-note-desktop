import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  updateProfile,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyA75WE7qsbMgXSGM-FUJMDUGRwhHh1qkx4",
  authDomain: "travelguide-dcf56.firebaseapp.com",
  projectId: "travelguide-dcf56",
  storageBucket: "travelguide-dcf56.appspot.com",
  messagingSenderId: "1051828735227",
  appId: "1:1051828735227:web:5ca8a78f8d68ee86c4b45e"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

export const loginUser = async (email, password, rememberMe = true) => {
  try {
    await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
    const result = await signInWithEmailAndPassword(auth, email, password);
    return { user: result.user, error: null };
  } catch (error) {
    return { user: null, error: getAuthErrorMessage(error.code) };
  }
};

export const registerUser = async (email, password, rememberMe = true, displayName = '') => {
  try {
    await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const trimmedName = displayName.trim();
    if (trimmedName) {
      // Save to Firebase Auth profile
      await updateProfile(result.user, { displayName: trimmedName });
      // Save to Firestore users collection (reliable storage)
      await setDoc(doc(db, 'users', result.user.uid), {
        name: trimmedName,
        email: email.trim(),
        createdAt: new Date().toISOString(),
      });
    }
    return { user: result.user, error: null };
  } catch (error) {
    return { user: null, error: getAuthErrorMessage(error.code) };
  }
};

// Fetch user's display name from Firestore
export const getUserName = async (uid) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return userDoc.data().name || null;
    }
    return null;
  } catch (error) {
    console.error('Error fetching user name:', error);
    return null;
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { error: null };
  } catch (error) {
    return { error: 'Failed to sign out' };
  }
};

function getAuthErrorMessage(code) {
  switch (code) {
    case 'auth/user-not-found':
      return 'No account found with this email';
    case 'auth/wrong-password':
      return 'Incorrect password';
    case 'auth/invalid-credential':
      return 'Invalid email or password';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters';
    case 'auth/invalid-email':
      return 'Please enter a valid email address';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection';
    default:
      return 'Authentication failed. Please try again';
  }
}
