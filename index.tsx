
import React, { useState, useMemo, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Home as HomeIcon, 
  Calendar, 
  Bookmark, 
  Info, 
  Heart, 
  Baby, 
  Car, 
  Briefcase, 
  Star, 
  Sun, 
  Moon, 
  Clock, 
  ChevronLeft, 
  ArrowRight, 
  Home, 
  Languages,
  LoaderCircle,
  MessageCircleQuestion,
  Sparkles,
  SendHorizontal,
  Trash2,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MhahPanchang } from 'mhah-panchang';

// --- Types & Constants ---

type View = 'home' | 'panchang' | 'saved' | 'about' | 'privacy' | 'category' | 'ask' | 'horoscope';
type Lang = 'hi' | 'en';

const CosmicBackground = React.lazy(() => import('./CosmicBackground'));

interface SavedMuhurat {
  id: string;
  categoryId: string;
  date: string;
  day: string;
  timeRange: string;
  label: string;
}

interface Location {
  latitude: number;
  longitude: number;
  timeZone: string;
}

interface LocalDateParts {
  year: number;
  month: number;
  day: number;
}

interface TranslationSet {
  title: string;
  subtitle: string;
  panchangTitle: string;
  savedTitle: string;
  aboutTitle: string;
  upcomingMuhurats: string;
  saveButton: string;
  saveSuccess: string;
  shareButton: string;
  shareSuccess: string;
  deleteSaved: string;
  noSaved: string;
  noSavedSub: string;
  exploreNow: string;
  aboutText: string;
  guidanceText: string;
  credits: string;
  tithi: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  sunrise: string;
  sunset: string;
  rahuKaal: string;
  abhijitMuhurat: string;
  todayDate: string;
  homeNav: string;
  panchangNav: string;
  savedNav: string;
  aboutNav: string;
  askTitle: string;
  askPlaceholder: string;
  getGuidance: string;
  disclaimer: string;
  horoscopeTitle: string;
  zodiacSigns: string[];
  horoscopeMessages: string[];
  categories: {
    [key: string]: {
      title: string;
      description: string;
    }
  };
  labels: string[];
  spiritualResponses: string[];
}

const translations: Record<Lang, TranslationSet> = {
  hi: {
    title: "मुहूर्तमेट",
    subtitle: "हर शुभ शुरुआत का सही समय",
    panchangTitle: "दैनिक पंचांग",
    savedTitle: "सहेजे गए मुहूर्त",
    aboutTitle: "मुहूर्तमेट के बारे में",
    upcomingMuhurats: "आगामी शुभ मुहूर्त",
    saveButton: "यह मुहूर्त सहेजें",
    saveSuccess: "मुहूर्त सफलतापूर्वक सहेजा गया",
    shareButton: "WhatsApp पर साझा करें",
    shareSuccess: "कार्ड तैयार है!",
    deleteSaved: "हटाएं",
    noSaved: "कोई सहेजा गया मुहूर्त नहीं",
    noSavedSub: "आपके शुभ मुहूर्त यहां दिखाई देंगे।",
    exploreNow: "अभी खोजें",
    aboutText: "MuhurtMate पारंपरिक हिंदू पंचांग के आधार पर शुभ समय चुनने में आपकी सहायता करता है।",
    guidanceText: "यह ऐप केवल मार्गदर्शन और सांस्कृतिक संदर्भ के लिए है।",
    credits: "वैदिक ज्ञान द्वारा संचालित",
    tithi: "आज की तिथि",
    nakshatra: "नक्षत्र",
    yoga: "योग",
    karana: "करण",
    sunrise: "सूर्योदय",
    sunset: "सूर्यास्त",
    rahuKaal: "राहु काल",
    abhijitMuhurat: "अभिजीत मुहूर्त",
    todayDate: "आज",
    homeNav: "होम",
    panchangNav: "पंचांग",
    savedNav: "सहेजे गए",
    aboutNav: "जानकारी",
    askTitle: "अपना प्रश्न पूछें",
    askPlaceholder: "अपना मन का प्रश्न यहाँ लिखें...",
    getGuidance: "मार्गदर्शन प्राप्त करें",
    disclaimer: "यह केवल सामान्य आध्यात्मिक मार्गदर्शन है।",
    horoscopeTitle: "आज का राशिफल",
    zodiacSigns: ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"],
    horoscopeMessages: [
      "आज का दिन संतुलित रहेगा। कार्यों में धैर्य रखें। परिवार से सहयोग मिलेगा।",
      "नए अवसर प्राप्त हो सकते हैं। आत्मविश्वास बनाए रखें। दिन शुभ रहेगा।",
      "आर्थिक स्थिति में सुधार होगा। किसी पुराने मित्र से भेंट हो सकती है।",
      "आध्यात्मिक कार्यों में रुचि बढ़ेगी। मानसिक शांति बनी रहेगी।",
      "वाणी पर संयम रखें। महत्वपूर्ण निर्णय लेने के लिए दिन अच्छा है।",
      "आज भाग्य आपके साथ है। रुके हुए कार्य पूरे होंगे। प्रसन्नता बनी रहेगी।",
      "परिश्रम का फल मिलेगा। सामाजिक कार्यों में मान-सम्मान बढ़ेगा।"
    ],
    categories: {
      marriage: { title: "विवाह मुहूर्त", description: "विवाह के लिए शुभ समय का चयन जीवन में सुख, समृद्धि और सद्भाव सुनिश्चित करता है।" },
      housewarming: { title: "गृह प्रवेश", description: "शुभ मुहूर्त में नए घर में प्रवेश करने से सकारात्मक ऊर्जा का संचार होता है।" },
      naming: { title: "नामकरण संस्कार", description: "बच्चे के उज्ज्वल भविष्य और स्वास्थ्य के लिए शुभ समय में नामकरण संस्कार महत्वपूर्ण है।" },
      vehicle: { title: "वाहन खरीद", description: "सही समय पर वाहन खरीदना सुरक्षा और दीर्घायु सुनिश्चित करने वाला माना जाता है।" },
      business: { title: "व्यवसाय शुभारंभ", description: "सफलता और लाभ के लिए शुभ मुहूर्त में नए व्यवसाय की शुरुआत करें।" },
      festival: { title: "त्योहार मुहूर्त", description: "पवित्र त्योहारों के दौरान पूजा और अनुष्ठान के लिए विशेष मुहूर्त का लाभ उठाएं।" },
      ask: { title: "प्रश्न पूछें", description: "अपने जीवन की दुविधाओं के लिए सकारात्मक मार्गदर्शन प्राप्त करें।" },
      horoscope: { title: "आज का राशिफल", description: "अपनी राशि के अनुसार आज का भविष्यफल जानें।" }
    },
    labels: ['अति शुभ मुहूर्त', 'नई शुरुआत के लिए अच्छा', 'अमृत काल', 'शुभ समय', 'लाभ चौघड़िया'],
    spiritualResponses: [
      "धैर्य रखें, समय आपके पक्ष में आ रहा है।",
      "जल्दबाज़ी न करें, सही अवसर पास ही है।",
      "सकारात्मक सोच आपके मार्ग खोल सकती है।",
      "परिवार या बड़ों की सलाह लाभदायक होगी।"
    ]
  },
  en: {
    title: "MuhurtMate",
    subtitle: "Find the right time for every new beginning",
    panchangTitle: "Daily Panchang",
    savedTitle: "Saved Muhurats",
    aboutTitle: "About MuhurtMate",
    upcomingMuhurats: "Upcoming Shubh Muhurats",
    saveButton: "Save this Muhurat",
    saveSuccess: "Muhurat saved successfully",
    shareButton: "Share on WhatsApp",
    shareSuccess: "Card ready to share!",
    deleteSaved: "Delete",
    noSaved: "No Saved Muhurats",
    noSavedSub: "Your auspicious dates will appear here for easy access.",
    exploreNow: "Explore Now",
    aboutText: "MuhurtMate helps you choose spiritually significant timings based on traditional Hindu calendar concepts.",
    guidanceText: "This app is for guidance and cultural reference.",
    credits: "Powered by Vedic Wisdom",
    tithi: "Today's Tithi",
    nakshatra: "Nakshatra",
    yoga: "Yoga",
    karana: "Karana",
    sunrise: "Sunrise",
    sunset: "Sunset",
    rahuKaal: "Rahu Kaal",
    abhijitMuhurat: "Abhijit Muhurat",
    todayDate: "Today",
    homeNav: "Home",
    panchangNav: "Panchang",
    savedNav: "Saved",
    aboutNav: "About",
    askTitle: "Ask Your Question",
    askPlaceholder: "Type your question here...",
    getGuidance: "Get Guidance",
    disclaimer: "This is general spiritual guidance only.",
    horoscopeTitle: "Today's Horoscope",
    zodiacSigns: ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"],
    horoscopeMessages: [
      "Today will be balanced. Be patient in work. Support from family is likely.",
      "New opportunities may arise. Keep your confidence high. The day will be auspicious.",
      "Financial situation will improve. A meeting with an old friend is possible.",
      "Interest in spiritual activities will increase. Mental peace will prevail.",
      "Watch your words. It is a good day to make important decisions.",
      "Luck is on your side today. Pending tasks will be completed. Stay happy.",
      "Hard work will pay off. Respect and honor in social work will increase."
    ],
    categories: {
      marriage: { title: "Marriage Muhurat", description: "Choosing an auspicious time for the union of two souls ensures a life filled with harmony and prosperity." },
      housewarming: { title: "Griha Pravesh", description: "Entering a new home during a positive planetary alignment helps clear negative energy." },
      naming: { title: "Naming Ceremony", description: "A shubh muhurat for Namkaran bestows the child with health, wisdom, and a bright future." },
      vehicle: { title: "Vehicle Purchase", description: "Buying a vehicle at the right time is believed to ensure safety and longevity." },
      business: { title: "Business Opening", description: "Commence your commercial ventures during auspicious hours to attract wealth and stability." },
      festival: { title: "Festival Muhurat", description: "Maximize spiritual benefits by performing rituals during sacred festival windows." },
      ask: { title: "Ask a Question", description: "Receive positive spiritual guidance for life's many paths." },
      horoscope: { title: "Daily Horoscope", description: "Know what your stars have in store for you today." }
    },
    labels: ['Highly Auspicious', 'Good for new beginnings', 'Amrit Kaal', 'Shubh Window', 'Labh Choghadiya'],
    spiritualResponses: [
      "Be patient, time is moving in your favor.",
      "Do not rush, the right opportunity is near.",
      "Positive thinking will open new paths for you.",
      "Advice from elders or family may help."
    ]
  }
};

const CATEGORIES_META = [
  { id: 'marriage', icon: Heart },
  { id: 'housewarming', icon: HomeIcon },
  { id: 'naming', icon: Baby },
  { id: 'vehicle', icon: Car },
  { id: 'business', icon: Briefcase },
  { id: 'festival', icon: Star },
  { id: 'ask', icon: MessageCircleQuestion },
  { id: 'horoscope', icon: Sparkles }
];

const DEFAULT_LOCATION: Location = {
  latitude: 19.076,
  longitude: 72.8777,
  timeZone: 'Asia/Kolkata'
};

const TITHI_NAMES: Record<Lang, string[]> = {
  hi: ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा', 'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'अमावस्या'],
  en: ['Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima', 'Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya']
};

const NAKSHATRA_NAMES: Record<Lang, string[]> = {
  hi: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वा फाल्गुनी', 'उत्तर फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वा भाद्रपद', 'उत्तर भाद्रपद', 'रेवती'],
  en: ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati']
};

const YOGA_NAMES: Record<Lang, string[]> = {
  hi: ['विष्कम्भ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान', 'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'इन्द्र', 'वैधृति'],
  en: ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti']
};

const KARANA_NAMES: Record<Lang, string[]> = {
  hi: ['बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि', 'शकुनि', 'चतुष्पद', 'नाग', 'किंस्तुघ्न'],
  en: ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga', 'Kimstughna']
};

const CATEGORY_RULES: Record<string, { tithis: number[]; nakshatras: number[] }> = {
  marriage: { tithis: [2, 3, 5, 7, 10, 11, 13], nakshatras: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26] },
  housewarming: { tithis: [2, 3, 5, 7, 10, 11, 12, 13], nakshatras: [3, 4, 7, 11, 13, 16, 20, 21, 22, 23, 25, 26] },
  naming: { tithis: [2, 3, 5, 7, 10, 11, 13], nakshatras: [0, 3, 4, 6, 7, 12, 14, 16, 21, 22, 23, 26] },
  vehicle: { tithis: [2, 3, 5, 7, 10, 11, 13], nakshatras: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 26] },
  business: { tithis: [2, 3, 5, 7, 10, 11, 13], nakshatras: [0, 3, 4, 7, 12, 13, 14, 16, 21, 22, 26] },
  festival: { tithis: [1, 2, 3, 5, 6, 7, 10, 11, 12, 13, 15], nakshatras: Array.from({ length: 27 }, (_, index) => index) }
};

const WEEKDAY_NAMES: Record<Lang, string[]> = {
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
};

const CHOGHADIYA_BY_WEEKDAY = [
  ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg'],
  ['Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit'],
  ['Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'],
  ['Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Char', 'Labh'],
  ['Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh'],
  ['Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Char'],
  ['Kaal', 'Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal']
];

const getDateParts = (date: Date, timeZone: string): LocalDateParts => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric'
  }).formatToParts(date);
  return {
    year: Number(parts.find(part => part.type === 'year')?.value),
    month: Number(parts.find(part => part.type === 'month')?.value),
    day: Number(parts.find(part => part.type === 'day')?.value)
  };
};

const dateAtLocalNoon = (parts: LocalDateParts, timeZone: string): Date => {
  const targetTime = Date.UTC(parts.year, parts.month - 1, parts.day, 12);
  let timestamp = targetTime;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const localParts = getDateParts(new Date(timestamp), timeZone);
    const localTime = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      hour: 'numeric',
      minute: 'numeric'
    }).formatToParts(new Date(timestamp));
    const hour = Number(localTime.find(part => part.type === 'hour')?.value);
    const minute = Number(localTime.find(part => part.type === 'minute')?.value);
    const representedLocalTime = Date.UTC(localParts.year, localParts.month - 1, localParts.day, hour, minute);
    timestamp += targetTime - representedLocalTime;
  }
  return new Date(timestamp);
};

const formatTime = (date: Date, timeZone: string, lang: Lang): string =>
  new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);

const formatRange = (start: Date, end: Date, timeZone: string, lang: Lang): string =>
  `${formatTime(start, timeZone, lang)} - ${formatTime(end, timeZone, lang)}`;

interface MuhuratCardDetails {
  categoryTitle: string;
  date: string;
  day: string;
  timeRange: string;
  label: string;
}

const generateMuhuratCard = async (details: MuhuratCardDetails, lang: Lang): Promise<File> => {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create a canvas context for the Muhurat card.');

  const background = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  background.addColorStop(0, '#450a0a');
  background.addColorStop(1, '#7f1d1d');
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = '#D4AF37';
  context.lineWidth = 5;
  context.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);
  context.lineWidth = 2;
  context.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  context.textAlign = 'center';
  context.fillStyle = '#D4AF37';
  context.font = '700 42px "Noto Sans Devanagari", sans-serif';
  context.fillText('ॐ श्री गणेशाय नमः', canvas.width / 2, 150);
  context.font = '700 32px sans-serif';
  context.fillText('MuhurtMate', canvas.width / 2, 205);
  context.beginPath();
  context.moveTo(250, 250);
  context.lineTo(830, 250);
  context.strokeStyle = '#D4AF37';
  context.lineWidth = 2;
  context.stroke();

  const categoryFont = lang === 'hi'
    ? '700 56px "Noto Sans Devanagari", sans-serif'
    : '700 56px sans-serif';
  context.font = categoryFont;
  context.fillStyle = '#fff8dc';
  context.fillText(details.categoryTitle, canvas.width / 2, 365, 900);

  context.fillStyle = '#D4AF37';
  context.font = '700 30px sans-serif';
  context.fillText(lang === 'hi' ? 'शुभ तिथि' : 'AUSPICIOUS DATE', canvas.width / 2, 475);
  context.fillStyle = '#fff8dc';
  context.font = lang === 'hi'
    ? '600 42px "Noto Sans Devanagari", sans-serif'
    : '600 42px sans-serif';
  context.fillText(details.date, canvas.width / 2, 535, 900);
  context.fillStyle = '#f5d98b';
  context.font = lang === 'hi'
    ? '500 34px "Noto Sans Devanagari", sans-serif'
    : '500 34px sans-serif';
  context.fillText(details.day, canvas.width / 2, 595, 900);

  context.fillStyle = '#D4AF37';
  context.font = '700 30px sans-serif';
  context.fillText(lang === 'hi' ? 'शुभ समय' : 'SHUBH TIME', canvas.width / 2, 720);
  context.fillStyle = '#fff8dc';
  context.font = '700 48px sans-serif';
  context.fillText(details.timeRange, canvas.width / 2, 790, 900);

  context.fillStyle = 'rgba(255, 248, 220, 0.1)';
  context.strokeStyle = 'rgba(212, 175, 55, 0.7)';
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(110, 875, 860, 170, 28);
  context.fill();
  context.stroke();
  context.fillStyle = '#f5d98b';
  context.font = lang === 'hi'
    ? '600 34px "Noto Sans Devanagari", sans-serif'
    : '600 34px sans-serif';
  context.fillText(details.label, canvas.width / 2, 975, 790);

  context.fillStyle = 'rgba(255, 248, 220, 0.55)';
  context.font = '500 24px sans-serif';
  context.fillText('muhurtmate.vercel.app', canvas.width / 2, 1260);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('Unable to export the Muhurat card as a PNG.'));
    }, 'image/png');
  });
  return new File([blob], 'muhurtmate-muhurat.png', { type: 'image/png' });
};

const getDayWindows = (date: Date, latitude: number, longitude: number, timeZone: string) => {
  const panchang = new MhahPanchang();
  const sun = panchang.sunTimer(date, latitude, longitude);
  const sunrise = sun.sunRise as Date;
  const sunset = sun.sunSet as Date;
  const daylight = sunset.getTime() - sunrise.getTime();
  if (!Number.isFinite(daylight) || daylight <= 0) return null;

  const weekday = getDateParts(date, timeZone);
  const weekdayNumber = new Date(Date.UTC(weekday.year, weekday.month - 1, weekday.day)).getUTCDay();
  const segmentLength = daylight / 8;
  const choghadiya = CHOGHADIYA_BY_WEEKDAY[weekdayNumber];
  const windows = choghadiya.flatMap((name, index) => {
    if (!['Amrit', 'Shubh', 'Labh'].includes(name)) return [];
    const start = new Date(sunrise.getTime() + segmentLength * index);
    const end = new Date(sunrise.getTime() + segmentLength * (index + 1));
    return [{ start, end }];
  });
  const abhijitDuration = daylight / 15;
  const solarNoon = sun.solarNoon as Date;
  windows.push({
    start: new Date(solarNoon.getTime() - abhijitDuration / 2),
    end: new Date(solarNoon.getTime() + abhijitDuration / 2)
  });
  windows.sort((first, second) => first.start.getTime() - second.start.getTime());
  return { sunrise, sunset, daylight, solarNoon, windows };
};

const getDailyPanchang = (location: Location, now: Date) => {
  const dateParts = getDateParts(now, location.timeZone);
  const date = dateAtLocalNoon(dateParts, location.timeZone);
  const panchang = new MhahPanchang();
  const calendar = panchang.calendar(date, location.latitude, location.longitude);
  const day = getDayWindows(date, location.latitude, location.longitude, location.timeZone);
  if (!day) return null;

  const weekday = new Date(Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day)).getUTCDay();
  const rahuSegments = [8, 2, 7, 5, 6, 4, 3];
  const segmentLength = day.daylight / 8;
  const rahuStart = new Date(day.sunrise.getTime() + segmentLength * (rahuSegments[weekday] - 1));

  return {
    tithiIndex: calendar.Tithi.ino as number,
    pakshaIndex: calendar.Paksha.ino as number,
    nakshatraIndex: calendar.Nakshatra.ino as number,
    yogaIndex: calendar.Yoga.ino as number,
    karanaIndex: calendar.Karna.ino as number,
    sunrise: day.sunrise,
    sunset: day.sunset,
    rahuStart,
    rahuEnd: new Date(rahuStart.getTime() + segmentLength),
    abhijitStart: new Date(day.solarNoon.getTime() - day.daylight / 30),
    abhijitEnd: new Date(day.solarNoon.getTime() + day.daylight / 30)
  };
};

const isSavedMuhurat = (value: unknown): value is SavedMuhurat => {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return ['id', 'categoryId', 'date', 'day', 'timeRange', 'label']
    .every((key) => typeof item[key] === 'string');
};

const loadSavedMuhurats = (): SavedMuhurat[] => {
  try {
    const saved = localStorage.getItem('savedMuhurats');
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isSavedMuhurat) : [];
  } catch (error) {
    console.error('Unable to load saved Muhurats from localStorage.', error);
    return [];
  }
};

// --- Helper: Dynamic Date Generation ---

const getAuspiciousDates = (categoryId: string, lang: Lang, location: Location, now: Date) => {
  const rules = CATEGORY_RULES[categoryId] ?? CATEGORY_RULES.festival;
  const today = getDateParts(now, location.timeZone);
  const panchang = new MhahPanchang();
  const dates: Array<{
    id: string;
    date: string;
    day: string;
    timeRange: string;
    label: string;
  }> = [];

  for (let offset = 1; offset <= 45 && dates.length < 4; offset += 1) {
    const utcDate = new Date(Date.UTC(today.year, today.month - 1, today.day + offset));
    const dateParts = {
      year: utcDate.getUTCFullYear(),
      month: utcDate.getUTCMonth() + 1,
      day: utcDate.getUTCDate()
    };
    const date = dateAtLocalNoon(dateParts, location.timeZone);
    const day = getDayWindows(date, location.latitude, location.longitude, location.timeZone);
    if (!day) continue;

    let auspiciousWindow: {
      start: Date;
      end: Date;
      tithiIndex: number;
      pakshaIndex: number;
      nakshatraIndex: number;
    } | undefined;
    for (const window of day.windows) {
      const midpoint = new Date((window.start.getTime() + window.end.getTime()) / 2);
      const details = panchang.calculate(midpoint);
      const tithiIndex = details.Tithi.ino as number;
      const tithiNumber = tithiIndex + 1;
      const nakshatraIndex = details.Nakshatra.ino as number;
      if (
        ![4, 9, 14, 30].includes(tithiNumber) &&
        rules.tithis.includes(tithiNumber) &&
        rules.nakshatras.includes(nakshatraIndex)
      ) {
        auspiciousWindow = {
          ...window,
          tithiIndex,
          pakshaIndex: details.Paksha.ino as number,
          nakshatraIndex
        };
        break;
      }
    }
    if (!auspiciousWindow) continue;

    const tithiName = TITHI_NAMES[lang][auspiciousWindow.tithiIndex];
    const paksha = auspiciousWindow.pakshaIndex === 0
      ? (lang === 'hi' ? 'शुक्ल' : 'Shukla')
      : (lang === 'hi' ? 'कृष्ण' : 'Krishna');
    const nakshatraName = NAKSHATRA_NAMES[lang][auspiciousWindow.nakshatraIndex];
    const label = `${paksha} ${tithiName} · ${nakshatraName}`;

    dates.push({
      id: `${categoryId}-${dateParts.year}-${dateParts.month}-${dateParts.day}`,
      date: new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-US', {
        timeZone: location.timeZone,
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      }).format(date),
      day: WEEKDAY_NAMES[lang][new Date(Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day)).getUTCDay()],
      timeRange: formatRange(auspiciousWindow.start, auspiciousWindow.end, location.timeZone, lang),
      label
    });
  }

  return dates;
};

const getAskCategory = (question: string): string => {
  const normalizedQuestion = question.toLocaleLowerCase();
  if (/\b(?:naam?|nama)\s*karan\b|नाम\s*करण|नामकरण|naming(?: ceremony)?/.test(normalizedQuestion)) return 'naming';
  if (/\b(?:shaadi|vivah|wedding|marriage)\b|शादी|विवाह/.test(normalizedQuestion)) return 'marriage';
  if (/\b(?:griha ?pravesh|house ?warming)\b|गृहप्रवेश|गृह प्रवेश/.test(normalizedQuestion)) return 'housewarming';
  if (/\b(?:vehicle|car|bike|gaadi|gadi)\b|वाहन|गाड़ी/.test(normalizedQuestion)) return 'vehicle';
  if (/\b(?:business|shop|office|startup)\b|व्यवसाय|दुकान|कारोबार/.test(normalizedQuestion)) return 'business';
  return 'festival';
};

// --- Components ---

const App = () => {
  const [view, setView] = useState<View>('home');
  const [lang, setLang] = useState<Lang>('hi');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [savedMuhurats, setSavedMuhurats] = useState<SavedMuhurat[]>(loadSavedMuhurats);
  const [location, setLocation] = useState<Location>(DEFAULT_LOCATION);
  
  // States for features
  const [question, setQuestion] = useState('');
  const [guidanceResponse, setGuidanceResponse] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [selectedSign, setSelectedSign] = useState<number | null>(null);

  const t = useMemo(() => translations[lang], [lang]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (
          !Number.isFinite(coords.latitude) ||
          !Number.isFinite(coords.longitude) ||
          Math.abs(coords.latitude) > 90 ||
          Math.abs(coords.longitude) > 180
        ) return;
        setLocation({
          latitude: coords.latitude,
          longitude: coords.longitude,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_LOCATION.timeZone
        });
      },
      () => undefined,
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
    );
  }, []);

  useEffect(() => {
    const syncPrivacyHash = () => {
      if (window.location.hash === '#privacy') {
        setView('privacy');
      } else {
        setView(current => current === 'privacy' ? 'about' : current);
      }
    };

    syncPrivacyHash();
    window.addEventListener('hashchange', syncPrivacyHash);
    return () => window.removeEventListener('hashchange', syncPrivacyHash);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('savedMuhurats', JSON.stringify(savedMuhurats));
    } catch (error) {
      console.error('Unable to persist saved Muhurats to localStorage.', error);
    }
  }, [savedMuhurats]);

  const todayStr = useMemo(() => {
    return new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-US', {
      timeZone: location.timeZone,
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  }, [lang, location.timeZone]);
  const dailyPanchang = useMemo(() => getDailyPanchang(location, new Date()), [location, todayStr]);
  const upcomingDates = useMemo(
    () => selectedCategoryId ? getAuspiciousDates(selectedCategoryId, lang, location, new Date()) : [],
    [selectedCategoryId, lang, location, todayStr]
  );

  // Calculate day of year to rotate horoscopes
  const dayOfYear = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
  }, [view]); // Recalculate on view change for fresh feel

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const toggleLang = () => {
    setLang(prev => prev === 'hi' ? 'en' : 'hi');
  };

  const saveMuhurat = (muhurat: SavedMuhurat) => {
    setSavedMuhurats(current => current.some(saved => saved.id === muhurat.id)
      ? current
      : [...current, muhurat]);
    showToast(t.saveSuccess);
  };

  const handleShareMuhurat = async (details: MuhuratCardDetails) => {
    try {
      const file = await generateMuhuratCard(details, lang);
      const caption = [
        details.categoryTitle,
        `${details.date} (${details.day})`,
        `${lang === 'hi' ? 'शुभ समय' : 'Shubh time'}: ${details.timeRange}`,
        details.label,
        'muhurtmate.vercel.app'
      ].join('\n');

      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        await navigator.share({ files: [file], title: details.categoryTitle, text: caption });
        showToast(t.shareSuccess);
        return;
      }

      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(caption)}`;
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      const downloadUrl = URL.createObjectURL(file);
      const downloadLink = document.createElement('a');
      downloadLink.href = downloadUrl;
      downloadLink.download = 'muhurtmate-muhurat.png';
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      showToast(t.shareSuccess);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      console.error('Unable to generate or share the Muhurat card.', error);
      showToast(lang === 'hi'
        ? 'कार्ड साझा नहीं हो पाया। कृपया फिर से प्रयास करें।'
        : 'Could not share the card. Please try again.');
    }
  };

  const handleAskSubmit = async () => {
    if (!question.trim()) return;
    setIsAsking(true);
    setGuidanceResponse(null);
    try {
      const requestTime = new Date();
      const categoryId = getAskCategory(question);
      const upcomingMuhurats = getAuspiciousDates(categoryId, lang, location, requestTime);
      const todayPanchang = dailyPanchang
        ? [
            `${t.tithi}: ${dailyPanchang.pakshaIndex === 0 ? (lang === 'hi' ? 'शुक्ल' : 'Shukla') : (lang === 'hi' ? 'कृष्ण' : 'Krishna')} ${TITHI_NAMES[lang][dailyPanchang.tithiIndex]}`,
            `${t.nakshatra}: ${NAKSHATRA_NAMES[lang][dailyPanchang.nakshatraIndex]}`,
            `${t.yoga}: ${YOGA_NAMES[lang][dailyPanchang.yogaIndex]}`,
            `${t.karana}: ${KARANA_NAMES[lang][dailyPanchang.karanaIndex]}`,
            `${t.sunrise}: ${formatTime(dailyPanchang.sunrise, location.timeZone, lang)}`,
            `${t.sunset}: ${formatTime(dailyPanchang.sunset, location.timeZone, lang)}`,
            `${t.rahuKaal}: ${formatRange(dailyPanchang.rahuStart, dailyPanchang.rahuEnd, location.timeZone, lang)}`,
            `${t.abhijitMuhurat}: ${formatRange(dailyPanchang.abhijitStart, dailyPanchang.abhijitEnd, location.timeZone, lang)}`
          ].join('\n')
        : (lang === 'hi' ? 'आज का पंचांग उपलब्ध नहीं है।' : "Today's Panchang is unavailable.");
      const upcomingDatesContext = upcomingMuhurats.length > 0
        ? upcomingMuhurats.map((muhurat) =>
            `${muhurat.date} (${muhurat.day}), ${muhurat.timeRange}: ${muhurat.label}`
          ).join('\n')
        : (lang === 'hi' ? 'आगामी शुभ तिथियां उपलब्ध नहीं हैं।' : 'No upcoming auspicious dates are available.');
      const panchangContext = `Today's date: ${todayStr}\nLocation time zone: ${location.timeZone}\nToday's calculated Panchang:\n${todayPanchang}\n\nUpcoming ${t.categories[categoryId].title} Muhurat dates calculated by the app:\n${upcomingDatesContext}`;
      const localApiKey = window.location.hostname === 'localhost'
        ? import.meta.env.VITE_GEMINI_API_KEY
        : undefined;
      let answer: string | undefined;
      let apiError: Error | undefined;

      try {
        const response = await fetch('/api/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: question.trim(), panchangContext, lang })
        });
        if (response.ok) {
          const result: { answer?: unknown } = await response.json();
          if (typeof result.answer === 'string') answer = result.answer.trim();
          if (!answer) apiError = new Error('The guidance service returned an empty answer.');
        } else {
          apiError = new Error(`The guidance service returned HTTP ${response.status}.`);
        }
      } catch (error) {
        if (!localApiKey) throw error;
        apiError = error instanceof Error ? error : new Error('The guidance request failed.');
      }

      if (!answer && localApiKey) {
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({ apiKey: localApiKey });
        const language = lang === 'hi' ? 'Hindi (हिंदी)' : 'English';
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `User question: ${question.trim()}\n\n${panchangContext}`,
          config: {
            systemInstruction: `You are a calm, knowledgeable Vedic spiritual guide. Reply strictly in ${language}, in 2–4 concise helpful sentences using plain text with no ** markdown symbols. Use the supplied Panchang and upcoming Muhurat dates as the factual source; when the question asks about a ceremony or auspicious day, name the most relevant supplied date(s), weekday, Tithi, and time. Never invent or alter dates, Tithis, or timings, and say when the supplied information is unavailable. Explain that final Muhurat selection can depend on family traditions and a qualified local priest. Be respectful and avoid predictions or guarantees. Do not provide medical or financial advice; for those topics, suggest consulting a qualified professional.`
          }
        });
        answer = response.text?.trim();
      }

      if (!answer) throw apiError ?? new Error('Gemini did not return an answer.');
      setGuidanceResponse(answer);
    } catch (error) {
      console.error('Unable to get Gemini spiritual guidance.', error);
      setGuidanceResponse(lang === 'hi'
        ? 'Gemini से संपर्क नहीं हो पाया। कृपया अपना इंटरनेट कनेक्शन जांचें और फिर प्रयास करें।'
        : 'Could not reach Gemini. Check your internet connection and try again.');
    } finally {
      setIsAsking(false);
    }
  };

  const LanguageToggle = () => (
    <button 
      onClick={toggleLang}
      className="fixed top-2 right-4 z-50 bg-[#FFFDF5]/10 backdrop-blur-md border border-white/20 p-2 rounded-xl flex items-center gap-2 text-white hover:bg-white/20 transition-all shadow-lg active:scale-95"
    >
      <Languages size={18} className="text-[#D4AF37]" />
      <span className="text-xs font-black uppercase tracking-widest">{lang === 'hi' ? 'English' : 'हिंदी'}</span>
    </button>
  );

  const renderHome = () => (
    <div className="h-full min-h-0 flex flex-col justify-between overflow-hidden px-4 pointer-events-none">
      <header className="text-center pt-4 relative">
        <h1 className="heritage-title text-3xl font-serif font-black text-[#D4AF37] tracking-tighter drop-shadow-md">{t.title}</h1>
        <p className="text-white font-medium italic text-xs mt-1 tracking-wide opacity-90">“{t.subtitle}”</p>
      </header>

      <div className="flex-1 min-h-0 pointer-events-none" aria-hidden="true" />

      <div>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setView('panchang')}
          className="w-full pointer-events-auto rounded-xl border border-[#D4AF37]/30 bg-[#1a0404]/35 backdrop-blur-md px-3 py-1.5 flex items-center justify-between text-white mb-2"
        >
          <span className="heritage-text text-xs font-bold text-[#D4AF37]">{t.panchangTitle}</span>
          <span className="text-[10px] text-white/70">{t.todayDate}: {todayStr}</span>
          <ArrowRight size={16} className="text-[#D4AF37]" />
        </motion.button>

        <div className="grid grid-cols-2 gap-1.5">
          {CATEGORIES_META.map((meta) => {
            const cat = t.categories[meta.id];
            return (
              <motion.button
                whileTap={{ scale: 0.98 }}
                key={meta.id}
                onClick={() => {
                  if (meta.id === 'ask') {
                    setView('ask');
                  } else if (meta.id === 'horoscope') {
                    setView('horoscope');
                  } else {
                    setSelectedCategoryId(meta.id);
                    setView('category');
                  }
                }}
                whileHover={{ scale: 1.015, boxShadow: '0 8px 24px rgba(212,175,55,0.2)' }}
                className="pointer-events-auto h-8 rounded-xl bg-[#1a0404]/70 backdrop-blur-md border border-[#D4AF37]/35 px-3 py-1 flex items-center gap-1.5 text-left text-white overflow-hidden"
              >
                <meta.icon size={14} className="shrink-0 text-[#FDE68A]" />
                <span className="heritage-text text-[13px] font-medium leading-tight text-[#FFF4DD] whitespace-nowrap">{cat.title}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderAsk = () => (
    <div className="pointer-events-none p-6 space-y-6 pb-32 pt-[22vh]">
      <header className="flex items-center gap-4 pt-8">
        <button onClick={() => { setView('home'); setGuidanceResponse(null); setQuestion(''); }} className="pointer-events-auto text-[#D4AF37]">
          <ChevronLeft size={32} />
        </button>
        <h2 className="text-3xl font-serif font-black text-[#D4AF37]">{t.askTitle}</h2>
      </header>

      <div className="cosmic-glass rounded-3xl bg-[#1a0404]/45 backdrop-blur-md p-6 shadow-2xl border border-white/30 space-y-6">
        <div className="space-y-4">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.askPlaceholder}
            className="pointer-events-auto w-full h-40 bg-black/25 border border-[#D4AF37]/20 rounded-2xl p-4 text-white font-bold placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50 resize-none transition-all"
          />
          <button 
            onClick={handleAskSubmit}
            disabled={isAsking}
            aria-busy={isAsking}
            className="pointer-events-auto w-full py-4 bg-[#450a0a] text-[#D4AF37] font-black rounded-xl flex items-center justify-center gap-3 text-lg shadow-xl active:scale-95 transition-all uppercase tracking-widest disabled:cursor-wait disabled:opacity-70"
          >
            {isAsking ? <LoaderCircle size={20} className="animate-spin" /> : <SendHorizontal size={20} />}
            {t.getGuidance}
          </button>
        </div>

        <AnimatePresence>
          {guidanceResponse && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-[#450a0a] to-[#7f1d1d] rounded-2xl p-6 text-[#D4AF37] text-center shadow-lg border-2 border-[#D4AF37] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Sparkles size={40} />
              </div>
              <p className="text-xl font-serif italic font-bold">“{guidanceResponse.replace(/\*\*/g, '')}”</p>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-center text-[10px] text-[#450a0a]/40 font-black uppercase tracking-[0.2em]">
          {t.disclaimer}
        </p>
      </div>
    </div>
  );

  const renderHoroscope = () => {
    // Calculate the index for rotation
    const getMessageForSign = (signIndex: number) => {
      const messages = t.horoscopeMessages;
      const index = (dayOfYear + signIndex) % messages.length;
      return messages[index];
    };

    return (
      <div className="pointer-events-none p-6 space-y-6 pb-32 pt-[22vh]">
        <header className="flex items-center gap-4 pt-8">
            <button onClick={() => { setView('home'); setSelectedSign(null); }} className="pointer-events-auto text-[#D4AF37]">
            <ChevronLeft size={32} />
          </button>
          <h2 className="text-3xl font-serif font-black text-[#D4AF37]">{t.horoscopeTitle}</h2>
        </header>

        <div className="grid grid-cols-3 gap-3">
          {t.zodiacSigns.map((sign, index) => (
            <motion.button
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.04, rotateX: 4, rotateY: 4, boxShadow: '0 12px 30px rgba(212,175,55,0.2)' }}
              style={{ transformStyle: 'preserve-3d', perspective: 800 }}
              key={sign}
              onClick={() => setSelectedSign(index)}
              className={`cosmic-glass pointer-events-auto rounded-2xl bg-[#1a0404]/45 backdrop-blur-md aspect-square flex flex-col items-center justify-center p-2 shadow-md border transition-all ${selectedSign === index ? 'border-[#D4AF37] bg-amber-50 shadow-inner' : 'border-[#D4AF37]/20'}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors ${selectedSign === index ? 'bg-[#450a0a] text-[#D4AF37]' : 'bg-[#450a0a]/5 text-[#450a0a]'}`}>
                <Sparkles size={18} />
              </div>
              <span className={`text-[11px] font-black uppercase tracking-tighter ${selectedSign === index ? 'text-[#450a0a]' : 'text-[#450a0a]/60'}`}>
                {sign}
              </span>
            </motion.button>
          ))}
        </div>

        <AnimatePresence>
          {selectedSign !== null && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="cosmic-glass rounded-3xl bg-[#1a0404]/45 backdrop-blur-md p-6 shadow-2xl border-l-8 border-l-[#D4AF37] border border-[#D4AF37]/20"
            >
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-2xl font-serif font-black text-[#450a0a]">{t.zodiacSigns[selectedSign]}</h4>
                <div className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] bg-[#450a0a] px-3 py-1 rounded-full">
                  {t.todayDate}
                </div>
              </div>
              <p className="text-[#450a0a]/80 font-bold leading-relaxed italic text-lg">
                {getMessageForSign(selectedSign)}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderCategory = () => {
    if (!selectedCategoryId) return null;
    const cat = t.categories[selectedCategoryId];
    const meta = CATEGORIES_META.find(m => m.id === selectedCategoryId)!;
    const dates = upcomingDates;

    return (
      <div className="pointer-events-none pb-32 pt-[22vh]">
        <div className="cosmic-glass bg-[#1a0404]/45 backdrop-blur-md border-b border-[#D4AF37]/20 p-8 pb-16 pt-12 relative overflow-hidden">
          <button 
            onClick={() => setView('home')} 
            className="pointer-events-auto absolute top-8 left-4 p-2 text-[#D4AF37] hover:bg-white/10 rounded-full transition-all z-20"
          >
            <ChevronLeft size={28} />
          </button>
          
          <div className="text-center relative z-10">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-20 h-20 bg-[#D4AF37] text-[#450a0a] rounded-full mx-auto flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.3)] mb-4 border-4 border-[#450a0a]"
            >
              <meta.icon size={40} />
            </motion.div>
            <h2 className="text-2xl font-serif font-black text-[#D4AF37] mb-2">{cat.title}</h2>
            <p className="text-white/80 text-sm leading-relaxed max-w-xs mx-auto italic font-medium">
              {cat.description}
            </p>
          </div>
        </div>

        <div className="cosmic-glass bg-[#1a0404]/45 backdrop-blur-md p-6 -mt-10 rounded-t-[40px] shadow-2xl space-y-6 min-h-[60vh]">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xs font-black text-[#450a0a]/40 uppercase tracking-widest">{t.upcomingMuhurats}</h3>
            <div className="h-px flex-1 bg-[#D4AF37]/20 ml-4"></div>
          </div>
          
          <div className="space-y-4">
            {dates.map((d) => (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                key={d.id}
                className="cosmic-glass bg-[#1a0404]/45 backdrop-blur-md rounded-2xl p-5 border-l-4 border-l-[#D4AF37] shadow-md border border-[#D4AF37]/20"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="text-xl font-black text-[#450a0a]">{d.date}</h4>
                    <p className="text-sm font-bold text-[#D4AF37]">{d.day}</p>
                  </div>
                  <span className="text-[10px] font-black bg-[#450a0a]/5 text-[#450a0a] px-3 py-1.5 rounded-full border border-[#450a0a]/10 uppercase tracking-tighter">
                    {d.label}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-gray-500 text-sm font-bold mb-5">
                  <Clock size={16} className="text-[#450a0a]" />
                  <span>{d.timeRange}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => saveMuhurat({ ...d, categoryId: selectedCategoryId })}
                    className="pointer-events-auto flex-1 py-3.5 bg-[#450a0a] text-[#D4AF37] font-black rounded-xl flex items-center justify-center gap-2 text-xs shadow-xl shadow-red-900/20 active:scale-95 transition-all uppercase tracking-widest"
                  >
                    <Bookmark size={16} />
                    {t.saveButton}
                  </button>
                  <button
                    onClick={() => handleShareMuhurat({
                      categoryTitle: cat.title,
                      date: d.date,
                      day: d.day,
                      timeRange: d.timeRange,
                      label: d.label
                    })}
                    className="pointer-events-auto flex-1 py-3.5 border border-[#D4AF37] text-[#450a0a] font-black rounded-xl flex items-center justify-center gap-2 text-xs active:scale-95 transition-all uppercase tracking-widest"
                  >
                    <Share2 size={16} />
                    {t.shareButton}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderPanchang = () => (
    <div className="pointer-events-none p-6 space-y-6 pb-32 pt-[22vh]">
      <header className="text-center pt-8 mb-6">
        <h2 className="heritage-text text-4xl font-serif font-black text-[#D4AF37] tracking-tight">{t.panchangTitle}</h2>
        <div className="inline-block mt-3 px-6 py-1 bg-[#D4AF37]/10 rounded-full border border-[#D4AF37]/20">
          <p className="text-white font-black text-xs uppercase tracking-widest">{todayStr}</p>
        </div>
      </header>

      <div className="cosmic-glass rounded-3xl bg-[#1a0404]/45 backdrop-blur-md p-6 shadow-2xl border border-white/30 space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#450a0a]/5 rounded-full -mr-16 -mt-16"></div>
        
        <div className="grid grid-cols-2 gap-4 relative z-10">
          {[
            {
              label: t.tithi,
              value: dailyPanchang
                ? `${dailyPanchang.pakshaIndex === 0 ? (lang === 'hi' ? 'शुक्ल' : 'Shukla') : (lang === 'hi' ? 'कृष्ण' : 'Krishna')} ${TITHI_NAMES[lang][dailyPanchang.tithiIndex]}`
                : '—'
            },
            { label: t.nakshatra, value: dailyPanchang ? NAKSHATRA_NAMES[lang][dailyPanchang.nakshatraIndex] : '—' },
            { label: t.yoga, value: dailyPanchang ? YOGA_NAMES[lang][dailyPanchang.yogaIndex] : '—' },
            { label: t.karana, value: dailyPanchang ? KARANA_NAMES[lang][dailyPanchang.karanaIndex] : '—' }
          ].map((item) => (
            <div key={item.label} className="p-4 bg-white/5 rounded-2xl border border-[#D4AF37]/15 flex flex-col items-center text-center">
              <span className="text-[10px] uppercase font-black text-[#450a0a]/40 mb-1">{item.label}</span>
              <span className="text-lg font-black text-[#450a0a]">{item.value}</span>
            </div>
          ))}
        </div>

        <div className="flex gap-4">
          <div className="flex-1 bg-amber-950/35 p-4 rounded-2xl flex items-center gap-3 border border-amber-200/15 shadow-sm">
            <div className="bg-amber-300/10 p-2 rounded-lg text-amber-300"><Sun size={20}/></div>
            <div>
              <p className="text-[10px] font-black text-amber-100/60 uppercase">{t.sunrise}</p>
              <p className="text-sm font-black text-amber-100">{dailyPanchang ? formatTime(dailyPanchang.sunrise, location.timeZone, lang) : '—'}</p>
            </div>
          </div>
          <div className="flex-1 bg-indigo-950/35 p-4 rounded-2xl flex items-center gap-3 border border-indigo-200/15 shadow-sm">
            <div className="bg-indigo-300/10 p-2 rounded-lg text-indigo-300"><Moon size={20}/></div>
            <div>
              <p className="text-[10px] font-black text-indigo-100/60 uppercase">{t.sunset}</p>
              <p className="text-sm font-black text-indigo-100">{dailyPanchang ? formatTime(dailyPanchang.sunset, location.timeZone, lang) : '—'}</p>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between p-5 bg-red-950/30 rounded-2xl border border-red-200/15">
            <div className="flex items-center gap-3">
              <div className="bg-red-300/10 p-2 rounded-lg text-red-200"><Clock size={18}/></div>
              <span className="font-black text-red-100 text-sm">{t.rahuKaal}</span>
            </div>
            <span className="font-mono font-black text-red-100">{dailyPanchang ? formatRange(dailyPanchang.rahuStart, dailyPanchang.rahuEnd, location.timeZone, lang) : '—'}</span>
          </div>
          <div className="flex items-center justify-between p-5 bg-emerald-950/30 rounded-2xl border border-emerald-200/15">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-300/10 p-2 rounded-lg text-emerald-200"><Star size={18}/></div>
              <span className="font-black text-emerald-100 text-sm">{t.abhijitMuhurat}</span>
            </div>
            <span className="font-mono font-black text-emerald-100">{dailyPanchang ? formatRange(dailyPanchang.abhijitStart, dailyPanchang.abhijitEnd, location.timeZone, lang) : '—'}</span>
          </div>
        </div>
      </div>

      <button
        onClick={() => {
          const today = getDateParts(new Date(), location.timeZone);
          const weekday = new Date(Date.UTC(today.year, today.month - 1, today.day)).getUTCDay();
          const label = dailyPanchang
            ? `${dailyPanchang.pakshaIndex === 0 ? (lang === 'hi' ? 'शुक्ल' : 'Shukla') : (lang === 'hi' ? 'कृष्ण' : 'Krishna')} ${TITHI_NAMES[lang][dailyPanchang.tithiIndex]} · ${NAKSHATRA_NAMES[lang][dailyPanchang.nakshatraIndex]}`
            : (lang === 'hi' ? 'पंचांग उपलब्ध नहीं' : 'Panchang unavailable');
          void handleShareMuhurat({
            categoryTitle: t.panchangTitle,
            date: todayStr,
            day: WEEKDAY_NAMES[lang][weekday],
            timeRange: dailyPanchang
              ? formatRange(dailyPanchang.abhijitStart, dailyPanchang.abhijitEnd, location.timeZone, lang)
              : '—',
            label
          });
        }}
        className="pointer-events-auto w-full py-3.5 border border-[#D4AF37] text-[#D4AF37] font-black rounded-xl flex items-center justify-center gap-2 text-sm active:scale-95 transition-all uppercase tracking-widest"
      >
        <Share2 size={18} />
        {lang === 'hi' ? 'आज का पंचांग साझा करें' : "Share Today's Panchang"}
      </button>
    </div>
  );

  const renderSaved = () => (
    <div className="pointer-events-none p-6 min-h-[70vh] pb-32 pt-[22vh]">
      <div className="flex flex-col items-center text-center space-y-6">
        <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center text-[#D4AF37] opacity-50 relative">
          <Bookmark size={56} />
          <div className="absolute inset-0 animate-ping rounded-full bg-[#D4AF37]/5"></div>
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-serif font-black text-[#D4AF37]">{t.savedTitle}</h2>
          {savedMuhurats.length === 0 && (
            <>
              <p className="text-white/60 max-w-[240px] leading-relaxed font-medium mx-auto">{t.noSaved}</p>
              <p className="text-white/60 max-w-[240px] leading-relaxed font-medium mx-auto">{t.noSavedSub}</p>
            </>
          )}
        </div>
      </div>
      {savedMuhurats.length > 0 && (
        <div className="mt-8 space-y-4">
          {savedMuhurats.map((muhurat) => (
            <div key={muhurat.id} className="cosmic-glass rounded-2xl bg-[#1a0404]/45 backdrop-blur-md p-5 shadow-md border border-[#D4AF37]/30 text-left">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="text-lg font-black text-[#450a0a]">{t.categories[muhurat.categoryId]?.title ?? muhurat.categoryId}</h3>
                  <p className="font-bold text-[#450a0a]">{muhurat.date}</p>
                  <p className="text-sm font-bold text-[#D4AF37]">{muhurat.day}</p>
                </div>
                <button
                  onClick={() => setSavedMuhurats(current => current.filter(saved => saved.id !== muhurat.id))}
                  className="pointer-events-auto p-2 text-[#450a0a] hover:text-red-700 transition-colors"
                  aria-label={t.deleteSaved}
                >
                  <Trash2 size={20} />
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 text-sm text-[#450a0a]/70 font-bold">
                <span>{muhurat.timeRange}</span>
                <span className="text-right">{muhurat.label}</span>
              </div>
              <button
                onClick={() => handleShareMuhurat({
                  categoryTitle: t.categories[muhurat.categoryId]?.title ?? muhurat.categoryId,
                  date: muhurat.date,
                  day: muhurat.day,
                  timeRange: muhurat.timeRange,
                  label: muhurat.label
                })}
                className="pointer-events-auto mt-4 w-full py-3 border border-[#D4AF37] text-[#450a0a] font-black rounded-xl flex items-center justify-center gap-2 text-xs active:scale-95 transition-all uppercase tracking-widest"
              >
                <Share2 size={16} />
                {t.shareButton}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderAbout = () => (
    <div className="p-6 space-y-8 pb-32">
      <header className="text-center pt-8">
        <div className="cosmic-glass w-24 h-24 rounded-[32px] mx-auto flex items-center justify-center text-[#D4AF37] shadow-2xl border-4 border-[#D4AF37] mb-6 transform -rotate-3">
          <span className="text-4xl font-serif font-black">M</span>
        </div>
        <h2 className="text-3xl font-serif font-black text-[#D4AF37] tracking-tight">{t.aboutTitle}</h2>
      </header>

      <div className="cosmic-glass rounded-[40px] p-10 shadow-2xl border border-white text-center space-y-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-[#D4AF37]"></div>
        <p className="text-[#450a0a] leading-relaxed font-bold text-lg">
          {t.aboutText}
        </p>
        <p className="text-[#450a0a]/70 text-sm leading-relaxed italic font-medium">
          {lang === 'hi' 
            ? "चाहे आप आजीवन मिलन की शुरुआत कर रहे हों, नए घर में प्रवेश कर रहे हों, या नए उद्यम का शुभारंभ कर रहे हों, 'शुभ' मुहूर्त सकारात्मक ऊर्जा को आमंत्रित करता है।"
            : "Whether you are embarking on a lifelong union, moving into a new sanctuary, or launching a new venture, starting at a 'Shubh' time aligns your efforts with positive cosmic energies."
          }
        </p>
        <div className="flex justify-center gap-2">
          {[1,2,3].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></div>)}
        </div>
        <p className="text-[#450a0a] text-[10px] font-black uppercase tracking-[0.3em] bg-[#450a0a]/5 py-2 rounded-full border border-[#450a0a]/5">
          {t.guidanceText}
        </p>
        <button
          onClick={() => { window.location.hash = 'privacy'; setView('privacy'); }}
          className="pointer-events-auto text-sm font-black text-[#450a0a] underline underline-offset-4"
        >
          {lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}
        </button>
      </div>

      <div className="text-center py-4">
        <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-[0.4em]">{t.credits}</p>
      </div>
    </div>
  );

  const renderPrivacy = () => (
    <div className="p-6 space-y-6 pb-32">
      <header className="flex items-center gap-4 pt-8">
        <button
          onClick={() => {
            window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
            setView('about');
          }}
          aria-label={lang === 'hi' ? 'वापस' : 'Back'}
          className="pointer-events-auto text-[#D4AF37]"
        >
          <ChevronLeft size={32} />
        </button>
        <h2 className="text-2xl font-serif font-black text-[#D4AF37]">
          {lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}
        </h2>
      </header>

      <div className="cosmic-glass rounded-3xl p-6 space-y-6 text-[#450a0a]">
        <p className="text-sm font-bold">
          {lang === 'hi'
            ? 'MuhurtMate आपकी जानकारी को केवल ऐप की सुविधाएं देने के लिए उपयोग करता है।'
            : 'MuhurtMate uses information only to provide the app features described below.'}
        </p>
        <section>
          <h3 className="font-black">{lang === 'hi' ? 'स्थान डेटा' : 'Location Data'}</h3>
          <p className="mt-1 text-sm leading-relaxed">
            {lang === 'hi'
              ? 'आपके स्थान का उपयोग केवल आपके स्थानीय सूर्योदय, सूर्यास्त और पंचांग समय की सटीक गणना के लिए, उसी समय आपके डिवाइस पर किया जाता है। इसे बाहरी सर्वर पर संग्रहीत या किसी तीसरे पक्ष के साथ साझा नहीं किया जाता।'
              : 'Your location is used only on-device in real time to calculate accurate local sunrise, sunset, and Panchang timings. It is never stored on external servers or shared with third parties.'}
          </p>
        </section>
        <section>
          <h3 className="font-black">{lang === 'hi' ? 'स्थानीय संग्रहण' : 'Local Storage'}</h3>
          <p className="mt-1 text-sm leading-relaxed">
            {lang === 'hi'
              ? 'डिवाइस का स्थानीय संग्रहण केवल आपके सहेजे गए मुहूर्त बुकमार्क रखने के लिए उपयोग होता है।'
              : "On-device local storage is used only to save your bookmarked Muhurats."}
          </p>
        </section>
        <section>
          <h3 className="font-black">{lang === 'hi' ? 'AI मार्गदर्शन' : 'AI Guidance'}</h3>
          <p className="mt-1 text-sm leading-relaxed">
            {lang === 'hi'
              ? '“प्रश्न पूछें” में आपके प्रश्न Gemini AI को सुरक्षित रूप से भेजे जाते हैं, ताकि केवल आध्यात्मिक मार्गदर्शन तैयार किया जा सके। ये प्रश्न किसी व्यक्तिगत खाते से नहीं जोड़े जाते।'
              : 'Questions submitted through “Ask a Question” are securely processed via Gemini AI solely to generate spiritual guidance. They are not tied to personal accounts.'}
          </p>
        </section>
        <section>
          <h3 className="font-black">{lang === 'hi' ? 'संपर्क' : 'Contact'}</h3>
          <p className="mt-1 text-sm leading-relaxed">
            {lang === 'hi' ? 'गोपनीयता से जुड़े प्रश्नों के लिए संपर्क करें: ' : 'For privacy questions, contact: '}
            <a className="pointer-events-auto underline" href="mailto:support@muhurtmate.app">support@muhurtmate.app</a>
          </p>
        </section>
      </div>
    </div>
  );

  return (
    <div className={`${view === 'home' ? 'h-[100dvh] flex flex-col overflow-hidden' : 'min-h-screen'} max-w-md mx-auto relative text-white selection:bg-[#D4AF37]/30 lang-${lang}`}>
      <LanguageToggle />
      
      <React.Suspense fallback={<div className="fixed inset-0 z-0 pointer-events-none bg-[#100307]" />}>
        <CosmicBackground
          view={view}
          lang={lang}
          tithiIndex={dailyPanchang?.tithiIndex ?? 0}
          pakshaIndex={dailyPanchang?.pakshaIndex ?? 0}
        />
      </React.Suspense>

      <main className={`app-shell lang-${lang} relative z-10 pointer-events-none ${view === 'home' ? 'flex-1 min-h-0' : 'min-h-screen'}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${lang}-${view === 'category' ? `category-${selectedCategoryId}` : view}`}
            className={view === 'home' ? 'h-full' : undefined}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            {view === 'home' && renderHome()}
            {view === 'panchang' && renderPanchang()}
            {view === 'category' && renderCategory()}
            {view === 'ask' && renderAsk()}
            {view === 'horoscope' && renderHoroscope()}
            {view === 'saved' && renderSaved()}
            {view === 'about' && renderAbout()}
            {view === 'privacy' && renderPrivacy()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modern Navigation Dock */}
      <nav className={`${view === 'home' ? 'relative z-50 px-6 pt-2 pb-3' : 'fixed bottom-0 left-0 right-0 z-50 px-6 pb-8'} pointer-events-none`}>
        <div className="cosmic-glass max-w-md mx-auto rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/20 py-1.5 flex justify-around items-center px-4 pointer-events-auto">
          {[
            { id: 'home', icon: Home, label: t.homeNav },
            { id: 'panchang', icon: Calendar, label: t.panchangNav },
            { id: 'saved', icon: Bookmark, label: t.savedNav },
            { id: 'about', icon: Info, label: t.aboutNav }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (window.location.hash === '#privacy') {
                  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
                }
                setView(item.id as View);
                setSelectedCategoryId(null);
                setGuidanceResponse(null);
                setQuestion('');
                setSelectedSign(null);
              }}
              className={`flex flex-col items-center gap-1.5 transition-all relative ${
                view === item.id || (['category', 'ask', 'horoscope'].includes(view) && item.id === 'home') 
                  ? 'text-[#D4AF37] scale-110'
                  : 'text-white/35 hover:text-white/70'
              }`}
            >
              <item.icon size={22} className={(view === item.id || (['category', 'ask', 'horoscope'].includes(view) && item.id === 'home')) ? 'fill-[#D4AF37]/20 stroke-[#D4AF37]' : ''} />
              <span className={`text-[9px] font-black uppercase tracking-widest ${view === item.id || (['category', 'ask', 'horoscope'].includes(view) && item.id === 'home') ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>
                {item.label}
              </span>
              {(view === item.id || (['category', 'ask', 'horoscope'].includes(view) && item.id === 'home')) && (
                <motion.div layoutId="nav-dot" className="absolute -top-1 w-1 h-1 bg-[#D4AF37] rounded-full" />
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Premium Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="cosmic-glass fixed bottom-32 left-1/2 -translate-x-1/2 z-[100] text-[#D4AF37] px-8 py-4 rounded-3xl shadow-2xl border-2 border-[#D4AF37] font-black text-sm whitespace-nowrap flex items-center gap-3 pointer-events-auto"
          >
            <div className="bg-[#D4AF37] p-1.5 rounded-full text-white"><Star size={14} /></div>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        body {
          font-family: 'Plus Jakarta Sans', sans-serif;
          -webkit-tap-highlight-color: transparent;
          color: white;
          background-color: #100307;
        }

        .cosmic-glass {
          background: rgba(26, 4, 4, 0.45) !important;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-color: rgba(212, 175, 55, 0.3) !important;
          box-shadow: 0 8px 32px rgba(212, 175, 55, 0.15);
        }

        .cosmic-glass [class*="text-[#450a0a]"] {
          color: rgba(255, 244, 221, 0.88) !important;
        }

        .cosmic-glass [class*="text-gray-500"] {
          color: rgba(235, 230, 224, 0.78) !important;
        }

        .app-shell.lang-en .font-serif {
          font-family: 'Cormorant Garamond', serif;
        }

        .app-shell.lang-en .heritage-title {
          font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
        }

        .app-shell.lang-hi {
          font-family: 'Tiro Devanagari Hindi', 'Plus Jakarta Sans', sans-serif;
        }

        .app-shell.lang-hi .font-serif {
          font-family: 'Rozha One', 'Tiro Devanagari Hindi', serif;
        }

        .app-shell.lang-hi .heritage-title {
          font-family: 'Rozha One', 'Tiro Devanagari Hindi', serif;
        }

        .app-shell.lang-en .heritage-text {
          font-family: 'Cormorant Garamond', serif;
        }

        .app-shell.lang-hi .heritage-text {
          font-family: 'Tiro Devanagari Hindi', serif;
        }

        .celestial-label-layer {
          position: absolute;
          inset: 0;
          z-index: 1;
          overflow: hidden;
          pointer-events: none;
        }

        .celestial-label {
          position: absolute;
          display: none;
          transform: translate(-50%, -135%);
          padding: 3px 8px;
          border: 1px solid rgba(253, 230, 138, 0.42);
          border-radius: 9999px;
          background: rgba(26, 4, 4, 0.78);
          color: #FDE68A;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.55);
          font-family: 'Cormorant Garamond', serif;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.2;
          white-space: nowrap;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
        }

        .celestial-label.lang-hi {
          font-family: 'Tiro Devanagari Hindi', serif;
          font-size: 12px;
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }

        /* Subtle spiritual glow effect for headings */
        h1 {
          text-shadow: 0 4px 10px rgba(212,175,55,0.2);
        }
      `}</style>
    </div>
  );
};

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(<App />);
}
