import { db } from './firebase';
import { collection, addDoc, getDocs, query, orderBy, Timestamp, updateDoc, doc } from 'firebase/firestore';

export interface SalesOrder {
    id: string;
    client: string;
    date: string; // Storing as string for display simplicity based on current UI, or Date if preferred
    deliveryDate: string;
    status: 'En Attente' | 'En Préparation' | 'Expédié' | 'Livré';
    amount: string;
    products: string[]; // List of product IDs or names
    createdAt: Date;
}

const COLLECTION_NAME = 'orders';

export const salesService = {
    addOrder: async (data: Omit<SalesOrder, 'id' | 'status' | 'createdAt'>) => {
        const newOrder = {
            ...data,
            status: 'En Attente',
            createdAt: new Date()
        };
        const docRef = await addDoc(collection(db, COLLECTION_NAME), newOrder);
        return { id: docRef.id, ...newOrder } as SalesOrder;
    },

    getOrders: async (): Promise<SalesOrder[]> => {
        const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(data.createdAt)
            } as SalesOrder;
        });
    },

    updateStatus: async (orderId: string, status: string) => {
        const orderRef = doc(db, COLLECTION_NAME, orderId);
        await updateDoc(orderRef, { status });
    }
};
