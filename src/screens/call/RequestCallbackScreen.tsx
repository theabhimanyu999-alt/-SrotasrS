import React, { useState, useEffect } from 'react';
import { PhoneCall, CheckCircle2, Clock } from 'lucide-react';
import { Header, FormField, Chip, Button, Banner } from '../../components/ui';
import { useApp } from '../../state/AppContext';
import { SROTAS_CONFIG } from '../../config/features';

export type CallbackTopic = 'Booking' | 'Report' | 'Prescription' | 'Doctor' | 'Other';

interface RequestCallbackScreenProps {
  onBack?: () => void;
  initialTopic?: CallbackTopic;
}

export const RequestCallbackScreen: React.FC<RequestCallbackScreenProps> = ({
  onBack,
  initialTopic,
}) => {
  const { language, user, popNav, resetNav, setActiveTab } = useApp();

  const [phone, setPhone] = useState('9876543210');
  const [selectedTime, setSelectedTime] = useState('Within 15 minutes');
  const [selectedTopic, setSelectedTopic] = useState<CallbackTopic>(initialTopic || 'Booking');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialTopic) {
      setSelectedTopic(initialTopic);
    }
  }, [initialTopic]);

  const timeChips = [
    { id: 'Within 15 minutes', label: language === 'hi' ? '15 मिनट के भीतर' : 'Within 15 minutes' },
    { id: 'Morning (9 AM - 12 PM)', label: language === 'hi' ? 'सुबह (9 - 12)' : 'Morning (9 AM - 12 PM)' },
    { id: 'Afternoon (12 PM - 4 PM)', label: language === 'hi' ? 'दोपहर (12 - 4)' : 'Afternoon (12 PM - 4 PM)' },
    { id: 'Evening (4 PM - 8 PM)', label: language === 'hi' ? 'शाम (4 - 8)' : 'Evening (4 PM - 8 PM)' },
  ];

  const topicChips: Array<{ id: CallbackTopic; label: string }> = [
    { id: 'Booking', label: language === 'hi' ? 'बुकिंग' : 'Booking' },
    { id: 'Report', label: language === 'hi' ? 'रिपोर्ट' : 'Report' },
    { id: 'Prescription', label: language === 'hi' ? 'पर्चा' : 'Prescription' },
    { id: 'Doctor', label: language === 'hi' ? 'डॉक्टर' : 'Doctor' }, // needs translator review
    { id: 'Other', label: language === 'hi' ? 'अन्य' : 'Other' },
  ];

  const selectedTopicLabel =
    topicChips.find((chip) => chip.id === selectedTopic)?.label || selectedTopic;

  const cleanDigits = phone.replace(/\D/g, '');
  const isValidPhone = cleanDigits.length === 10;

  const handleBack = () => {
    if (onBack) onBack();
    else popNav();
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[var(--surface)] pb-28 flex flex-col">
        <Header variant="plain" title={language === 'hi' ? 'कॉल बैक अनुरोध' : 'Callback Requested'} onBack={handleBack} />
        <div className="p-4 flex-1 flex flex-col justify-center items-center text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[var(--success)]/15 text-[var(--success)] flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="ds-h1 text-[var(--ink)]">
            {language === 'hi' ? 'अनुरोध दर्ज हो गया' : 'Callback Request Received'}
          </h1>
          <p className="ds-body text-[var(--slate)] max-w-[320px]">
            {language === 'hi'
              ? `हमारी दिल्ली केयर टीम +91 ${cleanDigits} पर (${selectedTime}) कॉल करेगी।`
              : `Our care coordination desk will call +91 ${cleanDigits} (${selectedTime.toLowerCase()}).`}
          </p>
          <div className="bg-white rounded-[18px] border border-[var(--line)] p-4 w-full max-w-[340px] text-left flex flex-col gap-2">
            <div className="flex justify-between ds-caption">
              <span className="text-[var(--slate)]">{language === 'hi' ? 'विषय' : 'Topic'}</span>
              <span className="font-bold text-[var(--ink)]">{selectedTopicLabel}</span>
            </div>
            <div className="flex justify-between ds-caption">
              <span className="text-[var(--slate)]">{language === 'hi' ? 'रोगी' : 'Account'}</span>
              <span className="font-bold text-[var(--ink)]">{user.name}</span>
            </div>
            <div className="flex justify-between ds-caption">
              <span className="text-[var(--slate)]">{language === 'hi' ? 'एडवाइज़र समय' : 'Advisor hours'}</span>
              <span className="font-bold text-[var(--teal-700)]">{SROTAS_CONFIG.decisions.D12_advisorHours.label}</span>
            </div>
          </div>

          <div className="flex gap-3 w-full max-w-[340px] pt-2">
            <Button variant="secondary" className="flex-1" onClick={handleBack}>
              {language === 'hi' ? 'वापस' : 'Back'}
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => {
                resetNav();
                setActiveTab('home');
              }}
            >
              {language === 'hi' ? 'होम पर जाएं' : 'Go Home'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--surface)] pb-28 flex flex-col">
      <Header
        variant="plain"
        title={language === 'hi' ? 'कॉल बैक का अनुरोध करें' : 'Request a callback'}
        onBack={handleBack}
      />

      <div className="p-4 flex flex-col gap-5">
        <div className="bg-[var(--mint-50)] rounded-[18px] border border-[var(--teal-700)]/15 p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--teal-700)] text-white flex items-center justify-center shrink-0">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="ds-h3 text-[var(--teal-900)]">
              {language === 'hi' ? '15 मिनट में कॉल बैक' : 'Call back in ~15 minutes'}
            </div>
            <div className="ds-caption text-[var(--slate)] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{SROTAS_CONFIG.decisions.D12_advisorHours.label}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[18px] border border-[var(--line)] p-4 shadow-[var(--e1)] flex flex-col gap-4">
          <FormField
            label={language === 'hi' ? 'मोबाइल नंबर (+91)' : 'Mobile number (+91)'}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            inputMode="numeric"
            maxLength={10}
            placeholder="9876543210"
            error={
              phone.length > 0 && !isValidPhone
                ? language === 'hi'
                  ? '10 अंकों का मान्य मोबाइल नंबर दर्ज करें'
                  : 'Enter a valid 10-digit mobile number'
                : undefined
            }
          />

          <div className="flex flex-col gap-2">
            <span className="ds-micro text-[var(--slate)]">
              {language === 'hi' ? 'पसंदीदा समय' : 'Preferred time'}
            </span>
            <div className="flex flex-wrap gap-2">
              {timeChips.map((chip) => (
                <Chip
                  key={chip.id}
                  variant="choice"
                  selected={selectedTime === chip.id}
                  onClick={() => setSelectedTime(chip.id)}
                >
                  {chip.label}
                </Chip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="ds-micro text-[var(--slate)]">
              {language === 'hi' ? 'विषय चुनें' : 'Topic'}
            </span>
            <div className="flex flex-wrap gap-2">
              {topicChips.map((chip) => (
                <Chip
                  key={chip.id}
                  variant="choice"
                  selected={selectedTopic === chip.id}
                  onClick={() => setSelectedTopic(chip.id)}
                >
                  {chip.label}
                </Chip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="ds-caption text-[var(--ink)] font-semibold">
              {language === 'hi' ? 'संक्षिप्त विवरण (वैकल्पिक)' : 'Note (optional)'}
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'जैसे: मुझे थायराइड और सीबीसी जाँच बुक करनी है'
                  : 'e.g. Need help choosing a full body package for parents'
              }
              className="w-full rounded-[14px] border border-[var(--line)] bg-white p-3 ds-body text-[var(--ink)] focus:outline-none focus:border-[var(--teal-700)]"
            />
          </div>
        </div>

        <Banner
          variant="info"
          message={
            language === 'hi'
              ? 'यह सेवा केवल बुकिंग और जाँच मार्गदर्शन के लिए है, मेडिकल इमरजेंसी में 112 पर कॉल करें।'
              : 'Callbacks are for booking and report coordination only. For medical emergencies, dial 112.'
          }
        />

        <Button
          variant="primary"
          fullWidth
          disabled={!isValidPhone}
          onClick={() => setSubmitted(true)}
        >
          {language === 'hi' ? 'कॉल बैक का अनुरोध करें' : 'Request callback'}
        </Button>
      </div>
    </div>
  );
};

export default RequestCallbackScreen;
