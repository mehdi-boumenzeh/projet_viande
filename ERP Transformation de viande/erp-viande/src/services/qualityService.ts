import { db } from './firebase';
import { collection, addDoc, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';

export interface QualityLog {
    id: string;
    room: string;
    temp: string;
    status: 'normal' | 'warning';
    time: string;
    createdAt: Date;
}

const COLLECTION_NAME = 'quality_logs';

export const qualityService = {
    addLog: async (data: Omit<QualityLog, 'id' | 'createdAt'>) => {
        const newLog = {
            ...data,
            createdAt: new Date()
        };
        const docRef = await addDoc(collection(db, COLLECTION_NAME), newLog);
        return { id: docRef.id, ...newLog } as QualityLog;
    },

    getLogs: async (): Promise<QualityLog[]> => {
        const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(data.createdAt)
            } as QualityLog;
        });
    }
};
