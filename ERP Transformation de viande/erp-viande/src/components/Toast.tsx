import React, { useEffect, useState, useRef } from 'react';
import { ShieldCheck, CheckCircle, X } from 'lucide-react';

interface ToastProps {
    message: string;
    type: 'success' | 'error';
    onClose: () => void;
    duration?: number;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onClose, duration = 5000 }) => {
    const [isVisible, setIsVisible] = useState(false); // Start false for enter animation
    const [isLeaving, setIsLeaving] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Enter animation on mount
    useEffect(() => {
        const enterTimeout = setTimeout(() => setIsVisible(true), 10);
        startTimer();
        return () => {
            clearTimer();
            clearTimeout(enterTimeout);
        };
    }, []);

    const startTimer = () => {
        clearTimer();
        timerRef.current = setTimeout(() => {
            handleClose();
        }, duration);
    };

    const clearTimer = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    };

    const handleClose = () => {
        setIsLeaving(true);
        setIsVisible(false); // Trigger exit animation state
        // Wait for animation to finish before calling actual onClose
        setTimeout(() => {
            onClose();
        }, 300); // Matches transition duration
    };

    const isSuccess = type === 'success';

    return (
        <div
            className={`fixed top-5 right-5 z-50 transition-all duration-500 ease-in-out transform ${isVisible && !isLeaving ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
                }`}
            onMouseEnter={clearTimer}
            onMouseLeave={startTimer}
        >
            <div className={`
                px-6 py-4 rounded-lg shadow-2xl flex items-center border backdrop-blur-md
                ${isSuccess
                    ? 'bg-green-500 border-green-400/50 shadow-[0_10px_40px_rgba(34,197,94,0.5)]'
                    : 'bg-red-500 border-red-400/50 shadow-[0_10px_40px_rgba(220,38,38,0.5)]'
                } text-white
            `}>
                <div className="bg-white/20 p-2 rounded-full mr-4">
                    {isSuccess ? <CheckCircle className="w-5 h-5 text-white" /> : <ShieldCheck className="w-5 h-5 text-white" />}
                </div>
                <div>
                    <h4 className="font-bold text-sm uppercase tracking-wider mb-0.5">{isSuccess ? 'Succès' : 'Erreur'}</h4>
                    <p className="text-sm font-medium opacity-90">{message}</p>
                </div>
                <button
                    onClick={handleClose}
                    className="ml-6 text-white/70 hover:text-white transition-colors"
                >
                    <span className="sr-only">Fermer</span>
                    <div className="w-5 h-5 flex items-center justify-center border border-white/30 rounded-full hover:bg-white/20">
                        <X size={14} />
                    </div>
                </button>
            </div>
        </div>
    );
};
