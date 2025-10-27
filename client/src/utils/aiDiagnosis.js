// AI-Powered Diagnosis Suggestions System
// Rule-based expert system for suggesting possible diagnoses based on symptoms

export const getDiagnosisSuggestions = (symptoms) => {
  const diagnosisRules = {
    fever: {
      high: ['Influenza', 'COVID-19', 'Pneumonia', 'Malaria', 'Typhoid Fever'],
      mild: ['Common Cold', 'Viral Infection', 'Sinusitis', 'Urinary Tract Infection']
    },
    cough: {
      dry: ['COVID-19', 'Asthma', 'Allergies', 'Acid Reflux', 'Whooping Cough'],
      wet: ['Pneumonia', 'Bronchitis', 'Common Cold', 'Tuberculosis']
    },
    headache: ['Migraine', 'Tension Headache', 'Sinusitis', 'Hypertension', 'Meningitis', 'Brain Tumor'],
    nausea: ['Gastroenteritis', 'Food Poisoning', 'Migraine', 'Pregnancy', 'Appendicitis'],
    fatigue: ['Anemia', 'Thyroid Disorder', 'Depression', 'Sleep Disorder', 'Chronic Fatigue Syndrome'],
    'chest pain': ['Heart Attack', 'Angina', 'Pneumonia', 'Pulmonary Embolism', 'GERD'],
    'shortness of breath': ['Asthma', 'Pneumonia', 'Heart Failure', 'COVID-19', 'Pulmonary Embolism'],
    dizziness: ['Vertigo', 'Low Blood Pressure', 'Dehydration', 'Anemia', 'Inner Ear Infection'],
    'abdominal pain': ['Appendicitis', 'Gastroenteritis', 'Ulcer', 'Kidney Stones', 'IBS'],
    'sore throat': ['Strep Throat', 'Common Cold', 'Influenza', 'Tonsillitis', 'Mononucleosis']
  };

  const suggestions = new Set();
  const symptomMatches = {};
  
  symptoms.forEach(symptom => {
    const key = symptom.toLowerCase().trim();
    if (diagnosisRules[key]) {
      if (typeof diagnosisRules[key] === 'object') {
        Object.values(diagnosisRules[key]).flat().forEach(d => {
          suggestions.add(d);
          symptomMatches[d] = (symptomMatches[d] || 0) + 1;
        });
      } else {
        diagnosisRules[key].forEach(d => {
          suggestions.add(d);
          symptomMatches[d] = (symptomMatches[d] || 0) + 1;
        });
      }
    }
  });

  return Array.from(suggestions).map(diagnosis => ({
    name: diagnosis,
    confidence: calculateConfidence(symptoms.length, symptomMatches[diagnosis] || 1),
    matchedSymptoms: symptomMatches[diagnosis] || 1
  })).sort((a, b) => b.confidence - a.confidence).slice(0, 10);
};

const calculateConfidence = (totalSymptoms, matchedSymptoms) => {
  // Base confidence on percentage of matched symptoms
  const baseConfidence = (matchedSymptoms / totalSymptoms) * 100;
  
  // Add randomness to simulate AI uncertainty (±10%)
  const randomFactor = (Math.random() * 20) - 10;
  
  return Math.min(Math.max(baseConfidence + randomFactor, 40), 95);
};

export const getSymptomSuggestions = (input) => {
  const commonSymptoms = [
    'Fever', 'Cough', 'Headache', 'Nausea', 'Fatigue', 
    'Chest Pain', 'Shortness of Breath', 'Dizziness', 
    'Abdominal Pain', 'Sore Throat', 'Muscle Aches',
    'Joint Pain', 'Rash', 'Vomiting', 'Diarrhea',
    'Loss of Appetite', 'Weight Loss', 'Night Sweats',
    'Chills', 'Confusion', 'Weakness'
  ];

  return commonSymptoms.filter(symptom =>  
    symptom.toLowerCase().includes(input.toLowerCase())
  ).slice(0, 5);
};
