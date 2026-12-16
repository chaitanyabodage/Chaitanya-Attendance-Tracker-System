import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  getAuth,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  User,
  updateProfile,
} from 'firebase/auth';
import { getFirestore, doc, deleteDoc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserProfile, Course, AttendanceRecord, DailySchedule } from '../types';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth();

export const provider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
  const result = await signInWithPopup(auth, provider);
  return result.user;
};

export const registerWithEmail = async (name: string, email: string, password: string) => {
  const normalizedName = name.trim();
  if (normalizedName.length < 2 || normalizedName.length > 80) {
    throw new Error('INVALID_NAME');
  }
  if (password.length < 12) {
    throw new Error('PASSWORD_TOO_SHORT');
  }

  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  try {
    await updateProfile(user, { displayName: normalizedName });
    await sendEmailVerification(user);
  } catch (error) {
    await fbSignOut(auth).catch((signOutError) => {
      console.error('Could not sign out after registration failed:', signOutError);
    });
    throw error;
  }
  await fbSignOut(auth);
};

export const signInWithEmail = async (email: string, password: string) => {
  const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
  await reload(user);

  if (!user.emailVerified) {
    try {
      await sendEmailVerification(user);
    } finally {
      await fbSignOut(auth);
    }
    throw new Error('EMAIL_NOT_VERIFIED');
  }

  return user;
};

export const deleteUserAccount = async (user: User, password?: string) => {
  const hasPasswordProvider = user.providerData.some(({ providerId }) => providerId === 'password');
  const hasGoogleProvider = user.providerData.some(({ providerId }) => providerId === 'google.com');

  if (hasPasswordProvider) {
    if (!user.email || !password) {
      throw new Error('PASSWORD_REQUIRED');
    }
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
  } else if (hasGoogleProvider) {
    await reauthenticateWithPopup(user, provider);
  } else {
    throw new Error('UNSUPPORTED_AUTH_PROVIDER');
  }

  const userDocument = doc(db, 'users', user.uid);
  const documentSnapshot = await getDoc(userDocument);
  if (documentSnapshot.exists()) {
    await deleteDoc(userDocument);
  }
  await deleteUser(user);
};

export const signOut = async () => {
  try {
    await fbSignOut(auth);
  } catch (error) {
    console.error("Sign Out Error:", error);
  }
};

export const getUserDocument = async (userId: string) => {
  try {
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching user document:", error);
    throw error;
  }
};

export const syncUserDocument = async (
  userId: string,
  profile: UserProfile,
  courses: Course[],
  records: AttendanceRecord[],
  schedule: DailySchedule[]
) => {
  try {
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      await updateDoc(docRef, {
        profile,
        courses,
        records,
        schedule,
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(docRef, {
        userId,
        profile,
        courses,
        records,
        schedule,
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    console.error("Error syncing user document:", error);
    throw error;
  }
};
