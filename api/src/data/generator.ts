import { faker } from '@faker-js/faker';
import { Creative } from '../types';
import fs from 'fs';
import path from 'path';

// Middle East specific data
const MIDDLE_EAST_COUNTRIES = [
  'UAE', 'Saudi Arabia', 'Egypt', 'Kuwait', 'Qatar', 'Bahrain', 'Oman', 'Jordan', 'Lebanon'
];

const CITIES_BY_COUNTRY: Record<string, string[]> = {
  'UAE': ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman'],
  'Saudi Arabia': ['Riyadh', 'Jeddah', 'Dammam', 'Mecca', 'Medina'],
  'Egypt': ['Cairo', 'Alexandria', 'Giza', 'Sharm El Sheikh', 'Luxor'],
  'Kuwait': ['Kuwait City', 'Hawalli', 'Salmiya', 'Jahra'],
  'Qatar': ['Doha', 'Al Rayyan', 'Al Wakrah', 'Umm Salal'],
  'Bahrain': ['Manama', 'Riffa', 'Muharraq', 'Hamad Town'],
  'Oman': ['Muscat', 'Salalah', 'Nizwa', 'Sur'],
  'Jordan': ['Amman', 'Zarqa', 'Irbid', 'Aqaba'],
  'Lebanon': ['Beirut', 'Tripoli', 'Sidon', 'Tyre']
};

const CREATIVE_SKILLS = [
  // Photography
  'Portrait Photography', 'Commercial Photography', 'Fashion Photography', 'Product Photography',
  'Food Photography', 'Architecture Photography', 'Event Photography', 'Travel Photography',
  'Wedding Photography', 'Corporate Photography', 'Lifestyle Photography', 'Beauty Photography',
  
  // Design
  'Graphic Design', 'Brand Identity', 'Logo Design', 'Print Design', 'Digital Design',
  'UI/UX Design', 'Web Design', 'Packaging Design', 'Illustration', 'Typography',
  'Social Media Design', 'Marketing Materials', 'Brochure Design', 'Poster Design',
  
  // Video
  'Video Production', 'Video Editing', 'Motion Graphics', 'Animation', '3D Animation',
  'Documentary', 'Commercial Videos', 'Social Media Videos', 'Drone Photography',
  'Cinematography', 'Color Grading', 'Sound Design'
];

const PORTFOLIO_THEMES = [
  'Luxury', 'Minimalist', 'Modern', 'Traditional', 'Cultural', 'Fashion', 'Corporate',
  'Lifestyle', 'Beauty', 'Food & Beverage', 'Technology', 'Healthcare', 'Education',
  'Real Estate', 'Automotive', 'Travel & Tourism', 'Sports', 'Entertainment',
  'Sustainability', 'Innovation', 'Heritage', 'Contemporary'
];

const LANGUAGES = [
  'Arabic', 'English', 'French', 'Urdu', 'Hindi', 'Turkish', 'Persian', 'German', 'Spanish'
];

const CLIENT_TYPES = [
  'Emirates NBD', 'Etisalat', 'Dubai Mall', 'Emaar', 'ADNOC', 'Qatar Airways',
  'Saudi Aramco', 'Almarai', 'Majid Al Futtaim', 'Chalhoub Group', 'Landmark Group',
  'SABIC', 'STC', 'Mobily', 'Rotana Hotels', 'Jumeirah Group', 'Four Seasons',
  'Carrefour', 'IKEA', 'H&M', 'Zara', 'Nike', 'Adidas', 'Samsung', 'Apple',
  'Google', 'Microsoft', 'Amazon', 'Netflix', 'Coca Cola', 'Pepsi', 'Nestlé',
  'Unilever', 'P&G', 'L\'Oreal', 'MAC Cosmetics', 'Sephora', 'McDonald\'s',
  'KFC', 'Subway', 'Pizza Hut', 'Mercedes-Benz', 'BMW', 'Toyota', 'Ford'
];

const CERTIFICATIONS = [
  'Adobe Certified Expert (ACE)', 'Google Analytics Certified', 'Facebook Blueprint Certified',
  'HubSpot Content Marketing Certified', 'Canva Design School Certificate',
  'Final Cut Pro Certified', 'Avid Certified User', 'Drone License (GCAA)',
  'Professional Photographers of America (PPA)', 'Wedding & Portrait Photographers International (WPPI)',
  'NIKON Professional Services', 'Canon Professional Services'
];

function generateCreative(): Creative {
  const country = faker.helpers.arrayElement(MIDDLE_EAST_COUNTRIES);
  const city = faker.helpers.arrayElement(CITIES_BY_COUNTRY[country]);
  
  // Generate realistic skill sets (3-8 skills per creative)
  const skillCount = faker.number.int({ min: 3, max: 8 });
  const skills = faker.helpers.arrayElements(CREATIVE_SKILLS, skillCount);
  
  // Determine mediums based on skills
  const mediums: ('photo' | 'video' | 'design')[] = [];
  if (skills.some(skill => skill.toLowerCase().includes('photo'))) {
    mediums.push('photo');
  }
  if (skills.some(skill => skill.toLowerCase().includes('video') || skill.toLowerCase().includes('motion'))) {
    mediums.push('video');
  }
  if (skills.some(skill => skill.toLowerCase().includes('design') || skill.toLowerCase().includes('illustration'))) {
    mediums.push('design');
  }
  
  // If no mediums detected, assign random ones
  if (mediums.length === 0) {
    mediums.push(faker.helpers.arrayElement(['photo', 'video', 'design']));
  }

  // Generate themes (2-6 themes per creative)
  const themeCount = faker.number.int({ min: 2, max: 6 });
  const themes = faker.helpers.arrayElements(PORTFOLIO_THEMES, themeCount);
  
  // Generate portfolio tags (similar to themes but more specific)
  const portfolioTags = [
    ...faker.helpers.arrayElements(themes, faker.number.int({ min: 1, max: 3 })),
    ...faker.helpers.arrayElements(skills, faker.number.int({ min: 1, max: 2 }))
  ];

  // Generate languages (1-4 languages, Arabic and English are common)
  const languageSet = new Set(['Arabic', 'English']);
  const additionalLanguages = faker.helpers.arrayElements(
    LANGUAGES.filter(lang => !['Arabic', 'English'].includes(lang)),
    faker.number.int({ min: 0, max: 2 })
  );
  additionalLanguages.forEach(lang => languageSet.add(lang));

  // Generate past clients (2-8 clients)
  const clientCount = faker.number.int({ min: 2, max: 8 });
  const pastClients = faker.helpers.arrayElements(CLIENT_TYPES, clientCount);

  // Generate experience-related data
  const yearsOfExperience = faker.number.int({ min: 1, max: 15 });
  const completedProjectsCount = faker.number.int({ 
    min: yearsOfExperience * 5, 
    max: yearsOfExperience * 25 
  });

  // Rating correlates somewhat with experience
  const baseRating = Math.min(5, 3 + (yearsOfExperience * 0.1) + (Math.random() * 1.5));
  const rating = Math.round(baseRating * 10) / 10;

  // Generate certifications (0-4 certifications)
  const certificationCount = faker.number.int({ min: 0, max: 4 });
  const certifications = certificationCount > 0 ? 
    faker.helpers.arrayElements(CERTIFICATIONS, certificationCount) : undefined;

  // Budget bands roughly correlate with experience and rating
  let dayRateBand: 'low' | 'medium' | 'high' | 'premium';
  if (yearsOfExperience >= 10 && rating >= 4.5) {
    dayRateBand = faker.helpers.arrayElement(['high', 'premium']);
  } else if (yearsOfExperience >= 5 && rating >= 4.0) {
    dayRateBand = faker.helpers.arrayElement(['medium', 'high']);
  } else if (yearsOfExperience >= 2) {
    dayRateBand = faker.helpers.arrayElement(['low', 'medium']);
  } else {
    dayRateBand = 'low';
  }

  return {
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    email: faker.internet.email(),
    country,
    city,
    skills,
    mediums,
    themes,
    dayRateBand,
    portfolioTags,
    languages: Array.from(languageSet),
    availability: faker.datatype.boolean(0.7), // 70% available
    pastClients,
    rating,
    completedProjectsCount,
    yearsOfExperience,
    certifications,
    portfolioUrl: faker.internet.url()
  };
}

function generateCreativesDataset(count: number = 60): Creative[] {
  const creatives: Creative[] = [];
  
  for (let i = 0; i < count; i++) {
    creatives.push(generateCreative());
  }
  
  return creatives;
}

// Generate and save dataset
function main() {
  console.log('Generating Middle East creatives dataset...');
  
  const creatives = generateCreativesDataset(60);
  
  // Ensure data directory exists
  const dataDir = path.join(__dirname);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Save to JSON file
  const filePath = path.join(dataDir, 'creatives.json');
  fs.writeFileSync(filePath, JSON.stringify(creatives, null, 2));
  
  console.log(`✅ Generated ${creatives.length} creatives`);
  console.log(`📁 Saved to: ${filePath}`);
  
  // Print some statistics
  const countryDistribution = creatives.reduce((acc, creative) => {
    acc[creative.country] = (acc[creative.country] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  console.log('\n📊 Country Distribution:');
  Object.entries(countryDistribution).forEach(([country, count]) => {
    console.log(`   ${country}: ${count}`);
  });
  
  const mediumDistribution = creatives.reduce((acc, creative) => {
    creative.mediums.forEach(medium => {
      acc[medium] = (acc[medium] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);
  
  console.log('\n🎨 Medium Distribution:');
  Object.entries(mediumDistribution).forEach(([medium, count]) => {
    console.log(`   ${medium}: ${count}`);
  });

  const budgetDistribution = creatives.reduce((acc, creative) => {
    acc[creative.dayRateBand] = (acc[creative.dayRateBand] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  console.log('\n💰 Budget Distribution:');
  Object.entries(budgetDistribution).forEach(([budget, count]) => {
    console.log(`   ${budget}: ${count}`);
  });

  const availabilityCount = creatives.filter(c => c.availability).length;
  console.log(`\n✅ Available: ${availabilityCount}/${creatives.length} (${Math.round(availabilityCount/creatives.length*100)}%)`);
  
  const avgRating = creatives.reduce((sum, c) => sum + c.rating, 0) / creatives.length;
  console.log(`⭐ Average Rating: ${avgRating.toFixed(2)}/5.0`);

  return creatives;
}

// Run if called directly
if (require.main === module) {
  main();
}

export { generateCreativesDataset, generateCreative };