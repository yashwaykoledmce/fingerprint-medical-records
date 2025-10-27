// Drug Interaction Checker
// Database of known drug interactions

const drugInteractionDatabase = {
  'Warfarin': {
    interactions: ['Aspirin', 'Ibuprofen', 'Naproxen', 'Clopidogrel', 'Vitamin K'],
    effects: 'Increased bleeding risk'
  },
  'Aspirin': {
    interactions: ['Warfarin', 'Clopidogrel', 'Ibuprofen', 'Naproxen', 'Heparin'],
    effects: 'Increased bleeding risk'
  },
  'Metformin': {
    interactions: ['Alcohol', 'Iodinated Contrast Media', 'Cimetidine'],
    effects: 'Increased risk of lactic acidosis'
  },
  'Lisinopril': {
    interactions: ['Potassium Supplements', 'Spironolactone', 'Aliskiren', 'NSAIDs'],
    effects: 'Increased potassium levels, kidney damage'
  },
  'Simvastatin': {
    interactions: ['Grapefruit Juice', 'Clarithromycin', 'Itraconazole', 'Amiodarone', 'Diltiazem'],
    effects: 'Increased risk of muscle damage (rhabdomyolysis)'
  },
  'Levothyroxine': {
    interactions: ['Calcium Carbonate', 'Iron Supplements', 'Proton Pump Inhibitors', 'Aluminum Hydroxide'],
    effects: 'Reduced thyroid hormone absorption'
  },
  'Amoxicillin': {
    interactions: ['Methotrexate', 'Allopurinol', 'Oral Contraceptives'],
    effects: 'Reduced effectiveness of birth control, increased toxicity'
  },
  'Omeprazole': {
    interactions: ['Clopidogrel', 'Digoxin', 'Ketoconazole', 'Iron Supplements'],
    effects: 'Reduced effectiveness of other medications'
  },
  'Atorvastatin': {
    interactions: ['Grapefruit Juice', 'Clarithromycin', 'Itraconazole', 'Cyclosporine'],
    effects: 'Increased risk of muscle problems'
  },
  'Fluoxetine': {
    interactions: ['MAO Inhibitors', 'Tramadol', 'Warfarin', 'NSAIDs'],
    effects: 'Serotonin syndrome, bleeding risk'
  }
};

export const checkDrugInteractions = (medications) => {
  const interactions = [];
  const normalizedMeds = medications.map(med => med.trim());
  
  for (let i = 0; i < normalizedMeds.length; i++) {
    for (let j = i + 1; j < normalizedMeds.length; j++) {
      const drug1 = normalizedMeds[i];
      const drug2 = normalizedMeds[j];
      
      // Check both directions
      if (drugInteractionDatabase[drug1]?.interactions.includes(drug2)) {
        interactions.push({
          drug1,
          drug2,
          severity: calculateSeverity(drug1, drug2),
          effects: drugInteractionDatabase[drug1].effects,
          description: `${drug1} and ${drug2} may interact: ${drugInteractionDatabase[drug1].effects}`
        });
      } else if (drugInteractionDatabase[drug2]?.interactions.includes(drug1)) {
        interactions.push({
          drug1: drug2,
          drug2: drug1,
          severity: calculateSeverity(drug2, drug1),
          effects: drugInteractionDatabase[drug2].effects,
          description: `${drug2} and ${drug1} may interact: ${drugInteractionDatabase[drug2].effects}`
        });
      }
    }
  }
  
  return interactions;
};

const calculateSeverity = (drug1, drug2) => {
  // High severity interactions
  const highSeverity = [
    ['Warfarin', 'Aspirin'],
    ['MAO Inhibitors', 'Fluoxetine'],
    ['Metformin', 'Alcohol']
  ];
  
  const isHighSeverity = highSeverity.some(pair => 
    (pair[0] === drug1 && pair[1] === drug2) || 
    (pair[1] === drug1 && pair[0] === drug2)
  );
  
  return isHighSeverity ? 'HIGH' : 'MODERATE';
};

export const searchDrugInDatabase = (drugName) => {
  const normalized = drugName.trim();
  return drugInteractionDatabase[normalized] || null;
};

export const getAllKnownDrugs = () => {
  return Object.keys(drugInteractionDatabase).sort();
};

export const getDrugSuggestions = (input) => {
  const allDrugs = getAllKnownDrugs();
  return allDrugs.filter(drug => 
    drug.toLowerCase().includes(input.toLowerCase())
  ).slice(0, 5);
};
