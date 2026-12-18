import heroEditorialDeskImg from '../assets/images/hero_editorial_desk_1797589267746.jpg';
import studySonyEarbudsImg from '../assets/images/study_sony_earbuds_1797589266451.jpg';
import studyAppleWatchImg from '../assets/images/study_apple_watch_1797589269037.jpg';
import studyGamingConsoleImg from '../assets/images/study_gaming_console_1797589270073.jpg';
import gtaLaunchEconomicsImg from '../assets/images/gta_launch_economics_1797590486312.jpg';
import gtaConsolePerformanceImg from '../assets/images/gta_console_performance_1797590485358.jpg';
import gtaCloudPcOutlookImg from '../assets/images/gta_cloud_pc_outlook_1797590486809.jpg';

export const EDITORIAL_ASSETS = {
  heroDesk: heroEditorialDeskImg,
  sonyEarbuds: studySonyEarbudsImg,
  appleWatch: studyAppleWatchImg,
  gamingConsole: studyGamingConsoleImg,
  gtaLaunchEconomics: gtaLaunchEconomicsImg,
  gtaConsolePerformance: gtaConsolePerformanceImg,
  gtaCloudPcOutlook: gtaCloudPcOutlookImg,
} as const;

export interface EditorialCoverSpec {
  imageSrc?: string;
  surfaceClass: string;
  accentColor: string;
  monogram: string;
  kicker: string;
}

export function getEditorialCoverSpec(
  slug: string,
  brandId: string,
  brandName: string,
  category: string
): EditorialCoverSpec {
  const lowerSlug = (slug || '').toLowerCase();
  const lowerBrand = (brandId || '').toLowerCase();
  const lowerCat = (category || '').toLowerCase();

  // Direct high-resolution photography assignments for marquee studies
  if (lowerSlug.includes('gta-6-launch-economics')) {
    return {
      imageSrc: EDITORIAL_ASSETS.gtaLaunchEconomics,
      surfaceClass: 'bg-stone-200',
      accentColor: '#9A3412',
      monogram: 'GTA VI ECONOMICS',
      kicker: 'Launch & Pricing Study',
    };
  }

  if (lowerSlug.includes('gta-6-console-performance')) {
    return {
      imageSrc: EDITORIAL_ASSETS.gtaConsolePerformance,
      surfaceClass: 'bg-stone-800',
      accentColor: '#1E3A8A',
      monogram: 'CONSOLE BENCHMARK',
      kicker: 'Technical Performance',
    };
  }

  if (lowerSlug.includes('gta-6-goty-cloud-streaming')) {
    return {
      imageSrc: EDITORIAL_ASSETS.gtaCloudPcOutlook,
      surfaceClass: 'bg-stone-200',
      accentColor: '#1E3A8A',
      monogram: 'CLOUD & PC OUTLOOK',
      kicker: 'Platform Ecosystem',
    };
  }

  if (lowerSlug.includes('sony-wf-1000xm6') || lowerBrand === 'br_sony_electronics') {
    return {
      imageSrc: EDITORIAL_ASSETS.sonyEarbuds,
      surfaceClass: 'bg-stone-200',
      accentColor: '#1E3A8A',
      monogram: 'ACOUSTIC LAB',
      kicker: 'Audio Hardware Study',
    };
  }

  if (lowerSlug.includes('apple-watch-series-12') || lowerBrand === 'br_apple') {
    return {
      imageSrc: EDITORIAL_ASSETS.appleWatch,
      surfaceClass: 'bg-stone-200',
      accentColor: '#1E3A8A',
      monogram: 'WEARABLE BENCHMARK',
      kicker: 'Hardware & Biosensing',
    };
  }

  if (
    lowerBrand === 'br_playstation' ||
    lowerBrand === 'br_xbox' ||
    lowerBrand === 'br_nintendo' ||
    lowerSlug.includes('playstation')
  ) {
    return {
      imageSrc: EDITORIAL_ASSETS.gamingConsole,
      surfaceClass: 'bg-stone-800',
      accentColor: '#9A3412',
      monogram: 'GAMING ECOSYSTEM',
      kicker: 'Interactive Media',
    };
  }

  // Deterministic editorial architectural surface palette for remaining entries (Zero-Broken-Image safe)
  const initials = brandName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  if (lowerCat.includes('gaming') || lowerCat.includes('product')) {
    return {
      surfaceClass: 'bg-[#EBE6DF]',
      accentColor: '#9A3412',
      monogram: initials || 'VF',
      kicker: category,
    };
  }

  if (lowerCat.includes('tech') || lowerCat.includes('saas') || lowerCat.includes('service')) {
    return {
      surfaceClass: 'bg-[#E6EAF2]',
      accentColor: '#1E3A8A',
      monogram: initials || 'VF',
      kicker: category,
    };
  }

  return {
    surfaceClass: 'bg-[#EDEAE4]',
    accentColor: '#14532D',
    monogram: initials || 'VF',
    kicker: category || 'Brand Research',
  };
}
