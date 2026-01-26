
import React, { useState, useMemo } from 'react';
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
  ChevronRight, 
  ChevronLeft, 
  ArrowRight, 
  Home, 
  Languages,
  MessageCircleQuestion,
  Sparkles,
  SendHorizontal
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Types & Constants ---

type View = 'home' | 'panchang' | 'saved' | 'about' | 'category' | 'ask' | 'horoscope';
type Lang = 'hi' | 'en';

interface TranslationSet {
  title: string;
  subtitle: string;
  panchangTitle: string;
  savedTitle: string;
  aboutTitle: string;
  upcomingMuhurats: string;
  saveButton: string;
  saveSuccess: string;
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

// --- Helper: Dynamic Date Generation ---

const getAuspiciousDates = (categoryId: string, lang: Lang) => {
  const now = new Date();
  const labels = translations[lang].labels;
  const seed = categoryId.length;
  
  return [1, 2, 3, 4].map((multiplier, i) => {
    const d = new Date();
    d.setDate(now.getDate() + (multiplier * 3) + (seed % 5));
    
    return {
      id: `${categoryId}-${i}`,
      date: d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      day: d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-US', { weekday: 'long' }),
      timeRange: i % 2 === 0 ? '06:15 AM - 09:45 AM' : '11:30 AM - 02:20 PM',
      label: labels[(i + seed) % labels.length]
    };
  });
};

// --- Components ---

const App = () => {
  const [view, setView] = useState<View>('home');
  const [lang, setLang] = useState<Lang>('hi');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  
  // States for features
  const [question, setQuestion] = useState('');
  const [guidanceResponse, setGuidanceResponse] = useState<string | null>(null);
  const [selectedSign, setSelectedSign] = useState<number | null>(null);

  const t = useMemo(() => translations[lang], [lang]);

  const todayStr = useMemo(() => {
    return new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }, [lang]);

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

  const handleAskSubmit = () => {
    if (!question.trim()) return;
    const responses = t.spiritualResponses;
    const randomIndex = Math.floor(Math.random() * responses.length);
    setGuidanceResponse(responses[randomIndex]);
  };

  const LanguageToggle = () => (
    <button 
      onClick={toggleLang}
      className="fixed top-8 right-6 z-50 bg-[#FFFDF5]/10 backdrop-blur-md border border-white/20 p-2 rounded-xl flex items-center gap-2 text-white hover:bg-white/20 transition-all shadow-lg active:scale-95"
    >
      <Languages size={18} className="text-[#D4AF37]" />
      <span className="text-xs font-black uppercase tracking-widest">{lang === 'hi' ? 'English' : 'हिंदी'}</span>
    </button>
  );

  const renderHome = () => (
    <div className="p-6 space-y-6 pb-32">
      <header className="text-center pt-8 mb-6 relative">
        <h1 className="text-4xl font-serif font-black text-[#D4AF37] tracking-tighter drop-shadow-md">{t.title}</h1>
        <p className="text-white font-medium italic text-xs mt-2 tracking-wide opacity-90">“{t.subtitle}”</p>
      </header>

      <div className="grid grid-cols-1 gap-4">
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
              className="bg-[#FFFDF5] rounded-2xl p-5 flex items-center justify-between shadow-xl border border-red-900/10 group overflow-hidden relative"
            >
              <div className="absolute right-0 top-0 w-16 h-16 bg-[#D4AF37]/5 rounded-full -mr-8 -mt-8"></div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-[#450a0a] flex items-center justify-center text-[#D4AF37] shadow-inner">
                  <meta.icon size={24} />
                </div>
                <span className="text-lg font-bold text-[#450a0a]">{cat.title}</span>
              </div>
              <ChevronRight className="text-[#D4AF37] relative z-10" />
            </motion.button>
          );
        })}

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setView('panchang')}
          className="bg-gradient-to-br from-[#450a0a] to-[#7f1d1d] rounded-2xl p-6 flex items-center justify-between shadow-2xl text-white mt-4 border-2 border-[#D4AF37] group relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')] opacity-10"></div>
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 rounded-full bg-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37]">
              <Calendar size={24} />
            </div>
            <div className="text-left">
              <span className="text-lg font-bold block text-[#D4AF37]">{t.panchangTitle}</span>
              <span className="text-[10px] text-white/70 font-bold uppercase tracking-[0.2em]">{t.todayDate}: {todayStr}</span>
            </div>
          </div>
          <ArrowRight className="text-[#D4AF37] relative z-10" />
        </motion.button>
      </div>
    </div>
  );

  const renderAsk = () => (
    <div className="p-6 space-y-6 pb-32">
      <header className="flex items-center gap-4 pt-8">
        <button onClick={() => { setView('home'); setGuidanceResponse(null); setQuestion(''); }} className="text-[#D4AF37]">
          <ChevronLeft size={32} />
        </button>
        <h2 className="text-3xl font-serif font-black text-[#D4AF37]">{t.askTitle}</h2>
      </header>

      <div className="bg-[#FFFDF5] rounded-3xl p-6 shadow-2xl border border-white space-y-6">
        <div className="space-y-4">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.askPlaceholder}
            className="w-full h-40 bg-[#450a0a]/5 border border-[#450a0a]/10 rounded-2xl p-4 text-[#450a0a] font-bold placeholder:text-[#450a0a]/30 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50 resize-none transition-all"
          />
          <button 
            onClick={handleAskSubmit}
            className="w-full py-4 bg-[#450a0a] text-[#D4AF37] font-black rounded-xl flex items-center justify-center gap-3 text-lg shadow-xl active:scale-95 transition-all uppercase tracking-widest"
          >
            <SendHorizontal size={20} />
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
              <p className="text-xl font-serif italic font-bold">“{guidanceResponse}”</p>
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
      <div className="p-6 space-y-6 pb-32">
        <header className="flex items-center gap-4 pt-8">
          <button onClick={() => { setView('home'); setSelectedSign(null); }} className="text-[#D4AF37]">
            <ChevronLeft size={32} />
          </button>
          <h2 className="text-3xl font-serif font-black text-[#D4AF37]">{t.horoscopeTitle}</h2>
        </header>

        <div className="grid grid-cols-3 gap-3">
          {t.zodiacSigns.map((sign, index) => (
            <motion.button
              whileTap={{ scale: 0.95 }}
              key={sign}
              onClick={() => setSelectedSign(index)}
              className={`aspect-square bg-[#FFFDF5] rounded-2xl flex flex-col items-center justify-center p-2 shadow-md border transition-all ${selectedSign === index ? 'border-[#D4AF37] bg-amber-50 shadow-inner' : 'border-[#450a0a]/5'}`}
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
              className="bg-[#FFFDF5] rounded-3xl p-6 shadow-2xl border-l-8 border-l-[#450a0a] border border-[#450a0a]/10"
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
    const dates = getAuspiciousDates(selectedCategoryId, lang);

    return (
      <div className="pb-32 bg-[#450a0a]">
        <div className="bg-gradient-to-b from-[#450a0a] to-[#7f1d1d] p-8 pb-16 pt-12 relative overflow-hidden">
          <button 
            onClick={() => setView('home')} 
            className="absolute top-8 left-4 p-2 text-[#D4AF37] hover:bg-white/10 rounded-full transition-all z-20"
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

        <div className="p-6 -mt-10 bg-[#FFFDF5] rounded-t-[40px] shadow-2xl space-y-6 min-h-[60vh]">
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
                className="bg-white rounded-2xl p-5 border-l-4 border-l-[#450a0a] shadow-md border border-[#450a0a]/5"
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

                <button 
                  onClick={() => showToast(t.saveSuccess)}
                  className="w-full py-3.5 bg-[#450a0a] text-[#D4AF37] font-black rounded-xl flex items-center justify-center gap-2 text-sm shadow-xl shadow-red-900/20 active:scale-95 transition-all uppercase tracking-widest"
                >
                  <Bookmark size={16} />
                  {t.saveButton}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderPanchang = () => (
    <div className="p-6 space-y-6 pb-32">
      <header className="text-center pt-8 mb-6">
        <h2 className="text-4xl font-serif font-black text-[#D4AF37] tracking-tight">{t.panchangTitle}</h2>
        <div className="inline-block mt-3 px-6 py-1 bg-[#D4AF37]/10 rounded-full border border-[#D4AF37]/20">
          <p className="text-white font-black text-xs uppercase tracking-widest">{todayStr}</p>
        </div>
      </header>

      <div className="bg-[#FFFDF5] rounded-3xl p-6 shadow-2xl border border-white space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#450a0a]/5 rounded-full -mr-16 -mt-16"></div>
        
        <div className="grid grid-cols-2 gap-4 relative z-10">
          {[
            { label: t.tithi, value: lang === 'hi' ? 'शुक्ल एकादशी' : 'Shukla Ekadashi' },
            { label: t.nakshatra, value: lang === 'hi' ? 'मघा' : 'Magha' },
            { label: t.yoga, value: lang === 'hi' ? 'सुकर्मा' : 'Sukarma' },
            { label: t.karana, value: lang === 'hi' ? 'वणिज' : 'Vanija' }
          ].map((item) => (
            <div key={item.label} className="p-4 bg-[#450a0a]/5 rounded-2xl border border-[#450a0a]/10 flex flex-col items-center text-center">
              <span className="text-[10px] uppercase font-black text-[#450a0a]/40 mb-1">{item.label}</span>
              <span className="text-lg font-black text-[#450a0a]">{item.value}</span>
            </div>
          ))}
        </div>

        <div className="flex gap-4">
          <div className="flex-1 bg-amber-50 p-4 rounded-2xl flex items-center gap-3 border border-amber-100 shadow-sm">
            <div className="bg-amber-100 p-2 rounded-lg text-amber-600"><Sun size={20}/></div>
            <div>
              <p className="text-[10px] font-black text-amber-900/40 uppercase">{t.sunrise}</p>
              <p className="text-sm font-black text-amber-900">06:24 AM</p>
            </div>
          </div>
          <div className="flex-1 bg-indigo-50 p-4 rounded-2xl flex items-center gap-3 border border-indigo-100 shadow-sm">
            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600"><Moon size={20}/></div>
            <div>
              <p className="text-[10px] font-black text-indigo-900/40 uppercase">{t.sunset}</p>
              <p className="text-sm font-black text-indigo-900">06:08 PM</p>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between p-5 bg-red-100/40 rounded-2xl border border-red-200">
            <div className="flex items-center gap-3">
              <div className="bg-red-200 p-2 rounded-lg text-red-900"><Clock size={18}/></div>
              <span className="font-black text-red-900 text-sm">{t.rahuKaal}</span>
            </div>
            <span className="font-mono font-black text-red-900">09:12 AM - 10:48 AM</span>
          </div>
          <div className="flex items-center justify-between p-5 bg-emerald-100/40 rounded-2xl border border-emerald-200">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-200 p-2 rounded-lg text-emerald-900"><Star size={18}/></div>
              <span className="font-black text-emerald-900 text-sm">{t.abhijitMuhurat}</span>
            </div>
            <span className="font-mono font-black text-emerald-800">11:42 AM - 12:38 PM</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSaved = () => (
    <div className="p-6 flex flex-col items-center justify-center min-h-[70vh] text-center space-y-6">
      <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center text-[#D4AF37] opacity-50 relative">
        <Bookmark size={56} />
        <div className="absolute inset-0 animate-ping rounded-full bg-[#D4AF37]/5"></div>
      </div>
      <div className="space-y-2">
        <h2 className="text-3xl font-serif font-black text-[#D4AF37]">{t.savedTitle}</h2>
        <p className="text-white/60 max-w-[240px] leading-relaxed font-medium mx-auto">{t.noSavedSub}</p>
      </div>
    </div>
  );

  const renderAbout = () => (
    <div className="p-6 space-y-8 pb-32">
      <header className="text-center pt-8">
        <div className="w-24 h-24 bg-[#FFFDF5] rounded-[32px] mx-auto flex items-center justify-center text-[#450a0a] shadow-2xl border-4 border-[#D4AF37] mb-6 transform -rotate-3">
          <span className="text-4xl font-serif font-black">M</span>
        </div>
        <h2 className="text-3xl font-serif font-black text-[#D4AF37] tracking-tight">{t.aboutTitle}</h2>
      </header>

      <div className="bg-[#FFFDF5] rounded-[40px] p-10 shadow-2xl border border-white text-center space-y-8 relative overflow-hidden">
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
      </div>

      <div className="text-center py-4">
        <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-[0.4em]">{t.credits}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen max-w-md mx-auto relative bg-[#450a0a] text-white selection:bg-[#D4AF37]/30">
      <LanguageToggle />
      
      {/* Dynamic Maroon Background with Gradients */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_top,_#7f1d1d_0%,_#450a0a_70%)] opacity-80"></div>
        <div className="absolute top-[-20%] right-[-20%] w-[80%] h-[50%] bg-[#D4AF37]/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[40%] bg-[#D4AF37]/5 rounded-full blur-[80px]"></div>
      </div>

      <main className="relative z-10 min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${lang}-${view === 'category' ? `category-${selectedCategoryId}` : view}`}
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
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modern Navigation Dock */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 px-6 pb-8 pointer-events-none">
        <div className="max-w-md mx-auto bg-[#FFFDF5]/95 backdrop-blur-xl rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/20 py-4 flex justify-around items-center px-4 pointer-events-auto">
          {[
            { id: 'home', icon: Home, label: t.homeNav },
            { id: 'panchang', icon: Calendar, label: t.panchangNav },
            { id: 'saved', icon: Bookmark, label: t.savedNav },
            { id: 'about', icon: Info, label: t.aboutNav }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id as View);
                setSelectedCategoryId(null);
                setGuidanceResponse(null);
                setQuestion('');
                setSelectedSign(null);
              }}
              className={`flex flex-col items-center gap-1.5 transition-all relative ${
                view === item.id || (['category', 'ask', 'horoscope'].includes(view) && item.id === 'home') 
                  ? 'text-[#450a0a] scale-110' 
                  : 'text-[#450a0a]/30 hover:text-[#450a0a]/50'
              }`}
            >
              <item.icon size={22} className={(view === item.id || (['category', 'ask', 'horoscope'].includes(view) && item.id === 'home')) ? 'fill-[#D4AF37]/20 stroke-[#450a0a]' : ''} />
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
            className="fixed bottom-32 left-1/2 -translate-x-1/2 z-[100] bg-[#FFFDF5] text-[#450a0a] px-8 py-4 rounded-3xl shadow-2xl border-2 border-[#D4AF37] font-black text-sm whitespace-nowrap flex items-center gap-3"
          >
            <div className="bg-[#D4AF37] p-1.5 rounded-full text-white"><Star size={14} /></div>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,900;1,900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
        body {
          font-family: 'Plus Jakarta Sans', sans-serif;
          -webkit-tap-highlight-color: transparent;
          color: white;
          background-color: #450a0a;
        }

        .font-serif {
          font-family: 'Playfair Display', serif;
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
