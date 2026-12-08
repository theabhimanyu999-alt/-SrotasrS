import { srotasServices } from '../services';
import type { Clinic, DoctorProfile, DoctorSlot, ReviewRecord } from '../services/types';
import { SPECIALTY_EXPERTISE_POOLS } from '../services/seed/doctorsAndClinicsSeed';
import { formatUiDate } from '../utils/formatters';

export interface SpecialityMeta {
  id: string;
  name: string;
  clinicalName: string;
  clinicalNameHi: string; // needs translator review
  nameHi: string; // needs translator review
  bg: string;
  fg: string;
  slotName: string;
  reasonsLine: string;
  reasonsLineHi: string; // needs translator review
  concerns: string[];
  concernsHi: string[]; // needs translator review
  packageIds: string[];
  aliases: string[];
}

export const SPECIALITY_TAXONOMY: SpecialityMeta[] = [
  {
    id: 'general',
    name: 'General Physician',
    clinicalName: 'General Medicine',
    clinicalNameHi: 'जनरल मेडिसिन', // needs translator review
    nameHi: 'सामान्य चिकित्सक', // needs translator review
    bg: '#DDF3F0',
    fg: '#0F6B72',
    slotName: 'spec_general',
    reasonsLine: 'Fever, cold, body ache, check-ups',
    reasonsLineHi: 'बुखार, जुकाम, शरीर दर्द, सामान्य जाँच', // needs translator review
    concerns: [
      'Fever',
      'Cold and cough',
      'Body ache',
      'Tiredness',
      'Headache',
      'Stomach upset',
      'General check-up',
      'Blood pressure check',
    ],
    concernsHi: [
      'बुखार', // needs translator review
      'जुकाम और खांसी', // needs translator review
      'शरीर दर्द', // needs translator review
      'थकान', // needs translator review
      'सिरदर्द', // needs translator review
      'पेट खराब', // needs translator review
      'सामान्य जाँच', // needs translator review
      'ब्लड प्रेशर जाँच', // needs translator review
    ],
    packageIds: ['P01', 'P20'],
    aliases: ['gp', 'physician', 'fever', 'bukhar', 'khansi', 'thakan', 'sar dard', 'weakness', 'cold'],
  },
  {
    id: 'diabetes',
    name: 'Diabetes and Hormones',
    clinicalName: 'Endocrinology',
    clinicalNameHi: 'एंडोक्राइनोलॉजी', // needs translator review
    nameHi: 'मधुमेह और हार्मोन', // needs translator review
    bg: '#E6E8FB',
    fg: '#3B45A6',
    slotName: 'spec_diabetes',
    reasonsLine: 'High sugar, thyroid, weight changes',
    reasonsLineHi: 'बढ़ी शुगर, थायरॉयड, वजन में बदलाव', // needs translator review
    concerns: ['High sugar', 'Thyroid', 'Weight changes', 'Excess thirst', 'Hormone concerns'],
    concernsHi: [
      'बढ़ी शुगर', // needs translator review
      'थायरॉयड', // needs translator review
      'वजन में बदलाव', // needs translator review
      'अधिक प्यास लगना', // needs translator review
      'हार्मोन समस्याएं', // needs translator review
    ],
    packageIds: ['P11', 'P15'],
    aliases: ['sugar', 'diabetes', 'thyroid', 'hba1c', 'tsh', 'endocrine', 'madhumeh', 'pyas'],
  },
  {
    id: 'women',
    name: "Women's Health",
    clinicalName: 'Gynaecology',
    clinicalNameHi: 'स्त्री रोग', // needs translator review
    nameHi: 'महिला स्वास्थ्य', // needs translator review
    bg: '#FCE6EC',
    fg: '#B13A5E',
    slotName: 'spec_women',
    reasonsLine: 'Periods, PCOD, pregnancy, menopause',
    reasonsLineHi: 'मासिक चक्र, पीसीओडी, गर्भावस्था', // needs translator review
    concerns: [
      'Irregular periods',
      'PCOD',
      'Pregnancy planning',
      'Pregnancy check',
      'Pelvic pain',
      'Menopause',
    ],
    concernsHi: [
      'अनियमित पीरियड्स', // needs translator review
      'पीसीओडी', // needs translator review
      'गर्भधारण योजना', // needs translator review
      'गर्भावस्था जाँच', // needs translator review
      'पेडू में दर्द', // needs translator review
      'मेनोपॉज', // needs translator review
    ],
    packageIds: ['P07', 'P08'],
    aliases: ['gynae', 'gynaec', 'periods', 'mahavari', 'pcod', 'pcos', 'pregnancy', 'stri rog'],
  },
  {
    id: 'child',
    name: 'Child Health',
    clinicalName: 'Paediatrics',
    clinicalNameHi: 'बाल रोग', // needs translator review
    nameHi: 'बाल स्वास्थ्य', // needs translator review
    bg: '#FFF0D6',
    fg: '#A86A0A',
    slotName: 'spec_child',
    reasonsLine: 'Child fever, growth, vaccinations',
    reasonsLineHi: 'बच्चे का बुखार, विकास, टीकाकरण', // needs translator review
    concerns: ['Child fever', 'Child cough', 'Growth', 'Vaccinations', 'Appetite', 'School wellness'],
    concernsHi: [
      'बच्चे का बुखार', // needs translator review
      'बच्चे की खांसी', // needs translator review
      'शारीरिक विकास', // needs translator review
      'टीकाकरण', // needs translator review
      'भूख में कमी', // needs translator review
      'स्कूल स्वास्थ्य जाँच', // needs translator review
    ],
    packageIds: ['P27'],
    aliases: ['kids', 'child', 'bacha', 'bachon', 'paediatrician', 'pediatrician', 'teeka'],
  },
  {
    id: 'heart',
    name: 'Heart',
    clinicalName: 'Cardiology',
    clinicalNameHi: 'हृदय रोग विज्ञान', // needs translator review
    nameHi: 'हृदय रोग', // needs translator review
    bg: '#FDE4DE',
    fg: '#B8432B',
    slotName: 'spec_heart',
    reasonsLine: 'Blood pressure, palpitations, lipids',
    reasonsLineHi: 'ब्लड प्रेशर, धड़कन, कोलेस्ट्रॉल', // needs translator review
    concerns: [
      'High blood pressure',
      'Palpitations',
      'Cholesterol',
      'Breathlessness on effort',
      'Family history',
    ],
    concernsHi: [
      'उच्च रक्तचाप', // needs translator review
      'तेज़ धड़कन', // needs translator review
      'कोलेस्ट्रॉल', // needs translator review
      'श्रम करने पर सांस फूलना', // needs translator review
      'पारिवारिक इतिहास', // needs translator review
    ],
    packageIds: ['P13'],
    aliases: ['heart', 'bp', 'chest', 'dil', 'dhadkan', 'cholesterol', 'lipid', 'cardiologist'],
  },
  {
    id: 'skin',
    name: 'Skin and Hair',
    clinicalName: 'Dermatology',
    clinicalNameHi: 'त्वचा रोग विज्ञान', // needs translator review
    nameHi: 'त्वचा और बाल', // needs translator review
    bg: '#EFE5FA',
    fg: '#6A3FA0',
    slotName: 'spec_skin',
    reasonsLine: 'Rash, acne, hair fall, skin allergy',
    reasonsLineHi: 'दाने, मुंहासे, बाल झड़ना, एलर्जी', // needs translator review
    concerns: ['Rash', 'Itching', 'Acne', 'Hair fall', 'Fungal infection', 'Skin allergy'],
    concernsHi: [
      'त्वचा पर दाने', // needs translator review
      'खुजली', // needs translator review
      'मुंहासे', // needs translator review
      'बाल झड़ना', // needs translator review
      'फंगल संक्रमण', // needs translator review
      'त्वचा एलर्जी', // needs translator review
    ],
    packageIds: ['P29'],
    aliases: ['skin', 'hair', 'rash', 'khujli', 'baal', 'chamdi', 'daad', 'acne', 'dermatologist'],
  },
  {
    id: 'ent',
    name: 'Ear, Nose and Throat',
    clinicalName: 'ENT',
    clinicalNameHi: 'ईएनटी (कान, नाक, गला)', // needs translator review
    nameHi: 'कान, नाक और गला', // needs translator review
    bg: '#DFF0FB',
    fg: '#1F6C9E',
    slotName: 'spec_ent',
    reasonsLine: 'Sore throat, sinus, ear ache, vertigo',
    reasonsLineHi: 'गले में खराश, साइनस, कान दर्द', // needs translator review
    concerns: ['Sore throat', 'Sinus', 'Ear ache', 'Blocked nose', 'Hearing', 'Spinning dizziness'],
    concernsHi: [
      'गले में खराश', // needs translator review
      'साइनस', // needs translator review
      'कान में दर्द', // needs translator review
      'बंद नाक', // needs translator review
      'सुनने में दिक्कत', // needs translator review
      'चक्कर आना', // needs translator review
    ],
    packageIds: [],
    aliases: ['ent', 'throat', 'ear', 'nose', 'gala', 'kaan', 'naak', 'sinus', 'chakkar'],
  },
  {
    id: 'bones',
    name: 'Bones and Joints',
    clinicalName: 'Orthopaedics',
    clinicalNameHi: 'अस्थि रोग विज्ञान', // needs translator review
    nameHi: 'हड्डी और जोड़', // needs translator review
    bg: '#E3EFE0',
    fg: '#3C7A3A',
    slotName: 'spec_bones',
    reasonsLine: 'Back pain, knee pain, sprain, stiffness',
    reasonsLineHi: 'कमर दर्द, घुटने का दर्द, मोच', // needs translator review
    concerns: ['Back pain', 'Knee pain', 'Joint stiffness', 'Sprain', 'Neck pain', 'Shoulder pain'],
    concernsHi: [
      'कमर दर्द', // needs translator review
      'घुटने का दर्द', // needs translator review
      'जोड़ों में अकड़न', // needs translator review
      'मोच', // needs translator review
      'गर्दन का दर्द', // needs translator review
      'कंधे का दर्द', // needs translator review
    ],
    packageIds: ['P28'],
    aliases: ['back', 'knee', 'kamar', 'kamar dard', 'ghutna', 'haddi', 'joint', 'moach', 'ortho'],
  },
  {
    id: 'stomach',
    name: 'Stomach and Liver',
    clinicalName: 'Gastroenterology',
    clinicalNameHi: 'गैस्ट्रोएंटरोलॉजी', // needs translator review
    nameHi: 'पेट और लिवर', // needs translator review
    bg: '#F0F3D9',
    fg: '#6B7A14',
    slotName: 'spec_stomach',
    reasonsLine: 'Acidity, gas, fatty liver, constipation',
    reasonsLineHi: 'एसिडिटी, गैस, फैटी लिवर, कब्ज', // needs translator review
    concerns: ['Acidity', 'Gas', 'Constipation', 'Loose motions', 'Fatty liver', 'Jaundice follow-up'],
    concernsHi: [
      'एसिडिटी', // needs translator review
      'गैस', // needs translator review
      'कब्ज', // needs translator review
      'दस्त', // needs translator review
      'फैटी लिवर', // needs translator review
      'पीलिया फॉलो-अप', // needs translator review
    ],
    packageIds: ['P16'],
    aliases: ['stomach', 'pet', 'pet dard', 'gas', 'acidity', 'liver', 'kabz', 'piliya', 'gastro'],
  },
  {
    id: 'kidney',
    name: 'Urine and Kidney',
    clinicalName: 'Urology',
    clinicalNameHi: 'यूरोलॉजी', // needs translator review
    nameHi: 'मूत्र और किडनी', // needs translator review
    bg: '#D9F2F7',
    fg: '#17728A',
    slotName: 'spec_kidney',
    reasonsLine: 'Burning urine, kidney stones, prostate',
    reasonsLineHi: 'पेशाब में जलन, पथरी, किडनी रिपोर्ट', // needs translator review
    concerns: [
      'Burning urine',
      'Frequent urination',
      'Kidney stones',
      'Kidney report review',
      'Prostate',
    ],
    concernsHi: [
      'पेशाब में जलन', // needs translator review
      'बार-बार पेशाब आना', // needs translator review
      'गुर्दे की पथरी', // needs translator review
      'किडनी रिपोर्ट समीक्षा', // needs translator review
      'प्रोस्टेट जाँच', // needs translator review
    ],
    packageIds: ['P17'],
    aliases: ['urine', 'peshab', 'kidney', 'pathri', 'stone', 'prostate', 'psa', 'uti', 'urology'],
  },
  {
    id: 'eyes',
    name: 'Eyes',
    clinicalName: 'Ophthalmology',
    clinicalNameHi: 'नेत्र विज्ञान', // needs translator review
    nameHi: 'नेत्र रोग', // needs translator review
    bg: '#F9E2F5',
    fg: '#9A2F8A',
    slotName: 'spec_eyes',
    reasonsLine: 'Blurred vision, redness, dry eyes, power',
    reasonsLineHi: 'धुंधली दृष्टि, लाली, सूखी आंखें', // needs translator review
    concerns: ['Blurred vision', 'Redness', 'Dry eyes', 'Power check', 'Diabetic eye check'],
    concernsHi: [
      'धुंधला दिखना', // needs translator review
      'आंखों में लाली', // needs translator review
      'सूखी आंखें', // needs translator review
      'चश्मे का नंबर जाँच', // needs translator review
      'डायबिटिक नेत्र जाँच', // needs translator review
    ],
    packageIds: [],
    aliases: ['eye', 'eyes', 'ankh', 'aankh', 'vision', 'chashma', 'dhundhla', 'ophthalmology'],
  },
  {
    id: 'diet',
    name: 'Diet and Nutrition',
    clinicalName: 'Dietitian',
    clinicalNameHi: 'आहार विशेषज्ञ', // needs translator review
    nameHi: 'आहार और पोषण', // needs translator review
    bg: '#E0F5E4',
    fg: '#1F7A3E',
    slotName: 'spec_diet',
    reasonsLine: 'Diabetes diet, thyroid diet, weight loss',
    reasonsLineHi: 'शुगर आहार, थायरॉयड आहार, वजन प्रबंधन', // needs translator review
    concerns: ['Weight loss', 'Diabetes diet', 'Thyroid diet', 'PCOD diet', 'Child nutrition'],
    concernsHi: [
      'वजन कम करना', // needs translator review
      'डायबिटीज आहार', // needs translator review
      'थायरॉयड आहार', // needs translator review
      'पीसीओडी आहार', // needs translator review
      'बच्चों का पोषण', // needs translator review
    ],
    packageIds: ['P11', 'P12'],
    aliases: ['diet', 'nutrition', 'khana', 'wazan', 'weight', 'dietitian'],
  },
];

export function getSpecialityMeta(nameOrId?: string): SpecialityMeta {
  if (!nameOrId) return SPECIALITY_TAXONOMY[0];
  const q = nameOrId.trim().toLowerCase();
  return (
    SPECIALITY_TAXONOMY.find(
      (s) =>
        s.id.toLowerCase() === q ||
        s.name.toLowerCase() === q ||
        s.clinicalName.toLowerCase() === q ||
        s.nameHi.toLowerCase() === q
    ) || SPECIALITY_TAXONOMY[0]
  );
}

export const HOME_SPECIALITY_ORDER: string[] = [
  'General Physician',
  'Diabetes and Hormones',
  "Women's Health",
  'Child Health',
  'Heart',
  'Skin and Hair',
];

export const HERO_SEASONAL_LINE: {
  enabled: boolean;
  textEn: string;
  textHi: string; // needs translator review
} = {
  enabled: false,
  textEn: 'Seasonal clinics open across South Delhi',
  textHi: 'साउथ दिल्ली में मौसमी क्लिनिक खुले हैं', // needs translator review
};

export type DoctorReasonId =
  | 'unwell'
  | 'checkup'
  | 'report'
  | 'ongoing'
  | 'pain'
  | 'women'
  | 'child'
  | 'notsure';

export interface DoctorReasonItem {
  id: DoctorReasonId;
  titleEn: string;
  titleHi: string; // needs translator review
  subtitleEn: string; // <= 28 chars
  subtitleHi: string; // needs translator review
  slotName: string;
  action: 'concerns' | 'checkups' | 'reportConsult' | 'match';
}

export const DOCTOR_REASONS: DoctorReasonItem[] = [
  {
    id: 'unwell',
    titleEn: 'I feel unwell',
    titleHi: 'तबीयत ठीक नहीं', // needs translator review
    subtitleEn: 'Fever, cold, pain, tiredness',
    subtitleHi: 'बुखार, जुकाम, दर्द, थकान', // needs translator review
    slotName: 'reason_unwell',
    action: 'concerns',
  },
  {
    id: 'checkup',
    titleEn: 'Routine check-up',
    titleHi: 'रूटीन जाँच', // needs translator review
    subtitleEn: 'Yearly or age-based',
    subtitleHi: 'सालाना या उम्र अनुसार', // needs translator review
    slotName: 'reason_checkup',
    action: 'checkups',
  },
  {
    id: 'report',
    titleEn: 'Discuss my report',
    titleHi: 'रिपोर्ट समझें', // needs translator review
    subtitleEn: 'After a lab test',
    subtitleHi: 'लैब टेस्ट के बाद', // needs translator review
    slotName: 'reason_report',
    action: 'reportConsult',
  },
  {
    id: 'ongoing',
    titleEn: 'Ongoing condition',
    titleHi: 'पुरानी बीमारी', // needs translator review
    subtitleEn: 'Sugar, BP, thyroid follow-up',
    subtitleHi: 'शुगर, बीपी, थायरॉयड जाँच', // needs translator review
    slotName: 'reason_ongoing',
    action: 'concerns',
  },
  {
    id: 'pain',
    titleEn: 'Pain or injury',
    titleHi: 'दर्द या चोट', // needs translator review
    subtitleEn: 'Back, knee, neck, joints',
    subtitleHi: 'कमर, घुटना, गर्दन, जोड़', // needs translator review
    slotName: 'reason_pain',
    action: 'concerns',
  },
  {
    id: 'women',
    titleEn: "Women's health",
    titleHi: 'महिला स्वास्थ्य', // needs translator review
    subtitleEn: 'Periods, PCOD, pregnancy',
    subtitleHi: 'मासिक चक्र, पीसीओडी, गर्भ', // needs translator review
    slotName: 'reason_women',
    action: 'concerns',
  },
  {
    id: 'child',
    titleEn: "Child's health",
    titleHi: 'बच्चे की सेहत', // needs translator review
    subtitleEn: 'Fever, vaccines, growth',
    subtitleHi: 'बुखार, टीकाकरण, विकास', // needs translator review
    slotName: 'reason_child',
    action: 'concerns',
  },
  {
    id: 'notsure',
    titleEn: 'Not sure?',
    titleHi: 'पक्का नहीं?', // needs translator review
    subtitleEn: 'We will guide you',
    subtitleHi: 'हम सही सलाह देंगे', // needs translator review
    slotName: 'reason_notsure',
    action: 'match',
  },
];

export interface ConcernCardItem {
  id: string;
  label: string;
  labelHi: string; // needs translator review
  specialty: string;
  symptomTag: string;
  regionId: BodyRegionId;
}

export const POPULAR_CONCERNS: ConcernCardItem[] = [
  { id: 'c-fever', label: 'Fever', labelHi: 'बुखार', specialty: 'General Physician', symptomTag: 'Fever', regionId: 'whole_body' },
  { id: 'c-cold', label: 'Cough and cold', labelHi: 'खांसी और जुकाम', specialty: 'General Physician', symptomTag: 'Cold and cough', regionId: 'ent' },
  { id: 'c-back', label: 'Back pain', labelHi: 'कमर दर्द', specialty: 'Bones and Joints', symptomTag: 'Back pain', regionId: 'bones' },
  { id: 'c-rash', label: 'Skin rash', labelHi: 'त्वचा पर दाने', specialty: 'Skin and Hair', symptomTag: 'Rash', regionId: 'skin' },
  { id: 'c-acidity', label: 'Acidity', labelHi: 'एसिडिटी', specialty: 'Stomach and Liver', symptomTag: 'Acidity', regionId: 'stomach' },
  { id: 'c-periods', label: 'Period problems', labelHi: 'मासिक चक्र समस्या', specialty: "Women's Health", symptomTag: 'Irregular periods', regionId: 'pelvis' },
  { id: 'c-sugar', label: 'High sugar', labelHi: 'बढ़ी शुगर', specialty: 'Diabetes and Hormones', symptomTag: 'High sugar', regionId: 'whole_body' },
  { id: 'c-headache', label: 'Headache', labelHi: 'सिरदर्द', specialty: 'General Physician', symptomTag: 'Headache', regionId: 'head' },
];

export const CONCERNS_BY_REASON: Record<
  'unwell' | 'ongoing' | 'pain' | 'women' | 'child',
  ConcernCardItem[]
> = {
  unwell: [
    { id: 'u-fever', label: 'Fever', labelHi: 'बुखार', specialty: 'General Physician', symptomTag: 'Fever', regionId: 'whole_body' },
    { id: 'u-cold', label: 'Cough and cold', labelHi: 'खांसी और जुकाम', specialty: 'General Physician', symptomTag: 'Cold and cough', regionId: 'ent' },
    { id: 'u-headache', label: 'Headache', labelHi: 'सिरदर्द', specialty: 'General Physician', symptomTag: 'Headache', regionId: 'head' },
    { id: 'u-throat', label: 'Sore throat', labelHi: 'गले में खराश', specialty: 'Ear, Nose and Throat', symptomTag: 'Sore throat', regionId: 'ent' },
    { id: 'u-acidity', label: 'Acidity and gas', labelHi: 'एसिडिटी और गैस', specialty: 'Stomach and Liver', symptomTag: 'Acidity', regionId: 'stomach' },
    { id: 'u-tired', label: 'Tiredness', labelHi: 'थकान', specialty: 'General Physician', symptomTag: 'Tiredness', regionId: 'whole_body' },
    { id: 'u-rash', label: 'Skin rash', labelHi: 'त्वचा पर दाने', specialty: 'Skin and Hair', symptomTag: 'Rash', regionId: 'skin' },
    { id: 'u-urine', label: 'Burning urine', labelHi: 'पेशाब में जलन', specialty: 'Urine and Kidney', symptomTag: 'Burning urine', regionId: 'pelvis' },
    { id: 'u-eyes', label: 'Red or dry eyes', labelHi: 'आंखों में लाली या सूखापन', specialty: 'Eyes', symptomTag: 'Redness', regionId: 'eyes' },
    { id: 'u-sinus', label: 'Sinus pressure', labelHi: 'साइनस दबाव', specialty: 'Ear, Nose and Throat', symptomTag: 'Sinus', regionId: 'head' },
  ],
  ongoing: [
    { id: 'o-sugar', label: 'High sugar', labelHi: 'बढ़ी शुगर', specialty: 'Diabetes and Hormones', symptomTag: 'High sugar', regionId: 'whole_body' },
    { id: 'o-thyroid', label: 'Thyroid follow-up', labelHi: 'थायरॉयड फॉलो-अप', specialty: 'Diabetes and Hormones', symptomTag: 'Thyroid', regionId: 'whole_body' },
    { id: 'o-bp', label: 'Blood pressure', labelHi: 'ब्लड प्रेशर', specialty: 'Heart', symptomTag: 'High blood pressure', regionId: 'chest' },
    { id: 'o-chol', label: 'Cholesterol care', labelHi: 'कोलेस्ट्रॉल देखभाल', specialty: 'Heart', symptomTag: 'Cholesterol', regionId: 'chest' },
    { id: 'o-liver', label: 'Fatty liver', labelHi: 'फैटी लिवर', specialty: 'Stomach and Liver', symptomTag: 'Fatty liver', regionId: 'stomach' },
    { id: 'o-kidney', label: 'Kidney care', labelHi: 'किडनी देखभाल', specialty: 'Urine and Kidney', symptomTag: 'Kidney report review', regionId: 'pelvis' },
    { id: 'o-diet', label: 'Diabetes or thyroid diet', labelHi: 'शुगर या थायरॉयड आहार', specialty: 'Diet and Nutrition', symptomTag: 'Diabetes diet', regionId: 'whole_body' },
    { id: 'o-eye', label: 'Diabetic eye check', labelHi: 'डायबिटिक नेत्र जाँच', specialty: 'Eyes', symptomTag: 'Diabetic eye check', regionId: 'eyes' },
  ],
  pain: [
    { id: 'p-back', label: 'Back pain', labelHi: 'कमर दर्द', specialty: 'Bones and Joints', symptomTag: 'Back pain', regionId: 'bones' },
    { id: 'p-knee', label: 'Knee pain', labelHi: 'घुटने का दर्द', specialty: 'Bones and Joints', symptomTag: 'Knee pain', regionId: 'bones' },
    { id: 'p-neck', label: 'Neck pain', labelHi: 'गर्दन का दर्द', specialty: 'Bones and Joints', symptomTag: 'Neck pain', regionId: 'bones' },
    { id: 'p-shoulder', label: 'Shoulder pain', labelHi: 'कंधे का दर्द', specialty: 'Bones and Joints', symptomTag: 'Shoulder pain', regionId: 'bones' },
    { id: 'p-sprain', label: 'Sprain or stiffness', labelHi: 'मोच या अकड़न', specialty: 'Bones and Joints', symptomTag: 'Sprain', regionId: 'bones' },
    { id: 'p-ear', label: 'Ear ache', labelHi: 'कान में दर्द', specialty: 'Ear, Nose and Throat', symptomTag: 'Ear ache', regionId: 'ent' },
  ],
  women: [
    { id: 'w-periods', label: 'Period problems', labelHi: 'मासिक चक्र समस्या', specialty: "Women's Health", symptomTag: 'Irregular periods', regionId: 'pelvis' },
    { id: 'w-pcod', label: 'PCOD', labelHi: 'पीसीओडी', specialty: "Women's Health", symptomTag: 'PCOD', regionId: 'pelvis' },
    { id: 'w-pregnancy', label: 'Pregnancy care', labelHi: 'गर्भावस्था देखभाल', specialty: "Women's Health", symptomTag: 'Pregnancy check', regionId: 'pelvis' },
    { id: 'w-planning', label: 'Pregnancy planning', labelHi: 'गर्भधारण योजना', specialty: "Women's Health", symptomTag: 'Pregnancy planning', regionId: 'pelvis' },
    { id: 'w-pelvic', label: 'Pelvic pain', labelHi: 'पेडू में दर्द', specialty: "Women's Health", symptomTag: 'Pelvic pain', regionId: 'pelvis' },
    { id: 'w-menopause', label: 'Menopause', labelHi: 'मेनोपॉज', specialty: "Women's Health", symptomTag: 'Menopause', regionId: 'pelvis' },
    { id: 'w-pcoddiet', label: 'PCOD diet plan', labelHi: 'पीसीओडी आहार योजना', specialty: 'Diet and Nutrition', symptomTag: 'PCOD diet', regionId: 'whole_body' },
  ],
  child: [
    { id: 'ch-fever', label: 'Child fever', labelHi: 'बच्चे का बुखार', specialty: 'Child Health', symptomTag: 'Child fever', regionId: 'whole_body' },
    { id: 'ch-cough', label: 'Child cough', labelHi: 'बच्चे की खांसी', specialty: 'Child Health', symptomTag: 'Child cough', regionId: 'ent' },
    { id: 'ch-vaccines', label: 'Vaccinations', labelHi: 'टीकाकरण', specialty: 'Child Health', symptomTag: 'Vaccinations', regionId: 'whole_body' },
    { id: 'ch-growth', label: 'Growth check', labelHi: 'विकास जाँच', specialty: 'Child Health', symptomTag: 'Growth', regionId: 'whole_body' },
    { id: 'ch-appetite', label: 'Appetite and nutrition', labelHi: 'भूख और पोषण', specialty: 'Child Health', symptomTag: 'Appetite', regionId: 'whole_body' },
    { id: 'ch-school', label: 'School wellness', labelHi: 'स्कूल स्वास्थ्य जाँच', specialty: 'Child Health', symptomTag: 'School wellness', regionId: 'whole_body' },
  ],
};

export function getAllUniqueConcerns(): ConcernCardItem[] {
  const map = new Map<string, ConcernCardItem>();
  const addItem = (item: ConcernCardItem) => {
    const key = item.label.trim().toLowerCase();
    if (!map.has(key)) map.set(key, item);
  };
  POPULAR_CONCERNS.forEach(addItem);
  Object.values(CONCERNS_BY_REASON).forEach((list) => list.forEach(addItem));
  SPECIALITY_TAXONOMY.forEach((spec) => {
    spec.concerns.forEach((c, idx) => {
      const cHi = spec.concernsHi[idx] || c;
      const key = c.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          id: `spec-${spec.id}-${idx}`,
          label: c,
          labelHi: cHi,
          specialty: spec.name,
          symptomTag: c,
          regionId: 'whole_body',
        });
      }
    });
  });
  return Array.from(map.values());
}

export function getConcernsForReason(reasonId?: DoctorReasonId | 'all'): ConcernCardItem[] {
  if (!reasonId || reasonId === 'all' || !(reasonId in CONCERNS_BY_REASON)) {
    return getAllUniqueConcerns();
  }
  return CONCERNS_BY_REASON[reasonId as keyof typeof CONCERNS_BY_REASON];
}

export interface CheckupOptionItem {
  id: string;
  titleEn: string;
  titleHi: string; // needs translator review
  subtitleEn: string;
  subtitleHi: string; // needs translator review
  specialty: string;
  womenOnly?: boolean;
  childOnly?: boolean;
}

export const CHECKUP_OPTIONS: CheckupOptionItem[] = [
  {
    id: 'chk-general',
    titleEn: 'General check-up',
    titleHi: 'सामान्य स्वास्थ्य जाँच', // needs translator review
    subtitleEn: 'Yearly health check and vitals',
    subtitleHi: 'सालाना जाँच और मुख्य संकेत', // needs translator review
    specialty: 'General Physician',
  },
  {
    id: 'chk-bp-sugar',
    titleEn: 'Blood pressure and sugar',
    titleHi: 'ब्लड प्रेशर और शुगर जाँच', // needs translator review
    subtitleEn: 'Diabetes, thyroid and hormone review',
    subtitleHi: 'मधुमेह और थायरॉयड समीक्षा', // needs translator review
    specialty: 'Diabetes and Hormones',
  },
  {
    id: 'chk-heart',
    titleEn: 'Heart check',
    titleHi: 'हृदय जाँच', // needs translator review
    subtitleEn: 'Blood pressure, cholesterol and ECG',
    subtitleHi: 'बीपी, कोलेस्ट्रॉल और ईसीजी', // needs translator review
    specialty: 'Heart',
  },
  {
    id: 'chk-women',
    titleEn: "Women's wellness",
    titleHi: 'महिला स्वास्थ्य जाँच', // needs translator review
    subtitleEn: 'Annual screening and cycle care',
    subtitleHi: 'सालाना जाँच और हार्मोन सलाह', // needs translator review
    specialty: "Women's Health",
    womenOnly: true,
  },
  {
    id: 'chk-child',
    titleEn: 'Child growth check',
    titleHi: 'बच्चे के विकास की जाँच', // needs translator review
    subtitleEn: 'Growth milestones and vaccines',
    subtitleHi: 'विकास और टीकाकरण समीक्षा', // needs translator review
    specialty: 'Child Health',
    childOnly: true,
  },
];

export function getFilteredCheckupOptions(gender?: string, ageYears?: number): CheckupOptionItem[] {
  const normGender = (gender || '').trim().toLowerCase();
  const isChild = ageYears != null && ageYears <= 17;
  const isFemale = normGender === 'female' || normGender === 'f' || normGender === 'woman';
  const isMale = normGender === 'male' || normGender === 'm' || normGender === 'man';

  return CHECKUP_OPTIONS.filter((opt) => {
    if (opt.childOnly) {
      return isChild || ageYears == null;
    }
    if (opt.womenOnly) {
      if (isChild) return false;
      if (isMale) return false;
      return isFemale || !normGender;
    }
    if (isChild && (opt.id === 'chk-heart' || opt.id === 'chk-bp-sugar')) {
      return false;
    }
    return true;
  });
}

export type HomeConcernChip = ConcernCardItem;
export const HOME_CONCERN_CHIPS: ConcernCardItem[] = POPULAR_CONCERNS;

export type BodyRegionId =
  | 'head'
  | 'eyes'
  | 'ent'
  | 'chest'
  | 'stomach'
  | 'pelvis'
  | 'skin'
  | 'bones'
  | 'whole_body';

export interface BodySymptomOption {
  id: string;
  label: string;
  labelHi: string; // needs translator review
  specialty: string;
}

export interface BodyMapRegion {
  id: BodyRegionId;
  label: string;
  labelHi: string; // needs translator review
  slotName: string;
  symptoms: BodySymptomOption[];
}

export const BODY_MAP_REGIONS: BodyMapRegion[] = [
  {
    id: 'head',
    label: 'Head',
    labelHi: 'सिर', // needs translator review
    slotName: 'spec_general',
    symptoms: [
      { id: 's-headache', label: 'Headache', labelHi: 'सिरदर्द', specialty: 'General Physician' },
      { id: 's-dizziness', label: 'Spinning dizziness', labelHi: 'चक्कर आना', specialty: 'Ear, Nose and Throat' },
      { id: 's-sinus', label: 'Sinus pressure', labelHi: 'साइनस दबाव', specialty: 'Ear, Nose and Throat' },
      { id: 's-hairfall', label: 'Hair fall', labelHi: 'बाल झड़ना', specialty: 'Skin and Hair' },
      { id: 's-bp-head', label: 'High blood pressure check', labelHi: 'ब्लड प्रेशर जाँच', specialty: 'Heart' },
      { id: 's-tired-head', label: 'Heavy head and tiredness', labelHi: 'सिर भारी और थकान', specialty: 'General Physician' },
    ],
  },
  {
    id: 'eyes',
    label: 'Eyes',
    labelHi: 'आंखें', // needs translator review
    slotName: 'spec_eyes',
    symptoms: [
      { id: 's-blur', label: 'Blurred vision', labelHi: 'धुंधला दिखना', specialty: 'Eyes' },
      { id: 's-red-eye', label: 'Redness', labelHi: 'आंखों में लाली', specialty: 'Eyes' },
      { id: 's-dry-eye', label: 'Dry eyes', labelHi: 'सूखी आंखें', specialty: 'Eyes' },
      { id: 's-power', label: 'Power check', labelHi: 'चश्मे का नंबर जाँच', specialty: 'Eyes' },
      { id: 's-diab-eye', label: 'Diabetic eye check', labelHi: 'डायबिटिक नेत्र जाँच', specialty: 'Eyes' },
      { id: 's-eye-strain', label: 'Eye strain with headache', labelHi: 'आंखों में थकान व सिरदर्द', specialty: 'Eyes' },
    ],
  },
  {
    id: 'ent',
    label: 'Ear and throat',
    labelHi: 'कान और गला', // needs translator review
    slotName: 'spec_ent',
    symptoms: [
      { id: 's-throat', label: 'Sore throat', labelHi: 'गले में खराश', specialty: 'Ear, Nose and Throat' },
      { id: 's-earache', label: 'Ear ache', labelHi: 'कान में दर्द', specialty: 'Ear, Nose and Throat' },
      { id: 's-nose', label: 'Blocked nose', labelHi: 'बंद नाक', specialty: 'Ear, Nose and Throat' },
      { id: 's-hearing', label: 'Hearing concern', labelHi: 'सुनने में दिक्कत', specialty: 'Ear, Nose and Throat' },
      { id: 's-coldcough', label: 'Cold and cough', labelHi: 'जुकाम और खांसी', specialty: 'General Physician' },
      { id: 's-thyroid-neck', label: 'Thyroid swelling check', labelHi: 'थायरॉयड जाँच', specialty: 'Diabetes and Hormones' },
    ],
  },
  {
    id: 'chest',
    label: 'Chest',
    labelHi: 'सीना और हृदय', // needs translator review
    slotName: 'spec_heart',
    symptoms: [
      { id: 's-bp', label: 'High blood pressure', labelHi: 'उच्च रक्तचाप', specialty: 'Heart' },
      { id: 's-palp', label: 'Palpitations', labelHi: 'तेज़ धड़कन', specialty: 'Heart' },
      { id: 's-chol', label: 'Cholesterol report review', labelHi: 'कोलेस्ट्रॉल रिपोर्ट समीक्षा', specialty: 'Heart' },
      { id: 's-breath', label: 'Breathlessness on effort', labelHi: 'श्रम करने पर सांस फूलना', specialty: 'Heart' },
      { id: 's-heart-fam', label: 'Family heart check', labelHi: 'पारिवारिक हृदय जाँच', specialty: 'Heart' },
      { id: 's-chest-cough', label: 'Cough and chest congestion', labelHi: 'खांसी और कफ', specialty: 'General Physician' },
    ],
  },
  {
    id: 'stomach',
    label: 'Stomach',
    labelHi: 'पेट और पाचन', // needs translator review
    slotName: 'spec_stomach',
    symptoms: [
      { id: 's-acidity', label: 'Acidity', labelHi: 'एसिडिटी', specialty: 'Stomach and Liver' },
      { id: 's-gas', label: 'Gas and bloating', labelHi: 'गैस और पेट फूलना', specialty: 'Stomach and Liver' },
      { id: 's-constip', label: 'Constipation', labelHi: 'कब्ज', specialty: 'Stomach and Liver' },
      { id: 's-loose', label: 'Loose motions', labelHi: 'दस्त', specialty: 'Stomach and Liver' },
      { id: 's-fatty-liver', label: 'Fatty liver follow-up', labelHi: 'फैटी लिवर फॉलो-अप', specialty: 'Stomach and Liver' },
      { id: 's-jaundice', label: 'Jaundice follow-up', labelHi: 'पीलिया फॉलो-अप', specialty: 'Stomach and Liver' },
      { id: 's-upset', label: 'Stomach upset', labelHi: 'पेट खराब', specialty: 'General Physician' },
    ],
  },
  {
    id: 'pelvis',
    label: 'Urine and pelvis',
    labelHi: 'मूत्र और पेडू', // needs translator review
    slotName: 'spec_kidney',
    symptoms: [
      { id: 's-burn-urine', label: 'Burning urine', labelHi: 'पेशाब में जलन', specialty: 'Urine and Kidney' },
      { id: 's-freq-urine', label: 'Frequent urination', labelHi: 'बार-बार पेशाब आना', specialty: 'Urine and Kidney' },
      { id: 's-stones', label: 'Kidney stones', labelHi: 'गुर्दे की पथरी', specialty: 'Urine and Kidney' },
      { id: 's-prostate', label: 'Prostate or PSA check', labelHi: 'प्रोस्टेट या पीएसए जाँच', specialty: 'Urine and Kidney' },
      { id: 's-periods', label: 'Irregular periods', labelHi: 'अनियमित पीरियड्स', specialty: "Women's Health" },
      { id: 's-pcod', label: 'PCOD concern', labelHi: 'पीसीओडी समस्या', specialty: "Women's Health" },
      { id: 's-pelvic', label: 'Pelvic pain', labelHi: 'पेडू में दर्द', specialty: "Women's Health" },
    ],
  },
  {
    id: 'skin',
    label: 'Skin',
    labelHi: 'त्वचा और एलर्जी', // needs translator review
    slotName: 'spec_skin',
    symptoms: [
      { id: 's-rash', label: 'Rash', labelHi: 'त्वचा पर दाने', specialty: 'Skin and Hair' },
      { id: 's-itching', label: 'Itching', labelHi: 'खुजली', specialty: 'Skin and Hair' },
      { id: 's-acne', label: 'Acne', labelHi: 'मुंहासे', specialty: 'Skin and Hair' },
      { id: 's-fungal', label: 'Fungal infection', labelHi: 'फंगल संक्रमण', specialty: 'Skin and Hair' },
      { id: 's-allergy', label: 'Skin allergy', labelHi: 'त्वचा एलर्जी', specialty: 'Skin and Hair' },
      { id: 's-hair', label: 'Hair fall', labelHi: 'बाल झड़ना', specialty: 'Skin and Hair' },
    ],
  },
  {
    id: 'bones',
    label: 'Bones and joints',
    labelHi: 'हड्डी और जोड़', // needs translator review
    slotName: 'spec_bones',
    symptoms: [
      { id: 's-back', label: 'Back pain', labelHi: 'कमर दर्द', specialty: 'Bones and Joints' },
      { id: 's-knee', label: 'Knee pain', labelHi: 'घुटने का दर्द', specialty: 'Bones and Joints' },
      { id: 's-stiffness', label: 'Joint stiffness', labelHi: 'जोड़ों में अकड़न', specialty: 'Bones and Joints' },
      { id: 's-sprain', label: 'Sprain', labelHi: 'मोच', specialty: 'Bones and Joints' },
      { id: 's-neck', label: 'Neck pain', labelHi: 'गर्दन का दर्द', specialty: 'Bones and Joints' },
      { id: 's-shoulder', label: 'Shoulder pain', labelHi: 'कंधे का दर्द', specialty: 'Bones and Joints' },
    ],
  },
  {
    id: 'whole_body',
    label: 'Whole body',
    labelHi: 'पूरा शरीर', // needs translator review
    slotName: 'spec_general',
    symptoms: [
      { id: 's-fever', label: 'Fever', labelHi: 'बुखार', specialty: 'General Physician' },
      { id: 's-tired', label: 'Tiredness', labelHi: 'थकान', specialty: 'General Physician' },
      { id: 's-bodyache', label: 'Body ache', labelHi: 'शरीर दर्द', specialty: 'General Physician' },
      { id: 's-sugar', label: 'High sugar', labelHi: 'बढ़ी शुगर', specialty: 'Diabetes and Hormones' },
      { id: 's-thyroid', label: 'Thyroid concern', labelHi: 'थायरॉयड समस्या', specialty: 'Diabetes and Hormones' },
      { id: 's-weight', label: 'Weight or diet support', labelHi: 'वजन और आहार सलाह', specialty: 'Diet and Nutrition' },
      { id: 's-child-check', label: 'Child fever or growth', labelHi: 'बच्चे का बुखार या विकास', specialty: 'Child Health' },
    ],
  },
];

export interface RedFlagWarning {
  id: string;
  labelEn: string;
  labelHi: string; // needs translator review
  isHelpline?: boolean;
}

export const RED_FLAG_WARNINGS: RedFlagWarning[] = [
  {
    id: 'rf_chest',
    labelEn: 'Severe chest pain or pain spreading to arm or jaw',
    labelHi: 'तेज़ सीने का दर्द या बांह व जबड़े तक फैलता दर्द', // needs translator review
  },
  {
    id: 'rf_breathing',
    labelEn: 'Difficulty breathing at rest or blue lips',
    labelHi: 'आराम करते समय सांस लेने में कठिनाई या होंठ नीले पड़ना', // needs translator review
  },
  {
    id: 'rf_stroke',
    labelEn: 'Sudden weakness on one side, slurred speech or face droop',
    labelHi: 'एक तरफ़ अचानक कमजोरी, लड़खड़ाती बोली या चेहरा झुकना', // needs translator review
  },
  {
    id: 'rf_fainting',
    labelEn: 'Fainting, seizure or confusion',
    labelHi: 'बेहोशी, दौरा या मानसिक भ्रम', // needs translator review
  },
  {
    id: 'rf_bleeding',
    labelEn: 'Heavy uncontrolled bleeding',
    labelHi: 'अधिक और अनियंत्रित रक्तस्राव', // needs translator review
  },
  {
    id: 'rf_fever_neck',
    labelEn: 'High fever with stiff neck or severe headache',
    labelHi: 'गर्दन में अकड़न या तेज़ सिरदर्द के साथ तेज़ बुखार', // needs translator review
  },
  {
    id: 'rf_self_harm',
    labelEn: 'Thoughts of self-harm',
    labelHi: 'स्वयं को नुकसान पहुँचाने के विचार', // needs translator review
    isHelpline: true,
  },
];

export interface ReportSpecialityHint {
  key: string;
  keywords: string[];
  specialties: string[];
  labelEn: string;
  labelHi: string; // needs translator review
}

// Config table aligned with Section 5 (medical advisor reviews before launch)
export const REPORT_SPECIALITY_HINTS: ReportSpecialityHint[] = [
  {
    key: 'thyroid',
    keywords: ['thyroid', 'tsh', 'ft3', 'ft4', 't3', 't4', 'anti-tpo'],
    specialties: ['General Physician', 'Diabetes and Hormones'],
    labelEn: 'General Physician or Diabetes and Hormones is a type of doctor to consider.',
    labelHi: 'सामान्य चिकित्सक या मधुमेह और हार्मोन विशेषज्ञ पर विचार किया जा सकता है।', // needs translator review
  },
  {
    key: 'sugar',
    keywords: ['sugar', 'glucose', 'hba1c', 'fbs', 'ppbs', 'insulin', 'diabetes'],
    specialties: ['General Physician', 'Diabetes and Hormones'],
    labelEn: 'General Physician or Diabetes and Hormones is a type of doctor to consider.',
    labelHi: 'सामान्य चिकित्सक या मधुमेह और हार्मोन विशेषज्ञ पर विचार किया जा सकता है।', // needs translator review
  },
  {
    key: 'lipid',
    keywords: ['lipid', 'cholesterol', 'ldl', 'hdl', 'triglyceride', 'heart'],
    specialties: ['General Physician', 'Heart'],
    labelEn: 'General Physician or Heart specialist is a type of doctor to consider.',
    labelHi: 'सामान्य चिकित्सक या हृदय रोग विशेषज्ञ पर विचार किया जा सकता है।', // needs translator review
  },
  {
    key: 'liver',
    keywords: ['liver', 'lft', 'sgot', 'sgpt', 'bilirubin', 'alt', 'ast'],
    specialties: ['General Physician', 'Stomach and Liver'],
    labelEn: 'General Physician or Stomach and Liver specialist is a type of doctor to consider.',
    labelHi: 'सामान्य चिकित्सक या पेट और लिवर विशेषज्ञ पर विचार किया जा सकता है।', // needs translator review
  },
  {
    key: 'kidney',
    keywords: ['kidney', 'kft', 'creatinine', 'urea', 'uric', 'urine'],
    specialties: ['General Physician', 'Urine and Kidney'],
    labelEn: 'General Physician or Urine and Kidney specialist is a type of doctor to consider.',
    labelHi: 'सामान्य चिकित्सक या मूत्र और किडनी विशेषज्ञ पर विचार किया जा सकता है।', // needs translator review
  },
  {
    key: 'female_hormones',
    keywords: ['pcod', 'pcos', 'lh', 'fsh', 'amh', 'prolactin', 'beta-hcg', 'pregnancy', 'women'],
    specialties: ["Women's Health"],
    labelEn: "Women's Health is a type of doctor to consider.",
    labelHi: 'महिला स्वास्थ्य विशेषज्ञ पर विचार किया जा सकता है।', // needs translator review
  },
  {
    key: 'psa',
    keywords: ['psa', 'prostate'],
    specialties: ['Urine and Kidney'],
    labelEn: 'Urine and Kidney specialist is a type of doctor to consider.',
    labelHi: 'मूत्र और किडनी विशेषज्ञ पर विचार किया जा सकता है।', // needs translator review
  },
];

export function matchReportSpecialityHint(reportTitleOrCategory: string): ReportSpecialityHint {
  const lower = (reportTitleOrCategory || '').toLowerCase();
  const matched = REPORT_SPECIALITY_HINTS.find((h) =>
    h.keywords.some((kw) => lower.includes(kw))
  );
  return (
    matched || {
      key: 'general',
      keywords: [],
      specialties: ['General Physician', 'Diabetes and Hormones'],
      labelEn: 'General Physician is a type of doctor to consider.',
      labelHi: 'सामान्य चिकित्सक पर विचार किया जा सकता है।', // needs translator review
    }
  );
}

export const HINDI_HINGLISH_SYNONYMS: Record<string, string[]> = {
  bukhar: ['Fever', 'General Physician', 'Child Health'],
  खांसी: ['Cold and cough', 'General Physician'],
  khansi: ['Cold and cough', 'General Physician'],
  'sar dard': ['Headache', 'General Physician'],
  sardard: ['Headache', 'General Physician'],
  'pet dard': ['Acidity', 'Stomach and Liver'],
  petdard: ['Acidity', 'Stomach and Liver'],
  'kamar dard': ['Back pain', 'Bones and Joints'],
  kamardard: ['Back pain', 'Bones and Joints'],
  thakan: ['Tiredness', 'General Physician'],
  sugar: ['High sugar', 'Diabetes and Hormones'],
  madhumeh: ['High sugar', 'Diabetes and Hormones'],
  peshab: ['Burning urine', 'Urine and Kidney'],
  pathri: ['Kidney stones', 'Urine and Kidney'],
  khujli: ['Itching', 'Skin and Hair'],
  baal: ['Hair fall', 'Skin and Hair'],
  ankh: ['Blurred vision', 'Eyes'],
  aankh: ['Blurred vision', 'Eyes'],
  gala: ['Sore throat', 'Ear, Nose and Throat'],
  kaan: ['Ear ache', 'Ear, Nose and Throat'],
  chakkar: ['Spinning dizziness', 'Ear, Nose and Throat'],
  dil: ['Heart', 'High blood pressure'],
  bp: ['High blood pressure', 'Heart'],
  ghutna: ['Knee pain', 'Bones and Joints'],
  paralise: ['General Physician', 'General check-up'],
  paralisis: ['General Physician', 'General check-up'],
  paralysis: ['General Physician', 'General check-up'],
  lakwa: ['General Physician', 'General check-up'],
  lacwa: ['General Physician', 'General check-up'],
  diabities: ['Diabetes and Hormones', 'High sugar'],
  thyriod: ['Diabetes and Hormones', 'Thyroid'],
  महिला: ["Women's Health"],
  बच्चा: ['Child Health'],
  शुगर: ['Diabetes and Hormones', 'High sugar'],
  बुखार: ['General Physician', 'Fever'],
  हड्डी: ['Bones and Joints'],
  त्वचा: ['Skin and Hair'],
  पेट: ['Stomach and Liver'],
  किडनी: ['Urine and Kidney'],
  आंख: ['Eyes'],
};

export interface SearchTypoSuggestion {
  matchedTerm: string;
  suggestedSpecialty: string;
  titleEn: string;
  titleHi: string; // needs translator review
  subtitleEn: string;
  subtitleHi: string; // needs translator review
  showAdvisor: boolean;
  showEmergencyLink: boolean;
}

export function getSearchTypoSuggestion(rawQuery: string): SearchTypoSuggestion | null {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return null;
  if (
    q.includes('parali') ||
    q.includes('paraly') ||
    q.includes('lakwa') ||
    q.includes('lacwa') ||
    levenshtein(q, 'paralise') <= 2 ||
    levenshtein(q, 'paralysis') <= 2
  ) {
    return {
      matchedTerm: 'paralysis',
      suggestedSpecialty: 'General Physician',
      titleEn: 'Looking for nerve weakness or paralysis care?',
      titleHi: 'क्या आप नसों की कमजोरी या लकवा संबंधी परामर्श खोज रहे हैं?', // needs translator review
      subtitleEn: 'Start with a General Physician or talk to our health advisor. For sudden weakness on one side, seek emergency care.',
      subtitleHi: 'सामान्य चिकित्सक से शुरू करें या हमारे सलाहकार से बात करें। एक तरफ अचानक कमजोरी हो तो तुरंत आपातकालीन सहायता लें।', // needs translator review
      showAdvisor: true,
      showEmergencyLink: true,
    };
  }
  return null;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return Math.abs(m - n);
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

function fuzzyWordMatch(token: string, target: string): boolean {
  const t = token.trim().toLowerCase();
  const hay = target.toLowerCase();
  if (!t) return false;
  if (hay.includes(t)) return true;
  if (t.length < 4) return false;
  const words = hay.split(/[\s,()/-]+/).filter((w) => w.length >= 4);
  const maxDist = t.length >= 7 ? 2 : 1;
  return words.some((w) => levenshtein(t, w) <= maxDist);
}

export function getDoctorClinics(): Clinic[] {
  return srotasServices.repositories.clinics.getAll();
}

export function getAllDoctorProfiles(): DoctorProfile[] {
  return srotasServices.repositories.doctors.getAll();
}

export function getPublishedDoctorProfiles(): DoctorProfile[] {
  return srotasServices.admin.getPublishedDoctors();
}

export function getDoctorReviews(doctorId: string): ReviewRecord[] {
  return srotasServices.repositories.reviews
    .getAll()
    .filter((r) => r.targetType === 'doctor' && r.targetId === doctorId && !r.hidden);
}

export interface DoctorAvailabilitySummary {
  status: 'today' | 'tomorrow' | 'this_week' | 'full';
  label: string;
  showGreenDot: boolean;
}

export function getDoctorAvailabilitySummary(
  doctorId: string,
  language: string = 'en'
): DoctorAvailabilitySummary {
  const slots = srotasServices.slotEngine.getSlotsForDoctor(doctorId, {
    includeUnavailable: false,
    autoGenerate: true,
  });
  const now = Date.now();
  const todayISO = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowISO = tomorrow.toISOString().slice(0, 10);
  const weekEnd = new Date();
  weekEnd.setDate(weekEnd.getDate() + 6);
  const weekEndISO = weekEnd.toISOString().slice(0, 10);

  const validNext = slots.find((s) => {
    if (s.dateISO > weekEndISO) return false;
    const ms = Date.parse(`${s.dateISO}T${s.startTime}:00`);
    return !Number.isFinite(ms) || ms > now;
  });

  if (!validNext) {
    return {
      status: 'full',
      label: language === 'hi' ? 'इस सप्ताह कोई स्लॉट खाली नहीं' : 'Fully booked this week',
      showGreenDot: false,
    };
  }

  if (validNext.dateISO === todayISO) {
    return {
      status: 'today',
      label: language === 'hi' ? 'आज उपलब्ध' : 'Available today',
      showGreenDot: true,
    };
  }

  if (validNext.dateISO === tomorrowISO) {
    return {
      status: 'tomorrow',
      label: language === 'hi' ? 'अगला उपलब्ध: कल' : 'Next available: Tomorrow',
      showGreenDot: false,
    };
  }

  const d = new Date(`${validNext.dateISO}T00:00:00`);
  const dayNamesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayNamesHi = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
  const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthNamesHi = ['जन', 'फर', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सितं', 'अक्तू', 'नवं', 'दिसं'];
  const dayName = (language === 'hi' ? dayNamesHi : dayNamesEn)[d.getDay()] || '';
  const monthName = (language === 'hi' ? monthNamesHi : monthNamesEn)[d.getMonth()] || '';

  return {
    status: 'this_week',
    label:
      language === 'hi'
        ? `अगला उपलब्ध: ${dayName}, ${d.getDate()} ${monthName}`
        : `Next available: ${dayName}, ${d.getDate()} ${monthName}`,
    showGreenDot: false,
  };
}

export function getDoctorDegreesShort(doctor: DoctorProfile): string {
  if (doctor.degreesShort && doctor.degreesShort.trim()) {
    return doctor.degreesShort.trim();
  }
  const parts = doctor.degrees
    .split(',')
    .map((s) => s.replace(/\s*\([^)]*\)/g, '').trim())
    .filter(Boolean);
  return parts.slice(0, 2).join(', ') || doctor.degrees;
}

export function getDoctorExpertise(doctor: DoctorProfile): string[] {
  if (doctor.expertise && doctor.expertise.length > 0) {
    return doctor.expertise.slice(0, 4);
  }
  const meta = getSpecialityMeta(doctor.specialty);
  const pool =
    SPECIALTY_EXPERTISE_POOLS[doctor.specialty] ||
    SPECIALTY_EXPERTISE_POOLS[meta.name] ||
    [];
  return pool.slice(0, 4);
}

const ROLE_TITLE_BY_SPECIALTY_ID: Record<string, { en: string; hi: string }> = {
  general: { en: 'General Physician', hi: 'सामान्य चिकित्सक' },
  diabetes: { en: 'Endocrinologist', hi: 'एंडोक्राइनोलॉजिस्ट' },
  women: { en: 'Gynaecologist', hi: 'स्त्री रोग विशेषज्ञ' },
  child: { en: 'Paediatrician', hi: 'बाल रोग विशेषज्ञ' },
  heart: { en: 'Cardiologist', hi: 'हृदय रोग विशेषज्ञ' },
  skin: { en: 'Dermatologist', hi: 'त्वचा रोग विशेषज्ञ' },
  ent: { en: 'ENT specialist', hi: 'ईएनटी विशेषज्ञ' },
  bones: { en: 'Orthopaedic specialist', hi: 'हड्डी और जोड़ विशेषज्ञ' },
  stomach: { en: 'Gastroenterologist', hi: 'गैस्ट्रोएंटेरोलॉजिस्ट' },
  urine: { en: 'Urologist', hi: 'मूत्र और गुर्दा रोग विशेषज्ञ' },
  eyes: { en: 'Ophthalmologist', hi: 'नेत्र रोग विशेषज्ञ' },
  diet: { en: 'Clinical Nutritionist & Dietitian', hi: 'क्लिनिकल डाइटिशियन' },
};

function formatExpertiseInline(item: string): string {
  const clean = item.trim();
  if (!clean) return '';
  if (/^(PCOS|PCOD|ECG|ENT|HbA1c|Type\s+[12])/i.test(clean)) {
    return clean;
  }
  return clean.charAt(0).toLowerCase() + clean.slice(1);
}

function joinNaturalList(items: string[], conjunction: string): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} ${conjunction} ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} ${conjunction} ${items[items.length - 1]}`;
}

export function buildDoctorAboutText(
  doctor: DoctorProfile,
  language: string = 'en'
): string {
  if (doctor.bio && doctor.bio.trim() && !/\btreats\b/i.test(doctor.bio)) {
    return doctor.bio.trim();
  }
  const meta = getSpecialityMeta(doctor.specialty);
  const rolePair = ROLE_TITLE_BY_SPECIALTY_ID[meta.id] || {
    en: meta.name,
    hi: meta.nameHi,
  };
  const expertiseItems = getDoctorExpertise(doctor).slice(0, 3);
  const langs = doctor.languages.length > 0 ? doctor.languages : ['Hindi', 'English'];

  if (language === 'hi') {
    const expStrHi = joinNaturalList(expertiseItems, 'और');
    const langStrHi = joinNaturalList(langs, 'और');
    return `${doctor.name} ${doctor.clinicName} में ${doctor.experienceYears} वर्षों के अनुभव के साथ ${rolePair.hi} हैं। मुख्य विशेषज्ञता क्षेत्रों में ${expStrHi} शामिल हैं। परामर्श ${langStrHi} में उपलब्ध है।`; // needs translator review
  }

  const inlineExpertise = expertiseItems.map(formatExpertiseInline);
  const expStr = joinNaturalList(inlineExpertise, 'and');
  const langStr = joinNaturalList(langs, 'and');
  return `${doctor.name} is a ${rolePair.en} at ${doctor.clinicName} with ${doctor.experienceYears} years of experience. Areas of focus include ${expStr}. Consultations are available in ${langStr}.`;
}

const DELHI_PINCODE_COORDS: Record<string, { lat: number; lng: number }> = {
  '110016': { lat: 28.5582, lng: 77.2068 }, // Green Park / Hauz Khas
  '110017': { lat: 28.5266, lng: 77.2116 }, // Saket / Malviya Nagar
  '110048': { lat: 28.5503, lng: 77.2345 }, // Greater Kailash I
  '110024': { lat: 28.5733, lng: 77.2325 }, // Defence Colony / Lajpat Nagar
  '110049': { lat: 28.5672, lng: 77.2100 }, // AIIMS / South Extension
  '110021': { lat: 28.5877, lng: 77.1773 }, // Chanakyapuri / Moti Bagh
  '110029': { lat: 28.5612, lng: 77.1945 }, // Safdarjung Enclave
  '110019': { lat: 28.5459, lng: 77.2562 }, // Kalkaji / Nehru Place
  '110025': { lat: 28.5559, lng: 77.2720 }, // New Friends Colony
  '110065': { lat: 28.5720, lng: 77.2625 }, // Maharani Bagh
  '110037': { lat: 28.5529, lng: 77.1190 }, // Mahipalpur
  '110001': { lat: 28.6315, lng: 77.2167 }, // Connaught Place
  '110020': { lat: 28.5286, lng: 77.2712 }, // Okhla
};

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function resolveUserCoords(
  userPincode?: string,
  savedAddresses?: Array<{ pincode?: string; isDefault?: boolean }>
): { lat: number; lng: number } | null {
  const cleanedPin = (userPincode || '').trim();
  if (cleanedPin && DELHI_PINCODE_COORDS[cleanedPin]) {
    return DELHI_PINCODE_COORDS[cleanedPin];
  }
  const defAddr = savedAddresses?.find((a) => a.isDefault) || savedAddresses?.[0];
  const addrPin = (defAddr?.pincode || '').trim();
  if (addrPin && DELHI_PINCODE_COORDS[addrPin]) {
    return DELHI_PINCODE_COORDS[addrPin];
  }
  return null;
}

export function hasKnownUserLocation(
  userPincode?: string,
  savedAddresses?: Array<{ pincode?: string; isDefault?: boolean }>
): boolean {
  return resolveUserCoords(userPincode, savedAddresses) !== null;
}

export function getDoctorDistanceKm(
  doctor: DoctorProfile,
  clinics: Clinic[],
  userPincode?: string,
  savedAddresses?: Array<{ pincode?: string; isDefault?: boolean }>
): { known: boolean; km?: number; label?: string } {
  const userCoords = resolveUserCoords(userPincode, savedAddresses);
  if (!userCoords) return { known: false };

  const clinic = clinics.find((c) => c.id === doctor.clinicId);
  const clinicCoords =
    clinic?.lat != null && clinic?.lng != null
      ? { lat: clinic.lat, lng: clinic.lng }
      : clinic?.pincode && DELHI_PINCODE_COORDS[clinic.pincode]
      ? DELHI_PINCODE_COORDS[clinic.pincode]
      : null;

  if (!clinicCoords) return { known: false };
  const rawKm = haversineKm(userCoords.lat, userCoords.lng, clinicCoords.lat, clinicCoords.lng);
  const rounded = Math.max(0.4, Math.round(rawKm * 10) / 10);
  return {
    known: true,
    km: rounded,
    label: `${rounded.toFixed(1)} km`,
  };
}

export function getRegionalFilterLanguages(doctors: DoctorProfile[]): string[] {
  const counts = new Map<string, number>();
  doctors.forEach((doc) => {
    doc.languages.forEach((lang) => {
      const clean = lang.trim();
      const lower = clean.toLowerCase();
      if (!clean || lower === 'hindi' || lower === 'english') return;
      counts.set(clean, (counts.get(clean) || 0) + 1);
    });
  });
  return Array.from(counts.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([lang]) => lang);
}

export function formatSlotRelativeLabel(slot: DoctorSlot, language: string = 'en'): string {
  const todayISO = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowISO = tomorrow.toISOString().slice(0, 10);

  if (slot.dateISO === todayISO) {
    return language === 'hi' ? `आज, ${slot.displayTime}` : `Today, ${slot.displayTime}`;
  }
  if (slot.dateISO === tomorrowISO) {
    return language === 'hi' ? `कल, ${slot.displayTime}` : `Tomorrow, ${slot.displayTime}`;
  }
  const d = new Date(`${slot.dateISO}T00:00:00`);
  const dayNamesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayNamesHi = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
  const day = (language === 'hi' ? dayNamesHi : dayNamesEn)[d.getDay()] || slot.dateISO;
  return `${day}, ${slot.displayTime}`;
}

export function getDoctorNextAvailable(doctorId: string): DoctorSlot | undefined {
  return srotasServices.slotEngine.getSlotsForDoctor(doctorId)[0];
}

export function getDoctorTodaySlots(doctorId: string, limit: number = 3): DoctorSlot[] {
  const todayISO = new Date().toISOString().slice(0, 10);
  return srotasServices.slotEngine
    .getSlotsForDoctor(doctorId, { dateISO: todayISO })
    .slice(0, limit);
}

export function getDoctorUpcomingSlots(doctorId: string, limit: number = 2): DoctorSlot[] {
  const slots = srotasServices.slotEngine.getSlotsForDoctor(doctorId);
  if (slots.length === 0) return [];
  const nextDateISO = slots[0].dateISO;
  return slots.filter((s) => s.dateISO === nextDateISO).slice(0, limit);
}

export interface DoctorFilterState {
  specialty: string; // 'All' | speciality display name
  locality: string; // 'All' | locality / metro
  availability: 'any' | 'today' | 'tomorrow' | 'this_week';
  gender: 'any' | 'Female' | 'Male';
  language: string; // 'any' | regional language string
  minFee?: number;
  maxFee?: number;
  minExperience: number; // 0, 5, 10, 15
  facilities: string[]; // clinic facility names
  nearbyOnly: boolean;
}

export const DEFAULT_DOCTOR_FILTERS: DoctorFilterState = {
  specialty: 'All',
  locality: 'All',
  availability: 'any',
  gender: 'any',
  language: 'any',
  minFee: undefined,
  maxFee: undefined,
  minExperience: 0,
  facilities: [],
  nearbyOnly: false,
};

export type DoctorSortOption =
  | 'fit'
  | 'earliest'
  | 'nearest'
  | 'fee_asc'
  | 'fee_desc'
  | 'experience';

export function getDoctorFeeBounds(doctors: DoctorProfile[]): {
  min: number;
  max: number;
  presets: Array<{ label: string; min?: number; max?: number }>;
} {
  if (doctors.length === 0) {
    return { min: 500, max: 1400, presets: [] };
  }
  const fees = doctors.map((d) => d.fee);
  const min = Math.min(...fees);
  const max = Math.max(...fees);
  return {
    min,
    max,
    presets: [
      { label: 'Up to ₹700', min, max: 700 },
      { label: 'Up to ₹1,000', min, max: 1000 },
      { label: `₹1,000 – ₹${max}`, min: 1000, max },
    ],
  };
}

export function filterAndSortDoctors(
  doctors: DoctorProfile[],
  filters: DoctorFilterState,
  sort: DoctorSortOption,
  options?: {
    preferredSpecialty?: string;
    preferredLocality?: string;
    userPincode?: string;
    savedAddresses?: Array<{ pincode?: string; isDefault?: boolean }>;
  }
): DoctorProfile[] {
  const clinics = getDoctorClinics();
  const clinicsById = new Map(clinics.map((c) => [c.id, c]));
  const todayISO = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowISO = tomorrow.toISOString().slice(0, 10);
  const weekEnd = new Date();
  weekEnd.setDate(weekEnd.getDate() + 6);
  const weekEndISO = weekEnd.toISOString().slice(0, 10);

  const nextSlotCache = new Map<string, DoctorSlot | undefined>();
  const getNext = (id: string) => {
    if (!nextSlotCache.has(id)) {
      nextSlotCache.set(id, getDoctorNextAvailable(id));
    }
    return nextSlotCache.get(id);
  };

  const distanceCache = new Map<string, ReturnType<typeof getDoctorDistanceKm>>();
  const getDist = (doc: DoctorProfile) => {
    if (!distanceCache.has(doc.id)) {
      distanceCache.set(
        doc.id,
        getDoctorDistanceKm(doc, clinics, options?.userPincode, options?.savedAddresses)
      );
    }
    return distanceCache.get(doc.id)!;
  };

  const filtered = doctors.filter((doc) => {
    if (filters.specialty && filters.specialty !== 'All') {
      if (doc.specialty.toLowerCase() !== filters.specialty.toLowerCase()) return false;
    }
    if (filters.locality && filters.locality !== 'All') {
      const q = filters.locality.toLowerCase();
      if (doc.locality.toLowerCase() !== q && doc.metro.toLowerCase() !== q) return false;
    }
    if (filters.gender !== 'any' && doc.gender !== filters.gender) return false;
    if (filters.language !== 'any') {
      if (!doc.languages.some((l) => l.toLowerCase() === filters.language.toLowerCase())) {
        return false;
      }
    }
    if (filters.minFee != null && doc.fee < filters.minFee) return false;
    if (filters.maxFee != null && doc.fee > filters.maxFee) return false;
    if (filters.minExperience > 0 && doc.experienceYears < filters.minExperience) return false;

    if (filters.nearbyOnly) {
      const d = getDist(doc);
      if (d.known && d.km != null && d.km > 5) return false;
    }

    if (filters.facilities.length > 0) {
      const clinic = clinicsById.get(doc.clinicId);
      const clinicFacilities = (clinic?.facilities || []).map((f) => f.toLowerCase());
      const hasAll = filters.facilities.every((f) =>
        clinicFacilities.includes(f.toLowerCase())
      );
      if (!hasAll) return false;
    }

    if (filters.availability !== 'any') {
      const next = getNext(doc.id);
      if (!next) return false;
      if (filters.availability === 'today' && next.dateISO !== todayISO) return false;
      if (
        filters.availability === 'tomorrow' &&
        next.dateISO !== todayISO &&
        next.dateISO !== tomorrowISO
      ) {
        return false;
      }
      if (filters.availability === 'this_week' && next.dateISO > weekEndISO) return false;
    }

    return true;
  });

  const localityRank = (doc: DoctorProfile): number => {
    const d = getDist(doc);
    if (d.known && d.km != null) {
      return d.km;
    }
    const clinic = clinicsById.get(doc.clinicId);
    const walk = clinic?.walkMinutes ?? 8;
    if (options?.preferredLocality && options.preferredLocality !== 'All') {
      if (doc.locality.toLowerCase() === options.preferredLocality.toLowerCase()) {
        return walk;
      }
      return walk + 20;
    }
    return walk;
  };

  const slotTimestamp = (doc: DoctorProfile): number => {
    const next = getNext(doc.id);
    if (!next) return Number.MAX_SAFE_INTEGER;
    return Date.parse(`${next.dateISO}T${next.startTime}:00`) || Number.MAX_SAFE_INTEGER;
  };

  return [...filtered].sort((a, b) => {
    if (sort === 'fee_asc') {
      if (a.fee !== b.fee) return a.fee - b.fee;
      return slotTimestamp(a) - slotTimestamp(b);
    }
    if (sort === 'fee_desc') {
      if (a.fee !== b.fee) return b.fee - a.fee;
      return slotTimestamp(a) - slotTimestamp(b);
    }
    if (sort === 'experience') {
      if (a.experienceYears !== b.experienceYears) {
        return b.experienceYears - a.experienceYears;
      }
      return slotTimestamp(a) - slotTimestamp(b);
    }
    if (sort === 'nearest') {
      const da = localityRank(a);
      const db = localityRank(b);
      if (da !== db) return da - db;
      return slotTimestamp(a) - slotTimestamp(b);
    }
    if (sort === 'earliest') {
      const ta = slotTimestamp(a);
      const tb = slotTimestamp(b);
      if (ta !== tb) return ta - tb;
      return localityRank(a) - localityRank(b);
    }

    // Default 'fit': Speciality match first, then earliest slot, then distance
    const pref = options?.preferredSpecialty?.toLowerCase();
    if (pref && pref !== 'all') {
      const aMatch = a.specialty.toLowerCase() === pref ? 0 : 1;
      const bMatch = b.specialty.toLowerCase() === pref ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
    }
    const ta = slotTimestamp(a);
    const tb = slotTimestamp(b);
    if (ta !== tb) return ta - tb;
    return localityRank(a) - localityRank(b);
  });
}

export interface SearchDirectoryResults {
  doctors: DoctorProfile[];
  specialities: SpecialityMeta[];
  concerns: ConcernCardItem[];
  areas: Clinic[];
}

export function searchDoctorsDirectory(rawQuery: string): SearchDirectoryResults {
  const q = rawQuery.trim().toLowerCase();
  const doctors = getPublishedDoctorProfiles();
  const clinics = getDoctorClinics();

  if (!q) {
    return { doctors: [], specialities: [], concerns: [], areas: [] };
  }

  // Expand Hindi / Hinglish query tokens to taxonomy keywords
  const expandedTerms = new Set<string>([q]);
  Object.entries(HINDI_HINGLISH_SYNONYMS).forEach(([hinKey, mapped]) => {
    if (q.includes(hinKey) || fuzzyWordMatch(q, hinKey)) {
      mapped.forEach((m) => expandedTerms.add(m.toLowerCase()));
    }
  });
  const tokens = Array.from(expandedTerms);

  const specialities = SPECIALITY_TAXONOMY.filter((spec) =>
    tokens.some(
      (tok) =>
        fuzzyWordMatch(tok, spec.name) ||
        fuzzyWordMatch(tok, spec.clinicalName) ||
        spec.nameHi.toLowerCase().includes(tok) ||
        spec.aliases.some((al) => fuzzyWordMatch(tok, al)) ||
        spec.concerns.some((c) => fuzzyWordMatch(tok, c))
    )
  );

  const concernsMap = new Map<string, ConcernCardItem>();
  getAllUniqueConcerns().forEach((item) => {
    const matched = tokens.some(
      (tok) => fuzzyWordMatch(tok, item.label) || item.labelHi.toLowerCase().includes(tok)
    );
    if (matched && !concernsMap.has(item.label.toLowerCase())) {
      concernsMap.set(item.label.toLowerCase(), item);
    }
  });

  const areas = clinics.filter((clinic) =>
    tokens.some(
      (tok) =>
        fuzzyWordMatch(tok, clinic.locality) ||
        fuzzyWordMatch(tok, clinic.metro) ||
        fuzzyWordMatch(tok, clinic.name) ||
        clinic.pincode.includes(tok)
    )
  );

  const matchedSpecNames = new Set(specialities.map((s) => s.name.toLowerCase()));
  const matchedLocalities = new Set(areas.map((a) => a.locality.toLowerCase()));

  const matchedDoctors = doctors.filter((doc) => {
    if (matchedSpecNames.has(doc.specialty.toLowerCase())) return true;
    if (matchedLocalities.has(doc.locality.toLowerCase())) return true;
    return tokens.some(
      (tok) =>
        fuzzyWordMatch(tok, doc.name) ||
        fuzzyWordMatch(tok, doc.specialty) ||
        fuzzyWordMatch(tok, doc.clinicalSpecialty) ||
        fuzzyWordMatch(tok, doc.clinicName) ||
        fuzzyWordMatch(tok, doc.locality) ||
        fuzzyWordMatch(tok, doc.metro)
    );
  });

  return {
    doctors: matchedDoctors,
    specialities,
    concerns: Array.from(concernsMap.values()),
    areas,
  };
}

export interface DoctorMatchInput {
  memberId?: string;
  memberName?: string;
  memberAge?: number;
  memberGender?: string;
  regionId?: BodyRegionId;
  symptoms: BodySymptomOption[];
  durationKey: 'today' | 'few_days' | 'week_plus' | 'ongoing';
  reportHintKey?: string;
  refineFemale?: boolean;
  refineHindi?: boolean;
  refineToday?: boolean;
  refineMaxFee?: number;
}

export interface DoctorMatchEvaluation {
  primarySpecialty: SpecialityMeta;
  secondarySpecialty?: SpecialityMeta;
  reasonEn: string;
  reasonHi: string; // needs translator review
  suggestedPackageIds: string[];
  doctors: DoctorProfile[];
  highlightedDoctor?: DoctorProfile;
  reasonChipsByDoctorId: Record<string, string[]>;
}

export function evaluateDoctorMatch(input: DoctorMatchInput): DoctorMatchEvaluation {
  let primaryName = 'General Physician';
  let secondaryName: string | undefined;

  if (input.memberAge != null && input.memberAge <= 17 && !input.symptoms.some((s) => s.specialty === 'Eyes' || s.specialty === 'Skin and Hair')) {
    primaryName = 'Child Health';
    if (input.symptoms[0]?.specialty && input.symptoms[0].specialty !== 'Child Health') {
      secondaryName = input.symptoms[0].specialty;
    }
  } else if (input.symptoms.length > 0) {
    const scoreBySpec = new Map<string, number>();
    input.symptoms.forEach((sym) => {
      scoreBySpec.set(sym.specialty, (scoreBySpec.get(sym.specialty) || 0) + 1);
    });
    const rankedSpecs = Array.from(scoreBySpec.entries()).sort((a, b) => b[1] - a[1]);
    primaryName = rankedSpecs[0][0];
    secondaryName = rankedSpecs[1]?.[0];
  } else if (input.reportHintKey) {
    const hint = matchReportSpecialityHint(input.reportHintKey);
    primaryName = hint.specialties[0] || 'General Physician';
    secondaryName = hint.specialties[1];
  }

  const primarySpecialty = getSpecialityMeta(primaryName);
  const secondarySpecialty = secondaryName ? getSpecialityMeta(secondaryName) : undefined;

  const durationEnMap: Record<DoctorMatchInput['durationKey'], string> = {
    today: 'today',
    few_days: '2 to 3 days',
    week_plus: 'about a week',
    ongoing: 'over a month',
  };
  const durationHiMap: Record<DoctorMatchInput['durationKey'], string> = {
    today: 'आज से', // needs translator review
    few_days: '2 से 3 दिन से', // needs translator review
    week_plus: 'लगभग एक सप्ताह से', // needs translator review
    ongoing: 'एक महीने से अधिक समय से', // needs translator review
  };

  const leadSymptomEn = input.symptoms[0]?.label.toLowerCase() || 'your concern';
  const leadSymptomHi = input.symptoms[0]?.labelHi || 'आपकी समस्या';

  const reasonEn = input.reportHintKey
    ? `For your recent report, a ${primarySpecialty.name} is a type of doctor to consider.`
    : `A good first step for ${leadSymptomEn} lasting ${durationEnMap[input.durationKey]}.`;

  const reasonHi = input.reportHintKey
    ? `आपकी हाल की रिपोर्ट के लिए ${primarySpecialty.nameHi} से परामर्श लेना उपयोगी हो सकता है।` // needs translator review
    : `${leadSymptomHi} (${durationHiMap[input.durationKey]}) के लिए यह पहला सही कदम है।`; // needs translator review

  const allDoctors = getPublishedDoctorProfiles();
  const baseFilter: DoctorFilterState = {
    ...DEFAULT_DOCTOR_FILTERS,
    specialty: primarySpecialty.name,
    gender: input.refineFemale ? 'Female' : 'any',
    availability: input.refineToday ? 'today' : 'any',
    maxFee: input.refineMaxFee,
  };

  let matching = filterAndSortDoctors(allDoctors, baseFilter, 'fit', {
    preferredSpecialty: primarySpecialty.name,
  });

  if (matching.length === 0 && (input.refineFemale || input.refineToday || input.refineMaxFee)) {
    // Keep strict empty if user refined heavily, or fallback handled on screen
    matching = [];
  } else if (matching.length === 0) {
    matching = filterAndSortDoctors(
      allDoctors,
      { ...DEFAULT_DOCTOR_FILTERS, specialty: primarySpecialty.name },
      'fit'
    );
  }

  const picked = matching.slice(0, 3);
  const highlightedDoctor = picked[0];
  const reasonChipsByDoctorId: Record<string, string[]> = {};

  picked.forEach((doc) => {
    const avail = getDoctorAvailabilitySummary(doc.id, 'en');
    const chips: string[] = [avail.label, `${doc.experienceYears} yrs exp`];
    reasonChipsByDoctorId[doc.id] = chips.slice(0, 2);
  });

  return {
    primarySpecialty,
    secondarySpecialty,
    reasonEn,
    reasonHi,
    suggestedPackageIds: primarySpecialty.packageIds,
    doctors: picked,
    highlightedDoctor,
    reasonChipsByDoctorId,
  };
}

// Waitlist / Notify me local persistence
export interface DoctorWaitlistEntry {
  id: string;
  pincode: string;
  mobile: string;
  topic: 'more_clinics' | 'specialty';
  specialty?: string;
  createdAt: string;
}

const WAITLIST_STORAGE_KEY = 'srotas_doctors_waitlist_v2';

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = srotasServices.storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorageJson<T>(key: string, value: T): void {
  try {
    srotasServices.storage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export function getDoctorWaitlistEntries(): DoctorWaitlistEntry[] {
  return readStorageJson<DoctorWaitlistEntry[]>(WAITLIST_STORAGE_KEY, []);
}

export function saveDoctorWaitlistEntry(
  entry: Omit<DoctorWaitlistEntry, 'id' | 'createdAt'>
): DoctorWaitlistEntry {
  const list = getDoctorWaitlistEntries();
  const created: DoctorWaitlistEntry = {
    ...entry,
    id: `wl-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  writeStorageJson(WAITLIST_STORAGE_KEY, [created, ...list.slice(0, 19)]);
  return created;
}

// Recent searches storage
const RECENT_DOCTOR_SEARCH_KEY = 'srotas_doctors_recent_search_v2';

export function getRecentDoctorSearches(): string[] {
  return readStorageJson<string[]>(RECENT_DOCTOR_SEARCH_KEY, [
    'General Physician',
    'Green Park',
    'Fever',
  ]);
}

export function addRecentDoctorSearch(term: string): string[] {
  const clean = term.trim();
  if (!clean) return getRecentDoctorSearches();
  const current = getRecentDoctorSearches().filter(
    (item) => item.toLowerCase() !== clean.toLowerCase()
  );
  const next = [clean, ...current].slice(0, 6);
  writeStorageJson(RECENT_DOCTOR_SEARCH_KEY, next);
  return next;
}

export function clearRecentDoctorSearches(): void {
  writeStorageJson(RECENT_DOCTOR_SEARCH_KEY, []);
}

// Section 5 global hook for Report Story, Care Flow and Sathi
export interface OpenDoctorMatchOptions {
  memberId?: string;
  reportId?: string;
  concern?: string;
  initialRegion?: BodyRegionId;
}

type OpenDoctorMatchHandler = (options?: OpenDoctorMatchOptions) => void;
let registeredMatchHandler: OpenDoctorMatchHandler | null = null;

export function registerDoctorMatchHandler(handler: OpenDoctorMatchHandler | null): void {
  registeredMatchHandler = handler;
}

export function openDoctorMatch(optionsOrReportId?: OpenDoctorMatchOptions | string): void {
  if (!registeredMatchHandler) return;
  const normalized: OpenDoctorMatchOptions | undefined =
    typeof optionsOrReportId === 'string'
      ? { reportId: optionsOrReportId }
      : optionsOrReportId;
  registeredMatchHandler(normalized);
}

// =========================================================================
// REPORT CONSULT & PERSONALISATION (Doctors v3 Section 6 & 7)
// =========================================================================
export interface ReportValueToDiscuss {
  test: string;
  value: number;
  unit: string;
  status: 'above' | 'below';
}

export interface MemberReportSummary {
  id: string;
  title: string;
  dateFormatted: string;
  patientName: string;
  isUploaded: boolean;
  valuesToDiscuss: ReportValueToDiscuss[];
  outOfRangeCount: number;
  isUnreviewed: boolean;
  hint: ReportSpecialityHint;
}

const REVIEWED_REPORTS_STORAGE_KEY = 'srotas_reviewed_report_ids_v3';

export function getReviewedReportIds(): string[] {
  return readStorageJson<string[]>(REVIEWED_REPORTS_STORAGE_KEY, []);
}

export function markReportReviewed(reportId: string): void {
  const current = getReviewedReportIds();
  if (!current.includes(reportId)) {
    writeStorageJson(REVIEWED_REPORTS_STORAGE_KEY, [reportId, ...current]);
  }
}

export function buildMemberReports(params: {
  memberName?: string;
  allRecords: Array<{
    id: string;
    title: string;
    dateFormatted: string;
    patient: string;
    values?: Array<{
      test: string;
      value: number;
      unit: string;
      range_low: number;
      range_high: number;
      status: 'above' | 'below' | 'in';
    }>;
  }>;
  uploadedRecords: Array<{
    id: string;
    title: string;
    date: string;
    patientName: string;
    source: string;
  }>;
  appointments: Array<{
    patientName: string;
    status: string;
    sharedReports?: Array<{ id: string }>;
  }>;
}): MemberReportSummary[] {
  const memberKey = (params.memberName || '').trim().toLowerCase();
  const storedReviewed = new Set(getReviewedReportIds());
  const sharedInVisit = new Set<string>();

  for (const apt of params.appointments) {
    for (const sr of apt.sharedReports || []) {
      sharedInVisit.add(sr.id);
    }
  }

  const list: MemberReportSummary[] = [];

  for (const rec of params.allRecords) {
    if (memberKey && rec.patient.trim().toLowerCase() !== memberKey) continue;
    const out = (rec.values || [])
      .filter((v) => v.value < v.range_low || v.value > v.range_high || v.status !== 'in')
      .map((v) => ({
        test: v.test,
        value: v.value,
        unit: v.unit,
        status: (v.value < v.range_low || v.status === 'below' ? 'below' : 'above') as 'above' | 'below',
      }));
    const hintQuery = [rec.title, ...out.map((o) => o.test)].join(' ');
    const isReviewed = storedReviewed.has(rec.id) || sharedInVisit.has(rec.id);
    list.push({
      id: rec.id,
      title: rec.title,
      dateFormatted: formatUiDate(rec.dateFormatted),
      patientName: rec.patient,
      isUploaded: false,
      valuesToDiscuss: out,
      outOfRangeCount: out.length,
      isUnreviewed: !isReviewed,
      hint: matchReportSpecialityHint(hintQuery),
    });
  }

  for (const ur of params.uploadedRecords) {
    if (memberKey && ur.patientName.trim().toLowerCase() !== memberKey) continue;
    const isReviewed = storedReviewed.has(ur.id) || sharedInVisit.has(ur.id);
    list.push({
      id: ur.id,
      title: ur.title,
      dateFormatted: formatUiDate(ur.date),
      patientName: ur.patientName,
      isUploaded: true,
      valuesToDiscuss: [],
      outOfRangeCount: 0,
      isUnreviewed: !isReviewed,
      hint: matchReportSpecialityHint(`${ur.title} ${ur.source}`),
    });
  }

  return list;
}

export type ForYouPersonalisationState =
  | {
      kind: 'unreviewed_report';
      promoteAboveSpecialities: true;
      report: MemberReportSummary;
    }
  | {
      kind: 'reviewed_checkup';
      promoteAboveSpecialities: false;
      latestReport: MemberReportSummary;
    }
  | {
      kind: 'no_reports';
      promoteAboveSpecialities: false;
    };

export function resolveForYouPersonalisation(
  reports: MemberReportSummary[]
): ForYouPersonalisationState {
  if (reports.length === 0) {
    return { kind: 'no_reports', promoteAboveSpecialities: false };
  }
  const unreviewedWithFindings = reports.find(
    (r) => r.isUnreviewed && r.outOfRangeCount > 0
  );
  const anyUnreviewed = unreviewedWithFindings || reports.find((r) => r.isUnreviewed);
  if (anyUnreviewed) {
    return {
      kind: 'unreviewed_report',
      promoteAboveSpecialities: true,
      report: anyUnreviewed,
    };
  }
  return {
    kind: 'reviewed_checkup',
    promoteAboveSpecialities: false,
    latestReport: reports[0],
  };
}

// =========================================================================
// PART 2 HELPERS: PROFILE, CLINIC, SAVED DOCTORS, 14-DAY SLOTS, FAQS, ICS
// =========================================================================

const SAVED_DOCTORS_STORAGE_KEY = 'srotas_saved_doctors_by_member_v1';

function normalizeMemberKey(memberName: string): string {
  return (memberName || 'default').trim().toLowerCase() || 'default';
}

export function getSavedDoctorIds(memberName: string): string[] {
  const map = readStorageJson<Record<string, string[]>>(SAVED_DOCTORS_STORAGE_KEY, {});
  return map[normalizeMemberKey(memberName)] || [];
}

export function isDoctorSaved(memberName: string, doctorId: string): boolean {
  return getSavedDoctorIds(memberName).includes(doctorId);
}

export function toggleSavedDoctor(memberName: string, doctorId: string): boolean {
  const key = normalizeMemberKey(memberName);
  const map = readStorageJson<Record<string, string[]>>(SAVED_DOCTORS_STORAGE_KEY, {});
  const current = map[key] || [];
  const exists = current.includes(doctorId);
  const next = exists ? current.filter((id) => id !== doctorId) : [doctorId, ...current];
  map[key] = next;
  writeStorageJson(SAVED_DOCTORS_STORAGE_KEY, map);
  return !exists;
}

const RECENTLY_VIEWED_DOCTORS_STORAGE_KEY = 'srotas_recently_viewed_doctors_by_member_v1';

export function getRecentlyViewedDoctorIds(memberName: string): string[] {
  const map = readStorageJson<Record<string, string[]>>(RECENTLY_VIEWED_DOCTORS_STORAGE_KEY, {});
  return (map[normalizeMemberKey(memberName)] || []).slice(0, 4);
}

export function recordRecentlyViewedDoctor(memberName: string, doctorId: string): void {
  if (!doctorId) return;
  const key = normalizeMemberKey(memberName);
  const map = readStorageJson<Record<string, string[]>>(RECENTLY_VIEWED_DOCTORS_STORAGE_KEY, {});
  const current = (map[key] || []).filter((id) => id !== doctorId);
  map[key] = [doctorId, ...current].slice(0, 4);
  writeStorageJson(RECENTLY_VIEWED_DOCTORS_STORAGE_KEY, map);
}

export function stripReportTitlePrefix(title: string): string {
  return (title || '').replace(/^(previous|prior|past|old|uploaded)\s+/i, '').trim();
}

export function computeAgeFromDob(dob?: string | null): number | undefined {
  if (!dob) return undefined;
  const parsed = Date.parse(dob);
  if (!Number.isFinite(parsed)) return undefined;
  const birth = new Date(parsed);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const mDiff = today.getMonth() - birth.getMonth();
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 0 && age <= 120 ? age : undefined;
}

export function getDoctorVerificationReviewDate(
  doctor: DoctorProfile,
  _language: string = 'en'
): string {
  const customDate = doctor.registrationDetails?.reviewedOnDate?.trim();
  if (customDate) {
    return formatUiDate(customDate);
  }
  const num = parseInt(doctor.id.replace(/\D/g, ''), 10) || 1;
  const day = ((num * 3) % 24) + 3;
  return `${day} Oct 2026`;
}

function formatTime24to12(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h24 = parseInt(hStr, 10);
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mStr} ${suffix}`;
}

export function formatTimeNoLeadingZero(raw: string): string {
  return (raw || '').trim().replace(/\b0([1-9]:[0-9]{2}\s*(?:AM|PM))/gi, '$1');
}

export function getDoctorDayOpeningHoursLabel(
  doctor: DoctorProfile,
  dateISO: string,
  language: string = 'en'
): string | null {
  if (!dateISO) return null;
  if ((doctor.leaveDates || []).includes(dateISO)) {
    return null;
  }
  const d = new Date(`${dateISO}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const weekdayKey = WEEKDAY_KEYS[d.getDay()];
  const extraWindows = doctor.weeklySchedule?.extraSessionsByDate?.[dateISO] || [];
  const baseWindows = doctor.weeklySchedule?.days?.[weekdayKey] || [];
  const windows = extraWindows.length > 0 ? extraWindows : baseWindows;
  if (windows.length === 0) {
    return null;
  }
  const earliestStart = [...windows].sort((a, b) => a.startTime.localeCompare(b.startTime))[0].startTime;
  const latestEnd = [...windows].sort((a, b) => b.endTime.localeCompare(a.endTime))[0].endTime;
  const startStr = formatTime24to12(earliestStart);
  const endStr = formatTime24to12(latestEnd);
  return language === 'hi'
    ? `क्लिनिक खुलने का समय: ${startStr} से ${endStr}` // needs translator review
    : `Clinic open ${startStr} to ${endStr}`;
}

export interface DayTimingRow {
  dayKey: 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
  dayLabel: string;
  hoursLabel: string;
  isOpen: boolean;
}

export function buildDoctorWeeklyTimings(
  doctor: DoctorProfile,
  language: string = 'en'
): DayTimingRow[] {
  const order: Array<{ key: DayTimingRow['dayKey']; en: string; hi: string }> = [
    { key: 'mon', en: 'Monday', hi: 'सोमवार' },
    { key: 'tue', en: 'Tuesday', hi: 'मंगलवार' },
    { key: 'wed', en: 'Wednesday', hi: 'बुधवार' },
    { key: 'thu', en: 'Thursday', hi: 'गुरुवार' },
    { key: 'fri', en: 'Friday', hi: 'शुक्रवार' },
    { key: 'sat', en: 'Saturday', hi: 'शनिवार' },
    { key: 'sun', en: 'Sunday', hi: 'रविवार' },
  ];

  return order.map(({ key, en, hi }) => {
    const windows = doctor.weeklySchedule?.days?.[key] || [];
    if (windows.length === 0) {
      return {
        dayKey: key,
        dayLabel: language === 'hi' ? hi : en,
        hoursLabel: language === 'hi' ? 'अवकाश' : 'Closed',
        isOpen: false,
      };
    }
    const label = windows
      .map((w) => `${formatTime24to12(w.startTime)} - ${formatTime24to12(w.endTime)}`)
      .join(', ');
    return {
      dayKey: key,
      dayLabel: language === 'hi' ? hi : en,
      hoursLabel: label,
      isOpen: true,
    };
  });
}

export function buildClinicWeeklyTimings(
  clinic: Clinic,
  doctorsAtClinic: DoctorProfile[],
  language: string = 'en'
): DayTimingRow[] {
  const order: Array<{ key: DayTimingRow['dayKey']; en: string; hi: string }> = [
    { key: 'mon', en: 'Monday', hi: 'सोमवार' },
    { key: 'tue', en: 'Tuesday', hi: 'मंगलवार' },
    { key: 'wed', en: 'Wednesday', hi: 'बुधवार' },
    { key: 'thu', en: 'Thursday', hi: 'गुरुवार' },
    { key: 'fri', en: 'Friday', hi: 'शुक्रवार' },
    { key: 'sat', en: 'Saturday', hi: 'शनिवार' },
    { key: 'sun', en: 'Sunday', hi: 'रविवार' },
  ];

  return order.map(({ key, en, hi }) => {
    const dayWindows = doctorsAtClinic.flatMap((d) => d.weeklySchedule?.days?.[key] || []);
    if (dayWindows.length === 0 && doctorsAtClinic.length > 0) {
      return {
        dayKey: key,
        dayLabel: language === 'hi' ? hi : en,
        hoursLabel: language === 'hi' ? 'अवकाश' : 'Closed',
        isOpen: false,
      };
    }
    if (dayWindows.length === 0) {
      return {
        dayKey: key,
        dayLabel: language === 'hi' ? hi : en,
        hoursLabel: key === 'sun' ? (language === 'hi' ? 'अवकाश' : 'Closed') : clinic.hours,
        isOpen: key !== 'sun',
      };
    }
    const sortedStart = [...dayWindows].sort((a, b) => a.startTime.localeCompare(b.startTime))[0].startTime;
    const sortedEnd = [...dayWindows].sort((a, b) => b.endTime.localeCompare(a.endTime))[0].endTime;
    return {
      dayKey: key,
      dayLabel: language === 'hi' ? hi : en,
      hoursLabel: `${formatTime24to12(sortedStart)} - ${formatTime24to12(sortedEnd)}`,
      isOpen: true,
    };
  });
}

export interface DayAvailabilityItem {
  dateISO: string;
  dayShort: string;
  dayNum: string;
  monthShort: string;
  fullLabel: string;
  hasSlots: boolean;
  slotCount: number;
  isLeaveDay: boolean;
  unavailableReason: 'leave' | 'closed' | 'full' | null;
}

const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

export function getDoctor14DayAvailability(
  doctorId: string,
  language: string = 'en'
): DayAvailabilityItem[] {
  const doctor = srotasServices.repositories.doctors.getById(doctorId);
  const leaveSet = new Set(doctor?.leaveDates || []);
  const allSlots = srotasServices.slotEngine.getSlotsForDoctor(doctorId, {
    includeUnavailable: false,
    autoGenerate: true,
  });
  const countByDate = new Map<string, number>();
  for (const s of allSlots) {
    countByDate.set(s.dateISO, (countByDate.get(s.dateISO) || 0) + 1);
  }

  const dayNamesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayNamesHi = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
  const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthNamesHi = ['जन', 'फर', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सितं', 'अक्तू', 'नवं', 'दिसं'];

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const windowDays = Math.max(
    1,
    srotasServices.admin.getSettings().bookingWindowDays || 14
  );
  const items: DayAvailabilityItem[] = [];

  for (let i = 0; i < windowDays; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateISO = `${yyyy}-${mm}-${dd}`;
    const slotCount = countByDate.get(dateISO) || 0;
    const isLeaveDay = leaveSet.has(dateISO);
    const weekdayKey = WEEKDAY_KEYS[d.getDay()];
    const weeklyWindows = doctor?.weeklySchedule?.days?.[weekdayKey] || [];
    const extraWindows = doctor?.weeklySchedule?.extraSessionsByDate?.[dateISO] || [];
    const isClinicClosedDay = weeklyWindows.length === 0 && extraWindows.length === 0;
    const hasSlots = slotCount > 0 && !isLeaveDay;

    let unavailableReason: DayAvailabilityItem['unavailableReason'] = null;
    if (!hasSlots) {
      if (isLeaveDay) unavailableReason = 'leave';
      else if (isClinicClosedDay) unavailableReason = 'closed';
      else unavailableReason = 'full';
    }

    const dayLabel =
      i === 0
        ? language === 'hi'
          ? 'आज'
          : 'Today'
        : i === 1
        ? language === 'hi'
          ? 'कल'
          : 'Tomorrow'
        : (language === 'hi' ? dayNamesHi : dayNamesEn)[d.getDay()];

    const monthShort = (language === 'hi' ? monthNamesHi : monthNamesEn)[d.getMonth()];
    items.push({
      dateISO,
      dayShort: dayLabel,
      dayNum: String(d.getDate()),
      monthShort,
      fullLabel:
        i <= 1
          ? `${dayLabel}, ${d.getDate()} ${monthShort}`
          : `${dayLabel}, ${d.getDate()} ${monthShort} ${yyyy}`,
      hasSlots,
      slotCount,
      isLeaveDay,
      unavailableReason,
    });
  }
  return items;
}

export function getDoctor7DayAvailability(
  doctorId: string,
  language: string = 'en'
): DayAvailabilityItem[] {
  return getDoctor14DayAvailability(doctorId, language).slice(0, 7);
}

export function getNearestAlternativeSlots(
  doctorId: string,
  dateISO: string,
  referenceStartTime?: string,
  count: number = 3
): DoctorSlot[] {
  const allOpen = srotasServices.slotEngine.getSlotsForDoctor(doctorId, {
    includeUnavailable: false,
    autoGenerate: true,
  });
  if (allOpen.length === 0) return [];

  const refMinutes = referenceStartTime
    ? (() => {
        const [h, m] = referenceStartTime.split(':').map(Number);
        return (h || 0) * 60 + (m || 0);
      })()
    : 600;

  const sameDay = allOpen
    .filter((s) => s.dateISO === dateISO)
    .sort((a, b) => {
      const [ah, am] = a.startTime.split(':').map(Number);
      const [bh, bm] = b.startTime.split(':').map(Number);
      const da = Math.abs((ah || 0) * 60 + (am || 0) - refMinutes);
      const db = Math.abs((bh || 0) * 60 + (bm || 0) - refMinutes);
      return da - db;
    });

  if (sameDay.length >= count) {
    return sameDay.slice(0, count);
  }

  const picked = [...sameDay];
  const usedIds = new Set(picked.map((s) => s.id));
  for (const s of allOpen) {
    if (!usedIds.has(s.id)) {
      picked.push(s);
      usedIds.add(s.id);
      if (picked.length >= count) break;
    }
  }
  return picked.slice(0, count);
}

export function groupDoctorSlotsBySession(
  doctorId: string,
  dateISO: string
): {
  morning: DoctorSlot[];
  afternoon: DoctorSlot[];
  evening: DoctorSlot[];
  allForDay: DoctorSlot[];
} {
  const daySlots = srotasServices.slotEngine.getSlotsForDoctor(doctorId, {
    dateISO,
    includeUnavailable: true,
    autoGenerate: true,
  });

  const morning: DoctorSlot[] = [];
  const afternoon: DoctorSlot[] = [];
  const evening: DoctorSlot[] = [];

  for (const s of daySlots) {
    if (s.session === 'morning') morning.push(s);
    else if (s.session === 'afternoon') afternoon.push(s);
    else evening.push(s);
  }

  return { morning, afternoon, evening, allForDay: daySlots };
}

export function isSlotBookable(slot: DoctorSlot): boolean {
  if (slot.status !== 'available' && slot.status !== 'held') return false;
  const startMs = Date.parse(`${slot.dateISO}T${slot.startTime}:00`);
  if (Number.isFinite(startMs) && startMs <= Date.now()) return false;
  return true;
}

export function getBeforeVisitChecklist(
  specialty: string,
  language: string = 'en'
): string[] {
  const spec = getSpecialityMeta(specialty);
  if (language === 'hi') {
    const common = [
      'पिछली जाँच रिपोर्ट और प्रिस्क्रिप्शन साथ लाएँ।',
      'वर्तमान में ली जा रही सभी दवाओं और सप्लीमेंट्स की सूची रखें।',
    ];
    switch (spec.id) {
      case 'diabetes':
        return [
          'पिछली HbA1c, फास्टिंग/पीपी शुगर और थायरॉयड रिपोर्ट लाएँ।',
          'पिछले 7 दिनों की शुगर रीडिंग नोट करके लाएँ।',
          ...common,
        ];
      case 'heart':
        return [
          'पिछली ECG, लिपिड प्रोफाइल और ब्लड प्रेशर रिकॉर्ड लाएँ।',
          ...common,
        ];
      case 'women':
        return [
          'आखिरी मासिक धर्म की तारीख और पिछले अल्ट्रासाउंड रिपोर्ट रखें।',
          ...common,
        ];
      case 'child':
        return [
          'बच्चे की टीकाकरण पुस्तिका और हाल का वज़न रिकॉर्ड लाएँ।',
          ...common,
        ];
      case 'eyes':
        return [
          'अपना वर्तमान चश्मा या कॉन्टैक्ट लेंस प्रिस्क्रिप्शन साथ लाएँ।',
          ...common,
        ];
      default:
        return [
          'फ़ोटो पहचान पत्र और कोई पुरानी मेडिकल रिपोर्ट साथ लाएँ।',
          ...common,
        ];
    }
  }

  const common = [
    'Carry recent lab reports and any previous prescriptions.',
    'Keep a list of medicines or supplements you take regularly.',
  ];
  switch (spec.id) {
    case 'diabetes':
      return [
        'Bring your latest HbA1c, blood sugar, or thyroid test reports.',
        'Note down any recent home blood sugar readings from the past week.',
        ...common,
      ];
    case 'heart':
      return [
        'Carry recent ECG, Lipid Profile, or home blood pressure readings.',
        ...common,
      ];
    case 'women':
      return [
        'Note the start date of your last period and bring recent scans if any.',
        ...common,
      ];
    case 'child':
      return [
        'Bring your child’s vaccination record and recent growth notes.',
        ...common,
      ];
    case 'eyes':
      return [
        'Carry your current eyeglasses or lens power slip for the check.',
        ...common,
      ];
    default:
      return [
        'Carry a valid ID and arrive 10 minutes before your clinic slot.',
        ...common,
      ];
  }
}

export function getDoctorProfileFaqs(
  doctor: DoctorProfile,
  _clinic: Clinic | undefined,
  language: string = 'en'
): Array<{ id: string; q: string; a: string }> {
  const cutoffHours = srotasServices.admin.getSettings().freeRescheduleCancelCutoffHours;
  const payOnline = doctor.paymentOptions?.online !== false;
  const payClinic = doctor.paymentOptions?.payAtClinic !== false;

  if (language === 'hi') {
    return [
      {
        id: 'faq-book',
        q: 'मैं विज़िट कैसे बुक करूँ?', // needs translator review
        a: 'नीचे "विज़िट बुक करें" पर टैप करें, परिवार का सदस्य चुनें, उपलब्ध तारीख व समय चुनें और ऑनलाइन या क्लिनिक पर भुगतान की पुष्टि करें।', // needs translator review
      },
      {
        id: 'faq-reschedule',
        q: 'क्या मैं समय बदल सकता हूँ या रद्द कर सकता हूँ?', // needs translator review
        a: `हाँ, निर्धारित समय से ${cutoffHours} घंटे पहले तक आप बिना किसी शुल्क के समय बदल सकते हैं या रद्द कर सकते हैं।`, // needs translator review
      },
      {
        id: 'faq-reports',
        q: 'क्या मैं विज़िट से पहले अपनी रिपोर्ट साझा कर सकता हूँ?', // needs translator review
        a: 'हाँ, बुकिंग के दौरान आप अपनी चुनी हुई रिपोर्ट सीधे डॉक्टर के साथ साझा कर सकते हैं ताकि वे पहले से तैयारी कर सकें।', // needs translator review
      },
      {
        id: 'faq-pay',
        q: 'क्या मैं क्लिनिक पर भुगतान कर सकता हूँ?', // needs translator review
        a: payClinic
          ? payOnline
            ? 'हाँ, आप ऑनलाइन भुगतान कर सकते हैं या चेकआउट के समय क्लिनिक पर भुगतान चुन सकते हैं।' // needs translator review
            : 'हाँ, इस विज़िट का शुल्क क्लिनिक पर सीधे चुकाया जा सकता है।' // needs translator review
          : 'इस डॉक्टर के लिए बुकिंग के समय ऑनलाइन भुगतान उपलब्ध है।', // needs translator review
      },
    ];
  }

  return [
    {
      id: 'faq-book',
      q: 'How do I book a visit?',
      a: 'Tap Book visit below, pick who the visit is for, choose an open date and time, and confirm your booking online or at the clinic.',
    },
    {
      id: 'faq-reschedule',
      q: 'Can I reschedule or cancel?',
      a: `Yes. Rescheduling and cancellation are free until ${cutoffHours} hours before your scheduled clinic slot.`,
    },
    {
      id: 'faq-reports',
      q: 'Can I share my reports before the visit?',
      a: 'Yes. During booking, you can tick lab reports from My Health to share with the doctor ahead of your consultation.',
    },
    {
      id: 'faq-pay',
      q: 'Can I pay at the clinic?',
      a: payClinic
        ? payOnline
          ? 'Yes. Choose Pay at clinic during checkout, or pay online by UPI, card, or net banking.'
          : 'Yes. Payment for this consultation is collected at the clinic reception desk.'
        : 'For this doctor, consultation payment is completed online during booking.',
    },
  ];
}

export function getDoctorVisitFaqs(
  doctor: DoctorProfile,
  clinic: Clinic | undefined,
  language: string = 'en'
): Array<{ id: string; q: string; a: string }> {
  return getDoctorProfileFaqs(doctor, clinic, language);
}

export function downloadAppointmentICS(params: {
  id: string;
  doctorName: string;
  specialty: string;
  clinicName: string;
  address: string;
  dateISO?: string;
  startTime?: string;
  endTime?: string;
}): string {
  const dateISO = params.dateISO || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const startHHMM = (params.startTime || '10:00').replace(':', '');
  const endHHMM = (params.endTime || '10:20').replace(':', '');
  const dateCompact = dateISO.replace(/-/g, '');

  const dtStart = `${dateCompact}T${startHHMM}00`;
  const dtEnd = `${dateCompact}T${endHHMM}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Srotas Health//Clinic Appointment//EN',
    'BEGIN:VEVENT',
    `UID:${params.id}@srotas.health`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:Clinic visit with ${params.doctorName} (${params.specialty})`,
    `LOCATION:${params.clinicName}, ${params.address}`,
    `DESCRIPTION:Booking ID ${params.id}. Bring recent lab reports and arrive 10 minutes early.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    try {
      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Srotas_${params.id}.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // ignore download errors in headless envs
    }
  }

  return icsContent;
}

export interface VisitedDoctorSummary {
  doctor: DoctorProfile;
  isSaved: boolean;
  hasVisited: boolean;
  lastVisitDate?: string;
  lastAppointmentId?: string;
  visitCount: number;
}

export function getMyDoctorsList(memberName: string): VisitedDoctorSummary[] {
  const allDocs = srotasServices.repositories.doctors.getAll();
  const docMap = new Map(allDocs.map((d) => [d.id, d]));
  const savedSet = new Set(getSavedDoctorIds(memberName));
  const normMember = (memberName || '').trim().toLowerCase();

  const appointments = srotasServices.repositories.appointments
    .getAll()
    .filter((a) => !normMember || a.patientName.trim().toLowerCase() === normMember);

  const visitedMeta = new Map<
    string,
    { lastDate: string; lastAppointmentId: string; count: number; sortMs: number }
  >();

  for (const apt of appointments) {
    if (apt.lifecycleState === 'cancelled') continue;
    const ms = Date.parse(apt.scheduledAtISO || apt.createdAt || '') || 0;
    const existing = visitedMeta.get(apt.doctorId);
    if (!existing) {
      visitedMeta.set(apt.doctorId, {
        lastDate: apt.date || apt.dateISO || '',
        lastAppointmentId: apt.id,
        count: 1,
        sortMs: ms,
      });
    } else {
      existing.count += 1;
      if (ms > existing.sortMs) {
        existing.sortMs = ms;
        existing.lastDate = apt.date || apt.dateISO || existing.lastDate;
        existing.lastAppointmentId = apt.id;
      }
    }
  }

  const combinedIds = Array.from(new Set([...Array.from(savedSet), ...Array.from(visitedMeta.keys())]));
  return combinedIds.reduce<VisitedDoctorSummary[]>((acc, id) => {
    const doctor = docMap.get(id);
    if (!doctor) return acc;
    const v = visitedMeta.get(id);
    acc.push({
      doctor,
      isSaved: savedSet.has(id),
      hasVisited: Boolean(v),
      lastVisitDate: v?.lastDate ? formatUiDate(v.lastDate) : undefined,
      lastAppointmentId: v?.lastAppointmentId,
      visitCount: v?.count || 0,
    });
    return acc;
  }, []);
}

export function splitVisitDateAndTime(slot: string, fallbackDate?: string): {
  dateLabel: string;
  timeLabel: string;
} {
  if (slot.includes('•')) {
    const parts = slot.split('•');
    const rawDate = (parts[0] || fallbackDate || 'Upcoming').trim();
    const rawTime = (parts[1] || '10:00 AM').trim();
    return {
      dateLabel: rawDate === 'Upcoming' ? 'Upcoming' : formatUiDate(rawDate),
      timeLabel: formatTimeNoLeadingZero(rawTime),
    };
  }
  const cleanDate = fallbackDate && fallbackDate !== 'Upcoming' ? formatUiDate(fallbackDate) : 'Upcoming';
  return {
    dateLabel: cleanDate,
    timeLabel: formatTimeNoLeadingZero(slot || '10:00 AM'),
  };
}

// =========================================================================
// BOOKING STEP 3 SPECIALITY BRIEF QUESTIONS (all 12 specialities) & RECEIPT META
// =========================================================================

export interface SpecialtyBriefQuestion {
  id: string;
  labelEn: string;
  labelHi: string; // needs translator review
  type: 'yesno' | 'yesno_unsure' | 'choice' | 'text' | 'scale10';
  options?: Array<{ value: string; labelEn: string; labelHi: string }>;
  placeholderEn?: string;
  placeholderHi?: string; // needs translator review
  emergencyTriggerOnYes?: 'banner_or_link' | 'open_emergency';
  emergencyNoteEn?: string;
  emergencyNoteHi?: string; // needs translator review
}

export interface SpecialtyBriefConfig {
  specialtyId: string;
  reasonChips: Array<{ value: string; labelEn: string; labelHi: string }>;
  questions: SpecialtyBriefQuestion[];
  supportsPhotoAttachment: boolean;
  photoPromptEn?: string;
  photoPromptHi?: string; // needs translator review
}

export const SPECIALTY_BRIEF_CONFIG: Record<string, SpecialtyBriefConfig> = {
  general: {
    specialtyId: 'general',
    reasonChips: [
      { value: 'Fever or viral illness', labelEn: 'Fever or viral', labelHi: 'बुखार या वायरल' },
      { value: 'Cough, cold or body ache', labelEn: 'Cold, cough, body ache', labelHi: 'जुकाम, खांसी, दर्द' },
      { value: 'Discuss lab report', labelEn: 'Discuss a report', labelHi: 'रिपोर्ट समझें' },
      { value: 'General check-up', labelEn: 'General check-up', labelHi: 'सामान्य जाँच' },
    ],
    questions: [
      {
        id: 'gp_fever',
        labelEn: 'Do you have a fever?',
        labelHi: 'क्या आपको बुखार है?', // needs translator review
        type: 'yesno',
      },
      {
        id: 'gp_temp',
        labelEn: 'Highest temperature recorded (if checked)',
        labelHi: 'अधिकतम तापमान (यदि मापा हो)', // needs translator review
        type: 'text',
        placeholderEn: 'e.g. 101 F',
        placeholderHi: 'जैसे 101 F', // needs translator review
      },
      {
        id: 'gp_antibiotic',
        labelEn: 'Have you already taken an antibiotic for this?',
        labelHi: 'क्या आपने इसके लिए कोई एंटीबायोटिक ली है?', // needs translator review
        type: 'yesno_unsure',
      },
    ],
    supportsPhotoAttachment: false,
  },
  women: {
    specialtyId: 'women',
    reasonChips: [
      { value: 'Irregular or painful periods', labelEn: 'Period concern', labelHi: 'पीरियड्स समस्या' },
      { value: 'PCOD or hormone review', labelEn: 'PCOD or hormones', labelHi: 'पीसीओडी या हार्मोन' },
      { value: 'Pregnancy check or planning', labelEn: 'Pregnancy care', labelHi: 'गर्भावस्था देखभाल' },
      { value: 'Discuss a report', labelEn: 'Discuss a report', labelHi: 'रिपोर्ट समझें' },
    ],
    questions: [
      {
        id: 'wh_lmp',
        labelEn: 'Last period start date (approximate)',
        labelHi: 'आखिरी मासिक धर्म शुरू होने की तारीख', // needs translator review
        type: 'text',
        placeholderEn: 'e.g. 18 Nov',
        placeholderHi: 'जैसे 18 नवंबर', // needs translator review
      },
      {
        id: 'wh_pregnant',
        labelEn: 'Pregnancy status',
        labelHi: 'गर्भावस्था की स्थिति', // needs translator review
        type: 'choice',
        options: [
          { value: 'No', labelEn: 'No', labelHi: 'नहीं' },
          { value: 'Yes', labelEn: 'Yes', labelHi: 'हाँ' },
          { value: 'Trying', labelEn: 'Trying', labelHi: 'प्रयास कर रहे हैं' },
        ],
      },
      {
        id: 'wh_concern',
        labelEn: 'Main focus for this visit',
        labelHi: 'इस विज़िट की मुख्य समस्या', // needs translator review
        type: 'text',
        placeholderEn: 'e.g. cycle regularity, pain, scan review',
        placeholderHi: 'जैसे अनियमित चक्र, दर्द या स्कैन', // needs translator review
      },
    ],
    supportsPhotoAttachment: false,
  },
  child: {
    specialtyId: 'child',
    reasonChips: [
      { value: 'Child fever or cough', labelEn: 'Fever or cough', labelHi: 'बुखार या खांसी' },
      { value: 'Vaccinations', labelEn: 'Vaccinations', labelHi: 'टीकाकरण' },
      { value: 'Growth or feeding check', labelEn: 'Growth or feeding', labelHi: 'विकास या भोजन' },
      { value: 'Discuss a report', labelEn: 'Discuss a report', labelHi: 'रिपोर्ट समझें' },
    ],
    questions: [
      {
        id: 'ch_age_weight',
        labelEn: "Child's approximate age or weight",
        labelHi: 'बच्चे की लगभग उम्र या वज़न', // needs translator review
        type: 'text',
        placeholderEn: 'e.g. 4 yrs, 15 kg',
        placeholderHi: 'जैसे 4 वर्ष, 15 किग्रा', // needs translator review
      },
      {
        id: 'ch_fever',
        labelEn: 'Does your child have a fever?',
        labelHi: 'क्या बच्चे को बुखार है?', // needs translator review
        type: 'yesno',
      },
      {
        id: 'ch_feeding',
        labelEn: 'Is the child feeding and drinking normally?',
        labelHi: 'क्या बच्चा सामान्य रूप से खा-पी रहा है?', // needs translator review
        type: 'yesno',
      },
    ],
    supportsPhotoAttachment: false,
  },
  diabetes: {
    specialtyId: 'diabetes',
    reasonChips: [
      { value: 'Blood sugar review', labelEn: 'Blood sugar review', labelHi: 'ब्लड शुगर समीक्षा' },
      { value: 'Thyroid review', labelEn: 'Thyroid review', labelHi: 'थायरॉयड समीक्षा' },
      { value: 'Weight or hormone change', labelEn: 'Hormone check', labelHi: 'हार्मोन जाँच' },
      { value: 'Discuss a report', labelEn: 'Discuss a report', labelHi: 'रिपोर्ट समझें' },
    ],
    questions: [
      {
        id: 'dm_meds',
        labelEn: 'Current diabetes or thyroid medicine',
        labelHi: 'वर्तमान शुगर या थायरॉयड दवा', // needs translator review
        type: 'text',
        placeholderEn: 'e.g. Metformin 500 mg, Thyronorm 50',
        placeholderHi: 'जैसे Metformin, Thyronorm', // needs translator review
      },
      {
        id: 'dm_values',
        labelEn: 'Last fasting sugar or HbA1c (if known)',
        labelHi: 'आखिरी फास्टिंग शुगर या HbA1c मान', // needs translator review
        type: 'text',
        placeholderEn: 'e.g. Fasting 128, HbA1c 7.1%',
        placeholderHi: 'जैसे फास्टिंग 128, HbA1c 7.1%', // needs translator review
      },
      {
        id: 'dm_hypo',
        labelEn: 'Any morning low blood sugar episodes?',
        labelHi: 'क्या सुबह शुगर कम होने के लक्षण हुए हैं?', // needs translator review
        type: 'yesno',
      },
    ],
    supportsPhotoAttachment: false,
  },
  heart: {
    specialtyId: 'heart',
    reasonChips: [
      { value: 'High blood pressure', labelEn: 'Blood pressure', labelHi: 'ब्लड प्रेशर' },
      { value: 'Palpitations or skipped beats', labelEn: 'Palpitations', labelHi: 'धड़कन तेज होना' },
      { value: 'Lipid or ECG report review', labelEn: 'Lipid or ECG review', labelHi: 'लिपिड या ECG रिपोर्ट' },
      { value: 'Preventive heart check', labelEn: 'Heart check-up', labelHi: 'हृदय जाँच' },
    ],
    questions: [
      {
        id: 'ht_chest_effort',
        labelEn: 'Do you get chest pain or tightness on walking or effort?',
        labelHi: 'क्या चलने या मेहनत करने पर सीने में दर्द या जकड़न होती है?', // needs translator review
        type: 'yesno',
        emergencyTriggerOnYes: 'banner_or_link',
        emergencyNoteEn: 'Chest pain or pressure right now or on minimal effort needs urgent hospital care.',
        emergencyNoteHi: 'सीने में दर्द या दबाव होने पर तुरंत आपातकालीन चिकित्सा सहायता लें।', // needs translator review
      },
      {
        id: 'ht_ankles',
        labelEn: 'Any swelling around the ankles or feet?',
        labelHi: 'क्या टखनों या पैरों में सूजन रहती है?', // needs translator review
        type: 'yesno',
      },
      {
        id: 'ht_meds',
        labelEn: 'Known BP or cholesterol medicines',
        labelHi: 'बीपी या कोलेस्ट्रॉल की नियमित दवाएं', // needs translator review
        type: 'text',
        placeholderEn: 'e.g. Telmisartan, Atorvastatin',
        placeholderHi: 'जैसे Telmisartan, Atorvastatin', // needs translator review
      },
    ],
    supportsPhotoAttachment: false,
  },
  skin: {
    specialtyId: 'skin',
    reasonChips: [
      { value: 'Rash or itching', labelEn: 'Rash or itching', labelHi: 'दाने या खुजली' },
      { value: 'Acne or marks', labelEn: 'Acne', labelHi: 'मुंहासे' },
      { value: 'Hair fall or scalp concern', labelEn: 'Hair fall', labelHi: 'बाल झड़ना' },
      { value: 'Skin allergy or patch', labelEn: 'Skin allergy', labelHi: 'त्वचा एलर्जी' },
    ],
    questions: [
      {
        id: 'sk_duration',
        labelEn: 'How long has the skin or hair concern been visible?',
        labelHi: 'यह त्वचा या बालों की समस्या कब से दिख रही है?', // needs translator review
        type: 'text',
        placeholderEn: 'e.g. 2 weeks',
        placeholderHi: 'जैसे 2 सप्ताह', // needs translator review
      },
      {
        id: 'sk_pattern',
        labelEn: 'What best describes it?',
        labelHi: 'इसका मुख्य लक्षण क्या है?', // needs translator review
        type: 'choice',
        options: [
          { value: 'Itching', labelEn: 'Itching', labelHi: 'खुजली' },
          { value: 'Blisters', labelEn: 'Blisters or bumps', labelHi: 'फफोले या दाने' },
          { value: 'Hair loss', labelEn: 'Hair loss', labelHi: 'बाल झड़ना' },
        ],
      },
      {
        id: 'sk_steroid',
        labelEn: 'Have you applied any steroid or pharmacy cream?',
        labelHi: 'क्या आपने कोई स्टेरॉयड या बिना पर्चे की क्रीम लगाई है?', // needs translator review
        type: 'yesno_unsure',
      },
    ],
    supportsPhotoAttachment: true,
    photoPromptEn: 'Attach a clear photo of the rash or affected area (optional)',
    photoPromptHi: 'दाने या प्रभावित हिस्से की साफ़ फ़ोटो जोड़ें (वैकल्पिक)', // needs translator review
  },
  ent: {
    specialtyId: 'ent',
    reasonChips: [
      { value: 'Sore throat or voice change', labelEn: 'Sore throat', labelHi: 'गले में खराश' },
      { value: 'Sinus or blocked nose', labelEn: 'Sinus or blocked nose', labelHi: 'साइनस या बंद नाक' },
      { value: 'Ear pain or fullness', labelEn: 'Ear ache', labelHi: 'कान में दर्द' },
      { value: 'Spinning dizziness (vertigo)', labelEn: 'Vertigo', labelHi: 'चक्कर आना' },
    ],
    questions: [
      {
        id: 'ent_side',
        labelEn: 'Which side is affected?',
        labelHi: 'किस तरफ परेशानी है?', // needs translator review
        type: 'choice',
        options: [
          { value: 'Left', labelEn: 'Left', labelHi: 'बाईं' },
          { value: 'Right', labelEn: 'Right', labelHi: 'दाईं' },
          { value: 'Both', labelEn: 'Both', labelHi: 'दोनों' },
        ],
      },
      {
        id: 'ent_fever',
        labelEn: 'Do you also have a fever?',
        labelHi: 'क्या इसके साथ बुखार भी है?', // needs translator review
        type: 'yesno',
      },
      {
        id: 'ent_hearing',
        labelEn: 'Any noticeable drop in hearing?',
        labelHi: 'क्या सुनने की क्षमता में कमी लगी है?', // needs translator review
        type: 'yesno',
      },
    ],
    supportsPhotoAttachment: false,
  },
  bones: {
    specialtyId: 'bones',
    reasonChips: [
      { value: 'Back or neck pain', labelEn: 'Back or neck pain', labelHi: 'कमर या गर्दन दर्द' },
      { value: 'Knee or joint pain', labelEn: 'Knee or joint pain', labelHi: 'घुटने या जोड़ का दर्द' },
      { value: 'Sprain or recent injury', labelEn: 'Sprain or injury', labelHi: 'मोच या चोट' },
      { value: 'Stiffness or X-ray review', labelEn: 'Discuss X-ray or MRI', labelHi: 'एक्स-रे या MRI चर्चा' },
    ],
    questions: [
      {
        id: 'bn_area',
        labelEn: 'Which joint, back, or neck area hurts?',
        labelHi: 'किस जोड़, कमर या गर्दन के हिस्से में दर्द है?', // needs translator review
        type: 'text',
        placeholderEn: 'e.g. Right knee, lower back',
        placeholderHi: 'जैसे दायां घुटना, निचली कमर', // needs translator review
      },
      {
        id: 'bn_injury',
        labelEn: 'Was there a recent fall, twist, or injury?',
        labelHi: 'क्या हाल में कोई चोट, मोच या गिरने की घटना हुई है?', // needs translator review
        type: 'yesno',
      },
      {
        id: 'bn_pain',
        labelEn: 'Pain intensity today (1 mild to 10 severe)',
        labelHi: 'आज दर्द की तीव्रता (1 कम से 10 अधिक)', // needs translator review
        type: 'scale10',
      },
    ],
    supportsPhotoAttachment: true,
    photoPromptEn: 'Attach an X-ray, MRI slip, or prescription photo (optional)',
    photoPromptHi: 'एक्स-रे, MRI या पर्चे की फ़ोटो जोड़ें (वैकल्पिक)', // needs translator review
  },
  stomach: {
    specialtyId: 'stomach',
    reasonChips: [
      { value: 'Acidity or heartburn', labelEn: 'Acidity or gas', labelHi: 'एसिडिटी या गैस' },
      { value: 'Stomach pain or bloating', labelEn: 'Stomach pain', labelHi: 'पेट दर्द' },
      { value: 'Fatty liver or LFT review', labelEn: 'Fatty liver or LFT', labelHi: 'फैटी लिवर / LFT' },
      { value: 'Constipation or loose motions', labelEn: 'Bowel change', labelHi: 'कब्ज या दस्त' },
    ],
    questions: [
      {
        id: 'st_meals',
        labelEn: 'Acidity or discomfort relation to meals',
        labelHi: 'भोजन से एसिडिटी या दर्द का संबंध', // needs translator review
        type: 'choice',
        options: [
          { value: 'Before meals', labelEn: 'Before meals', labelHi: 'खाने से पहले' },
          { value: 'After meals', labelEn: 'After meals', labelHi: 'खाने के बाद' },
          { value: 'At night', labelEn: 'At night', labelHi: 'रात में' },
        ],
      },
      {
        id: 'st_bowel',
        labelEn: 'Any recent change in bowel habits?',
        labelHi: 'क्या हाल में मल त्याग की आदत बदली है?', // needs translator review
        type: 'yesno',
      },
      {
        id: 'st_blood',
        labelEn: 'Any blood in stool or vomiting?',
        labelHi: 'क्या मल या उल्टी में खून आया है?', // needs translator review
        type: 'yesno',
        emergencyTriggerOnYes: 'banner_or_link',
        emergencyNoteEn: 'Blood in vomit or dark bloody stool requires prompt medical evaluation.',
        emergencyNoteHi: 'उल्टी या मल में खून आने पर तुरंत चिकित्सकीय सहायता लें।', // needs translator review
      },
    ],
    supportsPhotoAttachment: false,
  },
  kidney: {
    specialtyId: 'kidney',
    reasonChips: [
      { value: 'Burning or frequent urination', labelEn: 'Burning urine', labelHi: 'पेशाब में जलन' },
      { value: 'Kidney stones review', labelEn: 'Kidney stones', labelHi: 'गुर्दे की पथरी' },
      { value: 'KFT, creatinine or PSA review', labelEn: 'Kidney or PSA report', labelHi: 'किडनी / PSA रिपोर्ट' },
      { value: 'Prostate follow-up', labelEn: 'Prostate check', labelHi: 'प्रोस्टेट जाँच' },
    ],
    questions: [
      {
        id: 'kd_burning',
        labelEn: 'Any burning or pain while passing urine?',
        labelHi: 'क्या पेशाब करते समय जलन या दर्द होता है?', // needs translator review
        type: 'yesno',
      },
      {
        id: 'kd_fever_back',
        labelEn: 'Any fever or lower back/flank pain?',
        labelHi: 'क्या बुखार या कमर के बगल में दर्द है?', // needs translator review
        type: 'yesno',
      },
      {
        id: 'kd_stones',
        labelEn: 'Have you ever had kidney stones before?',
        labelHi: 'क्या आपको पहले कभी किडनी स्टोन (पथरी) हुई है?', // needs translator review
        type: 'yesno',
      },
    ],
    supportsPhotoAttachment: false,
  },
  eyes: {
    specialtyId: 'eyes',
    reasonChips: [
      { value: 'Blurred vision or power check', labelEn: 'Blurred vision or power', labelHi: 'धुंधला दिखना या नंबर' },
      { value: 'Redness, itching or dry eyes', labelEn: 'Red or dry eyes', labelHi: 'लाली या सूखी आंखें' },
      { value: 'Diabetic eye check', labelEn: 'Diabetic eye check', labelHi: 'डायबिटिक नेत्र जाँच' },
      { value: 'Headache or eye strain', labelEn: 'Eye strain', labelHi: 'आंखों में थकान' },
    ],
    questions: [
      {
        id: 'ey_sudden_loss',
        labelEn: 'Any sudden loss of vision in one or both eyes?',
        labelHi: 'क्या एक या दोनों आंखों की रोशनी अचानक कम हुई है?', // needs translator review
        type: 'yesno',
        emergencyTriggerOnYes: 'open_emergency',
        emergencyNoteEn: 'Sudden vision loss needs immediate emergency eye evaluation.',
        emergencyNoteHi: 'अचानक रोशनी कम होने पर तुरंत आपातकालीन नेत्र देखभाल आवश्यक है।', // needs translator review
      },
      {
        id: 'ey_injury',
        labelEn: 'Any recent eye injury or chemical splash?',
        labelHi: 'क्या आंख में कोई चोट लगी है या केमिकल गया है?', // needs translator review
        type: 'yesno',
        emergencyTriggerOnYes: 'banner_or_link',
        emergencyNoteEn: 'Chemical splash or eye injury should be rinsed gently and checked urgently.',
        emergencyNoteHi: 'आंख में चोट या केमिकल जाने पर तुरंत डॉक्टर को दिखाएं।', // needs translator review
      },
      {
        id: 'ey_lenses',
        labelEn: 'Do you wear contact lenses?',
        labelHi: 'क्या आप कॉन्टैक्ट लेंस पहनते हैं?', // needs translator review
        type: 'yesno',
      },
    ],
    supportsPhotoAttachment: false,
  },
  diet: {
    specialtyId: 'diet',
    reasonChips: [
      { value: 'Diabetes or thyroid meal plan', labelEn: 'Diabetes or thyroid diet', labelHi: 'शुगर या थायरॉयड आहार' },
      { value: 'Weight management plan', labelEn: 'Weight management', labelHi: 'वजन प्रबंधन' },
      { value: 'PCOD or fatty liver diet', labelEn: 'PCOD or liver diet', labelHi: 'पीसीओडी / लिवर आहार' },
      { value: 'Discuss nutrition report', labelEn: 'Discuss a report', labelHi: 'रिपोर्ट समझें' },
    ],
    questions: [
      {
        id: 'dt_goal',
        labelEn: 'Primary health goal',
        labelHi: 'आपका मुख्य स्वास्थ्य लक्ष्य', // needs translator review
        type: 'text',
        placeholderEn: 'e.g. lower HbA1c, steady weight loss',
        placeholderHi: 'जैसे HbA1c कम करना, वजन संतुलन', // needs translator review
      },
      {
        id: 'dt_pref',
        labelEn: 'Dietary preference',
        labelHi: 'खान-पान की प्राथमिकता', // needs translator review
        type: 'choice',
        options: [
          { value: 'Veg', labelEn: 'Vegetarian', labelHi: 'शाकाहारी' },
          { value: 'Non-veg', labelEn: 'Non-vegetarian', labelHi: 'मांसाहारी' },
          { value: 'Egg', labelEn: 'Eggetarian', labelHi: 'अंडा सहित शाकाहारी' },
        ],
      },
      {
        id: 'dt_allergies',
        labelEn: 'Any known food allergies or intolerances?',
        labelHi: 'क्या किसी खाद्य पदार्थ से एलर्जी है?', // needs translator review
        type: 'text',
        placeholderEn: 'e.g. lactose, nuts, gluten',
        placeholderHi: 'जैसे दूध, नट्स, ग्लूटेन', // needs translator review
      },
    ],
    supportsPhotoAttachment: false,
  },
};

export function getSpecialtyBriefConfig(specialtyNameOrId?: string): SpecialtyBriefConfig {
  const spec = getSpecialityMeta(specialtyNameOrId);
  return SPECIALTY_BRIEF_CONFIG[spec.id] || SPECIALTY_BRIEF_CONFIG.general;
}

export interface DoctorReceiptMeta {
  appointmentId: string;
  couponCode?: string;
  couponDiscount?: number;
  firstVisitOfferDiscount?: number;
  caregiverReminders?: boolean;
  hasAttachedPhoto?: boolean;
  createdAt: string;
}

const DOCTOR_RECEIPT_META_KEY = 'srotas_doctor_receipt_meta_v1';

export function saveDoctorReceiptMeta(meta: DoctorReceiptMeta): void {
  const all = readStorageJson<Record<string, DoctorReceiptMeta>>(DOCTOR_RECEIPT_META_KEY, {});
  all[meta.appointmentId] = meta;
  writeStorageJson(DOCTOR_RECEIPT_META_KEY, all);
}

export function getDoctorReceiptMeta(appointmentId: string): DoctorReceiptMeta | null {
  const all = readStorageJson<Record<string, DoctorReceiptMeta>>(DOCTOR_RECEIPT_META_KEY, {});
  return all[appointmentId] || null;
}
