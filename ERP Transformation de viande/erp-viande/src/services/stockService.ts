import { db } from './firebase';
import { collection, addDoc, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import type { StockItem, CreateStockData } from '../types/stock';

const STOCK_COLLECTION = 'stocks';

// Helper to generate a unique Internal Lot ID (e.g., LOT-YYYYMMDD-XXXX)
const generateLotId = () => {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `LOT-${dateStr}-${random}`;
};

export const stockService = {
    addStock: async (data: CreateStockData, userId: string): Promise<string> => {
        const newStock: Omit<StockItem, 'id'> = {
            ...data,
            internalLotId: generateLotId(),
            receivedAt: new Date(), // This will be converted to Timestamp by Firestore, but we should handle it
            receivedBy: userId,
            status: 'IN_STOCK'
        };

        // Firestore requires plain objects, so ensure dates are handled if using custom Converters or just let JS SDK handle Date objects
        const docRef = await addDoc(collection(db, STOCK_COLLECTION), newStock);
        return docRef.id;
    },

    getAllStock: async (): Promise<StockItem[]> => {
        const q = query(collection(db, STOCK_COLLECTION), orderBy('receivedAt', 'desc'));
        const snapshot = await getDocs(q);

        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                receivedAt: (data.receivedAt as Timestamp).toDate(),
                expiryDate: data.expiryDate ? (data.expiryDate as Timestamp).toDate() : undefined
            } as StockItem;
        });
    }
};
