import fs from 'fs';
import csv from 'csv-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let diseaseData = [];

// Function to load and parse the CSV file
const loadDiseaseData = async () => {
  return new Promise((resolve, reject) => {
    const results = [];
    const filePath = path.join(__dirname, '../data/final_structured_disease_data (1).csv');
    
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        // Process the data to handle any formatting issues
        const disease = {
          name: data.Disease || '',
          symptoms: [
            data.Symptom_1 || '',
            data.Symptom_2 || '',
            data.Symptom_3 || '',
            data.Symptom_4 || ''
          ].filter(symptom => symptom.trim() !== ''), // Remove empty symptoms
          precautions: [
            data.Precaution_1 || '',
            data.Precaution_2 || '',
            data.Precaution_3 || ''
          ].filter(precaution => precaution.trim() !== ''), // Remove empty precautions
          description: data.Description || ''
        };
        results.push(disease);
      })
      .on('end', () => {
        diseaseData = results;
        console.log(`Loaded ${diseaseData.length} diseases from CSV`);
        resolve(diseaseData);
      })
      .on('error', (error) => {
        console.error('Error reading disease data:', error);
        reject(error);
      });
  });
};

// Function to find matching diseases based on symptoms
const findMatchingDiseases = (symptoms) => {
  console.log('Finding diseases for symptoms:', symptoms);
  
  if (!symptoms || symptoms.length === 0) {
    console.log('No symptoms provided, returning empty array');
    return [];
  }
  
  // Convert all symptoms to lowercase for case-insensitive matching
  const symptomSet = new Set(symptoms.map(s => s.toLowerCase().trim()));
  console.log('Symptom set for matching:', Array.from(symptomSet));
  
  const matches = diseaseData.map(disease => {
    // Count how many symptoms match for this disease
    const matchedSymptoms = disease.symptoms.filter(symptom => 
      symptom && symptomSet.has(symptom.toLowerCase())
    );
    
    const matchScore = disease.symptoms.length > 0 ? matchedSymptoms.length / disease.symptoms.length : 0;
    
    return {
      ...disease,
      matchScore,
      matchedSymptoms,
      matchPercentage: Math.round(matchScore * 100)
    };
  })
  .filter(disease => disease.matchScore > 0) // Only include diseases with at least one matching symptom
  .sort((a, b) => b.matchScore - a.matchScore) // Sort by match score (highest first)
  .slice(0, 5); // Return top 5 matches
  
  console.log('Found matching diseases:', matches.length);
  matches.forEach(match => {
    console.log(`${match.name}: ${match.matchPercentage}% (${match.matchedSymptoms.length}/${match.symptoms.length} symptoms)`);
  });
  
  return matches;
};

// Function to get disease by name
const getDiseaseByName = (name) => {
  if (!name) return null;
  return diseaseData.find(disease => 
    disease.name.toLowerCase() === name.toLowerCase().trim()
  );
};

// Load data when the module is imported
loadDiseaseData().catch(error => {
  console.error('Failed to load disease data:', error.message);
  console.error('Make sure the CSV file exists at:', path.join(__dirname, '../data/final_structured_disease_data (1).csv'));
  process.exit(1);
});

export {
  loadDiseaseData,
  findMatchingDiseases,
  getDiseaseByName,
  diseaseData
};
