import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { auth } from '../services/firebase';
import {
    LayoutDashboard,
    Package,
    Factory,
    ShoppingCart,
    ClipboardCheck,
    LogOut,
    Menu,
    X
} from 'lucide-react';

export const DashboardLayout: React.FC = () => {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
    const { user, profile } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await auth.signOut();
        navigate('/login');
    };

    // Define navigation items with allowed roles
    const navItems = [
        { to: '/', icon: LayoutDashboard, label: 'Tableau de Bord', roles: ['admin', 'operator', 'quality', 'purchase', 'sales'] },
        { to: '/purchase', icon: Package, label: 'Achat & Stock', roles: ['admin', 'purchase'] },
        { to: '/production', icon: Factory, label: 'Production', roles: ['admin', 'operator', 'quality'] },
        { to: '/sales', icon: ShoppingCart, label: 'Vente & Commandes', roles: ['admin', 'sales'] },
        { to: '/quality', icon: ClipboardCheck, label: 'Qualité & HACCP', roles: ['admin', 'quality'] },
    ];

    // Filter items based on user role
    const filteredNavItems = navItems.filter(item =>
        profile && item.roles.includes(profile.role)
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
                <div className="h-full flex flex-col">
                    <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center">
                            <img src="/logo.png" alt="Logo" className="w-8 h-8 mr-3 object-contain" />
                            <span className="text-xl font-bold text-gray-800 dark:text-white tracking-tight">
                                Meat<span className="text-red-600">Flow</span>
                            </span>
                        </div>
                        <button
                            onClick={() => setIsSidebarOpen(false)}
                            className="ml-auto lg:hidden text-gray-500"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    <nav className="flex-1 px-4 py-6 space-y-1">
                        {filteredNavItems.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                onClick={() => setIsSidebarOpen(false)}
                                className={({ isActive }) => `
                  flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors
                  ${isActive
                                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}
                `}
                            >
                                <item.icon className="h-5 w-5 mr-3" />
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center mb-4 px-4">
                            <div className="flex-shrink-0">
                                <div className="h-8 w-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-sm font-medium text-gray-700 dark:text-white">
                                    {profile?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                                </div>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate max-w-[120px]">
                                    {profile?.displayName || user?.email}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[120px] uppercase">
                                    {profile?.role}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors"
                        >
                            <LogOut className="h-5 w-5 mr-3" />
                            Déconnexion
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
                {/* Mobile Header */}
                <header className="h-16 lg:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center px-4">
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400"
                    >
                        <Menu size={24} />
                    </button>
                    <span className="ml-4 text-lg font-semibold text-gray-800 dark:text-white">Dashboard</span>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-auto p-4 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};
