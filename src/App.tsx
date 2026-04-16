import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  User, 
  History as HistoryIcon, 
  Settings, 
  Wifi, 
  WifiOff,
  Search,
  Plus,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Stethoscope
} from 'lucide-react';
import { cn } from './lib/utils';
import { storage } from './lib/storage';
import { AppState, UserProfile, PredictionResult } from './types';
import { predictDisease } from './lib/gemini';

// --- Components ---

const Navbar = ({ activeTab, setActiveTab, isLoggedIn }: { 
  activeTab: string, 
  setActiveTab: (tab: string) => void,
  isLoggedIn: boolean 
}) => (
  <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 z-50 md:top-0 md:bottom-auto md:border-t-0 md:border-b">
    <div className="max-w-md mx-auto flex justify-between items-center md:max-w-4xl">
      <div className="hidden md:flex items-center gap-2 font-bold text-blue-600">
        <Activity size={24} />
        <span>AuraHealth AI</span>
      </div>
      <div className="flex justify-around w-full md:w-auto md:gap-8">
        <NavItem 
          icon={<Search size={20} />} 
          label="Check" 
          active={activeTab === 'check'} 
          onClick={() => setActiveTab('check')} 
        />
        <NavItem 
          icon={<HistoryIcon size={20} />} 
          label="History" 
          active={activeTab === 'history'} 
          onClick={() => setActiveTab('history')} 
        />
        <NavItem 
          icon={<User size={20} />} 
          label={isLoggedIn ? "Profile" : "Login"} 
          active={activeTab === 'profile'} 
          onClick={() => setActiveTab('profile')} 
        />
      </div>
    </div>
  </nav>
);

const NavItem = ({ icon, label, active, onClick }: { 
  icon: React.ReactNode, 
  label: string, 
  active: boolean, 
  onClick: () => void 
}) => (
  <button 
    onClick={onClick}
    className={cn(
      "flex flex-col items-center gap-1 transition-colors",
      active ? "text-blue-600" : "text-gray-400 hover:text-gray-600"
    )}
  >
    {icon}
    <span className="text-[10px] uppercase font-bold tracking-wider">{label}</span>
  </button>
);

const SymptomChecker = ({ profile, onLogAdded }: { profile: UserProfile | null, onLogAdded: (log: any) => void }) => {
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async () => {
    if (!symptoms.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const prediction = await predictDisease(symptoms, profile);
      setResult(prediction);
      const newLog = storage.addLog({ symptoms, prediction });
      onLogAdded(newLog);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-gray-900">Symptom Checker</h1>
        <p className="text-gray-500 text-sm">Describe how you're feeling in detail.</p>
      </div>

      <div className="relative">
        <textarea
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          placeholder="e.g., I have a persistent headache and mild fever for 2 days..."
          className="w-full h-40 p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none text-gray-700"
        />
        <button
          onClick={handleCheck}
          disabled={loading || !symptoms.trim()}
          className="absolute bottom-4 right-4 bg-blue-600 text-white p-3 rounded-xl shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <ArrowRight size={24} />
          )}
        </button>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 bg-red-50 border border-red-100 rounded-xl flex gap-3 text-red-600 text-sm"
          >
            <AlertCircle size={20} className="shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pb-20"
          >
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex gap-3 text-blue-700 text-xs italic">
              <Stethoscope size={18} className="shrink-0" />
              <p>Disclaimer: This is an AI-generated prediction for informational purposes only. Consult a doctor for professional diagnosis.</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Activity size={20} className="text-blue-600" />
                Possible Conditions
              </h2>
              {result.possibleDiseases.map((disease, idx) => (
                <div key={idx} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-900">{disease.name}</h3>
                      <p className="text-sm text-gray-500">{disease.description}</p>
                    </div>
                    <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-1 rounded-full">
                      {Math.round(disease.probability * 100)}% Match
                    </span>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Recommended OTC Medicines</h4>
                    {disease.otcMedicines.map((med, midx) => (
                      <div key={midx} className="bg-gray-50 p-3 rounded-xl space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-sm">{med.name}</span>
                          <span className="text-xs text-blue-600 font-medium">{med.dosage}</span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-tight">{med.precaution}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <CheckCircle2 size={20} className="text-green-600" />
                Preventive Recommendations
              </h2>
              <ul className="space-y-2">
                {result.preventiveRecommendations.map((rec, idx) => (
                  <li key={idx} className="flex gap-3 text-sm text-gray-600 items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ProfileSettings = ({ 
  profile, 
  isLoggedIn, 
  onUpdate, 
  onLogin 
}: { 
  profile: UserProfile | null, 
  isLoggedIn: boolean,
  onUpdate: (data: Partial<UserProfile>) => void,
  onLogin: () => void
}) => {
  const [age, setAge] = useState(profile?.age || '');
  const [weight, setWeight] = useState(profile?.weight || '');
  const [diseases, setDiseases] = useState(profile?.currentDiseases.join(', ') || '');

  const handleSave = () => {
    onUpdate({
      age: Number(age),
      weight: Number(weight),
      currentDiseases: diseases.split(',').map(d => d.trim()).filter(Boolean)
    });
  };

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-6 text-center">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
          <User size={40} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Sign in for better results</h2>
          <p className="text-gray-500 text-sm max-w-xs">
            Logging in allows us to provide personalized dosage and track your health history.
          </p>
        </div>
        <button 
          onClick={onLogin}
          className="w-full max-w-xs bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-blue-700 transition-all"
        >
          Get Started
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-gray-900">Health Profile</h1>
        <p className="text-gray-500 text-sm">Keep your information up to date for accurate AI analysis.</p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Age</label>
            <input 
              type="number" 
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Years"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Weight (kg)</label>
            <input 
              type="number" 
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="kg"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Current Conditions</label>
          <textarea 
            value={diseases}
            onChange={(e) => setDiseases(e.target.value)}
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 h-32 resize-none"
            placeholder="e.g., Diabetes, Hypertension (comma separated)"
          />
        </div>

        <button 
          onClick={handleSave}
          className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-blue-700 transition-all"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};

const History = ({ logs }: { logs: AppState['logs'] }) => {
  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
          <HistoryIcon size={32} />
        </div>
        <p className="text-gray-500 text-sm">No health logs found yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-gray-900">Health History</h1>
        <p className="text-gray-500 text-sm">Review your previous symptom checks.</p>
      </div>

      <div className="space-y-4">
        {logs.map((log) => (
          <div key={log.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">
                {new Date(log.timestamp).toLocaleDateString()}
              </span>
              <span className="text-[10px] text-gray-400">v{log.version}</span>
            </div>
            <p className="text-sm text-gray-700 line-clamp-2 italic">"{log.symptoms}"</p>
            {log.prediction && (
              <div className="flex gap-2 flex-wrap">
                {log.prediction.possibleDiseases.slice(0, 2).map((d, i) => (
                  <span key={i} className="text-[10px] bg-gray-50 text-gray-600 px-2 py-1 rounded-md border border-gray-100">
                    {d.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [state, setState] = useState<AppState>(storage.getState());
  const [activeTab, setActiveTab] = useState('check');
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleUpdateProfile = (data: Partial<UserProfile>) => {
    const updated = storage.updateProfile(data);
    setState(prev => ({ ...prev, profile: updated }));
  };

  const handleLogin = () => {
    const newState = { ...state, isLoggedIn: true };
    storage.saveState(newState);
    setState(newState);
    setActiveTab('profile');
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 selection:bg-blue-100">
      {/* Header / Offline Indicator */}
      <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-40 px-6 py-4 md:hidden">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 font-bold text-blue-600">
            <Activity size={20} />
            <span>AuraHealth</span>
          </div>
          <div className={cn(
            "flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full",
            isOnline ? "text-green-600 bg-green-50" : "text-orange-600 bg-orange-50"
          )}>
            {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
            {isOnline ? "Online" : "Offline Mode"}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-6 pt-24 pb-24 md:max-w-2xl md:pt-32">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'check' && (
              <SymptomChecker 
                profile={state.profile} 
                onLogAdded={(newLog) => setState(prev => ({ ...prev, logs: [newLog, ...prev.logs] }))} 
              />
            )}
            {activeTab === 'history' && <History logs={state.logs} />}
            {activeTab === 'profile' && (
              <ProfileSettings 
                profile={state.profile} 
                isLoggedIn={state.isLoggedIn}
                onUpdate={handleUpdateProfile}
                onLogin={handleLogin}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Desktop Offline Indicator */}
      <div className="hidden md:block fixed top-20 right-8 z-50">
        <div className={cn(
          "flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-2xl shadow-sm border",
          isOnline ? "text-green-600 bg-white border-green-100" : "text-orange-600 bg-white border-orange-100"
        )}>
          {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          {isOnline ? "Cloud Connected" : "Local Storage Mode"}
        </div>
      </div>

      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} isLoggedIn={state.isLoggedIn} />
    </div>
  );
}
