export interface FAQItem {
  id: string;
  category: 'Booking' | 'Collection and fees' | 'Reports' | 'Payments and refunds' | 'Privacy' | 'Doctors';
  contexts: Array<'cart' | 'booking' | 'journeys' | 'records' | 'test' | 'package' | 'general'>;
  qEn: string;
  qHi: string;
  aEn: string;
  aHi: string;
}

export const FAQS_DATA: FAQItem[] = [
  // Category: Booking (2 questions)
  {
    id: 'faq-1',
    category: 'Booking',
    contexts: ['general', 'test', 'package'],
    qEn: 'How do I book a lab test or health checkup?',
    qHi: 'लैब टेस्ट या हेल्थ चेकअप कैसे बुक करें?',
    aEn: 'Select your required tests or health package from the catalogue, pick your preferred date and time slot, and confirm whether you prefer home collection or a partner lab visit in Delhi.',
    aHi: 'कैटलॉग से अपनी पसंद के टेस्ट या पैकेज चुनें, अपनी सुविधाजनक तारीख व समय चुनें, और तय करें कि आप घर पर सैंपल कलेक्शन चाहते हैं या दिल्ली की पार्टनर लैब में जाना चाहते हैं।',
  },
  {
    id: 'faq-2',
    category: 'Booking',
    contexts: ['booking', 'cart', 'general'],
    qEn: 'Can I book tests for my family members?',
    qHi: 'क्या मैं अपने परिवार के सदस्यों के लिए टेस्ट बुक कर सकता हूँ?',
    aEn: 'Yes, you can add and switch family members directly during checkout or manage your family list anytime in your Profile & Family Hub.',
    aHi: 'हाँ, आप चेकआउट के दौरान सीधे परिवार के सदस्यों को जोड़ सकते हैं या अपनी प्रोफ़ाइल में जाकर परिवार के सदस्यों की सूची प्रबंधित कर सकते हैं।',
  },

  // Category: Collection and fees (3 questions)
  {
    id: 'faq-3',
    category: 'Collection and fees',
    contexts: ['test', 'package', 'cart', 'booking', 'general'],
    qEn: 'Is home sample collection free?',
    qHi: 'क्या होम सैंपल कलेक्शन निःशुल्क है?',
    aEn: 'Home collection is free on orders of Rs 999 or more. For orders below Rs 999, a home collection charge of Rs 149 is added. Visits to our partner labs have zero collection fee.',
    aHi: '₹999 या उससे अधिक के ऑर्डर पर होम सैंपल कलेक्शन पूरी तरह निःशुल्क है। ₹999 से कम के ऑर्डर पर ₹149 का होम कलेक्शन शुल्क लगता है। पार्टनर लैब पर जाकर टेस्ट कराने पर कोई कलेक्शन शुल्क नहीं है।',
  },
  {
    id: 'faq-4',
    category: 'Collection and fees',
    contexts: ['test', 'package', 'journeys'],
    qEn: 'What happens during a home sample collection?',
    qHi: 'होम सैंपल कलेक्शन के दौरान क्या होता है?',
    aEn: 'A trained phlebotomist visits your address during your selected slot with sealed, single-use vacuum tubes. Sample collection takes about 5 minutes, and samples are secured in temperature-controlled transport kits.',
    aHi: 'प्रशिक्षित फ्लेबोटोमिस्ट आपके चुने गए समय पर सील-बंद सिंगल-यूज़ वैक्यूम ट्यूब लेकर आते हैं। सैंपल कलेक्शन में लगभग 5 मिनट लगते हैं और सैंपल को नियंत्रित तापमान वाले किट में सुरक्षित रखा जाता है।',
  },
  {
    id: 'faq-5',
    category: 'Collection and fees',
    contexts: ['test', 'package', 'booking'],
    qEn: 'Do I need to fast before my sample collection?',
    qHi: 'क्या सैंपल देने से पहले उपवास (फास्टिंग) की आवश्यकता है?',
    aEn: 'Fasting depends on the individual test. Fasting tests like blood glucose or lipid panel require 10 to 12 hours of overnight fasting where only plain water is permitted. Always verify the fasting tag on your test card.',
    aHi: 'फास्टिंग की आवश्यकता टेस्ट पर निर्भर करती है। शुगर या लिपिड प्रोफाइल जैसे टेस्ट के लिए 10 से 12 घंटे का उपवास जरूरी होता है, जिसमें केवल सादा पानी पिया जा सकता है। टेस्ट कार्ड पर दिया गया फास्टिंग निर्देश अवश्य देखें।',
  },

  // Category: Reports (3 questions - strictly: never state digital, PDF, or printed; state that it is shared as soon as the lab finishes and the booking confirmation explains how)
  {
    id: 'faq-6',
    category: 'Reports',
    contexts: ['test', 'package', 'journeys', 'records', 'general'],
    qEn: 'When and how will I receive my test reports?',
    qHi: 'मुझे अपनी टेस्ट रिपोर्ट कब और कैसे प्राप्त होगी?',
    aEn: 'Your test report is shared as soon as the lab finishes testing and clinical verification. Your booking confirmation explains how your report is delivered.',
    aHi: 'लैब में परीक्षण और सत्यापन पूरा होते ही आपकी टेस्ट रिपोर्ट साझा कर दी जाती है। आपकी बुकिंग कन्फर्मेशन में बताया जाता है कि रिपोर्ट आप तक कैसे पहुँचाई जाएगी।',
  },
  {
    id: 'faq-7',
    category: 'Reports',
    contexts: ['records', 'general'],
    qEn: 'How should I interpret reference ranges on my report?',
    qHi: 'रिपोर्ट में दी गई रेफरेंस रेंज को कैसे समझें?',
    aEn: 'Each parameter shows your measured value alongside the lab reference range. Reference values provide context for typical healthy baselines. Please discuss your results with a qualified doctor for clinical guidance.',
    aHi: 'प्रत्येक टेस्ट में आपके परिणाम के साथ लैब की मानक रेफरेंस रेंज दिखाई जाती है। ये रेंज सामान्य स्वस्थ सीमा का संकेत देती हैं। सटीक चिकित्सकीय सलाह के लिए अपने डॉक्टर से परामर्श अवश्य लें।',
  },
  {
    id: 'faq-8',
    category: 'Reports',
    contexts: ['records', 'general'],
    qEn: 'Can I upload my past medical records and prescriptions?',
    qHi: 'क्या मैं अपनी पुरानी मेडिकल रिपोर्ट और पर्चियां अपलोड कर सकता हूँ?',
    aEn: 'Yes, you can upload previous prescriptions and past reports in the Records and Profile sections for your personal record keeping and to share with doctors during consultations.',
    aHi: 'हाँ, आप अपने रिकॉर्ड्स और प्रोफ़ाइल सेक्शन में पुरानी पर्चियां और रिपोर्ट अपलोड कर सकते हैं ताकि वे सुरक्षित रहें और डॉक्टर परामर्श के समय काम आ सकें।',
  },

  // Category: Payments and refunds (2 questions)
  {
    id: 'faq-9',
    category: 'Payments and refunds',
    contexts: ['cart', 'booking', 'general'],
    qEn: 'What payment methods do you accept?',
    qHi: 'भुगतान के कौन-से तरीके स्वीकार किए जाते हैं?',
    aEn: 'We support UPI, all major debit and credit cards, net banking, and pay at sample collection.',
    aHi: 'हम यूपीआई, सभी प्रमुख डेबिट व क्रेडिट कार्ड, नेट बैंकिंग और सैंपल कलेक्शन के समय नकद या ऑनलाइन भुगतान स्वीकार करते हैं।',
  },
  {
    id: 'faq-10',
    category: 'Payments and refunds',
    contexts: ['cart', 'booking', 'journeys', 'general'],
    qEn: 'What is your cancellation and refund policy?',
    qHi: 'बुकिंग रद्द करने और रिफंड की क्या नीति है?',
    aEn: 'You can cancel free of charge any time before a collector is dispatched to your location. When cancelled in time, any prepaid amount including the collection charge is refunded in full.',
    aHi: 'जब तक फ्लेबोटोमिस्ट आपके पते के लिए रवाना नहीं होता, तब तक आप बिना किसी शुल्क के बुकिंग रद्द कर सकते हैं। समय पर रद्द करने पर कलेक्शन शुल्क सहित पूरी राशि वापस कर दी जाती है।',
  },

  // Category: Privacy (2 questions)
  {
    id: 'faq-11',
    category: 'Privacy',
    contexts: ['booking', 'records', 'general'],
    qEn: 'How is my medical and personal data protected?',
    qHi: 'मेरी मेडिकल और व्यक्तिगत जानकारी कैसे सुरक्षित रखी जाती है?',
    aEn: 'Your records and personal information are stored securely with strict access controls. They are accessible only to you and the authorized healthcare team members handling your care.',
    aHi: 'आपकी रिपोर्ट और निजी जानकारी पूरी तरह सुरक्षित रखी जाती है। यह केवल आपके और आपकी देखभाल में लगे अधिकृत स्वास्थ्य सेवा दल के लिए ही सुलभ होती है।',
  },
  {
    id: 'faq-12',
    category: 'Privacy',
    contexts: ['records', 'general'],
    qEn: 'Can I delete my uploaded prescriptions and reports?',
    qHi: 'क्या मैं अपनी अपलोड की गई पर्चियां और रिपोर्ट हटा सकता हूँ?',
    aEn: 'Yes, you have full ownership of your documents and can delete any uploaded prescription or past record at any time from your profile.',
    aHi: 'हाँ, आप जब चाहें अपनी प्रोफ़ाइल से किसी भी अपलोड की गई पर्ची या पुरानी रिपोर्ट को हमेशा के लिए हटा सकते हैं।',
  },

  // Category: Doctors (2 questions)
  {
    id: 'faq-13',
    category: 'Doctors',
    contexts: ['general'],
    qEn: 'How do clinic doctor consultations work?',
    qHi: 'क्लिनिक में डॉक्टर परामर्श कैसे कार्य करता है?',
    aEn: 'You can explore doctors in Delhi by specialty, select a convenient clinic appointment slot, and pay the consultation fee directly at the clinic reception upon arrival.',
    aHi: 'आप विशेषता के अनुसार दिल्ली के डॉक्टरों की सूची देख सकते हैं, अपने लिए उपयुक्त समय चुन सकते हैं और क्लिनिक पहुँचकर परामर्श शुल्क का भुगतान कर सकते हैं।',
  },
  {
    id: 'faq-14',
    category: 'Doctors',
    contexts: ['general'],
    qEn: 'What should I bring to my clinic appointment?',
    qHi: 'क्लिनिक अपॉइंटमेंट पर जाते समय क्या साथ ले जाना चाहिए?',
    aEn: 'Please bring your appointment details, a valid government photo identification, and any recent lab reports or active medication prescriptions.',
    aHi: 'कृपया अपनी अपॉइंटमेंट की जानकारी, एक मान्य पहचान पत्र, और अपने हालिया लैब टेस्ट या चल रही दवाओं की पर्चियां साथ लेकर जाएं।',
  },
];

/**
 * Returns up to `limit` FAQs matching the given context.
 * Falls back to general FAQs if fewer than limit are tagged for that context.
 */
export function getFaqsByContext(
  context: 'cart' | 'booking' | 'journeys' | 'records' | 'test' | 'package' | 'general',
  limit: number = 3
): FAQItem[] {
  const matching = FAQS_DATA.filter((item) => item.contexts.includes(context));
  if (matching.length >= limit) {
    return matching.slice(0, limit);
  }
  const fallback = FAQS_DATA.filter(
    (item) => !item.contexts.includes(context) && item.contexts.includes('general')
  );
  return [...matching, ...fallback].slice(0, limit);
}

/**
 * Returns the 5 most relevant FAQs for the Help Sheet based on current screen context.
 */
export function getHelpSheetFaqs(screenContext?: string): FAQItem[] {
  let primaryContext: 'cart' | 'booking' | 'journeys' | 'records' | 'test' | 'package' | 'general' = 'general';
  
  if (screenContext) {
    const lower = screenContext.toLowerCase();
    if (lower.includes('test')) primaryContext = 'test';
    else if (lower.includes('package')) primaryContext = 'package';
    else if (lower.includes('journey') || lower.includes('order')) primaryContext = 'journeys';
    else if (lower.includes('record') || lower.includes('report')) primaryContext = 'records';
    else if (lower.includes('cart')) primaryContext = 'cart';
    else if (lower.includes('booking') || lower.includes('schedule')) primaryContext = 'booking';
  }

  return getFaqsByContext(primaryContext, 5);
}

/**
 * Returns all 14 FAQs
 */
export function getAllFaqs(): FAQItem[] {
  return FAQS_DATA;
}
