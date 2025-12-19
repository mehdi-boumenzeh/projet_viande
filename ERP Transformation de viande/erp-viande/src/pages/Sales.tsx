import React, { useState, useEffect } from 'react';
import { ShoppingCart, Users, FolderPlus, Search, Filter } from 'lucide-react';
import { stockService } from '../services/stockService';
import type { StockItem } from '../types/stock';

export const Sales: React.FC = () => {
    const [activeTab, setActiveTab] = useState('orders');
    const [orders, setOrders] = useState([
        { id: 'CMD-2024-101', client: 'Boucherie Modèle', date: '05/12/2024', status: 'En Préparation', amount: '1,250.00 €' },
        { id: 'CMD-2024-102', client: 'Supermarché Local', date: '06/12/2024', status: 'Expédié', amount: '850.50 €' },
        { id: 'CMD-2024-103', client: 'Restaurant Le Grill', date: '07/12/2024', status: 'En Attente', amount: '2,100.00 €' }
    ]);
    const [newOrder, setNewOrder] = useState({
        client: 'Boucherie Modèle',
        deliveryDate: ''
    });
    const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
    const [availableProducts, setAvailableProducts] = useState<StockItem[]>([]);

    useEffect(() => {
        const fetchInventory = async () => {
            try {
                const stocks = await stockService.getAllStock();
                // Filter only items that are IN_STOCK
                const inStockItems = stocks.filter(item => item.status === 'IN_STOCK');
                setAvailableProducts(inStockItems);
            } catch (error) {
                console.error("Failed to fetch inventory", error);
            }
        };
        fetchInventory();
    }, []);

    const handleCreateOrder = () => {
        if (!newOrder.deliveryDate) {
            alert("Veuillez sélectionner une date de livraison");
            return;
        }
        if (selectedProducts.length === 0) {
            alert("Veuillez sélectionner au moins un produit");
            return;
        }

        // Calculate amount based on selected items (mock logic: 10€/kg or 50€/unit)
        const totalAmount = selectedProducts.reduce((sum, id) => {
            const item = availableProducts.find(p => p.id === id);
            if (!item) return sum;
            const price = item.unit === 'kg' ? item.quantity * 10 : item.quantity * 50;
            return sum + price;
        }, 0);

        const order = {
            id: `CMD-2024-${100 + orders.length + 1}`,
            client: newOrder.client,
            date: new Date().toLocaleDateString('fr-FR'),
            status: 'En Attente',
            amount: `${totalAmount.toFixed(2)} €`
        };

        setOrders([order, ...orders]);
        setNewOrder({ client: 'Boucherie Modèle', deliveryDate: '' });
        setSelectedProducts([]);
        setActiveTab('orders');
    };

    const handleStatusChange = (orderId: string, newStatus: string) => {
        setOrders(orders.map(order =>
            order.id === orderId ? { ...order, status: newStatus } : order
        ));
    };

    const toggleProduct = (product: string) => {
        if (selectedProducts.includes(product)) {
            setSelectedProducts(selectedProducts.filter(p => p !== product));
        } else {
            setSelectedProducts([...selectedProducts, product]);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Ventes & Commandes</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Gestion des clients et des expéditions.</p>
                </div>
                <button
                    onClick={() => setActiveTab('new')}
                    className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all shadow-md hover:shadow-lg"
                >
                    <FolderPlus className="w-5 h-5 mr-2" />
                    Nouvelle Commande
                </button>
            </div>

            {/* Filters Bar */}
            {activeTab !== 'new' && (
                <div className="flex gap-4 mb-6">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Rechercher une commande ou un client..."
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-green-500 transition-all"
                        />
                    </div>
                    <button className="flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <Filter className="w-5 h-5 mr-2 text-gray-500" />
                        Filtres
                    </button>
                </div>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        <button
                            onClick={() => setActiveTab('orders')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center ${activeTab === 'orders' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500'}`}
                        >
                            <ShoppingCart className="w-4 h-4 mr-2" />
                            Commandes en cours
                        </button>
                        <button
                            onClick={() => setActiveTab('clients')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center ${activeTab === 'clients' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500'}`}
                        >
                            <Users className="w-4 h-4 mr-2" />
                            Clients
                        </button>
                        {activeTab === 'new' && (
                            <button
                                className="py-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center border-green-500 text-green-600"
                            >
                                <FolderPlus className="w-4 h-4 mr-2" />
                                Nouvelle Commande
                            </button>
                        )}
                    </nav>
                </div>

                <div className="p-6">
                    {activeTab === 'new' ? (
                        <div className="max-w-2xl mx-auto space-y-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Détails de la Commande</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Client</label>
                                    <select
                                        value={newOrder.client}
                                        onChange={(e) => setNewOrder({ ...newOrder, client: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 p-3"
                                    >
                                        <option>Boucherie Modèle</option>
                                        <option>Supermarché Local</option>
                                        <option>Restaurant Le Grill</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date de Livraison</label>
                                    <input
                                        type="date"
                                        value={newOrder.deliveryDate}
                                        onChange={(e) => setNewOrder({ ...newOrder, deliveryDate: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 p-3"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Produits Disponibles</label>
                                <div className="grid grid-cols-1 gap-2 border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/30 max-h-60 overflow-y-auto">
                                    {availableProducts.length === 0 ? (
                                        <p className="text-gray-500 text-sm text-center">Aucun stock disponible.</p>
                                    ) : (
                                        availableProducts.map((item) => (
                                            <label key={item.id} className="flex items-center space-x-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 p-2 rounded transition-colors">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedProducts.includes(item.id)}
                                                    onChange={() => toggleProduct(item.id)}
                                                    className="w-5 h-5 text-green-600 rounded border-gray-300 focus:ring-green-500"
                                                />
                                                <div className="flex flex-col">
                                                    <span className="text-gray-900 dark:text-white font-medium text-sm">
                                                        {item.productName}
                                                    </span>
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                                        {item.internalLotId} • {item.quantity} {item.unit}
                                                    </span>
                                                </div>
                                            </label>
                                        ))
                                    )}
                                </div>
                            </div>
                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={handleCreateOrder}
                                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                >
                                    Valider la Commande
                                </button>
                            </div>
                        </div>
                    ) : activeTab === 'clients' ? (
                        <div className="text-center py-12 text-gray-500">
                            Liste des clients à venir...
                        </div>
                    ) : (
                        /* Orders List */
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700/30">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Référence</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Statut</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Montant</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                                {orders.map((order) => (
                                    <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900 dark:text-white">{order.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{order.client}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <select
                                                value={order.status}
                                                onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                                className={`px-2 py-1 text-xs font-semibold rounded-full border cursor-pointer ${order.status === 'Expédié' ? 'bg-green-100 text-green-800 border-green-200' :
                                                    order.status === 'En Attente' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                                                        'bg-yellow-100 text-yellow-800 border-yellow-200'
                                                    }`}
                                            >
                                                <option value="En Attente">En Attente</option>
                                                <option value="En Préparation">En Préparation</option>
                                                <option value="Expédié">Expédié</option>
                                                <option value="Livré">Livré</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{order.amount}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};
