import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import {
  Building2,
  HeartHandshake,
  Stethoscope,
  Baby,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  PhoneCall,
  Lock,
  User,
} from 'lucide-react';

export type PartnerType = 'anganwadi' | 'hospital' | 'ngo';

export const PartnerRegisterPage: React.FC = () => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();

  const [partnerType, setPartnerType] = useState<PartnerType>('anganwadi');
  const [formData, setFormData] = useState({
    institutionName: '',
    codeOrRegNo: '',
    district: 'Solapur',
    taluka: 'Pandharpur',
    villageOrCluster: 'Koregaon Shivar',
    contactPerson: '',
    roleOrDesignation: 'Anganwadi Sevika / Worker',
    phone: '',
    email: '',
    password: '',
    agreeSafeguarding: false,
    servicesOffered: {
      nutrition: true,
      immunization: true,
      growthMonitoring: true,
      preschool: true,
      pediatricOPD: false,
      emergencyCare: false,
      counseling: false,
    },
  });

  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  const handleTypeChange = (type: PartnerType) => {
    setPartnerType(type);
    if (type === 'anganwadi') {
      setFormData((prev) => ({
        ...prev,
        roleOrDesignation: 'Anganwadi Sevika (AWW)',
        institutionName: 'Koregaon Shivar Anganwadi Center 1',
        codeOrRegNo: 'AWC-SOL-4209',
        servicesOffered: {
          nutrition: true,
          immunization: true,
          growthMonitoring: true,
          preschool: true,
          pediatricOPD: false,
          emergencyCare: false,
          counseling: true,
        },
      }));
    } else if (type === 'hospital') {
      setFormData((prev) => ({
        ...prev,
        roleOrDesignation: 'Medical Officer / Pediatrician',
        institutionName: 'Pandharpur Rural Sub-District Hospital',
        codeOrRegNo: 'HFR-MH-8812',
        servicesOffered: {
          nutrition: true,
          immunization: true,
          growthMonitoring: true,
          preschool: false,
          pediatricOPD: true,
          emergencyCare: true,
          counseling: true,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        roleOrDesignation: 'Child Welfare Program Lead',
        institutionName: 'Gramin Bal Aarogya Foundation',
        codeOrRegNo: 'NGO-MAH-2018-091',
        servicesOffered: {
          nutrition: true,
          immunization: false,
          growthMonitoring: true,
          preschool: true,
          pediatricOPD: false,
          emergencyCare: false,
          counseling: true,
        },
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.agreeSafeguarding) {
      alert('Please accept the Child Safeguarding and Privacy Protocol to proceed.');
      return;
    }

    // Save session in localStorage so the Partner Dashboard immediately recognizes this partner
    const partnerProfile = {
      id: `PTR-${Math.floor(1000 + Math.random() * 9000)}`,
      type: partnerType,
      name: formData.institutionName || (partnerType === 'anganwadi' ? 'Anganwadi Center' : 'PHC/Hospital'),
      code: formData.codeOrRegNo || 'REG-PENDING',
      district: formData.district,
      taluka: formData.taluka,
      village: formData.villageOrCluster,
      contactPerson: formData.contactPerson || 'Nodal Officer',
      registeredAt: new Date().toISOString(),
    };

    localStorage.setItem('vatsalya_active_partner', JSON.stringify(partnerProfile));
    setRegisteredSuccess(true);
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 w-full max-w-[var(--container)] mx-auto px-4 sm:px-6 lg:px-[clamp(16px,4.5vw,72px)] py-10 lg:py-14">
        {/* Breadcrumb / Top Link */}
        <div className="mb-6 flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <Link to="/partners" className="hover:text-[var(--color-primary)] transition-colors">
            {i18n.language === 'mr' ? 'भागीदार केंद्र' : 'Partners'}
          </Link>
          <span>/</span>
          <span className="text-[var(--color-primary-deep)] font-semibold">
            {i18n.language === 'mr' ? 'अंगणवाडी व रुग्णालय नोंदणी' : 'Anganwadi & Hospital Registration'}
          </span>
        </div>

        {/* Heading Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--role-partner-bg)] text-[var(--role-partner-fg)] text-xs font-bold uppercase tracking-wider">
            <HeartHandshake className="w-4 h-4" />
            <span>
              {i18n.language === 'mr' ? 'अधिकृत संस्था नोंदणी' : 'Official Partner Registration'}
            </span>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[var(--color-primary-deep)] tracking-tight">
            {i18n.language === 'mr'
              ? 'अंगणवाडी, प्राथमिक आरोग्य केंद्र व रुग्णालय नोंदणी'
              : 'Register Your Anganwadi, PHC, or Hospital'}
          </h1>
          <p className="text-base text-[var(--color-text-muted)] leading-relaxed">
            {i18n.language === 'mr'
              ? 'स्थलांतरित बालकांच्या पोषण, लसीकरण व वैद्यकीय उपचारांच्या सुरक्षित देखरेखीसाठी वात्सल्य नेटवर्कशी जोडा.'
              : 'Join the VATSALYA network to receive automatic case linkage, monitor child nutrition (SAM/MAM), track immunizations, and coordinate health checks for migrant children.'}
          </p>
        </div>

        {registeredSuccess ? (
          /* Success Screen */
          <div className="max-w-xl mx-auto bg-[var(--color-surface)] p-8 sm:p-10 rounded-[28px] border border-[var(--color-border)] shadow-lg text-center space-y-6 animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-[var(--tint-mint)] text-[var(--color-primary)] mx-auto flex items-center justify-center">
              <CheckCircle className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h2 className="font-display font-bold text-2xl text-[var(--color-primary-deep)]">
                {i18n.language === 'mr' ? 'नोंदणी यशस्वी झाली!' : 'Facility Registered Successfully!'}
              </h2>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                {i18n.language === 'mr'
                  ? `आपले केंद्र "${formData.institutionName || 'संस्था'}" वात्सल्य नेटवर्कमध्ये समाविष्ट झाले आहे. आता आपण परिसरातील बालकांचे हेल्थ व पोषण केसेस थेट पाहू शकता.`
                  : `Your institution "${formData.institutionName || 'Facility'}" is now connected. You can seamlessly view, triage, and update nutrition and healthcare records for migrant children.`}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--color-bg)] border border-[var(--color-border)] text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Institution Type:</span>
                <span className="font-semibold capitalize text-[var(--color-text)]">{partnerType} Hub</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Cluster Location:</span>
                <span className="font-semibold text-[var(--color-text)]">{formData.villageOrCluster}, {formData.taluka}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Nodal Contact:</span>
                <span className="font-semibold text-[var(--color-text)]">{formData.contactPerson || 'Assigned Officer'}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/partners/dashboard')}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>{i18n.language === 'mr' ? 'भागीदार डॅशबोर्ड उघडा' : 'Launch Partner Dashboard'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                to="/partners"
                className="w-full sm:w-auto px-6 py-3 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-bg)] font-semibold text-sm text-[var(--color-text)] transition-colors flex items-center justify-center"
              >
                {i18n.language === 'mr' ? 'पोर्टल माहिती' : 'Back to Portal'}
              </Link>
            </div>
          </div>
        ) : (
          /* Registration Form Container */
          <div className="max-w-3xl mx-auto bg-[var(--color-surface)] rounded-[28px] border border-[var(--color-border)] shadow-md overflow-hidden">
            {/* Institution Type Selector Tabs */}
            <div className="bg-[var(--color-bg)]/60 p-4 border-b border-[var(--color-border)]">
              <label className="block text-xs font-bold text-[var(--color-primary-deep)] uppercase tracking-wider mb-2.5">
                {i18n.language === 'mr' ? '१. संस्थेचा प्रकार निवडा' : '1. Select Institution Type'}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Tab 1: Anganwadi */}
                <button
                  type="button"
                  onClick={() => handleTypeChange('anganwadi')}
                  className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    partnerType === 'anganwadi'
                      ? 'border-[var(--color-primary)] bg-white shadow-sm ring-2 ring-[var(--color-primary)]/20'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)]/70 hover:bg-white'
                  }`}
                >
                  <div className={`p-2.5 rounded-xl ${partnerType === 'anganwadi' ? 'bg-[var(--tint-mint)] text-[var(--color-primary)]' : 'bg-gray-100 text-gray-500'}`}>
                    <Baby className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-[var(--color-primary-deep)]">
                      {i18n.language === 'mr' ? 'अंगणवाडी केंद्र' : 'Anganwadi Center'}
                    </h3>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                      {i18n.language === 'mr' ? 'ICDS, पोषण आहार व बाल संगोपन' : 'ICDS Nutrition & Preschool'}
                    </p>
                  </div>
                </button>

                {/* Tab 2: Hospital / PHC */}
                <button
                  type="button"
                  onClick={() => handleTypeChange('hospital')}
                  className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    partnerType === 'hospital'
                      ? 'border-[var(--color-primary)] bg-white shadow-sm ring-2 ring-[var(--color-primary)]/20'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)]/70 hover:bg-white'
                  }`}
                >
                  <div className={`p-2.5 rounded-xl ${partnerType === 'hospital' ? 'bg-[var(--tint-sky)] text-[var(--color-info)]' : 'bg-gray-100 text-gray-500'}`}>
                    <Stethoscope className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-[var(--color-primary-deep)]">
                      {i18n.language === 'mr' ? 'प्राथमिक आरोग्य / रुग्णालय' : 'PHC / Hospital'}
                    </h3>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                      {i18n.language === 'mr' ? 'आरोग्य तपासणी व वैद्यकीय उपचार' : 'Pediatric OPD & Clinical Care'}
                    </p>
                  </div>
                </button>

                {/* Tab 3: Child Welfare NGO */}
                <button
                  type="button"
                  onClick={() => handleTypeChange('ngo')}
                  className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    partnerType === 'ngo'
                      ? 'border-[var(--color-primary)] bg-white shadow-sm ring-2 ring-[var(--color-primary)]/20'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)]/70 hover:bg-white'
                  }`}
                >
                  <div className={`p-2.5 rounded-xl ${partnerType === 'ngo' ? 'bg-[var(--tint-peach)] text-[var(--color-accent-text)]' : 'bg-gray-100 text-gray-500'}`}>
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-[var(--color-primary-deep)]">
                      {i18n.language === 'mr' ? 'सेवाभावी संस्था / NGO' : 'Child Welfare NGO'}
                    </h3>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                      {i18n.language === 'mr' ? 'मदत, रेशन व पुनर्वसन' : 'Outreach & Humanitarian Aid'}
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-[var(--color-primary-deep)] uppercase tracking-wider">
                  {i18n.language === 'mr' ? '२. केंद्र व सुविधा तपशील' : '2. Facility & Location Information'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                      {partnerType === 'anganwadi'
                        ? (i18n.language === 'mr' ? 'अंगणवाडी केंद्राचे नाव' : 'Anganwadi Center Name')
                        : partnerType === 'hospital'
                        ? (i18n.language === 'mr' ? 'रुग्णालय / PHC चे नाव' : 'Hospital / PHC Facility Name')
                        : (i18n.language === 'mr' ? 'संस्थेचे नाव' : 'Organization Name')}
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.institutionName}
                      onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
                      placeholder={partnerType === 'anganwadi' ? 'e.g. Koregaon Shivar AWC' : 'e.g. Pandharpur Rural Hospital'}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/40 focus:bg-white focus:ring-2 focus:ring-[var(--color-primary)] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                      {partnerType === 'anganwadi'
                        ? (i18n.language === 'mr' ? 'अंगणवाडी कोड / सेक्टर' : 'AWC Code / ICDS Sector')
                        : partnerType === 'hospital'
                        ? (i18n.language === 'mr' ? 'HFR कोड / सुविधा नोंदणी' : 'Health Facility Registry (HFR) Code')
                        : (i18n.language === 'mr' ? 'संस्था नोंदणी क्रमांक' : 'NGO Registration Number')}
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.codeOrRegNo}
                      onChange={(e) => setFormData({ ...formData, codeOrRegNo: e.target.value })}
                      placeholder={partnerType === 'anganwadi' ? 'e.g. AWC-SOL-4209' : 'e.g. HFR-MH-8812'}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/40 focus:bg-white focus:ring-2 focus:ring-[var(--color-primary)] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                      {i18n.language === 'mr' ? 'जिल्हा' : 'District'}
                    </label>
                    <select
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm"
                    >
                      <option value="Solapur">Solapur (सोलापूर)</option>
                      <option value="Beed">Beed (बीड)</option>
                      <option value="Kolhapur">Kolhapur (कोल्हापूर)</option>
                      <option value="Ahmednagar">Ahmednagar (अहमदनगर)</option>
                      <option value="Jalna">Jalna (जालना)</option>
                      <option value="Pune">Pune Rural (पुणे ग्रामीण)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                      {i18n.language === 'mr' ? 'तालुका व गाव / वस्ती' : 'Taluka & Village / Settlement'}
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.villageOrCluster}
                      onChange={(e) => setFormData({ ...formData, villageOrCluster: e.target.value })}
                      placeholder="e.g. Koregaon Shivar, Pandharpur"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/40 focus:bg-white focus:ring-2 focus:ring-[var(--color-primary)] text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Nodal Officer Contact */}
              <div className="space-y-4 pt-2 border-t border-[var(--color-border)]/60">
                <h3 className="text-xs font-bold text-[var(--color-primary-deep)] uppercase tracking-wider">
                  {i18n.language === 'mr' ? '३. संपर्क प्रमुख / नोडल अधिकारी' : '3. Nodal Contact & Access Credentials'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                      {i18n.language === 'mr' ? 'नोडल अधिकाऱ्याचे / सेविकेचे नाव' : 'Officer / Sevika Full Name'}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-3 text-[var(--color-text-muted)]" />
                      <input
                        type="text"
                        required
                        value={formData.contactPerson}
                        onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                        placeholder="e.g. Sunita Kamble / Dr. R. Patil"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/40 focus:bg-white text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                      {i18n.language === 'mr' ? 'पद / हुद्दा' : 'Designation / Role'}
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.roleOrDesignation}
                      onChange={(e) => setFormData({ ...formData, roleOrDesignation: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/40 focus:bg-white text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                      {i18n.language === 'mr' ? 'अधिकृत मोबाइल नंबर (SMS अलर्टसाठी)' : 'Phone Number (For Case Alerts)'}
                    </label>
                    <div className="relative">
                      <PhoneCall className="w-4 h-4 absolute left-3 top-3 text-[var(--color-text-muted)]" />
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="98XXXXXXXX"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/40 focus:bg-white text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text)] mb-1">
                      {i18n.language === 'mr' ? 'लॉगिन पासवर्ड तयार करा' : 'Create Access Password'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-3 text-[var(--color-text-muted)]" />
                      <input
                        type="password"
                        required
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/40 focus:bg-white text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Services Offered Badges */}
              <div className="space-y-3 pt-2 border-t border-[var(--color-border)]/60">
                <label className="block text-xs font-bold text-[var(--color-primary-deep)] uppercase tracking-wider">
                  {i18n.language === 'mr' ? '४. आपल्या केंद्रामार्फत उपलब्ध सेवा' : '4. Services Provided at Your Center'}
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[var(--color-border)]/60 bg-[var(--color-bg)]/30 text-xs cursor-pointer hover:bg-white">
                    <input
                      type="checkbox"
                      checked={formData.servicesOffered.nutrition}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          servicesOffered: { ...formData.servicesOffered, nutrition: e.target.checked },
                        })
                      }
                      className="rounded text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    />
                    <span>Nutrition &amp; Rations</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[var(--color-border)]/60 bg-[var(--color-bg)]/30 text-xs cursor-pointer hover:bg-white">
                    <input
                      type="checkbox"
                      checked={formData.servicesOffered.immunization}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          servicesOffered: { ...formData.servicesOffered, immunization: e.target.checked },
                        })
                      }
                      className="rounded text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    />
                    <span>Vaccination Linkage</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[var(--color-border)]/60 bg-[var(--color-bg)]/30 text-xs cursor-pointer hover:bg-white">
                    <input
                      type="checkbox"
                      checked={formData.servicesOffered.growthMonitoring}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          servicesOffered: { ...formData.servicesOffered, growthMonitoring: e.target.checked },
                        })
                      }
                      className="rounded text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    />
                    <span>SAM/MAM Growth Track</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[var(--color-border)]/60 bg-[var(--color-bg)]/30 text-xs cursor-pointer hover:bg-white">
                    <input
                      type="checkbox"
                      checked={formData.servicesOffered.pediatricOPD}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          servicesOffered: { ...formData.servicesOffered, pediatricOPD: e.target.checked },
                        })
                      }
                      className="rounded text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    />
                    <span>Pediatric Doctor Check</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[var(--color-border)]/60 bg-[var(--color-bg)]/30 text-xs cursor-pointer hover:bg-white">
                    <input
                      type="checkbox"
                      checked={formData.servicesOffered.emergencyCare}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          servicesOffered: { ...formData.servicesOffered, emergencyCare: e.target.checked },
                        })
                      }
                      className="rounded text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    />
                    <span>Urgent Medical Triage</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[var(--color-border)]/60 bg-[var(--color-bg)]/30 text-xs cursor-pointer hover:bg-white">
                    <input
                      type="checkbox"
                      checked={formData.servicesOffered.preschool}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          servicesOffered: { ...formData.servicesOffered, preschool: e.target.checked },
                        })
                      }
                      className="rounded text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    />
                    <span>Preschool Pod Linkage</span>
                  </label>
                </div>
              </div>

              {/* Safeguarding & Child Privacy Agreement */}
              <div className="p-4 rounded-2xl bg-[var(--tint-mint)]/40 border border-[var(--color-primary)]/20 space-y-2">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[var(--color-primary)] flex-shrink-0 mt-0.5" />
                  <div>
                    <label className="flex items-start gap-2 text-xs font-semibold text-[var(--color-primary-deep)] cursor-pointer">
                      <input
                        type="checkbox"
                        required
                        checked={formData.agreeSafeguarding}
                        onChange={(e) => setFormData({ ...formData, agreeSafeguarding: e.target.checked })}
                        className="mt-0.5 rounded text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                      />
                      <span>
                        {i18n.language === 'mr'
                          ? 'मी पुष्टी करतो की आमची संस्था बाल संरक्षण नियम (POCSO/JJ Act) व वात्सल्य डेटा गोपनीयता धोरणाचे काटेकोर पालन करेल.'
                          : 'I confirm our institution adheres to Child Safeguarding (POCSO / JJ Act) and the VATSALYA zero-identification data privacy charter.'}
                      </span>
                    </label>
                    <p className="text-[11px] text-[var(--color-text-muted)] mt-1 ml-6">
                      {i18n.language === 'mr'
                        ? 'मुलांचा कोणताही वैयक्तिक डेटा, आधार क्रमांक किंवा फोटो गोळा केले जात नाहीत. सर्व प्रक्रिया केस कोडवर आधारित असते.'
                        : 'No Aadhaar, photographs, or contact numbers of children are shared. All coordination uses privacy-preserving non-derivable Case Codes.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="flex-1 py-3.5 px-6 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 group"
                >
                  <span>
                    {i18n.language === 'mr'
                      ? 'नोंदणी पूर्ण करा व डॅशबोर्ड उघडा'
                      : 'Complete Registration & Enter Dashboard'}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <Link
                  to="/partners/dashboard"
                  className="py-3.5 px-6 rounded-full border border-[var(--color-border)] hover:bg-[var(--color-bg)] font-semibold text-sm text-[var(--color-text)] transition-colors text-center"
                >
                  {i18n.language === 'mr' ? 'थेट डॅशबोर्ड डेमो पहा' : 'View Demo Dashboard'}
                </Link>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
