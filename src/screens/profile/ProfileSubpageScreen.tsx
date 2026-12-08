import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Users,
  MapPin,
  Package,
  Stethoscope,
  FileText,
  Bell,
  HelpCircle,
  Share2,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  Search,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
  Building2,
  Check,
  X,
  MessageSquare,
  AlertCircle,
  ChevronRight,
  Phone,
  PhoneCall,
  FilePlus2,
} from 'lucide-react';
import {
  useApp,
  ProfileSubpageId,
  SavedAddress,
  PrescriptionRequest,
} from '../../state/AppContext';
import { FamilyMember } from '../../data/dataService';
import { getAllFaqs } from '../../content/faqs';
import { socialConfig } from '../../config/social';
import contactConfig from '../../config/contact';
import { brand } from '../../config/brand';
import { SROTAS_CONFIG } from '../../config/features';
import { Banner, Button, ListRow, StreamLines } from '../../components/ui';
import AuroraGraphic from '../../components/AuroraGraphic';
import { formatDemoLabel } from '../../config/demo';
import { formatPrice, formatUiDate, formatUiDateTime } from '../../utils/formatters';
import { resolveOrderView } from '../journeys/orderHelpers';
import {
  getPrescriptionStatusLabel,
  getPrescriptionStatusStyle,
  resolveMatchedCatalogueItems,
} from '../../utils/prescriptionHelper';
import { DoctorAllVisitsPage } from '../doctors';

interface ProfileSubpageScreenProps {
  page: ProfileSubpageId;
  onBack: () => void;
  onNavigateToCare: (options?: {
    type: 'tests' | 'packages' | 'doctors';
    categoryOrConcern?: string;
    packageId?: string;
    forTarget?: 'Everyone' | 'Women' | 'Men' | 'Kids' | 'Seniors';
  }) => void;
  onNavigateToJourneys: () => void;
  onNavigateToRecords: () => void;
}

export const ProfileSubpageScreen: React.FC<ProfileSubpageScreenProps> = ({
  page,
  onBack,
  onNavigateToCare,
  onNavigateToJourneys,
  onNavigateToRecords,
}) => {
  const {
    user,
    familyMembers,
    addFamilyMember,
    deleteFamilyMember,
    activePatient,
    setActivePatient,
    savedAddresses,
    addSavedAddress,
    deleteSavedAddress,
    setDefaultSavedAddress,
    orders,
    appointments,
    prescriptionRequests,
    deletePrescriptionRequest,
    notificationPrefs,
    updateNotificationPref,
    language,
    strings,
    pushNav,
    openUploadPrescription,
    selectedPincode,
  } = useApp();

  const pStr = strings.profile || {};

  // ==========================================
  // 1. FAMILY MEMBERS STATE
  // ==========================================
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRelation, setNewMemberRelation] = useState('Spouse');
  const [newMemberGender, setNewMemberGender] = useState<'Male' | 'Female' | 'Other'>('Female');
  const [newMemberDob, setNewMemberDob] = useState('1992-08-15');

  const handleRelationChange = (rel: string) => {
    setNewMemberRelation(rel);
    if (rel === 'Father' || rel === 'Son' || rel === 'Brother') {
      setNewMemberGender('Male');
    } else if (rel === 'Mother' || rel === 'Daughter' || rel === 'Sister') {
      setNewMemberGender('Female');
    }
  };

  const handleAddMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    addFamilyMember({
      name: newMemberName.trim(),
      relation: newMemberRelation,
      dob: newMemberDob,
      gender: newMemberGender,
    });
    setNewMemberName('');
    setShowAddMember(false);
  };

  // ==========================================
  // 2. SAVED ADDRESSES STATE
  // ==========================================
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddressLabel, setNewAddressLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [newAddressLine, setNewAddressLine] = useState('');
  const [newLocality, setNewLocality] = useState('');
  const [newPincode, setNewPincode] = useState('110016');
  const [newIsDefault, setNewIsDefault] = useState(false);

  const handleAddAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressLine.trim() || !newLocality.trim()) return;
    addSavedAddress({
      label: newAddressLabel,
      addressLine: newAddressLine.trim(),
      locality: newLocality.trim(),
      pincode: newPincode.trim() || '110016',
      isDefault: newIsDefault,
    });
    setNewAddressLine('');
    setNewLocality('');
    setShowAddAddress(false);
  };

  // ==========================================
  // 3. FAQS STATE
  // ==========================================
  const [faqSearch, setFaqSearch] = useState('');
  const [selectedFaqCategory, setSelectedFaqCategory] = useState<string>('All');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(null);

  const allFaqs = useMemo(() => getAllFaqs(), []);
  const faqCategories = ['All', 'Booking', 'Collection and fees', 'Reports', 'Payments and refunds', 'Privacy', 'Doctors'];

  const filteredFaqs = useMemo(() => {
    return allFaqs.filter((faq) => {
      if (selectedFaqCategory !== 'All' && faq.category !== selectedFaqCategory) {
        return false;
      }
      if (faqSearch.trim()) {
        const q = faqSearch.toLowerCase();
        const qText = (language === 'hi' ? faq.qHi : faq.qEn).toLowerCase();
        const aText = (language === 'hi' ? faq.aHi : faq.aEn).toLowerCase();
        return qText.includes(q) || aText.includes(q);
      }
      return true;
    });
  }, [allFaqs, selectedFaqCategory, faqSearch, language]);

  // Page Header Details
  const pageMeta = useMemo(() => {
    switch (page) {
      case 'family':
        return {
          title: pStr.familyMembersTitle || 'Family members',
          subtitle: pStr.familyMembersSub || 'Manage profiles and relationships',
          icon: Users,
        };
      case 'addresses':
        return {
          title: pStr.addressesTitle || 'Addresses',
          subtitle: pStr.addressesSub || 'Saved home and work collection locations',
          icon: MapPin,
        };
      case 'orders':
        return {
          title: pStr.ordersTitle || 'Orders',
          subtitle: pStr.ordersSub || 'Active sample tracking and history',
          icon: Package,
        };
      case 'appointments':
        return {
          title: pStr.doctorAppointmentsTitle || 'Doctor appointments',
          subtitle: pStr.doctorAppointmentsSub || 'In-clinic visit bookings and passes',
          icon: Stethoscope,
        };
      case 'prescriptions':
        return {
          title: pStr.prescriptionsTitle || 'Prescriptions and uploads',
          subtitle: pStr.prescriptionsSub || 'Prescriptions and old reports',
          icon: FileText,
        };
      case 'notifications':
        return {
          title: pStr.notificationsTitle || 'Notifications',
          subtitle: pStr.notificationsSub || 'Booking updates, report alerts and reminders',
          icon: Bell,
        };
      case 'help':
        return {
          title: pStr.helpCentreTitle || 'Help',
          subtitle: pStr.helpCentreSub || 'Care desk, WhatsApp, callback and FAQs',
          icon: HelpCircle,
        };
      case 'faqs':
        return {
          title: pStr.faqsTitle || 'Questions and answers',
          subtitle: pStr.faqsSub || 'Common questions and policies',
          icon: HelpCircle,
        };
      case 'followUs':
        return {
          title: pStr.followUsTitle || 'Follow us',
          subtitle: pStr.followUsSub || 'Social channels and updates',
          icon: Share2,
        };
      default:
        return {
          title: 'Details',
          subtitle: '',
          icon: Users,
        };
    }
  }, [page, pStr]);

  const IconComp = pageMeta.icon;

  return (
    <div className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-28 select-none">
      {/* Sticky Header with Back Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#0C6478]/10 px-4 py-3.5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label={language === 'hi' ? 'वापस' : 'Back'}
          className="w-10 h-10 rounded-full bg-[#EAF6F6] text-[#0C6478] hover:bg-[#0C6478] hover:text-white flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0C6478] uppercase tracking-wider">
            <IconComp className="w-3.5 h-3.5" />
            <span>{pageMeta.title}</span>
          </div>
          <h1 className="text-base font-extrabold text-[#213A58] font-heading truncate">
            {pageMeta.title}
          </h1>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="px-5 pt-4 flex flex-col gap-5">
        {/* ========================================================= */}
        {/* 1. FAMILY MEMBERS PAGE                                     */}
        {/* ========================================================= */}
        {page === 'family' && (
          <div className="flex flex-col gap-4">
            {/* Active Member Status Card */}
            <div className="bg-[#EAF6F6] rounded-[22px] p-4 border border-[#0C6478]/15 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#0C6478] text-white flex items-center justify-center font-bold text-sm">
                  {activePatient.charAt(0)}
                </div>
                <div>
                  <span className="text-[11px] font-bold text-[#0C6478] uppercase tracking-wider block">
                    {language === 'hi' ? 'वर्तमान में सक्रिय' : 'Currently Active'}
                  </span>
                  <span className="text-[15px] font-extrabold text-[#213A58]">
                    {activePatient} {activePatient === user.name ? '(Self)' : ''}
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white text-[#0C6478] text-[11px] font-bold shadow-2xs">
                {language === 'hi' ? 'सक्रिय' : 'Selected'}
              </span>
            </div>

            {/* Members List */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[12px] font-bold text-[#5B7186] uppercase tracking-wider px-1">
                {language === 'hi' ? 'पंजीकृत सदस्य' : 'Registered members'} ({familyMembers.length + 1})
              </span>

              {/* Primary User (Self) */}
              <div
                onClick={() => setActivePatient(user.name)}
                role="button"
                tabIndex={0}
                className={`p-4 rounded-[22px] bg-white border transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs ${
                  activePatient === user.name ? 'border-[#0C6478] ring-1 ring-[#0C6478]/30' : 'border-[#0C6478]/10 hover:border-[#0C6478]/25'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-full bg-[#0C6478]/10 text-[#0C6478] font-black flex items-center justify-center text-sm">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-extrabold text-[#213A58]">{user.name}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF6F6] text-[#0C6478]">
                        Self
                      </span>
                    </div>
                    <span className="text-[12px] text-[#5B7186] block mt-0.5">
                      {user.gender} • DOB {formatUiDate(user.dob)}
                    </span>
                  </div>
                </div>
                {activePatient === user.name ? (
                  <CheckCircle2 className="w-5 h-5 text-[#0C6478] shrink-0" />
                ) : (
                  <span className="text-[12px] text-[#0C6478] font-bold hover:underline">
                    {language === 'hi' ? 'चुनें' : 'Select'}
                  </span>
                )}
              </div>

              {/* Other Family Members */}
              {familyMembers.map((member) => {
                const isSelected = activePatient === member.name;
                return (
                  <div
                    key={member.name}
                    onClick={() => setActivePatient(member.name)}
                    role="button"
                    tabIndex={0}
                    className={`p-4 rounded-[22px] bg-white border transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs ${
                      isSelected ? 'border-[#0C6478] ring-1 ring-[#0C6478]/30' : 'border-[#0C6478]/10 hover:border-[#0C6478]/25'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-full bg-[#15919B]/10 text-[#15919B] font-black flex items-center justify-center text-sm">
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-extrabold text-[#213A58]">{member.name}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF6F6] text-[#0C6478]">
                            {member.relation}
                          </span>
                        </div>
                        <span className="text-[12px] text-[#5B7186] block mt-0.5">
                          {member.gender ? `${member.gender} • ` : ''}DOB {formatUiDate(member.dob)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isSelected ? (
                        <CheckCircle2 className="w-5 h-5 text-[#0C6478] shrink-0" />
                      ) : (
                        <span className="text-[12px] text-[#0C6478] font-bold hover:underline">
                          {language === 'hi' ? 'चुनें' : 'Select'}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteFamilyMember(member.name);
                        }}
                        aria-label={`Remove ${member.name}`}
                        className="p-1.5 rounded-full text-gray-400 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add Member Toggle / Form */}
            {!showAddMember ? (
              <button
                type="button"
                onClick={() => setShowAddMember(true)}
                className="h-[48px] rounded-[22px] bg-white border border-dashed border-[#0C6478]/30 hover:border-[#0C6478] text-[#0C6478] font-bold text-[13px] flex items-center justify-center gap-2 shadow-2xs active:scale-[0.99] transition-all cursor-pointer mt-1"
              >
                <Plus className="w-4 h-4" />
                <span>{pStr.addNewMember || 'Add new member'}</span>
              </button>
            ) : (
              <form
                onSubmit={handleAddMemberSubmit}
                className="bg-white rounded-[24px] p-5 border border-[#0C6478]/15 shadow-sm flex flex-col gap-3.5 animate-fade-in"
              >
                <div className="flex items-center justify-between pb-1">
                  <span className="text-[14px] font-extrabold text-[#213A58]">
                    {pStr.addMemberFormTitle || 'Add Family Member'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddMember(false)}
                    className="p-1 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="text-[12px] font-bold text-[#5B7186] block mb-1">
                    {pStr.memberNameLabel || 'Full Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    placeholder={pStr.memberNamePlaceholder || 'e.g. Ramesh Kumar'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-[13px] text-[#213A58] focus:outline-none focus:border-[#0C6478]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[12px] font-bold text-[#5B7186] block mb-1">
                      {pStr.relationLabel || 'Relation'}
                    </label>
                    <select
                      value={newMemberRelation}
                      onChange={(e) => handleRelationChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-[13px] text-[#213A58] focus:outline-none focus:border-[#0C6478] bg-white"
                    >
                      <option value="Spouse">Spouse</option>
                      <option value="Father">Father</option>
                      <option value="Mother">Mother</option>
                      <option value="Son">Son</option>
                      <option value="Daughter">Daughter</option>
                      <option value="Brother">Brother</option>
                      <option value="Sister">Sister</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[12px] font-bold text-[#5B7186] block mb-1">
                      {language === 'hi' ? 'लिंग' : 'Gender'}
                    </label>
                    <select
                      value={newMemberGender}
                      onChange={(e) =>
                        setNewMemberGender(e.target.value as 'Male' | 'Female' | 'Other')
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-[13px] text-[#213A58] focus:outline-none focus:border-[#0C6478] bg-white"
                    >
                      <option value="Male">{language === 'hi' ? 'पुरुष' : 'Male'}</option>
                      <option value="Female">{language === 'hi' ? 'महिला' : 'Female'}</option>
                      <option value="Other">{language === 'hi' ? 'अन्य' : 'Other'}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[12px] font-bold text-[#5B7186] block mb-1">
                    {pStr.dobLabel || 'Date of Birth'}
                  </label>
                  <input
                    type="date"
                    value={newMemberDob}
                    onChange={(e) => setNewMemberDob(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-[13px] text-[#213A58] focus:outline-none focus:border-[#0C6478] bg-white"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddMember(false)}
                    className="flex-1 h-[44px] rounded-xl bg-gray-100 hover:bg-gray-200 text-[#213A58] font-bold text-[13px]"
                  >
                    {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-[44px] rounded-xl bg-[#0C6478] text-white font-bold text-[13px] shadow-sm hover:bg-[#0C6478]/90"
                  >
                    {pStr.saveMemberBtn || 'Save Member'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* 2. SAVED ADDRESSES PAGE                                   */}
        {/* ========================================================= */}
        {page === 'addresses' && (
          <div className="flex flex-col gap-4">
            <span className="text-[12px] font-bold text-[#5B7186] uppercase tracking-wider px-1">
              {pStr.savedAddressesTitle || 'Saved Addresses'} ({savedAddresses.length})
            </span>

            {savedAddresses.map((addr) => (
              <div
                key={addr.id}
                className="bg-white rounded-[24px] p-4 border border-[#0C6478]/10 shadow-2xs flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                      {addr.label === 'Work' ? <Building2 className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-bold text-[#213A58]">{addr.label}</span>
                        {addr.isDefault && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1E9E6A]/10 text-[#1E9E6A]">
                            {pStr.defaultAddressBadge || 'Default'}
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-[#213A58] mt-1 leading-snug">{addr.addressLine}</p>
                      <p className="text-[12px] text-[#5B7186] mt-0.5">
                        {addr.locality} • Delhi {addr.pincode}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteSavedAddress(addr.id)}
                    aria-label={`Delete ${addr.label} address`}
                    className="p-1.5 text-gray-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefaultSavedAddress(addr.id)}
                    className="self-start text-[12px] font-bold text-[#0C6478] hover:underline"
                  >
                    {pStr.setDefaultAddressBtn || 'Set as default'}
                  </button>
                )}
              </div>
            ))}

            {!showAddAddress ? (
              <button
                type="button"
                onClick={() => setShowAddAddress(true)}
                className="h-[48px] rounded-[22px] bg-white border border-dashed border-[#0C6478]/30 hover:border-[#0C6478] text-[#0C6478] font-bold text-[13px] flex items-center justify-center gap-2 shadow-2xs active:scale-[0.99] transition-all cursor-pointer mt-1"
              >
                <Plus className="w-4 h-4" />
                <span>{pStr.addAddressBtn || 'Add new address'}</span>
              </button>
            ) : (
              <form
                onSubmit={handleAddAddressSubmit}
                className="bg-white rounded-[24px] p-5 border border-[#0C6478]/15 shadow-sm flex flex-col gap-3.5 animate-fade-in"
              >
                <div className="flex items-center justify-between pb-1">
                  <span className="text-[14px] font-extrabold text-[#213A58]">
                    {pStr.addAddressBtn || 'Add new address'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddAddress(false)}
                    className="p-1 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex gap-2">
                  {(['Home', 'Work', 'Other'] as const).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setNewAddressLabel(lbl)}
                      className={`flex-1 py-2 rounded-xl text-[12px] font-bold transition-all ${
                        newAddressLabel === lbl ? 'bg-[#0C6478] text-white shadow-xs' : 'bg-gray-100 text-[#213A58]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="text-[12px] font-bold text-[#5B7186] block mb-1">
                    {pStr.addressLineLabel || 'House, Flat or Street'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newAddressLine}
                    onChange={(e) => setNewAddressLine(e.target.value)}
                    placeholder="e.g. Flat 302, Royal Apartments"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-[13px] text-[#213A58] focus:outline-none focus:border-[#0C6478]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[12px] font-bold text-[#5B7186] block mb-1">
                      {pStr.localityLabel || 'Area / Locality'}
                    </label>
                    <input
                      type="text"
                      required
                      value={newLocality}
                      onChange={(e) => setNewLocality(e.target.value)}
                      placeholder="e.g. Green Park"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-[13px] text-[#213A58] focus:outline-none focus:border-[#0C6478]"
                    />
                  </div>

                  <div>
                    <label className="text-[12px] font-bold text-[#5B7186] block mb-1">
                      {pStr.pincodeLabel || 'Pincode'}
                    </label>
                    <input
                      type="text"
                      required
                      value={newPincode}
                      onChange={(e) => setNewPincode(e.target.value)}
                      placeholder="110016"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-[13px] text-[#213A58] focus:outline-none focus:border-[#0C6478]"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer pt-1 text-[13px] text-[#213A58]">
                  <input
                    type="checkbox"
                    checked={newIsDefault}
                    onChange={(e) => setNewIsDefault(e.target.checked)}
                    className="w-4 h-4 text-[#0C6478] rounded-md focus:ring-0"
                  />
                  <span>{pStr.setDefaultAddressBtn || 'Set as default address'}</span>
                </label>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddAddress(false)}
                    className="flex-1 h-[44px] rounded-xl bg-gray-100 hover:bg-gray-200 text-[#213A58] font-bold text-[13px]"
                  >
                    {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-[44px] rounded-xl bg-[#0C6478] text-white font-bold text-[13px] shadow-sm hover:bg-[#0C6478]/90"
                  >
                    {language === 'hi' ? 'सहेजें' : 'Save'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* 3. ORDERS PAGE                                            */}
        {/* ========================================================= */}
        {page === 'orders' && (
          <div className="flex flex-col gap-4">
            <span className="text-[12px] font-bold text-[#5B7186] uppercase tracking-wider px-1">
              {pStr.ordersTitle || 'Orders'} ({orders.length})
            </span>

            {orders.length === 0 ? (
              <div className="bg-white rounded-[24px] p-8 text-center flex flex-col items-center gap-3 border border-[#0C6478]/10 shadow-2xs">
                <AuroraGraphic name="empty-orders" width={64} height={64} aspect="w-16 h-16" />
                <h3 className="text-base font-extrabold text-[#213A58]">
                  {pStr.emptyOrdersTitle || 'No lab orders yet'}
                </h3>
                <p className="text-xs text-[#5B7186] max-w-[260px]">
                  {pStr.emptyOrdersDesc || 'Book individual tests or health packages for home sample collection'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateToCare({ type: 'tests' })}
                  className="mt-2 px-5 py-2.5 rounded-full bg-[#0C6478] text-white font-bold text-xs shadow-xs"
                >
                  {strings.care?.shopByGoal || 'Browse Tests'}
                </button>
              </div>
            ) : (
              orders.map((ord) => {
                const view = resolveOrderView(ord, strings, language);
                const tFlow = strings.journeysFlow || {};
                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => pushNav({ type: 'orderDetail', orderId: ord.id })}
                    className="w-full text-left bg-white rounded-[24px] p-5 border border-[#0C6478]/12 shadow-2xs flex flex-col gap-3.5 hover:border-[#0C6478]/35 transition-all active:scale-[0.99] cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2">
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold text-[#5B7186] block">
                          {(tFlow.orderLabel || 'Order {id}').replace('{id}', ord.id)}
                        </span>
                        <span className="text-[14px] font-bold text-[#213A58] break-words">
                          {view.isLab
                            ? tFlow.labVisitMode || 'Lab visit'
                            : tFlow.homeCollectionMode || 'Home collection'}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#EAF6F6] text-[#0C6478] text-[11px] font-bold shrink-0">
                        {view.headline}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[12px] text-[#5B7186] gap-2">
                      <span>
                        {tFlow.patientLabel || 'Patient'}: <strong className="text-[#213A58]">{ord.patient}</strong>
                      </span>
                      <span>
                        {tFlow.slotLabel || 'Slot'}: <strong className="text-[#213A58]">{ord.slot}</strong>
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[13px] font-bold text-[#213A58] tabular-nums">
                        {formatPrice(ord.total ?? ord.subtotal ?? 1499)}
                      </span>

                      <span className="px-4 py-1.5 rounded-full bg-[#0C6478] text-white font-bold text-[12px] shadow-2xs shrink-0">
                        {tFlow.trackOrderLabel || 'Track order'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* 4. DOCTOR APPOINTMENTS PAGE (unified v3 Visits view)      */}
        {/* ========================================================= */}
        {page === 'appointments' && (
          <DoctorAllVisitsPage embedded />
        )}

        {/* ========================================================= */}
        {/* 5. PRESCRIPTIONS & UPLOADS PAGE (Statuses, no upload UI)   */}
        {/* ========================================================= */}
        {page === 'prescriptions' && (
          <div className="flex flex-col gap-4">
            <span className="text-[12px] font-bold text-[#5B7186] uppercase tracking-wider px-1">
              {pStr.prescriptionsTitle || 'Prescriptions and uploads'}
            </span>

            {prescriptionRequests.length === 0 ? (
              <div className="bg-white rounded-[24px] p-8 text-center flex flex-col items-center gap-3 border border-[#0C6478]/10 shadow-2xs">
                <AuroraGraphic name="prescription-upload-scene" width={64} height={64} aspect="w-16 h-16" />
                <h3 className="text-base font-extrabold text-[#213A58]">
                  {pStr.emptyPrescriptionsTitle || 'No prescriptions uploaded yet'}
                </h3>
                <p className="text-xs text-[#5B7186] max-w-[260px]">
                  {pStr.emptyPrescriptionsDesc || 'Uploaded prescriptions will appear here with status updates'}
                </p>
              </div>
            ) : (
              prescriptionRequests.map((req) => {
                const st = getPrescriptionStatusStyle(req.status);
                const lbl = getPrescriptionStatusLabel(req.status, strings, language);
                const matched = resolveMatchedCatalogueItems(req.matchedItems, language);

                return (
                  <div
                    key={req.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => pushNav({ type: 'prescriptionStatus', recordId: req.id })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        pushNav({ type: 'prescriptionStatus', recordId: req.id });
                      }
                    }}
                    className="bg-white rounded-[24px] p-5 border border-[#0C6478]/12 hover:border-[#0C6478]/35 shadow-2xs flex flex-col gap-3 cursor-pointer active:scale-[0.99] transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold text-[#0C6478]">{req.id}</span>
                        <h4 className="text-[14px] font-bold text-[#213A58] truncate">{req.patientName}</h4>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold shrink-0 ${st.bg} ${st.text} ${st.border}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        <span>{lbl}</span>
                      </span>
                    </div>

                    {req.notes && (
                      <p className="text-[12px] text-[#5B7186] bg-[#F4FAFA] p-2.5 rounded-xl break-words">
                        {req.notes}
                      </p>
                    )}

                    {matched.length > 0 && (
                      <div>
                        <span className="text-[11px] font-bold text-[#0C6478] block mb-1">
                          {strings.prescriptionDetail?.testsInRxTitle ||
                            (language === 'hi' ? 'आपके पर्चे में लिखी जाँचें' : 'Tests in your prescription')}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {matched.map((item) => (
                            <span
                              key={item.id}
                              className="px-2 py-0.5 rounded-md bg-[#EAF6F6] text-[#0C6478] font-bold text-[11px]"
                            >
                              {item.localizedName}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-[#5B7186] pt-1">
                      <span>{formatUiDateTime(req.createdAt)}</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deletePrescriptionRequest(req.id);
                          }}
                          className="text-rose-600 font-bold hover:underline cursor-pointer"
                        >
                          {language === 'hi' ? 'हटाएं' : 'Delete'}
                        </button>
                        <ChevronRight className="w-4 h-4 text-[#0C6478]" />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* 6. NOTIFICATIONS PAGE                                     */}
        {/* ========================================================= */}
        {page === 'notifications' && (
          <div className="flex flex-col gap-4">
            <span className="text-[12px] font-bold text-[#5B7186] uppercase tracking-wider px-1">
              {pStr.notificationsTitle || 'Notifications'}
            </span>

            <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/12 shadow-2xs flex flex-col gap-5">
              {/* Toggle 1: Booking updates */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <span className="text-[14px] font-bold text-[#213A58] block">
                    {pStr.bookingUpdatesLabel || 'Booking updates'}
                  </span>
                  <span className="text-[12px] text-[#5B7186] mt-0.5 block leading-relaxed">
                    {pStr.bookingUpdatesDesc || 'Collector arrival, sample pick-up and lab dispatch'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => updateNotificationPref('bookingUpdates', !notificationPrefs.bookingUpdates)}
                  role="switch"
                  aria-checked={notificationPrefs.bookingUpdates}
                  className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 cursor-pointer shrink-0 ${
                    notificationPrefs.bookingUpdates ? 'bg-[#0C6478]' : 'bg-gray-200'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform duration-200 ${
                      notificationPrefs.bookingUpdates ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 2: Report alerts */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <span className="text-[14px] font-bold text-[#213A58] block">
                    {pStr.reportAlertsLabel || 'Report alerts'}
                  </span>
                  <span className="text-[12px] text-[#5B7186] mt-0.5 block leading-relaxed">
                    {pStr.reportAlertsDesc || 'Notification as soon as tests are ready'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => updateNotificationPref('reportAlerts', !notificationPrefs.reportAlerts)}
                  role="switch"
                  aria-checked={notificationPrefs.reportAlerts}
                  className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 cursor-pointer shrink-0 ${
                    notificationPrefs.reportAlerts ? 'bg-[#0C6478]' : 'bg-gray-200'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform duration-200 ${
                      notificationPrefs.reportAlerts ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 3: Reminders */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <span className="text-[14px] font-bold text-[#213A58] block">
                    {pStr.remindersLabel || 'Reminders'}
                  </span>
                  <span className="text-[12px] text-[#5B7186] mt-0.5 block leading-relaxed">
                    {pStr.remindersDesc || 'Fasting and appointment schedule alerts'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => updateNotificationPref('reminders', !notificationPrefs.reminders)}
                  role="switch"
                  aria-checked={notificationPrefs.reminders}
                  className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 cursor-pointer shrink-0 ${
                    notificationPrefs.reminders ? 'bg-[#0C6478]' : 'bg-gray-200'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform duration-200 ${
                      notificationPrefs.reminders ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 4: WhatsApp updates (default off) */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <span className="text-[14px] font-bold text-[#213A58] block">
                    {pStr.whatsAppUpdatesLabel || 'WhatsApp updates'}
                  </span>
                  <span className="text-[12px] text-[#5B7186] mt-0.5 block leading-relaxed">
                    {pStr.whatsAppUpdatesDesc || 'Receive order confirmation and updates on WhatsApp'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => updateNotificationPref('whatsAppUpdates', !notificationPrefs.whatsAppUpdates)}
                  role="switch"
                  aria-checked={notificationPrefs.whatsAppUpdates}
                  className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 cursor-pointer shrink-0 ${
                    notificationPrefs.whatsAppUpdates ? 'bg-[#0C6478]' : 'bg-gray-200'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform duration-200 ${
                      notificationPrefs.whatsAppUpdates ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 5: Offers (default off) */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <span className="text-[14px] font-bold text-[#213A58] block">
                    {pStr.offersLabel || 'Offers and seasonal health notices'}
                  </span>
                  <span className="text-[12px] text-[#5B7186] mt-0.5 block leading-relaxed">
                    {pStr.offersDesc || 'Occasional seasonal preventive health reminders'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => updateNotificationPref('offers', !notificationPrefs.offers)}
                  role="switch"
                  aria-checked={notificationPrefs.offers}
                  className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 cursor-pointer shrink-0 ${
                    notificationPrefs.offers ? 'bg-[#0C6478]' : 'bg-gray-200'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform duration-200 ${
                      notificationPrefs.offers ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 7. HELP & CONTACT OPTIONS (P12) + FAQS PAGE               */}
        {/* ========================================================= */}
        {(page === 'help' || page === 'faqs') && (
          <div className="flex flex-col gap-5">
            {page === 'help' && (() => {
              const rawPhone = contactConfig.phone.replace(/[^0-9+]/g, '');
              const waText = encodeURIComponent(
                `${brand.name} • Pincode ${selectedPincode || '110016'}`
              );
              const hoursLabel =
                language === 'hi'
                  ? SROTAS_CONFIG.decisions.D12_advisorHours.labelHi
                  : SROTAS_CONFIG.decisions.D12_advisorHours.label;

              return (
                <>
                  <section
                    className="relative overflow-hidden rounded-[24px] p-5 text-white shadow-sm"
                    style={{
                      background: 'linear-gradient(160deg, var(--teal-950) 0%, var(--teal-700) 100%)',
                    }}
                  >
                    <StreamLines opacity={0.1} />
                    <div className="relative z-10 flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[var(--mint-300)] text-[11px] font-bold">
                            <Clock className="w-3 h-3" />
                            <span>{hoursLabel}</span>
                          </span>
                          <h2 className="text-[19px] font-bold text-white mt-2.5 font-heading leading-snug">
                            {language === 'hi'
                              ? 'स्रोतस केयर एडवाइज़र से जुड़ें' // needs translator review
                              : 'Speak with a Srotas Care Advisor'}
                          </h2>
                          <p className="text-[12.5px] text-white/90 mt-1 leading-relaxed">
                            {language === 'hi'
                              ? 'जाँच चुनने, पर्चा समझने या होम कलेक्शन शेड्यूल करने में सहायता पाएँ।' // needs translator review
                              : 'Get clear guidance on choosing tests, booking home collection, or understanding report timelines.'}
                          </p>
                        </div>
                        <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                          <Phone className="w-5 h-5 text-[var(--mint-300)]" strokeWidth={1.75} />
                        </div>
                      </div>

                      <div className="p-3 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-between">
                        <span className="text-[12px] text-white/85">
                          {language === 'hi' ? 'हेल्पलाइन नंबर' : 'Care desk number'}
                        </span>
                        <span className="text-[14px] font-bold text-white tabular-nums">
                          {contactConfig.phoneDisplay}
                        </span>
                      </div>

                      <a
                        href={`tel:${rawPhone}`}
                        className="w-full h-12 rounded-[14px] bg-[var(--coral)] hover:opacity-95 text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.98]"
                      >
                        <Phone className="w-4.5 h-4.5" strokeWidth={2} />
                        <span>{language === 'hi' ? 'अभी कॉल करें' : 'Call Now'}</span>
                      </a>

                      <div className="grid grid-cols-2 gap-2.5">
                        <a
                          href={`https://wa.me/${rawPhone.replace(/^\+/, '')}?text=${waText}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-11 rounded-[14px] bg-[var(--success)] hover:opacity-95 text-white font-bold text-[13px] flex items-center justify-center gap-1.5 shadow-xs transition-transform active:scale-[0.98]"
                        >
                          <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
                          <span>{language === 'hi' ? 'व्हाट्सऐप चैट' : 'WhatsApp'}</span>
                        </a>

                        <Button
                          variant="secondary"
                          size="sm"
                          className="!h-11 !bg-white !text-[var(--teal-900)] !border-white/20"
                          icon={<PhoneCall className="w-4 h-4" />}
                          onClick={() => pushNav({ type: 'callbackPage' })}
                        >
                          {language === 'hi' ? 'कॉल बैक मांगें' : 'Request callback'}
                        </Button>
                      </div>
                    </div>
                  </section>

                  <div className="bg-white rounded-[18px] border border-[var(--line)] shadow-[var(--e1)] overflow-hidden">
                    <ListRow
                      icon={<FilePlus2 className="w-5 h-5" />}
                      title={language === 'hi' ? 'डॉक्टर के पर्चे से बुक करें' : 'Book via prescription'}
                      subtitle={
                        language === 'hi'
                          ? 'पर्चे की फ़ोटो अपलोड करें, हम सही जाँचें जोड़ देंगे'
                          : 'Share a photo of your prescription and we will match your tests'
                      }
                      onClick={() => openUploadPrescription()}
                    />
                  </div>
                </>
              );
            })()}

            <div className="flex flex-col gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#5B7186] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                placeholder={language === 'hi' ? 'सवाल खोजें...' : 'Search questions & policies...'}
                className="w-full pl-9 pr-9 py-2.5 bg-white rounded-xl border border-gray-200 text-[13px] text-[#213A58] placeholder:text-gray-400 focus:outline-none focus:border-[#0C6478]"
              />
              {faqSearch && (
                <button
                  type="button"
                  onClick={() => setFaqSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category Filter Chips */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
              {faqCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedFaqCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-bold shrink-0 transition-all ${
                    selectedFaqCategory === cat
                      ? 'bg-[#0C6478] text-white shadow-xs'
                      : 'bg-white text-[#213A58] border border-gray-200 hover:border-[#0C6478]/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* FAQs Accordion */}
            <div className="flex flex-col gap-2.5">
              {filteredFaqs.map((faq) => {
                const isOpen = expandedFaqId === faq.id;
                const questionText = language === 'hi' ? faq.qHi : faq.qEn;
                const answerText = language === 'hi' ? faq.aHi : faq.aEn;

                return (
                  <div
                    key={faq.id}
                    className="bg-white rounded-[20px] p-4 border border-[#0C6478]/10 shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedFaqId(isOpen ? null : faq.id)}
                      className="w-full flex items-center justify-between text-left gap-3"
                    >
                      <span className="text-[13px] font-bold text-[#213A58] leading-snug">
                        {questionText}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#0C6478] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="mt-2.5 pt-2.5 border-t border-gray-100 text-[13px] text-[#5B7186] leading-relaxed">
                        {answerText}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {page === 'help' && (
              <Banner
                variant="info"
                title={language === 'hi' ? 'आपातकालीन सूचना' : 'Emergency notice'}
                message={
                  language === 'hi'
                    ? 'केयर एडवाइज़र केवल जाँच और अपॉइंटमेंट बुकिंग में मदद करते हैं। मेडिकल इमरजेंसी में 112 पर कॉल करें।'
                    : 'Care advisors assist with test selection and bookings only. In a medical emergency, call 112 immediately.'
                }
              />
            )}
          </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 8. FOLLOW US PAGE                                         */}
        {/* ========================================================= */}
        {page === 'followUs' && (
          <div className="flex flex-col gap-4">
            <span className="text-[12px] font-bold text-[#5B7186] uppercase tracking-wider px-1">
              {pStr.followUsTitle || 'Follow us'}
            </span>

            <div className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-2xs flex flex-col gap-3">
              {socialConfig.links.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[52px] p-3 rounded-2xl bg-[#F4FAFA]/60 hover:bg-[#EAF6F6] transition-all flex items-center justify-between gap-3 text-[#213A58] active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white text-[#0C6478] flex items-center justify-center font-bold text-sm shadow-2xs border border-[#0C6478]/10">
                      {link.name.charAt(0)}
                    </div>
                    <div>
                      <span className="text-[14px] font-bold text-[#213A58] block">{link.name}</span>
                      <span className="text-[12px] text-[#5B7186]">{link.handle}</span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#0C6478]" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileSubpageScreen;
