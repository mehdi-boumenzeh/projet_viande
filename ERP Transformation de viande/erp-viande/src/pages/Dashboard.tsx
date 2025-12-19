import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ShoppingCart, Activity, AlertTriangle, ArrowRight, PlusCircle } from 'lucide-react';
import { stockService } from '../services/stockService';
import { productionService } from '../services/productionService';
import { salesService } from '../services/salesService';
import { qualityService } from '../services/qualityService';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const [metrics, setMetrics] = useState({
        activeLots: 0,
        orders: 0,
        production: 0,
        alerts: 0
    });
    const [recentActivity, setRecentActivity] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Fetch all data in parallel
                const [stocks, productions, orders, qualityLogs] = await Promise.all([
                    stockService.getAllStock(),
                    productionService.getProductions(),
                    salesService.getOrders(),
                    qualityService.getLogs()
                ]);

                // Calculate metrics
                const activeLots = stocks.filter(s => s.status === 'IN_STOCK').length;
                const activeOrders = orders.filter(o => o.status !== 'Livré').length;
                const activeProduction = productions.filter(p => p.status === 'En cours').length;
                const alerts = qualityLogs.filter(log => log.status === 'warning').length;

                setMetrics({
                    activeLots,
                    orders: activeOrders,
                    production: activeProduction,
                    alerts
                });

                // Get recent stock activity (last 5 items)
                const recentStocks = stocks.slice(0, 5).map(stock => ({
                    type: 'stock',
                    message: `Réception Lot ${stock.internalLotId}`,
                    time: stock.receivedAt
                }));

                setRecentActivity(recentStocks);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const stats = [
        { label: 'Lots Actifs', value: loading ? '...' : metrics.activeLots.toString(), color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30', icon: Package },
        { label: 'Commandes', value: loading ? '...' : metrics.orders.toString(), color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30', icon: ShoppingCart },
        { label: 'Production', value: loading ? '...' : metrics.production.toString(), color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30', icon: Activity },
        { label: 'Alertes', value: loading ? '...' : metrics.alerts.toString(), color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30', icon: AlertTriangle },
    ];

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-8 tracking-tight">Tableau de Bord</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.label} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 group cursor-default">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`p-3 rounded-lg ${stat.bg} ${stat.color} transition-colors group-hover:bg-opacity-80`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                        </div>
                        <p className="text-base font-bold text-gray-600 dark:text-gray-300">{stat.label}</p>
                        <p className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Quick Actions */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-6 flex items-center">
                        <PlusCircle className="w-5 h-5 mr-2 text-blue-500" />
                        Actions Rapides
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button onClick={() => navigate('/purchase')} className="flex flex-col p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-md bg-gray-50 dark:bg-gray-700/30 hover:bg-white dark:hover:bg-gray-700 transition-all duration-200 group text-left">
                            <span className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">Réception Stock</span>
                            <span className="text-sm text-gray-500 dark:text-gray-400 mt-1">Enregistrer un nouvel arrivage matière</span>
                            <div className="mt-4 self-end text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                <ArrowRight className="w-5 h-5" />
                            </div>
                        </button>
                        <button onClick={() => navigate('/production')} className="flex flex-col p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 hover:shadow-md bg-gray-50 dark:bg-gray-700/30 hover:bg-white dark:hover:bg-gray-700 transition-all duration-200 group text-left">
                            <span className="font-semibold text-gray-900 dark:text-white group-hover:text-purple-600 transition-colors">Lancer Production</span>
                            <span className="text-sm text-gray-500 dark:text-gray-400 mt-1">Démarrer un ordre de fabrication</span>
                            <div className="mt-4 self-end text-purple-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                <ArrowRight className="w-5 h-5" />
                            </div>
                        </button>
                        <button onClick={() => navigate('/sales')} className="flex flex-col p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-green-500 dark:hover:border-green-500 hover:shadow-md bg-gray-50 dark:bg-gray-700/30 hover:bg-white dark:hover:bg-gray-700 transition-all duration-200 group text-left">
                            <span className="font-semibold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors">Nouvelle Commande</span>
                            <span className="text-sm text-gray-500 dark:text-gray-400 mt-1">Créer une commande client</span>
                            <div className="mt-4 self-end text-green-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                <ArrowRight className="w-5 h-5" />
                            </div>
                        </button>
                        <button onClick={() => navigate('/quality')} className="flex flex-col p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-red-500 dark:hover:border-red-500 hover:shadow-md bg-gray-50 dark:bg-gray-700/30 hover:bg-white dark:hover:bg-gray-700 transition-all duration-200 group text-left">
                            <span className="font-semibold text-gray-900 dark:text-white group-hover:text-red-600 transition-colors">Signaler NC</span>
                            <span className="text-sm text-gray-500 dark:text-gray-400 mt-1">Déclarer une non-conformité</span>
                            <div className="mt-4 self-end text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                <ArrowRight className="w-5 h-5" />
                            </div>
                        </button>
                    </div>
                </div>

                {/* Activity Feed */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-6">Activité Récente</h2>
                    <div className="space-y-4">
                        {loading ? (
                            <p className="text-sm text-gray-500 text-center">Chargement...</p>
                        ) : recentActivity.length > 0 ? (
                            recentActivity.map((activity, i) => (
                                <div key={i} className="flex items-start pb-4 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0">
                                    <div className="w-2 h-2 mt-2 rounded-full bg-blue-500 mr-3"></div>
                                    <div>
                                        <p className="text-sm text-gray-800 dark:text-gray-200 font-medium">{activity.message}</p>
                                        <p className="text-xs text-gray-500">
                                            {formatDistanceToNow(activity.time, { addSuffix: true, locale: fr })}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-gray-500 text-center">Aucune activité récente</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
