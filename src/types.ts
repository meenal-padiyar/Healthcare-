export interface UserProfile {
  id: string;
  age: number;
  weight: number;
  currentDiseases: string[];
  version: number;
  updatedAt: number;
}

export interface SymptomLog {
  id: string;
  symptoms: string;
  prediction?: PredictionResult;
  timestamp: number;
  version: number;
}

export interface PredictionResult {
  possibleDiseases: Array<{
    name: string;
    probability: number;
    description: string;
    otcMedicines: Array<{
      name: string;
      dosage: string; // Age/Weight specific
      precaution: string;
    }>;
  }>;
  preventiveRecommendations: string[];
}

export interface AppState {
  profile: UserProfile | null;
  logs: SymptomLog[];
  isLoggedIn: boolean;
}
