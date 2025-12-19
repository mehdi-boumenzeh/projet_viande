export interface StockItem {
    id: string;
    internalLotId: string; // Ref Unique Interne
    supplierLotId: string;
    supplierName: string;
    productName: string;
    quantity: number;
    unit: 'kg' | 'unit';
    receivedAt: Date;
    receivedBy: string; // UserId
    status: 'IN_STOCK' | 'IN_PRODUCTION' | 'CONSUMED' | 'EXPIRED';
    expiryDate?: Date;
    notes?: string;
}

export type CreateStockData = Omit<StockItem, 'id' | 'internalLotId' | 'receivedAt' | 'status'>;
