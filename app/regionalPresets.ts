/* ------------------------------------------------------------------ */
/*  regionalPresets.ts — localized landing pages (Tamil / Hindi)       */
/*                                                                     */
/*  These are not translations of the English presets. Each entry is    */
/*  written the way applicants actually search: "photo 50kb me kaise    */
/*  karein", "TNPSC போட்டோ சைஸ்". The geometry matches the official     */
/*  spec; the copy, rejection reasons and FAQs are regional and unique. */
/* ------------------------------------------------------------------ */

import type { Faq, PhotoPreset, PresetCategory } from "./presets";

export type RegionalLang = "ta" | "hi";

export type RegionalPreset = {
  id: string;
  lang: RegionalLang;
  /** Path segment under /:lang/ */
  slug: string;
  category: PresetCategory;

  name: string;
  title: string;
  description: string;

  widthPx: number;
  heightPx: number;
  aspect: number;
  physicalWidthMm: number;
  physicalHeightMm: number;

  defaultMaxKb?: number;
  minKb?: number;
  isSignature?: boolean;
  requiresNameDate?: boolean;

  note: string;
  rules: string[];
  rejectionReasons: string[];
  faqs: Faq[];

  /** Ties the language variants of one document together for hreflang. */
  hreflangGroup: string;
  /** English page this one should cross-link to, if it exists. */
  englishSlug?: string;
};

export const REGIONAL_LANGS: RegionalLang[] = ["ta", "hi"];

export const LANG_META: Record<
  RegionalLang,
  { label: string; htmlLang: string; ogLocale: string }
> = {
  ta: { label: "தமிழ்", htmlLang: "ta-IN", ogLocale: "ta_IN" },
  hi: { label: "हिन्दी", htmlLang: "hi-IN", ogLocale: "hi_IN" },
};

export const REGIONAL_PRESETS: RegionalPreset[] = [
  /* ---------------- Tamil ---------------- */
  {
    id: "ta-tnpsc-photo",
    lang: "ta",
    slug: "tnpsc-photo-resize-50kb",
    category: "india-exams",
    name: "TNPSC குரூப் 1, 2, 4 — போட்டோ & கையொப்பம் ரிசைஸ்",
    title:
      "TNPSC போட்டோ ரிசைஸ் — 3.5×4.5cm, 20KB முதல் 50KB வரை இலவசம்",
    description:
      "TNPSC குரூப் 1, 2, 2A, 4 மற்றும் OTR பதிவுக்குத் தேவையான போட்டோவை 3.5×4.5cm அளவில், 20KB முதல் 50KB-க்குள் ரிசைஸ் செய்யுங்கள். போட்டோ உங்கள் ஃபோனை விட்டு எங்கும் போகாது — எல்லாமே உங்கள் பிரவுசரிலேயே நடக்கும், வாட்டர்மார்க் இல்லை.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 20,
    note:
      "TNPSC OTR-ல் ஒரு முறை பதிவேற்றும் போட்டோவே அடுத்தடுத்த அறிவிப்புகளுக்கும் பயன்படும். அதனால் இப்போது எடுத்த, தெளிவான போட்டோவை மட்டும் வைத்துக்கொள்ளுங்கள்.",
    rules: [
      "அளவு சரியாக 3.5 செ.மீ அகலம் × 4.5 செ.மீ உயரம் (413×531 பிக்சல், 300 DPI).",
      "கோப்பு அளவு 20KB முதல் 50KB வரை, JPG அல்லது JPEG மட்டும்.",
      "வெள்ளை அல்லது வெளிர் நிற பின்னணி; முகத்திலோ பின்னணியிலோ நிழல் இருக்கக் கூடாது.",
      "கையொப்பம் தனிக் கோப்பாக 10KB முதல் 20KB வரை பதிவேற்ற வேண்டும்.",
    ],
    rejectionReasons: [
      "கோப்பு 51KB அல்லது 19KB ஆக மாறிவிடுகிறது — TNPSC-ல் பெரும்பாலான நிராகரிப்பு போட்டோவுக்காக அல்ல, அளவுக்காகவே நடக்கிறது.",
      "இரு காதுகளும் முடியால் மூடப்பட்டிருக்கின்றன, அல்லது தாடை கட் ஆகிவிட்டது — தலையின் மேல் இடம் விடாமல் க்ராப் செய்வதால் வரும் பிழை.",
      "OTR-ல் ஆண்டுகளுக்கு முன் பதிவேற்றிய போட்டோவே இருக்கிறது; சான்றிதழ் சரிபார்ப்பில் முகம் பொருந்தவில்லை என்று சொல்கிறார்கள்.",
    ],
    faqs: [
      {
        q: "TNPSC OTR போட்டோவை பிறகு மாற்ற முடியுமா?",
        a: "OTR திருத்தக் காலம் திறந்திருக்கும் போது மட்டுமே மாற்ற முடியும். அதற்குப் பிறகு புதிய அறிவிப்புக்கு விண்ணப்பிக்கும் போது பழைய போட்டோவே வரும் — அதனால் முதல் முறையிலேயே நல்ல போட்டோ வைப்பது முக்கியம்.",
      },
      {
        q: "கையொப்பத்தை எப்படி எழுத வேண்டும்?",
        a: "வரி இல்லாத சாதாரண வெள்ளைக் காகிதத்தில் கருப்பு அல்லது நீல மையினால் கையொப்பம் இடுங்கள். நோட்டுப் புத்தகக் கோடுகளோ விளிம்போ படத்தில் தெரியக் கூடாது.",
      },
      {
        q: "3.5×4.5cm என்பது எத்தனை பிக்சல்?",
        a: "300 DPI-ல் 413×531 பிக்சல். இந்தக் கருவி அதே அளவைத்தான் கொடுக்கும் — நீங்கள் தனியாக அளவை மாற்ற வேண்டியதில்லை.",
      },
    ],
    hreflangGroup: "tnpsc-photo",
    englishSlug: "tnpsc-photo-resize-20kb-50kb",
  },

  {
    id: "ta-tnusrb-photo",
    lang: "ta",
    slug: "tnusrb-police-exam-photo-resize",
    category: "india-exams",
    name: "TNUSRB போலீஸ் & SI — போட்டோ, கையொப்பம் ரிசைஸ்",
    title:
      "TNUSRB போலீஸ் தேர்வு போட்டோ ரிசைஸ் — 3.5×4.5cm, 20KB–50KB",
    description:
      "TNUSRB காவலர் (PC) மற்றும் SI தேர்வு விண்ணப்பத்திற்கான போட்டோ மற்றும் கையொப்பத்தை 3.5×4.5cm அளவில், 20KB முதல் 50KB-க்குள் ரிசைஸ் செய்யுங்கள். உடற்தகுதி தேர்வுக்கு தேவையான முழு உருவ போட்டோவையும் இங்கேயே தயார் செய்து கொள்ளலாம்.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 20,
    note:
      "TNUSRB விண்ணப்பத்தில் போட்டோ 3.5×4.5cm, 20KB–50KB. உடற்தகுதி அளவீட்டுக்கு (PMT) தனியாக முழு உருவ போட்டோ கேட்பார்கள் — இரண்டையும் ஒரே நாளில் எடுத்து வைத்துக்கொள்வது நல்லது.",
    rules: [
      "போட்டோ அளவு 3.5×4.5cm (413×531 பிக்சல், 300 DPI).",
      "கோப்பு 20KB முதல் 50KB வரை, JPG மட்டும்.",
      "சீருடை, தொப்பி, கறுப்புக் கண்ணாடி இல்லாமல், எளிய வெளிர் பின்னணியில்.",
      "கையொப்பம் தனிக் கோப்பாக 10KB முதல் 20KB வரை.",
    ],
    rejectionReasons: [
      "சீருடை அல்லது போலீஸ் உடையைப் போன்ற ஆடையில் எடுத்த போட்டோ — பல மாவட்டங்களில் இது நேரடியாக நிராகரிக்கப்படுகிறது.",
      "முழு உருவ போட்டோவை போட்டோ இடத்தில் பதிவேற்றுவது — முகம் சிறியதாகி, உடற்தகுதி சரிபார்ப்பில் பொருந்தாது.",
      "மீசை அல்லது தலைமுடியை மாற்றிய பிறகும் பழைய போட்டோவையே வைத்திருப்பது; அடையாளச் சரிபார்ப்பில் கேள்வி எழும்.",
    ],
    faqs: [
      {
        q: "TNUSRB-க்கு முழு உருவ போட்டோ தேவையா?",
        a: "ஆம். விண்ணப்பத்தில் 3.5×4.5cm போட்டோ, உடற்தகுதி அளவீட்டுக்கு தனியாக முழு உருவ போட்டோ. அறிவிப்பில் கொடுக்கப்பட்டுள்ள உயரம் மற்றும் அளவை அப்படியே பின்பற்றுங்கள்.",
      },
      {
        q: "சீருடையில் போட்டோ எடுக்கலாமா?",
        a: "கூடாது. சீருடை, போலீஸ் உடை அல்லது அதைப் போன்ற தோற்றம் தரும் ஆடைகளைத் தவிர்க்கவும். சாதாரண சட்டை போதும்.",
      },
      {
        q: "கையொப்பம் எந்த அளவில் இருக்க வேண்டும்?",
        a: "10KB முதல் 20KB வரை, தனிக் கோப்பாக. வெள்ளைக் காகிதத்தில் கையொப்பம் இட்டு, பின்னணியை முழுவதும் வெள்ளையாக்கினால் கோப்பு அளவு பாதியாகக் குறையும்.",
      },
    ],
    hreflangGroup: "tnusrb-photo",
  },

  /* ---------------- Hindi ---------------- */
  {
    id: "hi-ssc-photo",
    lang: "hi",
    slug: "ssc-photo-resize-50kb",
    category: "india-exams",
    name: "SSC फोटो रीसाइज़ — CGL, CHSL, MTS, GD",
    title: "SSC फोटो 50KB में कैसे करें — 3.5×4.5cm रीसाइज़र (मुफ़्त)",
    description:
      "SSC CGL, CHSL, MTS और GD फॉर्म के लिए फोटो को 3.5×4.5cm और 20KB से 50KB के बीच रीसाइज़ करें। फोटो आपके फ़ोन से कहीं अपलोड नहीं होती — पूरा काम ब्राउज़र में ही होता है, कोई वॉटरमार्क नहीं।",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 20,
    note:
      "SSC में फोटो 3.5×4.5cm और 20KB से 50KB के बीच होनी चाहिए। यही फोटो एडमिट कार्ड पर छपती है, इसलिए चेहरा छोटे साइज़ में भी साफ़ दिखना चाहिए।",
    rules: [
      "फोटो का साइज़ ठीक 3.5 सेमी × 4.5 सेमी (413×531 पिक्सल, 300 DPI) हो।",
      "फ़ाइल 20KB से 50KB के बीच, सिर्फ़ JPG या JPEG।",
      "सफ़ेद या हल्के रंग की बैकग्राउंड, दोनों कान दिखें, चश्मा और टोपी नहीं।",
      "फोटो आवेदन की तारीख से तीन महीने के अंदर की हो।",
    ],
    rejectionReasons: [
      "फ़ाइल 51KB या 19KB हो जाती है — SSC में सबसे ज़्यादा रिजेक्शन फोटो की वजह से नहीं, साइज़ की वजह से होता है।",
      "कान बालों से ढके होते हैं या ठुड्डी कट जाती है, क्योंकि क्रॉप सिर के ऊपर जगह छोड़े बिना किया गया है।",
      "गहरी या पैटर्न वाली बैकग्राउंड, जिससे एडमिट कार्ड पर चेहरा पढ़ा ही नहीं जाता।",
    ],
    faqs: [
      {
        q: "SSC की फोटो 50KB से कम कैसे करें?",
        a: "फोटो अपलोड कीजिए, 'Under 50 KB' चुनिए और डाउनलोड कीजिए। फोटो का साइज़ वही रहेगा, सिर्फ़ फ़ाइल छोटी होगी — इसलिए पोर्टल दोनों जाँच पास कर लेगा।",
      },
      {
        q: "एक ही फोटो SSC और RRB में चलेगी?",
        a: "साइज़ 3.5×4.5cm दोनों में एक जैसा है, लेकिन RRB के नए CEN में 15KB से 40KB लिखा होता है। इसलिए दोनों पोर्टल के लिए अलग फ़ाइल बनाइए।",
      },
      {
        q: "साइन किस रंग की स्याही से करें?",
        a: "काले या नीले पेन से, सादे सफ़ेद कागज़ पर। फोन से खींचते समय ध्यान रखें कि पीली रोशनी या छाया फोटो में न दिखे।",
      },
    ],
    hreflangGroup: "ssc-photo",
    englishSlug: "ssc-photo-resize-20kb-50kb",
  },

  {
    id: "hi-rrb-photo",
    lang: "hi",
    slug: "rrb-railway-photo-resize",
    category: "india-exams",
    name: "RRB रेलवे फोटो रीसाइज़ — NTPC, Group D, ALP",
    title: "RRB फोटो 50KB में कैसे करें — NTPC, Group D, ALP रीसाइज़र",
    description:
      "RRB NTPC, Group D, ALP और Technician फॉर्म के लिए फोटो को 35×45mm में रीसाइज़ करें और अपनी CEN में लिखी KB सीमा के अंदर कंप्रेस करें। पूरा काम ब्राउज़र में, कोई अपलोड नहीं।",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 20,
    note:
      "RRB के नए CEN में फोटो 15KB से 40KB तक मांगी जाती है, पुराने में 20KB से 50KB। अपनी CEN की PDF खोलकर साइज़ देख लें — गलत साइज़ वाली फ़ाइल सीधे रिजेक्ट होती है।",
    rules: [
      "फोटो 35mm × 45mm (413×531 पिक्सल), सादी सफ़ेद बैकग्राउंड पर।",
      "JPG फॉर्मेट, आपकी CEN में लिखी KB सीमा के अंदर।",
      "चेहरा साफ़ दिखे, गहरे चश्मे या टोपी नहीं।",
      "धार्मिक कारणों को छोड़कर सिर ढका न हो।",
    ],
    rejectionReasons: [
      "पुरानी CEN का 50KB वाला नियम मान लेना, जबकि नई अधिसूचना में 40KB की सीमा है — पोर्टल बिना कारण बताए फ़ाइल रिजेक्ट कर देता है।",
      "रंगीन दीवार या चादर के सामने खींची गई फोटो, जिसका रंग डॉक्यूमेंट वेरिफिकेशन में मैचिंग के वक्त दिक्कत बनता है।",
      "CBT और डॉक्यूमेंट वेरिफिकेशन में अलग-अलग फोटो लगाना, जिसे पहचान में अंतर माना जाता है।",
    ],
    faqs: [
      {
        q: "RRB में फोटो कितने KB की होनी चाहिए?",
        a: "यह CEN के हिसाब से बदलता है। नई अधिसूचनाओं में 15KB से 40KB लिखा होता है, पुरानी में 20KB से 50KB। भरोसेमंद जानकारी सिर्फ़ आपकी CEN की इंस्ट्रक्शन शीट में है।",
      },
      {
        q: "फोटो में चश्मा पहन सकते हैं?",
        a: "हल्का चश्मा चल सकता है, बशर्ते उस पर रोशनी का रिफ़्लेक्शन न हो और आँखें दिखें। सबसे सुरक्षित विकल्प बिना चश्मे की फोटो ही है।",
      },
      {
        q: "RRB के लिए फोटो कितनी पुरानी चल जाएगी?",
        a: "हाल की फोटो रखें — आम तौर पर छह महीने के अंदर की। कई साल पुरानी फोटो होने पर वेरिफिकेशन में पहचान पर सवाल उठता है।",
      },
    ],
    hreflangGroup: "rrb-photo",
    englishSlug: "rrb-railway-photo-resize",
  },

  {
    id: "hi-pan-card",
    lang: "hi",
    slug: "pan-card-photo-signature-resize",
    category: "india-docs",
    name: "PAN कार्ड फोटो और साइन — NSDL / UTIITSL",
    title: "PAN कार्ड फोटो 25×35mm और साइन रीसाइज़ (NSDL, UTIITSL)",
    description:
      "PAN कार्ड आवेदन के लिए फोटो को 2.5×3.5cm (25×35mm) और 20KB से 50KB में, और साइन को 4.5×2cm में 20KB से कम रीसाइज़ करें। NSDL और UTIITSL दोनों के लिए एक ही फ़ाइल चलेगी।",
    widthPx: 295,
    heightPx: 413,
    aspect: 295 / 413,
    physicalWidthMm: 25,
    physicalHeightMm: 35,
    defaultMaxKb: 50,
    minKb: 20,
    note:
      "PAN के लिए फोटो 2.5×3.5cm (25×35mm), 20KB–50KB और साइन 4.5×2cm, 20KB से कम। दोनों अलग-अलग अपलोड होते हैं — साइन की फ़ाइल अलग बनाइए, फोटो वाली फ़ाइल में साइन न जोड़ें।",
    rules: [
      "फोटो ठीक 2.5cm × 3.5cm (295×413 पिक्सल, 300 DPI), सादी सफ़ेद बैकग्राउंड।",
      "फोटो फ़ाइल 20KB से 50KB के बीच, JPEG में।",
      "साइन सफ़ेद कागज़ पर, 4.5cm × 2cm के अंदर, काले पेन से, 20KB से कम।",
      "चेहरे या बैकग्राउंड पर छाया नहीं, चश्मा और टोपी नहीं।",
    ],
    rejectionReasons: [
      "साइन 4.5×2cm से बड़े हिस्से में कर दिया, जिससे NSDL के अपलोड में साइन बीच से कट जाता है।",
      "क्रीम या पीली दीवार की बैकग्राउंड, जिसे PAN कार्ड पर ग्रे रंग में छापा जाता है।",
      "आधार और PAN आवेदन में नाम की स्पेलिंग अलग होना — फोटो सही होने पर भी आवेदन रिजेक्ट हो जाता है।",
    ],
    faqs: [
      {
        q: "PAN कार्ड के लिए फोटो कितने साइज़ की होती है?",
        a: "2.5cm × 3.5cm यानी 25×35mm, और फ़ाइल 20KB से 50KB के बीच। यह पासपोर्ट साइज़ से छोटी होती है, क्योंकि कार्ड पर तय जगह में लगती है।",
      },
      {
        q: "साइन कहाँ और कितनी जगह में करें?",
        a: "सादे सफ़ेद कागज़ पर, 4.5cm × 2cm के अंदर। इससे बड़ा साइन करने पर अपलोड के वक्त वह किनारों से कट जाता है।",
      },
      {
        q: "NSDL और UTIITSL में फोटो साइज़ अलग है?",
        a: "नहीं। दोनों पोर्टल 2.5×3.5cm और 20KB से 50KB ही मांगते हैं, इसलिए एक ही फ़ाइल दोनों जगह चलेगी।",
      },
    ],
    hreflangGroup: "pan-card",
    englishSlug: "pan-card-photo-size",
  },

  {
    id: "hi-signature",
    lang: "hi",
    slug: "signature-resize-20kb",
    category: "india-exams",
    name: "एग्ज़ाम साइन रीसाइज़ — SSC, RRB, IBPS, PAN",
    title: "साइन 10KB से 20KB में कैसे करें — सफ़ेद बैकग्राउंड साइन रीसाइज़र",
    description:
      "स्कैन किए हुए साइन को 10KB से 20KB के बीच लाइए और बैकग्राउंड को पूरा सफ़ेद कर दीजिए — SSC, RRB, IBPS, TNPSC, UPPSC और PAN फॉर्म के लिए। कोई अपलोड नहीं, कोई वॉटरमार्क नहीं।",
    widthPx: 400,
    heightPx: 200,
    aspect: 2,
    physicalWidthMm: 40,
    physicalHeightMm: 20,
    defaultMaxKb: 20,
    minKb: 10,
    isSignature: true,
    note:
      "साइन का स्टैंडर्ड बॉक्स 4×2cm (2:1 अनुपात), 10KB से 20KB। IBPS में साइन 140×60 पिक्सल का होता है, इसलिए पोर्टल देखकर साइज़ चुनें।",
    rules: [
      "साइन काले या नीले पेन से, बिना लाइन वाले सफ़ेद कागज़ पर करें।",
      "साइन के चारों तरफ़ बराबर सफ़ेद मार्जिन छोड़कर टाइट क्रॉप करें।",
      "JPEG में 10KB से 20KB के बीच सेव करें।",
      "पीली रोशनी या छाया वाला स्कैन इस्तेमाल न करें।",
    ],
    rejectionReasons: [
      "घर की पीली लाइट में खींचा गया साइन — बैकग्राउंड में पीला रंग रह जाता है, जो पोर्टल की व्हाइट-बैकग्राउंड जाँच में फेल होता है।",
      "क्रॉप इतना टाइट कि साइन का पहला या आख़िरी स्ट्रोक कट गया — साइन रिजेक्शन की सबसे आम वजह यही है।",
      "नोटबुक की लाइनें या कागज़ का किनारा साइन के अंदर दिखना, जिसे कई पोर्टल अमान्य साइन मानते हैं।",
    ],
    faqs: [
      {
        q: "साइन 20KB से कम कैसे करें?",
        a: "'बैकग्राउंड पूरा सफ़ेद करें' बटन दबाइए। कागज़ का ग्रे शोर हटने से फ़ाइल लगभग आधी हो जाती है, और साइन की स्याही पहले से गहरी दिखती है।",
      },
      {
        q: "साइन स्कैन करें या फोन से खींचें?",
        a: "दोनों चलेंगे। फोन से खींचते समय कागज़ को मेज़ पर सीधा रखें, ऊपर से फोटो लें और अपनी छाया कागज़ पर न पड़ने दें।",
      },
      {
        q: "काला पेन या नीला पेन?",
        a: "दोनों मंज़ूर हैं। काले पेन का स्कैन ज़्यादा कॉन्ट्रास्ट देता है और फ़ाइल थोड़ी छोटी बनती है, जो 10KB की सीमा में फ़ायदेमंद है।",
      },
    ],
    hreflangGroup: "signature",
    englishSlug: "signature-resize-10kb-20kb",
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

export function getRegionalPreset(
  lang: string,
  slug: string
): RegionalPreset | undefined {
  return REGIONAL_PRESETS.find((p) => p.lang === lang && p.slug === slug);
}

export function getRegionalPresetsByLang(lang: RegionalLang): RegionalPreset[] {
  return REGIONAL_PRESETS.filter((p) => p.lang === lang);
}

export function getRegionalStaticParams(): { lang: string; slug: string }[] {
  return REGIONAL_PRESETS.map((p) => ({ lang: p.lang, slug: p.slug }));
}

/** Feed straight into Next's `metadata.alternates.languages`. */
export function getHreflangAlternates(
  group: string,
  siteUrl: string
): Record<string, string> {
  const alternates: Record<string, string> = {};

  for (const preset of REGIONAL_PRESETS.filter((p) => p.hreflangGroup === group)) {
    const code = LANG_META[preset.lang].htmlLang;
    alternates[code] = `${siteUrl}/${preset.lang}/${preset.slug}`;
  }

  const englishSlug = REGIONAL_PRESETS.find(
    (p) => p.hreflangGroup === group
  )?.englishSlug;

  if (englishSlug) {
    alternates["en-IN"] = `${siteUrl}/${englishSlug}`;
    alternates["x-default"] = `${siteUrl}/${englishSlug}`;
  } else {
    const first = Object.values(alternates)[0];
    if (first) alternates["x-default"] = first;
  }

  return alternates;
}

/** Adapt a regional entry into the shape PhotoTool already expects. */
export function toPhotoPreset(preset: RegionalPreset): PhotoPreset {
  return {
    id: preset.id,
    slug: `${preset.lang}/${preset.slug}`,
    category: preset.category,
    name: preset.name,
    title: preset.title,
    description: preset.description,
    widthPx: preset.widthPx,
    heightPx: preset.heightPx,
    aspect: preset.aspect,
    physicalWidthMm: preset.physicalWidthMm,
    physicalHeightMm: preset.physicalHeightMm,
    defaultMaxKb: preset.defaultMaxKb,
    minKb: preset.minKb,
    isSignature: preset.isSignature,
    requiresNameDate: preset.requiresNameDate,
    note: preset.note,
    rules: preset.rules,
    rejectionReasons: preset.rejectionReasons,
    faqs: preset.faqs,
  };
}