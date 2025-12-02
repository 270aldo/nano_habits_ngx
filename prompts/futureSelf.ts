/**
 * NANO_HABITS - Future Self Prompts
 *
 * Optimized prompts for generating "future self" images
 * showing the biological impact of habits over 5 years.
 */

import { UserData } from '../types';

// Calculate health factors from user data
function getHealthFactors(userData: UserData) {
  const sleepQuality = userData.sleep >= 7 ? 'optimal' : userData.sleep >= 5 ? 'suboptimal' : 'poor';
  const stressLevel = userData.stress <= 3 ? 'low' : userData.stress <= 6 ? 'moderate' : 'high';
  const nutritionQuality = userData.nutrition.includes('Bio-Hack') || userData.nutrition.includes('Balanceada')
    ? 'excellent'
    : userData.nutrition.includes('Promedio')
      ? 'average'
      : 'poor';
  const activityLevel = userData.activity.includes('Atleta') || userData.activity.includes('Activo')
    ? 'high'
    : userData.activity.includes('Moderado')
      ? 'moderate'
      : 'sedentary';

  return { sleepQuality, stressLevel, nutritionQuality, activityLevel };
}

/**
 * Generate prompt for "Decay" version (if user continues current habits)
 */
export function generateDecayPrompt(userData: UserData, isPhoto: boolean = false): string {
  const factors = getHealthFactors(userData);

  const negativeMarkers: string[] = [];

  // Sleep impact
  if (factors.sleepQuality === 'poor') {
    negativeMarkers.push('visible dark circles under eyes', 'tired expression', 'dull skin texture');
  } else if (factors.sleepQuality === 'suboptimal') {
    negativeMarkers.push('slight eye bags', 'slightly fatigued appearance');
  }

  // Stress impact
  if (factors.stressLevel === 'high') {
    negativeMarkers.push('tension lines on forehead', 'stressed expression', 'premature gray hairs');
  } else if (factors.stressLevel === 'moderate') {
    negativeMarkers.push('slight worry lines', 'tense jaw');
  }

  // Nutrition impact
  if (factors.nutritionQuality === 'poor') {
    negativeMarkers.push('inflammation visible in skin', 'puffy face', 'uneven skin tone', 'dull complexion');
  } else if (factors.nutritionQuality === 'average') {
    negativeMarkers.push('slightly uneven skin tone');
  }

  // Activity impact
  if (factors.activityLevel === 'sedentary') {
    negativeMarkers.push('less defined facial structure', 'signs of poor circulation', 'pale complexion');
  }

  const markersText = negativeMarkers.length > 0
    ? negativeMarkers.join(', ')
    : 'subtle signs of aging, slightly tired appearance';

  if (isPhoto) {
    return `Transform this photo to show how this person would look in 5 years if they continue their current lifestyle habits.

Apply realistic aging effects showing:
- ${markersText}
- Natural aging progression (5 years older)
- Maintain the person's identity and recognizable features

Style: Photorealistic, natural lighting, honest medical visualization.
Do NOT make dramatic or scary changes. Keep it realistic and scientific.`;
  }

  return `Create a realistic portrait showing biological aging effects from poor lifestyle habits over 5 years.

The subject should display:
- ${markersText}
- Natural aging progression
- Realistic skin texture and lighting

Style: Photorealistic medical visualization, honest representation.
Mood: Serious but not alarming, clinical observation.`;
}

/**
 * Generate prompt for "Optimized" version (if user follows NGX protocol)
 */
export function generateOptimizedPrompt(userData: UserData, isPhoto: boolean = false): string {
  const positiveMarkers = [
    'healthy glowing skin',
    'bright clear eyes',
    'relaxed facial muscles',
    'even skin tone',
    'natural healthy color',
    'vibrant appearance',
    'well-rested look',
    'defined facial structure',
    'youthful energy'
  ];

  // Select markers based on what user needs to improve
  const factors = getHealthFactors(userData);
  const focusMarkers: string[] = ['healthy glowing skin'];

  if (factors.sleepQuality !== 'optimal') {
    focusMarkers.push('well-rested bright eyes', 'no dark circles');
  }
  if (factors.stressLevel !== 'low') {
    focusMarkers.push('relaxed expression', 'smooth forehead');
  }
  if (factors.nutritionQuality !== 'excellent') {
    focusMarkers.push('clear complexion', 'reduced inflammation');
  }
  if (factors.activityLevel !== 'high') {
    focusMarkers.push('improved circulation', 'healthy glow', 'defined features');
  }

  const markersText = focusMarkers.join(', ');

  if (isPhoto) {
    return `Transform this photo to show how this person could look in 5 years if they follow an optimized bio-hacking protocol.

Apply rejuvenation effects showing:
- ${markersText}
- Biological age reduction (appears 5 years younger than chronological age)
- Enhanced vitality while maintaining recognizable features

Style: Photorealistic, natural lighting, aspirational but achievable.
Important: Keep the transformation believable and natural, not artificial or filtered.`;
  }

  return `Create a realistic portrait showing the positive effects of optimized lifestyle habits over 5 years.

The subject should display:
- ${markersText}
- Youthful vibrant appearance
- Signs of excellent health and vitality

Style: Photorealistic, natural lighting, aspirational.
Mood: Positive, healthy, vibrant, achievable transformation.`;
}

/**
 * Generate comparison prompt for side-by-side visualization
 */
export function generateComparisonPrompt(userData: UserData): string {
  const factors = getHealthFactors(userData);

  return `Create a medical-style comparison visualization showing two possible futures:

LEFT SIDE (CURRENT PATH):
Shows realistic 5-year aging with ${factors.sleepQuality} sleep, ${factors.stressLevel} stress, ${factors.nutritionQuality} nutrition, and ${factors.activityLevel} activity level.
Visual markers: tired eyes, stress lines, dull skin.

RIGHT SIDE (OPTIMIZED PATH):
Shows the same person after 5 years of bio-optimization.
Visual markers: glowing skin, bright eyes, youthful vitality.

Style: Clean medical visualization, split-screen comparison.
Background: Minimal, clinical, professional.`;
}

/**
 * Get image editing prompt to add biological markers
 */
export function getEditPromptForDecay(userData: UserData): string {
  const factors = getHealthFactors(userData);
  const edits: string[] = [];

  if (factors.sleepQuality !== 'optimal') {
    edits.push('add subtle dark circles under the eyes');
  }
  if (factors.stressLevel !== 'low') {
    edits.push('add slight tension lines on the forehead');
  }
  if (factors.nutritionQuality !== 'excellent') {
    edits.push('make the skin tone slightly more uneven');
  }
  if (factors.activityLevel !== 'high') {
    edits.push('reduce skin vibrancy slightly');
  }

  if (edits.length === 0) {
    edits.push('add very subtle signs of natural aging');
  }

  return `Apply realistic aging effects to this photo: ${edits.join(', ')}. Keep changes subtle and natural. Maintain the person's identity. Do not make dramatic changes.`;
}

/**
 * Get image editing prompt to show optimization
 */
export function getEditPromptForOptimized(userData: UserData): string {
  const factors = getHealthFactors(userData);
  const edits: string[] = [];

  if (factors.sleepQuality !== 'optimal') {
    edits.push('brighten the eyes and reduce any dark circles');
  }
  if (factors.stressLevel !== 'low') {
    edits.push('relax the facial expression and smooth tension lines');
  }
  if (factors.nutritionQuality !== 'excellent') {
    edits.push('improve skin clarity and even out skin tone');
  }
  if (factors.activityLevel !== 'high') {
    edits.push('add a healthy glow and improve skin vibrancy');
  }

  if (edits.length === 0) {
    edits.push('enhance natural vitality and healthy glow');
  }

  return `Apply rejuvenation effects to this photo: ${edits.join(', ')}. Keep changes natural and believable. Maintain the person's identity. This should look achievable, not filtered.`;
}

export default {
  generateDecayPrompt,
  generateOptimizedPrompt,
  generateComparisonPrompt,
  getEditPromptForDecay,
  getEditPromptForOptimized
};
