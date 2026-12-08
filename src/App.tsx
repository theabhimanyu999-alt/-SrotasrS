import React, { useState, useEffect } from 'react';
import { AppProvider, useApp, NavScreen } from './state/AppContext';
import Header from './components/Header';
import { Header as PageHeader, OfflineBanner, PageErrorBoundary } from './components/ui';
import BottomNav from './components/BottomNav';
import HomeScreen from './screens/home/HomeScreen';
import RequestCallbackScreen from './screens/call/RequestCallbackScreen';
import MyHealthScreen from './screens/myhealth/MyHealthScreen';
import JourneysScreen from './screens/journeys/JourneysScreen';
import OrderDetailScreen from './screens/journeys/OrderDetailScreen';
import {
  RecordsScreen,
  RecordDetailScreen,
  DoctorVisitDetailScreen,
  RecordLabReportScreen,
  RecordTrendsScreen,
  RecordResultDetailScreen,
  PrescriptionStatusScreen,
} from './screens/records';
import ProfileScreen from './screens/profile/ProfileScreen';
import WalletPage from './screens/profile/WalletPage';
import SettingsPage from './screens/profile/SettingsPage';
import ReportsInvoicesPage from './screens/profile/ReportsInvoicesPage';
import PackageDetailScreen from './screens/care/PackageDetailScreen';
import TestDetailScreen from './screens/care/TestDetailScreen';
import PackageCompareScreen from './screens/care/PackageCompareScreen';
import TileLandingScreen from './screens/care/TileLandingScreen';
import DestinationScreen from './screens/care/DestinationScreen';
import AllConcernsScreen from './screens/care/AllConcernsScreen';
import AllTestsScreen from './screens/care/AllTestsScreen';
import AllergyLandingScreen from './screens/care/AllergyLandingScreen';
import SearchPage from './screens/care/SearchPage';
import FilterPage from './screens/care/FilterPage';
import SortPage from './screens/care/SortPage';
import ReportTimesPage from './screens/care/ReportTimesPage';
import MakeYourOwnPackagePage from './screens/care/MakeYourOwnPackagePage';
import HomeCollectionLandingPage from './screens/home/HomeCollectionLandingPage';
import CampaignPage from './screens/care/CampaignPage';
import VerifiedReviewsPage from './screens/care/VerifiedReviewsPage';
import {
  CartPage,
  SelectMembersPage,
  CouponsPage,
  SelectAddressPage,
  AddEditAddressPage,
  SelectSlotPage,
  ReviewPayPage,
  PaymentProcessingPage,
  PaymentFailedPage,
  BookingConfirmedPage,
  ReschedulePage,
  CancelBookingPage,
} from './screens/booking';
import NotificationsPage from './screens/notifications/NotificationsPage';
import LanguagePage from './screens/pages/LanguagePage';
import FirstProfilePage from './screens/pages/FirstProfilePage';
import LocationPage from './screens/pages/LocationPage';
import BlueprintPlaceholderScreen from './screens/pages/BlueprintPlaceholderScreen';
import SystemStatePages from './screens/system/SystemStatePages';
import {
  DoctorsHomePage,
  DoctorsSearchPage,
  DoctorSpecialitiesPage,
  DoctorConcernsPage,
  DoctorCheckupsPage,
  DoctorMatchPage,
  DoctorReportConsultPage,
  DoctorsListPage,
  DoctorsFilterPage,
  DoctorsSortPage,
  DoctorsNotifyPage,
  DoctorsEmergencyPage,
  DoctorProfilePage,
  DoctorClinicPage,
  DoctorReviewsPage,
  DoctorBookingPage,
  DoctorBookingConfirmedPage,
  DoctorReceiptPage,
  DoctorAllVisitsPage,
  MyDoctorsPage,
  MedicineRemindersPage,
  DoctorReschedulePage,
  DoctorCancelVisitPage,
  DoctorRateVisitPage,
} from './screens/doctors';
import { AdminPortal } from './screens/admin';
import AssetCheckScreen from './screens/debug/AssetCheckScreen';
import AboutMainScreen from './screens/about/AboutMainScreen';
import AboutSubpageScreen from './screens/about/AboutSubpageScreen';
import ProfileSubpageScreen from './screens/profile/ProfileSubpageScreen';
import dataService from './data/dataService';
import { SplashScreen, DetailPushTransition, GradientWipe } from './components/loading';
import PrescriptionFlowModal from './components/prescription/PrescriptionFlowModal';
import OldReportUploadModal from './components/upload/OldReportUploadModal';
import ReportStoryWalkthrough from './components/ReportStoryWalkthrough';
import HelpPill from './components/help/HelpPill';
import HelpSheet from './components/help/HelpSheet';
import ShareSheet from './components/share/ShareSheet';
import { OverlayProvider } from './state/OverlayContext';
import { LanguageProvider } from './context/LanguageContext';
import OverlayContainer from './components/overlay/OverlayContainer';
import FlowContextChip from './components/FlowContextChip';
import { CallToBookPill } from './screens/home/HomeModals';

function getScreenKey(screen: NavScreen): string {
  switch (screen.type) {
    case 'packageDetail':
    case 'testDetail':
    case 'doctorProfile':
      return `${screen.type}-${screen.id}`;
    case 'tileLanding':
    case 'allTests':
      return `${screen.type}-${screen.tileId || 'all'}`;
    case 'allConcerns':
      return `${screen.type}-${screen.initialTab || 'concerns'}`;
    case 'destination':
      return `${screen.type}-${screen.axis}-${screen.slug}`;
    case 'campaignPage':
      return `${screen.type}-${screen.slug}`;
    case 'verifiedReviewsPage':
      return `${screen.type}-${screen.itemId || 'all'}`;
    case 'orderDetail':
    case 'bookingConfirmedPage':
    case 'reschedulePage':
    case 'cancelBookingPage':
      return `${screen.type}-${screen.orderId}`;
    case 'doctorVisitDetail':
      return `${screen.type}-${screen.appointmentId}`;
    case 'recordDetail':
    case 'recordLabReport':
    case 'recordTrends':
    case 'prescriptionStatus':
      return `${screen.type}-${screen.recordId}`;
    case 'recordResultDetail':
      return `${screen.type}-${screen.recordId}-${screen.testName}`;
    case 'aboutSubpage':
      return `${screen.type}-${screen.subpage}-${screen.legalDoc || ''}`;
    case 'profileSubpage':
      return `${screen.type}-${screen.page}`;
    case 'reportsInvoicesPage':
      return `${screen.type}-${screen.initialTab || 'reports'}`;
    case 'sortPage':
      return `${screen.type}-${screen.target || 'care'}-${screen.segment || 'packages'}`;
    case 'selectMembersPage':
      return `${screen.type}-${screen.packageId || 'default'}`;
    case 'addAddressPage':
      return `${screen.type}-${screen.addressId || 'new'}`;
    case 'paymentProcessingPage':
      return `${screen.type}-${screen.amount}`;
    case 'systemPage':
      return `${screen.type}-${screen.pageId}-${screen.info || ''}`;
    case 'doctorsSpecialities':
      return `${screen.type}-${screen.initialSegment || 'specialities'}`;
    case 'doctorConcerns':
      return `${screen.type}-${screen.reasonId || 'all'}`;
    case 'doctorCheckups':
      return screen.type;
    case 'doctorsList':
      return `${screen.type}-${screen.initialSpecialty || 'all'}-${screen.initialLocality || 'all'}-${screen.initialConcern || 'none'}`;
    case 'doctorMatch':
      return `${screen.type}-${screen.initialMemberId || 'default'}-${screen.initialReportId || 'none'}-${screen.initialRegion || 'none'}`;
    case 'doctorsEmergency':
      return `${screen.type}-${screen.mode || 'emergency'}`;
    case 'doctorsNotifyMe':
      return `${screen.type}-${screen.initialTopic || 'default'}`;
    case 'doctorReportConsult':
      return `${screen.type}-${screen.initialReportId || 'picker'}`;
    case 'doctorClinic':
      return `${screen.type}-${screen.clinicId}`;
    case 'doctorReviews':
      return `${screen.type}-${screen.doctorId}`;
    case 'doctorBooking':
      return `${screen.type}-${screen.doctorId}-${screen.step}`;
    case 'doctorBookingConfirmed':
    case 'doctorReceipt':
    case 'doctorReschedule':
    case 'doctorCancelVisit':
    case 'doctorRateVisit':
      return `${screen.type}-${screen.appointmentId}`;
    case 'doctorVisits':
      return `${screen.type}-${screen.initialTab || 'upcoming'}`;
    case 'medicineReminders':
      return `${screen.type}-${screen.appointmentId || 'all'}`;
    case 'myDoctors':
      return screen.type;
    case 'adminPortal':
      return `${screen.type}-${screen.section || 'desk'}`;
    case 'blueprintPage':
      return `${screen.type}-${screen.pageId}`;
    default:
      return screen.type;
  }
}

function MainLayout() {
  const {
    language,
    activeTab,
    setActiveTab,
    currentNavScreen,
    pushNav,
    popNav,
    resetNav,
    clearFlowContext,
    updateCareListState,
    isUploadReportOpen,
    closeUploadReport,
    isReportStoryOpen,
    closeReportStory,
    openCart,
  } = useApp();

  const [launchStage, setLaunchStage] = useState<'language' | 'splash' | 'ready'>(() => {
    if (
      typeof window !== 'undefined' &&
      (window.location.pathname.toLowerCase().startsWith('/admin') ||
        window.location.hash.toLowerCase().startsWith('#/admin'))
    ) {
      return 'ready';
    }
    return 'language';
  });
  const [isGradientWiping, setIsGradientWiping] = useState(false);

  useEffect(() => {
    if (currentNavScreen?.type === 'adminPortal' && launchStage !== 'ready') {
      setLaunchStage('ready');
    }
  }, [currentNavScreen?.type, launchStage]);

  useEffect(() => {
    if (launchStage !== 'splash') return;
    const timer = setTimeout(() => {
      setLaunchStage('ready');
    }, 1400);
    return () => clearTimeout(timer);
  }, [launchStage]);

  const handleNavigateToCare = (options?: {
    type: 'tests' | 'packages' | 'doctors';
    categoryOrConcern?: string;
    packageId?: string;
    forTarget?: 'Everyone' | 'Women' | 'Men' | 'Kids' | 'Seniors';
  }) => {
    if (options?.type === 'doctors') {
      resetNav();
      setActiveTab('doctors');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (activeTab === 'home') {
      setIsGradientWiping(true);
    }
    resetNav();
    if (options) {
      updateCareListState({
        activeSegment: options.type,
        selectedGoal: options.categoryOrConcern || 'All',
        filterState: {
          category: options.categoryOrConcern || 'All',
          selectedCategories: [],
          forTarget: options.forTarget || 'Everyone',
          fasting: 'all',
          collectionMode: 'all',
          priceRange: 'all',
        },
      });
    }
    pushNav({ type: 'tileLanding', tileId: 'blood' });
    if (options?.packageId) {
      pushNav({ type: 'packageDetail', id: options.packageId });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToJourneys = () => {
    resetNav();
    setActiveTab('profile');
    pushNav({ type: 'bookingsPage' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToRecords = () => {
    resetNav();
    setActiveTab('myHealth');
    pushNav({ type: 'healthRecordsPage' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (launchStage === 'language') {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col items-center">
        <div className="w-full max-w-[480px] min-h-screen flex flex-col relative shadow-[0_0_50px_rgba(12,100,120,0.08)]">
          <LanguagePage isOnboarding onContinue={() => setLaunchStage('splash')} />
        </div>
      </div>
    );
  }

  if (launchStage === 'splash') {
    return <SplashScreen language={language} />;
  }

  if (currentNavScreen?.type === 'adminPortal') {
    return (
      <PageErrorBoundary resetKey="adminPortal" language={language} onGoHome={resetNav}>
        <AdminPortal
          initialSection={currentNavScreen.section}
          initialDoctorId={currentNavScreen.doctorId}
        />
      </PageErrorBoundary>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col items-center selection:bg-[#46DFB1]/30">
      {/* Mobile-first 390px design frame, max 480px centered */}
      <div className="w-full max-w-[480px] min-h-screen bg-[#F3F9F9] flex flex-col relative shadow-[0_0_50px_rgba(12,100,120,0.06)] overflow-x-clip">
        <OfflineBanner />

        {/* Root Top Header: Home, Doctors, Sathi and My Health own their headers; Profile renders global Header */}
        {!currentNavScreen && (
          <>
            {activeTab === 'profile' && (
              <Header
                onOpenCart={openCart}
                onOpenNotifications={() => pushNav({ type: 'notificationsPage' })}
                onSelectTab={(tab) => {
                  clearFlowContext();
                  resetNav();
                  setActiveTab(tab);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
            <FlowContextChip />
          </>
        )}

        {/* Keep Home mounted & cached across tab switches and pushed page transitions */}
        <div
          className={!currentNavScreen && activeTab === 'home' ? 'flex-1 w-full block' : 'hidden'}
          aria-hidden={Boolean(currentNavScreen || activeTab !== 'home')}
        >
          <PageErrorBoundary resetKey="home" language={language} onGoHome={resetNav}>
            <HomeScreen
              onNavigateToCare={handleNavigateToCare}
              onNavigateToJourneys={handleNavigateToJourneys}
              onNavigateToRecords={handleNavigateToRecords}
              onOpenNotifications={() => pushNav({ type: 'notificationsPage' })}
              onOpenPackageDetail={(pkg, section) =>
                pushNav({ type: 'packageDetail', id: pkg.id, initialSection: section })
              }
            />
          </PageErrorBoundary>
        </div>

        {/* Full-Page Pushed Routes */}
        {currentNavScreen ? (
          <main className="flex-1 w-full">
            <PageErrorBoundary
              resetKey={getScreenKey(currentNavScreen)}
              language={language}
              onGoHome={resetNav}
            >
              <DetailPushTransition screenKey={getScreenKey(currentNavScreen)}>
              {currentNavScreen.type === 'packageDetail' && (
                <PackageDetailScreen
                  packageItem={dataService.getPackageById(currentNavScreen.id)}
                  initialSection={currentNavScreen.initialSection}
                  onBack={popNav}
                  onOpenCart={openCart}
                  onSelectPackage={(pkg, section) =>
                    pushNav({ type: 'packageDetail', id: pkg.id, initialSection: section })
                  }
                  onSelectTest={(test) => pushNav({ type: 'testDetail', id: test.id })}
                />
              )}

              {currentNavScreen.type === 'testDetail' && (
                <TestDetailScreen
                  testItem={dataService.getTestById(currentNavScreen.id)}
                  onBack={popNav}
                  onOpenCart={openCart}
                  onSelectRelatedTest={(test) => pushNav({ type: 'testDetail', id: test.id })}
                  onSelectPackage={(pkg, section) =>
                    pushNav({ type: 'packageDetail', id: pkg.id, initialSection: section })
                  }
                />
              )}

              {currentNavScreen.type === 'doctorProfile' && (
                <DoctorProfilePage
                  id={currentNavScreen.id}
                  autoScrollToBooking={currentNavScreen.autoScrollToBooking}
                />
              )}

              {currentNavScreen.type === 'comparePackages' && (
                <PackageCompareScreen
                  packageIds={currentNavScreen.packageIds}
                  onBack={popNav}
                  onOpenCart={openCart}
                  onSelectPackage={(pkg) => pushNav({ type: 'packageDetail', id: pkg.id })}
                />
              )}

              {currentNavScreen.type === 'tileLanding' && (
                <TileLandingScreen
                  tileId={currentNavScreen.tileId}
                  onBack={popNav}
                  onOpenCart={openCart}
                />
              )}

              {currentNavScreen.type === 'destination' && (
                <DestinationScreen
                  axis={currentNavScreen.axis}
                  slug={currentNavScreen.slug}
                  onBack={popNav}
                  onOpenCart={openCart}
                />
              )}

              {currentNavScreen.type === 'allConcerns' && (
                <AllConcernsScreen
                  initialTab={currentNavScreen.initialTab}
                  onBack={popNav}
                  onOpenCart={openCart}
                />
              )}

              {currentNavScreen.type === 'allTests' && (
                <AllTestsScreen
                  tileId={currentNavScreen.tileId}
                  onBack={popNav}
                  onOpenCart={openCart}
                />
              )}

              {currentNavScreen.type === 'allergyLanding' && (
                <AllergyLandingScreen onBack={popNav} onOpenCart={openCart} />
              )}

              {currentNavScreen.type === 'makeYourOwnPackage' && (
                <MakeYourOwnPackagePage />
              )}

              {currentNavScreen.type === 'homeCollectionLanding' && (
                <HomeCollectionLandingPage />
              )}

              {currentNavScreen.type === 'campaignPage' && (
                <CampaignPage slug={currentNavScreen.slug} />
              )}

              {currentNavScreen.type === 'verifiedReviewsPage' && (
                <VerifiedReviewsPage
                  itemId={currentNavScreen.itemId}
                  itemType={currentNavScreen.itemType}
                  itemName={currentNavScreen.itemName}
                />
              )}

              {currentNavScreen.type === 'bookingsPage' && (
                <div className="min-h-screen bg-[#F3F9F9] flex flex-col">
                  <PageHeader
                    variant="plain"
                    title={language === 'hi' ? 'मेरी बुकिंग' : 'My Bookings'}
                    onBack={popNav}
                  />
                  <JourneysScreen
                    onNavigateToRecords={() => pushNav({ type: 'recordDetail', recordId: 'rec-1' })}
                    onNavigateToCare={() => handleNavigateToCare({ type: 'tests' })}
                  />
                </div>
              )}

              {currentNavScreen.type === 'healthRecordsPage' && (
                <div className="min-h-screen bg-[#F3F9F9] flex flex-col">
                  <PageHeader
                    variant="plain"
                    title={language === 'hi' ? 'हेल्थ रिकॉर्ड्स' : 'Health Records'}
                    onBack={popNav}
                  />
                  <RecordsScreen onNavigateToCare={handleNavigateToCare} />
                </div>
              )}

              {currentNavScreen.type === 'reportsInvoicesPage' && (
                <ReportsInvoicesPage initialTab={currentNavScreen.initialTab} />
              )}

              {currentNavScreen.type === 'cartPage' && <CartPage />}
              {currentNavScreen.type === 'notificationsPage' && <NotificationsPage />}
              {currentNavScreen.type === 'searchPage' && (
                <SearchPage initialQuery={currentNavScreen.initialQuery} />
              )}
              {currentNavScreen.type === 'filterPage' && <FilterPage />}
              {currentNavScreen.type === 'sortPage' && (
                <SortPage
                  segment={currentNavScreen.segment}
                  target={currentNavScreen.target}
                />
              )}
              {currentNavScreen.type === 'selectMembersPage' && (
                <SelectMembersPage packageId={currentNavScreen.packageId} />
              )}
              {currentNavScreen.type === 'couponsPage' && <CouponsPage />}
              {currentNavScreen.type === 'reportTimesPage' && <ReportTimesPage />}
              {currentNavScreen.type === 'selectAddressPage' && <SelectAddressPage />}
              {currentNavScreen.type === 'addAddressPage' && (
                <AddEditAddressPage addressId={currentNavScreen.addressId} />
              )}
              {currentNavScreen.type === 'selectSlotPage' && <SelectSlotPage />}
              {currentNavScreen.type === 'reviewPayPage' && <ReviewPayPage />}
              {currentNavScreen.type === 'paymentProcessingPage' && (
                <PaymentProcessingPage amount={currentNavScreen.amount} />
              )}
              {currentNavScreen.type === 'paymentFailedPage' && (
                <PaymentFailedPage reason={currentNavScreen.reason} />
              )}
              {currentNavScreen.type === 'bookingConfirmedPage' && (
                <BookingConfirmedPage orderId={currentNavScreen.orderId} />
              )}
              {currentNavScreen.type === 'reschedulePage' && (
                <ReschedulePage orderId={currentNavScreen.orderId} />
              )}
              {currentNavScreen.type === 'cancelBookingPage' && (
                <CancelBookingPage orderId={currentNavScreen.orderId} />
              )}
              {currentNavScreen.type === 'prescriptionFlow' && (
                <PrescriptionFlowModal
                  isOpen={true}
                  asPage
                  onClose={popNav}
                  onNavigateToJourneys={handleNavigateToJourneys}
                />
              )}
              {currentNavScreen.type === 'locationPage' && <LocationPage />}
              {currentNavScreen.type === 'firstProfilePage' && <FirstProfilePage />}
              {currentNavScreen.type === 'languagePage' && <LanguagePage />}
              {currentNavScreen.type === 'walletPage' && <WalletPage />}
              {currentNavScreen.type === 'settingsPage' && <SettingsPage />}
              {currentNavScreen.type === 'callbackPage' && (
                <RequestCallbackScreen
                  onBack={popNav}
                  initialTopic={currentNavScreen.initialTopic}
                />
              )}
              {currentNavScreen.type === 'systemPage' && (
                <SystemStatePages
                  pageId={currentNavScreen.pageId}
                  info={currentNavScreen.info}
                />
              )}
              {currentNavScreen.type === 'doctorsHome' && (
                <DoctorsHomePage onBack={popNav} />
              )}
              {currentNavScreen.type === 'doctorsSearch' && (
                <DoctorsSearchPage initialQuery={currentNavScreen.initialQuery} />
              )}
              {currentNavScreen.type === 'doctorsSpecialities' && (
                <DoctorSpecialitiesPage initialSegment={currentNavScreen.initialSegment} />
              )}
              {currentNavScreen.type === 'doctorConcerns' && (
                <DoctorConcernsPage
                  reasonId={currentNavScreen.reasonId}
                  title={currentNavScreen.title}
                />
              )}
              {currentNavScreen.type === 'doctorCheckups' && (
                <DoctorCheckupsPage />
              )}
              {currentNavScreen.type === 'doctorMatch' && (
                <DoctorMatchPage
                  initialMemberId={currentNavScreen.initialMemberId}
                  initialReportId={currentNavScreen.initialReportId}
                  initialConcern={currentNavScreen.initialConcern}
                  initialRegion={currentNavScreen.initialRegion}
                />
              )}
              {currentNavScreen.type === 'doctorsList' && (
                <DoctorsListPage
                  initialSpecialty={currentNavScreen.initialSpecialty}
                  initialLocality={currentNavScreen.initialLocality}
                  initialConcern={currentNavScreen.initialConcern}
                />
              )}
              {currentNavScreen.type === 'doctorsFilters' && (
                <DoctorsFilterPage />
              )}
              {currentNavScreen.type === 'doctorsSort' && (
                <DoctorsSortPage />
              )}
              {currentNavScreen.type === 'doctorsNotifyMe' && (
                <DoctorsNotifyPage initialTopic={currentNavScreen.initialTopic} />
              )}
              {currentNavScreen.type === 'doctorsEmergency' && (
                <DoctorsEmergencyPage mode={currentNavScreen.mode} />
              )}
              {currentNavScreen.type === 'doctorReportConsult' && (
                <DoctorReportConsultPage initialReportId={currentNavScreen.initialReportId} />
              )}
              {currentNavScreen.type === 'doctorClinic' && (
                <DoctorClinicPage
                  clinicId={currentNavScreen.clinicId}
                  doctorId={currentNavScreen.doctorId}
                />
              )}
              {currentNavScreen.type === 'doctorReviews' && (
                <DoctorReviewsPage doctorId={currentNavScreen.doctorId} />
              )}
              {currentNavScreen.type === 'doctorBooking' && (
                <DoctorBookingPage
                  doctorId={currentNavScreen.doctorId}
                  step={currentNavScreen.step}
                  initialSlotId={currentNavScreen.initialSlotId}
                  initialDateISO={currentNavScreen.initialDateISO}
                />
              )}
              {currentNavScreen.type === 'doctorBookingConfirmed' && (
                <DoctorBookingConfirmedPage
                  appointmentId={currentNavScreen.appointmentId}
                />
              )}
              {currentNavScreen.type === 'doctorReceipt' && (
                <DoctorReceiptPage
                  appointmentId={currentNavScreen.appointmentId}
                />
              )}
              {currentNavScreen.type === 'doctorVisits' && (
                <DoctorAllVisitsPage initialTab={currentNavScreen.initialTab} />
              )}
              {currentNavScreen.type === 'myDoctors' && <MyDoctorsPage />}
              {currentNavScreen.type === 'medicineReminders' && (
                <MedicineRemindersPage appointmentId={currentNavScreen.appointmentId} />
              )}
              {currentNavScreen.type === 'doctorReschedule' && (
                <DoctorReschedulePage appointmentId={currentNavScreen.appointmentId} />
              )}
              {currentNavScreen.type === 'doctorCancelVisit' && (
                <DoctorCancelVisitPage appointmentId={currentNavScreen.appointmentId} />
              )}
              {currentNavScreen.type === 'doctorRateVisit' && (
                <DoctorRateVisitPage appointmentId={currentNavScreen.appointmentId} />
              )}
              {currentNavScreen.type === 'blueprintPage' && (
                <BlueprintPlaceholderScreen pageId={currentNavScreen.pageId} />
              )}

              {currentNavScreen.type === 'assetCheck' && (
                <AssetCheckScreen onBack={popNav} />
              )}

              {currentNavScreen.type === 'aboutBrand' && (
                <AboutMainScreen
                  onBack={popNav}
                  onOpenSubpage={(subpage, legalDoc) =>
                    pushNav({ type: 'aboutSubpage', subpage, legalDoc })
                  }
                />
              )}

              {currentNavScreen.type === 'aboutSubpage' && (
                <AboutSubpageScreen
                  subpage={currentNavScreen.subpage}
                  initialLegalDoc={currentNavScreen.legalDoc}
                  onBack={popNav}
                  onNavigateToSubpage={(subpage, legalDoc) =>
                    pushNav({ type: 'aboutSubpage', subpage, legalDoc })
                  }
                />
              )}

              {currentNavScreen.type === 'profileSubpage' && (
                <ProfileSubpageScreen
                  page={currentNavScreen.page}
                  onBack={popNav}
                  onNavigateToCare={handleNavigateToCare}
                  onNavigateToJourneys={handleNavigateToJourneys}
                  onNavigateToRecords={handleNavigateToRecords}
                />
              )}

              {currentNavScreen.type === 'recordDetail' && (
                <RecordDetailScreen
                  recordId={currentNavScreen.recordId}
                  onBack={popNav}
                  onNavigateToCare={handleNavigateToCare}
                />
              )}

              {currentNavScreen.type === 'doctorVisitDetail' && (
                <DoctorVisitDetailScreen
                  appointmentId={currentNavScreen.appointmentId}
                  onBack={popNav}
                  onNavigateToCare={handleNavigateToCare}
                />
              )}

              {currentNavScreen.type === 'recordLabReport' && (
                <RecordLabReportScreen
                  recordId={currentNavScreen.recordId}
                  onBack={popNav}
                  onNavigateToJourneys={handleNavigateToJourneys}
                />
              )}

              {currentNavScreen.type === 'recordTrends' && (
                <RecordTrendsScreen
                  recordId={currentNavScreen.recordId}
                  initialParam={currentNavScreen.parameter}
                  onBack={popNav}
                />
              )}

              {currentNavScreen.type === 'recordResultDetail' && (
                <RecordResultDetailScreen
                  recordId={currentNavScreen.recordId}
                  testName={currentNavScreen.testName}
                  onBack={popNav}
                  onNavigateToCare={handleNavigateToCare}
                />
              )}

              {currentNavScreen.type === 'prescriptionStatus' && (
                <PrescriptionStatusScreen
                  recordId={currentNavScreen.recordId}
                  focusSection={currentNavScreen.focusSection}
                  onBack={popNav}
                />
              )}

              {currentNavScreen.type === 'orderDetail' && (
                <OrderDetailScreen
                  orderId={currentNavScreen.orderId}
                  onBack={popNav}
                  onNavigateToCare={handleNavigateToCare}
                />
              )}
              </DetailPushTransition>
            </PageErrorBoundary>
          </main>
        ) : activeTab !== 'home' ? (
          /* Root Tab Screens (Home stays mounted above) */
          <main className="flex-1 w-full">
            {activeTab === 'doctors' && (
              <DoctorsHomePage isRootTab />
            )}
            {activeTab === 'sathi' && (
              <BlueprintPlaceholderScreen pageId="SA1" isRootTab />
            )}
            {activeTab === 'myHealth' && <MyHealthScreen />}
            {activeTab === 'profile' && (
              <ProfileScreen
                onNavigateToCare={() => handleNavigateToCare({ type: 'doctors' })}
                onNavigateToJourneys={handleNavigateToJourneys}
              />
            )}
          </main>
        ) : null}

        {/* Help Floating Pill (Bookings / Order Detail) */}
        <HelpPill />

        {/* Call to Book Floating Pill */}
        <CallToBookPill />

        {/* 5-Tab Floating Bottom Navigation */}
        <BottomNav
          activeTab={activeTab}
          isSlim={!!currentNavScreen}
          onSelectTab={(tab) => {
            clearFlowContext();
            if (currentNavScreen) {
              resetNav();
              if (activeTab !== tab) {
                setActiveTab(tab);
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else if (activeTab === tab) {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        />

        {/* Old Report Upload Flow */}
        <OldReportUploadModal
          isOpen={isUploadReportOpen}
          onClose={closeUploadReport}
          onSaved={handleNavigateToRecords}
        />

        {/* Report Story Walkthrough (P8) */}
        <ReportStoryWalkthrough
          isOpen={isReportStoryOpen}
          onClose={closeReportStory}
          onBookTest={() => {
            closeReportStory();
            handleNavigateToCare({ type: 'tests' });
          }}
        />

        {/* Route Transition Wipe */}
        <GradientWipe
          isVisible={isGradientWiping}
          onAnimationComplete={() => setIsGradientWiping(false)}
        />

        {/* Lightweight Support & Share Layers */}
        <HelpSheet />
        <ShareSheet />

        {/* Toasts, Permission Primers & One-Line Confirmations */}
        <OverlayContainer />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <LanguageProvider>
        <OverlayProvider>
          <MainLayout />
        </OverlayProvider>
      </LanguageProvider>
    </AppProvider>
  );
}
