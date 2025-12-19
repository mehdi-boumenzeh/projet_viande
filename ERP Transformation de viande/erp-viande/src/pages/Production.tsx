import React, { useState, useEffect } from 'react';
import { Factory, Clock, CheckCircle, AlertTriangle, Plus } from 'lucide-react';
import { productionService } from '../services/productionService';
import type { ProductionOrder } from '../services/productionService';

export const Production: React.FC = () => {
    const [activeTab, setActiveTab] = useState('current');
    const [productions, setProductions] = useState<ProductionOrder[]>([]);
    const [newOrder, setNewOrder] = useState({
        lotId: 'LOT-2024-001 (Bœuf Carcasse)',
        type: 'Découpe Primaire',
        operator: ''
    });

    useEffect(() => {
        const fetchProductions = async () => {
            const data = await productionService.getProductions();
            setProductions(data);
        };
        fetchProductions();
    }, [activeTab]); // Refresh when tab changes or just on mount/updates

    const handleCreateOrder = async () => {
        if (!newOrder.lotId || !newOrder.operator) {
            alert("Veuillez remplir tous les champs !");
            return;
        }

        await productionService.addProduction({
            lotId: newOrder.lotId,
            type: newOrder.type,
            operator: newOrder.operator
        });

        // Refresh list
        const data = await productionService.getProductions();
        setProductions(data);

        setNewOrder({ lotId: '', type: 'Découpe', operator: '' });
        setActiveTab('current');
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Production & Transformation</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Gérez vos ordres de fabrication et la traçabilité.</p>
                </div>
                <button
                    onClick={() => setActiveTab('new')}
                    className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all shadow-md hover:shadow-lg"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Nouvel Ordre
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-base font-bold text-gray-600 dark:text-gray-300">Lots en Production</p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{productions.length} Lots</h3>
                        </div>
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                            <Clock className="w-6 h-6" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-base font-bold text-gray-600 dark:text-gray-300">Lots Terminés (24h)</p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">15 Lots</h3>
                        </div>
                        <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg text-green-600 dark:text-green-400">
                            <CheckCircle className="w-6 h-6" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-base font-bold text-gray-600 dark:text-gray-300">Incidents / Arrêts</p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">0</h3>
                        </div>
                        <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        {['active', 'history', 'new'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`
                                    py-4 px-1 border-b-2 font-medium text-sm transition-colors
                                    ${activeTab === tab
                                        ? 'border-purple-500 text-purple-600 dark:text-purple-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}
                                `}
                            >
                                {tab === 'active' && 'En Cours'}
                                {tab === 'history' && 'Historique'}
                                {tab === 'new' && 'Nouvel Ordre'}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="p-6">
                    {activeTab === 'active' && (
                        productions.length > 0 ? (
                            <div className="space-y-4">
                                {productions.map((prod) => (
                                    <div key={prod.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow">
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className="font-bold text-gray-900 dark:text-white">{prod.type}</h4>
                                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full dark:bg-blue-900/30 dark:text-blue-300">
                                                {prod.status}
                                            </span>
                                        </div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
                                            <p>Lot: {prod.lotId}</p>
                                            <p>Opérateur: {prod.operator}</p>
                                            <p>Début: {prod.startTime instanceof Date ? prod.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : prod.startTime}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <Factory className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Aucune production en cours</h3>
                                <p className="text-gray-500 mt-1">Lancez un nouvel ordre de fabrication pour commencer.</p>
                                <button onClick={() => setActiveTab('new')} className="mt-4 text-purple-600 hover:text-purple-700 font-medium">
                                    Créer un ordre &rarr;
                                </button>
                            </div>
                        )
                    )}

                    {activeTab === 'new' && (
                        <div className="max-w-2xl mx-auto space-y-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Démarrer une transformation</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Lot Source (Matière Première)</label>
                                    <select
                                        value={newOrder.lotId}
                                        onChange={(e) => setNewOrder({ ...newOrder, lotId: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 p-3"
                                    >
                                        <option>LOT-2024-001 (Bœuf Carcasse)</option>
                                        <option>LOT-2024-002 (Veau Entier)</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Type de Transformation</label>
                                    <select
                                        value={newOrder.type}
                                        onChange={(e) => setNewOrder({ ...newOrder, type: e.target.value })}
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 p-3"
                                    >
                                        <option>Découpe Primaire</option>
                                        <option>Hachage</option>
                                        <option>Conditionnement</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Opérateur Responsable</label>
                                <input
                                    type="text"
                                    value={newOrder.operator}
                                    onChange={(e) => setNewOrder({ ...newOrder, operator: e.target.value })}
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 p-3"
                                    placeholder="Nom de l'opérateur"
                                />
                            </div>

                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={handleCreateOrder}
                                    className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                                >
                                    Lancer l'Ordre
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div className="text-center py-12 text-gray-500">
                            Historique vide.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
