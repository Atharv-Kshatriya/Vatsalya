import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import {
  Baby,
  Stethoscope,
  Search,
  Filter,
  CheckCircle,
  AlertTriangle,
  Clock,
  Plus,
  PhoneCall,
  Activity,
  Heart,
  ChevronRight,
  X,
  FileText,
  MapPin,
} from 'lucide-react';

interface PartnerCase {
  id: string;
  caseCode: string;
  ageYears: number;
  homeLanguage: string;
  village: string;
  clusterWorkplace: string;
  taluka: string;
  district: string;
  nutritionStatus: 'Normal' | 'MAM' | 'SAM';
  immunizationStatus: 'Up to Date' | 'Due for Catch-up' | 'Unknown';
  anganwadiStatus: 'Enrolled in Rations' | 'Preschool Linked' | 'Pending Intake';
  medicalStatus: 'No Urgent Needs' | 'Pediatric Exam Due' | 'Doctor Consult Completed' | 'Critical Follow-up';
  lastServiceDate: string;
  notes: string;
}

export const PartnerDashboardPage: React.FC = () => {
  const { i18n } = useTranslation();

  // Active Partner Profile (from registration or demo defaults)
  const [partnerProfile, setPartnerProfile] = useState<{
    name: string;
    type: 'anganwadi' | 'hospital' | 'ngo';
    code: string;
    village: string;
    taluka: string;
    district: string;
  }>({
    name: 'Koregaon Shivar Anganwadi Center 1',
    type: 'anganwadi',
    code: 'AWC-SOL-4209',
    village: 'Koregaon Shivar',
    taluka: 'Pandharpur',
    district: 'Solapur',
  });

  useEffect(() => {
    const saved = localStorage.getItem('vatsalya_active_partner');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPartnerProfile(parsed);
        if (parsed.type) {
          setViewMode(parsed.type === 'hospital' ? 'hospital' : 'anganwadi');
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // View Mode: Anganwadi vs Hospital vs All
  const [viewMode, setViewMode] = useState<'anganwadi' | 'hospital' | 'all'>('anganwadi');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNutrition, setSelectedNutrition] = useState<'all' | 'Normal' | 'MAM' | 'SAM'>('all');
  const [selectedTaluka, setSelectedTaluka] = useState('all');

  // Sample Real-world Migrant Cases across Maharashtra sugarcane and kiln corridors
  const [cases, setCases] = useState<PartnerCase[]>([
    {
      id: 'CAS-101',
      caseCode: '9F2A1C',
      ageYears: 4,
      homeLanguage: 'Marathi',
      village: 'Koregaon Shivar',
      clusterWorkplace: 'Vithal Sugar Factory Shivar',
      taluka: 'Pandharpur',
      district: 'Solapur',
      nutritionStatus: 'MAM',
      immunizationStatus: 'Due for Catch-up',
      anganwadiStatus: 'Enrolled in Rations',
      medicalStatus: 'Pediatric Exam Due',
      lastServiceDate: '2 days ago',
      notes: 'Weight 11.2 kg. Moderate acute malnutrition flagged by field volunteer. Needs weekly egg/banana supplement and Vitamin A.',
    },
    {
      id: 'CAS-102',
      caseCode: '4E8B7D',
      ageYears: 2,
      homeLanguage: 'Marathi',
      village: 'Bhadalwadi',
      clusterWorkplace: 'Bhadalwadi Brick Kiln 3',
      taluka: 'Daund',
      district: 'Pune',
      nutritionStatus: 'SAM',
      immunizationStatus: 'Due for Catch-up',
      anganwadiStatus: 'Pending Intake',
      medicalStatus: 'Critical Follow-up',
      lastServiceDate: 'Yesterday',
      notes: 'MUAC measurement in red zone (11.0 cm). Referred to Taluka Hospital Nutrition Rehabilitation Center (NRC).',
    },
    {
      id: 'CAS-103',
      caseCode: '7C3D9E',
      ageYears: 5,
      homeLanguage: 'Hindi',
      village: 'Ghodegaon Vasti',
      clusterWorkplace: 'Migrant Harvest Settlement',
      taluka: 'Nevasa',
      district: 'Ahmednagar',
      nutritionStatus: 'Normal',
      immunizationStatus: 'Up to Date',
      anganwadiStatus: 'Preschool Linked',
      medicalStatus: 'No Urgent Needs',
      lastServiceDate: '5 days ago',
      notes: 'Healthy child. Attending volunteer learning pod daily. Received take-home dry ration pack.',
    },
    {
      id: 'CAS-104',
      caseCode: '2A5F8B',
      ageYears: 3,
      homeLanguage: 'Marathi',
      village: 'Koregaon Shivar',
      clusterWorkplace: 'Koregaon Canal Camp',
      taluka: 'Pandharpur',
      district: 'Solapur',
      nutritionStatus: 'MAM',
      immunizationStatus: 'Up to Date',
      anganwadiStatus: 'Enrolled in Rations',
      medicalStatus: 'Doctor Consult Completed',
      lastServiceDate: '1 week ago',
      notes: 'Deworming tablet given. Dr. Patil prescribed Iron and Folic Acid syrup. Next weight check in 14 days.',
    },
    {
      id: 'CAS-105',
      caseCode: '8B1C4E',
      ageYears: 1,
      homeLanguage: 'Banjara / Marathi',
      village: 'Ghodegaon Vasti',
      clusterWorkplace: 'Sugarcane Harvester Toli',
      taluka: 'Nevasa',
      district: 'Ahmednagar',
      nutritionStatus: 'SAM',
      immunizationStatus: 'Due for Catch-up',
      anganwadiStatus: 'Pending Intake',
      medicalStatus: 'Critical Follow-up',
      lastServiceDate: 'Today',
      notes: 'Persistent fever and low weight. Medical Officer visit urgently requested.',
    },
    {
      id: 'CAS-106',
      caseCode: '5D9A2F',
      ageYears: 5,
      homeLanguage: 'Marathi',
      village: 'Bhadalwadi',
      clusterWorkplace: 'Bhadalwadi Karkhana Mat',
      taluka: 'Daund',
      district: 'Pune',
      nutritionStatus: 'Normal',
      immunizationStatus: 'Up to Date',
      anganwadiStatus: 'Preschool Linked',
      medicalStatus: 'No Urgent Needs',
      lastServiceDate: '3 days ago',
      notes: 'Participating in daily VATSALYA foundational learning sessions.',
    },
  ]);

  // Modal State for Logging a Service / Clinical Intake
  const [selectedCaseForLog, setSelectedCaseForLog] = useState<PartnerCase | null>(null);
  const [logServiceType, setLogServiceType] = useState('Take-Home Rations (THR) Provided');
  const [logNotes, setLogNotes] = useState('');
  const [logUpdatedNutrition, setLogUpdatedNutrition] = useState<'Normal' | 'MAM' | 'SAM'>('Normal');

  // Modal State for Inbound Intake
  const [isInboundModalOpen, setIsInboundModalOpen] = useState(false);
  const [newInboundData, setNewInboundData] = useState({
    village: 'Koregaon Shivar',
    ageYears: 3,
    homeLanguage: 'Marathi',
    nutritionEstimate: 'Normal' as 'Normal' | 'MAM' | 'SAM',
    intakeReason: 'Arrived with migrant parents at local brick kiln',
  });

  const handleOpenLogModal = (c: PartnerCase) => {
    setSelectedCaseForLog(c);
    setLogUpdatedNutrition(c.nutritionStatus);
    setLogNotes(c.notes);
    if (viewMode === 'hospital') {
      setLogServiceType('Pediatric Examination & Medicine Prescribed');
    } else {
      setLogServiceType('Take-Home Rations (THR) & Vitamin Pack Given');
    }
  };

  const handleSaveServiceLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCaseForLog) return;

    setCases((prev) =>
      prev.map((c) =>
        c.id === selectedCaseForLog.id
          ? {
              ...c,
              nutritionStatus: logUpdatedNutrition,
              lastServiceDate: 'Just now',
              notes: `${logServiceType} - ${logNotes} (Logged by ${partnerProfile.name})`,
              medicalStatus:
                viewMode === 'hospital'
                  ? 'Doctor Consult Completed'
                  : c.medicalStatus,
              anganwadiStatus:
                viewMode === 'anganwadi'
                  ? 'Enrolled in Rations'
                  : c.anganwadiStatus,
            }
          : c
      )
    );

    setSelectedCaseForLog(null);
  };

  const handleCreateInboundChild = (e: React.FormEvent) => {
    e.preventDefault();
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newCase: PartnerCase = {
      id: `CAS-${Math.floor(200 + Math.random() * 800)}`,
      caseCode: randomHex,
      ageYears: Number(newInboundData.ageYears),
      homeLanguage: newInboundData.homeLanguage,
      village: newInboundData.village,
      clusterWorkplace: 'Local Migrant Settlement',
      taluka: partnerProfile.taluka,
      district: partnerProfile.district,
      nutritionStatus: newInboundData.nutritionEstimate,
      immunizationStatus: 'Due for Catch-up',
      anganwadiStatus: 'Enrolled in Rations',
      medicalStatus: newInboundData.nutritionEstimate === 'SAM' ? 'Critical Follow-up' : 'Pediatric Exam Due',
      lastServiceDate: 'Today',
      notes: `Inbound child registered directly by ${partnerProfile.name}. ${newInboundData.intakeReason}`,
    };

    setCases([newCase, ...cases]);
    setIsInboundModalOpen(false);
  };

  // Filtered Cases
  const filteredCases = cases.filter((c) => {
    // Search query matches Case Code or Village or Notes
    const matchesSearch =
      searchQuery === '' ||
      c.caseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.village.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.notes.toLowerCase().includes(searchQuery.toLowerCase());

    // Nutrition filter
    const matchesNutrition = selectedNutrition === 'all' || c.nutritionStatus === selectedNutrition;

    // Taluka filter
    const matchesTaluka = selectedTaluka === 'all' || c.taluka === selectedTaluka;

    // View mode filters
    if (viewMode === 'anganwadi') {
      return matchesSearch && matchesNutrition && matchesTaluka;
    } else if (viewMode === 'hospital') {
      // Focus on cases requiring clinical triage, SAM/MAM, or doctor exam
      return matchesSearch && matchesNutrition && matchesTaluka;
    }

    return matchesSearch && matchesNutrition && matchesTaluka;
  });

  // Summary Metrics
  const totalCases = cases.length;
  const samCount = cases.filter((c) => c.nutritionStatus === 'SAM').length;
  const mamCount = cases.filter((c) => c.nutritionStatus === 'MAM').length;
  const immunizationDue = cases.filter((c) => c.immunizationStatus === 'Due for Catch-up').length;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 w-full max-w-[var(--container)] mx-auto px-4 sm:px-6 lg:px-[clamp(16px,4.5vw,72px)] py-8 lg:py-12">
        {/* Top Emergency Strip for Child Safety */}
        <div className="mb-6 p-4 rounded-2xl bg-[var(--tint-peach)] border border-[var(--color-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-[var(--color-primary-deep)] font-semibold">
            <PhoneCall className="w-4 h-4 text-[var(--color-primary)] flex-shrink-0" />
            <span>
              {i18n.language === 'mr'
                ? 'बाल सुरक्षा तातडीची मदत: तत्काळ चाइल्डलाइन १०९८ किंवा पोलीस ११२ वर संपर्क साधा'
                : 'Child Safety Priority Protocol: Immediate assistance via Childline 1098 or Police 112'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="tel:1098"
              className="px-3 py-1 rounded-full bg-[var(--color-primary-deep)] text-white font-bold hover:bg-[var(--color-primary)] transition-colors"
            >
              Call 1098
            </a>
            <a
              href="tel:112"
              className="px-3 py-1 rounded-full bg-red-600 text-white font-bold hover:bg-red-700 transition-colors"
            >
              Emergency 112
            </a>
          </div>
        </div>

        {/* Facility Header & Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)] mb-1">
              <span className="font-semibold text-[var(--color-primary)] font-mono">{partnerProfile.code}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {partnerProfile.village}, {partnerProfile.taluka}, {partnerProfile.district}
              </span>
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)] flex items-center gap-2">
              <span>{partnerProfile.name}</span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--tint-mint)] text-[var(--color-primary)] font-sans font-semibold">
                {i18n.language === 'mr' ? 'प्रमाणित केंद्र' : 'Verified Facility'}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)] mt-1">
              {i18n.language === 'mr'
                ? 'स्थलांतरित बालकांच्या पोषण व आरोग्य स्थितीची अद्ययावत नोंदणी व देखरेख'
                : 'Real-time case tracker for child nutrition, immunization catch-up, and medical care in this cluster.'}
            </p>
          </div>

          {/* Action Group: Mode Switcher & New Intake */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Perspective View Switcher */}
            <div className="p-1 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs flex items-center text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('anganwadi')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-all ${
                  viewMode === 'anganwadi'
                    ? 'bg-[var(--color-primary)] text-white shadow-xs'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                <Baby className="w-4 h-4" />
                <span>{i18n.language === 'mr' ? 'अंगणवाडी (पोषण)' : 'Anganwadi View'}</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('hospital')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-all ${
                  viewMode === 'hospital'
                    ? 'bg-[var(--color-info)] text-white shadow-xs'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                <Stethoscope className="w-4 h-4" />
                <span>{i18n.language === 'mr' ? 'रुग्णालय (वैद्यकीय)' : 'Hospital & PHC View'}</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`px-3 py-2 rounded-xl transition-all ${
                  viewMode === 'all'
                    ? 'bg-gray-800 text-white shadow-xs'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                <span>{i18n.language === 'mr' ? 'सर्व केसेस' : 'All Cases'}</span>
              </button>
            </div>

            {/* Inbound Registration Button */}
            <button
              onClick={() => setIsInboundModalOpen(true)}
              className="px-4 py-2.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{i18n.language === 'mr' ? 'नवीन स्थलांतरित बालक नोंदवा' : 'Inbound Child Intake'}</span>
            </button>
          </div>
        </div>

        {/* Metrics Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {/* Card 1: Active Cases */}
          <div className="p-5 rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs space-y-1">
            <span className="text-xs font-semibold text-[var(--color-text-muted)] flex items-center justify-between">
              <span>{i18n.language === 'mr' ? 'सक्रिय बालके (परिसर)' : 'Total Active Cases'}</span>
              <Activity className="w-4 h-4 text-[var(--color-primary)]" />
            </span>
            <p className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)]">
              {totalCases}
            </p>
            <p className="text-[11px] text-[var(--color-text-muted)]">
              {i18n.language === 'mr' ? 'सध्याच्या ऊसतोड व वीटभट्टी वस्तीत' : 'In local seasonal settlements'}
            </p>
          </div>

          {/* Card 2: Severe Malnutrition (SAM) */}
          <div className="p-5 rounded-[22px] bg-red-50/70 border border-red-200/80 shadow-xs space-y-1">
            <span className="text-xs font-semibold text-red-700 flex items-center justify-between">
              <span>{i18n.language === 'mr' ? 'तीव्र कुपोषित (SAM)' : 'Severe Malnutrition (SAM)'}</span>
              <AlertTriangle className="w-4 h-4 text-red-600" />
            </span>
            <p className="font-display font-bold text-2xl sm:text-3xl text-red-800">
              {samCount}
            </p>
            <p className="text-[11px] text-red-600 font-medium">
              {i18n.language === 'mr' ? 'तात्काळ NRC / पोषण उपचार हवेत' : 'Requires immediate medical NRC intake'}
            </p>
          </div>

          {/* Card 3: Moderate Malnutrition (MAM) */}
          <div className="p-5 rounded-[22px] bg-amber-50/70 border border-amber-200/80 shadow-xs space-y-1">
            <span className="text-xs font-semibold text-amber-800 flex items-center justify-between">
              <span>{i18n.language === 'mr' ? 'मध्यम कुपोषित (MAM)' : 'Moderate (MAM) Watchlist'}</span>
              <Heart className="w-4 h-4 text-amber-600" />
            </span>
            <p className="font-display font-bold text-2xl sm:text-3xl text-amber-900">
              {mamCount}
            </p>
            <p className="text-[11px] text-amber-700 font-medium">
              {i18n.language === 'mr' ? 'अंगणवाडी पूरक आहार (THR)' : 'On supplementary take-home nutrition'}
            </p>
          </div>

          {/* Card 4: Immunization Catch-up */}
          <div className="p-5 rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs space-y-1">
            <span className="text-xs font-semibold text-[var(--color-text-muted)] flex items-center justify-between">
              <span>{i18n.language === 'mr' ? 'लसीकरण बाकी' : 'Immunization Due'}</span>
              <Clock className="w-4 h-4 text-[var(--color-info)]" />
            </span>
            <p className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-info)]">
              {immunizationDue}
            </p>
            <p className="text-[11px] text-[var(--color-text-muted)]">
              {i18n.language === 'mr' ? 'PHC सत्रामध्ये लसीकरण करावे' : 'Due for PHC catch-up vaccination'}
            </p>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-[var(--color-surface)] p-4 sm:p-5 rounded-[24px] border border-[var(--color-border)] shadow-xs mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search by Case Code */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[var(--color-text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                i18n.language === 'mr'
                  ? 'केस कोड किंवा गाव शोधा (उदा. 9F2A1C)...'
                  : 'Search by Case Code (e.g. 9F2A1C) or village...'
              }
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/40 focus:bg-white text-xs sm:text-sm"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)] font-medium">
              <Filter className="w-3.5 h-3.5" />
              <span>Nutrition:</span>
            </div>
            <select
              value={selectedNutrition}
              onChange={(e) => setSelectedNutrition(e.target.value as typeof selectedNutrition)}
              className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text)]"
            >
              <option value="all">All Tiers</option>
              <option value="SAM">SAM (Severe - Red)</option>
              <option value="MAM">MAM (Moderate - Amber)</option>
              <option value="Normal">Normal (Healthy - Green)</option>
            </select>

            <select
              value={selectedTaluka}
              onChange={(e) => setSelectedTaluka(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text)]"
            >
              <option value="all">All Talukas</option>
              <option value="Pandharpur">Pandharpur (पंढरपूर)</option>
              <option value="Daund">Daund (दौंड)</option>
              <option value="Nevasa">Nevasa (नेवासा)</option>
            </select>
          </div>
        </div>

        {/* Case Roster Table */}
        <div className="bg-[var(--color-surface)] rounded-[26px] border border-[var(--color-border)] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--color-border)]/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--color-primary)]" />
              <h2 className="font-display font-bold text-base text-[var(--color-primary-deep)]">
                {viewMode === 'anganwadi'
                  ? (i18n.language === 'mr' ? 'अंगणवाडी पोषण व बाल संगोपन यादी' : 'Anganwadi Nutrition & Preschool Roster')
                  : viewMode === 'hospital'
                  ? (i18n.language === 'mr' ? 'प्राथमिक आरोग्य केंद्र व रुग्णालय वैद्यकीय यादी' : 'PHC & Hospital Clinical Triage Roster')
                  : (i18n.language === 'mr' ? 'सर्व बालके केस यादी' : 'Comprehensive Cluster Cases')}
              </h2>
            </div>

            <span className="text-xs font-semibold text-[var(--color-text-muted)]">
              Showing {filteredCases.length} of {totalCases} cases
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[var(--color-bg)]/80 text-[var(--color-text-muted)] font-semibold border-b border-[var(--color-border)]">
                <tr>
                  <th className="py-3.5 px-4 font-mono">Case Code</th>
                  <th className="py-3.5 px-4">Age &amp; Language</th>
                  <th className="py-3.5 px-4">Location / Settlement</th>
                  <th className="py-3.5 px-4">Nutrition Grade</th>
                  <th className="py-3.5 px-4">
                    {viewMode === 'hospital' ? 'Clinical Action' : 'Anganwadi Linkage'}
                  </th>
                  <th className="py-3.5 px-4">Latest Notes</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]/60">
                {filteredCases.map((c) => (
                  <tr key={c.id} className="hover:bg-[var(--color-bg)]/40 transition-colors">
                    {/* Case Code */}
                    <td className="py-4 px-4 font-mono font-bold text-sm text-[var(--color-primary-deep)]">
                      <span className="px-2 py-1 rounded bg-[var(--tint-mint)] text-[var(--color-primary)]">
                        {c.caseCode}
                      </span>
                    </td>

                    {/* Age & Home Language */}
                    <td className="py-4 px-4">
                      <span className="font-semibold text-[var(--color-text)]">{c.ageYears} yrs</span>
                      <span className="text-xs text-[var(--color-text-muted)] block">{c.homeLanguage}</span>
                    </td>

                    {/* Location */}
                    <td className="py-4 px-4">
                      <p className="font-medium text-[var(--color-text)]">{c.village}</p>
                      <p className="text-[11px] text-[var(--color-text-muted)] truncate max-w-[150px]">
                        {c.clusterWorkplace}
                      </p>
                    </td>

                    {/* Nutrition Grade */}
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          c.nutritionStatus === 'SAM'
                            ? 'bg-red-100 text-red-800 border border-red-300'
                            : c.nutritionStatus === 'MAM'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}
                      >
                        {c.nutritionStatus === 'SAM' && <AlertTriangle className="w-3 h-3 text-red-600" />}
                        {c.nutritionStatus === 'MAM' && <Activity className="w-3 h-3 text-amber-600" />}
                        {c.nutritionStatus === 'Normal' && <CheckCircle className="w-3 h-3 text-emerald-600" />}
                        <span>{c.nutritionStatus}</span>
                      </span>
                    </td>

                    {/* Anganwadi / Hospital Linkage */}
                    <td className="py-4 px-4">
                      {viewMode === 'hospital' ? (
                        <div>
                          <p className="font-semibold text-[var(--color-text)]">{c.medicalStatus}</p>
                          <p className="text-[11px] text-[var(--color-text-muted)]">
                            Vaccines: {c.immunizationStatus}
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="font-semibold text-[var(--color-text)]">{c.anganwadiStatus}</p>
                          <p className="text-[11px] text-[var(--color-text-muted)]">
                            Last visit: {c.lastServiceDate}
                          </p>
                        </div>
                      )}
                    </td>

                    {/* Latest Notes */}
                    <td className="py-4 px-4 text-xs text-[var(--color-text-muted)] max-w-xs">
                      <p className="line-clamp-2">{c.notes}</p>
                    </td>

                    {/* Quick Action */}
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => handleOpenLogModal(c)}
                        className="px-3.5 py-1.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-xs font-semibold shadow-xs transition-colors inline-flex items-center gap-1"
                      >
                        <span>{viewMode === 'hospital' ? 'Clinical Action' : 'Log Rations'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Log Service / Nutrition / Clinical Intake */}
        {selectedCaseForLog && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[var(--color-surface)] max-w-lg w-full rounded-[28px] border border-[var(--color-border)] shadow-xl p-6 sm:p-8 space-y-5 animate-scaleUp">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-[var(--tint-mint)] text-[var(--color-primary)]">
                    {viewMode === 'hospital' ? <Stethoscope className="w-5 h-5" /> : <Baby className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-[var(--color-primary-deep)]">
                      {viewMode === 'hospital' ? 'Hospital Medical Record' : 'Anganwadi Nutrition Log'}
                    </h3>
                    <p className="text-xs text-[var(--color-text-muted)] font-mono">
                      Case Code: <span className="font-bold text-[var(--color-text)]">{selectedCaseForLog.caseCode}</span> ({selectedCaseForLog.ageYears} yrs, {selectedCaseForLog.village})
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedCaseForLog(null)}
                  className="p-1 rounded-lg text-[var(--color-text-muted)] hover:text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveServiceLog} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text)] mb-1">
                    {viewMode === 'hospital' ? 'Clinical Procedure / Consultation' : 'Anganwadi Service Provided'}
                  </label>
                  <select
                    value={logServiceType}
                    onChange={(e) => setLogServiceType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm"
                  >
                    {viewMode === 'hospital' ? (
                      <>
                        <option value="Pediatric Examination & Medicine Prescribed">Pediatric Examination &amp; Medicine Prescribed</option>
                        <option value="Admitted to Nutrition Rehabilitation Center (NRC)">Admitted to Nutrition Rehabilitation Center (NRC)</option>
                        <option value="Administered Pentavalent / MR Catch-up Vaccine">Administered Pentavalent / MR Catch-up Vaccine</option>
                        <option value="Emergency Dehydration & Fever Care">Emergency Dehydration &amp; Fever Care</option>
                        <option value="Discharged with Health Clearance">Discharged with Health Clearance</option>
                      </>
                    ) : (
                      <>
                        <option value="Take-Home Rations (THR) & Vitamin Pack Given">Take-Home Rations (THR) &amp; Vitamin Pack Given</option>
                        <option value="Weight & Growth Chart Recorded (MAM Monitoring)">Weight &amp; Growth Chart Recorded (MAM Monitoring)</option>
                        <option value="Deworming Tablet & Vitamin A Administered">Deworming Tablet &amp; Vitamin A Administered</option>
                        <option value="Enrolled in Anganwadi Preschool Pod">Enrolled in Anganwadi Preschool Pod</option>
                        <option value="Referred to Primary Health Center (Urgent)">Referred to Primary Health Center (Urgent)</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text)] mb-1">
                    Updated Nutrition / Health Status
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setLogUpdatedNutrition('Normal')}
                      className={`p-2 rounded-xl border text-center text-xs font-bold transition-all ${
                        logUpdatedNutrition === 'Normal'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                          : 'border-gray-200 text-gray-600'
                      }`}
                    >
                      Normal (Healthy)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogUpdatedNutrition('MAM')}
                      className={`p-2 rounded-xl border text-center text-xs font-bold transition-all ${
                        logUpdatedNutrition === 'MAM'
                          ? 'border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-500/20'
                          : 'border-gray-200 text-gray-600'
                      }`}
                    >
                      MAM (Moderate)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogUpdatedNutrition('SAM')}
                      className={`p-2 rounded-xl border text-center text-xs font-bold transition-all ${
                        logUpdatedNutrition === 'SAM'
                          ? 'border-red-500 bg-red-50 text-red-800 ring-2 ring-red-500/20'
                          : 'border-gray-200 text-gray-600'
                      }`}
                    >
                      SAM (Severe)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text)] mb-1">
                    Field Observations &amp; Next Action Date
                  </label>
                  <textarea
                    rows={3}
                    value={logNotes}
                    onChange={(e) => setLogNotes(e.target.value)}
                    placeholder="Enter visit details, child measurements, and next planned checkup..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/40 focus:bg-white text-xs sm:text-sm"
                  />
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 px-4 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-xs sm:text-sm shadow-sm transition-colors"
                  >
                    Save &amp; Update Record
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCaseForLog(null)}
                    className="py-2.5 px-4 rounded-full border border-[var(--color-border)] hover:bg-gray-100 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Inbound Migrant Child Intake */}
        {isInboundModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[var(--color-surface)] max-w-lg w-full rounded-[28px] border border-[var(--color-border)] shadow-xl p-6 sm:p-8 space-y-5 animate-scaleUp">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-[var(--tint-mint)] text-[var(--color-primary)]">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-[var(--color-primary-deep)]">
                      Register Inbound Migrant Child
                    </h3>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      Links the arriving child directly to {partnerProfile.name}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsInboundModalOpen(false)}
                  className="p-1 rounded-lg text-[var(--color-text-muted)] hover:text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateInboundChild} className="space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                      Age (Years)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={14}
                      value={newInboundData.ageYears}
                      onChange={(e) => setNewInboundData({ ...newInboundData, ageYears: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                      Home Language
                    </label>
                    <select
                      value={newInboundData.homeLanguage}
                      onChange={(e) => setNewInboundData({ ...newInboundData, homeLanguage: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm"
                    >
                      <option value="Marathi">Marathi (मराठी)</option>
                      <option value="Hindi">Hindi (हिंदी)</option>
                      <option value="Banjara">Banjara (बंजारा)</option>
                      <option value="Gondi">Gondi (गोंडी)</option>
                      <option value="Kannada">Kannada (कन्नड)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                    Village / Migration Hub Settlement
                  </label>
                  <input
                    type="text"
                    value={newInboundData.village}
                    onChange={(e) => setNewInboundData({ ...newInboundData, village: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                    Initial Nutrition &amp; Physical Assessment
                  </label>
                  <select
                    value={newInboundData.nutritionEstimate}
                    onChange={(e) => setNewInboundData({ ...newInboundData, nutritionEstimate: e.target.value as typeof newInboundData.nutritionEstimate })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm"
                  >
                    <option value="Normal">Normal (Appears energetic, normal MUAC)</option>
                    <option value="MAM">MAM (Moderate Malnutrition / Underweight)</option>
                    <option value="SAM">SAM (Severe Malnutrition / Lethargic / Visible Wasting)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                    Settlement Details / Arrival Reason
                  </label>
                  <textarea
                    rows={2}
                    value={newInboundData.intakeReason}
                    onChange={(e) => setNewInboundData({ ...newInboundData, intakeReason: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-xs sm:text-sm"
                  />
                </div>

                <div className="p-3 rounded-xl bg-[var(--tint-mint)]/50 border border-[var(--color-primary)]/20 text-[11px] text-[var(--color-primary-deep)]">
                  <span className="font-bold">Zero-Identification Safety:</span> A random non-derivable 6-character Case Code will be generated automatically. No child phone number or photographs are collected.
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 px-4 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-xs sm:text-sm shadow-sm transition-colors"
                  >
                    Generate Case Code &amp; Enroll
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsInboundModalOpen(false)}
                    className="py-2.5 px-4 rounded-full border border-[var(--color-border)] hover:bg-gray-100 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
