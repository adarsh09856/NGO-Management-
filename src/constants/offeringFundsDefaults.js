/**
 * Default Offering Funds & Sub-Options for the "Dedicate Your Merit" & Donation flows.
 * Fully editable from Admin Panel -> Donations & Accounts -> Offering Funds (/admin/offering-funds).
 */

export const DEFAULT_OFFERING_FUNDS = [
  {
    id: 'butter-lamp-fund',
    name: 'Butter Lamp Fund',
    tagline: 'Illuminate sacred butter lamps for wisdom, health & obstacle clearance',
    subOptions: [
      { id: 'lamp-21', label: '21 Butter Lamps', amount: 500, description: 'Daily shrine altar illumination (21 lamps)' },
      { id: 'lamp-108', label: '108 Butter Lamps', amount: 2500, description: 'Full sacred mala of 108 consecrated butter lamps' },
      { id: 'lamp-500', label: '500 Butter Lamps', amount: 12500, description: 'Grand shrine illumination & Sangha prayers' },
      { id: 'lamp-1000', label: '1,000 Butter Lamps', amount: 25000, description: 'Monumental Stupa 1,000 butter lamp dedication' }
    ]
  },
  {
    id: 'great-stupa-project',
    name: 'Great Stupa Project (37m)',
    tagline: 'Support construction & preservation of the Great Stupa in Gelephu Mindfulness City',
    subOptions: [
      { id: 'stupa-brick', label: 'Sacred Stone & Brick', amount: 1000, description: 'Contributes materials toward the 37m Great Stupa structure' },
      { id: 'stupa-wheel', label: 'Prayer Wheel Sponsor', amount: 5000, description: 'Supports installation & consecration of prayer wheels' },
      { id: 'stupa-relic', label: 'Relic Chamber Support', amount: 11000, description: 'Helps prepare sacred relics and interior artwork' },
      { id: 'stupa-patron', label: 'Major Stupa Patron', amount: 51000, description: 'Key patronage toward Great Stupa completion' }
    ]
  },
  {
    id: 'buddhist-education',
    name: 'Buddhist Education (Shedra)',
    tagline: 'Strengthen monastic learning, scripture studies & teacher support',
    subOptions: [
      { id: 'edu-texts', label: 'Dharma Textbooks', amount: 500, description: 'Provides classical Buddhist texts and study materials' },
      { id: 'edu-scholar', label: 'Monthly Scholar Support', amount: 2500, description: 'Supports one resident Shedra monk for a month' },
      { id: 'edu-annual', label: 'Annual Sponsorship', amount: 15000, description: 'Full year educational sponsorship for a monk scholar' }
    ]
  },
  {
    id: 'sangha-welfare',
    name: 'Sangha Welfare & Daily Meals',
    tagline: 'Provide nutritious meals, robes & medical care for resident monks',
    subOptions: [
      { id: 'sangha-meal', label: 'Daily Sangha Meals', amount: 1000, description: 'Funds nutritious vegetarian meals for resident monks' },
      { id: 'sangha-robes', label: 'Monastic Robes', amount: 2500, description: 'Provides traditional monastic robes and essentials' },
      { id: 'sangha-medical', label: 'Sangha Medical Fund', amount: 5000, description: 'Supports healthcare and medical care for the Sangha' }
    ]
  },
  {
    id: 'sacred-statue',
    name: 'Sponsor a Sacred Statue',
    tagline: 'Support completion and installation of sacred Buddha & Buddhist statues',
    subOptions: [
      { id: 'statue-small', label: 'Shrine Statue Contribution', amount: 11000, description: 'Contributes toward sacred Buddha statue craftsmanship' },
      { id: 'statue-medium', label: 'Altar Statue Sponsor', amount: 25000, description: 'Sponsors a consecrated altar statue at the Great Stupa' },
      { id: 'statue-grand', label: 'Grand Statue Patron', amount: 108000, description: 'Full patronage for a monumental sacred statue' }
    ]
  }
];

export default DEFAULT_OFFERING_FUNDS;
