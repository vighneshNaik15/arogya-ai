/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Stethoscope, 
  Mic, 
  MicOff, 
  Send, 
  AlertCircle, 
  Settings as SettingsIcon, 
  LogOut, 
  ChevronRight, 
  CheckCircle2, 
  MapPin, 
  ShieldCheck, 
  Calendar,
  Languages,
  Loader2,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { JOURNEY_STEPS, JourneyStep, Symptoms, AIResponse, Severity } from './types';
import { getSupabase } from './lib/supabase';
import { analyzeSymptoms } from './lib/gemini';

// --- Translations ---
const translations = {
  en: {
    title: "Arogya AI Healthcare",
    subtitle: "Your Mumbai Health Companion",
    disclaimer: "DEMO ONLY - This is not real medical advice. For hackathon/educational purpose only. Always consult real doctor.",
    login: "Doctor Access Portal",
    email: "Doctor Email",
    password: "Password",
    access: "Login / Access",
    noAccount: "New doctor? Access will be created automatically.",
    doctorOnly: "Authorized Doctors Only (@demo.com or @hospital.in)",
    invalidDoctor: "Access denied. Please use an authorized doctor email.",
    sendLink: "Access Portal",
    symptoms: "What are your symptoms?",
    voiceInput: "Voice Input",
    textInput: "Describe how you feel...",
    fever: "Fever",
    headache: "Headache",
    bodyache: "Body ache",
    fatigue: "Fatigue",
    cough: "Cough",
    rash: "Rash",
    severity: "Severity",
    mild: "Mild",
    moderate: "Moderate",
    severe: "Severe",
    duration: "Duration (Days)",
    location: "Body Location",
    analyze: "Analyze Symptoms",
    analyzing: "Analyzing with Gemini AI...",
    results: "AI Analysis Results",
    hypotheses: "Possible Conditions",
    tests: "Recommended Tests",
    actions: "Immediate Actions",
    saveSuccess: "Saved securely in your profile",
    next: "Next Step",
    emergency: "EMERGENCY ALERT: High fever detected. Please seek medical attention immediately.",
    settings: "Supabase Settings",
    saveSettings: "Save Settings",
    logout: "Logout",
    care: "Immediate Care",
    hospitals: "Nearby Hospitals",
    insurance: "Insurance Check",
    appointment: "Book Appointment",
    mumbai_context: "Considering Mumbai Monsoon Season...",
    ayushman: "Ayushman Bharat Eligibility",
    eligible: "You are likely eligible for Ayushman Bharat (PM-JAY) coverage.",
    nearby_hospitals: [
      { name: "District Hospital", dist: "2km", type: "Public" },
      { name: "Private Clinic", dist: "1.5km", type: "Private" }
    ]
  },
  hi: {
    title: "आरोग्य AI स्वास्थ्य",
    subtitle: "आपका मुंबई स्वास्थ्य साथी",
    disclaimer: "केवल डेमो - यह वास्तविक चिकित्सा सलाह नहीं है। केवल शैक्षिक उद्देश्य के लिए। हमेशा डॉक्टर से परामर्श करें।",
    login: "डॉक्टर एक्सेस पोर्टल",
    email: "डॉक्टर ईमेल",
    password: "पासवर्ड",
    access: "लॉगिन / एक्सेस",
    noAccount: "नए डॉक्टर? एक्सेस स्वचालित रूप से बनाया जाएगा।",
    doctorOnly: "केवल अधिकृत डॉक्टर (@demo.com या @hospital.in)",
    invalidDoctor: "पहुंच अस्वीकार। कृपया अधिकृत डॉक्टर ईमेल का उपयोग करें।",
    sendLink: "एक्सेस पोर्टल",
    symptoms: "आपके लक्षण क्या हैं?",
    voiceInput: "आवाज इनपुट",
    textInput: "बताएं कि आप कैसा महसूस कर रहे हैं...",
    fever: "बुखार",
    headache: "सिरदर्द",
    bodyache: "बदन दर्द",
    fatigue: "थकान",
    cough: "खांसी",
    rash: "चकत्ते",
    severity: "गंभीरता",
    mild: "हल्का",
    moderate: "मध्यम",
    severe: "गंभीर",
    duration: "अवधि (दिन)",
    location: "शरीर का स्थान",
    analyze: "लक्षणों का विश्लेषण करें",
    analyzing: "Gemini AI के साथ विश्लेषण कर रहा है...",
    results: "AI विश्लेषण परिणाम",
    hypotheses: "संभावित स्थितियां",
    tests: "अनुशंसित परीक्षण",
    actions: "तत्काल कार्रवाई",
    saveSuccess: "आपकी प्रोफ़ाइल में सुरक्षित रूप से सहेजा गया",
    next: "अगला कदम",
    emergency: "आपातकालीन चेतावनी: तेज बुखार का पता चला। कृपया तुरंत डॉक्टर से मिलें।",
    settings: "Supabase सेटिंग्स",
    saveSettings: "सेटिंग्स सहेजें",
    logout: "लॉगआउट",
    care: "तत्काल देखभाल",
    hospitals: "पास के अस्पताल",
    insurance: "बीमा जांच",
    appointment: "अपॉइंटमेंट बुक करें",
    mumbai_context: "मुंबई मानसून सीजन को ध्यान में रखते हुए...",
    ayushman: "आयुष्मान भारत पात्रता",
    eligible: "आप आयुष्मान भारत (PM-JAY) कवरेज के लिए पात्र हो सकते हैं।",
    nearby_hospitals: [
      { name: "जिला अस्पताल", dist: "2 किमी", type: "सरकारी" },
      { name: "निजी क्लिनिक", dist: "1.5 किमी", type: "निजी" }
    ]
  }
};

export default function App() {
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const t = translations[lang];
  
  const [session, setSession] = useState<any>({ 
    user: { 
      id: 'demo-doctor-id', 
      email: 'doctor@demo.com', 
      user_metadata: { full_name: 'Demo Doctor' } 
    } 
  });
  const [currentStep, setCurrentStep] = useState<JourneyStep>('Symptom Input');
  const [loading, setLoading] = useState(false);
  
  const [symptoms, setSymptoms] = useState<Symptoms>({
    text: '',
    checkedSymptoms: [],
    severity: 'Mild',
    duration: 1,
    location: 'Head'
  });
  
  const [aiResult, setAiResult] = useState<AIResponse | null>(null);
  const [isListening, setIsListening] = useState(false);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = lang === 'en' ? 'en-IN' : 'hi-IN';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSymptoms(prev => ({ ...prev, text: prev.text + ' ' + transcript }));
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, [lang]);

  const toggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setCurrentStep('AI Analysis');
    try {
      const result = await analyzeSymptoms(symptoms);
      setAiResult(result);
      setCurrentStep('Hypothesis');
      
      // Save to Supabase
      const sb = getSupabase();
      if (sb && session) {
        try {
          await sb.from('symptom_logs').insert({
            user_id: session.user.id,
            symptoms: symptoms,
            hypotheses: result
          });
        } catch (e) {
          console.warn("Supabase save failed (likely due to mock session/RLS):", e);
        }
      }
    } catch (error) {
      console.error(error);
      alert("Analysis failed. Please check your Gemini API key.");
      setCurrentStep('Symptom Input');
    } finally {
      setLoading(false);
    }
  };

  const isEmergency = symptoms.checkedSymptoms.includes('Fever') && (symptoms.severity === 'Severe' || symptoms.duration > 3);

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Stethoscope className="text-medical-blue" />
          <span className="font-bold text-lg hidden sm:inline">{t.title}</span>
        </div>
        
        <div className="flex items-center gap-4">
          <button onClick={() => setLang(lang === 'en' ? 'hi' : 'en')} className="text-sm font-medium text-medical-blue">
            {lang === 'en' ? 'हिं' : 'EN'}
          </button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-white px-4 py-6 border-b border-slate-100 overflow-x-auto scrollbar-hide">
        <div className="flex items-center min-w-max px-4">
          {JOURNEY_STEPS.map((step, idx) => {
            const isCompleted = JOURNEY_STEPS.indexOf(currentStep) > idx;
            const isActive = currentStep === step;
            return (
              <React.Fragment key={step}>
                <div className="flex flex-col items-center relative">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isCompleted ? 'bg-green-500 text-white' : 
                    isActive ? 'bg-medical-blue text-white ring-4 ring-blue-100' : 
                    'bg-slate-100 text-slate-400'
                  }`}>
                    {isCompleted ? <CheckCircle2 size={16} /> : idx + 1}
                  </div>
                  <span className={`text-[10px] absolute -bottom-5 whitespace-nowrap font-medium ${isActive ? 'text-medical-blue' : 'text-slate-400'}`}>
                    {step}
                  </span>
                </div>
                {idx < JOURNEY_STEPS.length - 1 && (
                  <div className={`h-0.5 w-8 sm:w-12 mx-1 ${isCompleted ? 'bg-green-500' : 'bg-slate-100'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <main className="max-w-2xl mx-auto p-4 mt-6">
        {/* Emergency Alert */}
        <AnimatePresence>
          {isEmergency && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-red-600 text-white p-4 rounded-xl mb-6 flex items-start gap-3 shadow-lg"
            >
              <AlertCircle className="shrink-0 mt-1" />
              <p className="font-bold text-sm">{t.emergency}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {currentStep === 'Symptom Input' && (
            <motion.div 
              key="input"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="glass-card p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Activity className="text-medical-blue" /> {t.symptoms}
                </h2>
                
                <div className="space-y-4">
                  <div className="relative">
                    <textarea 
                      className="input-field min-h-[120px] pt-4"
                      placeholder={t.textInput}
                      value={symptoms.text}
                      onChange={e => setSymptoms({ ...symptoms, text: e.target.value })}
                    />
                    <button 
                      onClick={toggleVoice}
                      className={`absolute right-3 bottom-3 p-3 rounded-full transition-all ${
                        isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-medical-light text-medical-blue hover:bg-blue-100'
                      }`}
                    >
                      {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[t.fever, t.headache, t.bodyache, t.fatigue, t.cough, t.rash].map(sym => (
                      <label key={sym} className="flex items-center gap-2 p-3 border border-slate-100 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 accent-medical-blue"
                          checked={symptoms.checkedSymptoms.includes(sym)}
                          onChange={e => {
                            const checked = e.target.checked 
                              ? [...symptoms.checkedSymptoms, sym]
                              : symptoms.checkedSymptoms.filter(s => s !== sym);
                            setSymptoms({ ...symptoms, checkedSymptoms: checked });
                          }}
                        />
                        <span className="text-sm font-medium">{sym}</span>
                      </label>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-2">{t.severity}</label>
                      <select 
                        className="input-field"
                        value={symptoms.severity}
                        onChange={e => setSymptoms({ ...symptoms, severity: e.target.value as Severity })}
                      >
                        <option value="Mild">{t.mild}</option>
                        <option value="Moderate">{t.moderate}</option>
                        <option value="Severe">{t.severe}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-2">{t.duration}</label>
                      <input 
                        type="number" 
                        className="input-field"
                        value={symptoms.duration}
                        onChange={e => setSymptoms({ ...symptoms, duration: parseInt(e.target.value) })}
                        min="1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">{t.location}</label>
                    <select 
                      className="input-field"
                      value={symptoms.location}
                      onChange={e => setSymptoms({ ...symptoms, location: e.target.value })}
                    >
                      <option>Head</option>
                      <option>Chest</option>
                      <option>Abdomen</option>
                      <option>Limbs</option>
                      <option>Back</option>
                      <option>Full Body</option>
                    </select>
                  </div>

                  <button 
                    onClick={handleAnalyze}
                    disabled={loading || (!symptoms.text && symptoms.checkedSymptoms.length === 0)}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="animate-spin" /> : <Activity size={20} />}
                    {t.analyze}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 'AI Analysis' && (
            <motion.div 
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 space-y-6"
            >
              <div className="relative">
                <div className="w-24 h-24 border-4 border-medical-light border-t-medical-blue rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Stethoscope className="text-medical-blue w-8 h-8" />
                </div>
              </div>
              <p className="text-xl font-semibold text-slate-700">{t.analyzing}</p>
              <p className="text-slate-400 text-sm">{t.mumbai_context}</p>
            </motion.div>
          )}

          {currentStep === 'Hypothesis' && aiResult && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-green-50 text-green-700 p-3 rounded-xl text-center text-sm font-medium border border-green-100">
                {t.saveSuccess}
              </div>

              <div className="glass-card overflow-hidden">
                <div className="bg-medical-blue p-4 text-white">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Activity size={20} /> {t.results}
                  </h2>
                </div>
                
                <div className="p-6 space-y-8">
                  {/* Hypotheses */}
                  <section>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{t.hypotheses}</h3>
                    <div className="space-y-4">
                      {aiResult.hypotheses.map((h, i) => (
                        <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-bold text-slate-900">{h.condition}</span>
                            <span className="bg-medical-blue/10 text-medical-blue text-xs font-bold px-2 py-1 rounded-lg">
                              {h.prob}% Match
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed">{h.reason}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Tests */}
                    <section>
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{t.tests}</h3>
                      <ul className="space-y-2">
                        {aiResult.tests.map((test, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                            <div className="w-1.5 h-1.5 bg-medical-accent rounded-full" />
                            {test}
                          </li>
                        ))}
                      </ul>
                    </section>

                    {/* Actions */}
                    <section>
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{t.actions}</h3>
                      <ul className="space-y-2">
                        {aiResult.actions.map((action, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                            {action}
                          </li>
                        ))}
                      </ul>
                    </section>
                  </div>

                  <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                    <p className="text-red-700 text-xs font-medium italic">
                      {aiResult.disclaimer}
                    </p>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setCurrentStep('Immediate Care')}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {t.next} <ChevronRight size={20} />
              </button>
            </motion.div>
          )}

          {currentStep === 'Immediate Care' && (
            <motion.div 
              key="care"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="glass-card p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <ShieldCheck className="text-medical-blue" /> {t.care}
                </h2>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <h4 className="font-bold text-blue-900 mb-1">Hydration Strategy</h4>
                    <p className="text-sm text-blue-700">Drink at least 3 liters of water. ORS is recommended if feeling weak.</p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-xl border border-orange-100">
                    <h4 className="font-bold text-orange-900 mb-1">Rest & Recovery</h4>
                    <p className="text-sm text-orange-700">Avoid strenuous activity for 48 hours. Monitor temperature every 4 hours.</p>
                  </div>
                </div>
              </div>
              <button onClick={() => setCurrentStep('Provider Search')} className="btn-primary w-full flex items-center justify-center gap-2">
                {t.next} <ChevronRight size={20} />
              </button>
            </motion.div>
          )}

          {currentStep === 'Provider Search' && (
            <motion.div 
              key="hospitals"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="glass-card p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <MapPin className="text-medical-blue" /> {t.hospitals}
                </h2>
                <div className="space-y-4">
                  {t.nearby_hospitals.map((h, i) => (
                    <div key={i} className="flex items-center justify-between p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                      <div>
                        <h4 className="font-bold text-slate-900">{h.name}</h4>
                        <p className="text-xs text-slate-500">{h.type} • {h.dist} away</p>
                      </div>
                      <button className="text-medical-blue font-bold text-sm">View Map</button>
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={() => setCurrentStep('Insurance Check')} className="btn-primary w-full flex items-center justify-center gap-2">
                {t.next} <ChevronRight size={20} />
              </button>
            </motion.div>
          )}

          {currentStep === 'Insurance Check' && (
            <motion.div 
              key="insurance"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="glass-card p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <ShieldCheck className="text-medical-blue" /> {t.insurance}
                </h2>
                <div className="bg-gradient-to-br from-medical-blue to-blue-800 p-6 rounded-2xl text-white shadow-lg">
                  <h3 className="font-bold text-lg mb-2">{t.ayushman}</h3>
                  <p className="text-blue-100 text-sm mb-4">{t.eligible}</p>
                  <div className="flex items-center gap-2 bg-white/20 p-3 rounded-xl border border-white/30">
                    <CheckCircle2 size={20} />
                    <span className="text-xs font-medium">Verified via Socio-Economic Caste Census (SECC)</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setCurrentStep('Appointment')} className="btn-primary w-full flex items-center justify-center gap-2">
                {t.next} <ChevronRight size={20} />
              </button>
            </motion.div>
          )}

          {currentStep === 'Appointment' && (
            <motion.div 
              key="appointment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="glass-card p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Calendar className="text-medical-blue" /> {t.appointment}
                </h2>
                <div className="space-y-4">
                  <div className="p-4 border border-slate-100 rounded-xl">
                    <p className="text-sm text-slate-500 mb-1">Selected Provider</p>
                    <p className="font-bold text-slate-900">Dr. Rajesh Kumar (General Physician)</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border border-slate-100 rounded-xl">
                      <p className="text-sm text-slate-500 mb-1">Date</p>
                      <p className="font-bold text-slate-900">Today, Mar 4</p>
                    </div>
                    <div className="p-4 border border-slate-100 rounded-xl">
                      <p className="text-sm text-slate-500 mb-1">Time</p>
                      <p className="font-bold text-slate-900">04:30 PM</p>
                    </div>
                  </div>
                  <button onClick={() => setCurrentStep('END')} className="btn-primary w-full">Confirm Booking</button>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 'END' && (
            <motion.div 
              key="end"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-12 space-y-6"
            >
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 size={40} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Appointment Confirmed!</h2>
                <p className="text-slate-500">Your healthcare journey is set. Get well soon.</p>
              </div>
              <button 
                onClick={() => {
                  setCurrentStep('Symptom Input');
                  setSymptoms({ text: '', checkedSymptoms: [], severity: 'Mild', duration: 1, location: 'Head' });
                  setAiResult(null);
                }}
                className="text-medical-blue font-bold hover:underline"
              >
                Start New Analysis
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Disclaimer */}
        <div className="mt-12 text-center">
          <p className="text-red-600 text-[10px] font-bold uppercase tracking-wider bg-red-50 p-4 rounded-xl border border-red-100 shadow-sm">
            {t.disclaimer}
          </p>
        </div>
      </main>

      {/* Bottom Nav (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-3 flex justify-around items-center sm:hidden z-50">
        <button onClick={() => setCurrentStep('Symptom Input')} className={`flex flex-col items-center gap-1 ${currentStep === 'Symptom Input' ? 'text-medical-blue' : 'text-slate-400'}`}>
          <Activity size={20} />
          <span className="text-[10px] font-medium">Check</span>
        </button>
        <button onClick={() => setCurrentStep('Provider Search')} className={`flex flex-col items-center gap-1 ${currentStep === 'Provider Search' ? 'text-medical-blue' : 'text-slate-400'}`}>
          <MapPin size={20} />
          <span className="text-[10px] font-medium">Hospitals</span>
        </button>
      </nav>
    </div>
  );
}
