import React, { useState } from 'react';
import { ReceiveMaterial } from '../modules/purchase/ReceiveMaterial';
import { StockList } from '../modules/purchase/StockList';

export const Purchase: React.FC = () => {
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Achat & Stock</h1>
            <ReceiveMaterial onSuccess={() => setRefreshTrigger(prev => prev + 1)} />
            <StockList refreshTrigger={refreshTrigger} />
        </div>
    );
};
