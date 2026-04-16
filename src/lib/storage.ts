import { AppState, UserProfile, SymptomLog } from '../types';

const STORAGE_KEY = 'aura_health_state';

export const storage = {
  saveState: (state: AppState) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },

  getState: (): AppState => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return {
        profile: null,
        logs: [],
        isLoggedIn: false,
      };
    }
    return JSON.parse(saved);
  },

  updateProfile: (profileData: Partial<UserProfile>) => {
    const state = storage.getState();
    const currentProfile = state.profile || {
      id: crypto.randomUUID(),
      age: 0,
      weight: 0,
      currentDiseases: [],
      version: 0,
      updatedAt: Date.now(),
    };

    const updatedProfile: UserProfile = {
      ...currentProfile,
      ...profileData,
      version: (currentProfile.version || 0) + 1,
      updatedAt: Date.now(),
    };

    storage.saveState({
      ...state,
      profile: updatedProfile,
    });

    return updatedProfile;
  },

  addLog: (log: Omit<SymptomLog, 'id' | 'timestamp' | 'version'>) => {
    const state = storage.getState();
    const newLog: SymptomLog = {
      ...log,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      version: 1,
    };

    storage.saveState({
      ...state,
      logs: [newLog, ...state.logs],
    });

    return newLog;
  }
};
