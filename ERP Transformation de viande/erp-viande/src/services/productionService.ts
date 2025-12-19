import { db } from './firebase';
import { collection, addDoc, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';

export interface ProductionOrder {
    id: string;
    lotId: string;
    type: string;
    operator: string;
    status: 'En cours' | 'Terminé';
    startTime: Date;
    quantityOut?: number;
}

const COLLECTION_NAME = 'productions';

export const productionService = {
    addProduction: async (data: Omit<ProductionOrder, 'id' | 'startTime' | 'status'>) => {
        const newOrder = {
            ...data,
            status: 'En cours',
            startTime: new Date() // Firestore will convert this, or we can use Timestamp.now()
        };
        const docRef = await addDoc(collection(db, COLLECTION_NAME), newOrder);
        return { id: docRef.id, ...newOrder } as ProductionOrder;
    },

    getProductions: async (): Promise<ProductionOrder[]> => {
        const q = query(collection(db, COLLECTION_NAME), orderBy('startTime', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                startTime: data.startTime instanceof Timestamp ? data.startTime.toDate() : new Date(data.startTime)
            } as ProductionOrder;
        });
    }
};
