import { brand } from '../config/brand';

export const hi = {
  common: {
    appName: brand.nameHi,
    tagline: brand.taglineHi,
    city: 'दिल्ली',
    homeSampleFree: 'घर से सैंपल कलेक्शन',
    centrePickupFree: 'सेंटर जाने के लिए फ्री पिकअप और ड्रॉप',
    inClinicOnly: 'क्लिनिक डॉक्टर अपॉइंटमेंट', // needs translator review
    disclaimer: 'नतीजे केवल जानकारी के लिए हैं और डॉक्टर की सलाह की जगह नहीं लेते।', // needs translator review
    rupee: '₹',
    save: 'आप बचाते हैं',
    viewAll: 'सभी देखें',
    seeAll: 'सभी देखें',
    bookNow: 'बुक करें',
    addToCart: 'कार्ट में जोड़ें',
    tests: 'जांच',
    packages: 'पैकेज',
    doctors: 'डॉक्टर',
    loading: 'लोड हो रहा है...',
    retry: 'पुनः प्रयास करें',
    emptyTitle: 'यहाँ कुछ नहीं मिला',
    apply: 'लागू करें',
    clearAll: 'साफ़ करें',
    sortBy: 'क्रमबद्ध करें',
    filterBy: 'फ़िल्टर',
    close: 'बंद करें',
    details: 'विवरण',
    add: 'जोड़ें',
    added: 'जुड़ गया',
    track: 'ट्रैक',
    explore: 'एक्सप्लोर करें',
    comparing: 'तुलना कर रहे हैं',
    compare: 'तुलना करें',
    compare2: '2 पैकेजों की तुलना करें',
    compareNow: 'अभी तुलना करें',
    clearSelection: 'हटाएं',
    self: 'स्वयं',
    showLess: 'कम दिखाएं',
  },
  nav: {
    home: 'होम',
    care: 'केयर',
    journeys: 'जर्नी',
    records: 'रिकॉर्ड्स',
    profile: 'प्रोफ़ाइल',
  },
  home: {
    greeting: 'नमस्ते, {name}',
    locationLabel: 'दिल्ली • {pincode}',
    walletLabel: 'वॉलेट',
    walletTitle: `${brand.nameHi} केयर वॉलेट`,
    walletDesc: 'आप अपने केयर क्रेडिट का उपयोग योग्य हेल्थ चेकअप बुकिंग के साथ कर सकते हैं।',
    walletBalanceLabel: 'उपलब्ध बैलेंस',
    walletInviteCta: 'मित्रों को आमंत्रित करें',
    searchPlaceholderPrefix: 'खोजें',
    searchTerms: ['CBC', 'LFT', 'HbA1c', 'थायरॉयड', 'विटामिन डी'],
    searchOverlayTitle: 'जाँच और चेकअप खोजें',
    searchInputPlaceholder: 'CBC, LFT, HbA1c, थायरॉयड खोजें...',
    searchVoiceHint: 'वॉइस खोज तैयार है — CBC, LFT या HbA1c लिखकर देखें',
    searchRecentTitle: 'हाल की खोज',
    searchPopularTitle: 'प्रमुख खोज',
    searchPopularChips: ['CBC', 'LFT', 'HbA1c', 'थायरॉयड', 'विटामिन डी', 'फुल बॉडी पैकेज'],
    searchNoResults: 'कोई मिलती-जुलती जाँच या चेकअप नहीं मिला।',
    searchResultsTests: 'लैब जाँचें',
    searchResultsPackages: 'हेल्थ पैकेज',
    searchResultsDoctors: 'डॉक्टर', // needs translator review
    searchHints: [
      'खोजें "CBC"',
      'खोजें "LFT"',
      'खोजें "HbA1c"',
      'खोजें "थायरॉयड"',
      'खोजें "विटामिन डी"',
    ],
    qaTests: 'जाँच',
    qaPrescription: 'पर्चा',
    qaDoctors: 'डॉक्टर',
    qaHelp: 'मदद',
    heroSlides: [
      {
        title: 'घर पर ब्लड टेस्ट', // needs translator review
        desc: 'घर से सैंपल कलेक्शन। ऐप में रिपोर्ट।', // needs translator review
        action: 'जाँच बुक करें', // needs translator review
        chip: 'Rs 999+ पर मुफ्त होम कलेक्शन*', // needs translator review
        asset: 'hero-free-collection',
        tab: 'tests',
      },
      {
        title: 'फुल बॉडी चेकअप', // needs translator review
        desc: 'एक ही विज़िट में अपने स्वास्थ्य को समझें।', // needs translator review
        action: 'चेकअप देखें', // needs translator review
        badgeTemplate: '{pct}% तक की छूट', // needs translator review
        asset: 'pkg-fullbody',
        tab: 'packages',
      },
      {
        title: 'रिपोर्ट जिन्हें आप समझ सकें', // needs translator review
        desc: 'रिपोर्ट स्टोरी हर नतीजे को आसान भाषा में समझाती है।', // needs translator review
        action: 'जानें यह कैसे काम करता है', // needs translator review
        asset: 'hero-understand-reports',
        actionType: 'reportStory',
      },
      {
        title: 'क्या आपके पास पर्चा है?', // needs translator review
        desc: 'फ़ोटो या PDF अपलोड करें। हम जाँचें ढूँढेंगे।', // needs translator review
        action: 'पर्चा अपलोड करें', // needs translator review
        asset: 'hero-clinic-visit',
        actionType: 'uploadRx',
      },
      {
        title: 'पूरे परिवार की देखभाल', // needs translator review
        desc: 'माता-पिता, जीवनसाथी और बच्चों के लिए चेकअप।', // needs translator review
        action: 'प्लान देखें', // needs translator review
        asset: 'hero-dengue-season',
        tab: 'packages',
      },
    ],
    intentTiles: {
      bloodTests: 'ब्लड टेस्ट',
      specializedTests: 'विशेष जाँचें',
      fullBodyCheckup: 'फुल बॉडी चेकअप',
      upToOff: '{pct}% तक बचत',
    },
    rxCardTitle: 'डॉक्टर के पर्चे से जाँच बुक करें',
    rxCardBadge: 'नया',
    rxCardSub: 'पर्चे की फ़ोटो या PDF अपलोड करें, हमारी टीम सही जाँचें खोजेगी',
    homeLabCardTitle: 'घर पर लैब टेस्ट बुक करें',
    homeLabCardStrip: 'घर से सैंपल कलेक्शन', // needs translator review
    nextStepTitle: 'अगला कदम',
    collectorArrivesSlot: 'कलेक्टर {slot} आएगा',
    track: 'देखें',
    fastingTitle: 'खाली पेट गाइड',
    fastingDetail: 'रात 9 बजे के बाद भोजन नहीं। केवल सादा पानी ठीक है।',
    popularPackagesTitle: 'प्रमुख चेकअप', // needs translator review
    filterPopular: 'प्रमुख',
    filterFullBody: 'फुल बॉडी',
    filterWomen: 'महिला',
    filterFever: 'बुखार',
    filterDiabetes: 'डायबिटीज',
    filterHeart: 'हृदय',
    filterSeniors: 'वरिष्ठ जन',
    upToSavingsStrip: 'बंडल हेल्थ चेकअप पर {pct}% तक की छूट पाएं',
    testsCountPill: '{n} जाँच',
    knowMorePlus: 'और जानें +',
    reportTimeCompact: 'रिपोर्ट ~{h} घंटे',
    exclusiveOfferTag: 'विशेष ऑफर',
    bookNow: 'बुक करें', // needs translator review
    addedToCart: 'जुड़ गया',
    advisorBannerTitle: 'समझ नहीं आ रहा क्या बुक करें?', // needs translator review
    advisorBannerSub: 'स्वास्थ्य सलाहकार से बात करें। सुबह 7 से रात 10 बजे।', // needs translator review
    callNow: 'अभी कॉल करें', // needs translator review
    requestCall: 'कॉल का अनुरोध करें', // needs translator review
    chatWithUs: 'व्हाट्सएप चैट',
    promoSlides: [
      {
        badge: 'बंडल चेकअप', // needs translator review
        title: 'एक ही विज़िट में फुल बॉडी पैनल देखें', // needs translator review
        desc: 'ब्लड काउंट, शुगर, थायरॉयड, लिवर और किडनी की जाँच साथ में।', // needs translator review
        cta: 'पैकेज देखें',
        asset: 'hero-free-collection',
        targetTab: 'packages',
      },
      {
        badge: 'फुल बॉडी पैनल',
        title: 'बंडल पैकेज चुनें और {pct}% तक बचाएं',
        desc: 'रक्त, शुगर, थायरॉयड, लिवर और किडनी की जाँच एक ही विज़िट में।',
        cta: 'चेकअप तुलना करें',
        asset: 'pkg-fullbody',
        targetTab: 'packages',
        concern: 'General',
      },
      {
        badge: 'सुबह के स्लॉट',
        title: 'सुबह 6:00 बजे से फास्टिंग स्लॉट',
        desc: 'रात भर के उपवास वाली जाँचों के लिए सुबह की समय-सीमा उपलब्ध।',
        cta: 'ब्लड टेस्ट देखें',
        asset: 'scene-fasting',
        targetTab: 'tests',
      },
      {
        badge: 'क्लिनिक विज़िट',
        title: 'पंजीकृत विशेषज्ञों से परामर्श',
        desc: 'ग्रीन पार्क, साकेत, हौज़ खास और कैलाश कॉलोनी के पास क्लिनिक।',
        cta: 'डॉक्टर देखें',
        asset: 'hero-clinic-visit',
        targetTab: 'doctors',
      },
    ],
    shopByConcernTitle: 'स्वास्थ्य समस्या के अनुसार चुनें', // needs translator review
    shopByConcernSub: 'आप जैसा महसूस कर रहे हैं उससे शुरुआत करें।', // needs translator review
    carePlansTitle: 'आपके लिए केयर प्लान', // needs translator review
    carePlans: {
      womenTitle: 'महिला',
      womenSub: 'हार्मोन, आयरन और संपूर्ण स्वास्थ्य जाँच',
      menTitle: 'पुरुष',
      menSub: 'ऊर्जा, लिपिड और समग्र स्वास्थ्य पैनल',
      elderlyTitle: 'वरिष्ठ जन',
      elderlySub: 'वरिष्ठ स्वास्थ्य निगरानी और हड्डी जाँच',
      kidsTitle: 'बच्चे',
      kidsSub: 'विकास, विटामिन और पोषण पैनल',
    },
    bookByOrganTitle: 'अंग अनुसार जाँच बुक करें',
    organPanels: {
      heart: 'हृदय',
      liver: 'लिवर',
      kidney: 'किडनी',
      thyroid: 'थायरॉयड',
      joint: 'हड्डी और जोड़',
    },
    lifestyleTitle: 'जीवनशैली से जुड़ी चिंताएं',
    lifestyleItems: {
      alcoholLiver: 'खानपान और लिवर देखभाल',
      stressFatigue: 'तनाव और थकान',
      fitnessNutrition: 'सक्रिय फिटनेस जाँच',
      sedentaryHeart: 'बैठने की दिनचर्या और हृदय',
      irregularMeals: 'शुगर और भोजन संतुलन',
    },
    seasonalTitlePrefix: 'मौसमी स्वास्थ्य',
    seasonalTitleAccent: 'सतर्कता',
    seasonalSub: 'बदलते मौसम और कम ऊर्जा के लिए उपयोगी पैकेज',
    reportStoryTitle: 'रिपोर्ट स्टोरी',
    reportStorySubtitle: 'पार्टनर लैब की मानक सीमाओं के साथ हर आँकड़ा सरल शब्दों में समझाया गया।',
    reportStoryBadge: 'रिपोर्ट झलक',
    discover: 'जानें',
    behindReportTitle: 'आपकी रिपोर्ट के पीछे',
    behindReportSub: 'घर से पार्टनर लैब तक आपके सैंपल की सुरक्षित यात्रा',
    whyTrustTitle: `${brand.nameHi} पर भरोसा क्यों करें`,
    trustClaims: [
      {
        title: 'पार्टनर प्रयोगशालाएँ', // needs translator review
        desc: 'पार्टनर लैब में जाँच।', // needs translator review
      },
      {
        title: 'आपके ऐप में रिपोर्ट', // needs translator review
        desc: 'कभी भी रिपोर्ट और रुझान देखें।', // needs translator review
      },
      {
        title: 'सरल भाषा में रिपोर्ट स्टोरी', // needs translator review
        desc: 'हर आँकड़े का स्पष्ट अर्थ।', // needs translator review
      },
    ],
    trustFreeCollection: 'Rs 999+ पर मुफ्त होम कलेक्शन*', // needs translator review
    homeFooterFreeCollection: '*Rs 999 और उससे अधिक के ऑर्डर पर मुफ्त कलेक्शन। नियम लागू।', // needs translator review
    howCollectionTitle: 'कलेक्शन कैसे होता है',
    howCollectionSub: 'बुकिंग से रिपोर्ट तक चार आसान और शांत कदम',
    collectionSteps: [
      {
        title: 'जाँच या पैकेज बुक करें',
        desc: 'अपनी जाँचें चुनें और सुबह घर या सेंटर विज़िट का समय तय करें।',
      },
      {
        title: 'फ्लेबोटोमिस्ट घर आते हैं',
        desc: 'प्रशिक्षित कलेक्टर लगभग 5 मिनट में सुरक्षित रूप से सैंपल लेते हैं।',
      },
      {
        title: 'पार्टनर लैब में परीक्षण',
        desc: 'बारकोड किए गए सैंपल तापमान-नियंत्रित कंटेनर में लैब पहुँचते हैं।',
      },
      {
        title: 'रिपोर्ट और रिपोर्ट स्टोरी तैयार',
        desc: 'सरल व्याख्या के साथ आपकी रिपोर्ट रिकॉर्ड्स सेक्शन में उपलब्ध होती है।',
      },
    ],
    makeOwnPkgTitle: 'अपना खुद का पैकेज बनाएं',
    makeOwnPkgSub: 'केवल वही जाँचें चुनें जिनकी आपको आवश्यकता है',
    makeOwnPkgCta: 'अभी शुरू करें',
    referEarnTitle: 'रेफर करें और लाभ पाएं',
    referEarnSub: 'मित्रों और परिवार को स्पष्ट लैब जाँच व डॉक्टर परामर्श के लिए आमंत्रित करें।',
    referEarnCta: 'आमंत्रण भेजें',
    opinionTitle: 'आपकी राय महत्वपूर्ण है',
    opinionSub: 'बुकिंग और रिपोर्ट समझने के अनुभव को और बेहतर बनाने में हमारी मदद करें।',
    opinionCta: 'प्रतिक्रिया दें',
    doctorsTitle: 'क्लिनिक में विशेषज्ञ डॉक्टर',
    doctorsSub: 'मेट्रो स्टेशनों के पास दिल्ली के पंजीकृत डॉक्टर',
    consultationFee: 'परामर्श शुल्क',
    viewProfile: 'प्रोफ़ाइल देखें',
    metroPrefix: 'मेट्रो: {metro}',
    yrsExp: '{n} वर्ष अनुभव',
    lastViewedTitle: 'हाल ही में देखी गई जाँचें',
    featuredCheckups: 'खास चेकअप',
    seeAll: 'सभी देखें',
    added: 'जोड़ा गया',
    addToCart: 'जोड़ें',
    callToBookPill: 'कॉल कर बुक करें',
    helpMeChoosePill: 'चुनने में मदद करें', // needs translator review
    callToBookTitle: 'फ़ोन या चैट से आसानी से बुक करें',
    callToBookSub: 'सही जाँच चुनने या सुबह का स्लॉट तय करने के लिए हमारे दिल्ली केयर डेस्क से जुड़ें।',
    callToBookCallBtn: 'अभी कॉल करें',
    callToBookChatBtn: 'व्हाट्सएप पर चैट करें',
    callToBookCallbackBtn: 'कॉल-बैक का अनुरोध करें',
    knowYouBetterTitle: 'हमें अपने बारे में थोड़ा बताएं',
    knowYouBetterSub: 'मरीज़ की जानकारी एक बार दर्ज करें ताकि बुकिंग और रिपोर्ट व्यवस्थित रहें।',
    knowYouBetterName: 'पूरा नाम',
    knowYouBetterNamePlaceholder: 'पूरा नाम लिखें',
    knowYouBetterAge: 'आयु (5–99)',
    knowYouBetterAgePlaceholder: 'वर्ष',
    knowYouBetterGender: 'जेंडर',
    genderMale: 'पुरुष',
    genderFemale: 'महिला',
    genderOther: 'अन्य',
    knowYouBetterReferral: 'रेफ़रल कोड (वैकल्पिक)',
    knowYouBetterReferralPlaceholder: 'मित्र से मिला कोड लिखें',
    knowYouBetterSave: 'सदस्य सहेजें',
    knowYouBetterSkip: 'अभी छोड़ें',
    knowYouBetterAgeError: 'कृपया 5 से 99 के बीच की आयु दर्ज करें',
    searchClearRecent: 'साफ़ करें',
    searchClose: 'खोज बंद करें',
    organsSub: 'पार्टनर लैब द्वारा समर्थित लक्षित पैनल',
    carePlansSub: 'जीवन चरण के अनुसार चेकअप।', // needs translator review
    lifestyleSub: 'दैनिक दिनचर्या के अनुरूप विशेष स्वास्थ्य पैनल',
    lastViewedSub: 'जहाँ आपने छोड़ा था वहीं से शुरू करें',
    stepPrefix: 'चरण {n}',
    stagePrefix: 'चरण 0{n}',
    footerName: brand.nameHi,
    footerSub: brand.descriptorHi,
    footerTagline: brand.taglineHi,
    footerDisclaimer: 'नतीजे केवल जानकारी के लिए हैं और डॉक्टर की सलाह की जगह नहीं लेते।', // needs translator review
    footerAbout: `${brand.nameHi} के बारे में`,
    footerTests: 'जाँच',
    footerPackages: 'पैकेज',
    footerDoctors: 'डॉक्टर',
    footerMadeInDelhi: 'दिल्ली में बना',
  },
  care: {
    title: 'ब्लड टेस्ट',
    subtitle: 'दिल्ली लैब पार्टनर, होम सैंपल कलेक्शन के साथ',
    searchPlaceholderTests: 'टेस्ट खोजें',
    searchPlaceholderPackages: 'पैकेज खोजें',
    searchPlaceholderDoctors: 'डॉक्टर खोजें',
    shopByGoal: 'स्वास्थ्य लक्ष्य अनुसार चुनें',
    shopByCategory: 'श्रेणी अनुसार चुनें',
    all: 'सभी',
    fullBody: 'फुल बॉडी',
    women: 'महिला',
    men: 'पुरुष',
    seniors: 'वरिष्ठ जन',
    diabetes: 'डायबिटीज',
    heart: 'हृदय',
    thyroid: 'थायरॉइड',
    fever: 'बुखार',
    vitamins: 'विटामिन',
    kids: 'बच्चे',
    noFasting: 'उपवास नहीं',
    fastingRequired: 'उपवास',
    sameDay: 'उसी दिन',
    under1000Chip: '₹1,000 से कम',
    reportInHours: 'रिपोर्ट ~{h} घंटे',
    reportInDays: 'रिपोर्ट ~{d} दिन',
    labPartnerPrices: 'लैब पार्टनर दरें',
    freeDoorstep: 'घर से कलेक्शन',
    centreOnly: 'केवल लैब सेंटर पर',
    coversAreas: '{n} श्रेणियां',
    testsIncludedCount: '{n} टेस्ट',
    tapForDetails: 'पूरा विवरण देखने के लिए टैप करें',
    noTestsFound: 'आपकी खोज के अनुसार कोई टेस्ट नहीं मिला',
    noPackagesFound: 'आपकी खोज के अनुसार कोई पैकेज नहीं मिला',
    tryDifferentSearch: 'फ़िल्टर या खोज शब्द बदलकर देखें',
    sortFilter: 'क्रमबद्ध और फ़िल्टर',
    activeFilters: 'फ़िल्टर लागू',
    resultsForQuery: '“{query}” के नतीजे',
    parametersCount: '{n} पैरामीटर',
    singleTest: '1 जाँच',
    checkupsByGoal: 'लक्ष्य अनुसार चेकअप',
    specialties: 'विशेषज्ञता',
  },
  sort: {
    popular: 'चुनिंदा',
    priceLowHigh: 'कीमत: कम से ज्यादा',
    priceHighLow: 'कीमत: ज्यादा से कम',
    reportFastest: 'सबसे तेज़ रिपोर्ट',
    testsCount: 'सर्वाधिक टेस्ट शामिल',
    maxSavings: 'अधिकतम बचत',
    nameAsc: 'वर्णमाला (A-Z)',
  },
  filters: {
    forWhom: 'किसके लिए',
    fasting: 'उपवास',
    allFasting: 'सभी',
    fastingNeeded: 'उपवास आवश्यक',
    fastingOnly: 'उपवास आवश्यक',
    noFastingOnly: 'उपवास नहीं',
    fastingNotNeeded: 'उपवास नहीं',
    sampleType: 'सैंपल प्रकार',
    allSampleTypes: 'सभी',
    blood: 'रक्त',
    urine: 'मूत्र',
    stool: 'मल',
    reportTime: 'रिपोर्ट समय',
    allReportTimes: 'सभी',
    sameDay: 'उसी दिन',
    nextDay: 'अगले दिन',
    priceRange: 'कीमत',
    allPrices: 'सभी',
    under1000: '₹1,000 से कम',
    range1000to2500: '₹1,000 से 2,500',
    above2500: '₹2,500 से अधिक',
  },
  compare: {
    title: 'पैकेजों की तुलना',
    subtitle: 'पैकेजों की साथ-साथ तुलना',
    showDifferencesOnly: 'केवल अंतर दिखाएं',
    showAll: 'सभी विवरण दिखाएं',
    pickOneMore: 'तुलना के लिए एक और चुनें',
    compareBarAction: 'तुलना करें',
    clear: 'हटाएं',
    compareWithAnother: 'अन्य पैकेज से तुलना करें',
    selectSimilarToCompare: 'तुलना के लिए एक समान पैकेज चुनें',
    summarySection: 'संक्षिप्त विवरण',
    whoItIsFor: 'यह किसके लिए उपयुक्त है',
    preparation: 'तैयारी एवं निर्देश',
    healthAreas: 'कवर किए गए स्वास्थ्य क्षेत्र',
    testsIncluded: 'शामिल टेस्ट',
    inAllSelected: 'सभी चुने हुए पैकेजों में',
    onlyInPackage: 'केवल {name} में',
    noneExclusive: 'कोई नहीं (सभी टेस्ट समान हैं)',
    whichOneFits: 'आपके लिए कौन सा सही है?',
    pricesIncludeFreeHome: 'कीमतों में सभी सूचीबद्ध टेस्ट पैरामीटर शामिल हैं।',
    viewDetails: 'विवरण देखें',
    emptyTitle: 'तुलना के लिए पैकेज चुनें',
    emptySubtitle: 'पैरामीटर्स और कीमतों की पूर्ण तुलना देखने के लिए 2 या 3 पैकेज चुनें।',
    choosePackages: 'पैकेज चुनें',
    youSave: 'आप बचाते हैं ₹{amount}',
    price: 'कीमत',
    testsCount: 'टेस्टों की संख्या',
    reportTime: 'रिपोर्ट का समय',
    fasting: 'फास्टिंग आवश्यकता',
    sample: 'सैंपल का प्रकार',
    genderEveryone: 'सभी',
    genderWomen: 'महिलाएं',
    genderMen: 'पुरुष',
    ageKids: 'बच्चे',
    ageAdults: 'वयस्क',
    ageSeniors: 'वरिष्ठ नागरिक',
    remove: 'हटाएं',
    addToCart: 'कार्ट में जोड़ें',
    added: 'जोड़ा गया',
  },
  details: {
    back: 'वापस',
    includedParameters: 'शामिल पैरामीटर्स ({n})',
    whatToExpect: 'प्रक्रिया की जानकारी',
    step1Title: 'अपॉइंटमेंट बुक करें',
    step1Desc: '2 मिनट से कम में अपनी पसंद का समय चुनें',
    step2Title: 'कलेक्टर का आगमन',
    step2Desc: 'प्रशिक्षित कलेक्टर आपके पते पर पहुंचेगा',
    step3Title: 'सैंपल कलेक्शन',
    step3Desc: 'लगभग 5 मिनट में बिना किसी असुविधा के सैंपल लिया जाएगा',
    step4Title: 'आपकी रिपोर्ट',
    step4Desc: 'संदर्भ सीमाओं और सारांश के साथ रिपोर्ट तैयार',
    reportPreview: 'आपकी रिपोर्ट में क्या होगा',
    reportPreviewDesc: 'लैब पार्टनर मानों के साथ स्पष्ट संदर्भ सीमाएं',
    whoItSuits: 'किसके लिए उपयुक्त है',
    pairsWellWith: 'इनके साथ भी उपयोगी',
    faqs: 'अक्सर पूछे जाने वाले सवाल',
    consultDoctor: 'इन नतीजों पर चर्चा के लिए डॉक्टर',
    alsoCalled: 'अन्य नाम',
    popularBadge: 'चुनिंदा',
    whatItMeasures: 'यह टेस्ट क्या मापता है',
    howToPrepare: 'तैयारी के निर्देश',
    whatHappensAtCollection: 'आगे क्या होता है',
    labPartner: 'लैब पार्टनर',
    partnerLabDemo: 'पार्टनर लैब',
    goodToKnow: 'ध्यान रखने योग्य बात',
    oneTestDisclaimer: 'एक टेस्ट से किसी स्थिति की पुष्टि नहीं हो सकती। कृपया अपने नतीजों पर डॉक्टर से चर्चा करें।',
    peopleAlsoBook: 'लोग यह भी बुक करते हैं',
    packagesIncludingTest: 'पैकेज जिनमें यह टेस्ट शामिल है',
    noHiddenCharges: 'स्पष्ट दरें',
    homeCollectionFree: 'घर पर कलेक्शन',
    viewCart: 'कार्ट देखें',
    medicineTip: 'कोई भी दवा बदलने से पहले अपने डॉक्टर से पूछें।',
    backToTests: 'जाँच पर वापस जाएँ',
    backToPackages: 'पैकेज पर वापस जाएँ',
    carryIdHome: 'सैंपल सत्यापन के लिए सरकारी फोटो पहचान पत्र साथ रखें।',
    carryIdLab: 'लैब जाते समय सरकारी फोटो पहचान पत्र साथ रखें।',
    looseSleeveTip: 'ऐसी ढीली आस्तीन के कपड़े पहनें जो कोहनी के ऊपर आसानी से मुड़ सकें।',
    whoItSuits: 'किसके लिए उपयुक्त',
    priceIncludesAll: 'कीमत में सभी सूचीबद्ध जांचें शामिल हैं',
    allergensTestedCount: '{n} एलर्जी कारकों की जाँच',
    allergenTestedSingle: '1 एलर्जी कारक की जाँच',
    foodsTestedCount: '{n} खाद्य पदार्थों की जाँच',
    allergyAntihistamineNote: 'ब्लड IgE जाँच पर एंटीहिस्टामाइन (एलर्जी की दवाइयों) का असर नहीं होता।',
    allergySensitisationNote: 'नतीजे केवल संवेदनशीलता दिखाते हैं, किसी बीमारी का निदान नहीं; इनके बारे में डॉक्टर से सलाह लें।',
    foodIntoleranceGoodToKnow: 'यह 62 सामान्य खाद्य पदार्थों के प्रति IgG प्रतिक्रिया मापता है। नतीजे किसी असहिष्णुता या एलर्जी का निदान नहीं करते; कृपया डॉक्टर से सलाह लें।',
  },
  doctorProfile: {
    consultationFee: 'परामर्श शुल्क',
    experienceLabel: 'अनुभव', // needs translator review
    followUpLabel: 'फॉलो-अप', // needs translator review
    visitType: 'क्लिनिक परामर्श',
    tabAbout: 'परिचय',
    tabClinic: 'क्लिनिक',
    tabReviews: 'समीक्षाएं',
    registrationVerified: 'पंजीकरण सत्यापित', // needs translator review
    councilLine: 'राष्ट्रीय चिकित्सा आयोग या राज्य चिकित्सा परिषद के तहत पंजीकृत', // needs translator review
    yearsExp: 'वर्ष अनुभव',
    languagesSpoken: 'परामर्श भाषाएं',
    gender: 'जेंडर',
    whatToCarry: 'क्लिनिक जाते समय क्या साथ लाएं',
    carryReports: 'पुरानी लैब रिपोर्ट या हालिया टेस्ट रिकॉर्ड',
    carryPrescription: 'वर्तमान प्रिस्क्रिप्शन और दवाइयों की सूची',
    carryId: 'मान्य सरकारी फोटो पहचान पत्र',
    nearestMetro: 'नजदीकी मेट्रो',
    timings: 'परामर्श का समय',
    directions: 'दिशा-निर्देश', // needs translator review
    mapIllustration: 'क्लिनिक लोकेशन मैप',
    noReviewsTitle: 'अभी तक कोई समीक्षा नहीं',
    noReviewsDesc: 'इस डॉक्टर से परामर्श लेने और अपनी प्रतिक्रिया साझा करने वाले पहले व्यक्ति बनें।',
    selectDate: 'परामर्श की तारीख चुनें',
    selectSlot: 'समय स्लॉट चुनें',
    morningSlots: 'सुबह के स्लॉट',
    eveningSlots: 'शाम के स्लॉट',
    noEveningSlots: 'इस दिन शाम के स्लॉट उपलब्ध नहीं हैं',
    bookClinicVisit: 'विज़िट बुक करें', // needs translator review
    selectSlotPrompt: 'तारीख और समय स्लॉट चुनें',
    closedOnDay: 'इस दिन क्लिनिक बंद है',
    perConsultation: 'प्रति परामर्श',
    appointmentConfirmed: 'परामर्श कन्फर्म हो गया', // needs translator review
    appointmentConfirmedDesc: 'आपकी क्लिनिक विज़िट कन्फर्म हो गई है।', // needs translator review
    viewInJourneys: 'जर्नी में देखें',
    doctorNotFound: 'डॉक्टर नहीं मिले',
    doctorNotFoundDesc: 'यह डॉक्टर प्रोफ़ाइल उपलब्ध नहीं है या हटा दी गई है।',
    backToDoctors: 'डॉक्टर्स सूची पर लौटें',
    shareDoctorToast: 'डॉक्टर प्रोफ़ाइल लिंक कॉपी किया गया',
    attachPrescription: 'पर्चा संलग्न करें',
    attachPrescriptionSub: 'समीक्षा के लिए अपना पर्चा साझा करें',
    attachAction: 'संलग्न करें',
    bookingReviewTitle: 'बुकिंग समीक्षा',
    bookingReviewSubtitle: 'कन्फर्म करने से पहले विज़िट विवरण जांचें',
    continueToReview: 'समीक्षा के लिए आगे बढ़ें',
    confirmVisit: 'क्लिनिक विज़िट कन्फर्म करें',
    attachedReportLabel: 'संलग्न रिपोर्ट',
    attachedReportHint: 'डॉक्टर विज़िट के दौरान ये परिणाम देख सकते हैं',
    viewReport: 'देखें',
    reportSharedWithDoctor: '{doctor} के साथ रिपोर्ट साझा की गई',
    viewAppointment: 'अपॉइंटमेंट देखें',
    backToReport: 'रिपोर्ट पर वापस जाएं',
    appointmentSummary: 'विज़िट सारांश',
    doctorLabel: 'डॉक्टर',
    clinicLabel: 'क्लिनिक',
    slotLabel: 'समय स्लॉट',
    patientLabel: 'मरीज़',
    bookingIdLabel: 'बुकिंग आईडी',
    done: 'पूर्ण',
  },
  setup: {
    title: `${brand.nameHi} प्रोटोटाइप सेटअप`,
    subtitle: 'डेटा सर्विस और सत्यापन',
    checkNotice: 'बाइबिल S01 सत्यापन चेकलिस्ट',
    totalTests: 'कुल टेस्ट कैटलॉग',
    totalPackages: 'हेल्थ पैकेज',
    totalDoctors: 'क्लिनिक डॉक्टर्स',
    expected: 'लक्ष्य',
    actual: 'लोड हुए',
    allPassed: 'सभी संख्याएं सफलतापूर्वक सत्यापित (134 / 30 / 6)',
    statusReady: 'डेटा सेवा सक्रिय है',
  },
  onboarding: {
    slides: [
      {
        title: 'मिनटों में बुक करें',
        desc: 'जाँच और डॉक्टर की मुलाक़ात, एक ही जगह।',
      },
      {
        title: 'हर नतीजा समझें',
        desc: 'हर आँकड़े के लिए सरल शब्द।',
      },
      {
        title: 'जाँच से आगे तक साथ',
        desc: 'जाँच, रिपोर्ट और डॉक्टर, एक ही धारा में।',
      },
    ],
  },
  assets: {
    // Brand (3)
    brand_logo_mark: `${brand.nameHi} लोगो मार्क`,
    brand_app_icon: `${brand.nameHi} एप्लिकेशन आइकन`,
    brand_splash_bg: `${brand.nameHi} स्वागत पृष्ठभूमि`,
    // Onboarding (3)
    onboarding_1_book: 'मिनटों में बुक करें — जाँच और डॉक्टर की मुलाक़ात, एक ही जगह।',
    onboarding_2_doorstep: 'हर नतीजा समझें — हर आँकड़े के लिए सरल शब्द।',
    onboarding_3_report: 'जाँच से आगे तक साथ — जाँच, रिपोर्ट और डॉक्टर, एक ही धारा में।',
    // Hero (4)
    hero_free_collection: 'दिल्ली भर में घर से सैंपल कलेक्शन',
    hero_understand_reports: 'अपनी स्वास्थ्य रिपोर्ट आसानी से समझें',
    hero_clinic_visit: 'क्लिनिक में पंजीकृत डॉक्टर अपॉइंटमेंट बुक करें',
    hero_dengue_season: 'मौसमी बुखार और डेंगू सुरक्षा जांच',
    // Category (11)
    cat_heart: 'हृदय एवं लिपिड स्वास्थ्य जांच',
    cat_diabetes: 'ब्लड शुगर और डायबिटीज जांच',
    cat_thyroid: 'थायरॉइड हार्मोनल प्रोफाइल',
    cat_liver: 'लिवर फंक्शन और हेपेटिक पैनल',
    cat_kidney: 'किडनी और रीनल प्रोफाइल',
    cat_vitamins: 'आवश्यक विटामिन और खनिज स्तर',
    cat_women: 'महिला स्वास्थ्य और हार्मोन पैनल',
    cat_men: 'पुरुष स्वास्थ्य और जीवन शक्ति जांच',
    cat_kids: 'बाल स्वास्थ्य और टीकाकरण जांच',
    cat_seniors: 'वरिष्ठ नागरिक स्वास्थ्य प्रोफाइल',
    cat_fever: 'बुखार संक्रमण और वायरल पैनल',
    // Trust (4)
    trust_home: 'घर से कलेक्शन और लैब विज़िट',
    trust_lab: 'पार्टनर डायग्नोस्टिक प्रयोगशालाएं',
    trust_report: 'सटीक उसी दिन रिपोर्ट',
    trust_clinic: 'पंजीकृत दिल्ली क्लिनिक नेटवर्क',
    // Step (4)
    step_book: 'चरण 1: टेस्ट चुनें और समय निर्धारित करें',
    step_collector: 'चरण 2: फ्लेबोटोमिस्ट कलेक्शन के लिए आते हैं',
    step_sample: 'चरण 3: सुरक्षित और सहज सैंपल संग्रह',
    step_report: 'चरण 4: स्पष्ट रिपोर्ट प्राप्त करें',
    // States (7)
    state_empty_search: 'कोई टेस्ट या पैकेज परिणाम नहीं मिला',
    state_empty_orders: 'अभी कुछ प्रक्रिया में नहीं है।',
    state_empty_reports: 'आपकी रिपोर्ट यहाँ दिखेंगी।',
    state_empty_cart: 'अभी यहाँ कुछ नहीं है।', // needs translator review
    state_offline: 'इंटरनेट कनेक्शन उपलब्ध नहीं है',
    success_booked: 'होम कलेक्शन सफलतापूर्वक बुक हो गया',
    success_appointment: 'डॉक्टर अपॉइंटमेंट कन्फर्म हो गई',
    // Package (8)
    pkg_basic: 'बेसिक हेल्थ चेकअप पैकेज',
    pkg_fullbody: 'विस्तृत फुल बॉडी चेकअप',
    pkg_women: 'महिला संपूर्ण स्वास्थ्य पैकेज',
    pkg_men: 'पुरुष स्वास्थ्य एवं वेलनेस पैकेज',
    pkg_diabetes: 'संपूर्ण डायबिटीज निगरानी पैकेज',
    pkg_heart: 'एडवांस्ड हार्ट केयर स्क्रीनिंग पैकेज',
    pkg_thyroid: 'टोटल थायरॉइड केयर चेकअप',
    pkg_senior: 'वरिष्ठ नागरिक समग्र स्वास्थ्य पैकेज',
    // Scene (5)
    scene_sample_transit: 'तापमान नियंत्रित सैंपल परिवहन',
    scene_lab_processing: 'स्वचालित सटीक लैब विश्लेषक',
    scene_report_ready: 'आपकी लैब रिपोर्ट तैयार',
    scene_centre_pickup: 'पार्टनर लैब केंद्र के लिए परिवहन',
    scene_fasting: 'उपवास (Fasting) तैयारी दिशानिर्देश',
    // Avatar (7)
    doc_anita: 'डॉ. अनीता देसाई प्रोफाइल',
    doc_rohan: 'डॉ. रोहन कपूर प्रोफाइल',
    doc_sunita: 'डॉ. सुनीता राव प्रोफाइल',
    doc_arjun: 'डॉ. अर्जुन मेहता प्रोफाइल',
    doc_neha: 'डॉ. नेहा शर्मा प्रोफाइल',
    doc_vikram: 'डॉ. विक्रम जोशी प्रोफाइल',
    collector: 'प्रशिक्षित फ्लेबोटोमिस्ट',
    // Specialty (6)
    spec_general: 'जनरल मेडिसिन विशेषज्ञ',
    spec_endocrine: 'एंडोक्रिनोलॉजी एवं डायबिटीज विशेषज्ञ',
    spec_gynae: 'स्त्री रोग विशेषज्ञ',
    spec_paeds: 'बाल रोग विशेषज्ञ',
    spec_derma: 'त्वचा रोग विशेषज्ञ',
    spec_ortho: 'हड्डी रोग विशेषज्ञ',
    // Pattern (1)
    pattern_soft: 'सॉफ्ट ज्यामितीय पृष्ठभूमि पैटर्न',
    // Textures & Patterns (E1)
    texture_grain: 'सूक्ष्म ग्रेन बनावट ओवरले',
    texture_paper: 'वार्म क्रीम पेपर बनावट',
    pattern_jaali: 'पारंपरिक ज्यामितीय जाली पैटर्न',
    pattern_dots: 'ब्लॉक प्रिंट डॉट्स डिवाइडर',
    divider_wave: 'सॉफ्ट औरोरा वेव डिवाइडर',
    seal_lab: 'पार्टनर प्रयोगशाला सील',
  },
  payment: {
    contactingBank: 'आपके बैंक से संपर्क कर रहे हैं',
    confirmingPayment: 'आपके भुगतान की पुष्टि हो रही है',
    bookingSlot: 'आपका स्लॉट बुक किया जा रहा है',
    takingLonger: 'सामान्य से अधिक समय लग रहा है? हमें कॉल करें',
    encryptedCheckout: 'सुरक्षित स्वास्थ्य सेवा चेकआउट',
    keepWindowOpen: 'कृपया इस विंडो को खुला रखें जब तक हम आपका दिल्ली लैब स्लॉट बुक कर रहे हैं।',
  },
  upload: {
    title: 'पर्चा अपलोड करें',
    uploadAgainTitle: 'पर्चा फिर से अपलोड करें',
    stepProgress: 'चरण {current} / {total}',
    step1Short: 'स्रोत',
    step2Short: 'जाँच',
    step3Short: 'सहमति',
    step4Short: 'सबमिट',
    step1Title: 'स्रोत चुनें',
    step1Desc: 'फ़ोटो लें या अपने फ़ोन से फ़ाइल चुनें',
    sourceCamera: 'फ़ोटो लें',
    sourceCameraSub: 'कैमरे से पर्चे की साफ़ फ़ोटो लें',
    sourceGallery: 'गैलरी से चुनें',
    sourceGallerySub: 'फ़ोन से JPG या PNG फ़ोटो चुनें',
    sourcePdf: 'PDF फ़ाइल चुनें',
    sourcePdfSub: 'डिजिटल पर्चा या क्लिनिक की पर्ची संलग्न करें',
    step2Title: 'पेज जाँचें',
    step2Desc: 'अधिकतम 5 पेज देखें और आवश्यकतानुसार नोट जोड़ें',
    pageLabel: 'पेज {n}',
    addMoreFiles: 'एक और पेज जोड़ें',
    shortCamera: 'कैमरा',
    shortGallery: 'गैलरी',
    maxFilesReached: 'अधिकतम 5 पेज जोड़े जा चुके हैं',
    notesPlaceholder: 'केयर टीम के लिए कोई नोट या डॉक्टर का नाम लिखें...',
    notesLabel: 'वैकल्पिक नोट',
    step3Title: 'मरीज़ और सहमति',
    step3Desc: 'चुनें कि यह पर्चा किसके लिए है',
    patientLabel: 'मरीज़ चुनें',
    consentText: `मैं ${brand.nameHi} केयर टीम के साथ यह पर्चा साझा करने की सहमति देता हूँ ताकि वे जाँचें ढूँढ सकें।`,
    consentRequired: 'आगे बढ़ने के लिए सहमति आवश्यक है',
    step4Title: 'पर्चा भेजा जा रहा है',
    step4Desc: 'केयर टीम को सुरक्षित रूप से भेजा जा रहा है',
    confirmedTitle: 'पर्चा मिल गया',
    confirmedDesc: 'हमारी केयर टीम जल्द आपको कॉल करेगी।',
    submissionConfirmed: 'प्राप्त',
    prescriptionReceived: 'पर्चा मिल गया',
    careTeamCallShortly: 'हमारी केयर टीम जल्द आपको कॉल करेगी।',
    referenceLabel: 'संदर्भ',
    patientSummaryLabel: 'मरीज़',
    pagesLabel: 'पेज',
    pagesAttachedCount: '{count} पेज संलग्न',
    statusLabel: 'स्थिति',
    privacyNote: 'आपकी फ़ाइलें केवल आप और केयर टीम देख सकती है। आप इन्हें कभी भी हटा सकते हैं।',
    viewStatus: 'स्थिति देखें',
    trackInJourneys: 'जर्नी में ट्रैक करें',
    uploadPrescriptionCta: 'पर्चा अपलोड करें',
    haveRxLink: 'पर्चा है? यहाँ अपलोड करें',
    done: 'संपन्न',
    next: 'आगे बढ़ें',
    back: 'पीछे जाएँ',
    submit: 'पर्चा सबमिट करें',
    remove: 'हटाएँ',
    errorTitle: 'अपलोड पूरा नहीं हो सका',
    errorDesc: 'कृपया इंटरनेट कनेक्शन जाँचें और फिर से प्रयास करें',
    retry: 'फिर से प्रयास करें',
    offlineTitle: 'ऑफ़लाइन मोड',
    offlineDesc: 'फ़ाइल अपलोड करने के लिए इंटरनेट से जुड़ें',
    uploadOldReportTitle: 'पुरानी रिपोर्ट अपलोड करें',
    uploadOldReportDesc: 'पिछली लैब रिपोर्ट को अपनी स्वास्थ्य फ़ाइल में सुरक्षित रखें',
    reportTitleLabel: 'रिपोर्ट का शीर्षक',
    reportTitlePlaceholder: 'उदा. वार्षिक ब्लड टेस्ट 2025',
    reportDateLabel: 'रिपोर्ट की तारीख',
    uploadedByYou: 'आपके द्वारा अपलोड',
    noAutoReading: 'डॉक्टर की समीक्षा के लिए सुरक्षित। कोई स्वचालित रीडिंग नहीं।',
    selectReportFile: 'रिपोर्ट PDF या फ़ोटो चुनें',
    submitReport: 'रिपोर्ट सहेजें',
    reportSavedSuccess: 'रिपोर्ट आपके रिकॉर्ड्स में सहेज ली गई है',
    addRecords: 'रिकॉर्ड्स जोड़ें',
    chooseRecordType: 'रिकॉर्ड प्रकार चुनें',
    uploadPrescriptionChoice: 'पर्चा अपलोड करें',
    uploadPrescriptionChoiceSub: 'अपना पर्चा साझा करें ताकि हमारी टीम उसमें लिखी जाँचें ढूँढ सके',
    uploadOldReportChoice: 'पुरानी रिपोर्ट',
    uploadOldReportChoiceSub: 'पुरानी लैब रिपोर्ट रिकॉर्ड्स में सहेजें',
    cancel: 'रद्द करें',
  },
  myUploads: {
    title: 'मेरे अपलोड्स',
    emptyTitle: 'कोई अपलोड नहीं है',
    emptyDesc: 'आपके द्वारा अपलोड किए गए पर्चे और रिपोर्ट यहाँ स्थिति अपडेट के साथ दिखेंगे',
    statusReceived: 'प्राप्त',
    statusUnderReview: 'समीक्षा में',
    statusTestsSuggested: 'जाँचें मिलीं',
    statusBooked: 'बुक हुई',
    deleteUpload: 'अपलोड हटाएँ',
    confirmDelete: 'क्या आप वाकई इसे हटाना चाहते हैं? यह स्थायी रूप से हट जाएगा।',
    cancel: 'रद्द करें',
    delete: 'हटाएँ',
    viewInJourneys: 'जर्नी में देखें',
    uploadedFiles: '{count} पेज संलग्न',
  },
  rxStatus: {
    received: 'प्राप्त',
    reviewing: 'समीक्षा में',
    testsFound: 'जाँचें मिलीं',
    needsClearerPhoto: 'साफ़ फ़ोटो चाहिए',
    booked: 'बुक हुई',
    closed: 'बंद',
  },
  prescriptionDetail: {
    notFoundTitle: 'पर्चा नहीं मिला',
    rxHeaderLabel: 'पर्चा {id}',
    doctorPrescription: 'डॉक्टर का पर्चा',
    notePrefix: 'नोट:',
    uploadedPagesTitle: 'अपलोड किए गए पेज',
    pageSingular: 'पेज',
    pagePlural: 'पेज',
    pageItemLabel: 'पेज {n}',
    viewPage: 'देखें',
    timelineHeading: 'प्रगति',
    timelineReceivedSub: 'पर्चा प्राप्त हुआ',
    timelineReviewingSub: 'केयर टीम लिखी जाँचें पढ़ रही है',
    timelineFoundSub: 'आपके पर्चे की जाँचें समीक्षा के लिए तैयार हैं',
    timelineBookedSub: 'इस पर्चे के साथ ऑर्डर बुक हुआ',
    receivedBody: 'हमें आपका पर्चा मिल गया है। हमारी केयर टीम जल्द ही इसे पढ़ना शुरू करेगी।',
    reviewingBody: 'हमारी केयर टीम आपका पर्चा पढ़ रही है।',
    defaultClarityReason: 'पर्चे का कुछ हिस्सा धुंधला है।',
    uploadAgain: 'फिर से अपलोड करें',
    closedBody: 'यह अनुरोध बंद कर दिया गया है।',
    bookedBody: 'इस पर्चे की जाँचें बुक हो चुकी हैं।',
    trackOrder: 'ऑर्डर ट्रैक करें',
    testsInRxTitle: 'आपके पर्चे में लिखी जाँचें',
    prescribedByLine: '{doctor} द्वारा {date} को लिखा गया',
    toConfirmTitle: 'पुष्टि के लिए',
    teamWillConfirm: 'हमारी टीम आपसे इसकी पुष्टि करेगी।',
    selectedTotalLabel: 'चुनी हुई राशि',
    addToCart: 'कार्ट में जोड़ें',
    viewTests: 'जाँचें देखें',
    testsFoundHeadline: 'जाँचें मिलीं',
    needsClearerHeadline: 'साफ़ फ़ोटो चाहिए',
    testsFoundEta: 'जाँचें देखें और कार्ट में जोड़ें',
    receivedEta: 'हमारी केयर टीम जल्द आपको कॉल करेगी।',
    clinicHeaderPreview: 'क्लिनिक परामर्श पर्चा',
    attachExistingRx: 'अपना अपलोड किया पर्चा जोड़ें',
  },
  location: {
    locationChip: 'दिल्ली - {pincode}',
    sheetTitle: 'दिल्ली सेवा क्षेत्र',
    sheetDesc: 'दिल्ली के सेवा योग्य पिनकोड पर घर से सैंपल कलेक्शन उपलब्ध है',
    checkPincodeLabel: 'दिल्ली पिनकोड जांचें',
    checkPincodePlaceholder: '6 अंकों का दिल्ली पिनकोड दर्ज करें',
    checkBtn: 'जांचें',
    serviceable: 'घर से कलेक्शन के लिए उपलब्ध',
    availableInPincode: '{pincode} में होम कलेक्शन उपलब्ध है', // needs translator review
    freeOn999Plus: 'Rs 999+ पर मुफ्त', // needs translator review
    notServiceable: 'यह पिनकोड अभी डोरस्टेप कलेक्शन के लिए उपलब्ध नहीं है',
    savedAddresses: 'सहेजे गए दिल्ली पते',
    currentLocation: 'वर्तमान पता',
    homeAddress: 'ग्रीन पार्क, नई दिल्ली 110016',
    serviceablePincodesTitle: 'सभी उपलब्ध दिल्ली पिनकोड',
    freeDoorstepNote: 'सभी सूचीबद्ध पिनकोडों पर सुबह के समय सैंपल कलेक्शन उपलब्ध है।',
    close: 'बंद करें',
  },
  groups: {
    all: 'सभी',
    'blood-heart': 'रक्त एवं हृदय',
    'sugar-thyroid-hormones': 'शुगर, थायराइड एवं हार्मोन',
    'vitamins-minerals': 'विटामिन्स एवं खनिज',
    'organs': 'लिवर, किडनी एवं पाचन',
    'infections-immunity': 'संक्रमण एवं रोग प्रतिरोधक क्षमता',
    'women-men': 'महिला एवं पुरुष स्वास्थ्य',
    'more': 'हड्डी, कैंसर मार्कर एवं अन्य',
  },
  categories: {
    'Haematology': 'रुधिर विज्ञान (हेमेटोलॉजी)',
    'Anaemia & Iron': 'एनीमिया एवं आयरन',
    'Coagulation': 'रक्त जमाव (कोएगुलेशन)',
    'Heart & Lipids': 'हृदय एवं लिपिड्स',
    'Diabetes': 'मधुमेह / शुगर',
    'Thyroid': 'थायराइड',
    'Hormones & Fertility': 'हार्मोन एवं प्रजनन',
    'Vitamins': 'विटामिन्स',
    'Minerals & Electrolytes': 'खनिज एवं इलेक्ट्रोलाइट्स',
    'Liver': 'लिवर',
    'Kidney': 'किडनी',
    'Digestive & Pancreas': 'पाचन एवं अग्न्याशय',
    'Fever & Infections': 'बुखार एवं संक्रमण',
    'Hepatitis & Screening': 'हेपेटाइटिस एवं स्क्रीनिंग',
    'Autoimmune': 'ऑटोइम्यून',
    'Allergy': 'एलर्जी',
    "Women's Health": 'महिला स्वास्थ्य',
    "Men's Health": 'पुरुष स्वास्थ्य',
    'Bone & Joint': 'हड्डी एवं जोड़',
    'Cancer Markers': 'कैंसर मार्कर',
    'Urine & Stool': 'मूत्र एवं मल जांच',
  },
  forSelector: {
    title: 'के लिए',
    everyone: 'सभी के लिए',
    women: 'महिलाएं',
    men: 'पुरुष',
    kids: 'बच्चे',
    seniors: 'वरिष्ठ नागरिक',
    forWomen: 'महिलाओं के लिए',
    forMen: 'पुरुषों के लिए',
    suitableForEveryone: 'सभी के लिए उपयुक्त',
    allInGroup: 'ग्रुप में सभी',
    related: 'संबंधित',
  },
  patientCheck: {
    title: 'मरीज़ उपयुक्तता जांच',
    messageWomen: 'यह टेस्ट आमतौर पर महिलाओं के लिए किया जाता है। क्या आप जारी रखना चाहते हैं?',
    messageMen: 'यह टेस्ट आमतौर पर पुरुषों के लिए किया जाता है। क्या आप जारी रखना चाहते हैं?',
    chooseAnother: 'कोई अन्य टेस्ट चुनें',
    continue: 'जारी रखें',
  },
  exploreMore: {
    moreInCategory: '{category} में अन्य टेस्ट',
    packagesIncludingThis: 'पैकेजेस जिनमें यह टेस्ट शामिल है',
    relatedTests: 'संबंधित टेस्ट्स',
    exploreCategories: 'श्रेणियां देखें',
    otherWaysWeCanHelp: 'अन्य तरीके जिनसे हम मदद कर सकते हैं',
    uploadPrescription: 'प्रिस्क्रिप्शन अपलोड करें',
    uploadPrescriptionDesc: 'डॉक्टर का पर्चा साझा करें, हम आपके टेस्ट व्यवस्थित करेंगे',
    talkToUs: 'हमसे संपर्क करें',
    talkToUsDesc: 'टेस्ट चुनने में सहायता चाहिए? हमारी टीम से बात करें',
    doctorsForThisArea: 'इस क्षेत्र के डॉक्टर',
    doctorsForThisAreaDesc: 'साउथ दिल्ली में क्लिनिक विशेषज्ञों से परामर्श लें',
    similarPackages: 'समान पैकेजेस',
    addSingleTests: 'अलग से टेस्ट जोड़ें',
    shopForSomeoneElse: 'अपनों के लिए स्वास्थ्य पैकेज',
    women: 'महिलाएं',
    womenSub: 'महिला स्वास्थ्य प्रोफाइल',
    men: 'पुरुष',
    menSub: 'पुरुष स्वास्थ्य प्रोफाइल',
    seniors: 'वरिष्ठ नागरिक',
    seniorsSub: 'बुजुर्गों की देखभाल प्रोफाइल',
    kids: 'बच्चे',
    kidsSub: 'बाल विकास एवं विटामिन्स',
    otherDoctorsInSpecialty: '{specialty} में अन्य डॉक्टर',
    doctorsNearMetro: '{metro} के पास डॉक्टर',
    exploreRelatedTests: 'संबंधित जांच देखें',
    exploreRelatedTestsDesc: 'इस विशेषज्ञता से जुड़े प्रासंगिक डायग्नोस्टिक क्षेत्र',
    packagesAlsoCompare: 'अन्य पैकेजेस जिनकी तुलना कर सकते हैं',
    addMoreTests: 'अन्य टेस्ट जोड़ें',
    packagesIncludeCartItems: 'पैकेजेस जिनमें आपकी कार्ट के टेस्ट शामिल हैं',
    bundleSavings: 'पैकेज के साथ ₹{amount} की बचत',
    whileYouWait: 'इंतजार के दौरान',
    howHomeCollectionWorks: 'होम सैंपल कलेक्शन कैसे काम करता है',
    howHomeCollectionWorksDesc: 'प्रशिक्षित कर्मी सीलबंद किट के साथ आपके सुबह के समय पर पहुंचेंगे।',
    fastingBuddy: 'खाली पेट गाइड',
    fastingBuddyDesc: 'आपकी बुकिंग में फास्टिंग टेस्ट शामिल हैं। कृपया जांच से 10-12 घंटे पहले केवल पानी पिएं।',
    fastingActive: 'फास्टिंग निर्देश सक्रिय',
    discussWithDoctor: 'डॉक्टर से अपनी रिपोर्ट पर चर्चा करें',
    discussWithDoctorDesc: 'अपनी लैब रिपोर्ट पर दिल्ली के अनुभवी इन-क्लिनिक डॉक्टरों से परामर्श करें',
    seeAll: 'सभी देखें',
    testsCount: '{count} टेस्ट्स',
    reportReadyHours: '{h} घंटे में रिपोर्ट',
    freeHomeCollection: 'घर से कलेक्शन',
    centreVisit: 'सेंटर विजिट',
    saveAmount: '₹{amount} की बचत',
    includesCount: '{count} टेस्ट शामिल',
    quickAdd: 'जोड़ें',
    added: 'जुड़ गया',
    callHelpline: 'हेल्पलाइन: 011-4000-2000',
    close: 'बंद करें',
  },
  overlays: {
    language: {
      title: 'भाषा चुनें',
      desc: 'जांच और रिपोर्ट के लिए अपनी पसंदीदा भाषा चुनें',
      en: 'English',
      hi: 'हिंदी',
      save: 'सुरक्षित करें और जारी रखें',
      freeLineShort: 'Rs 999+ पर मुफ्त होम कलेक्शन', // needs translator review
    },
    locationPriming: {
      title: 'अपने नजदीकी लैब और क्लिनिक खोजें',
      desc: `${brand.nameHi} दिल्ली के सेवा-योग्य पिनकोड पर सुबह होम सैंपल कलेक्शन प्रदान करता है।`,
      allow: 'लोकेशन अनुमति दें',
      notNow: 'अभी नहीं',
    },
    notificationPriming: {
      title: 'सैंपल और रिपोर्ट अपडेट प्राप्त करें',
      desc: 'सैंपल लेने वाले के आने का समय, लैब प्रोसेसिंग और रिपोर्ट डिलीवरी की सूचनाएं पाएं।',
      allow: 'नोटिफिकेशन चालू करें',
      notNow: 'अभी नहीं',
    },
    pincodeResult: {
      title: 'सेवा क्षेत्र जांच',
      serviceable: 'घर से कलेक्शन के लिए उपलब्ध',
      notServiceable: 'जल्द ही आपके क्षेत्र में उपलब्ध होगा',
      notServiceableDesc: 'हम वर्तमान में दक्षिण दिल्ली के पिनकोड पर सुबह की सेवाएं प्रदान करते हैं। जब हम आपके क्षेत्र में आएंगे तो सूचित करने के लिए अपना मोबाइल नंबर दर्ज करें।',
      phonePlaceholder: '10 अंकों का मोबाइल नंबर दर्ज करें',
      notifyMe: 'मुझे सूचित करें',
      notifiedSuccess: 'धन्यवाद। जब आपके क्षेत्र में सेवा शुरू होगी हम आपको सूचित करेंगे।',
      close: 'बंद करें',
    },
    addToCartToast: {
      itemAdded: '{name} कार्ट में जोड़ा गया',
      undo: 'वापस लें',
    },
    fastingConflict: {
      title: 'टेस्ट के लिए उपवास संबंधी निर्देश',
      desc: 'आपकी कार्ट में निम्नलिखित टेस्ट के लिए 10-12 घंटे का उपवास आवश्यक है:',
      morningSlotRecommendation: 'आरामदायक सैंपल कलेक्शन के लिए हम सुबह 06:00 से 09:00 बजे के बीच का स्लॉट चुनने की सलाह देते हैं।',
      pickMorningSlot: 'सुबह का स्लॉट चुनें',
      keepMySlot: 'यही स्लॉट रखें',
    },
    paymentFailed: {
      title: 'भुगतान पूरा नहीं हो सका',
      desc: 'आपकी कार्ट और निर्धारित स्लॉट सुरक्षित हैं। आपके खाते से कोई राशि नहीं कटी है। आप पुनः प्रयास कर सकते हैं, सैंपल कलेक्शन पर भुगतान कर सकते हैं, या हमारी टीम से संपर्क कर सकते हैं।',
      retry: 'पुनः प्रयास करें',
      payLater: 'कलेक्शन पर भुगतान करें',
      callUs: 'हेल्पलाइन: 011-4000-2000',
    },
    bookingSuccess: {
      title: 'बुकिंग कन्फर्म हो गई',
      whatHappensNext: 'आगे क्या होगा',
      step1: 'आपके सुबह के स्लॉट के लिए फ्लेबोटोमिस्ट इमरान नियुक्त',
      step2: 'सील बंद किट के साथ सैंपल कलेक्शन',
      step3: '12-24 घंटे के अंदर रिपोर्ट तैयार',
      trackOrder: 'केयर फ़्लो में ट्रैक करें',
      viewBooking: 'बुकिंग विवरण देखें',
    },
    collectorArrivingBanner: {
      title: 'फ्लेबोटोमिस्ट आ रहे हैं',
      message: 'इमरान आपके पते पर पहुंच रहे हैं। सत्यापन ओटीपी: 4829',
    },
    reportReadyBanner: {
      title: 'रिपोर्ट तैयार है',
      message: 'आपकी रिपोर्ट स्टोरी देखने के लिए तैयार है',
      view: 'रिपोर्ट देखें',
    },
    followUpCard: {
      title: 'डॉक्टर फॉलो-अप',
      heading: 'आपके डॉक्टर ने इस टेस्ट का सुझाव दिया था',
      desc: 'आपकी आवधिक स्वास्थ्य समीक्षा के लिए डॉ. अनीता वर्मा द्वारा अनुशंसित',
      testName: 'HbA1c (ग्लाइकेटेड हीमोग्लोबिन)',
      viewDetails: 'टेस्ट विवरण देखें',
    },
    whatsAppOptIn: {
      title: 'व्हाट्सएप पर अपडेट पाएं',
      desc: 'फ्लेबोटोमिस्ट आगमन अपडेट, सैंपल ट्रैकिंग और लैब रिपोर्ट सीधे व्हाट्सएप पर प्राप्त करें।',
      stopLine: 'आप कभी भी इसे रोक सकते हैं।',
      turnOn: 'व्हाट्सएप अपडेट चालू करें',
      notNow: 'अभी नहीं',
    },
    rateUs: {
      title: 'आपका अनुभव कैसा रहा?',
      question: 'अपनी रिपोर्ट स्टोरी को समझना कितना आसान था?',
      submit: 'प्रतिक्रिया भेजें',
      thankYou: 'आपकी प्रतिक्रिया के लिए धन्यवाद।',
      close: 'बंद करें',
    },
    callBack: {
      title: 'कॉल-बैक का अनुरोध करें',
      desc: 'हमारे दिल्ली केयर कोऑर्डिनेटर आपके सवालों के जवाब देने या टेस्ट चयन में मदद के लिए कॉल करेंगे।',
      nameLabel: 'पूरा नाम',
      phoneLabel: 'फ़ोन नंबर (10 अंक)',
      windowLabel: 'पसंदीदा समय',
      morning: 'सुबह (8 AM - 12 PM)',
      afternoon: 'दोपहर (12 PM - 4 PM)',
      evening: 'शाम (4 PM - 8 PM)',
      submit: 'कॉल-बैक का अनुरोध करें',
      submittedTitle: 'कॉल-बैक अनुरोध प्राप्त हुआ',
      submittedDesc: 'हमारी टीम आपके चुने हुए समय पर आपसे संपर्क करेगी।',
    },
    emergencyNotice: {
      text: 'यदि यह आपातकालीन स्थिति है, तो कृपया 112 पर कॉल करें।',
    },
    offlineBanner: {
      text: 'आप वर्तमान में ऑफ़लाइन हैं। कृपया अपना इंटरनेट कनेक्शन जांचें।',
      retry: 'पुनः प्रयास करें',
    },
    cancellation: {
      title: 'बुकिंग रद्द करें',
      feeRule: 'सैंपल कलेक्शन स्लॉट से 2 घंटे पहले तक मुफ्त रद्दीकरण। शून्य रद्दीकरण शुल्क।',
      confirm: 'रद्दीकरण की पुष्टि करें',
      keep: 'बुकिंग बनाए रखें',
    },
    removeMultiPatient: {
      title: 'कार्ट से टेस्ट हटाएं',
      desc: 'इस कार्ट में परिवार के कई सदस्यों के टेस्ट शामिल हैं। क्या आप {patientName} के लिए {testName} हटाना चाहते हैं?',
      remove: 'हटाएं',
      cancel: 'रद्द करें',
    },
    compareLimitToast: {
      text: 'सबसे पुरानी तुलना को बदल दिया गया',
    },
  },
  about: {
    title: `${brand.nameHi} के बारे में`,
    tagline: brand.taglineHi,
    subtagline: brand.descriptorHi,
    draftContent: 'प्रारूप सामग्री',
    demoContent: '',
    draftForLegalReview: 'कानूनी समीक्षा हेतु प्रारूप',
    demoLinkToast: '',
    dataDeletedToast: 'आपका स्वास्थ्य डेटा मेमोरी से हटा दिया गया है।',
    madeInDelhi: 'दिल्ली एनसीआर के लिए दिल्ली में निर्मित',
    appVersion: `${brand.nameHi} v1.0.4 (2026.1)`,
    sections: {
      story: {
        navTitle: 'हमारी कहानी',
        cardDesc: `हमने दिल्ली में ${brand.nameHi} की शुरुआत क्यों की`,
        content: `${brand.nameHi} की शुरुआत एक सरल विचार से हुई: स्वास्थ्य जाँच आसान लगनी चाहिए, और नतीजे को समझना और भी आसान। हम पार्टनर लैब और क्लिनिक को साथ लाते हैं ताकि बुकिंग से रिपोर्ट और आगे की देखभाल तक हर कदम एक साफ़ धारा में रहे।`,
      },
      whatWeDo: {
        navTitle: 'हम क्या करते हैं',
        cardDesc: `${brand.nameHi} लैब, फ्लेबोटोमिस्ट और क्लीनिक को कैसे जोड़ता है`,
        content: `${brand.nameHi} आपको दिल्ली की पार्टनर लैब और क्लीनिक से जोड़ता है। हम आपके टेस्ट बुक करते हैं, घर या पार्टनर लैब पर सैंपल कलेक्शन की व्यवस्था करते हैं, आपकी रिपोर्ट एक स्थान पर लाते हैं और उसे समझने में मदद करते हैं। ${brand.nameHi} कोई प्रयोगशाला नहीं है और यह निदान या उपचार नहीं करता है।`,
      },
      promise: {
        navTitle: 'हमारा वादा',
        cardDesc: 'हर दिल्लीवासी से हमारे तीन मुख्य वादे',
        items: [
          'स्पष्ट कीमतें, भुगतान से पहले दिखती हैं।',
          'हर रिपोर्ट, सरल शब्दों में समझाई हुई।',
          'आपका स्वास्थ्य डेटा आपका ही रहता है।',
        ],
      },
      partnerStandards: {
        navTitle: 'हम पार्टनर कैसे चुनते हैं',
        cardDesc: 'आधिकारिक मेडिकल रजिस्टर जांच और गुणवत्ता मानक',
        items: [
          'हम आधिकारिक मेडिकल रजिस्टर पर पंजीकरण संख्या की जांच करते हैं।',
          'हम केवल पंजीकृत पार्टनर प्रयोगशालाओं के साथ काम करते हैं।',
          'हम स्पष्ट सेवा समझौतों पर हस्ताक्षर करते हैं।',
          'हम नियमित रूप से पार्टनर की गुणवत्ता की समीक्षा करते हैं।',
        ],
      },
      medicalReview: {
        navTitle: 'चिकित्सा समीक्षा',
        cardDesc: 'शैक्षणिक सामग्री पर डॉक्टरों की देखरेख',
        content: 'हमारी स्वास्थ्य सामग्री की समीक्षा डॉक्टरों द्वारा की जाती है। उनके नाम यहाँ दिखाई देंगे।',
        emptyStateTitle: 'समीक्षक डॉक्टर सूची तैयार की जा रही है',
      },
      privacyPromise: {
        navTitle: 'गोपनीयता का वादा',
        cardDesc: 'शून्य विज्ञापन, कोई डेटा बिक्री नहीं, पूर्ण नियंत्रण',
        content: 'हम केवल वही जानकारी एकत्र करते हैं जो आपके टेस्ट और डॉक्टर परामर्श बुक करने के लिए आवश्यक है। आप किसी भी समय अपना डेटा डाउनलोड या हटा सकते हैं। हम आपका स्वास्थ्य डेटा कभी नहीं बेचते हैं।',
        fullPolicyLink: 'पूरी गोपनीयता नीति देखें',
        deleteDataBtn: 'मेरा डेटा हटाएं',
        deleteDataConfirm: 'क्या आप मेमोरी से रोगी डेटा हटाना चाहते हैं?',
        deleteDataDesc: 'यह आपके सहेजे गए बुकिंग, अपलोड किए गए रिकॉर्ड और प्रोफाइल को रीसेट कर देगा।',
        cancel: 'रद्द करें',
        confirmDelete: 'हाँ, हटाएं',
      },
      partnerWithUs: {
        navTitle: 'हमारे साथ साझेदारी करें',
        cardDesc: 'दिल्ली की लैब, क्लीनिक, डॉक्टरों और कंपनियों के लिए',
        tabs: {
          lab: 'लैब',
          clinic: 'क्लीनिक या डॉक्टर',
          company: 'कंपनी',
        },
        form: {
          name: 'आपका पूरा नाम',
          organisation: 'संस्था का नाम',
          phone: 'फ़ोन नंबर (10 अंक)',
          email: 'ईमेल पता',
          city: 'शहर',
          message: 'संदेश / पूछताछ विवरण',
          submit: 'साझेदारी अनुरोध भेजें',
          successTitle: 'अनुरोध प्राप्त हुआ',
          successDesc: 'आपकी रुचि के लिए धन्यवाद। हमारी दिल्ली साझेदारी टीम शीघ्र ही आपसे संपर्क करेगी।',
          newInquiry: 'दूसरा अनुरोध भेजें',
        },
      },
      contact: {
        navTitle: 'संपर्क करें',
        cardDesc: 'हेल्पलाइन, व्हाट्सएप, ईमेल और शिकायत निवारण डेस्क',
        callUs: 'कॉल करें',
        whatsApp: 'व्हाट्सएप',
        emailUs: 'ईमेल',
        officeAddress: 'कार्यालय का पता',
        operationalHours: 'कार्य समय',
        grievanceTitle: 'शिकायत निवारण अधिकारी',
        grievanceDesc: 'सेवाओं या गोपनीयता से संबंधित शिकायतों के लिए',
        officerName: 'नाम: [जोड़ा जाना है]',
        officerEmail: 'ईमेल: [जोड़ा जाना है]',
      },
      followUs: {
        navTitle: 'हमसे जुड़ें',
        cardDesc: 'सोशल मीडिया माध्यमों पर जुड़ें',
        subtitle: 'आधिकारिक चैनल', // needs translator review
      },
      legal: {
        navTitle: 'कानूनी और अस्वीकरण',
        cardDesc: 'नियम, गोपनीयता, रद्दीकरण नियम और चिकित्सा सूचनाएं',
        tabs: {
          terms: 'नियम व शर्तें',
          privacy: 'गोपनीयता',
          refund: 'रद्दीकरण व धनवापसी',
          disclaimer: 'चिकित्सा अस्वीकरण',
        },
        termsTitle: 'सेवा की शर्तें',
        termsContent: `${brand.nameHi} एक तकनीकी प्लेटफॉर्म के रूप में कार्य करता है जो रोगियों को दिल्ली एनसीआर में पार्टनर लैब और पंजीकृत डॉक्टरों से जोड़ता है। परीक्षण और रिपोर्टिंग भारतीय स्वास्थ्य सेवा नियमों के अनुसार संचालित होती है। पैथोलॉजी परीक्षण केवल लाइसेंस प्राप्त प्रयोगशालाओं द्वारा किए जाते हैं। ₹999 या उससे अधिक के ऑर्डर पर घर पर सैंपल कलेक्शन मुफ़्त है (छूट के बाद, कर से पहले की राशि)। ₹999 से कम के ऑर्डर पर आपके बिल में “घर पर कलेक्शन” के रूप में ₹149 का शुल्क जुड़ता है। लैब विज़िट पर कोई कलेक्शन शुल्क नहीं है। यह शुल्क प्रति विज़िट एक बार लगता है, प्रति व्यक्ति नहीं। कलेक्टर नियुक्त होने से पहले रद्द करने पर कलेक्शन शुल्क पूरा वापस किया जाता है।`,
        privacyTitle: 'गोपनीयता नीति',
        privacyContent: 'हम केवल वही जानकारी एकत्र करते हैं जो सैंपल कलेक्शन और रिपोर्ट उपलब्ध कराने के लिए आवश्यक है। आपका स्वास्थ्य डेटा सत्र के दौरान केवल मेमोरी में रहता है और इसे कभी किसी तीसरे पक्ष या विज्ञापनदाता को नहीं बेचा जाता है।',
        refundTitle: 'रद्दीकरण और धनवापसी नीति',
        refundContent: 'आपके निर्धारित होम कलेक्शन स्लॉट से 2 घंटे पहले तक मुफ्त रद्दीकरण उपलब्ध है और इसका शून्य रद्दीकरण शुल्क है। यदि किसी लॉजिस्टिक कारण से सैंपल कलेक्ट नहीं हो पाता है, तो पूरा रिफंड बिना किसी कटौती के किया जाता है। ₹999 या उससे अधिक के ऑर्डर पर घर पर सैंपल कलेक्शन मुफ़्त है (छूट के बाद, कर से पहले की राशि)। ₹999 से कम के ऑर्डर पर आपके बिल में “घर पर कलेक्शन” के रूप में ₹149 का शुल्क जुड़ता है। लैब विज़िट पर कोई कलेक्शन शुल्क नहीं है। यह शुल्क प्रति विज़िट एक बार लगता है, प्रति व्यक्ति नहीं। कलेक्टर नियुक्त होने से पहले रद्द करने पर कलेक्शन शुल्क पूरा वापस किया जाता है।', // needs translator review
        disclaimerTitle: 'चिकित्सा अस्वीकरण',
        disclaimerContent: `${brand.nameHi} एक स्वास्थ्य सेवा समन्वय मंच है, कोई चिकित्सा प्रयोगशाला या अस्पताल नहीं। हम किसी भी बीमारी का निदान या उपचार नहीं करते हैं। अपनी परीक्षण रिपोर्ट के नैदानिक मूल्यांकन के लिए हमेशा किसी योग्य डॉक्टर से परामर्श करें।`,
      },
    },
  },
  help: {
    needHelp: 'सहायता चाहिए?',
    howCanWeHelp: 'हम आपकी क्या सहायता कर सकते हैं?',
    contextLookingAt: 'आप देख रहे हैं:',
    backToHelp: 'वापस जाएं',
    actions: {
      call: 'हमें कॉल करें',
      callSubtitle: 'हमारे दिल्ली पेशेंट केयर डेस्क से बात करें',
      whatsapp: 'व्हाट्सएप पर चैट करें',
      whatsappSubtitle: 'तुरंत संदेश सहायता एवं समाधान',
      callback: 'कॉल-बैक का अनुरोध करें',
      callbackSubtitle: 'हम आपके पसंदीदा समय पर संपर्क करेंगे',
      upload: 'पर्चा अपलोड करें',
      uploadSubtitle: 'हमारी केयर टीम आपके पर्चे में लिखी जाँचें ढूँढ देगी',
      faqs: 'अक्सर पूछे जाने वाले सवाल',
      faqsSubtitle: 'सामान्य प्रश्नों के स्पष्ट उत्तर',
    },
    callModal: {
      title: `${brand.nameHi} केयर डेस्क को कॉल करें`,
      desc: 'बुकिंग सहायता, सैंपल कलेक्शन या टेस्ट से जुड़े सवालों के लिए हमारी दिल्ली केयर टीम से सीधे बात करें।',
      phone: 'हेल्पलाइन नंबर',
      hours: 'कार्य समय',
      callNow: 'अभी कॉल करें',
      copyNumber: 'नंबर कॉपी करें',
      numberCopied: 'फ़ोन नंबर कॉपी कर लिया गया',
    },
    whatsappModal: {
      title: `व्हाट्सएप पर ${brand.nameHi} से बात करें`,
      subtitle: 'हमारी दिल्ली केयर टीम के साथ सीधी सहायता',
      prefilledLabel: 'तैयार संदेश:',
      demoNotice: 'यह आपके संदेश के साथ सीधे व्हाट्सएप खोलता है।',
      openWhatsApp: 'व्हाट्सएप खोलें',
      copyMessage: 'संदेश कॉपी करें',
      messageCopied: 'संदेश कॉपी कर लिया गया',
    },
    callbackModal: {
      title: 'कॉल-बैक का अनुरोध करें',
      desc: 'अपना विवरण साझा करें और हमारे केयर समन्वयक आपसे संपर्क करेंगे।',
      nameLabel: 'मरीज़ का नाम',
      phoneLabel: '10 अंकों का मोबाइल नंबर',
      slotLabel: 'पसंदीदा समय',
      morningSlot: 'सुबह (8 AM - 12 PM)',
      afternoonSlot: 'दोपहर (12 PM - 4 PM)',
      eveningSlot: 'शाम (4 PM - 8 PM)',
      notesLabel: 'कोई विशेष प्रश्न या टिप्पणी (वैकल्पिक)',
      notesPlaceholder: 'उदा. माताजी के लिए कल सुबह फास्टिंग टेस्ट चाहिए',
      submitButton: 'अनुरोध भेजें',
      submitting: 'भेजा जा रहा है...',
      successTitle: 'कॉल-बैक अनुरोध प्राप्त हुआ',
      successDesc: 'धन्यवाद। हमारी केयर टीम आपके चुने हुए समय पर आपसे संपर्क करेगी।', // needs translator review
    },
    faqModal: {
      title: 'अक्सर पूछे जाने वाले सवाल',
      subtitle: 'सामान्य स्वास्थ्य प्रश्नों के सरल एवं स्पष्ट उत्तर',
      searchPlaceholder: 'सवालों में खोजें (फास्टिंग, रिपोर्ट, रिफंड...)',
      noResults: 'आपकी खोज से मिलता सवाल नहीं मिला। आप हमें कॉल या व्हाट्सएप कर सकते हैं।',
      items: [
        {
          q: 'क्या घर से सैंपल कलेक्शन मुफ्त है?',
          a: '₹999 या उससे अधिक के ऑर्डर पर घर से सैंपल कलेक्शन मुफ्त है। ₹999 से कम के ऑर्डर पर ₹149 का शुल्क जोड़ा जाता है। लैब विज़िट पर कोई कलेक्शन शुल्क नहीं है।',
        },
        {
          q: 'क्या टेस्ट से पहले फास्टिंग जरूरी है?',
          a: 'फास्टिंग की जरूरत हर टेस्ट के अनुसार अलग होती है। फास्टिंग ब्लड शुगर, लिपिड प्रोफाइल और फुल बॉडी पैकेज जैसे टेस्ट के लिए 8 से 12 घंटे केवल पानी के साथ उपवास जरूरी होता है। हर टेस्ट कार्ड पर यह स्पष्ट लिखा है।',
        },
        {
          q: 'मेरी रिपोर्ट कब तक मिलेगी?',
          a: 'अधिकांश टेस्ट रिपोर्ट सैंपल लैब पहुंचने के लगभग 12 से 24 घंटों में तैयार हो जाती हैं। कुछ विशेष जांचों में अधिक समय लग सकता है।',
        },
        {
          q: 'मुझे अपनी रिपोर्ट कैसे मिलेगी?',
          a: 'रिपोर्ट तैयार होने पर आपको अपनी रिपोर्ट देखने और डाउनलोड करने के लिए एक सुरक्षित लिंक के साथ सूचना प्राप्त होगी।',
        },
        {
          q: 'क्या मैं अपना समय या स्लॉट बदल सकता हूँ?',
          a: 'हाँ। आप अपने निर्धारित समय से 2 घंटे पहले तक बिना किसी शुल्क के जर्नी टैब या हमारे हेल्पडेस्क को कॉल करके समय बदल सकते हैं।',
        },
        {
          q: 'आपकी रद्दीकरण और रिफंड नीति क्या है?',
          a: 'स्लॉट से 2 घंटे पहले तक पूरा रिफंड मिलता है और कोई रद्दीकरण शुल्क नहीं है। यदि हमारी ओर से कोई देरी होती है, तो भी पूरा पैसा तुरंत वापस किया जाता है।', // needs translator review
        },
        {
          q: 'यदि सैंपल कम पड़ जाए या जम जाए तो क्या होगा?',
          a: 'यदि लैब बताती है कि सैंपल जांच योग्य नहीं है, तो बिना किसी अतिरिक्त शुल्क के दोबारा घर आकर सैंपल लिया जाता है।',
        },
        {
          q: 'मेरा मेडिकल डेटा कितना सुरक्षित है?',
          a: `आपके स्वास्थ्य रिकॉर्ड पूरी तरह गोपनीय रहते हैं। ${brand.nameHi} आपका डेटा कभी किसी विज्ञापनदाता या बाहरी कंपनी को नहीं बेचता है।`,
        },
        {
          q: 'क्या मैं परिवार के सदस्यों के लिए टेस्ट बुक कर सकता हूँ?',
          a: 'हाँ। आप अपनी प्रोफ़ाइल में माता-पिता, जीवनसाथी या बच्चों को जोड़ सकते हैं और एक ही विज़िट में सभी के टेस्ट बुक कर सकते हैं।',
        },
        {
          q: 'भुगतान के कौन-कौन से तरीके उपलब्ध हैं?',
          a: 'हम सभी यूपीआई ऐप्स (Google Pay, PhonePe, Paytm), डेबिट/क्रेडिट कार्ड, नेट बैंकिंग और घर पर सैंपल देने के बाद नकद भुगतान स्वीकार करते हैं।',
        },
        {
          q: 'क्लिनिक में डॉक्टर अपॉइंटमेंट कैसे काम करती है?',
          a: 'आप दिल्ली के पंजीकृत विशेषज्ञ डॉक्टरों की सूची देख सकते हैं, तारीख और समय चुन सकते हैं और सीधे क्लिनिक जा सकते हैं। परामर्श शुल्क क्लिनिक पर दिया जाता है।',
        },
        {
          q: 'मैं अपनी टेस्ट रिपोर्ट कैसे समझूँ?',
          a: `${brand.nameHi} जटिल रिपोर्ट को सरल रिपोर्ट स्टोरी में बदलता है, जिसमें सामान्य रेंज बार और सरल व्याख्या दी जाती है।`,
        },
        {
          q: 'मैं सपोर्ट टीम से कैसे संपर्क करूँ?',
          a: 'हमारा दिल्ली केयर डेस्क सोमवार से शनिवार सुबह 7:00 बजे से रात 8:00 बजे तक कॉल, व्हाट्सएप या कॉल-बैक के लिए उपलब्ध है।',
        },
      ],
    },
    emergencyNotice: 'यदि यह आपातकालीन स्थिति है, तो कृपया 112 पर कॉल करें।',
    call112: '112 पर कॉल करें',
    careChips: {
      callUs: 'कॉल करें',
      whatsApp: 'व्हाट्सएप',
      helpMeChoose: 'मदद चाहिए',
    },
  },
  share: {
    referFriendTitle: 'परिवार या मित्रों को शेयर करें',
    referFriendDesc: `अपनों को दिल्ली में पार्टनर लैब और होम कलेक्शन के साथ ${brand.nameHi} पर जाँच बुक करने में मदद करें।`,
    shareSheetTitle: `${brand.nameHi} शेयर करें`,
    shareMessage: `${brand.nameHi} के साथ घर पर या पार्टनर लैब में टेस्ट बुक करें। ${brand.taglineHi}`,
    copyLink: 'लिंक कॉपी करें',
    linkCopied: 'लिंक कॉपी कर लिया गया',
    whatsapp: 'व्हाट्सएप',
    messages: 'संदेश (SMS)',
    nativeShare: 'अन्य माध्यम से शेयर करें',
    shareWithFamily: 'शेयर करें',
    linkPlaceholder: brand.inviteUrl,
  },
  notifications: {
    title: 'सूचना प्राथमिकताएं',
    whatsappUpdatesTitle: 'व्हाट्सएप स्वास्थ्य अपडेट',
    whatsappUpdatesDesc: 'सैंपल कलेक्शन स्थिति, बुकिंग रिमाइंडर और रिपोर्ट अलर्ट सीधे व्हाट्सएप पर प्राप्त करें।',
    enabled: 'सक्रिय',
    disabled: 'निष्क्रिय',
  },
  collectionPolicy: {
    sheetTitle: 'घर पर कलेक्शन',
    policyText: '₹999 या उससे अधिक के ऑर्डर पर घर पर सैंपल कलेक्शन मुफ़्त है (छूट के बाद, कर से पहले की राशि)। ₹999 से कम के ऑर्डर पर आपके बिल में “घर पर कलेक्शन” के रूप में ₹149 का शुल्क जुड़ता है। लैब विज़िट पर कोई कलेक्शन शुल्क नहीं है। यह शुल्क प्रति विज़िट एक बार लगता है, प्रति व्यक्ति नहीं। कलेक्टर नियुक्त होने से पहले रद्द करने पर कलेक्शन शुल्क पूरा वापस किया जाता है।',
    gotIt: 'समझ गया',
    sampleCollectionTitle: 'सैंपल कलेक्शन',
    homeCollection: 'घर पर कलेक्शन',
    labVisit: 'लैब विज़िट',
    addMoreToUnlock: 'मुफ्त होम कलेक्शन के लिए Rs {gap} और जोड़ें', // needs translator review
    freeUnlocked: 'मुफ्त होम कलेक्शन अनलॉक हो गया',
    labOnlyCartNotice: 'आपकी कार्ट में {testName} शामिल है, जिसकी जांच पार्टनर लैब में होती है।',
    cancellationLine: 'रद्दीकरण: कलेक्टर नियुक्त होने से पहले रद्द करने पर कलेक्शन शुल्क पूरा वापस किया जाता है।',
    refundLink: 'रद्दीकरण और धनवापसी नीति',
    billDetailsTitle: 'बिल विवरण',
    totalSavings: 'आपकी कुल बचत ₹{amount}',
    itemTotal: 'कुल राशि',
    discount: 'छूट',
    grandTotal: 'कुल योग',
    toPay: 'देय राशि',
    proceed: 'जारी रखें', // needs translator review
    change: 'बदलें',
    thresholdDropTitle: 'ऑर्डर अपडेट',
    thresholdDropDesc: 'आपका ऑर्डर अब ₹999 से कम है। घर पर कलेक्शन का शुल्क ₹149 होगा।',
    addTests: 'जाँच जोड़ें',
    switchToLabVisit: 'लैब विज़िट चुनें',
    continueAction: 'जारी रखें',
    freeBadge: 'मुफ़्त',
    selectLabCentre: 'कलेक्शन सेंटर चुनें',
    selectSlot: 'समय चुनें',
    addressPrompt: 'सैंपल कलेक्शन का पता',
    viewCart: 'कार्ट देखें',
    unlockCollectionBanner: 'मुफ्त होम कलेक्शन के लिए Rs {gap} और जोड़ें', // needs translator review
    unlockCollectionContextLabel: 'मुफ़्त होम कलेक्शन अनलॉक करें',
    unlockedCollectionBanner: 'मुफ़्त होम कलेक्शन अनलॉक हो गया',
  },
  profile: {
    title: 'प्रोफ़ाइल एवं सेटिंग्स',
    subtitle: 'स्वास्थ्य प्रोफ़ाइल, प्राथमिकताएं और सहायता',
    switchMember: 'सदस्य बदलें',
    activeMemberSelf: 'स्वयं ({name})',
    activeMemberBadge: 'सक्रिय',
    switchMemberSheetTitle: 'सक्रिय सदस्य चुनें',
    switchMemberSheetSubtitle: 'चुनें कि आप किसके लिए टेस्ट या अपॉइंटमेंट बुक कर रहे हैं',
    addNewMember: 'नया सदस्य जोड़ें',
    myHealthGroup: 'मेरा स्वास्थ्य',
    preferencesGroup: 'प्राथमिकताएं',
    helpGroup: 'सहायता एवं संपर्क',
    aboutGroup: `${brand.nameHi} के बारे में`,
    shareGroup: 'साझा करें',

    familyMembersTitle: 'परिवार',
    familyMembersSub: 'सदस्य और संबंध',
    addressesTitle: 'पते',
    addressesSub: 'सेव किए गए पते',
    ordersTitle: 'ऑर्डर',
    ordersSub: 'टेस्ट ट्रैकिंग और हिस्ट्री',
    doctorAppointmentsTitle: 'अपॉइंटमेंट',
    doctorAppointmentsSub: 'क्लिनिक डॉक्टर विजिट',
    prescriptionsTitle: 'अपलोड',
    prescriptionsSub: 'पर्चे और पुरानी रिपोर्ट',
    recordsTitle: 'रिकॉर्ड',
    recordsSub: 'लैब रिकॉर्ड और स्टोरी',

    languageTitle: 'भाषा',
    languageSub: 'English या हिन्दी',
    notificationsTitle: 'सूचनाएं',
    notificationsSub: 'ऑर्डर और रिपोर्ट अलर्ट',
    appearanceTitle: 'थीम',
    appearanceSub: 'हल्का, गहरा या सिस्टम के अनुसार',

    helpCentreTitle: 'मदद',
    helpCentreSub: 'केयर डेस्क और प्रश्नोत्तर',
    faqsTitle: 'सवाल-जवाब',
    faqsSub: 'सामान्य प्रश्न और नीतियां',
    callUsTitle: 'कॉल',
    callUsSub: 'केयर सहायता से बात करें',
    chatWhatsAppTitle: 'व्हाट्सएप',
    chatWhatsAppSub: 'केयर टीम से चैट करें',
    requestCallbackTitle: 'कॉलबैक',
    requestCallbackSub: '15 मिनट में कॉल करें',

    aboutUsTitle: 'परिचय',
    aboutUsSub: 'पार्टनर लैब और मानक',
    termsTitle: 'शर्तें',
    termsSub: 'सेवा की नियम व शर्तें',
    privacyTitle: 'गोपनीयता',
    privacySub: 'डेटा सुरक्षा और नीति',
    refundTitle: 'रिफंड',
    refundSub: 'रिफंड और रद्दीकरण नीति',
    disclaimerTitle: 'अस्वीकरण',
    disclaimerSub: 'चिकित्सा सलाह का दायरा',
    partnerWithUsTitle: 'पार्टनर',
    partnerWithUsSub: 'लैब और क्लिनिक साझेदारी',
    followUsTitle: 'फॉलो',
    followUsSub: 'सोशल मीडिया अपडेट',

    referFriendTitle: 'रेफर',
    referFriendSub: 'अपनों के साथ शेयर करें',

    appVersion: `${brand.nameHi} v2.4.1 (428)`,
    tagline: brand.descriptorHi,

    addMemberFormTitle: 'परिवार का सदस्य जोड़ें',
    memberNameLabel: 'पूरा नाम',
    memberNamePlaceholder: 'उदा. रमेश कुमार',
    relationLabel: 'संबंध',
    dobLabel: 'जन्म तिथि',
    saveMemberBtn: 'सदस्य सहेजें',
    deleteMemberConfirm: 'क्या आप वाकई इस परिवार के सदस्य को हटाना चाहते हैं?',

    savedAddressesTitle: 'सहेजे गए पते',
    addAddressBtn: 'नया पता जोड़ें',
    addressTypeLabel: 'पते का प्रकार',
    addressLineLabel: 'मकान / फ्लैट / सड़क',
    localityLabel: 'इलाका / क्षेत्र',
    pincodeLabel: 'पिनकोड',
    defaultAddressBadge: 'डिफ़ॉल्ट',
    setDefaultAddressBtn: 'डिफ़ॉल्ट बनाएं',
    deleteAddressBtn: 'हटाएं',

    bookingUpdatesLabel: 'बुकिंग अपडेट',
    bookingUpdatesDesc: 'कलेक्टर आगमन, सैंपल पिक-अप और लैब प्रेषण',
    reportAlertsLabel: 'रिपोर्ट अलर्ट',
    reportAlertsDesc: 'टेस्ट तैयार होते ही सूचना',
    remindersLabel: 'रिमाइंडर',
    remindersDesc: 'फास्टिंग और अपॉइंटमेंट समय के अलर्ट',
    whatsAppUpdatesLabel: 'व्हाट्सएप अपडेट',
    whatsAppUpdatesDesc: 'व्हाट्सएप पर ऑर्डर पुष्टि और अपडेट प्राप्त करें',
    offersLabel: 'ऑफ़र और मौसमी स्वास्थ्य सूचनाएं',
    offersDesc: 'सामयिक मौसमी स्वास्थ्य अनुस्मारक',

    emptyOrdersTitle: 'अभी तक कोई लैब ऑर्डर नहीं है',
    emptyOrdersDesc: 'होम सैंपल कलेक्शन के लिए टेस्ट या पैकेज बुक करें',
    emptyAppointmentsTitle: 'अभी तक कोई डॉक्टर अपॉइंटमेंट नहीं है',
    emptyAppointmentsDesc: 'दिल्ली पार्टनर क्लिनिक में पंजीकृत विशेषज्ञों से परामर्श लें',
    emptyPrescriptionsTitle: 'अभी तक कोई प्रिस्क्रिप्शन अपलोड नहीं हुआ',
    emptyPrescriptionsDesc: 'अपलोड किए गए प्रिस्क्रिप्शन समीक्षा स्थिति के साथ यहां दिखाई देंगे',

    appearanceSheetTitle: 'थीम चुनें',
    appearanceLight: 'हल्का',
    appearanceDark: 'गहरा',
    appearanceSystem: 'सिस्टम के अनुसार',
  },
  showcase: {
    reportStoryIncluded: 'रिपोर्ट स्टोरी शामिल',
    reportStorySubline: 'हर नतीजा, समझाया हुआ।',
    fastingGlucose: 'फास्टिंग ग्लूकोज',
    tsh: 'टीएसएच',
    hba1c: 'एचबीए1सी',
    vitaminD: '25-OH विटामिन डी',
    totalCholesterol: 'टोटल कोलेस्ट्रॉल',
    inRange: 'सामान्य',
    belowRange: 'कम',
    aboveRange: 'अधिक',
    toDiscuss: 'डॉक्टर से चर्चा',
    trendPast3: 'पिछले 3 टेस्ट का रुझान',

    howCollectionTitle: 'कलेक्शन कैसे होता है',
    howCollectionSubtitle: 'चार आसान कदम',
    step1Title: 'टेस्ट बुक करें',
    step1Desc: 'व्यक्तिगत टेस्ट या पैकेज चुनें',
    step2Title: 'घर पर या लैब में सैंपल दें',
    step2Desc: 'प्रशिक्षित फ्लेबोटोमिस्ट विज़िट या केंद्र',
    step3Title: 'पार्टनर लैब में टेस्ट',
    step3Desc: 'मानकीकृत क्लिनिकल प्रक्रिया',
    step4Title: 'रिपोर्ट प्राप्त करें',
    step4Desc: 'जांच पूरी होते ही उपलब्ध कराई जाती है',

    behindReportTitle: 'रिपोर्ट के पीछे',
    behindReportSubtitle: 'सैंपल जांच प्रक्रिया',
    sceneTransit: 'तापमान-नियंत्रित सैंपल परिवहन',
    sceneTransitDesc: 'परीक्षण प्रयोगशाला तक सुरक्षित कोल्ड-चेन परिवहन',
    sceneProcessing: 'स्वचालित बारकोड प्रोसेसिंग',
    sceneProcessingDesc: 'बारकोड वाली ट्यूब्स की क्लिनिकल प्रोटोकॉल से जांच',
    sceneReady: 'पैथोलॉजिस्ट द्वारा समीक्षा',
    sceneReadyDesc: 'जारी करने से पहले क्लिनिकल पैथोलॉजिस्ट द्वारा समीक्षा',

    partnerLabsTitle: 'पार्टनर लैब',
    partnerLabsSubtitle: 'पार्टनर लैब',
    demoPartnerBadge: '',

    pricePromiseTitle: 'स्पष्ट कीमतें, भुगतान से पहले दिखती हैं।',

    fastingCardTitle: 'उपवास',
    fastingCardDetail: 'रात 9 बजे बाद भोजन नहीं। पानी ठीक है।',
    nextStepTitle: 'अगला कदम',
    nextStepDetail: 'कलेक्टर सुबह 7 से 8 बजे आएगा',

    doctorsTitle: 'क्लिनिक में डॉक्टर',
    doctorsSubtitle: 'अनुभवी पंजीकृत डॉक्टर',
    consultFee: 'परामर्श शुल्क',
    bookClinicVisit: 'क्लिनिक विज़िट बुक करें',
    noDoctorsAvailable: 'चुने गए फ़िल्टर के अनुसार कोई डॉक्टर उपलब्ध नहीं हैं',
  },
  recordsFlow: {
    records: 'रिकॉर्ड्स',
    addRecords: 'रिकॉर्ड जोड़ें',
    searchPlaceholder: 'रिकॉर्ड खोजें',
    filterAll: 'सभी',
    filterReports: 'रिपोर्ट्स',
    filterPrescriptions: 'पर्चे',
    filterUploaded: 'मेरे अपलोड्स',
    tabReports: 'रिपोर्ट',
    tabDoctorVisits: 'डॉक्टर विज़िट',
    tabPrescriptions: 'पर्चे',
    uploadedTag: 'अपलोड किया गया',
    resultsTitle: 'नतीजे',
    resultsSummary: '{in} सामान्य · {discuss} चर्चा योग्य',
    statusReportReady: 'रिपोर्ट तैयार',
    statusProcessing: 'प्रोसेसिंग',
    statusUnderReview: 'समीक्षा में',
    statusReceived: 'प्राप्त',
    statusInReview: 'समीक्षा में',
    statusTestsSuggested: 'जाँचें मिलीं',
    statusBooked: 'बुक हुई',
    inRangeSummary: '{in} सामान्य, {discuss} पर चर्चा',
    emptyTitle: 'कोई रिकॉर्ड नहीं मिला',
    emptyDesc: 'इस फ़िल्टर में कोई रिकॉर्ड उपलब्ध नहीं है।',
    noPrescriptionsFound: 'कोई पर्चा उपलब्ध नहीं',
    noPrescriptionsDesc: 'अपना पर्चा अपलोड करें, हमारी टीम इसमें लिखी जाँचें ढूँढ देगी।',
    recordDetail: 'रिकॉर्ड विवरण',
    whatYouCanDo: 'आप क्या कर सकते हैं',
    analyseTitle: 'विश्लेषण',
    analyseDesc: 'लैब रेंज सहित परिणाम',
    labReportTitle: 'लैब रिपोर्ट',
    labReportDesc: 'लैब द्वारा जारी रूप में',
    trendsTitle: 'रुझान',
    trendsDesc: 'पुराने नतीजों से तुलना',
    doctorTitle: 'डॉक्टर',
    doctorDesc: 'क्लिनिक परामर्श बुक करें',
    includedTests: 'शामिल टेस्ट',
    summaryInCount: '{n} सामान्य',
    summaryDiscussCount: '{n} पर चर्चा',
    filterAllResults: 'सभी',
    filterToDiscuss: 'चर्चा योग्य',
    filterInRange: 'सामान्य',
    reportPreviewLabel: 'रिपोर्ट पूर्वावलोकन · {id}',
    endOfReport: 'रिपोर्ट समाप्त',
    recordsEmptyReportStory: 'आपकी रिपोर्ट यहाँ दिखेंगी।',
    bookATest: 'जाँच बुक करें',
    pageIndicator: 'पृष्ठ {cur} / {total}',
    asIssuedByLab: 'लैब पार्टनर द्वारा जारी रिपोर्ट।',
    notReadyYet: 'आपकी रिपोर्ट अभी तैयार नहीं है',
    expectedTime: 'अपेक्षित समय {time}',
    trackInJourneys: 'जर्नी में ट्रैक करें',
    btnDownload: 'डाउनलोड',
    btnShare: 'शेयर',
    btnPrint: 'प्रिंट',
    toastDownload: 'रिपोर्ट डाउनलोड शुरू हुआ',
    toastShare: 'शेयर विकल्प खुल रहे हैं',
    toastPrint: 'प्रिंट कतार में भेजा गया',
    readingsHistory: 'पुराने परिणाम',
    addOlderReportPrompt: 'इस रुझान को बढ़ाने के लिए पुरानी रिपोर्ट जोड़ें',
    btnAddOlder: 'पुरानी रिपोर्ट जोड़ें',
    whatThisShows: 'यह टेस्ट क्या दर्शाता है',
    doctorsToDiscuss: 'इस परिणाम पर चर्चा के लिए डॉक्टर',
    doctorsToDiscussSub: 'सटीक सलाह के लिए दिल्ली के विशेषज्ञ डॉक्टर से परामर्श लें।',
    seeDoctor: 'डॉक्टर देखें',
    questionsTitle: 'डॉक्टर से पूछने योग्य प्रश्न',
    q1: 'यह परिणाम किस कारण हो सकता है?',
    q2: 'क्या मुझे दोबारा टेस्ट कराना चाहिए, और कब?',
    q3: 'क्या किसी अन्य टेस्ट की आवश्यकता है?',
    exactDisclaimer: 'सीमाएँ लैब की रिपोर्ट के अनुसार हैं। यह निदान नहीं है। कृपया परिणाम डॉक्टर से साझा करें।',
    recordNotFound: 'रिकॉर्ड नहीं मिला',
    backToRecords: 'रिकॉर्ड्स पर वापस जाएं',
    inRange: 'सामान्य',
    aboveRange: 'अधिक',
    belowRange: 'कम',
    aboveLimit: 'सीमा से अधिक',
    lowerLimit: 'न्यूनतम सीमा',
    upperLimit: 'अधिकतम सीमा',
    printedLabRange: 'लैब संदर्भ सीमा',
    historicalReadings: 'पुराने रिकॉर्ड्स',
    readingsAcrossPrior: 'पिछले परीक्षणों के {n} रिकॉर्ड्स',
    currentBadge: 'वर्तमान',
    currentReportReading: 'वर्तमान रिपोर्ट का परिणाम',
    priorReading: 'पिछला परिणाम',
    noHistoryData: 'कोई पुराना डेटा नहीं',
    noHistoryDesc: 'इस रिकॉर्ड में किसी भी टेस्ट के लिए पुराना डेटा उपलब्ध नहीं है।',
    comparePreviousDesc: 'पुराने लैब नतीजों से समय के साथ तुलना करें',
    readingsCount: '{n} परिणाम दर्ज',
    readingsSuffix: 'के परिणाम',
    limitLabel: 'सीमा {val}',
    rxTitle: 'पर्चे की स्थिति',
    rxReviewInProgress: 'हमारी केयर टीम आपका पर्चा पढ़ रही है।',
    rxReviewDesc: 'हमारी केयर टीम आपके पर्चे में लिखी जाँचें ढूँढ रही है।',
    rxStepUploaded: 'प्राप्त',
    rxStepReview: 'समीक्षा में',
    rxStepSuggested: 'जाँचें मिलीं',
    upcomingVisits: 'आगामी विज़िट',
    pastVisits: 'पिछली विज़िट',
    noVisits: 'कोई डॉक्टर विज़िट नहीं',
    noVisitsDesc: 'दिल्ली के पंजीकृत डॉक्टर से क्लिनिक परामर्श बुक करें।',
    visitDetail: 'डॉक्टर विज़िट विवरण',
    notesFromVisit: 'विज़िट के नोट्स',
    testsAdvised: 'डॉक्टर द्वारा बताई जाँचें',
    add: 'जोड़ें',
    added: 'जुड़ा',
    reportsSharedWithVisit: 'इस विज़िट के साथ साझा रिपोर्ट',
    bookAgain: 'पुनः बुक करें',
    contactCareDesk: 'केयर डेस्क से संपर्क करें',
    uploadAnotherRx: 'एक और पर्चा अपलोड करें',
    suggestedTests: 'आपके पर्चे में लिखी जाँचें',
    addToCart: 'कार्ट में जोड़ें',
    uploadedImages: 'अपलोड किए गए पेज',
    timelineStep1: 'प्राप्त',
    timelineStep2: 'समीक्षा में',
    timelineStep3: 'जाँचें मिलीं',
    timelineStep4: 'बुक हुई',
    exploreRelated: 'संबंधित विकल्प देखें',
  },
  journeysFlow: {
    careThread: 'केयर फ़्लो',
    activeSection: 'सक्रिय',
    pastSection: 'पिछले',
    noActiveOrders: 'अभी कुछ प्रक्रिया में नहीं है।',
    bookATest: 'जाँच बुक करें',
    viewReport: 'रिपोर्ट देखें',
    orderLabel: 'ऑर्डर {id}',
    homeCollectionMode: 'होम कलेक्शन',
    labVisitMode: 'लैब विज़िट',
    todayLabel: 'आज',
    rxUnderReview: 'समीक्षा में',
    rxReceived: 'प्राप्त',
    rxTestsSuggested: 'जाँचें मिलीं',
    rxEtaLine: 'हमारी केयर टीम आपका पर्चा पढ़ रही है।',
    statuses: {
      bookedHomeHeadline: 'बुकिंग कन्फर्म हो गई',
      bookedHomeEta: 'हम आपका कलेक्टर नियुक्त कर रहे हैं।',
      assignedHeadline: 'कलेक्टर नियुक्त',
      assignedEta: '{name} {slot} को आपके घर आएँगे।',
      onTheWayHeadline: 'रास्ते में हैं',
      onTheWayEta: '{window} के बीच पहुँच रहे हैं।',
      slotConfirmedHeadline: 'स्लॉट कन्फर्म हो गया',
      slotConfirmedEta: '{centre}, {date} {time}।',
      visitDayHeadline: 'आज लैब जाएँ',
      visitDayEta: '{centre}, {hours}।',
      collectedHeadline: 'सैंपल लिया गया',
      collectedEta: 'लैब के लिए रवाना हो चुका है।',
      atLabHeadline: 'लैब में प्राप्त हुआ',
      atLabEta: '{lab}।',
      testingHeadline: 'जाँच चल रही है',
      testingEta: 'रिपोर्ट {time} तक संभावित है।',
      readyHeadline: 'आपकी रिपोर्ट तैयार है',
      readyEta: 'देखने के लिए तैयार है।',
      cancelledHeadline: 'ऑर्डर रद्द किया गया',
      cancelledEta: 'यह ऑर्डर रद्द कर दिया गया था।',
      freshSampleHeadline: 'हमें एक नया सैंपल चाहिए',
      freshSampleEta: 'कृपया नया समय स्लॉट चुनें।',
    },
    yourCollector: 'आपके कलेक्टर',
    collectorDefault: 'इमरान',
    call: 'कॉल करें',
    shareCodeArrival: 'आने पर यह कोड साझा करें',
    directions: 'दिशा-निर्देश',
    callLab: 'लैब को कॉल करें',
    showCodeAtLab: 'लैब में यह कोड दिखाएँ',
    prepTitle: 'सैंपल से पहले तैयारी',
    fastingRequiredLine: 'रात 9 बजे बाद भोजन नहीं। पानी ठीक है।',
    noFastingLine: 'उपवास की आवश्यकता नहीं। सामान्य भोजन और पानी ले सकते हैं।',
    keepPhotoId: 'अपना फोटो पहचान पत्र तैयार रखें।',
    beAtAddress: '{window} के बीच {address} पर मौजूद रहें।',
    progressTitle: 'प्रगति',
    aboutTimePrefix: 'लगभग {time}',
    stepBooked: 'बुकिंग',
    stepBookedDesc: 'आपकी बुकिंग कन्फर्म हो गई है।',
    stepAssigned: 'कलेक्टर नियुक्त',
    stepAssignedDesc: '{name} आपके घर आएँगे।',
    stepSlotConfirmed: 'स्लॉट कन्फर्म',
    stepSlotConfirmedDesc: 'आपकी विज़िट तय हो गई है।',
    stepCollected: 'सैंपल लिया गया',
    stepCollectedDesc: 'आपका सैंपल ले लिया गया है।',
    stepAtLab: 'लैब में',
    stepAtLabDesc: '{lab} में प्राप्त हुआ।',
    stepTesting: 'जाँच जारी',
    stepTestingDesc: 'आपके सैंपल की जाँच चल रही है।',
    stepReportReady: 'रिपोर्ट तैयार',
    stepReportReadyDesc: 'आपकी रिपोर्ट देखने के लिए तैयार है।',
    orderDetailsTitle: 'ऑर्डर विवरण',
    testsAndPackagesLabel: 'जाँच और पैकेज',
    patientLabel: 'मरीज़',
    modeAndLocationLabel: 'कलेक्शन',
    billSummaryLabel: 'बिल सारांश',
    itemTotalLabel: 'कुल राशि',
    homeCollectionLine: 'होम कलेक्शन',
    freeLabel: 'मुफ़्त',
    totalPaidLabel: 'कुल भुगतान',
    attachedRxLabel: 'संलग्न पर्चा',
    reschedule: 'समय बदलें',
    cancelOrder: 'ऑर्डर रद्द करें',
    needHelp: 'मदद चाहिए?',
    delayCardText: 'थोड़ी देरी हो रही है। नया समय {window} है।',
    freshSampleTitle: 'हमें एक नया सैंपल चाहिए',
    freshSampleDefaultReason: 'पहला सैंपल जाँच के लिए पर्याप्त नहीं था।',
    chooseNewSlot: 'नया स्लॉट चुनें',
    cancelledCardText: 'यह ऑर्डर रद्द कर दिया गया है।',
    bookAgain: 'फिर से बुक करें',
    rescheduleTitle: 'नया समय स्लॉट चुनें',
    rescheduleConfirm: 'नया स्लॉट कन्फर्म करें',
    rescheduleCancel: 'वर्तमान स्लॉट रखें',
    orderNotFoundTitle: 'ऑर्डर नहीं मिला',
    orderNotFoundDesc: 'यह ऑर्डर उपलब्ध नहीं है।',
    backToCareFlow: 'केयर फ़्लो पर वापस',
    previewStatesTitle: 'ऑर्डर की स्थिति बदलकर देखें',
    modeLabel: 'मोड',
    stageLabel: 'चरण',
    exceptionLabel: 'स्थिति',
    exceptionNone: 'सामान्य',
    exceptionDelay: 'देरी',
    exceptionFreshSample: 'नया सैंपल',
    exceptionCancelled: 'रद्द',
    slotLabel: 'स्लॉट',
    trackOrderLabel: 'ऑर्डर ट्रैक करें',
  },
  reportStory: {
    includedTitle: 'रिपोर्ट स्टोरी शामिल',
    includedSubline: 'हर नतीजा, समझाया हुआ।',
    bookATest: 'जाँच बुक करें',
    close: 'बंद करें',
  },
  flowContext: {
    sharingReport: 'साझा किया जा रहा: {label}',
    forAction: 'इसके लिए: {label}',
    clearContext: 'फ़्लो संदर्भ हटाएँ',
    allDoctors: 'सभी डॉक्टर',
    viewCart: 'कार्ट देखें',
    browseTests: 'जाँच और चेकअप देखें',
    browseTestsDesc: 'लक्ष्य और श्रेणी के अनुसार जाँच चुनें',
    viewDetails: 'विवरण देखें',
    discussWithDoctor: 'डॉक्टर से परिणाम साझा करें',
    discussWithDoctorDesc: 'परिणामों के अनुसार विशेषज्ञ डॉक्टर से मिलें',
    seeAllDoctors: 'सभी देखें',
  },
  catalogue: {
    scansTileTitle: 'स्कैन और इमेजिंग',
    scansBannerSub: 'पार्टनर केंद्रों पर आपके लिए बुक किया जाता है।', // needs translator review
    browseHealthConcerns: 'स्वास्थ्य समस्या के अनुसार चुनें', // needs translator review
    popularBloodTests: 'प्रमुख ब्लड टेस्ट',
    packagesByGenderAge: 'जेंडर और आयु अनुसार पैकेज',
    malePackagesRow: 'पुरुषों के लिए',
    femalePackagesRow: 'महिलाओं के लिए',
    fullBodyPackagesRow: 'फुल बॉडी चेकअप',
    fullBodyTiersTitle: 'फुल बॉडी चेकअप',
    packagesForGoal: 'इस श्रेणी के पैकेज',
    testsForGoal: 'इस श्रेणी की व्यक्तिगत जाँचें',
    scanCategoriesTitle: 'श्रेणी अनुसार स्कैन और इमेजिंग',
    organCardsTitle: 'अंग अनुसार जाँच बुक करें',
    categoryRowsTitle: 'विशेष जाँच श्रेणियाँ',
    atPartnerCentre: 'पार्टनर केंद्र पर',
    partnerCentreTitle: 'अपने नज़दीकी पार्टनर केंद्र पर स्कैन कराएँ।', // needs translator review
    requestCallback: 'कॉलबैक का अनुरोध करें',
    partnerCentreNote: 'हमारी टीम आपका स्लॉट बुक करती है और कीमत की पुष्टि करती है।', // needs translator review
    saveAmount: '₹{amount} बचाएं',
    fromPrice: '₹{price} से शुरू',
    seeAllTests: 'सभी जाँच देखें',
    allConcernsTitle: 'सभी स्वास्थ्य चिंताएं',
    searchConcernsPlaceholder: 'स्वास्थ्य चिंता खोजें',
    allTestsTitle: 'सभी ब्लड टेस्ट',
    allSpecializedTestsTitle: 'सभी विशेष जाँचें',
    searchTestsPlaceholder: 'जाँच खोजें',
    memberPricingTitle: 'सदस्यों की संख्या चुनें',
    member1: '1 व्यक्ति',
    member2: 'कपल (2)',
    member4: 'परिवार (4)',
    perPerson: 'प्रति व्यक्ति',
    totalLabel: 'कुल',
    calculatedTag: 'गणना मान',
    measuredTag: 'मापित मान',
    includedProfilesTitle: 'शामिल प्रोफ़ाइल और जाँचें',
    parametersListTitle: 'शामिल पैरामीटर',
    preparationInstructions: 'जाँच की तैयारी के निर्देश',
    clinicalNoteLabel: 'महत्वपूर्ण जानकारी',
    alsoIncludedInPackages: 'इन पैकेजों में भी शामिल',
    reportStoryTeaser: 'हर रिपोर्ट के साथ सरल भाषा में रिपोर्ट स्टोरी शामिल है जो हर पैरामीटर को समझाती है।',
    resultsCount: '{n} विकल्प',
    resultsCountSingular: '1 विकल्प',
    childFastingNote: 'बच्चे के लिए खाली पेट रखने के बारे में डॉक्टर से पूछें।',
    chooseWhoItIsFor: 'किसके लिए बुक करना है चुनें',
    forTwoPeople: '2 लोगों के लिए',
    freeCollectionShort: 'Rs 999* से अधिक के ऑर्डर पर निःशुल्क होम कलेक्शन',
    termsApply: 'नियम लागू',
    testsSectionHeading: 'व्यक्तिगत जाँचें',
    packagesSectionHeading: 'हेल्थ पैकेज',
    destinationsHeading: 'संबंधित स्वास्थ्य क्षेत्र',
    noItemsInDestination: 'इन फ़िल्टर के अनुसार कोई जाँच या पैकेज नहीं मिला।',
    resetFilters: 'फ़िल्टर हटाएँ',
    offLabel: '{pct}% छूट',
    allChip: 'सभी',
    homeCollectionChip: 'होम कलेक्शन',
    partnerCentreChip: 'पार्टनर केंद्र',
    noFastingChip: 'उपवास नहीं',
    upToOffBanner: 'बंडल हेल्थ चेकअप पर {pct}% तक की छूट पाएं',
    viewPackage: 'पैकेज देखें',
    viewCta: 'देखें',
    viewTestsCta: 'जाँच देखें',
    allergyLandingTitle: 'एलर्जी जाँचें',
    allergyLandingIntro: 'भोजन, धूल, पराग, पालतू जानवर, कीट और दवाइयों से जुड़ी संवेदनशीलता जानने के लिए सरल ब्लड IgE जाँचें।',
    allergyPackagesTitle: 'एलर्जी पैकेज',
    howAllergyWorksTitle: 'एलर्जी जाँच कैसे होती है',
    allergyStep1: 'घर से आराम से रक्त का सैंपल लिया जाता है',
    allergyStep2: 'लैब हर एलर्जी कारक के लिए विशिष्ट IgE की जाँच करती है',
    allergyStep3: 'लगभग 3 दिनों में स्पष्ट समूहवार रिपोर्ट प्राप्त करें',
    allergySensitisationNote: 'नतीजे केवल संवेदनशीलता दिखाते हैं, किसी बीमारी का निदान नहीं; इनके बारे में डॉक्टर से सलाह लें।',
    exploreAllergyCare: 'सभी एलर्जी जाँचें देखें',
    foodIntoleranceCardName: 'Food Intolerance Test',
    foodIntoleranceCardSub: '62 सामान्य खाद्य पदार्थों के प्रति IgG प्रतिक्रिया',
    allergensAccordionTitle: 'शामिल एलर्जी कारक',
    foodsAccordionTitle: 'जाँचे जाने वाले खाद्य पदार्थ',
    vegNonVegNote: 'शाकाहारी या मांसाहारी खाद्य एलर्जी कारकों की ब्लड IgE जाँच के लिए पैनल चुनें।',
    // Phase 1 Blueprint strings
    safeHygienicBanner: 'सत्यापित सैंपल कलेक्शन और पार्टनर लैब देखभाल',
    onTimeCollectionTitle: 'समय पर सैंपल कलेक्शन',
    onTimeCollectionSub: 'सील-बंद, सिंगल-यूज़ स्टेराइल किट के साथ प्रशिक्षित फ़्लेबोटोमिस्ट',
    partnerLabNotice: 'पार्टनर लैब में जाँच',
    earliestReportsBy: 'सबसे तेज़ रिपोर्ट {hours} घंटे में',
    customerReviewsTitle: 'ग्राहकों की समीक्षाएं',
    reviewsColdStartTitle: 'अपना अनुभव साझा करने वाले पहले व्यक्ति बनें।', // needs translator review
    reviewsColdStartSub: '', // needs translator review
    reviewsSeeAll: 'सभी देखें',
    newRatingBadge: 'Srotas पर नया', // needs translator review
    calculatedInfoNote: 'कुछ नतीजे पैनल की अन्य जाँचों से निकाले जाते हैं, जैसे अनुपात और औसत।', // needs translator review
    medicalNote: 'नतीजे केवल जानकारी के लिए हैं और डॉक्टर की सलाह की जगह नहीं लेते।', // needs translator review
    emptyCartTitle: 'अभी यहाँ कुछ नहीं है।', // needs translator review
    emptyCartDesc: 'शुरू करने के लिए चेकअप देखें।', // needs translator review
    emptyCartCta: 'चेकअप देखें', // needs translator review
    packageDetailsHeader: 'पैकेज विवरण',
    testDetailsHeader: 'जाँच विवरण',
    allergenPanelHeader: 'एलर्जी पैनल',
    testsIncludedCount: 'शामिल जाँचें: {n}',
    addMoreMemberDeal: '{count} और सदस्य जोड़ें → ₹{perPerson}/व्यक्ति पाएं',
    selectMembersCta: 'सदस्य चुनें',
    reportInHoursCompact: 'रिपोर्ट {hours} घंटे में',
    searchAllTab: 'सभी',
    searchAllergensTab: 'एलर्जी कारक',
    searchNearestHint: 'क्या आप "{term}" खोज रहे थे?',
    searchTalkToUsSub: 'हमारी दिल्ली केयर टीम सही जाँच चुनने या पर्चे से बुकिंग करने में मदद कर सकती है।',
    searchUploadRxTitle: 'क्या आपके पास डॉक्टर का पर्चा है?',
    searchUploadRxSub: 'फ़ोटो या PDF अपलोड करें — हमारी टीम आपकी जाँचें खोजेगी',
    searchUploadRxBtn: 'पर्चा अपलोड करें',
    allConcernsTabConcerns: 'स्वास्थ्य चिंताएं',
    allConcernsTabLifestyle: 'जीवनशैली',
    allConcernsTabOrgans: 'अंग अनुसार',
    searchLifestylePlaceholder: 'जीवनशैली आदत खोजें',
    searchOrgansPlaceholder: 'अंग खोजें',
    sortFeatured: 'प्रमुख',
    sortPriceLowHigh: 'कम से अधिक कीमत',
    sortPriceHighLow: 'अधिक से कम कीमत',
    reportTimesTitle: 'सभी रिपोर्ट {hours} घंटे में उपलब्ध',
    reportTimesGroupHeading: '{hours} घंटे के भीतर रिपोर्ट',
    reportTimesGroupCount: '{n} रिपोर्ट',
    reportTimesAllMembers: 'सभी जाँचें',
    reportTimesBackToCart: 'कार्ट पर वापस',
    goodToKnowTitle: 'जानने योग्य बातें',
    antihistamineCaution: 'यदि आप नियमित रूप से एंटीहिस्टामाइन या स्टेरॉयड दवा ले रहे हैं, तो जाँच से पहले डॉक्टर को बताएं।',
    howItWorksTitle: 'सैंपल कलेक्शन कैसे होता है',
    howToPrepareTitle: 'जाँच से पहले तैयारी',
    labPartnerHeading: 'पार्टनर डायग्नोस्टिक लैब',
    makeOwnPkgBannerTitle: 'अपना खुद का पैकेज बनाएं',
    makeOwnPkgBannerSub: 'एक सरल बुकिंग में 3 या अधिक होम-कलेक्शन जाँचें चुनें।',
    viewAllTestsLink: 'सभी {n} जाँच देखें',
    showAllProfiles: 'सभी {n} प्रोफ़ाइल देखें',
    showAllN: 'सभी {n} देखें',
    showLess: 'कम देखें',
    reportInDaysCompact: 'रिपोर्ट {days} दिन में',
    bookShort: 'बुक करें',
    callbackShort: 'कॉलबैक',
    matchingTestsHeading: 'मिलती-जुलती जाँचें', // needs translator review
    packagesIncludingName: 'पैकेज जिनमें {name} शामिल है', // needs translator review
    moreTestsHeading: 'अन्य जाँचें', // needs translator review
    seeAllCount: 'सभी {n} देखें', // needs translator review
    chooseMemberShort: 'सदस्य चुनें', // needs translator review
    cancellationRefundLine: 'रद्दीकरण: यदि आप कलेक्टर असाइन होने से पहले रद्द करते हैं, तो कलेक्शन शुल्क पूरा वापस किया जाता है।', // needs translator review
  },
  makeOwnPkgPage: {
    headerTitle: 'अपना पैकेज बनाएं',
    introTitle: 'कस्टम बंडल के लिए 3 या अधिक ब्लड टेस्ट चुनें',
    introSub: 'अपनी कस्टम जाँच सूची बनाने के लिए 3 या अधिक होम-कलेक्शन जाँचें चुनें।',
    searchPlaceholder: 'अपने पैकेज में जोड़ने के लिए जाँच खोजें',
    selectedCountLabel: '{n} जाँच',
    addMoreHint: 'आगे बढ़ने के लिए {n} और चुनें',
    priceSummary: '{n} जाँचें · ₹{price}',
    savingSummary: '{n} जाँचें · ₹{price} · बचत ₹{saving}',
    continueBtn: 'आगे बढ़ें',
    bundleNamePrefix: 'कस्टम हेल्थ पैकेज ({n} जाँचें)',
    selectedTestsHeading: 'चुनी गई जाँचें',
    onlyHomeNote: 'यहाँ सूचीबद्ध सभी जाँचों में सुरक्षित होम सैंपल कलेक्शन शामिल है।',
  },
  homeCollectionPage: {
    headerTitle: 'होम कलेक्शन',
    heroBadge: 'घर पर सैंपल सेवा • दिल्ली एनसीआर',
    heroTitle: 'अपने स्वास्थ्य चेकअप की शुरुआत करें',
    heroSub: 'सुबह 6 से रात 8 बजे तक सुरक्षित होम कलेक्शन, डिजिटल रिपोर्ट और सरल भाषा में रिपोर्ट स्टोरी के साथ।',
    trust1Title: 'होम कलेक्शन',
    trust1Sub: 'आपके घर पर प्रशिक्षित कलेक्टर',
    trust2Title: 'त्वरित रिपोर्ट',
    trust2Sub: '10–24 घंटे में डिजिटल रिपोर्ट',
    trust3Title: 'विशेषज्ञ देखभाल',
    trust3Sub: 'पार्टनर लैब और डॉक्टर सहायता',
    scheduleHeading: 'आज ही अपनी जाँच तय करें',
    scheduleSub: 'जाँच चुनने में मदद के लिए कॉलबैक अनुरोध करें, या सीधे जाँचें चुनकर बुक करें।',
    mobileLabel: 'मोबाइल नंबर (+91)',
    mobilePlaceholder: '10 अंकों का मोबाइल नंबर',
    nameLabel: 'पूरा नाम',
    namePlaceholder: 'मरीज़ या संपर्क व्यक्ति का नाम',
    cityLabel: 'शहर और पिनकोड',
    changeCity: 'बदलें',
    consentText: 'मैं होम कलेक्शन अनुरोध के संबंध में Srotas से कॉल या WhatsApp अपडेट प्राप्त करने के लिए सहमत हूँ।',
    submitCallbackBtn: 'कॉलबैक का अनुरोध करें',
    chooseTestsBtn: 'जाँचें चुनें और अभी बुक करें',
    stickyChipLabel: 'होम कलेक्शन शामिल',
    callbackSubmittedTitle: 'कॉलबैक अनुरोध प्राप्त हुआ ({id})',
    callbackSubmittedSub: 'हमारे सलाहकार 30 मिनट के भीतर कॉल करेंगे (सुबह 7 से रात 10 बजे; अन्यथा सुबह 9 बजे तक)।',
    journeyHeading: 'आपकी होम कलेक्शन यात्रा',
    journeySteps: [
      { title: 'आसानी से बुक करें', desc: 'ऑनलाइन जाँच चुनें या कॉल पर हमारे सलाहकार से मदद लें।' },
      { title: 'सरल होम कलेक्शन', desc: 'सील-बंद, सिंगल-यूज़ किट से 5 मिनट में सुरक्षित सैंपल।' },
      { title: 'लैब तक सुरक्षित ट्रांसफर', desc: 'बारकोड किए गए सैंपल तापमान-नियंत्रित बॉक्स में भेजे जाते हैं।' },
      { title: 'त्वरित रिपोर्ट एक्सेस', desc: 'हेल्थ रिकॉर्ड्स में डिजिटल रिपोर्ट और रिपोर्ट स्टोरी देखें।' },
    ],
    validationMobile: 'कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।',
    validationName: 'कृपया मरीज़ या संपर्क व्यक्ति का नाम लिखें।',
    validationConsent: 'कृपया कॉल की अनुमति के लिए चेकबॉक्स चुनें।',
  },
  campaigns: {
    headerTitle: 'विशेष स्वास्थ्य देखभाल',
    recommendedTitle: 'अनुशंसित पैकेज और जाँचें',
    faqsTitle: 'सामान्य प्रश्न',
  },
  reviews: {
    headerTitle: 'सत्यापित समीक्षाएं',
    ratingSummaryTitle: 'ग्राहक रेटिंग विवरण',
    starsCount: '{n} स्टार',
    filterVerified: 'सत्यापित',
    filterWithText: 'लिखित समीक्षा',
    filterNewest: 'नवीनतम',
    verifiedBadge: 'सत्यापित',
    verifiedCustomer: 'सत्यापित ग्राहक',
    pilotBadge: 'पायलट ग्राहक',
    srotasReplyLabel: 'Srotas केयर टीम का उत्तर',
    emptyTitle: 'Srotas पर नया', // needs translator review
    emptyDesc: 'अपना अनुभव साझा करने वाले पहले व्यक्ति बनें।', // needs translator review
    backCta: 'चेकअप देखें',
  },
  rxFlow: {
    stepperScan: 'स्कैन',
    stepperTests: 'जाँचें',
    stepperBook: 'बुक',
    close: 'बंद करें',
    back: 'पीछे',
    continue: 'आगे बढ़ें',
    confirmBooking: 'बुकिंग कन्फर्म करें',
    s0: {
      title: 'अपना पर्चा अपलोड करें',
      subline: 'हम इसे कुछ ही सेकंड में पढ़ लेते हैं। बिल्कुल मुफ्त। 24x7 कभी भी अपलोड करें।',
      scanCamera: 'कैमरे से स्कैन करें',
      scanCameraSub: 'गाइडेड डॉक्यूमेंट स्कैनर, अधिकतम 5 पेज',
      chooseFile: 'फ़ोटो या PDF चुनें',
      chooseFileSub: 'फ़ोन से JPG, PNG या क्लिनिक PDF चुनें',
      sendWhatsApp: 'WhatsApp पर भेजें',
      sendWhatsAppSub: 'WhatsApp पर पर्चा भेजें और बुकिंग में मदद पाएं',
      reuseRecent: 'Dr. {name} का {date} वाला पर्चा उपयोग करें',
      reuseRecentSub: 'सीधे मिली जाँचों और स्लॉट बुकिंग पर जाएँ',
      validToggle: 'सही पर्चा कैसा होना चाहिए?',
      validDoctor: 'डॉक्टर और क्लिनिक का नाम',
      validDate: 'तारीख (6 महीने के भीतर)',
      validPatient: 'मरीज़ का नाम',
      validTests: 'लिखी गई लैब जाँचें',
      examplesHeading: 'अच्छी बनाम खराब फ़ोटो के उदाहरण',
      goodLabel: 'सही',
      badLabel: 'बचें',
      goodFlatBright: 'सीधा और साफ़',
      goodFlatBrightDesc: 'अच्छी रोशनी में पूरा पर्चा साफ़ दिखे',
      badCropped: 'किनारा कटा हुआ',
      badCroppedDesc: 'तारीख या जाँचें कट गई हों',
      badBlurry: 'धुंधली लिखावट',
      badBlurryDesc: 'फ़ोटो फ़ोकस में न हो',
      badGlare: 'फ़्लैश की चमक',
      badGlareDesc: 'चमक से जाँच का नाम छिप जाए',
      consentTitle: 'पर्चे की गोपनीयता',
      consentBody: `पर्चे में आपकी निजी स्वास्थ्य जानकारी होती है। अपलोड करने पर आप जाँचें पढ़ने के लिए ${brand.nameHi} के साथ इसे निजी तौर पर साझा करने की सहमति देते हैं। इसे केवल आप और हमारी केयर टीम देख सकती है और आप इसे कभी भी हटा सकते हैं।`,
      consentCheckbox: 'मैं इस पर्चे को पढ़ने और मेरे रिकॉर्ड्स में सुरक्षित रखने की सहमति देता हूँ',
      consentRequired: 'पर्चा अपलोड करने के लिए कृपया ऊपर दी गई सहमति चुनें।',
      offlineBannerTitle: 'आप अभी ऑफ़लाइन हैं',
      offlineBannerBody: 'कैप्चर किए गए पेज ड्राफ़्ट में सुरक्षित रहेंगे और इंटरनेट आने पर अपने-आप अपलोड हो जाएँगे।',
      offlineDraftReady: 'ड्राफ़्ट अब अपलोड के लिए तैयार है',
      offlineDraftUploadNow: 'ड्राफ़्ट अभी पढ़ें',
    },
    s1: {
      title: 'पर्चा स्कैन करें',
      pageCounter: 'पेज {current} / {max}',
      hintAlign: 'पूरे पर्चे को फ्रेम के अंदर रखें',
      hintMoveCloser: 'कैमरा थोड़ा पास लाएँ',
      hintTooDark: 'रोशनी कम है',
      hintGlare: 'चमक आ रही है, फ़ोन थोड़ा झुकाएँ',
      hintHoldSteady: 'हाथ स्थिर रखें',
      hintCaptured: 'फ़ोटो मिल गई',
      torchOn: 'फ़्लैश चालू',
      torchOff: 'फ़्लैश बंद',
      galleryShortcut: 'गैलरी',
      captureBtn: 'कैप्चर',
      autoCaptureOn: 'ऑटो',
      cameraUnavailableTitle: 'कैमरा अनुमति बंद है',
      cameraUnavailableBody: 'लाइव स्कैन के लिए ब्राउज़र या फ़ोन सेटिंग्स में कैमरा अनुमति चालू करें, या गैलरी से फ़ोटो चुनें।',
      openSettings: 'सेटिंग्स खोलें',
      settingsHint: 'ब्राउज़र के एड्रेस बार में लॉक/सेटिंग आइकन दबाएँ, Camera को Allow करें, फिर पुनः प्रयास करें दबाएँ।',
      retryCamera: 'फिर से कोशिश करें',
      chooseFromGallery: 'गैलरी से चुनें',
      choosePdf: 'PDF चुनें',
      maxPagesAlert: 'अधिकतम 5 पेज जोड़े जा सकते हैं।',
    },
    s2: {
      title: 'पेज जाँचें',
      subtitle: 'जाँचें पढ़ने से पहले फ़ोटो की स्पष्टता देख लें',
      pageTab: 'पेज {n}',
      pdfDocument: 'PDF फ़ाइल',
      qualityGood: 'स्पष्ट',
      qualityBlurry: 'धुंधला, फिर से लें',
      qualityDark: 'अँधेरा है',
      qualityGlare: 'चमक है',
      cropBtn: 'क्रॉप',
      cropDone: 'लागू करें',
      cropHint: 'केवल पर्चा फ्रेम में रखने के लिए किनारे समायोजित करें।',
      rotateBtn: 'घुमाएँ',
      clearerBtn: 'और साफ़ करें',
      clearerActive: 'स्पष्ट मोड चालू',
      retakeBtn: 'फिर से लें',
      moveLeft: 'पहले लाएँ',
      moveRight: 'बाद में करें',
      deletePage: 'पेज हटाएँ',
      addAnother: 'एक और पेज जोड़ें',
      compressedBadge: 'फ़ाइल साइज संतुलित',
      notesLabel: 'केयर टीम के लिए नोट (वैकल्पिक)',
      notesPlaceholder: 'कोई विशेष बात लिखें...',
      offlineSaveDraft: 'ऑफ़लाइन ड्राफ़्ट सहेजें',
      draftSavedMsg: 'ड्राफ़्ट सुरक्षित कर लिया गया है। इंटरनेट जुड़ते ही यह अपने-आप अपलोड हो जाएगा।',
    },
    s3: {
      title: 'पर्चा पढ़ा जा रहा है',
      step1: 'आपका पर्चा पढ़ा जा रहा है',
      step2: 'जाँचें खोजी जा रही हैं',
      step3: 'Srotas कैटलॉग से मिलान',
      privacyLine: 'इसे केवल आप और हमारी केयर टीम ही देख सकती है।',
      cancel: 'रद्द करें',
      notRxTitle: 'यह डॉक्टर का पर्चा नहीं लग रहा है।',
      notRxDesc: 'कृपया डॉक्टर के परामर्श की पर्ची या लिखी जाँचों की साफ़ फ़ोटो अपलोड करें।',
      retakePhoto: 'दूसरी फ़ोटो लें',
      chooseAnotherFile: 'दूसरी फ़ाइल चुनें',
      failTitle: 'रीडिंग पूरी नहीं हो सकी',
      failDesc: 'चिंता न करें — आपके पेज सुरक्षित हैं। अभी फिर से प्रयास करें या हमारी केयर टीम को पढ़ने दें।',
      retryRead: 'फिर से पढ़ें',
      sendToTeam: 'केयर टीम को पढ़ने दें',
      timeoutNote: 'अपेक्षा से अधिक समय लग रहा है। आपकी सुविधा के लिए इसे हमारी केयर टीम को भेजा जा रहा है।',
      unreadableNote: 'कुछ लिखावट स्पष्ट नहीं थी। हमारी केयर टीम इसे पढ़कर आपको सही जाँचें भेजेगी।',
    },
    s4: {
      foundCount: 'हमें {count} जाँचें मिलीं',
      foundCountSingular: 'हमें 1 जाँच मिली',
      noAutoMatched: 'नीचे दी गई पंक्तियाँ देखें',
      reviewLineTrust: 'AI द्वारा मिलान, हमारी टीम द्वारा जाँचा गया',
      teamCheckNote: 'जब तक आप पुष्टि नहीं करते, लैब को कुछ नहीं भेजा जाता। केवल पक्की की गई जाँचें लैब भेजी जाती हैं।',
      doctorChip: 'Dr. {name}',
      dateChip: 'तारीख: {date}',
      patientChip: 'मरीज़: {name}',
      statusMatched: 'मिलान हुआ',
      statusCheckThis: 'इसे जाँचें',
      writtenPrefix: 'लिखा हुआ:',
      pickOneHint: 'लिखावट में संदेह — सही जाँच चुनें:',
      removeLabel: 'हटाएँ',
      addTestBtn: 'जाँच जोड़ें',
      searchTestPlaceholder: 'Srotas में जाँच खोजें...',
      addBtn: 'जोड़ें',
      addedBtn: 'जुड़ गया',
      needsTeamTitle: 'हमारी टीम देखेगी',
      needsTeamDesc: 'ये पंक्तियाँ स्पष्ट नहीं मिल पाईं। हमारा सलाहकार इन्हें जाँचकर जोड़ देगा।',
      askAdvisorBtn: 'सलाहकार से पूछें',
      notAvailableTitle: 'उपलब्ध नहीं है',
      notAvailableBadge: 'उपलब्ध नहीं',
      nearestLabel: 'निकटतम विकल्प:',
      useNearest: 'यह जोड़ें',
      smartSavingBadge: 'स्मार्ट बचत',
      smartSavingTitle: '{pkgName} में ये {count} जाँचें और अन्य टेस्ट ₹{pkgPrice} में शामिल हैं (बचत ₹{saveAmount})',
      smartSavingSub: 'अलग-अलग कुल ₹{separateSum} बनाम पैकेज ₹{pkgPrice}',
      smartSavingSwap: 'पैकेज चुनें',
      smartSavingDismiss: 'अलग जाँचें रखें',
      smartSavingApplied: '{pkgName} चुना गया (बचत ₹{saveAmount})',
      undoPackage: 'वापस अलग जाँचें रखें',
      partnerBadge: 'पार्टनर केंद्र पर',
      partnerNote: 'स्कैन और विशेष जाँचें हमारे सलाहकार के कॉलबैक द्वारा बुक होती हैं।',
      warnOldRxTitle: 'पर्चा {months} महीने से अधिक पुराना है',
      warnOldRxBody: 'इस पर्चे की तारीख {date} है। आप फिर भी बुक कर सकते हैं या सलाहकार से बात कर सकते हैं।',
      warnMismatchTitle: 'मरीज़ का नाम अलग दिख रहा है',
      warnMismatchBody: 'पर्चे पर "{detected}" लिखा है, जबकि चुना गया सदस्य "{member}" है। कृपया पुष्टि करें।',
      warnMismatchSwitch: '{member} के लिए पक्का करें',
      warnMismatchKeep: 'किसी अन्य के लिए बुक करें',
      warnDuplicateTitle: 'ये जाँचें पहले से बुक हैं',
      warnDuplicateBody: 'आपने ये जाँचें {date} को ({orderId}) में बुक की थीं। दोबारा बुक करने से पहले जाँच लें।',
      proceedPartnerCallback: 'पार्टनर कॉलबैक अनुरोध करें',
      proceedToSlot: 'सदस्य और स्लॉट चुनें',
      emptySelectionWarn: 'आगे बढ़ने के लिए कम से कम एक जाँच जोड़ें।',
    },
    s5: {
      title: 'किसके लिए, कहाँ, कब',
      memberHeading: 'किसकी जाँच है',
      addMember: 'नया सदस्य जोड़ें',
      memberNamePh: 'पूरा नाम',
      memberRelationPh: 'रिश्ता (जैसे माँ, बेटा)',
      memberDobLabel: 'जन्म तिथि',
      saveMember: 'सदस्य सहेजें',
      minorTitle: 'अभिभावक की उपस्थिति आवश्यक (18 वर्ष से कम)',
      minorBody: '{name} के होम कलेक्शन के समय वयस्क माता-पिता या अभिभावक का उपस्थित रहना आवश्यक है।',
      guardianNamePh: 'माता-पिता / अभिभावक का नाम',
      addressHeading: 'सैंपल लेने का पता',
      locateMe: 'लोकेशन लें',
      locating: 'पिनकोड जाँचा जा रहा है...',
      addAddress: 'नया पता जोड़ें',
      addressLinePh: 'मकान / फ्लैट / गली',
      localityPh: 'इलाका (जैसे Green Park, New Delhi)',
      pincodePh: '6 अंकों का दिल्ली पिनकोड',
      saveAddress: 'पता सहेजें',
      fastingHeading: 'फास्टिंग निर्देश',
      fastingAutoLine: '10-12 घंटे का उपवास: आज रात 8:00 बजे तक भोजन कर लें। सादा पानी पी सकते हैं।',
      noFastingLine: 'चुनी गई जाँचों के लिए उपवास की आवश्यकता नहीं है।',
      slotHeading: 'सैंपल कलेक्शन स्लॉट चुनें',
      morningBand: 'सुबह (6 AM – 12 PM)',
      eveningBand: 'शाम (4 PM – 8 PM)',
      earliestBadge: 'सबसे पहले',
      partnerSkipTitle: 'स्लॉट कॉल पर तय होगा',
      partnerSkipBody: 'स्कैन और पार्टनर-केंद्र जाँचों के लिए 30 मिनट में कॉल करके नजदीकी केंद्र पर समय तय किया जाएगा।',
      reviewPayBtn: 'समीक्षा और भुगतान',
    },
    s6: {
      title: 'समीक्षा और भुगतान',
      testsHeading: 'चुनी गई जाँचें ({count})',
      collectionAt: 'होम कलेक्शन • {slot}',
      collectionPartner: 'पार्टनर केंद्र कॉलबैक',
      patientLine: 'मरीज़: {name}',
      itemTotal: 'जाँच राशि',
      packageSaving: 'पैकेज बचत',
      collectionFeeLabel: 'होम कलेक्शन', // needs translator review
      freeHomeBanner: 'होम कलेक्शन', // needs translator review
      addMoreForFree: 'मुफ्त होम कलेक्शन के लिए Rs {gap} और जोड़ें', // needs translator review
      freeLabel: 'मुफ्त',
      walletHeading: 'Srotas वॉलेट का उपयोग करें',
      walletAvailable: 'उपलब्ध: ₹{balance}',
      walletApply: 'वॉलेट राशि लागू करें',
      paymentHeading: 'भुगतान का तरीका',
      upiMethod: 'UPI (GPay, PhonePe, Paytm)',
      cardMethod: 'डेबिट / क्रेडिट कार्ड',
      netbankingMethod: 'नेटबैंकिंग',
      payAtCollectionMethod: 'सैंपल कलेक्शन के समय भुगतान (UPI / नकद)',
      totalPayable: 'कुल देय राशि',
      noSurprisesNote: 'पुष्टि करने से पहले ही अंतिम राशि दिखाई जाती है — कोई अतिरिक्त शुल्क नहीं।',
      confirmBookingBtn: 'बुकिंग पक्की करें • ₹{total}',
      confirmCallbackBtn: 'पार्टनर कॉलबैक पक्का करें',
    },
    s7: {
      badge: 'बुकिंग पक्की हुई',
      callbackBadge: 'कॉलबैक अनुरोध प्राप्त',
      title: 'आपकी जाँचें बुक हो गई हैं',
      callbackTitle: 'केयर टीम जल्द कॉल करेगी',
      orderIdLabel: 'ऑर्डर ID',
      rxIdLabel: 'पर्चा ID',
      savedInRecords: 'पर्चा रिकॉर्ड्स में सहेजा गया',
      whatsAppSent: 'WhatsApp पर पुष्टि भेजी गई',
      nextHeading: 'आगे क्या होगा',
      nextStep1: 'केयर टीम आपकी पक्की जाँच सूची की समीक्षा करेगी',
      nextStep2: '{slot} के लिए प्रशिक्षित फ़्लेबोटोमिस्ट असाइन किया जाएगा',
      nextStep3: 'डिजिटल रिपोर्ट + रिपोर्ट स्टोरी प्राप्त होगी',
      nextPartnerStep2: 'केयर टीम नजदीकी पार्टनर केंद्र के समय के लिए कॉल करेगी',
      trackProgress: 'पर्चे की स्थिति ट्रैक करें',
      doneBtn: 'होम पर वापस जाएँ',
    },
    s8: {
      title: 'केयर टीम बुकिंग',
      headline: 'हमारी केयर टीम इसे पढ़कर आपके लिए बुक करेगी',
      promiseWindowOpen: 'हमारे सलाहकार 30 मिनट के भीतर कॉल करेंगे (सुबह 7 से रात 10 बजे; अन्यथा सुबह 9 बजे तक)।',
      promiseAfterHours: 'हमारे सलाहकार सुबह 7 से रात 10 बजे तक उपलब्ध हैं। हम आपको सुबह 9 बजे तक कॉल करेंगे।',
      chatWhatsApp: 'WhatsApp पर चैट करें',
      callTeam: 'केयर टीम को कॉल करें',
      callbackConfirmTitle: 'पर्चा सलाहकार को भेजा गया ({rxId})',
      callbackConfirmSub: 'आपके पेज रिकॉर्ड्स > पर्चे में सुरक्षित हैं।',
      advisorSendListBtn: 'पूर्वावलोकन: सलाहकार द्वारा भेजी गई सूची देखें',
      advisorSendListHint: 'सलाहकार की जांच के बाद मिली जाँचों की पुष्टि करने का अनुभव देखें।',
      trackInRecords: 'रिकॉर्ड्स में स्थिति देखें',
    },
    s9: {
      trackerHeading: 'लाइव पर्चा ट्रैकर',
      stage1: 'अपलोड हुआ',
      stage2: 'समीक्षित',
      stage3: 'जाँचें पक्की',
      stage4: 'स्लॉट बुक',
      stage5: 'सैंपल लिया गया',
      stage6: 'रिपोर्ट तैयार',
      privacyBadge: 'केवल आपके और संबंधित केयर टीम के लिए निजी',
      deleteRxBtn: 'पर्चा हटाएँ',
      confirmDeleteTitle: 'यह पर्चा हटाएँ?',
      confirmDeleteBody: '{id} से जुड़े सभी पेज और नोट आपके रिकॉर्ड्स से स्थायी रूप से हट जाएँगे।',
      openReportStory: 'रिपोर्ट स्टोरी खोलें',
      resumeTests: 'जाँचें देखें और पक्की करें',
      retakeClearer: 'साफ़ फ़ोटो अपलोड करें',
      requestAdvisorHelp: 'सलाहकार से बात करें',
      reuploadBtn: 'एक और पेज जोड़ें',
    },
  },
  doctorsSection: {
    pageTitle: 'डॉक्टर', // needs translator review
    searchPlaceholder: 'डॉक्टर, लक्षण खोजें', // needs translator review
    voiceSearchHint: 'जैसे बुखार, ग्रीन पार्क या शुगर लिखकर खोजें', // needs translator review
    heroEyebrow: 'साउथ दिल्ली क्लिनिक्स', // needs translator review
    heroChip: 'साउथ दिल्ली में क्लिनिक विज़िट', // needs translator review
    heroTitle: 'समझ नहीं आ रहा किस डॉक्टर से मिलें?', // needs translator review
    heroSubtitle: 'अपनी समस्या बताएं। हम आपको सही विशेषज्ञ से जोड़ते हैं।', // needs translator review
    heroHeadlinePrefix: 'समझ नहीं आ रहा किस डॉक्टर से मिलें?', // needs translator review
    heroHeadlineAccent: '', // needs translator review
    heroHeadlineSuffix: '', // needs translator review
    heroSub: 'अपनी समस्या बताएं। हम आपको सही विशेषज्ञ से जोड़ते हैं।', // needs translator review
    heroCta: 'सही डॉक्टर चुनें', // needs translator review
    heroBenefits: ['सत्यापित डॉक्टर', 'मुफ़्त समय बदलाव', 'ऑनलाइन या क्लिनिक में भुगतान'], // needs translator review
    resumeBookingTitle: 'अपनी बुकिंग जारी रखें', // needs translator review
    resumeBookingCta: 'जारी रखें', // needs translator review
    reasonsTitle: 'परामर्श का कारण', // needs translator review
    reasonsSub: 'अपनी आवश्यकता के अनुसार चुनें', // needs translator review
    startRowFeelTitle: 'बताएं कैसा लग रहा है', // needs translator review
    startRowFeelSub: '3 आसान सवालों के जवाब दें', // needs translator review
    startRowSpecTitle: 'विशेषज्ञता चुनें', // needs translator review
    startRowSpecSub: '12 क्लिनिक विशेषज्ञताएं', // needs translator review
    startRowReportTitle: 'मेरे पास रिपोर्ट है', // needs translator review
    startRowReportSub: 'रिपोर्ट से सही डॉक्टर चुनें', // needs translator review
    specialitiesTitle: 'विशेषज्ञता चुनें', // needs translator review
    specialitiesSub: 'डॉक्टर का प्रकार चुनें', // needs translator review
    concernsTitle: 'आम लक्षण', // needs translator review
    concernsSub: 'डॉक्टर देखने के लिए लक्षण चुनें', // needs translator review
    quickFindsTitle: 'तुरंत खोजें', // needs translator review
    quickUnderFee: 'Rs {fee} से कम', // needs translator review
    availableTodayTitle: 'आज उपलब्ध', // needs translator review
    availableTodaySub: 'आपके पास सबसे जल्दी परामर्श', // needs translator review
    recentlyViewedTitle: 'हाल ही में देखे गए', // needs translator review
    howItWorksTitle: 'यह कैसे काम करता है', // needs translator review
    howItWorksSteps: [
      'अपनी समस्या चुनें', // needs translator review
      'डॉक्टर और समय चुनें', // needs translator review
      'क्लिनिक जाएँ और फॉलो-अप करें', // needs translator review
    ],
    familyRowTitle: 'परिवार के लिए परामर्श', // needs translator review
    familyRowSub: 'चुनें किसे देखभाल चाहिए', // needs translator review
    familyAddLabel: 'जोड़ें', // needs translator review
    forYouTitle: 'आपके लिए', // needs translator review
    forYouReadyTitle: 'आपकी {title} तैयार है', // needs translator review
    forYouReadySub: 'डॉक्टर से अपनी रिपोर्ट की समीक्षा कराएं', // needs translator review
    forYouReadySubSingle: 'डॉक्टर से अपनी रिपोर्ट की समीक्षा कराएं', // needs translator review
    forYouReadySubZero: 'डॉक्टर से अपनी रिपोर्ट की समीक्षा कराएं', // needs translator review
    forYouFindDoctorBtn: 'डॉक्टर से सलाह लें', // needs translator review
    forYouNoReportTitle: 'पहले जाँच, फिर परामर्श', // needs translator review
    forYouNoReportSub: 'घर पर ब्लड टेस्ट बुक करें, फिर डॉक्टर से रिपोर्ट दिखाएं', // needs translator review
    forYouBookTestBtn: 'टेस्ट बुक करें', // needs translator review
    forYouUploadBtn: 'रिपोर्ट अपलोड करें', // needs translator review
    forYouReportLine: '{title} · {n} मान चर्चा योग्य', // needs translator review
    forYouReportLineZero: '{title} · चर्चा के लिए तैयार', // needs translator review
    forYouSeeDoctorBtn: 'डॉक्टर से सलाह लें', // needs translator review
    forYouReviewedTitle: 'फॉलो-अप विज़िट प्लान करें', // needs translator review
    forYouReviewedLine: 'आपकी ताज़ा रिपोर्ट की समीक्षा हो चुकी है', // needs translator review
    forYouCheckupBtn: 'डॉक्टर खोजें', // needs translator review
    forYouUploadTitle: 'क्या हाल की लैब रिपोर्ट है?', // needs translator review
    forYouUploadLine: 'विज़िट के साथ रिपोर्ट साझा करें', // needs translator review
    forYouMatchBtn: 'डॉक्टर मैच करें', // needs translator review
    helpChoosingTitle: 'केयर सलाहकार से बात करें', // needs translator review
    helpChoosingSub: 'प्रतिदिन, सुबह 7 से रात 10 बजे', // needs translator review
    helpCallBtn: 'अभी कॉल करें', // needs translator review
    helpCallbackBtn: 'कॉल अनुरोध करें', // needs translator review
    calmDisclaimer: 'स्रोतस क्लिनिक परामर्श बुक करने में मदद करता है। यह चिकित्सीय सलाह का विकल्प नहीं है। आपातकाल में 112 पर कॉल करें।', // needs translator review
    yearsShort: '{n} वर्ष', // needs translator review
    minWalk: '{n} मिनट पैदल', // needs translator review
    metroLabel: '{metro} मेट्रो', // needs translator review
    todayAt: 'आज, {time}', // needs translator review
    tomorrowAt: 'कल, {time}', // needs translator review
    nextDayAt: '{day}, {time}', // needs translator review
    nextPrefix: 'अगला उपलब्ध: ', // needs translator review
    freeFollowUpTag: '{n} दिन निःशुल्क फॉलो-अप', // needs translator review
    registrationVerified: 'पंजीकरण सत्यापित', // needs translator review
    newDoctorBadge: 'नया', // needs translator review
    bookBtn: 'बुक करें', // needs translator review
    bookVisitBtn: 'विज़िट बुक करें', // needs translator review
    directionsBtn: 'दिशा-निर्देश', // needs translator review
    viewAllBtn: 'सभी देखें', // needs translator review
    seeAllBtn: 'सभी देखें', // needs translator review
    allChip: 'सभी', // needs translator review
    todayChip: 'आज', // needs translator review
    tomorrowChip: 'कल', // needs translator review
    thisWeekChip: 'इस सप्ताह', // needs translator review
    femaleChip: 'महिला डॉक्टर', // needs translator review
    nearbyChip: 'पास में', // needs translator review
    hindiChip: 'हिंदी', // needs translator review
    freeFollowUpChip: 'निःशुल्क फॉलो-अप', // needs translator review
    filtersBtn: 'फ़िल्टर', // needs translator review
    sortBtn: 'क्रमबद्ध करें', // needs translator review
    noDoctorsTitle: 'इन फ़िल्टर से कोई डॉक्टर नहीं मिला', // needs translator review
    noDoctorsSub: 'कृपया एक फ़िल्टर हटाएँ या नए स्लॉट खुलने पर सूचना पाएँ।', // needs translator review
    widenFiltersBtn: 'फ़िल्टर बदलें', // needs translator review
    notifyMeBtn: 'सूचित करें', // needs translator review
    noAreaDoctorsTitle: 'आपके क्षेत्र में अभी डॉक्टर उपलब्ध नहीं हैं।', // needs translator review
    noAreaDoctorsSub: 'अपना पिनकोड साझा करें, पास में क्लिनिक खुलने पर हम सूचित करेंगे।', // needs translator review
    searchTitle: 'डॉक्टर खोजें', // needs translator review
    searchEmptyTitle: 'हमें वह परिणाम नहीं मिला', // needs translator review
    searchEmptySub: 'डॉक्टर मैच आज़माएँ या केयर सलाहकार से बात करें।', // needs translator review
    recentSearchesTitle: 'हाल की खोजें', // needs translator review
    clearLabel: 'साफ़ करें', // needs translator review
    quickIdeasTitle: 'ये खोज कर देखें', // needs translator review
    matchedDoctorsHeading: 'डॉक्टर', // needs translator review
    matchedSpecialitiesHeading: 'विशेषज्ञताएं', // needs translator review
    matchedConcernsHeading: 'समस्याएं', // needs translator review
    matchedAreasHeading: 'इलाके', // needs translator review
    allSpecialitiesTitle: 'विशेषज्ञताएं', // needs translator review
    tabSpecialities: 'विशेषज्ञताएं', // needs translator review
    tabConcerns: 'समस्याएं', // needs translator review
    tabAreas: 'इलाके', // needs translator review
    concernsAzTitle: 'समस्याएं (A से Z)', // needs translator review
    areasListTitle: 'साउथ दिल्ली क्लिनिक', // needs translator review
    doctorMatchPageTitle: 'डॉक्टर मैच', // needs translator review
    matchStep1Label: 'चरण 1/3 · सदस्य और हिस्सा', // needs translator review
    matchStep1Title: 'किसे देखभाल चाहिए?', // needs translator review
    matchStep1AreaTitle: 'परेशानी कहाँ है?', // needs translator review
    matchStep1Sub: 'सदस्य चुनें, फिर शरीर का एक क्षेत्र चुनें।', // needs translator review
    matchStep2Label: 'चरण 2/3 · लक्षण', // needs translator review
    matchStep2Title: 'आप क्या महसूस कर रहे हैं?', // needs translator review
    matchStep2Sub: 'अधिकतम 3 लक्षण और अवधि चुनें।', // needs translator review
    matchStep3Label: 'चरण 3/3 · सुरक्षा जाँच', // needs translator review
    matchStep3Title: 'त्वरित सुरक्षा जाँच', // needs translator review
    matchStep3Sub: 'जाँचें कि इनमें से कोई गंभीर संकेत अभी तो नहीं है।', // needs translator review
    matchResultHeadline: 'हम {specialty} की सलाह देते हैं', // needs translator review
    addMemberLabel: 'जोड़ें', // needs translator review
    showAsListBtn: 'सूची देखें', // needs translator review
    showAsTilesBtn: 'शरीर के हिस्से देखें', // needs translator review
    pickUpTo3Symptoms: 'अधिकतम 3 लक्षण चुनें', // needs translator review
    durationLabel: 'यह कब से है?', // needs translator review
    durationToday: 'आज', // needs translator review
    durationFewDays: '2 से 3 दिन', // needs translator review
    durationWeekPlus: 'लगभग एक सप्ताह', // needs translator review
    durationOngoing: 'एक महीने से अधिक', // needs translator review
    noneOfTheseCta: 'इनमें से कोई नहीं', // needs translator review
    safetyFlagSelectedCta: 'आपातकालीन सहायता खोलें', // needs translator review
    matchResultReasonFallback: 'आपकी समस्या के लिए यह पहला सही कदम है।', // needs translator review
    matchResultReportReason: 'आपकी ताज़ा रिपोर्ट के लिए {specialty} विचार करने योग्य डॉक्टर हैं।', // needs translator review
    matchNotDiagnosisNote: 'यह सही विशेषज्ञ तक मार्गदर्शन है, निदान नहीं।', // needs translator review
    doctorsForYouTitle: 'आपके लिए डॉक्टर', // needs translator review
    testsLikeTheseLabel: 'डॉक्टर अक्सर ऐसे टेस्ट की सलाह देते हैं', // needs translator review
    refineResultsLabel: 'सुधारें', // needs translator review
    seeAllDoctorsBtn: 'सभी डॉक्टर देखें', // needs translator review
    startOverBtn: 'फिर से शुरू करें', // needs translator review
    reportConsultTitle: 'रिपोर्ट पर चर्चा करें', // needs translator review
    reportPickTitle: 'चर्चा के लिए रिपोर्ट चुनें', // needs translator review
    reportPickSub: 'चुनें कि आप किस रिपोर्ट पर डॉक्टर से बात करना चाहते हैं।', // needs translator review
    reportValuesCount: '{n} मान चर्चा योग्य', // needs translator review
    reportOneValueCount: '1 मान चर्चा योग्य', // needs translator review
    reportAllInRange: 'सभी मान सामान्य सीमा में', // needs translator review
    reportUploadedType: 'अपलोड की गई रिपोर्ट', // needs translator review
    reportSummaryHeading: 'चर्चा योग्य मान', // needs translator review
    reportViewStoryLink: 'रिपोर्ट स्टोरी में देखें', // needs translator review
    reportConsiderLabel: 'विचार करने योग्य डॉक्टर प्रकार', // needs translator review
    reportSeeDoctorsCta: 'डॉक्टर देखें', // needs translator review
    reportNoReportsTitle: 'अभी कोई रिपोर्ट नहीं जुड़ी है', // needs translator review
    reportNoReportsSub: 'लैब रिपोर्ट अपलोड करें या 3 आसान सवालों के जवाब दें।', // needs translator review
    reportUploadCta: 'रिपोर्ट अपलोड करें', // needs translator review
    filtersPageTitle: 'फ़िल्टर', // needs translator review
    filterAvailabilityHeading: 'उपलब्धता', // needs translator review
    availAny: 'कोई भी आगामी दिन', // needs translator review
    availToday: 'आज', // needs translator review
    availTomorrow: 'कल', // needs translator review
    availThisWeek: 'अगले 7 दिन', // needs translator review
    filterGenderHeading: 'जेंडर', // needs translator review
    genderAny: 'कोई भी', // needs translator review
    genderFemale: 'महिला', // needs translator review
    genderMale: 'पुरुष', // needs translator review
    filterLanguageHeading: 'अन्य भाषाएं', // needs translator review
    langAny: 'कोई भी', // needs translator review
    filterFeeHeading: 'परामर्श शुल्क', // needs translator review
    feeAny: 'सभी शुल्क', // needs translator review
    filterExpHeading: 'अनुभव', // needs translator review
    expAny: 'कोई भी', // needs translator review
    exp5Plus: '5+ वर्ष', // needs translator review
    exp10Plus: '10+ वर्ष', // needs translator review
    exp15Plus: '15+ वर्ष', // needs translator review
    filterAreaHeading: 'स्थान', // needs translator review
    anyLocality: 'सभी इलाके', // needs translator review
    filterFacilitiesHeading: 'क्लिनिक सुविधाएं', // needs translator review
    filterFollowUpHeading: 'फॉलो-अप नीति', // needs translator review
    freeFollowUpOnly: 'निःशुल्क फॉलो-अप शामिल', // needs translator review
    resetBtn: 'सभी हटाएँ', // needs translator review
    showXDoctors: '{count} डॉक्टर देखें', // needs translator review
    show1Doctor: '1 डॉक्टर देखें', // needs translator review
    sortPageTitle: 'क्रमबद्ध करें', // needs translator review
    sortFit: 'अनुशंसित', // needs translator review
    sortFitSub: 'विशेषज्ञता मिलान, सबसे जल्दी स्लॉट और पास का क्लिनिक', // needs translator review
    sortEarliest: 'सबसे जल्दी उपलब्ध', // needs translator review
    sortEarliestSub: 'जिनके पास सबसे जल्दी क्लिनिक समय उपलब्ध है', // needs translator review
    sortNearest: 'नजदीकी', // needs translator review
    sortNearestSub: 'आपके क्षेत्र और मेट्रो स्टेशन के सबसे पास', // needs translator review
    sortFeeLow: 'शुल्क: कम से अधिक', // needs translator review
    sortFeeLowSub: 'कम परामर्श शुल्क वाले डॉक्टर पहले', // needs translator review
    sortFeeHigh: 'शुल्क: अधिक से कम', // needs translator review
    sortFeeHighSub: 'अधिक परामर्श शुल्क वाले डॉक्टर पहले', // needs translator review
    sortExpHigh: 'सबसे अनुभवी', // needs translator review
    sortExpHighSub: 'अधिक अनुभव वाले विशेषज्ञ पहले', // needs translator review
    notifyPageTitle: 'सूचित करें', // needs translator review
    notifyHeroTitle: 'नए क्लिनिक स्लॉट की सूचना पाएँ', // needs translator review
    notifyHeroSub: 'पास के अपडेट के लिए एक बार पिनकोड साझा करें।', // needs translator review
    notifyTopicLabel: 'अपडेट प्राथमिकताएं', // needs translator review
    notifyTopicClinics: 'मेरे पिनकोड के पास नए क्लिनिक', // needs translator review
    notifyTopicSpecialty: 'अतिरिक्त विशेषज्ञ स्लॉट', // needs translator review
    notifyMobileLabel: 'मोबाइल नंबर', // needs translator review
    notifyPincodeLabel: 'पिनकोड', // needs translator review
    notifySpecialtyLabel: 'विशेषज्ञता (वैकल्पिक)', // needs translator review
    notifySubmitBtn: 'अनुरोध सहेजें', // needs translator review
    notifyConfirmedTitle: 'प्राथमिकता सहेजी गई', // needs translator review
    notifyConfirmedSub: '{pincode} के लिए सहेजा गया। केवल प्रासंगिक क्लिनिक अपडेट।', // needs translator review
    emergencyPageTitle: 'आपातकालीन सहायता', // needs translator review
    emergencyHeadline: 'तुरंत आपातकालीन देखभाल लें', // needs translator review
    emergencySub: 'सीने में दर्द, सांस लेने में कठिनाई, अचानक कमजोरी या अधिक रक्तस्राव में तुरंत अस्पताल जाएं।', // needs translator review
    emergencyCall112: '112 पर कॉल करें', // needs translator review
    emergencyNearestHospital: 'नजदीकी अस्पताल खोजें', // needs translator review
    helplinePageTitle: 'आप अकेले नहीं हैं', // needs translator review
    helplineHeadline: 'अभी किसी प्रशिक्षित विशेषज्ञ से बात करें', // needs translator review
    helplineSub: 'भारत भर में 24 घंटे निःशुल्क और गोपनीय मानसिक स्वास्थ्य सहायता उपलब्ध है।', // needs translator review
    helplineCallTeleManas: 'Tele-MANAS {number} पर कॉल करें', // needs translator review
    helplineCallAdvisor: 'केयर सलाहकार से बात करें', // needs translator review
    helplineAdvisorHours: 'स्रोतस स्वास्थ्य सलाहकार {hours} उपलब्ध हैं', // needs translator review
    emergencyGoBack: 'वापस जाएँ', // needs translator review
    emergencyDoctorsHome: 'डॉक्टर होम पर जाएँ', // needs translator review
    errorTitle: 'अभी डॉक्टर लोड नहीं हो सके', // needs translator review
    errorSub: 'कृपया पुनः प्रयास करें या डॉक्टर पर वापस जाएँ।', // needs translator review
    tryAgainBtn: 'पुनः प्रयास करें', // needs translator review
    goToDoctorsBtn: 'डॉक्टर पर जाएँ', // needs translator review
    offlineBanner: 'आप ऑफ़लाइन हैं। आपका विवरण सहेजा गया है।', // needs translator review
    profileTitle: 'डॉक्टर प्रोफ़ाइल', // needs translator review
    saveLabel: 'सहेजें', // needs translator review
    savedLabel: 'सहेजा गया', // needs translator review
    shareLabel: 'साझा करें', // needs translator review
    linkCopied: 'डॉक्टर लिंक कॉपी हो गया', // needs translator review
    statExperience: 'अनुभव', // needs translator review
    statLanguages: 'भाषाएं', // needs translator review
    statPatientRating: 'मरीज़ रेटिंग', // needs translator review
    statReviews: 'समीक्षाएं', // needs translator review
    aboutTitle: '{name} के बारे में', // needs translator review
    expertiseTitle: 'विशेषज्ञता क्षेत्र', // needs translator review
    credentialsTitle: 'योग्यता और पंजीकरण', // needs translator review
    includedWithVisitTitle: 'आपकी विज़िट में शामिल', // needs translator review
    includedSummaryLine: 'विज़िट सारांश माई हेल्थ में सहेजा जाता है', // needs translator review
    includedReportsLine: 'विज़िट से पहले अपनी रिपोर्ट साझा करें', // needs translator review
    includedFollowUpLine: '{n} दिनों में निःशुल्क फॉलो-अप', // needs translator review
    includedRescheduleLine: '{hours} घंटे पहले तक निःशुल्क समय बदलाव', // needs translator review
    clinicTitle: 'क्लिनिक', // needs translator review
    viewClinicBtn: 'क्लिनिक देखें', // needs translator review
    facilitiesTitle: 'सुविधाएं', // needs translator review
    doctorsHereTitle: 'इस क्लिनिक के डॉक्टर', // needs translator review
    consultationFeeLabel: 'परामर्श शुल्क', // needs translator review
    freeRescheduleRule: '2 घंटे पहले तक निःशुल्क समय बदलाव', // needs translator review
    payOnlineOrClinicRule: 'ऑनलाइन या क्लिनिक पर भुगतान करें', // needs translator review
    reviewsTitle: 'मरीज़ समीक्षाएं', // needs translator review
    reviewNewOnSrotas: 'स्रोतस पर नए हैं। 5 विज़िट समीक्षाएं पूरी होने के बाद रेटिंग दिखती है।', // needs translator review
    reviewSubListening: 'सुनने का ध्यान', // needs translator review
    reviewSubClarity: 'स्पष्टता', // needs translator review
    reviewSubPunctuality: 'समय की पाबंदी', // needs translator review
    reviewSubClinic: 'क्लिनिक', // needs translator review
    reviewFilterAll: 'सभी', // needs translator review
    reviewFilterReplies: 'डॉक्टर के उत्तर के साथ', // needs translator review
    reviewFilterFiveStar: '5 स्टार', // needs translator review
    reviewFilterVerified: 'सत्यापित विज़िट', // needs translator review
    faqsTitle: 'सवाल-जवाब', // needs translator review
    similarDoctorsTitle: 'समान विशेषज्ञ डॉक्टर', // needs translator review
    verificationTitle: 'पंजीकरण सत्यापन', // needs translator review
    verificationHeadline: 'सत्यापित क्लिनिक डॉक्टर', // needs translator review
    verificationSub: 'स्रोतस से जुड़ने से पहले जाँचा गया।', // needs translator review
    verificationCouncilLine: 'राष्ट्रीय चिकित्सा आयोग या राज्य चिकित्सा परिषद के साथ पंजीकरण की जाँच की गई।', // needs translator review
    verificationIdentityLine: 'क्लिनिक रिकॉर्ड से सरकारी फोटो पहचान पत्र सत्यापित किया गया।', // needs translator review
    verificationReviewedLine: '{date} को प्रोफ़ाइल की समीक्षा की गई।', // needs translator review
    verificationWhatMeansTitle: 'सत्यापन का अर्थ', // needs translator review
    verificationMeansList: [
      'आधिकारिक चिकित्सा परिषद रजिस्टर पर सक्रिय डिग्री और पंजीकरण।',
      'क्लिनिक का पता और परामर्श समय सत्यापित।',
      'विवरण बदलने पर और नियमित रूप से पुनः जाँच।',
    ],
    bookingStep1Header: 'चरण 1/4 · किसके लिए विज़िट है?', // needs translator review
    bookingStep2Header: 'चरण 2/4 · तारीख और समय चुनें', // needs translator review
    bookingStep3Header: 'चरण 3/4 · विज़िट विवरण', // needs translator review
    bookingStep4Header: 'चरण 4/4 · समीक्षा और भुगतान', // needs translator review
    whoTitle: 'यह विज़िट किसके लिए है?', // needs translator review
    whoSub: 'परिवार का सदस्य चुनें या नया जोड़ें।', // needs translator review
    addNewMemberBtn: 'जोड़ें', // needs translator review
    continueBtn: 'जारी रखें', // needs translator review
    whenTitle: 'तारीख और समय चुनें', // needs translator review
    sessionMorning: 'सुबह', // needs translator review
    sessionAfternoon: 'दोपहर', // needs translator review
    sessionEvening: 'शाम', // needs translator review
    noSlotsOnDate: 'इस दिन कोई स्लॉट उपलब्ध नहीं है।', // needs translator review
    nextAvailableDayHint: 'अगला उपलब्ध दिन: {day}', // needs translator review
    notifyForEarlierBtn: 'सूचित करें', // needs translator review
    slotHeldLabel: 'स्लॉट {time} के लिए सुरक्षित', // needs translator review
    slotHoldExpiredLabel: 'आपका चुना गया समय समाप्त हो गया। कृपया फिर से चुनें।', // needs translator review
    slotTakenError: 'यह समय अभी बुक हो गया है। दूसरा चुनें।', // needs translator review
    duplicateBookingError: '{date} को {doctor} के साथ आपकी विज़िट पहले से बुक है।', // needs translator review
    offlineSavedError: 'आप ऑफ़लाइन हैं। आपका विवरण सहेजा गया है।', // needs translator review
    briefTitle: 'विज़िट विवरण', // needs translator review
    briefSub: 'वैकल्पिक। डॉक्टर को तैयारी में मदद करता है।', // needs translator review
    briefProgressLabel: '{pct}% पूर्ण', // needs translator review
    briefReasonTitle: 'आने का मुख्य कारण?', // needs translator review
    briefReasonChips: ['पहली विज़िट', 'फॉलो-अप', 'रिपोर्ट पर चर्चा', 'अन्य'],
    briefNoteLabel: 'संक्षिप्त नोट (वैकल्पिक)', // needs translator review
    briefNotePlaceholder: 'संक्षेप में लिखें कि आप क्या चर्चा करना चाहते हैं', // needs translator review
    briefDurationTitle: 'यह कब से है?', // needs translator review
    briefMedicationsTitle: 'वर्तमान दवाएं', // needs translator review
    briefMedicationsPlaceholder: 'दवा का नाम जोड़ें', // needs translator review
    briefAllergiesTitle: 'एलर्जी', // needs translator review
    briefAllergiesPlaceholder: 'कोई एलर्जी हो तो जोड़ें', // needs translator review
    briefQuestionsTitle: 'डॉक्टर के लिए अधिकतम 3 सवाल', // needs translator review
    briefQuestionPlaceholder: 'एक सवाल लिखें', // needs translator review
    briefShareReportsTitle: 'रिपोर्ट साझा करें', // needs translator review
    briefShareReportsEmpty: 'इस सदस्य की प्रोफ़ाइल में अभी कोई रिपोर्ट नहीं है।', // needs translator review
    briefBookTestBtn: 'टेस्ट बुक करें', // needs translator review
    briefAttachRxBtn: 'पर्चा संलग्न करें', // needs translator review
    briefAttachedRxBadge: 'पर्चा संलग्न है', // needs translator review
    briefConsentLine: 'रिपोर्ट साझा करके आप इस विज़िट के लिए क्लिनिक डॉक्टर को इन्हें दिखाने की सहमति देते हैं।', // needs translator review
    reviewPayTitle: 'समीक्षा और भुगतान', // needs translator review
    visitSummaryLabel: 'विज़िट विवरण', // needs translator review
    feeBreakdownTitle: 'बिल विवरण', // needs translator review
    bookingFeeLabel: 'बुकिंग शुल्क', // needs translator review
    srotasCashLabel: 'स्रोतस कैश', // needs translator review
    applySrotasCashBtn: 'Rs {amount} स्रोतस कैश उपयोग करें', // needs translator review
    totalPayableLabel: 'कुल देय राशि', // needs translator review
    paymentModeTitle: 'भुगतान का तरीका चुनें', // needs translator review
    payOnlineTitle: 'ऑनलाइन भुगतान करें', // needs translator review
    payOnlineSub: 'UPI, कार्ड या नेट बैंकिंग', // needs translator review
    payAtClinicTitle: 'क्लिनिक पर भुगतान करें', // needs translator review
    payAtClinicSub: 'विज़िट से 2 घंटे पहले हम पुष्टि के लिए त्वरित संदेश भेजेंगे।', // needs translator review
    freeCancelPolicyLine: '2 घंटे पहले तक निःशुल्क समय बदलाव या रद्दीकरण', // needs translator review
    payAmountBtn: 'Rs {amount} का भुगतान करें', // needs translator review
    confirmBookingBtn: 'बुकिंग की पुष्टि करें', // needs translator review
    paymentDeclinedTitle: 'भुगतान पूरा नहीं हो सका', // needs translator review
    paymentDeclinedSub: 'भुगतान पूरा नहीं हो सका। फिर प्रयास करें या क्लिनिक पर भुगतान करें।', // needs translator review
    retryPaymentBtn: 'फिर प्रयास करें', // needs translator review
    switchToClinicPayBtn: 'क्लिनिक पर भुगतान चुनें', // needs translator review
    releaseSlotBackBtn: 'स्लॉट छोड़ें और वापस जाएँ', // needs translator review
    testPaymentDeclineLabel: 'भुगतान असफलता परीक्षण (टेस्ट मोड)', // needs translator review
    howWeVerifyLink: 'सत्यापन कैसे होता है', // needs translator review
    atAGlanceTitle: 'मुख्य जानकारी', // needs translator review
    freeWithinDays: '{n} दिनों में निःशुल्क', // needs translator review
    addFamilyMemberTitle: 'परिवार का सदस्य जोड़ें', // needs translator review
    minorGuardianNotice: 'माता-पिता या अभिभावक बुकिंग करते हैं और साथ रहते हैं', // needs translator review
    caregiverRemindersLabel: 'माता-पिता के लिए बुकिंग कर रहे हैं? मुझे भी रिमाइंडर भेजें', // needs translator review
    reasonLeave: 'डॉक्टर अवकाश पर', // needs translator review
    reasonClosed: 'क्लिनिक बंद', // needs translator review
    reasonFull: 'सभी स्लॉट बुक', // needs translator review
    visitBriefReadyPct: 'विज़िट विवरण {pct}% तैयार', // needs translator review
    skipForNowBtn: 'अभी छोड़ें', // needs translator review
    attachPhotoBtn: 'फ़ोटो संलग्न करें', // needs translator review
    attachedPhotoBadge: 'फ़ोटो संलग्न है', // needs translator review
    photoConsentLine: 'यह फ़ोटो केवल इस विज़िट के लिए क्लिनिक डॉक्टर के साथ निजी तौर पर साझा होगी।', // needs translator review
    applyCouponLabel: 'ऑफ़र या कूपन', // needs translator review
    couponPlaceholder: 'कूपन कोड दर्ज करें (जैसे SROTAS50)', // needs translator review
    applyBtn: 'लागू करें', // needs translator review
    removeCouponBtn: 'हटाएँ', // needs translator review
    couponAppliedOnlineOnly: 'कूपन और स्रोतस कैश केवल ऑनलाइन भुगतान पर लागू होते हैं।', // needs translator review
    acceptCancelPolicyLabel: 'मैं रद्दीकरण नीति स्वीकार करता हूँ', // needs translator review
    viewPolicyLink: 'नीति देखें', // needs translator review
    pleaseAcceptPolicyNote: 'आगे बढ़ने के लिए कृपया रद्दीकरण नीति स्वीकार करें।', // needs translator review
    checkingPaymentTitle: 'भुगतान की जाँच हो रही है', // needs translator review
    checkingPaymentSub: 'आपके भुगतान प्रदाता से पुष्टि हो रही है। कृपया पीछे न जाएं।', // needs translator review
    viewVisitBtn: 'विज़िट देखें', // needs translator review
    bookAnotherBtn: 'दूसरा बुक करें', // needs translator review
    retryBtn: 'पुनः प्रयास करें', // needs translator review
    whatHappensNextTitle: 'आगे क्या होगा', // needs translator review
    prepareVisitBriefBtn: 'अपनी विज़िट की तैयारी करें', // needs translator review
    downloadReceiptBtn: 'रसीद डाउनलोड करें', // needs translator review
    getTestedBeforeTitle: 'अपनी विज़िट से पहले जाँच कराएँ', // needs translator review
    receiptTitle: 'विज़िट रसीद', // needs translator review
    printReceiptBtn: 'प्रिंट करें', // needs translator review
    printOrSavePdfBtn: 'रसीद प्रिंट या सेव करें', // needs translator review
    viewVisitDetailsBtn: 'विज़िट विवरण देखें', // needs translator review
    confirmedTitle: 'आपकी विज़िट बुक हो गई है', // needs translator review
    confirmedSubtitle: 'माई हेल्थ में सहेजा गया। विज़िट से पहले हम याद दिलाएंगे।', // needs translator review
    confirmedReminderLine: 'हम आपको 24 घंटे और 2 घंटे पहले याद दिलाएंगे।', // needs translator review
    addToCalendarBtn: 'कैलेंडर में जोड़ें', // needs translator review
    calendarAddedNotice: 'कैलेंडर फ़ाइल डाउनलोड हो गई', // needs translator review
    prepareVisitBtn: 'आगे क्या होगा', // needs translator review
    viewInMyHealthBtn: 'माई हेल्थ में देखें', // needs translator review

    // Part 3: Visits in My Health, Visit Day & After Visit
    visitsSectionTitle: 'विज़िट', // needs translator review
    allVisitsTitle: 'सभी विज़िट', // needs translator review
    allVisitsBtn: 'सभी विज़िट', // needs translator review
    myDoctorsTitle: 'मेरे डॉक्टर', // needs translator review
    myDoctorsSub: 'सहेजे गए और देखे गए क्लिनिक डॉक्टर', // needs translator review
    bookAgainBtn: 'फिर बुक करें', // needs translator review
    savedBadge: 'सहेजा गया', // needs translator review
    visitedBadge: 'विज़िट की गई', // needs translator review
    upcomingTab: 'आगामी', // needs translator review
    pastTab: 'पिछली', // needs translator review
    cancelledTab: 'रद्द', // needs translator review
    noVisitsTitle: 'अभी कोई विज़िट नहीं', // needs translator review
    noVisitsSub: 'जब आप क्लिनिक विज़िट बुक करेंगे, तो आपका पास और सारांश यहाँ दिखेगा।', // needs translator review
    noPastVisitsSub: 'पूरी हो चुकी विज़िट और डॉक्टर के सारांश यहाँ दिखेंगे।', // needs translator review
    noCancelledVisitsSub: 'रद्द की गई विज़िट यहाँ दिखेंगी।', // needs translator review
    findDoctorCta: 'डॉक्टर खोजें', // needs translator review
    viewSummaryBtn: 'सारांश देखें', // needs translator review
    visitDetailTitle: 'विज़िट विवरण', // needs translator review
    visitPassLabel: 'विज़िट पास', // needs translator review
    showAtDeskHint: 'क्लिनिक रिसेप्शन डेस्क पर यह कोड दिखाएँ।', // needs translator review
    timelineTitle: 'विज़िट स्थिति', // needs translator review
    timelineConfirmed: 'पुष्टि हुई', // needs translator review
    timelineArrived: 'आप पहुँच चुके हैं', // needs translator review
    timelineWithDoctor: 'डॉक्टर के साथ', // needs translator review
    timelineCompleted: 'पूर्ण हुई', // needs translator review
    timelineCancelled: 'रद्द हुई', // needs translator review
    callBtn: 'कॉल करें', // needs translator review
    directionsBtn: 'दिशा-निर्देश', // needs translator review
    iHaveArrivedBtn: 'मैं पहुँच गया हूँ', // needs translator review
    checkInTooEarlyNote: 'चेक-इन आपके स्लॉट से 60 मिनट पहले शुरू होता है।', // needs translator review
    checkedInStatusNote: 'रिसेप्शन को आपके आने की सूचना मिल गई है।', // needs translator review
    inConsultationStatusNote: 'आपका परामर्श चल रहा है।', // needs translator review
    clinicDelayBanner: 'डॉक्टर लगभग {minutes} मिनट देरी से चल रहे हैं', // needs translator review
    stillComingQuestion: 'क्या आप आ रहे हैं?', // needs translator review
    stillComingSub: 'आपने {time} पर {doctor} के साथ क्लिनिक पर भुगतान चुना है। स्लॉट पक्का रखने के लिए हाँ टैप करें।', // needs translator review
    yesComingBtn: 'हाँ', // needs translator review
    noCancelBtn: 'नहीं', // needs translator review
    visitBriefTitle: 'विज़िट विवरण', // needs translator review
    editBriefBtn: 'विवरण बदलें', // needs translator review
    saveBriefBtn: 'विवरण सहेजें', // needs translator review
    noBriefYetNote: 'अभी कोई नोट साझा नहीं किया गया। विज़िट से पहले चर्चा के बिंदु जोड़ें।', // needs translator review
    feeAndReceiptTitle: 'शुल्क और भुगतान', // needs translator review
    viewReceiptBtn: 'रसीद', // needs translator review
    hideReceiptBtn: 'रसीद छिपाएँ', // needs translator review
    paidOnlineStatus: 'ऑनलाइन भुगतान पूर्ण', // needs translator review
    payAtClinicStatus: 'क्लिनिक पर भुगतान', // needs translator review
    refundedStatus: 'राशि वापस की गई', // needs translator review
    rescheduleBtn: 'समय बदलें', // needs translator review
    cancelVisitBtn: 'विज़िट रद्द करें', // needs translator review
    twoHourCutoffNote: 'स्लॉट से 2 घंटे पहले ऑनलाइन बदलाव बंद हो जाते हैं। बदलाव के लिए क्लिनिक पर कॉल करें।', // needs translator review
    callClinicBtn: 'क्लिनिक को कॉल करें', // needs translator review
    rescheduleTitle: 'विज़िट समय बदलें', // needs translator review
    rescheduleSub: '{doctor} के लिए नई तारीख और समय चुनें। आपकी जानकारी और ब्रीफ सहेजे रहेंगे।', // needs translator review
    confirmRescheduleBtn: 'नया समय पक्का करें', // needs translator review
    cancelVisitTitle: 'विज़िट रद्द करें', // needs translator review
    cancelConfirmLine: 'क्या आप {date} को {doctor} के साथ विज़िट रद्द करना चाहते हैं?', // needs translator review
    cancelReasonTitle: 'कारण (वैकल्पिक)', // needs translator review
    cancelReasons: ['समय बदल गया', 'तबीयत बेहतर है', 'दूसरे क्लिनिक गए', 'अन्य'], // needs translator review
    refundOnlineLine: 'Rs {amount} की पूरी राशि 5 से 7 कार्य दिवसों में आपके मूल भुगतान माध्यम में वापस आ जाएगी।', // needs translator review
    cancelPayAtClinicLine: 'कोई शुल्क नहीं काटा गया था। आपका क्लिनिक स्लॉट तुरंत खाली हो जाएगा।', // needs translator review
    confirmCancelBtn: 'रद्द करने की पुष्टि करें', // needs translator review
    keepVisitBtn: 'विज़िट बनाए रखें', // needs translator review
    visitSummaryTitle: 'विज़िट सारांश', // needs translator review
    prescriptionFileTitle: 'अपलोड किया गया पर्चा', // needs translator review
    suggestedTestsTitle: 'सुझाए गए टेस्ट बुक करें', // needs translator review
    suggestedTestsSub: 'इस विज़िट के दौरान आपके क्लिनिक डॉक्टर द्वारा चुने गए टेस्ट।', // needs translator review
    addTestBtn: 'कार्ट में जोड़ें', // needs translator review
    addedTestBtn: 'जोड़ा गया', // needs translator review
    followUpCardTitle: 'फॉलो-अप', // needs translator review
    followUpWindowDesc: '{patient} के लिए {days} दिनों के भीतर अनुशंसित।', // needs translator review
    bookFollowUpBtn: 'फॉलो-अप बुक करें', // needs translator review
    medicineRemindersTitle: 'दवा रिमाइंडर', // needs translator review
    medicineRemindersSub: 'इस विज़िट में {count} दवाएँ लिखी गई हैं।', // needs translator review
    openRemindersBtn: 'रिमाइंडर खोलें', // needs translator review
    markTakenBtn: 'ली गई लिखें', // needs translator review
    takenTodayLabel: 'आज ली गई', // needs translator review
    rateVisitPromptTitle: 'आपकी विज़िट कैसी रही?', // needs translator review
    rateVisitPromptSub: '{doctor} के लिए एक बार फीडबैक दें। इससे अन्य मरीज़ों को सही चुनाव में मदद मिलती है।', // needs translator review
    rateVisitCta: 'विज़िट को रेट करें', // needs translator review
    alreadyRatedTitle: 'आपकी सत्यापित समीक्षा', // needs translator review
    rateVisitTitle: 'विज़िट को रेट करें', // needs translator review
    rateListening: 'सुनने का ध्यान', // needs translator review
    rateClarity: 'स्पष्टता', // needs translator review
    rateWaitTime: 'प्रतीक्षा समय', // needs translator review
    rateClinic: 'क्लिनिक', // needs translator review
    rateOptionalNote: 'अधिक लिखें (वैकल्पिक, अधिकतम 300 अक्षर)', // needs translator review
    rateNotePlaceholder: 'क्या अच्छा रहा या क्या और स्पष्ट हो सकता था?', // needs translator review
    wouldRecommendQ: 'क्या आप इन डॉक्टर की सलाह देंगे?', // needs translator review
    recommendYes: 'हाँ', // needs translator review
    recommendNo: 'नहीं', // needs translator review
    submitReviewBtn: 'समीक्षा सबमिट करें', // needs translator review
    reviewThanksTitle: 'आपकी विज़िट समीक्षा के लिए धन्यवाद', // needs translator review
    reviewThanksSub: 'आपकी सत्यापित समीक्षा {doctor} की प्रोफ़ाइल में जोड़ दी गई है।', // needs translator review
    backToVisitBtn: 'विज़िट पर वापस जाएँ', // needs translator review
    discussWithDoctorBtn: 'डॉक्टर से चर्चा करें', // needs translator review
    reportReadyPromptBody: 'आपकी रिपोर्ट तैयार है। क्या आप चाहेंगे कि डॉक्टर इसे समझें?', // needs translator review
    discussReportCta: 'रिपोर्ट पर बात करें', // needs translator review
  },
};

export default hi;

