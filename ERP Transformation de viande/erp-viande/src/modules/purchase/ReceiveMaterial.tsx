import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { stockService } from '../../services/stockService';
import { useAuth } from '../../contexts/AuthContext';
import type { CreateStockData } from '../../types/stock';
import { Save, AlertCircle } from 'lucide-react';

export const ReceiveMaterial: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
    const { register, handleSubmit, reset } = useForm<CreateStockData>();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const onSubmit = async (data: CreateStockData) => {
        if (!user) return;
        setLoading(true);
        setError('');

        // Ensure numbers are numbers
        data.quantity = Number(data.quantity);
        if (data.expiryDate) {
            data.expiryDate = new Date(data.expiryDate);
        }

        try {
            await stockService.addStock(data, user.uid);
            reset();
            onSuccess();
        } catch (err) {
            console.error(err);
            setError("Erreur lors de l'enregistrement du stock.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden mb-8 transform transition-all hover:shadow-xl">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6">
                <h3 className="text-xl font-bold text-white flex items-center">
                    <Save className="w-6 h-6 mr-3 text-blue-100" />
                    Nouvelle Réception
                </h3>
                <p className="text-blue-100 mt-1 text-sm">Enregistrez les matières premières entrant dans l'usine.</p>
            </div>

            <div className="p-8">

                {error && (
                    <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-md flex items-center">
                        <AlertCircle className="w-5 h-5 mr-2" />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Nom du Fournisseur</label>
                        <input
                            {...register('supplierName', { required: true })}
                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all bg-gray-50 dark:bg-gray-700/50 dark:text-white p-3"
                            placeholder="ex: Viande SA"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">N° Lot Fournisseur</label>
                        <input
                            {...register('supplierLotId', { required: true })}
                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all bg-gray-50 dark:bg-gray-700/50 dark:text-white p-3 font-mono"
                            placeholder="SUP-12345"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Nom du Produit</label>
                        <input
                            {...register('productName', { required: true })}
                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all bg-gray-50 dark:bg-gray-700/50 dark:text-white p-3"
                            placeholder="ex: Bavette de Boeuf"
                        />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2 space-y-2">
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Quantité</label>
                            <input
                                type="number"
                                step="0.01"
                                {...register('quantity', { required: true })}
                                className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all bg-gray-50 dark:bg-gray-700/50 dark:text-white p-3"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Unité</label>
                            <select
                                {...register('unit')}
                                className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all bg-gray-50 dark:bg-gray-700/50 dark:text-white p-3"
                            >
                                <option value="kg">kg</option>
                                <option value="unit">unité</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Date d'Expiration</label>
                        <input
                            type="date"
                            {...register('expiryDate')}
                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all bg-gray-50 dark:bg-gray-700/50 dark:text-white p-3"
                        />
                    </div>

                    <div className="md:col-span-2 flex justify-end mt-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:opacity-50 transform hover:scale-105 transition-all shadow-md hover:shadow-lg"
                        >
                            {loading ? 'Traitement...' : 'Enregistrer le Stock'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
