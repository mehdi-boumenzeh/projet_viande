
import React, { useState, useEffect } from 'react';
import { ShieldCheck, Thermometer, FileText, ClipboardCheck, AlertTriangle, CheckCircle, Search, Filter } from 'lucide-react';
import { qualityService } from '../services/qualityService';
import type { QualityLog } from '../services/qualityService';

export const Quality: React.FC = () => {
    const [activeTab, setActiveTab] = useState('haccp');
    const [logs, setLogs] = useState<QualityLog[]>([]);
    const [newLog, setNewLog] = useState({
        room: 'Chambre Froide 1',
        temp: ''
    });

    useEffect(() => {
        const fetchLogs = async () => {
            const data = await qualityService.getLogs();
            setLogs(data);
        };
        fetchLogs();
    }, []);

    const handleRecordTemperature = async () => {
        if (!newLog.temp) return;

        await qualityService.addLog({
            room: newLog.room,
            temp: newLog.temp,
            status: Number(newLog.temp) > 4 && newLog.room.includes('Chambre') ? 'warning' : 'normal',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });

        // Refresh logs
        const data = await qualityService.getLogs();
        setLogs(data);

        setNewLog({ room: 'Chambre Froide 1', temp: '' });
        setActiveTab('haccp');
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Qualité & HACCP</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Contrôles sanitaires, relevés de températures et conformité.</p>
                </div>
                <button
                    onClick={() => setActiveTab(activeTab === 'new' ? 'haccp' : 'new')}
                    className={`flex items - center px - 4 py - 2 ${activeTab === 'new' ? 'bg-gray-600' : 'bg-red-600'} text - white rounded - lg hover: opacity - 90 transition - all shadow - md hover: shadow - lg`}
                >
                    <Thermometer className="w-5 h-5 mr-2" />
                    {activeTab === 'new' ? 'Retour au Tableau' : 'Nouveau Relevé'}
                </button>
            </div>

            {activeTab === 'new' ? (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 max-w-3xl mx-auto">
                    <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white border-b pb-4 dark:border-gray-700">Enregistrer un relevé de température</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Zone</label>
                            <select
                                value={newLog.room}
                                onChange={(e) => setNewLog({ ...newLog, room: e.target.value })}
                                className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 p-3"
                            >
                                <option>Chambre Froide 1</option>
                                <option>Chambre Froide 2</option>
                                <option>Atelier Découpe</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Température (°C)</label>
                            <input
                                type="number"
                                step="0.1"
                                value={newLog.temp}
                                onChange={(e) => setNewLog({ ...newLog, temp: e.target.value })}
                                className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 p-3"
                                placeholder="4.0"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <button
                            onClick={handleRecordTemperature}
                            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                            Enregistrer
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center">
                            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full text-green-600 mr-4">
                                <ShieldCheck className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-base font-bold text-gray-600 dark:text-gray-300">Conformité Globale</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">98%</p>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center">
                            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600 mr-4">
                                <ClipboardCheck className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-base font-bold text-gray-600 dark:text-gray-300">Contrôles Aujourd'hui</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{logs.length}/12</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Temperature Logs */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                                <Thermometer className="w-5 h-5 mr-2 text-red-500" />
                                Relevés de Température (Frigos)
                            </h3>
                            <div className="space-y-4">
                                {logs.map((log, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">{log.room}</p>
                                            <p className="text-xs text-gray-500">{log.time}</p>
                                        </div>
                                        <div className={`flex items - center px - 3 py - 1 rounded - full text - sm font - bold ${log.status === 'normal' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            } `}>
                                            {log.temp}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Cleaning Checklist */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                                <ClipboardCheck className="w-5 h-5 mr-2 text-blue-500" />
                                Plan de Nettoyage (Fin de Poste)
                            </h3>
                            <div className="space-y-3">
                                {['Désinfection tables de découpe', 'Nettoyage sols', 'Vidange machines sous-vide', 'Lavage bacs 15kg'].map((task, i) => (
                                    <label key={i} className="flex items-center p-3 hover:bg-gray-50 dark:bg-gray-700/50 rounded-lg transition-colors cursor-pointer">
                                        <input type="checkbox" className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
                                        <span className="ml-3 text-gray-700 dark:text-gray-200">{task}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
