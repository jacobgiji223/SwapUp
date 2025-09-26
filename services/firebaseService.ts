
import { doc, getDoc, setDoc, collection, addDoc, getDocs, query, where, updateDoc, Timestamp } from "firebase/firestore";
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { db, auth } from '../firebase';
import type { User, Skill } from '../types';

// User Management
export const getUser = async (uid: string): Promise<User | null> => {
    const userDoc = await getDoc(doc(db, "users", uid));
    return userDoc.exists() ? userDoc.data() as User : null;
};

export const createNewUser = async (uid: string, email: string, name: string): Promise<User> => {
    const newUser: User = {
        uid,
        email,
        name,
        avatarUrl: `https://picsum.photos/seed/${uid}/200`,
        location: 'Not set',
        lat: 0,
        lng: 0,
        memberSince: Timestamp.now(),
        credits: 10, // Starting credits
        skillsOffered: [],
        bio: 'Welcome to SkillSwap! Tell us about yourself.',
        rating: 0,
        openToVolunteering: false,
        volunteeringSkills: [],
    };
    await setDoc(doc(db, "users", uid), newUser);
    return newUser;
};

export const updateUser = (uid: string, data: Partial<User>) => {
    return updateDoc(doc(db, "users", uid), data);
};

// Authentication
export const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    const existingUser = await getUser(user.uid);
    if (!existingUser) {
        await createNewUser(user.uid, user.email!, user.displayName!);
    }
};

export { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut };

// Skill Management
export const addSkill = (skillData: Omit<Skill, 'id'>) => {
    return addDoc(collection(db, 'skills'), skillData);
};

export const getAllSkills = async (): Promise<Skill[]> => {
    const skillsSnapshot = await getDocs(collection(db, "skills"));
    return skillsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Skill));
};

export const getSkillsByUserId = async (userId: string): Promise<Skill[]> => {
    const q = query(collection(db, "skills"), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Skill));
};


// Swap Management
export const getSwapsForUser = async (userId: string) => {
    const teachingQuery = query(collection(db, "swaps"), where("teacherId", "==", userId));
    const learningQuery = query(collection(db, "swaps"), where("learnerId", "==", userId));
    
    const [teachingSnapshot, learningSnapshot] = await Promise.all([getDocs(teachingQuery), getDocs(learningQuery)]);

    const swaps = new Map();
    teachingSnapshot.forEach(doc => swaps.set(doc.id, { ...doc.data(), id: doc.id }));
    learningSnapshot.forEach(doc => swaps.set(doc.id, { ...doc.data(), id: doc.id }));

    return Array.from(swaps.values());
};

// Volunteer Management
export const getVolunteers = async (): Promise<User[]> => {
    const q = query(collection(db, "users"), where("openToVolunteering", "==", true));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as User);
};
