export type Severity = 'Mild' | 'Moderate' | 'Severe';

export interface Symptoms {
  text: string;
  checkedSymptoms: string[];
  severity: Severity;
  duration: number;
  location: string;
}

export interface Hypothesis {
  condition: string;
  prob: number;
  reason: string;
}

export interface AIResponse {
  hypotheses: Hypothesis[];
  tests: string[];
  actions: string[];
  disclaimer: string;
}

export interface SymptomLog {
  id?: string;
  user_id: string;
  symptoms: Symptoms;
  hypotheses: AIResponse;
  created_at?: string;
}

export type JourneyStep = 
  | 'Symptom Input' 
  | 'AI Analysis' 
  | 'Hypothesis' 
  | 'Immediate Care' 
  | 'Provider Search' 
  | 'Insurance Check' 
  | 'Appointment' 
  | 'END';

export const JOURNEY_STEPS: JourneyStep[] = [
  'Symptom Input',
  'AI Analysis',
  'Hypothesis',
  'Immediate Care',
  'Provider Search',
  'Insurance Check',
  'Appointment',
  'END'
];
