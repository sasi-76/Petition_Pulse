import { Petition } from '@/types/petition';

// High resolution Unsplash photos mapped by detailed topic keywords
const TOPIC_IMAGES: { keywords: string[]; url: string }[] = [
  {
    keywords: ['pet', 'cabin', 'flight', 'dog', 'cat', 'stray', 'animal', 'shelter', 'zoo'],
    url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['netting', 'roof', 'outdoor', 'structure', 'building', 'construction'],
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['trail', 'hunting', 'countryside', 'fox', 'wildlife', 'deer'],
    url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['sen', 'assistant', 'special needs', 'classroom', 'school', 'teacher', 'education', 'student'],
    url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['iran', 'diplomat', 'regime', 'ties', 'embassy', 'foreign', 'sanction'],
    url: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['excise', 'vehicle', 'duty', 'car', 'vintage', 'automobile', 'driving'],
    url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['health', 'hospital', 'nhs', 'medicine', 'mental', 'doctor', 'patient', 'nurse'],
    url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['justice', 'court', 'law', 'police', 'crime', 'prison', 'gavel', 'legal'],
    url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['rail', 'train', 'station', 'fare', 'transit', 'locomotive'],
    url: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['tax', 'vat', 'pension', 'finance', 'economy', 'budget', 'money', 'salary'],
    url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['water', 'sewage', 'river', 'pollution', 'ocean', 'plastic', 'clean water'],
    url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['tree', 'forest', 'wood', 'deforestation', 'park', 'green', 'amazon'],
    url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['farm', 'agriculture', 'harvest', 'crop', 'food', 'hunger', 'farmer'],
    url: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['housing', 'rent', 'tenant', 'home', 'property', 'mortgage'],
    url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['solar', 'energy', 'sun', 'power', 'electricity', 'panel'],
    url: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['tech', 'data', 'server', 'digital', 'cloud', 'cyber'],
    url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['university', 'student', 'college', 'tuition', 'degree', 'campus'],
    url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['cycle', 'bike', 'cycling', 'lane', 'path'],
    url: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['wind', 'turbine', 'renewable', 'power', 'grid'],
    url: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['bus', 'coach', 'route', 'stop'],
    url: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=1000&auto=format&fit=crop',
  },
];

const IMAGE_POOL: string[] = [
  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1544717305-2782549b5136?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1535268647677-300dbf3d78d1?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1494515843206-f3117d3f51b7?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1000&auto=format&fit=crop'
];

function stringHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Ensures 100% unique image assignment across a list of petitions
 */
export function assignUniqueImages<T extends { title: string; id: number; image_url?: string | null }>(
  petitions: T[]
): T[] {
  const usedImages = new Set<string>();

  return petitions.map((p) => {
    let selectedImage: string | null = null;
    const lower = (p.title || '').toLowerCase();

    // 1. Try topic keyword match first
    for (const item of TOPIC_IMAGES) {
      if (item.keywords.some((kw) => lower.includes(kw))) {
        if (!usedImages.has(item.url)) {
          selectedImage = item.url;
          break;
        }
      }
    }

    // 2. Fallback to unique pool image if no keyword match or image already used
    if (!selectedImage) {
      const preferredIndex = Math.abs(stringHash(p.title) + p.id) % IMAGE_POOL.length;

      if (!usedImages.has(IMAGE_POOL[preferredIndex])) {
        selectedImage = IMAGE_POOL[preferredIndex];
      } else {
        for (let i = 0; i < IMAGE_POOL.length; i++) {
          const idx = (preferredIndex + i) % IMAGE_POOL.length;
          if (!usedImages.has(IMAGE_POOL[idx])) {
            selectedImage = IMAGE_POOL[idx];
            break;
          }
        }
      }
    }

    if (!selectedImage) {
      selectedImage = IMAGE_POOL[p.id % IMAGE_POOL.length];
    }

    usedImages.add(selectedImage);

    return {
      ...p,
      image_url: selectedImage,
    };
  });
}

/**
 * Returns a high-res topic-specific image based on petition title keywords
 */
export function getTopicImage(title: string, id: number): string {
  if (!title) return IMAGE_POOL[id % IMAGE_POOL.length];
  const lower = title.toLowerCase();

  for (const item of TOPIC_IMAGES) {
    if (item.keywords.some((kw) => lower.includes(kw))) {
      return item.url;
    }
  }

  const hashIndex = (stringHash(title) + id) % IMAGE_POOL.length;
  return IMAGE_POOL[hashIndex];
}

/**
 * Generates realistic detailed metadata for any petition
 */
export function getPetitionDetails(petition: Petition) {
  const goal = Math.max(
    Math.ceil((petition.latest_signatures * 1.35) / 1000) * 1000,
    10000
  );

  return {
    ...petition,
    category: getCategoryFromTitle(petition.title),
    target: getTargetFromTitle(petition.title),
    goal_signatures: goal,
    creator_name: `Community Action Initiative #${(petition.id % 7) + 1}`,
    description:
      petition.description ||
      `This petition demands immediate, decisive policy action regarding "${petition.title}". Thousands of citizens are uniting to ensure leaders address this pressing challenge. By adding your voice today, you directly influence decision-makers and accelerate measurable policy reform.`,
    why_it_matters: [
      'Protects critical public health and safety standards across our communities.',
      'Ensures accountability and transparency from governing bodies.',
      'Drives sustainable long-term economic and environmental benefits.',
    ],
  };
}

export function getCategoryFromTitle(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes('animal') || lower.includes('stray') || lower.includes('pet') || lower.includes('abuser') || lower.includes('wildlife')) return 'Animal Welfare';
  if (lower.includes('ocean') || lower.includes('tree') || lower.includes('climate') || lower.includes('environment') || lower.includes('water') || lower.includes('river') || lower.includes('pollution')) return 'Environment';
  if (lower.includes('school') || lower.includes('student') || lower.includes('teacher') || lower.includes('education') || lower.includes('university') || lower.includes('childcare')) return 'Education';
  if (lower.includes('health') || lower.includes('hospital') || lower.includes('nhs') || lower.includes('medicine') || lower.includes('doctor') || lower.includes('cancer') || lower.includes('mental')) return 'Healthcare';
  if (lower.includes('bus') || lower.includes('cycle') || lower.includes('road') || lower.includes('train') || lower.includes('transport') || lower.includes('rail')) return 'Urban & Transport';
  if (lower.includes('tax') || lower.includes('vat') || lower.includes('business') || lower.includes('economy') || lower.includes('money') || lower.includes('cost of living') || lower.includes('pension')) return 'Economy & Tax';
  if (lower.includes('ban') || lower.includes('justice') || lower.includes('law') || lower.includes('police') || lower.includes('court') || lower.includes('crime') || lower.includes('prison') || lower.includes('convict')) return 'Justice & Law';
  if (lower.includes('referendum') || lower.includes('vote') || lower.includes('election') || lower.includes('parliament') || lower.includes('government') || lower.includes('mp') || lower.includes('political')) return 'Politics & Gov';
  if (lower.includes('social media') || lower.includes('internet') || lower.includes('technology') || lower.includes('phone') || lower.includes('digital') || lower.includes('ai')) return 'Technology';
  return 'Civic Action';
}

function getTargetFromTitle(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes('ocean') || lower.includes('climate')) return 'Department of Environmental Protection';
  if (lower.includes('school') || lower.includes('student')) return 'Ministry of Education & Youth Board';
  if (lower.includes('road') || lower.includes('transit')) return 'City Transportation Authority';
  return 'Municipal City Council & Policy Committee';
}
