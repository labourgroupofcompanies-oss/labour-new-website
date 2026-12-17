import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Award, RotateCcw, BookOpen, CheckCircle2, HelpCircle } from 'lucide-react';
import SEO from '../components/SEO';
import FaqAccordion from '../components/FaqAccordion';
import AdSlot from '../components/AdSlot';

const GRADE_BANDS = [
  { grade: 1, min: 80, max: 100, remark: 'Highest', sbc: 'Exceeding Expectations (EE)', color: '#059669' },
  { grade: 2, min: 75, max: 79.99, remark: 'Higher', sbc: 'Exceeding Expectations (EE)', color: '#10b981' },
  { grade: 3, min: 70, max: 74.99, remark: 'High', sbc: 'Meeting Expectations (ME)', color: '#2563eb' },
  { grade: 4, min: 65, max: 69.99, remark: 'High Average', sbc: 'Meeting Expectations (ME)', color: '#3b82f6' },
  { grade: 5, min: 60, max: 64.99, remark: 'Average', sbc: 'Meeting Expectations (ME)', color: '#0284c7' },
  { grade: 6, min: 50, max: 59.99, remark: 'Low Average', sbc: 'Approaching Expectations (AE)', color: '#d97706' },
  { grade: 7, min: 45, max: 49.99, remark: 'Low', sbc: 'Approaching Expectations (AE)', color: '#ea580c' },
  { grade: 8, min: 40, max: 44.99, remark: 'Lower', sbc: 'Developing (D)', color: '#dc2626' },
  { grade: 9, min: 0, max: 39.99, remark: 'Lowest', sbc: 'Developing (D)', color: '#991b1b' },
];

function getGradeInfo(score) {
  const safe = Math.max(0, Math.min(100, Number(score) || 0));
  return GRADE_BANDS.find((b) => safe >= b.min) || GRADE_BANDS[GRADE_BANDS.length - 1];
}

function getAggregateStanding(aggregate) {
  if (aggregate <= 10) {
    return {
      label: 'Distinction (Top Category A Competitive)',
      color: '#059669',
      note: 'Strong competitive standing for premier Category A Senior High Schools across Ghana.',
    };
  }
  if (aggregate <= 15) {
    return {
      label: 'Very Good (Category A & B Competitive)',
      color: '#2563eb',
      note: 'Well positioned for selective Category A and Category B SHS programmes.',
    };
  }
  if (aggregate <= 24) {
    return {
      label: 'Good Credit Standing (Category B & C)',
      color: '#0284c7',
      note: 'Solid qualification for Senior High School and TVET placement under CSSPS.',
    };
  }
  if (aggregate <= 30) {
    return {
      label: 'Satisfactory Pass (SHS / TVET Eligible)',
      color: '#d97706',
      note: 'Qualifies for CSSPS placement; targeted revision in core subjects can improve options.',
    };
  }
  return {
    label: 'Needs Remediation (Target Below 30)',
    color: '#dc2626',
    note: 'Focus on strengthening English, Mathematics, Science, and Social Studies before final BECE.',
  };
}

const DEFAULT_ELECTIVES = [
  { id: 'rme', name: 'Religious & Moral Education (RME)', score: 78 },
  { id: 'computing', name: 'Computing / ICT', score: 82 },
  { id: 'career', name: 'Career Technology', score: 71 },
  { id: 'creative', name: 'Creative Arts & Design', score: 74 },
  { id: 'ghlang', name: 'Ghanaian Language', score: 68 },
];

const TOOLS_FAQS = [
  {
    question: 'How is the GES 50:50 SBA terminal score calculated?',
    answer:
      'Under the 50:50 system, a learner’s continuous assessment tasks (class exercises, tests, projects, and homework) are totaled and scaled to 50%, while the end-of-term examination (usually marked out of 100) is divided by 2 to contribute the remaining 50%. Adding both scaled marks gives the final percentage out of 100.',
  },
  {
    question: 'Does every school in Ghana use 50:50, or do some still use 30:70?',
    answer:
      'While the Standard-Based Curriculum (SBC) and Common Core Programme emphasize a balanced 50:50 continuous assessment and exam ratio, some private schools and JHS mock examinations still use 30% class score and 70% exam score. Our calculator lets you toggle between 50:50 and 30:70 instantly.',
  },
  {
    question: 'Which subjects count in the WAEC BECE 6-subject aggregate?',
    answer:
      'The BECE aggregate is computed from 6 subjects: the 4 compulsory Core subjects (English Language, Mathematics, Integrated Science, and Social Studies) plus the candidate’s best 2 other subjects (such as Computing, RME, Career Technology, Creative Arts & Design, Ghanaian Language, or French).',
  },
  {
    question: 'What is the best possible BECE aggregate?',
    answer:
      'Aggregate 6 is the highest possible BECE score—achieved by earning Grade 1 in all four core subjects and in the best two elective subjects (1 + 1 + 1 + 1 + 1 + 1 = 6). Lower aggregate numbers indicate stronger overall performance.',
  },
];

export default function Tools() {
  // Tool 1: GES SBA Calculator state
  const [ratioMode, setRatioMode] = useState('50-50'); // '50-50' | '30-70'
  const [exercises, setExercises] = useState(24);
  const [classTests, setClassTests] = useState(25);
  const [projects, setProjects] = useState(17);
  const [homework, setHomework] = useState(16);
  const [examRaw, setExamRaw] = useState(74);

  // Tool 2: BECE Aggregate Calculator state
  const [coreScores, setCoreScores] = useState({
    english: 78,
    maths: 82,
    science: 75,
    social: 80,
  });
  const [electives, setElectives] = useState(DEFAULT_ELECTIVES);

  const sbaResult = useMemo(() => {
    const classWeight = ratioMode === '50-50' ? 50 : 30;
    const examWeight = ratioMode === '50-50' ? 50 : 70;

    const rawClassTotal =
      Math.max(0, Math.min(30, Number(exercises) || 0)) +
      Math.max(0, Math.min(30, Number(classTests) || 0)) +
      Math.max(0, Math.min(20, Number(projects) || 0)) +
      Math.max(0, Math.min(20, Number(homework) || 0));

    const safeExam = Math.max(0, Math.min(100, Number(examRaw) || 0));
    const scaledClass = (rawClassTotal / 100) * classWeight;
    const scaledExam = (safeExam / 100) * examWeight;
    const finalTotal = Number((scaledClass + scaledExam).toFixed(1));
    const gradeInfo = getGradeInfo(finalTotal);

    return {
      classWeight,
      examWeight,
      rawClassTotal,
      scaledClass: Number(scaledClass.toFixed(1)),
      scaledExam: Number(scaledExam.toFixed(1)),
      finalTotal,
      gradeInfo,
    };
  }, [ratioMode, exercises, classTests, projects, homework, examRaw]);

  const beceResult = useMemo(() => {
    const coreEntries = [
      { key: 'english', name: 'English Language', score: coreScores.english },
      { key: 'maths', name: 'Mathematics', score: coreScores.maths },
      { key: 'science', name: 'Integrated Science', score: coreScores.science },
      { key: 'social', name: 'Social Studies', score: coreScores.social },
    ].map((item) => ({
      ...item,
      grade: getGradeInfo(item.score).grade,
    }));

    const electiveEntries = electives.map((el) => ({
      ...el,
      grade: getGradeInfo(el.score).grade,
    }));

    // Sort electives by lowest grade number (best), tie-breaking by highest score
    const sortedElectives = [...electiveEntries].sort((a, b) => {
      if (a.grade !== b.grade) return a.grade - b.grade;
      return (Number(b.score) || 0) - (Number(a.score) || 0);
    });

    const bestTwo = sortedElectives.slice(0, 2);
    const bestTwoIds = new Set(bestTwo.map((e) => e.id));

    const coreSum = coreEntries.reduce((acc, c) => acc + c.grade, 0);
    const electiveSum = bestTwo.reduce((acc, e) => acc + e.grade, 0);
    const aggregate = coreSum + electiveSum;

    return {
      coreEntries,
      electiveEntries,
      bestTwo,
      bestTwoIds,
      coreSum,
      electiveSum,
      aggregate,
      standing: getAggregateStanding(aggregate),
    };
  }, [coreScores, electives]);

  const resetSba = () => {
    setExercises(24);
    setClassTests(25);
    setProjects(17);
    setHomework(16);
    setExamRaw(74);
  };

  const resetBece = () => {
    setCoreScores({ english: 78, maths: 82, science: 75, social: 80 });
    setElectives(DEFAULT_ELECTIVES);
  };

  const inputStyle = {
    width: '100%',
    padding: '0.6rem 0.75rem',
    borderRadius: '8px',
    border: '1px solid var(--border-light)',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    backgroundColor: '#ffffff',
    color: 'var(--dark-navy)',
  };

  return (
    <div>
      <SEO pageKey="tools" />

      {/* Header */}
      <section className="section section-muted" style={{ paddingTop: '3.5rem', paddingBottom: '2.75rem' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          <span className="badge">Free Ghana School Assessment Tools</span>
          <h1 style={{ marginBottom: '0.75rem' }}>
            GES SBA 50:50 Score &amp; BECE Aggregate Calculators
          </h1>
          <p className="lead" style={{ marginBottom: 0 }}>
            Accurately scale continuous assessment marks, verify terminal grades, and estimate WAEC
            BECE 6-subject aggregates directly in your browser—free for Ghanaian teachers,
            headteachers, JHS candidates, and parents.
          </p>
        </div>
      </section>

      {/* Calculators Section */}
      <section className="section">
        <div className="container" style={{ maxWidth: '960px' }}>
          {/* TOOL 1: GES SBA CALCULATOR */}
          <div
            id="sba-calculator"
            className="card"
            style={{
              padding: '2rem',
              marginBottom: '2.5rem',
              borderRadius: '14px',
              backgroundColor: '#ffffff',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--primary-blue-light)',
                    color: 'var(--primary-blue)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Calculator size={20} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.35rem' }}>1. GES SBA Terminal Score Calculator</h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    Enter raw term assessment marks (out of 100) and end-of-term exam score (out of 100).
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setRatioMode('50-50')}
                  className={ratioMode === '50-50' ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                >
                  50:50 (SBC/CCP)
                </button>
                <button
                  type="button"
                  onClick={() => setRatioMode('30-70')}
                  className={ratioMode === '30-70' ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                >
                  30:70 (Classic)
                </button>
                <button
                  type="button"
                  onClick={resetSba}
                  title="Reset sample values"
                  className="btn btn-secondary"
                  style={{ padding: '0.45rem 0.7rem', fontSize: '0.82rem' }}
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>

            <div className="grid grid-2" style={{ gap: '1.75rem', alignItems: 'start' }}>
              {/* Inputs */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div className="grid grid-2" style={{ gap: '0.85rem' }}>
                  <label style={{ display: 'block' }}>
                    <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '4px' }}>
                      Class Exercises (max 30)
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      value={exercises}
                      onChange={(e) => setExercises(e.target.value)}
                      style={inputStyle}
                    />
                  </label>
                  <label style={{ display: 'block' }}>
                    <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '4px' }}>
                      Class Tests / Quizzes (max 30)
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      value={classTests}
                      onChange={(e) => setClassTests(e.target.value)}
                      style={inputStyle}
                    />
                  </label>
                </div>

                <div className="grid grid-2" style={{ gap: '0.85rem' }}>
                  <label style={{ display: 'block' }}>
                    <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '4px' }}>
                      Project / Group Work (max 20)
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      value={projects}
                      onChange={(e) => setProjects(e.target.value)}
                      style={inputStyle}
                    />
                  </label>
                  <label style={{ display: 'block' }}>
                    <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '4px' }}>
                      Homework / Tasks (max 20)
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      value={homework}
                      onChange={(e) => setHomework(e.target.value)}
                      style={inputStyle}
                    />
                  </label>
                </div>

                <label style={{ display: 'block' }}>
                  <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '4px' }}>
                    End-of-Term Examination Raw Score (out of 100)
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={examRaw}
                    onChange={(e) => setExamRaw(e.target.value)}
                    style={inputStyle}
                  />
                </label>
              </div>

              {/* Live Result Card */}
              <div
                style={{
                  backgroundColor: 'var(--bg-light)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '12px',
                  padding: '1.5rem',
                }}
              >
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Computed Terminal Result ({ratioMode})
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', margin: '0.5rem 0 1rem' }}>
                  <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--dark-navy)', lineHeight: 1 }}>
                    {sbaResult.finalTotal}%
                  </span>
                  <span
                    style={{
                      backgroundColor: sbaResult.gradeInfo.color,
                      color: '#ffffff',
                      padding: '0.25rem 0.7rem',
                      borderRadius: '999px',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                    }}
                  >
                    Grade {sbaResult.gradeInfo.grade} • {sbaResult.gradeInfo.remark}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.45rem', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Raw SBA Total (out of 100):</span>
                    <strong>{sbaResult.rawClassTotal} / 100</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.45rem', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Scaled Class Score ({sbaResult.classWeight}%):</span>
                    <strong>{sbaResult.scaledClass} / {sbaResult.classWeight}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.45rem', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Scaled Exam Score ({sbaResult.examWeight}%):</span>
                    <strong>{sbaResult.scaledExam} / {sbaResult.examWeight}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>NaCCA SBC Proficiency:</span>
                    <strong style={{ color: sbaResult.gradeInfo.color }}>{sbaResult.gradeInfo.sbc}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TOOL 2: WAEC BECE 6-SUBJECT AGGREGATE CALCULATOR */}
          <div
            id="bece-calculator"
            className="card"
            style={{
              padding: '2rem',
              marginBottom: '2.5rem',
              borderRadius: '14px',
              backgroundColor: '#ffffff',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    backgroundColor: '#ecfdf5',
                    color: '#059669',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Award size={20} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.35rem' }}>2. WAEC BECE 6-Subject Aggregate Calculator</h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    Automatically combines the 4 Core Subjects + your Best 2 Elective Subjects.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={resetBece}
                className="btn btn-secondary"
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
              >
                <RotateCcw size={14} /> Reset Sample
              </button>
            </div>

            <div className="grid grid-2" style={{ gap: '1.75rem', alignItems: 'start' }}>
              {/* Core + Electives inputs */}
              <div>
                <h3 style={{ fontSize: '0.95rem', marginBottom: '0.75rem', color: 'var(--dark-navy)' }}>
                  4 Compulsory Core Subjects (Enter % Score)
                </h3>
                <div className="grid grid-2" style={{ gap: '0.75rem', marginBottom: '1.25rem' }}>
                  {beceResult.coreEntries.map((sub) => (
                    <label key={sub.key} style={{ display: 'block' }}>
                      <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>
                        <span>{sub.name}</span>
                        <span style={{ color: 'var(--primary-blue)' }}>Grade {sub.grade}</span>
                      </span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={coreScores[sub.key]}
                        onChange={(e) =>
                          setCoreScores((prev) => ({ ...prev, [sub.key]: e.target.value }))
                        }
                        style={inputStyle}
                      />
                    </label>
                  ))}
                </div>

                <h3 style={{ fontSize: '0.95rem', marginBottom: '0.75rem', color: 'var(--dark-navy)' }}>
                  Other Subjects (Best 2 Automatically Selected)
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {beceResult.electiveEntries.map((el, idx) => {
                    const isSelected = beceResult.bestTwoIds.has(el.id);
                    return (
                      <div
                        key={el.id}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 90px 85px',
                          gap: '0.6rem',
                          alignItems: 'center',
                          padding: '0.5rem 0.65rem',
                          borderRadius: '8px',
                          backgroundColor: isSelected ? '#eff6ff' : '#f8fafc',
                          border: isSelected ? '1px solid #bfdbfe' : '1px solid var(--border-light)',
                        }}
                      >
                        <span style={{ fontSize: '0.84rem', fontWeight: isSelected ? 700 : 500, color: 'var(--dark-navy)' }}>
                          {el.name} {isSelected && <span style={{ color: '#2563eb', fontSize: '0.74rem' }}>(Counted)</span>}
                        </span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          aria-label={`${el.name} percentage score`}
                          value={el.score}
                          onChange={(e) => {
                            const val = e.target.value;
                            setElectives((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, score: val } : item))
                            );
                          }}
                          style={{ ...inputStyle, padding: '0.4rem 0.55rem', fontSize: '0.88rem' }}
                        />
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, textAlign: 'right', color: isSelected ? '#1d4ed8' : 'var(--text-muted)' }}>
                          Grade {el.grade}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* BECE Aggregate Summary */}
              <div
                style={{
                  backgroundColor: 'var(--bg-light)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '12px',
                  padding: '1.5rem',
                }}
              >
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Estimated BECE Aggregate
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', margin: '0.5rem 0 0.75rem' }}>
                  <span style={{ fontSize: '2.75rem', fontWeight: 800, color: 'var(--dark-navy)', lineHeight: 1 }}>
                    Aggregate {beceResult.aggregate}
                  </span>
                </div>

                <div
                  style={{
                    display: 'inline-block',
                    backgroundColor: beceResult.standing.color,
                    color: '#ffffff',
                    padding: '0.3rem 0.75rem',
                    borderRadius: '999px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    marginBottom: '0.85rem',
                  }}
                >
                  {beceResult.standing.label}
                </div>

                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.1rem' }}>
                  {beceResult.standing.note}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.45rem', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>4 Core Subjects Subtotal:</span>
                    <strong>{beceResult.coreSum}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.45rem', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Best 2 Electives ({beceResult.bestTwo.map((e) => e.name.split(' ')[0]).join(' + ')}):</span>
                    <strong>{beceResult.electiveSum}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Total 6-Subject Aggregate:</span>
                    <strong>{beceResult.aggregate} (Range: 6 – 54)</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <AdSlot slot="tools-middle" />

          {/* EDUCATIONAL GUIDE & WORKED EXAMPLES */}
          <article
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid var(--border-light)',
              borderRadius: '14px',
              padding: '2rem',
              marginBottom: '2.5rem',
              lineHeight: 1.75,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem', color: 'var(--primary-blue)', fontWeight: 700, fontSize: '0.85rem' }}>
              <BookOpen size={16} /> COMPLETE REFERENCE GUIDE
            </div>
            <h2 style={{ marginTop: 0, marginBottom: '1rem' }}>
              How GES SBA Scaling &amp; WAEC BECE Grading Work in Practice
            </h2>

            <p>
              Every term in Ghanaian basic schools (KG 1 through JHS 3), teachers must convert
              ongoing classroom work into a standardized School-Based Assessment (SBA) score and
              combine it with end-of-term examination scripts. Understanding the exact math helps
              prevent broadsheet mistakes and ensures parents receive fair, transparent report cards.
            </p>

            <h3 style={{ marginTop: '1.5rem' }}>Worked Example: Converting Raw Marks to 50:50</h3>
            <p>
              Suppose a Basic 6 learner earns the following raw marks in Mathematics during Term 2:
            </p>
            <ul style={{ paddingLeft: '1.35rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              <li>Class Exercises: <strong>24 / 30</strong></li>
              <li>Class Tests: <strong>25 / 30</strong></li>
              <li>Group Project: <strong>17 / 20</strong></li>
              <li>Homework Assignments: <strong>16 / 20</strong></li>
              <li>End-of-Term Examination: <strong>74 / 100</strong></li>
            </ul>
            <p>
              First, add the four continuous assessment components: <code>24 + 25 + 17 + 16 = 82</code> out
              of 100. Scale that total to 50%: <code>(82 / 100) × 50 = 41.0</code>. Next, scale the
              end-of-term exam to 50%: <code>(74 / 100) × 50 = 37.0</code>. Finally, add both scaled
              halves: <code>41.0 + 37.0 = 78.0%</code>, which earns <strong>Grade 2 (Higher)</strong>.
            </p>

            <h3 style={{ marginTop: '1.75rem' }}>Standard 9-Point Grading Scale Reference</h3>
            <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid var(--border-light)' }}>
                    <th style={{ textAlign: 'left', padding: '0.65rem' }}>Grade</th>
                    <th style={{ textAlign: 'left', padding: '0.65rem' }}>Score Range</th>
                    <th style={{ textAlign: 'left', padding: '0.65rem' }}>Standard Remark</th>
                    <th style={{ textAlign: 'left', padding: '0.65rem' }}>NaCCA SBC Proficiency</th>
                  </tr>
                </thead>
                <tbody>
                  {GRADE_BANDS.map((band) => (
                    <tr key={band.grade} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '0.6rem 0.65rem', fontWeight: 700 }}>Grade {band.grade}</td>
                      <td style={{ padding: '0.6rem 0.65rem' }}>
                        {band.grade === 9 ? 'Below 40%' : `${band.min}% – ${Math.floor(band.max)}%`}
                      </td>
                      <td style={{ padding: '0.6rem 0.65rem' }}>{band.remark}</td>
                      <td style={{ padding: '0.6rem 0.65rem', color: 'var(--text-muted)' }}>{band.sbc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid var(--border-light)',
                borderRadius: '10px',
                padding: '1.25rem',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: 'var(--dark-navy)', marginBottom: '0.2rem' }}>
                  <CheckCircle2 size={16} color="var(--success)" /> Want to automate SBA for an entire school?
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Read our detailed GES SBA &amp; BECE articles or see how Labour Edu generates class broadsheets.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <Link to="/blog" className="btn btn-secondary" style={{ fontSize: '0.86rem' }}>
                  Read Education Blog
                </Link>
                <Link to="/guide" className="btn btn-primary" style={{ fontSize: '0.86rem' }}>
                  See How It Works
                </Link>
              </div>
            </div>
          </article>

          {/* FAQs */}
          <div style={{ maxWidth: '820px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
              <HelpCircle size={18} color="var(--primary-blue)" />
              <h2 style={{ margin: 0, fontSize: '1.4rem' }}>Frequently Asked Questions</h2>
            </div>
            <FaqAccordion items={TOOLS_FAQS} />
          </div>
        </div>
      </section>
    </div>
  );
}
