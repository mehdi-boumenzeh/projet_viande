import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, TrendingUp, ScanLine, ChevronLeft, ChevronRight, User, Building2, RotateCcw, ShieldCheck } from 'lucide-react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../services/firebase';
import { NetworkBackground } from '../components/NetworkBackground';
import { Toast } from '../components/Toast';

export const Login: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    // SignUp states
    const [signUpEmail, setSignUpEmail] = useState('');
    const [signUpPassword, setSignUpPassword] = useState('');
    const [signUpName, setSignUpName] = useState('');
    const [planType, setPlanType] = useState<'individual' | 'organization'>('organization');


    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false); // State for sliding panel
    const [isForgotPassword, setIsForgotPassword] = useState(false); // State for toggle forgot password

    const { loginWithRole } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await signInWithEmailAndPassword(auth, email, password);
            navigate('/');
        } catch (err: any) {
            console.error("Firebase login failed, trying demo fallback logic...");
            const lowerEmail = email.toLowerCase();
            if (lowerEmail.startsWith('admin')) { await loginWithRole('admin'); navigate('/'); }
            else if (lowerEmail.startsWith('ops') || lowerEmail.startsWith('prod')) { await loginWithRole('operator'); navigate('/'); }
            else if (lowerEmail.startsWith('qual')) { await loginWithRole('quality'); navigate('/'); }
            else if (lowerEmail.startsWith('vent') || lowerEmail.startsWith('sale')) { await loginWithRole('sales'); navigate('/'); }
            else if (lowerEmail.startsWith('achat') || lowerEmail.startsWith('buy')) { await loginWithRole('purchase'); navigate('/'); }
            else {
                setError('Identifiants incorrects. (Admin: admin@..., Ops: ops@...)');
                setLoading(false);
            }
        }
    };

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        if (signUpPassword.length < 6) {
            setError('Le mot de passe doit contenir au moins 6 caractères.');
            setLoading(false);
            return;
        }

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, signUpEmail, signUpPassword);
            const user = userCredential.user;

            await updateProfile(user, {
                displayName: signUpName
            });

            // Here you would typically save extra user data (like planType) to your database (Firestore)
            // For now, simple auth creation is enough as per request.

            setSuccess('Compte créé avec succès ! Vous pouvez maintenant vous connecter.');
            setSignUpEmail('');
            setSignUpPassword('');
            setSignUpName('');
            setIsSignUp(false); // Switch back to login
        } catch (err: any) {
            console.error("Signup failed", err);
            if (err.code === 'auth/email-already-in-use') {
                setError('Cette adresse email est déjà utilisée.');
            } else if (err.code === 'auth/invalid-email') {
                setError('Adresse email invalide.');
            } else {
                setError('Échec de la création du compte. Veuillez réessayer.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        if (!email) {
            setError('Veuillez entrer votre adresse email.');
            setLoading(false);
            return;
        }

        try {
            await sendPasswordResetEmail(auth, email);
            setSuccess('Un email de réinitialisation a été envoyé à ' + email + '. Vérifiez votre boîte de réception (et vos spams).');
            // We keep the form open so they can retry if they made a typo, or they can click back.
            // setIsForgotPassword(false); 
        } catch (err: any) {
            console.error("Reset password failed", err);
            if (err.code === 'auth/user-not-found') {
                setError('Aucun compte utilisateur ne correspond à cet email.');
            } else if (err.code === 'auth/invalid-email') {
                setError('L\'adresse email est invalide.');
            } else {
                setError('Erreur lors de l\'envoi de l\'email (' + err.message + '). Réessayez plus tard.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-gray-900">
            {/* Interactive Network Background */}
            <div className="absolute inset-0 z-0 opacity-40">
                <NetworkBackground />
            </div>

            {/* Overlay for readability */}
            <div className="absolute inset-0 z-0 bg-gradient-to-br from-gray-900/50 to-black/80 pointer-events-none"></div>

            {/* Top Right Error Notification */}
            {error && <Toast message={error} type="error" onClose={() => setError('')} />}

            {/* Top Right Success Notification */}
            {success && <Toast message={success} type="success" onClose={() => setSuccess('')} />}

            <div className="relative z-10 bg-white dark:bg-gray-800 rounded-2xl overflow-hidden max-w-4xl w-full min-h-[600px] flex flex-col md:block shadow-[0_0_40px_rgba(37,99,235,0.3)_inset] border border-blue-500/30">

                {/* LOGIN FORM & FORGOT PASSWORD (Left Side Default) */}
                <div className={`md:absolute md:top-0 md:left-0 md:w-1/2 w-full h-full p-8 md:p-12 flex flex-col justify-center transition-all duration-700 ease-in-out z-10 ${isSignUp ? 'md:opacity-0 md:-translate-x-full' : 'md:opacity-100 md:translate-x-0'}`}>

                    {/* TOGGLE: Forgot Password vs Login */}
                    {isForgotPassword ? (
                        <div className="animate-fade-in-up">
                            <div className="flex justify-center mb-6">
                                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                                    <RotateCcw className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 text-center">Réinitialisation</h2>
                            <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm text-center">Entrez votre email pour recevoir un lien de réinitialisation.</p>

                            <form onSubmit={handleResetPassword} className="space-y-6">
                                <div className="group">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 transition-colors group-focus-within:text-purple-600">Adresse Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 transition-all duration-300 group-focus-within:text-purple-500 group-focus-within:scale-110" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-10 p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30 text-gray-900 dark:text-white transition-all duration-300 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 focus:shadow-[0_0_20px_rgba(168,85,247,0.1)] outline-none"
                                            placeholder="nom@societe.com"
                                            required
                                        />
                                    </div>
                                </div>

                                <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-slate-800 to-purple-900 hover:from-slate-700 hover:to-purple-800 text-white font-bold py-3.5 rounded-lg transition-all duration-300 shadow-[0_4px_14px_0_rgba(88,28,135,0.5)] hover:shadow-[0_6px_20px_rgba(88,28,135,0.4)] transform hover:-translate-y-0.5 flex justify-center items-center">
                                    {loading ? <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" /> : 'Envoyer le lien'}
                                </button>

                                <div className="mt-4 text-center">
                                    <button type="button" onClick={() => setIsForgotPassword(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-sm font-medium transition-colors flex items-center justify-center w-full">
                                        <ChevronLeft size={16} className="mr-1" /> Retour à la connexion
                                    </button>
                                </div>
                            </form>
                        </div>
                    ) : (
                        <div className="animate-fade-in-up">
                            <div className="flex justify-center mb-6">
                                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                                    <img src="/login-user-icon.png" alt="User Icon" className="w-10 h-10 object-contain" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 text-center">Portail MeatFlow</h2>
                            <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm text-center">Accédez à votre poste de travail sécurisé.</p>

                            <form onSubmit={handleLogin} className="space-y-5">
                                <div className="group">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 transition-colors group-focus-within:text-blue-600">Adresse Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 transition-all duration-300 group-focus-within:text-blue-500 group-focus-within:scale-110" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-10 p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30 text-gray-900 dark:text-white transition-all duration-300 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:shadow-[0_0_20px_rgba(59,130,246,0.1)] outline-none"
                                            placeholder="nom@societe.com"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="group">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 transition-colors group-focus-within:text-blue-600">Mot de passe</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 transition-all duration-300 group-focus-within:text-blue-500 group-focus-within:scale-110" />
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full pl-10 p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30 text-gray-900 dark:text-white transition-all duration-300 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:shadow-[0_0_20px_rgba(59,130,246,0.1)] outline-none"
                                            placeholder="••••••••"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <label className="flex items-center text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                                        <input type="checkbox" className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                        Se souvenir de moi
                                    </label>
                                    <button type="button" onClick={() => setIsForgotPassword(true)} className="text-blue-600 hover:text-blue-500 font-medium transition-colors hover:underline">Mot de passe oublié ?</button>
                                </div>
                                <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-slate-800 to-blue-900 hover:from-slate-700 hover:to-blue-800 text-white font-bold py-3.5 rounded-lg transition-all duration-300 shadow-[0_4px_14px_0_rgba(30,58,138,0.5)] hover:shadow-[0_6px_20px_rgba(30,58,138,0.4)] transform hover:-translate-y-0.5 flex justify-center items-center">
                                    {loading ? <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" /> : 'Se Connecter'}
                                </button>

                                <div className="mt-6 text-center">
                                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                                        Vous n'avez pas de compte ? {' '}
                                        <button type="button" onClick={() => setIsSignUp(true)} className="text-blue-600 hover:text-blue-500 font-bold hover:underline transition-all">
                                            S'inscrire
                                        </button>
                                    </p>
                                </div>
                            </form>
                        </div>
                    )}

                </div>

                {/* SIGN UP FORM (Right Side Default - Hidden initially on desktop) */}
                <div className={`md:absolute md:top-0 md:left-1/2 md:w-1/2 w-full h-full p-8 md:p-12 flex flex-col justify-center transition-all duration-700 ease-in-out z-10 ${isSignUp ? 'md:opacity-100 md:translate-x-0' : 'md:opacity-0 md:translate-x-full hidden md:flex'}`}>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">Créer un compte</h2>



                    <form onSubmit={handleSignUp} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Plan</label>
                            <div className="grid grid-cols-2 gap-4 mb-5">
                                <button
                                    type="button"
                                    onClick={() => setPlanType('individual')}
                                    className={`flex items-center justify-center p-3 rounded-lg border transition-all duration-300 ${planType === 'individual' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 shadow-[0_0_10px_rgba(37,99,235,0.2)]' : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400'}`}
                                >
                                    <User size={18} className="mr-2" />
                                    <span className="font-medium text-sm">Individuel</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPlanType('organization')}
                                    className={`flex items-center justify-center p-3 rounded-lg border transition-all duration-300 ${planType === 'organization' ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400'}`}
                                >
                                    <Building2 size={18} className="mr-2" />
                                    <span className="font-medium text-sm">Organisation</span>
                                </button>
                            </div>
                        </div>

                        <div className="group">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 transition-colors group-focus-within:text-blue-600">
                                {planType === 'individual' ? 'Nom Complet' : "Nom de l'entreprise"}
                            </label>
                            <div className="relative">
                                {planType === 'individual' ? (
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 transition-all duration-300 group-focus-within:text-blue-500 group-focus-within:scale-110" />
                                ) : (
                                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 transition-all duration-300 group-focus-within:text-blue-500 group-focus-within:scale-110" />
                                )}
                                <input
                                    type="text"
                                    value={signUpName}
                                    onChange={(e) => setSignUpName(e.target.value)}
                                    className="w-full pl-10 p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30 text-gray-900 dark:text-white transition-all duration-300 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:shadow-[0_0_20px_rgba(59,130,246,0.1)] outline-none"
                                    placeholder={planType === 'individual' ? "Jean Dupont" : "Ma Société SAS"}
                                />
                            </div>
                        </div>
                        <div className="group">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 transition-colors group-focus-within:text-blue-600">Adresse Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 transition-all duration-300 group-focus-within:text-blue-500 group-focus-within:scale-110" />
                                <input
                                    type="email"
                                    value={signUpEmail}
                                    onChange={(e) => setSignUpEmail(e.target.value)}
                                    className="w-full pl-10 p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30 text-gray-900 dark:text-white transition-all duration-300 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:shadow-[0_0_20px_rgba(59,130,246,0.1)] outline-none"
                                    placeholder="nom@societe.com"
                                />
                            </div>
                        </div>
                        <div className="group">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 transition-colors group-focus-within:text-blue-600">Mot de passe</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 transition-all duration-300 group-focus-within:text-blue-500 group-focus-within:scale-110" />
                                <input
                                    type="password"
                                    value={signUpPassword}
                                    onChange={(e) => setSignUpPassword(e.target.value)}
                                    className="w-full pl-10 p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30 text-gray-900 dark:text-white transition-all duration-300 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:shadow-[0_0_20px_rgba(59,130,246,0.1)] outline-none"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>
                        <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-slate-800 to-blue-900 hover:from-slate-700 hover:to-blue-800 text-white font-bold py-3.5 rounded-lg transition-all duration-300 shadow-[0_4px_14px_0_rgba(30,58,138,0.5)] hover:shadow-[0_6px_20px_rgba(30,58,138,0.4)] transform hover:-translate-y-0.5 flex justify-center items-center">
                            {loading ? <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" /> : "S'inscrire"}
                        </button>

                        <div className="mt-6 text-center">
                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                                Vous avez déjà un compte ? {' '}
                                <button type="button" onClick={() => setIsSignUp(false)} className="text-blue-600 hover:text-blue-500 font-bold hover:underline transition-all">
                                    Se connecter
                                </button>
                            </p>
                        </div>
                    </form>
                </div>

                {/* OVERLAY / BRANDING PANEL (Slides L/R) */}
                <div className={`hidden md:flex absolute top-0 left-1/2 w-1/2 h-full flex-col justify-center bg-gradient-to-br from-gray-800 to-gray-900 transition-transform duration-700 ease-in-out z-40 text-white ${isSignUp ? '-translate-x-full' : 'translate-x-0'}`}>
                    <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px]" />

                    {/* SLIDING HANDLE (Styled) */}
                    <button
                        onClick={() => setIsSignUp(!isSignUp)}
                        className={`absolute top-1/2 -translate-y-1/2 w-14 h-14 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full flex items-center justify-center transition-all duration-500 z-50 cursor-pointer shadow-[0_0_25px_rgba(0,0,0,0.5)] hover:scale-110 hover:bg-white hover:text-blue-600 active:scale-95 group ${isSignUp ? '-right-7' : '-left-7'}`}
                    >
                        <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-md group-hover:bg-blue-400/40 transition-all" />
                        {isSignUp ? <ChevronLeft size={28} className="relative z-10" /> : <ChevronRight size={28} className="relative z-10" />}
                    </button>

                    <div className="relative z-10 px-10">
                        <div className="mb-8 w-full flex items-center justify-center">
                            <div className="relative mr-3 group">
                                {/* Logo Glow Effect */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-blue-500/40 rounded-full blur-2xl group-hover:bg-blue-400/50 transition-all duration-500"></div>
                                <img src="/logo.png" alt="MeatFlow Logo" className="w-14 h-14 object-contain relative z-10 drop-shadow-lg transform hover:scale-105 transition-transform duration-300" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-extrabold text-white tracking-tight relative z-10">
                                    Meat<span className="text-red-500">Flow</span>
                                </h1>
                            </div>
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed mb-8 text-center">
                            Une plateforme unique pour piloter l'usine, servir nos partenaires B2B et livrer nos consommateurs avec une traçabilité totale.
                        </p>
                    </div>
                    <div className="space-y-6 px-10">
                        <div className="flex items-start space-x-3 text-gray-300 group">
                            <div className="p-1.5 bg-gray-700/50 rounded-lg group-hover:bg-gray-700 transition-colors mt-0.5"><ScanLine className="w-4 h-4 text-blue-400" /></div>
                            <div>
                                <h3 className="font-bold text-white text-sm">Traçabilité Totale</h3>
                                <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">De la matière première au produit fini, maîtrisez toute la chaîne.</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-3 text-gray-300 group">
                            <div className="p-1.5 bg-gray-700/50 rounded-lg group-hover:bg-gray-700 transition-colors mt-0.5"><TrendingUp className="w-4 h-4 text-green-400" /></div>
                            <div>
                                <h3 className="font-bold text-white text-sm">Pilotage de la Performance</h3>
                                <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">Réduisez les pertes matières et optimisez vos coûts de production.</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-3 text-gray-300 group">
                            <div className="p-1.5 bg-gray-700/50 rounded-lg group-hover:bg-gray-700 transition-colors mt-0.5"><ShieldCheck className="w-4 h-4 text-red-400" /></div>
                            <div>
                                <h3 className="font-bold text-white text-sm">Contrôle HACCP & Auditabilité</h3>
                                <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">Répondez aux normes sanitaires et audits sans stress.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
