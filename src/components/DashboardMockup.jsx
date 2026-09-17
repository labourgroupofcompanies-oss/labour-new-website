import React, { useState } from 'react';
import { 
  BookOpen, Users, Clock, ShieldCheck, Database, Search, Check, Mail, 
  MapPin, Sparkles, Layers, Wallet, CreditCard, Bell, DollarSign, 
  UserCheck, Building, ChevronRight, FileText, ArrowRight, LogOut, 
  RefreshCw, X, TrendingUp, HelpCircle
} from 'lucide-react';

const HeadphonesIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 14c-1.1 0-2-.9-2-2V9a10 10 0 0 1 20 0v3c0 1.1-.9 2-2 2" />
    <path d="M1 14h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1v-4z" />
    <path d="M19 14h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-4z" />
  </svg>
);

export default function DashboardMockup({ edition = 'standard' }) {
  // Common states
  const [activeTab, setActiveTab] = useState('overview'); // overview, staff, classes, subjects, students, finance
  const [studentSubView, setStudentSubView] = useState('list'); // list, gradebook, reports
  const [activeView, setActiveView] = useState('dashboard'); // standard specific view toggle
  
  // Modals state
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false);
  
  // Compiling state
  const [isCompiling, setIsCompiling] = useState(false);
  const [compileProgress, setCompileProgress] = useState(0);
  const [isCompiled, setIsCompiled] = useState(false);

  // Core datasets
  const [learners, setLearners] = useState([
    { id: "GOD-001", name: "Ekow Mensah", class: "JHS 2", parent: "+233 24 555 0123", status: "Active" },
    { id: "GOD-002", name: "Abena Boateng", class: "JHS 2", parent: "+233 50 111 2233", status: "Active" },
    { id: "GOD-003", name: "Kofi Osei", class: "JHS 1", parent: "+233 27 444 5566", status: "Active" },
    { id: "GOD-004", name: "Ama Mansah", class: "JHS 3", parent: "+233 24 999 8888", status: "Active" },
    { id: "GOD-005", name: "Kwame Arthur", class: "JHS 2", parent: "+233 20 777 6655", status: "Active" }
  ]);

  const [teachers, setTeachers] = useState([
    { id: "T-001", name: "Mrs. Amma Mansah", subjects: "English Language (JHS 1-3)", status: "Active" },
    { id: "T-002", name: "Mr. Michael Ansah", subjects: "Mathematics & Science (JHS 2)", status: "Active" },
    { id: "T-003", name: "Mr. Prince Darko", subjects: "RME & Social Studies", status: "Active" }
  ]);

  const [walletBalance, setWalletBalance] = useState(4520);
  const [transactions, setTransactions] = useState([
    { id: "TX-998", student: "Ekow Mensah", amount: 350, type: "Fee Payment", channel: "MTN MoMo", date: "Today, 11:20 AM" },
    { id: "TX-997", student: "Abena Boateng", amount: 480, type: "Fee Payment", channel: "Telecel Cash", date: "Yesterday, 2:40 PM" }
  ]);

  // Real-time Grading Data
  const [grades, setGrades] = useState({
    "GOD-001": { test: 24, exam: 58 }, 
    "GOD-002": { test: 18, exam: 42 }, 
    "GOD-005": { test: 28, exam: 64 }  
  });

  const handleGradeChange = (studentId, type, val) => {
    const num = Math.min(type === 'test' ? 30 : 70, Math.max(0, parseInt(val) || 0));
    setGrades(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [type]: num
      }
    }));
  };

  const getGradeInfo = (total) => {
    if (total >= 80) return { letter: 'A', remark: 'Excellent' };
    if (total >= 70) return { letter: 'B', remark: 'Very Good' };
    if (total >= 60) return { letter: 'C', remark: 'Good' };
    if (total >= 50) return { letter: 'D', remark: 'Credit' };
    return { letter: 'F', remark: 'Needs Attention' };
  };

  const startCompiling = () => {
    setIsCompiling(true);
    setCompileProgress(10);
    const interval = setInterval(() => {
      setCompileProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsCompiling(false);
          setIsCompiled(true);
          return 100;
        }
        return prev + 30;
      });
    }, 400);
  };

  const [newLearner, setNewLearner] = useState({ name: "", class: "JHS 2", parent: "" });
  const handleAddLearner = (e) => {
    e.preventDefault();
    if (!newLearner.name) return;
    const newId = `GOD-00${learners.length + 1}`;
    setLearners(prev => [
      ...prev,
      { id: newId, name: newLearner.name, class: newLearner.class, parent: newLearner.parent || "+233 24 000 0000", status: "Active" }
    ]);
    setGrades(prev => ({
      ...prev,
      [newId]: { test: 20, exam: 50 }
    }));
    setIsRegisterModalOpen(false);
    setNewLearner({ name: "", class: "JHS 2", parent: "" });
  };

  const [topUpDetails, setTopUpDetails] = useState({ amount: "", phone: "", channel: "MTN MoMo" });
  const handleTopUp = (e) => {
    e.preventDefault();
    const amt = parseFloat(topUpDetails.amount) || 0;
    if (amt <= 0) return;
    setWalletBalance(prev => prev + amt);
    setTransactions(prev => [
      { id: `TX-${Math.floor(1000 + Math.random() * 9000)}`, student: "Parent Payment", amount: amt, type: "Fee Collection", channel: topUpDetails.channel, date: "Just now" },
      ...prev
    ]);
    setIsTopUpModalOpen(false);
    setTopUpDetails({ amount: "", phone: "", channel: "MTN MoMo" });
  };

  const renderCrest = () => (
    <div style={{
      width: '44px',
      height: '44px',
      borderRadius: '50%',
      background: 'rgba(255, 255, 255, 0.15)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '2px solid rgba(255, 255, 255, 0.3)'
    }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
        <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/>
      </svg>
    </div>
  );

  // -------------------------------------------------------------
  // RENDER ENTERPRISE EDITION PORTAL (Labour Education Academy)
  // -------------------------------------------------------------
  if (edition === 'enterprise') {
    return (
      <div className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', width: '100%', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-light)', background: '#F8FAFC' }}>
        
        {/* 1. GRADIENT HEADER BANNER */}
        <div style={{
          background: 'linear-gradient(135deg, #1D4ED8 0%, #1E3A8A 100%)',
          padding: '1.25rem 2rem',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          {/* Left branding segment */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {renderCrest()}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.2rem' }}>
                <span style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  color: '#FFFFFF',
                  fontSize: '0.65rem',
                  fontWeight: '700',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>Headteacher Portal</span>
                <span style={{ fontSize: '0.65rem', opacity: 0.8, fontFamily: 'monospace' }}>ID: SCH-2026-HJ31</span>
              </div>
              <h2 style={{ color: '#FFFFFF', fontSize: '1.35rem', fontWeight: '800', margin: 0, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
                LABOUR EDUCATION ACADEMY
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '0.2rem' }}>
                <span style={{ fontSize: '0.75rem', opacity: 0.9, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={12} color="#EF4444" /> KADJEBI • OTI
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }}></span>
                  <span style={{ fontSize: '0.7rem', color: '#10B981', fontWeight: '700' }}>ONLINE</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right action segment */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button type="button" style={{ background: 'rgba(255,255,255,0.1)', border: 'none', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
              <HeadphonesIcon size={16} />
            </button>
            <button type="button" style={{ background: 'rgba(255,255,255,0.1)', border: 'none', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
              <Bell size={16} />
            </button>
            <button type="button" style={{
              background: '#EF4444',
              border: 'none',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              fontWeight: 700,
              fontSize: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}>
              <LogOut size={12} /> SECURE LOGOUT
            </button>
          </div>
        </div>

        {/* 2. SUB-NAVIGATION TABS BAR */}
        <div style={{
          background: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          padding: '0 2rem',
          display: 'flex',
          gap: '2rem',
          overflowX: 'auto',
          whiteSpace: 'nowrap'
        }}>
          {[
            { id: 'overview', label: 'OVERVIEW' },
            { id: 'staff', label: 'STAFF' },
            { id: 'classes', label: 'CLASSES' },
            { id: 'subjects', label: 'SUBJECTS' },
            { id: 'students', label: 'STUDENTS & ACADEMICS' },
            { id: 'finance', label: 'ACCOUNTING & FEES' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id !== 'students') setStudentSubView('list');
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: '1rem 0',
                borderBottom: activeTab === tab.id ? '3px solid #1D4ED8' : '3px solid transparent',
                fontWeight: 700,
                fontSize: '0.8rem',
                color: activeTab === tab.id ? '#1D4ED8' : '#64748B',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 3. MAIN CONTAINER WINDOW */}
        <div style={{ padding: '2rem', minHeight: '480px' }}>
          
          {/* ==================== TAB: OVERVIEW ==================== */}
          {activeTab === 'overview' && (
            <div className="animate-slide-up" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
              
              {/* Left Content Area */}
              <div>
                {/* Summary Stats Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem', marginBottom: '2rem' }}>
                  {[
                    { label: "LEARNERS", value: 5, color: '#DBEAFE', textColor: '#1E40AF', icon: "🎓" },
                    { label: "STAFF", value: 7, color: '#F3E8FF', textColor: '#6B21A8', icon: "👥" },
                    { label: "CLASSES", value: 8, color: '#FCE7F3', textColor: '#9D174D', icon: "🏫" },
                    { label: "SUBJECTS", value: 2, color: '#D1FAE5', textColor: '#065F46', icon: "📖" }
                  ].map((stat, idx) => (
                    <div key={idx} style={{
                      background: '#FFFFFF',
                      padding: '1.25rem',
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div>
                        <div style={{ fontSize: '0.65rem', color: '#64748B', fontWeight: 700, letterSpacing: '0.05em' }}>{stat.label}</div>
                        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>{stat.value}</div>
                      </div>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: stat.color,
                        fontSize: '1.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>{stat.icon}</div>
                    </div>
                  ))}
                </div>

                {/* Parent Portal Link Invitation Banner */}
                <div style={{
                  background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                  padding: '1.5rem 2rem',
                  borderRadius: '16px',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  marginBottom: '2rem'
                }}>
                  <div style={{ maxWidth: '420px' }}>
                    <span style={{ background: 'rgba(255,255,255,0.2)', fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', letterSpacing: '0.05em' }}>NEW PORTAL</span>
                    <h3 style={{ color: 'white', fontSize: '1.1rem', margin: '0.5rem 0 0.25rem', fontWeight: 700 }}>PARENT PORTAL LINK</h3>
                    <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.75rem', margin: 0, lineHeight: 1.4 }}>
                      SHARE THE PORTAL ACTIVATION LINK SO PARENTS CAN SECURELY LOG IN TO VIEW REPORT CARDS, FEE BALANCES, AND ATTENDANCE.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button type="button" onClick={() => alert("Copied Portal Link to Clipboard!")} style={{ background: '#FFFFFF', color: '#1D4ED8', border: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                      COPY LINK
                    </button>
                    <button type="button" onClick={() => alert("Opening WhatsApp invitation portal...")} style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', padding: '8px 16px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                      WHATSAPP INVITE
                    </button>
                  </div>
                </div>

                {/* Core Management segment */}
                <div>
                  <h4 style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '1rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.5rem' }}>CORE MANAGEMENT</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                    {[
                      { title: "STAFF", icon: "👥", action: () => setActiveTab('staff'), color: '#3B82F6' },
                      { title: "CLASSES", icon: "🏫", action: () => setActiveTab('classes'), color: '#8B5CF6' },
                      { title: "SUBJECTS", icon: "📖", action: () => setActiveTab('subjects'), color: '#F97316' }
                    ].map((btn, idx) => (
                      <div key={idx} onClick={btn.action} style={{
                        background: 'white',
                        padding: '1.25rem',
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        transition: 'border-color 0.2s'
                      }} className="hover-card-border">
                        <span style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '8px',
                          background: `${btn.color}15`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.2rem'
                        }}>{btn.icon}</span>
                        <strong style={{ fontSize: '0.85rem', color: '#0F172A' }}>{btn.title}</strong>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Column Events */}
              <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700 }}>SCHOOL EVENTS</span>
                  <span style={{ fontSize: '0.7rem', color: '#1D4ED8', fontWeight: 700, cursor: 'pointer' }}>FULL VIEW</span>
                </div>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '240px',
                  textAlign: 'center',
                  color: '#64748B'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📅</div>
                  <strong style={{ fontSize: '0.8rem', color: '#0F172A', display: 'block', marginBottom: '0.25rem' }}>NO EVENTS SCHEDULED</strong>
                  <p style={{ fontSize: '0.7rem', margin: 0, lineHeight: 1.4 }}>
                    YOUR SCHOOL CALENDAR IS CURRENTLY EMPTY. START PLANNING YOUR TERM EVENTS TODAY!
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* ==================== TAB: STAFF ==================== */}
          {activeTab === 'staff' && (
            <div className="animate-slide-up">
              <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>School Staff Directories</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                {teachers.map((t) => (
                  <div key={t.id} style={{ background: 'white', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 700, color: '#1D4ED8' }}>
                      {t.name.split(' ').pop().charAt(0)}
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '0.9rem', color: '#0F172A' }}>{t.name}</h4>
                      <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{t.subjects}</span>
                      <span style={{ fontSize: '0.65rem', background: '#DCFCE7', color: '#16A34A', display: 'inline-block', padding: '2px 6px', borderRadius: '4px', marginLeft: '10px', fontWeight: 700 }}>{t.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB: CLASSES ==================== */}
          {activeTab === 'classes' && (
            <div className="animate-slide-up">
              <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Registered School Classes</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                {["KG 1", "KG 2", "Primary 1", "Primary 2", "Primary 3", "JHS 1", "JHS 2", "JHS 3"].map((cls, idx) => (
                  <div key={idx} style={{ background: 'white', padding: '1rem', borderRadius: '10px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🏫</div>
                    <strong style={{ fontSize: '0.85rem', color: '#0F172A', display: 'block' }}>{cls}</strong>
                    <span style={{ fontSize: '0.75rem', color: '#64748B' }}>GES Syllabus</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB: SUBJECTS ==================== */}
          {activeTab === 'subjects' && (
            <div className="animate-slide-up">
              <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Curriculum & Subjects</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                {["Mathematics", "English Language", "Integrated Science", "Social Studies", "Religious & Moral Education"].map((sub, idx) => (
                  <div key={idx} style={{ background: 'white', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.2rem' }}>📖</span>
                    <div>
                      <strong style={{ fontSize: '0.85rem', color: '#0F172A', display: 'block' }}>{sub}</strong>
                      <span style={{ fontSize: '0.7rem', color: '#64748B' }}>Core Subject</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB: STUDENTS & ACADEMICS ==================== */}
          {activeTab === 'students' && (
            <div className="animate-slide-up">
              {/* Internal Student Tabs */}
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.5rem' }}>
                <span onClick={() => setStudentSubView('list')} style={{ fontSize: '0.8rem', fontWeight: 700, color: studentSubView === 'list' ? '#1D4ED8' : '#64748B', cursor: 'pointer' }}>LEARNERS DIRECTORY</span>
                <span onClick={() => setStudentSubView('gradebook')} style={{ fontSize: '0.8rem', fontWeight: 700, color: studentSubView === 'gradebook' ? '#1D4ED8' : '#64748B', cursor: 'pointer' }}>CONTINUOUS ASSESSMENT</span>
                <span onClick={() => setStudentSubView('reports')} style={{ fontSize: '0.8rem', fontWeight: 700, color: studentSubView === 'reports' ? '#1D4ED8' : '#64748B', cursor: 'pointer' }}>DOSSIER COMPILE</span>
              </div>

              {/* Sub-view: List */}
              {studentSubView === 'list' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <strong style={{ fontSize: '0.9rem' }}>Registered Learners</strong>
                    <button type="button" onClick={() => setIsRegisterModalOpen(true)} style={{ background: '#1D4ED8', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
                      + Register Learner
                    </button>
                  </div>
                  <div className="table-container">
                    <table className="pricing-table" style={{ fontSize: '0.85rem' }}>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Class</th>
                          <th>Parent Contact</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {learners.map(student => (
                          <tr key={student.id}>
                            <td style={{ fontFamily: 'monospace' }}>{student.id}</td>
                            <td style={{ fontWeight: 600 }}>{student.name}</td>
                            <td>{student.class}</td>
                            <td style={{ color: 'var(--text-muted)' }}>{student.parent}</td>
                            <td><span style={{ background: '#DCFCE7', color: '#16A34A', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700 }}>{student.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Sub-view: Gradebook */}
              {studentSubView === 'gradebook' && (
                <div>
                  <div style={{ marginBottom: '1.25rem', background: '#EFF6FF', padding: '1rem', borderRadius: '12px', border: '1px solid #BFDBFE' }}>
                    <strong style={{ display: 'block', fontSize: '0.85rem', color: '#1E40AF' }}>JHS 2 Continuous Assessment Log</strong>
                    <span style={{ fontSize: '0.75rem', color: '#1E40AF' }}>Type scores in Class Test (30) and Exams (70). Letter grades calculate automatically.</span>
                  </div>

                  <div className="table-container">
                    <table className="pricing-table" style={{ fontSize: '0.825rem' }}>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Class Test (30)</th>
                          <th>Final Exam (70)</th>
                          <th>Total</th>
                          <th>Grade</th>
                          <th>Remark</th>
                        </tr>
                      </thead>
                      <tbody>
                        {learners.filter(s => s.class === "JHS 2").map(student => {
                          const scoreData = grades[student.id] || { test: 0, exam: 0 };
                          const total = scoreData.test + scoreData.exam;
                          const gradeInfo = getGradeInfo(total);
                          return (
                            <tr key={student.id}>
                              <td style={{ fontFamily: 'monospace' }}>{student.id}</td>
                              <td style={{ fontWeight: 600 }}>{student.name}</td>
                              <td>
                                <input 
                                  type="number" 
                                  value={scoreData.test}
                                  onChange={(e) => handleGradeChange(student.id, 'test', e.target.value)}
                                  style={{ width: '60px', padding: '4px', border: '1px solid #CBD5E1', borderRadius: '4px' }}
                                />
                              </td>
                              <td>
                                <input 
                                  type="number" 
                                  value={scoreData.exam}
                                  onChange={(e) => handleGradeChange(student.id, 'exam', e.target.value)}
                                  style={{ width: '60px', padding: '4px', border: '1px solid #CBD5E1', borderRadius: '4px' }}
                                />
                              </td>
                              <td style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>{total}</td>
                              <td><span style={{ background: 'var(--primary-blue-light)', color: 'var(--primary-blue)', padding: '2px 6px', borderRadius: '4px', fontWeight: 800 }}>{gradeInfo.letter}</span></td>
                              <td>{gradeInfo.remark}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Sub-view: Reports */}
              {studentSubView === 'reports' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
                  <div className="card" style={{ padding: '1.5rem' }}>
                    <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem' }}>Compile Dossier Progress</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                        <span>Class: <strong>JHS 2 (Mathematics)</strong></span>
                        <span>Records: <strong>{learners.filter(s => s.class === "JHS 2").length} Students</strong></span>
                      </div>

                      {isCompiling ? (
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '4px' }}>
                            <span>Compiling files...</span>
                            <span>{compileProgress}%</span>
                          </div>
                          <div style={{ height: '6px', background: '#F1F5F9', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${compileProgress}%`, background: '#1D4ED8', transition: 'width 0.2s' }} />
                          </div>
                        </div>
                      ) : isCompiled ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--success)', fontSize: '0.8rem', fontWeight: 600 }}>
                          <Check size={14} /> Dossier Compiled Successfully.
                        </div>
                      ) : null}

                      <button type="button" onClick={startCompiling} disabled={isCompiling} style={{ background: '#1D4ED8', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>
                        {isCompiled ? "Re-Compile" : "Compile JHS 2 Dossiers"}
                      </button>
                    </div>
                  </div>

                  <div className="card" style={{ padding: '1.5rem', background: '#F8FAFC', border: '1px dashed #CBD5E1' }}>
                    <span style={{ fontSize: '0.65rem', color: '#64748B', fontWeight: 700, display: 'block', marginBottom: '0.5rem' }}>Dossier Preview</span>
                    {isCompiled ? (
                      <div style={{ background: 'white', padding: '0.75rem', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '0.7rem' }}>
                        <strong>LABOUR ACADEMY</strong>
                        <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '0.25rem', marginBottom: '0.5rem' }} />
                        Student: <strong>AKWASI MENSAH (GOD-0102)</strong><br />
                        Math Total: <strong>92.5</strong> (Grade: 1 - Highest)
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Click Compile to view the report card preview.</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB: FINANCE ==================== */}
          {activeTab === 'finance' && (
            <div className="animate-slide-up" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
              <div>
                <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: '12px', border: '1px solid #E2E8F0', borderLeft: '4px solid #1D4ED8', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 700, letterSpacing: '0.05em' }}>SCHOOL LEDGER BALANCE</span>
                  <h3 style={{ margin: '0.25rem 0 0.5rem 0', fontSize: '2.25rem', fontWeight: 800, color: '#0F172A' }}>GHS {walletBalance.toLocaleString()}</h3>
                  <button type="button" onClick={() => setIsTopUpModalOpen(true)} style={{ background: '#1D4ED8', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
                    + Record Fee Collection (Top Up)
                  </button>
                </div>

                <h4 style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 700, marginBottom: '0.75rem' }}>Recent Ledger Activities</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {transactions.map(t => (
                    <div key={t.id} style={{ background: 'white', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', justifyItems: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                      <div style={{ marginRight: 'auto' }}>
                        <strong style={{ display: 'block', color: '#0F172A' }}>{t.student}</strong>
                        <span style={{ color: '#64748B' }}>{t.date} via {t.channel}</span>
                      </div>
                      <strong style={{ color: '#16A34A' }}>+ GHS {t.amount}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ padding: '1.5rem' }}>
                <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.85rem' }}>Subscription Operations</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.5rem' }}>
                    <span>Billing Level:</span>
                    <strong>Enterprise Plan</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.5rem' }}>
                    <span>Billing Rate:</span>
                    <strong>GHS 15 / student / term</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.5rem' }}>
                    <span>Active Roster:</span>
                    <strong>{learners.length} Students</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>Term Total:</span>
                    <span>GHS {learners.length * 15}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* MODALS */}
        {isRegisterModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(11,14,30,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '2000' }}>
            <div className="card" style={{ width: '100%', maxWidth: '380px', padding: '1.5rem', background: 'white' }}>
              <div style={{ display: 'flex', justifyItems: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                <strong style={{ marginRight: 'auto' }}>Register Student</strong>
                <X size={16} style={{ cursor: 'pointer' }} onClick={() => setIsRegisterModalOpen(false)} />
              </div>
              <form onSubmit={handleAddLearner}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-control" value={newLearner.name} onChange={(e) => setNewLearner(prev => ({ ...prev, name: e.target.value }))} required />
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Class</label>
                  <select className="form-control" value={newLearner.class} onChange={(e) => setNewLearner(prev => ({ ...prev, class: e.target.value }))} style={{ height: '40px' }}>
                    <option value="JHS 1">JHS 1</option>
                    <option value="JHS 2">JHS 2</option>
                    <option value="JHS 3">JHS 3</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Parent Mobile</label>
                  <input type="tel" className="form-control" value={newLearner.parent} onChange={(e) => setNewLearner(prev => ({ ...prev, parent: e.target.value }))} placeholder="+233 24..." />
                </div>
                <button type="submit" className="btn btn-primary w-full">Save Student</button>
              </form>
            </div>
          </div>
        )}

        {isTopUpModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(11,14,30,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '2000' }}>
            <div className="card" style={{ width: '100%', maxWidth: '380px', padding: '1.5rem', background: 'white' }}>
              <div style={{ display: 'flex', justifyItems: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                <strong style={{ marginRight: 'auto' }}>Record Fee Deposit</strong>
                <X size={16} style={{ cursor: 'pointer' }} onClick={() => setIsTopUpModalOpen(false)} />
              </div>
              <form onSubmit={handleTopUp}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Channel</label>
                  <select className="form-control" value={topUpDetails.channel} onChange={(e) => setTopUpDetails(prev => ({ ...prev, channel: e.target.value }))} style={{ height: '40px' }}>
                    <option value="MTN MoMo">MTN MoMo</option>
                    <option value="Telecel Cash">Telecel Cash</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Amount (GHS)</label>
                  <input type="number" className="form-control" value={topUpDetails.amount} onChange={(e) => setTopUpDetails(prev => ({ ...prev, amount: e.target.value }))} required />
                </div>
                <button type="submit" className="btn btn-primary w-full">Record Payment</button>
              </form>
            </div>
          </div>
        )}

      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER STANDARD EDITION PORTAL (GOD headteacher)
  // -------------------------------------------------------------
  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', width: '100%', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-light)', background: '#F8FAFC' }}>
      
      {/* 1. OS TITLE BAR */}
      <div style={{ display: 'flex', alignItems: 'center', background: '#0D1B2A', padding: '0.75rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', gap: '6px', marginRight: '1.5rem' }}>
          <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#EF4444', display: 'inline-block' }}></span>
          <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#F59E0B', display: 'inline-block' }}></span>
          <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }}></span>
        </div>
        <span style={{ flex: 1, color: '#94A3B8', fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', padding: '0.25rem 1.5rem', borderRadius: '4px', fontFamily: 'monospace', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          app.labouredu.com/dashboard/god
        </span>
      </div>

      {/* 2. MAIN LAYOUT SHELL */}
      <div style={{ display: 'flex', flexWrap: 'nowrap', minHeight: '520px', background: '#F8FAFC' }} className="mockup-frame">
        
        {/* SIDEBAR NAVIGATION PANEL (Royal Blue) */}
        <div style={{
          width: '240px',
          background: '#1D4ED8', 
          color: '#FFFFFF',
          padding: '1.25rem 0.75rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0
        }} className="mockup-sidebar">
          
          <div>
            {/* School Profile Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyItems: 'space-between', background: 'rgba(255,255,255,0.08)', padding: '0.75rem', borderRadius: '12px', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                {renderCrest()}
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                  <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#FFFFFF' }}>GOD</span>
                  <span style={{ fontSize: '0.7rem', color: '#BFDBFE' }}>Headteacher Portal</span>
                </div>
              </div>
            </div>

            {/* Sidebar Categories */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              {/* Category: Overview */}
              <div>
                <span style={{ fontSize: '0.65rem', fontWeight: '700', color: '#93C5FD', letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem', paddingLeft: '0.5rem' }}>Overview</span>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  background: activeView === 'dashboard' ? '#C27807' : 'transparent',
                  color: '#FFFFFF',
                  padding: '0.65rem 0.75rem',
                  borderRadius: '12px',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }} onClick={() => setActiveView('dashboard')}>
                  <Layers size={16} />
                  <span>Dashboard</span>
                </div>
              </div>

              {/* Category: Academics */}
              <div>
                <span style={{ fontSize: '0.65rem', fontWeight: '700', color: '#93C5FD', letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem', paddingLeft: '0.5rem' }}>Academics</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {[
                    { id: 'learners', label: 'Learners', icon: <Users size={16} /> },
                    { id: 'score', label: 'Score Entry', icon: <FileText size={16} /> },
                    { id: 'reports', label: 'Reports', icon: <BookOpen size={16} /> }
                  ].map((item, idx) => (
                    <div key={idx} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      color: '#E0F2FE',
                      background: activeView === item.id ? 'rgba(255,255,255,0.15)' : 'transparent',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '8px',
                      fontSize: '0.8rem',
                      fontWeight: '500',
                      cursor: 'pointer'
                    }} onClick={() => {
                      setActiveView(item.id);
                      if (item.id !== 'learners') setStudentSubView('list');
                    }}>
                      {item.icon}
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Sidebar Profile footer */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#F59E0B', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700' }}>
                AG
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#FFFFFF' }}>AYANUVI GODSWAY</span>
                <span style={{ fontSize: '0.65rem', color: '#93C5FD' }}>Super Admin • GOD - 0001</span>
              </div>
            </div>

            {/* Offline Sync Status Indicator */}
            <div style={{ background: '#0F172A', padding: '0.5rem 0.75rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.7rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }}></span>
                <span style={{ color: '#94A3B8' }}>System Online</span>
              </div>
              <RefreshCw size={12} color="#94A3B8" />
            </div>
          </div>

        </div>

        {/* MAIN PANEL CONTENT SPACE */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          
          {/* HEADER TOP BAR */}
          <div style={{
            height: '60px',
            background: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            padding: '0 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            
            {/* Title / Crest */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {renderCrest()}
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                <span style={{ fontWeight: '700', fontSize: '0.85rem', color: '#0F172A' }}>Dashboard</span>
                <span style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: '500' }}>GOD</span>
              </div>
            </div>

            {/* Right button Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div onClick={() => setIsTopUpModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#DBEAFE', color: '#1E40AF', padding: '6px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}>
                <Wallet size={12} />
                <span>Top Up</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#DCFCE7', color: '#15803D', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '600', border: '1px solid #15803D' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#15803D', display: 'inline-block' }}></span>
                <span>Online</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#0D9488', color: 'white', padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600' }}>
                <Compass size={12} />
                <span>Guide</span>
              </div>
              <div style={{ border: '1px solid #EF4444', color: '#EF4444', padding: '4px', borderRadius: '6px', cursor: 'pointer' }}>
                <LogOut size={14} />
              </div>
            </div>

          </div>

          {/* MAIN PAGE BODY PANEL */}
          <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto' }}>
            
            {/* VIEW 1: DASHBOARD */}
            {activeView === 'dashboard' && (
              <div className="animate-slide-up">
                {/* WELCOME BANNER */}
                <div style={{
                  background: 'linear-gradient(135deg, #101F42 0%, #3B3C3A 50%, #B25D07 100%)',
                  borderRadius: '16px',
                  padding: '1.5rem 2rem',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1.5rem',
                  boxShadow: 'var(--shadow-md)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ background: '#FFFFFF', padding: '4px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {renderCrest()}
                    </div>
                    <div>
                      <h3 style={{ color: '#FFFFFF', fontSize: '1.25rem', fontWeight: '700', margin: '0 0 0.25rem' }}>Welcome back, AYANUVI</h3>
                      <div style={{ fontSize: '0.8rem', color: '#E2E8F0', fontWeight: '500' }}>
                        Headteacher Portal • GOD <span style={{ fontStyle: 'italic', marginLeft: '0.5rem', opacity: '0.8' }}>"AM THE LORD YOUR GOD"</span>
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(4px)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Clock size={12} />
                    <span>Tuesday, 4 August 2026</span>
                  </div>
                </div>

                {/* 4 SUMMARY METRICS CARDS */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                  
                  <div style={{ background: '#FFFFFF', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', borderLeft: '4px solid #0D9488', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '110px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#0D9488', background: 'rgba(13,148,136,0.08)', padding: '4px', borderRadius: '6px' }}><Users size={16} /></span>
                      <span style={{ color: '#16A34A', background: '#DCFCE7', fontSize: '0.65rem', fontWeight: '700', padding: '2px 6px', borderRadius: '4px' }}>ACTIVE</span>
                    </div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#1E3A8A', lineHeight: 1 }}>{learners.length}</div>
                      <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '500' }}>Total Learners</span>
                    </div>
                  </div>

                  <div style={{ background: '#FFFFFF', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', borderLeft: '4px solid #16A34A', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '110px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#16A34A', background: 'rgba(22,163,74,0.08)', padding: '4px', borderRadius: '6px' }}><Users size={16} /></span>
                      <span style={{ color: '#15803D', background: '#DCFCE7', fontSize: '0.65rem', fontWeight: '700', padding: '2px 6px', borderRadius: '4px' }}>STAFF</span>
                    </div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#1E3A8A', lineHeight: 1 }}>{teachers.length}</div>
                      <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '500' }}>Active Teachers</span>
                    </div>
                  </div>

                  <div style={{ background: '#FFFFFF', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', borderLeft: '4px solid #16A34A', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '110px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#16A34A', background: 'rgba(22,163,74,0.08)', padding: '4px', borderRadius: '6px' }}><BookOpen size={16} /></span>
                    </div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#1E3A8A', lineHeight: 1 }}>3</div>
                      <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '500' }}>Subjects Registered</span>
                    </div>
                  </div>

                  <div style={{ background: '#FFFFFF', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', borderLeft: '4px solid #0D9488', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '110px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#0D9488', background: 'rgba(13,148,136,0.08)', padding: '4px', borderRadius: '6px' }}><Building size={16} /></span>
                    </div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#1E3A8A', lineHeight: 1 }}>3</div>
                      <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '500' }}>School Classes</span>
                    </div>
                  </div>

                </div>

                {/* QUICK ACTIONS ROW LIST */}
                <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0F172A', marginBottom: '0.75rem' }}>Quick Actions</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  
                  <div 
                    onClick={() => setActiveView('wallet')}
                    style={{ background: '#FFFFFF', padding: '1rem 1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                    className="hover-card-border"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ color: '#0D9488', background: 'rgba(13,148,136,0.08)', padding: '8px', borderRadius: '8px' }}>
                        <Wallet size={18} />
                      </span>
                      <div>
                        <strong style={{ fontSize: '0.9rem', color: '#0F172A', display: 'block' }}>School Wallet & Subscriptions</strong>
                        <span style={{ fontSize: '0.75rem', color: '#64748B' }}>View balance, term deduction & top up</span>
                      </div>
                    </div>
                    <ChevronRight size={18} color="#94A3B8" />
                  </div>

                  <div 
                    onClick={() => setIsRegisterModalOpen(true)}
                    style={{ background: '#FFFFFF', padding: '1rem 1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                    className="hover-card-border"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ color: '#0D9488', background: 'rgba(13,148,136,0.08)', padding: '8px', borderRadius: '8px' }}>
                        <UserCheck size={18} />
                      </span>
                      <div>
                        <strong style={{ fontSize: '0.9rem', color: '#0F172A', display: 'block' }}>Register Learner</strong>
                        <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Add a new learner to the system</span>
                      </div>
                    </div>
                    <ChevronRight size={18} color="#94A3B8" />
                  </div>

                </div>
              </div>
            )}

            {/* VIEW 2: LEARNERS */}
            {activeView === 'learners' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <strong style={{ fontSize: '0.95rem' }}>Registered Learners Directory</strong>
                  <button type="button" onClick={() => setIsRegisterModalOpen(true)} style={{ background: '#1D4ED8', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
                    + Add New Learner
                  </button>
                </div>
                <div className="table-container">
                  <table className="pricing-table" style={{ fontSize: '0.85rem' }}>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Class</th>
                        <th>Parent Contact</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {learners.map(student => (
                        <tr key={student.id}>
                          <td style={{ fontFamily: 'monospace' }}>{student.id}</td>
                          <td style={{ fontWeight: 600 }}>{student.name}</td>
                          <td>{student.class}</td>
                          <td style={{ color: 'var(--text-muted)' }}>{student.parent}</td>
                          <td><span style={{ background: '#DCFCE7', color: '#16A34A', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700 }}>{student.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VIEW 3: SCORE ENTRY */}
            {activeView === 'score' && (
              <div>
                <div style={{ marginBottom: '1.25rem', background: '#EFF6FF', padding: '1rem', borderRadius: '12px', border: '1px solid #BFDBFE' }}>
                  <strong style={{ display: 'block', fontSize: '0.85rem', color: '#1E40AF' }}>Continuous Assessment Log: JHS 2 Mathematics</strong>
                  <span style={{ fontSize: '0.75rem', color: '#1E40AF' }}>Grade values recalculate in real-time as you enter test and exam marks.</span>
                </div>

                <div className="table-container">
                  <table className="pricing-table" style={{ fontSize: '0.825rem' }}>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Class Test (30)</th>
                        <th>Final Exam (70)</th>
                        <th>Total</th>
                        <th>Grade</th>
                        <th>Remark</th>
                      </tr>
                    </thead>
                    <tbody>
                      {learners.filter(s => s.class === "JHS 2").map(student => {
                        const scoreData = grades[student.id] || { test: 0, exam: 0 };
                        const total = scoreData.test + scoreData.exam;
                        const gradeInfo = getGradeInfo(total);
                        return (
                          <tr key={student.id}>
                            <td style={{ fontFamily: 'monospace' }}>{student.id}</td>
                            <td style={{ fontWeight: 600 }}>{student.name}</td>
                            <td>
                              <input 
                                type="number" 
                                value={scoreData.test}
                                onChange={(e) => handleGradeChange(student.id, 'test', e.target.value)}
                                style={{ width: '60px', padding: '4px', border: '1px solid #CBD5E1', borderRadius: '4px' }}
                              />
                            </td>
                            <td>
                              <input 
                                type="number" 
                                value={scoreData.exam}
                                onChange={(e) => handleGradeChange(student.id, 'exam', e.target.value)}
                                style={{ width: '60px', padding: '4px', border: '1px solid #CBD5E1', borderRadius: '4px' }}
                              />
                            </td>
                            <td style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>{total}</td>
                            <td><span style={{ background: 'var(--primary-blue-light)', color: 'var(--primary-blue)', padding: '2px 6px', borderRadius: '4px', fontWeight: 800 }}>{gradeInfo.letter}</span></td>
                            <td>{gradeInfo.remark}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VIEW 4: REPORTS */}
            {activeView === 'reports' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
                <div className="card" style={{ padding: '1.5rem' }}>
                  <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem' }}>Compile Dossier Progress</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                      <span>Class: <strong>JHS 2 (Mathematics)</strong></span>
                      <span>Records: <strong>{learners.filter(s => s.class === "JHS 2").length} Students</strong></span>
                    </div>

                    {isCompiling ? (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '4px' }}>
                          <span>Compiling files...</span>
                          <span>{compileProgress}%</span>
                        </div>
                        <div style={{ height: '6px', background: '#F1F5F9', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${compileProgress}%`, background: '#1D4ED8', transition: 'width 0.2s' }} />
                        </div>
                      </div>
                    ) : isCompiled ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--success)', fontSize: '0.8rem', fontWeight: 600 }}>
                        <Check size={14} /> Dossier Compiled Successfully.
                      </div>
                    ) : null}

                    <button type="button" onClick={startCompiling} disabled={isCompiling} style={{ background: '#1D4ED8', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>
                      {isCompiled ? "Re-Compile" : "Compile JHS 2 Dossiers"}
                    </button>
                  </div>
                </div>

                <div className="card" style={{ padding: '1.5rem', background: '#F8FAFC', border: '1px dashed #CBD5E1' }}>
                  <span style={{ fontSize: '0.65rem', color: '#64748B', fontWeight: 700, display: 'block', marginBottom: '0.5rem' }}>Dossier Preview</span>
                  {isCompiled ? (
                    <div style={{ background: 'white', padding: '0.75rem', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '0.7rem' }}>
                      <strong>GOD PREPARATORY JHS</strong>
                      <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '0.25rem', marginBottom: '0.5rem' }} />
                      Student: <strong>Ekow Mensah</strong><br />
                      Math Total: <strong>{grades["GOD-001"].test + grades["GOD-001"].exam}</strong> (Grade: {getGradeInfo(grades["GOD-001"].test + grades["GOD-001"].exam).letter})
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Click Compile to view the report card preview.</span>
                  )}
                </div>
              </div>
            )}

            {/* VIEW 5: WALLET */}
            {activeView === 'wallet' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
                <div>
                  <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: '12px', border: '1px solid #E2E8F0', borderLeft: '4px solid #1D4ED8', marginBottom: '1.5rem' }}>
                    <span style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 700, letterSpacing: '0.05em' }}>SCHOOL LEDGER BALANCE</span>
                    <h3 style={{ margin: '0.25rem 0 0.5rem 0', fontSize: '2.25rem', fontWeight: 800, color: '#0F172A' }}>GHS {walletBalance.toLocaleString()}</h3>
                    <button type="button" onClick={() => setIsTopUpModalOpen(true)} style={{ background: '#1D4ED8', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
                      + Record Fee Collection (Top Up)
                    </button>
                  </div>

                  <h4 style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 700, marginBottom: '0.75rem' }}>Recent Ledger Activities</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {transactions.map(t => (
                      <div key={t.id} style={{ background: 'white', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', justifyItems: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                        <div style={{ marginRight: 'auto' }}>
                          <strong style={{ display: 'block', color: '#0F172A' }}>{t.student}</strong>
                          <span style={{ color: '#64748B' }}>{t.date} via {t.channel}</span>
                        </div>
                        <strong style={{ color: '#16A34A' }}>+ GHS {t.amount}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card" style={{ padding: '1.5rem' }}>
                  <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.85rem' }}>Subscription Operations</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.5rem' }}>
                      <span>Billing Level:</span>
                      <strong>Standard Plan</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.5rem' }}>
                      <span>Billing Rate:</span>
                      <strong>GHS 8 / student / term</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.5rem' }}>
                      <span>Active Roster:</span>
                      <strong>{learners.length} Students</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                      <span>Term Total:</span>
                      <span>GHS {learners.length * 8}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* MODALS */}
      {isRegisterModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(11,14,30,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '2000' }}>
          <div className="card" style={{ width: '100%', maxWidth: '380px', padding: '1.5rem', background: 'white' }}>
            <div style={{ display: 'flex', justifyItems: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              <strong style={{ marginRight: 'auto' }}>Register Student</strong>
              <X size={16} style={{ cursor: 'pointer' }} onClick={() => setIsRegisterModalOpen(false)} />
            </div>
            <form onSubmit={handleAddLearner}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" value={newLearner.name} onChange={(e) => setNewLearner(prev => ({ ...prev, name: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Class</label>
                <select className="form-control" value={newLearner.class} onChange={(e) => setNewLearner(prev => ({ ...prev, class: e.target.value }))} style={{ height: '40px' }}>
                  <option value="JHS 1">JHS 1</option>
                  <option value="JHS 2">JHS 2</option>
                  <option value="JHS 3">JHS 3</option>
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Parent Mobile</label>
                <input type="tel" className="form-control" value={newLearner.parent} onChange={(e) => setNewLearner(prev => ({ ...prev, parent: e.target.value }))} placeholder="+233 24..." />
              </div>
              <button type="submit" className="btn btn-primary w-full">Save Student</button>
            </form>
          </div>
        </div>
      )}

      {isTopUpModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(11,14,30,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '2000' }}>
          <div className="card" style={{ width: '100%', maxWidth: '380px', padding: '1.5rem', background: 'white' }}>
            <div style={{ display: 'flex', justifyItems: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              <strong style={{ marginRight: 'auto' }}>Record Fee Deposit</strong>
              <X size={16} style={{ cursor: 'pointer' }} onClick={() => setIsTopUpModalOpen(false)} />
            </div>
            <form onSubmit={handleTopUp}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Channel</label>
                <select className="form-control" value={topUpDetails.channel} onChange={(e) => setTopUpDetails(prev => ({ ...prev, channel: e.target.value }))} style={{ height: '40px' }}>
                  <option value="MTN MoMo">MTN MoMo</option>
                  <option value="Telecel Cash">Telecel Cash</option>
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Amount (GHS)</label>
                <input type="number" className="form-control" value={topUpDetails.amount} onChange={(e) => setTopUpDetails(prev => ({ ...prev, amount: e.target.value }))} required />
              </div>
              <button type="submit" className="btn btn-primary w-full">Record Payment</button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
