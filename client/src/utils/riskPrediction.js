// Health Risk Prediction System
// ML-inspired risk assessment based on patient medical history

export const calculateHealthRisk = (patient) => {
  let riskScore = 0;
  const riskFactors = [];
  const criticalIssues = [];

  // Age-based risk
  const age = calculateAge(patient.dateOfBirth);
  if (age > 70) {
    riskScore += 25;
    riskFactors.push(`Advanced age (${age} years)`);
  } else if (age > 60) {
    riskScore += 15;
    riskFactors.push(`Age ${age} years`);
  } else if (age > 50) {
    riskScore += 8;
  }

  // Chronic diseases
  if (patient.medicalHistory?.chronicDiseases?.length > 0) {
    const diseases = patient.medicalHistory.chronicDiseases;
    const diseaseScore = diseases.length * 12;
    riskScore += Math.min(diseaseScore, 40);
    
    riskFactors.push(`${diseases.length} chronic condition(s): ${diseases.join(', ')}`);
    
    // Critical diseases
    const criticalDiseases = ['diabetes', 'heart disease', 'cancer', 'kidney disease'];
    const hasCritical = diseases.some(d => 
      criticalDiseases.some(cd => d.toLowerCase().includes(cd))
    );
    if (hasCritical) {
      riskScore += 15;
      criticalIssues.push('Critical chronic disease present');
    }
  }

  // Medication count (polypharmacy risk)
  if (patient.medicalHistory?.medications?.length >= 8) {
    riskScore += 15;
    riskFactors.push(`High medication count (${patient.medicalHistory.medications.length} medications)`);
    criticalIssues.push('Polypharmacy risk - drug interaction monitoring required');
  } else if (patient.medicalHistory?.medications?.length >= 5) {
    riskScore += 8;
    riskFactors.push('Multiple medications (polypharmacy risk)');
  }

  // Allergy count
  if (patient.medicalHistory?.allergies?.length > 5) {
    riskScore += 8;
    riskFactors.push(`Multiple allergies (${patient.medicalHistory.allergies.length})`);
  } else if (patient.medicalHistory?.allergies?.length > 3) {
    riskScore += 4;
    riskFactors.push('Several allergies noted');
  }

  // Surgery history
  if (patient.medicalHistory?.surgeries?.length > 3) {
    riskScore += 6;
    riskFactors.push('Multiple past surgeries');
  }

  // Calculate final risk level
  const riskLevel = getRiskLevel(riskScore);
  const recommendations = getRecommendations(riskLevel, patient);

  return {
    score: Math.min(riskScore, 100),
    level: riskLevel,
    factors: riskFactors,
    criticalIssues,
    recommendations,
    patientAge: age,
    assessmentDate: new Date().toLocaleDateString()
  };
};

const calculateAge = (dateOfBirth) => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

const getRiskLevel = (score) => {
  if (score >= 70) return 'CRITICAL';
  if (score >= 50) return 'HIGH';
  if (score >= 30) return 'MEDIUM';
  return 'LOW';
};

const getRecommendations = (riskLevel, patient) => {
  const baseRecommendations = {
    CRITICAL: [
      '🚨 Immediate medical consultation required',
      '📋 Comprehensive health assessment recommended',
      '💊 Review all medications with physician',
      '🏥 Consider specialist referral',
      '📊 Weekly vital signs monitoring',
      '🔔 Set up emergency contact procedures'
    ],
    HIGH: [
      '⚠️ Schedule urgent consultation within 1 week',
      '📋 Full medical evaluation recommended',
      '💊 Review medication interactions',
      '📊 Bi-weekly health monitoring',
      '🏃 Lifestyle modifications advised',
      '📱 Consider telemedicine follow-ups'
    ],
    MEDIUM: [
      '📅 Schedule routine checkup within 1 month',
      '💊 Review current medications',
      '🥗 Dietary and lifestyle assessment',
      '📊 Monthly health monitoring',
      '💪 Consider preventive care measures'
    ],
    LOW: [
      '✅ Continue routine care',
      '📅 Annual checkup recommended',
      '🏃 Maintain healthy lifestyle',
      '📊 Regular health monitoring'
    ]
  };

  const recommendations = [...baseRecommendations[riskLevel]];

  // Add specific recommendations based on conditions
  if (patient.medicalHistory?.medications?.length >= 5) {
    recommendations.push('🔍 Drug interaction screening advised');
  }

  if (patient.medicalHistory?.chronicDiseases?.length > 0) {
    recommendations.push('📈 Disease management plan review');
  }

  return recommendations;
};

export const getPredictiveInsights = (patient) => {
  const age = calculateAge(patient.dateOfBirth);
  const insights = [];

  if (age > 50 && patient.medicalHistory?.chronicDiseases?.length > 0) {
    insights.push({
      type: 'warning',
      message: 'Increased risk for cardiovascular events',
      recommendation: 'Regular cardiac screening recommended'
    });
  }

  if (patient.medicalHistory?.medications?.length >= 5) {
    insights.push({
      type: 'info',
      message: 'Polypharmacy detected',
      recommendation: 'Pharmacist consultation for medication review'
    });
  }

  const hasAllergies = patient.medicalHistory?.allergies?.length > 0;
  if (hasAllergies) {
    insights.push({
      type: 'caution',
      message: 'Known allergies present',
      recommendation: 'Always verify medications against allergy list'
    });
  }

  return insights;
};
