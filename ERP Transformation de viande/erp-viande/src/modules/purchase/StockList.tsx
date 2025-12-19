import React, { useEffect, useState } from 'react';
import { stockService } from '../../services/stockService';
import type { StockItem } from '../../types/stock';
import { format } from 'date-fns';
import { Package, RefreshCw } from 'lucide-react';

export const StockList: React.FC<{ refreshTrigger: number }> = ({ refreshTrigger }) => {
    const [stocks, setStocks] = useState<StockItem[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchStocks = async () => {
        setLoading(true);
        try {
            const data = await stockService.getAllStock();
            setStocks(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStocks();
    }, [refreshTrigger]);

    if (loading && stocks.length === 0) {
        return <div className="text-center p-8 text-gray-500">Chargement des données...</div>;
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center text-lg">
                    <Package className="w-5 h-5 mr-2 text-blue-600" />
                    Inventaire Actuel
                    <span className="ml-3 text-xs font-normal text-gray-500 bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded-full">{stocks.length} lots</span>
                </h3>
                <button
                    onClick={fetchStocks}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-all duration-300"
                    title="Actualiser"
                >
                    <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/30">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Lot Interne</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Produit</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Fournisseur</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Quantité</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Reçu le</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Statut</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                        {stocks.map((stock) => (
                            <tr key={stock.id} className="hover:bg-blue-50/50 dark:hover:bg-gray-700/50 transition-colors group">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400 font-mono bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded">
                                        {stock.internalLotId}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                    {stock.productName}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                    <div className="flex flex-col">
                                        <span>{stock.supplierName}</span>
                                        <span className="text-xs text-gray-400">{stock.supplierLotId}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white font-mono">
                                    {stock.quantity} {stock.unit}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                    {format(stock.receivedAt, 'dd/MM/yyyy')}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full shadow-sm
                    ${stock.status === 'IN_STOCK' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300 border border-green-200 dark:border-green-800' :
                                            stock.status === 'IN_PRODUCTION' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800' : 'bg-gray-100 text-gray-800 border border-gray-200'}
                  `}>
                                        <span className={`w-2 h-2 rounded-full mr-2 self-center ${stock.status === 'IN_STOCK' ? 'bg-green-500' :
                                                stock.status === 'IN_PRODUCTION' ? 'bg-yellow-500' : 'bg-gray-500'
                                            }`} />
                                        {stock.status.replace('_', ' ')}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {stocks.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-6 py-4 text-center text-gray-500 text-sm">Aucun stock trouvé.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
