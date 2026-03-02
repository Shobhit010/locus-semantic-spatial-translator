import { SemanticProfile } from "./services/geminiService";

export interface SpatialFormState {
  profile: SemanticProfile;
  timestamp: number;
  text: string;
}

export const INITIAL_PROFILE: SemanticProfile = {
  complexity: 0.2,
  sentiment: 0,
  certainty: 0.8,
  rhythm: 0.3,
  density: 0.4,
  ambiguity: 0.1,
  flow: 0.5,
  keywords: ["Silence", "Potential", "Space"],
};
