export interface SathiVideoItem {
  id: string;
  titleEn: string;
  titleHi: string;
  duration: string;
  topic: 'fasting' | 'diabetes' | 'reports';
}

export interface SathiArticleItem {
  id: string;
  titleEn: string;
  titleHi: string;
  readTimeEn: string;
  readTimeHi: string;
  topic: 'vitamins' | 'thyroid';
}

export const SATHI_LIBRARY_VIDEOS: SathiVideoItem[] = [
  {
    id: 'vid-1',
    titleEn: 'What is allowed before a fasting blood test?',
    titleHi: 'फास्टिंग ब्लड टेस्ट से पहले क्या खाएं और क्या नहीं?', // needs translator review
    duration: '2:15',
    topic: 'fasting',
  },
  {
    id: 'vid-2',
    titleEn: 'HbA1c vs fasting glucose explained simply',
    titleHi: 'HbA1c और दैनिक शुगर जाँच में क्या अंतर है?', // needs translator review
    duration: '3:05',
    topic: 'diabetes',
  },
];

export const SATHI_LIBRARY_ARTICLES: SathiArticleItem[] = [
  {
    id: 'blog-1',
    titleEn: 'Early signs of Vitamin D deficiency and when to test',
    titleHi: 'विटामिन D की कमी के शुरुआती संकेत और सही जाँच', // needs translator review
    readTimeEn: '3 min read',
    readTimeHi: '3 मिनट पठन', // needs translator review
    topic: 'vitamins',
  },
  {
    id: 'blog-2',
    titleEn: 'Reading TSH, T3, and T4 in plain language',
    titleHi: 'थायराइड रिपोर्ट में TSH, T3 और T4 का सरल अर्थ', // needs translator review
    readTimeEn: '4 min read',
    readTimeHi: '4 मिनट पठन', // needs translator review
    topic: 'thyroid',
  },
];

export function getSathiLibraryContent(language: 'en' | 'hi') {
  return {
    videos: SATHI_LIBRARY_VIDEOS.map((vid) => ({
      id: vid.id,
      title: language === 'hi' ? vid.titleHi : vid.titleEn,
      duration: vid.duration,
      topic: vid.topic,
    })),
    articles: SATHI_LIBRARY_ARTICLES.map((article) => ({
      id: article.id,
      title: language === 'hi' ? article.titleHi : article.titleEn,
      readTime: language === 'hi' ? article.readTimeHi : article.readTimeEn,
      topic: article.topic,
    })),
  };
}
