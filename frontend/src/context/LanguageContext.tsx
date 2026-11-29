import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'hi';

export interface Translations {
  [key: string]: {
    en: string;
    hi: string;
  };
}

export const DICTIONARY: Translations = {
  // Navigation
  'nav.dashboard': { en: 'Overview Dashboard', hi: 'डैशबोर्ड अवलोकन' },
  'nav.catalog': { en: 'Buy Recycled Materials', hi: 'सस्ता कच्चा माल खरीदें' },
  'nav.seller': { en: 'Sell Factory Scrap', hi: 'फैक्ट्री कबाड़ बेचें' },
  'nav.auction': { en: 'Live Scrap Auctions', hi: 'लाइव कबाड़ नीलामी' },
  'nav.factorymesh': { en: 'Rent Machines by Hour', hi: 'मशीन किराए पर लें' },
  'nav.escrow': { en: 'Safe Pay Weight Scale', hi: 'सुरक्षित वेईब्रिज भुगतान' },
  'nav.pcb': { en: 'Circuit Board Scanner', hi: 'सर्किट बोर्ड स्कैनर' },
  'nav.gis': { en: 'Truck Route Calculator', hi: 'ट्रक व रास्ता कैलकुलेटर' },
  'nav.voice': { en: 'Kabaad AI Voice Assistant', hi: 'कबाड़-AI वॉइस असिस्टेंट' },
  'nav.esgReport': { en: 'Clean Environment Report', hi: 'पर्यावरण बचत रिपोर्ट' },
  'nav.logout': { en: 'Sign Out', hi: 'लॉग आउट' },

  // Role Badges & Titles
  'role.seller': { en: 'Factory Scrap Seller', hi: 'फैक्ट्री कबाड़ विक्रेता' },
  'role.buyer': { en: 'Recycled Material Buyer', hi: 'कबाड़ खरीदार' },
  'role.technician': { en: 'Circuit Board Repairer', hi: 'सर्किट बोर्ड रिपेयरर' },
  'role.admin': { en: 'Corridor Manager', hi: 'कॉरिडोर प्रबंधक' },

  // Header
  'header.search': { en: 'Search materials, factories, scrap, or machine slots...', hi: 'सामग्री, फैक्ट्री, कबाड़ या मशीन खोजें...' },
  'header.saved': { en: '38,200 kg Saved', hi: '38,200 किलो कबाड़ बचा' },
  'header.alerts': { en: 'Live Network Alerts', hi: 'लाइव नेटवर्क अलर्ट' },
  'header.switchRole': { en: 'Switch Role (Demo)', hi: 'रोल बदलें (डेमो)' },
  'header.themeLight': { en: 'Light', hi: 'लाइट' },
  'header.themeDark': { en: 'Dark', hi: 'डार्क' },
  'header.lang': { en: 'English', hi: 'हिन्दी' },

  // Dashboard Overview
  'dash.sellerTitle': { en: 'Factory Scrap Selling Hub', hi: 'फैक्ट्री कबाड़ बिक्री केंद्र' },
  'dash.buyerTitle': { en: 'Recycled Raw Material Buying Hub', hi: 'सस्ता कच्चा माल खरीदें' },
  'dash.techTitle': { en: 'Circuit Board & Chip Repair Lab', hi: 'सर्किट बोर्ड और चिप रिपेयर लैब' },
  'dash.adminTitle': { en: 'Indore-Pithampur Industrial Recycling Hub', hi: 'कबाड़ रिसाइक्लिंग नेटवर्क' },
  
  'dash.kpi.diverted': { en: 'Scrap Diverted from Dumps', hi: 'कूड़ेदान से बचाया गया कबाड़' },
  'dash.kpi.profit': { en: 'Extra Factory Profit Earned', hi: 'अतिरिक्त मुनाफा कमाया' },
  'dash.kpi.air': { en: 'Clean Air Saved', hi: 'बचा हुआ प्रदूषण (धुआं रोका)' },
  'dash.kpi.deals': { en: 'Govt Verified Deals', hi: 'सरकारी सत्यापित सौदे' },
  'dash.greenImpact': { en: 'Green Impact', hi: 'पर्यावरण प्रभाव' },

  // Seller Dashboard
  'seller.listScrap': { en: '+ List New Scrap Material', hi: '+ नया कबाड़ लिस्ट करें' },
  'seller.govtCert': { en: '📜 Govt Recycling Certificate', hi: '📜 सरकारी रीसाइक्लिंग सर्टिफिकेट' },
  'seller.circuitScan': { en: '🔬 Circuit Scanner', hi: '🔬 सर्किट स्कैनर' },
  'seller.listedBatches': { en: 'Your Listed Scrap Batches for Sale', hi: 'बिक्री के लिए लिस्टेड कबाड़ बैच' },

  // Buyer Dashboard
  'buyer.calcTitle': { en: 'Buyer Savings Calculator', hi: 'खरीदार का बचत कैलकुलेटर' },
  'buyer.calcSub': { en: 'Calculate how much your factory saves on raw materials', hi: 'देखें आपकी फैक्ट्री को नए कच्चे माल पर कितनी बचत होगी' },
  'buyer.demand': { en: 'Monthly Raw Material Needed', hi: 'मासिक जरूरत (किलो)' },
  'buyer.virginPrice': { en: 'Market Price for Brand New Material', hi: 'नए कच्चे माल का बाजार भाव' },
  'buyer.scrapPrice': { en: 'Recycled Scrap Material Price', hi: 'रिसाइकल कबाड़ का भाव' },
  'buyer.freight': { en: 'Truck Delivery', hi: 'ट्रक ढुलाई खर्च' },
  'buyer.netMargin': { en: 'Net Money Saved Per Kg', hi: 'प्रति किलो शुद्ध बचत' },
  'buyer.bidAuction': { en: 'Bid in Auction', hi: 'बोली लगाएं' },

  // Auction
  'auction.liveTitle': { en: 'Live Scrap Bidding', hi: 'लाइव कबाड़ नीलामी' },
  'auction.highestBid': { en: 'Highest Bid So Far', hi: 'सबसे ऊंची बोली' },
  'auction.timeLeft': { en: 'Auction Ends In', hi: 'समय शेष' },
  'auction.companyName': { en: 'Your Company / Factory Name', hi: 'कंपनी का नाम' },
  'auction.placeBid': { en: 'Submit Bid', hi: 'बोली सबमिट करें' },

  // PCB Scanner
  'pcb.title': { en: 'Circuit Board Chip Scanner', hi: 'सर्किट बोर्ड चिप स्कैनर' },
  'pcb.sub': { en: 'Find Reusable Chips Before Burning For Copper', hi: 'तांबे में जलाने से पहले चिप पहचानें' },
  'pcb.upload': { en: 'Upload Circuit Image', hi: 'सर्किट फोटो अपलोड करें' },
  'pcb.extraProfit': { en: 'Extra Cash Profit vs Melting Copper', hi: 'तांबा गलाने से ज्यादा कमाई' },
  'pcb.reusableValue': { en: 'Total Working Chip Value', hi: 'चिप का कुल दाम' },
  'pcb.copperValue': { en: 'Copper Melt Value', hi: 'तांबा गलाने का दाम' },
  'pcb.cleanAir': { en: 'Saves clean air & prevents poisonous smoke', hi: 'जहरीला धुआं और प्रदूषण रोका' },
  'pcb.testCondition': { en: 'Test Chip Condition', hi: 'हालत जांचें' },
  'pcb.interestedShop': { en: 'Interested Repair Shop', hi: 'खरीदने वाली रिपेयर दुकान' },
  'pcb.cashBounty': { en: 'Cash You Get for this Chip', hi: 'इस चिप के मिलेंगे' },

  // Route & Logistics
  'gis.title': { en: 'Truck & Delivery Cost Calculator', hi: 'ट्रक और ढुलाई खर्च कैलकुलेटर' },
  'gis.sub': { en: 'Calculate distance, truck freight, and how much money you save', hi: 'रास्ता, ट्रक भाड़ा और कचरे से बचा हुआ खर्च देखें' },
  'gis.origin': { en: 'Sending Factory (Seller)', hi: 'कहाँ से भेजना है (विक्रेता)' },
  'gis.dest': { en: 'Receiving Factory (Buyer)', hi: 'कहाँ पहुँचाना है (खरीदार)' },
  'gis.weight': { en: 'Scrap Weight in kg', hi: 'कुल वजन (किलो)' },
  'gis.calculate': { en: 'Calculate Route & Savings', hi: 'रास्ता और बचत देखें' },
  'gis.distance': { en: 'Highway Road Distance', hi: 'सड़क की दूरी' },
  'gis.truckCost': { en: 'Estimated Truck Delivery Cost', hi: 'ट्रक भाड़ा' },
  'gis.dumpingSaved': { en: 'Garbage Dumping Fees Saved', hi: 'कूड़ेदान की बचत' },
  'gis.netSaved': { en: 'Total Net Money Saved', hi: 'कुल शुद्ध बचत' },

  // Trust Weigh Escrow
  'escrow.title': { en: 'Safe Pay: Weigh on Scale & Get Paid Instantly', hi: 'सुरक्षित भुगतान: वजन कराएं और तुरंत पैसे पाएं' },
  'escrow.sub': { en: 'Zero payment risk. Money is held securely until truck passes the scale.', hi: 'बिना किसी जोखिम के डिजिटल भुगतान। वजन सही आने पर तुरंत बैंक ट्रांसफर।' },

  // ESG Report
  'esg.title': { en: 'Clean Environment & Pollution Savings Report', hi: 'पर्यावरण बचत रिपोर्ट' },
  'esg.sub': { en: 'Indore-Pithampur Industrial Corridor • Saving Factory Scrap & Keeping Air Clean', hi: 'इंदौर-पीथमपुर औद्योगिक क्षेत्र • कबाड़ रिसाइक्लिंग व स्वच्छ हवा' },
  'esg.wasteRecycled': { en: 'Factory Waste Recycled', hi: 'कबाड़ रिसाइकल हुआ' },
  'esg.cleanAirSaved': { en: 'Clean Air Saved', hi: 'धुआं और कार्बन रोका' },
  'esg.extraProfit': { en: 'Extra Factory Profit', hi: 'अतिरिक्त कमाई' },
  'esg.govtCertified': { en: 'Govt Certified Safe', hi: 'सरकारी मान्यता प्राप्त' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('symbiomesh_lang');
      return (saved === 'hi' || saved === 'en') ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('symbiomesh_lang', lang);
    } catch (e) {
      console.warn('Could not save language preference:', e);
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  const t = (key: string, fallback?: string): string => {
    const entry = DICTIONARY[key];
    if (entry && entry[language]) {
      return entry[language];
    }
    return fallback || entry?.en || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
