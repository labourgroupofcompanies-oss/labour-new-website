import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Plus,
  Play,
  Brain,
  PenLine,
  MessageCircle,
  Trash2,
  Users,
  Star,
  Search,
  CheckCircle2,
  ArrowLeft,
  School,
} from 'lucide-react';
import AdSlot from './AdSlot';
import { generateAiTopicQuiz } from '../lib/gameAi';
import {
  loadCompetitions,
  createCompetition,
  recordCompetitionResult,
  syncCompetitionsFromSupabase,
  fetchCompetitionByCode,
} from '../lib/gameStorage';

const CLASS_RANGES = [
  'Basic 1 – Basic 3',
  'Basic 4 – Basic 6',
  'JHS 1 – JHS 3',
  'SHS 1 – SHS 3',
];

const SUBJECTS = [
  'Mathematics',
  'Integrated Science',
  'English Language',
  'Social Studies',
  'Computing / ICT',
  'RME',
  'General Knowledge',
];

export default function CompetitionZone({
  profile,
  groups,
  schools = [],
  initialCompCode,
  onSwitchGroup,
  onCreateOrJoinGroup,
  onJoinSchool,
  onCompleteRound,
  onWeakSpotsChange,
  QuizRunnerComponent,
}) {
  const [subTab, setSubTab] = useState('list'); // 'list' | 'create' | 'schools' | 'teams'
  const [competitions, setCompetitions] = useState(loadCompetitions);
  const [activeComp, setActiveComp] = useState(() => {
    if (!initialCompCode) return null;
    return loadCompetitions().find((c) => c.code === initialCompCode.toUpperCase()) || null;
  });
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const [searchingCode, setSearchingCode] = useState(false);

  // Sync live cross-device competitions from Supabase on mount
  useEffect(() => {
    syncCompetitionsFromSupabase().then((res) => {
      if (res?.competitions) {
        setCompetitions(res.competitions);
      }
    });
  }, []);

  // If opened via a shared link (/games?comp=CODE), fetch it from Supabase even on another phone
  useEffect(() => {
    if (!initialCompCode) return;
    fetchCompetitionByCode(initialCompCode).then((found) => {
      if (found) setActiveComp(found);
    });
  }, [initialCompCode]);

  // Create Competition Form State
  const [createMode, setCreateMode] = useState('ai'); // 'ai' | 'manual'
  const [title, setTitle] = useState('');
  const [classRange, setClassRange] = useState('JHS 1 – JHS 3');
  const [subject, setSubject] = useState('Mathematics');
  const [topic, setTopic] = useState('');
  const [aiCount, setAiCount] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [draftQuestions, setDraftQuestions] = useState([]);
  const [publishedComp, setPublishedComp] = useState(null);
  const [formMsg, setFormMsg] = useState('');

  // Manual Question Builder State
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);
  const [qHint, setQHint] = useState('');

  // Team & School Form State
  const [teamCode, setTeamCode] = useState('');
  const [teamName, setTeamName] = useState('');
  const [teamMsg, setTeamMsg] = useState('');
  const [schoolNameInput, setSchoolNameInput] = useState('');
  const [schoolRegionInput, setSchoolRegionInput] = useState('Oti');
  const [regionFilter, setRegionFilter] = useState('All');
  const [schoolMsg, setSchoolMsg] = useState('');

  const handleJoinByCode = async (e) => {
    e.preventDefault();
    const code = joinCodeInput.trim().toUpperCase();
    if (!code) return;
    setSearchingCode(true);
    setJoinError('');
    const found = await fetchCompetitionByCode(code);
    setSearchingCode(false);
    if (found) {
      setCompetitions(loadCompetitions());
      setActiveComp(found);
      setJoinCodeInput('');
    } else {
      setJoinError(`No competition found with code "${code}".`);
    }
  };

  const handleGenerateAiQuestions = async () => {
    setGenerating(true);
    setFormMsg('');
    const res = await generateAiTopicQuiz(topic || subject, classRange, subject, aiCount);
    setDraftQuestions(res.questions || []);
    setGenerating(false);
    setFormMsg(`Generated ${res.questions.length} questions (${res.source === 'groq' ? 'MR. RAY' : 'Curriculum Bank'}). Review below and publish!`);
  };

  const handleAddManualQuestion = () => {
    if (!qText.trim() || !optA.trim() || !optB.trim()) {
      setFormMsg('Enter the question and at least options A and B.');
      return;
    }
    const options = [optA.trim(), optB.trim(), optC.trim() || 'None of the above', optD.trim() || 'All of the above'];
    const newQ = {
      q: qText.trim(),
      options,
      answer: Number(correctIdx),
      hint: qHint.trim() || 'Read the question carefully before choosing.',
      explanation: `Correct answer: ${options[Number(correctIdx)]}.`,
    };
    setDraftQuestions((prev) => [...prev, newQ]);
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectIdx(0);
    setQHint('');
    setFormMsg('');
  };

  const handlePublishCompetition = () => {
    if (draftQuestions.length === 0) {
      setFormMsg('Add or let MR. RAY generate at least 1 question before publishing.');
      return;
    }
    const { competition, competitions: updatedList } = createCompetition({
      title: title || `${subject} — ${topic || classRange}`,
      creator: profile.name,
      classRange,
      subject,
      topic: topic || 'Mixed',
      mode: createMode,
      questions: draftQuestions,
    });
    setCompetitions(updatedList);
    setPublishedComp(competition);
    setDraftQuestions([]);
    setTitle('');
    setTopic('');
    setFormMsg('');
  };

  const buildShareUrl = (comp) => {
    const link = `${window.location.origin}/games?comp=${encodeURIComponent(comp.code)}`;
    return `https://wa.me/?text=${encodeURIComponent(
      `Compete in "${comp.title}" (${comp.classRange} • ${comp.subject}) on Labour Edu! Code: ${comp.code}\nPlay here: ${link}`
    )}`;
  };

  // PLAYING A COMPETITION
  if (activeComp) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
          <button
            type="button"
            onClick={() => setActiveComp(null)}
            className="btn btn-secondary"
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.84rem', borderRadius: '999px' }}
          >
            <ArrowLeft size={14} /> Back to Competition Zone
          </button>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#6d28d9', backgroundColor: '#f5f3ff', padding: '0.3rem 0.7rem', borderRadius: '999px' }}>
            {activeComp.title} ({activeComp.code})
          </span>
        </div>

        <QuizRunnerComponent
          questions={activeComp.questions}
          topicLabel={`${activeComp.subject} • ${activeComp.classRange}`}
          profile={profile}
          onWeakSpotsChange={onWeakSpotsChange}
          onCompleteRound={(payload) => {
            onCompleteRound(payload);
            const nextList = recordCompetitionResult({
              code: activeComp.code,
              player: profile.name,
              team: profile.groupCode,
              score: payload.correct,
              total: payload.answered,
            });
            setCompetitions(nextList);
          }}
          onExit={() => setActiveComp(null)}
        />
      </div>
    );
  }

  const sortedGroups = [...groups].sort((a, b) => (b.score || 0) - (a.score || 0));
  const teamInviteUrl = `${window.location.origin}/games?group=${encodeURIComponent(profile.groupCode)}`;
  const teamWhatsapp = `https://wa.me/?text=${encodeURIComponent(
    `Join my team "${profile.groupName}" (Code: ${profile.groupCode}) on Labour Edu Competition Zone: ${teamInviteUrl}`
  )}`;

  return (
    <div>
      {/* Competition Zone Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.15rem' }}>
        <h3 style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
          <Trophy size={21} color="#6d28d9" /> Competition Zone
        </h3>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          <button
            type="button"
            onClick={() => { setSubTab('list'); setPublishedComp(null); }}
            className={`btn ${subTab === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.84rem', borderRadius: '999px' }}
          >
            <Play size={14} /> Compete
          </button>
          <button
            type="button"
            onClick={() => { setSubTab('create'); setPublishedComp(null); }}
            className={`btn ${subTab === 'create' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.84rem', borderRadius: '999px' }}
          >
            <Plus size={14} /> Create Quiz
          </button>
          <button
            type="button"
            onClick={() => { setSubTab('schools'); setPublishedComp(null); }}
            className={`btn ${subTab === 'schools' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.84rem', borderRadius: '999px' }}
          >
            <School size={14} /> Schools
          </button>
          <button
            type="button"
            onClick={() => { setSubTab('teams'); setPublishedComp(null); }}
            className={`btn ${subTab === 'teams' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.84rem', borderRadius: '999px' }}
          >
            <Users size={14} /> Teams
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: LIVE COMPETITIONS */}
      {subTab === 'list' && (
        <div>
          {/* Join by Code Bar */}
          <form onSubmit={handleJoinByCode} className="inline-game-form" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.15rem' }}>
            <input
              type="text"
              className="form-control"
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value)}
              placeholder="Enter Competition Code (e.g. SCI-101)"
              style={{ textTransform: 'uppercase' }}
            />
            <button type="submit" className="btn btn-primary" disabled={searchingCode} style={{ padding: '0.6rem 1rem' }}>
              <Search size={15} /> {searchingCode ? 'Finding...' : 'Join'}
            </button>
          </form>
          {joinError && <p style={{ color: '#dc2626', fontSize: '0.86rem', marginTop: '-0.65rem', marginBottom: '1rem' }}>{joinError}</p>}

          {/* Competitions List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {competitions.map((comp) => (
              <div
                key={comp.code}
                style={{
                  backgroundColor: '#ffffff',
                  border: '2px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '1.1rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.74rem', fontWeight: 800, backgroundColor: '#f5f3ff', color: '#6d28d9', padding: '2px 8px', borderRadius: '999px' }}>
                        {comp.code}
                      </span>
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '2px 8px', borderRadius: '999px' }}>
                        {comp.classRange}
                      </span>
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, backgroundColor: '#f1f5f9', color: '#334155', padding: '2px 8px', borderRadius: '999px' }}>
                        {comp.subject}
                      </span>
                    </div>
                    <h4 style={{ margin: '0 0 0.2rem', fontSize: '1.05rem', color: '#0f172a' }}>{comp.title}</h4>
                    <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      Topic: <strong>{comp.topic}</strong> &middot; {comp.questions.length} Questions &middot; By {comp.creator}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setActiveComp(comp)}
                      style={{ padding: '0.55rem 1rem', fontSize: '0.86rem', borderRadius: '10px' }}
                    >
                      <Play size={14} /> Compete
                    </button>
                    <a
                      href={buildShareUrl(comp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn"
                      style={{ backgroundColor: '#16a34a', color: '#ffffff', padding: '0.55rem 0.85rem', fontSize: '0.84rem', borderRadius: '10px' }}
                    >
                      <MessageCircle size={14} /> Share
                    </a>
                  </div>
                </div>

                {/* Mini Top-3 Leaderboard */}
                {comp.leaderboard && comp.leaderboard.length > 0 && (
                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.65rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {comp.leaderboard.slice(0, 3).map((entry, idx) => (
                      <span
                        key={idx}
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          backgroundColor: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '8px',
                          color: '#334155',
                        }}
                      >
                        #{idx + 1} {entry.player} ({entry.team}): <strong>{entry.score}/{entry.total}</strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CREATE COMPETITION (AI OR MANUAL) */}
      {subTab === 'create' && (
        <div>
          {publishedComp ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
              <CheckCircle2 size={42} color="#16a34a" style={{ marginBottom: '0.5rem' }} />
              <h3 style={{ marginBottom: '0.35rem' }}>Competition Ready!</h3>
              <p style={{ marginBottom: '1rem' }}>
                <strong>{publishedComp.title}</strong> is live with code{' '}
                <strong style={{ color: '#6d28d9' }}>{publishedComp.code}</strong>.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => { setActiveComp(publishedComp); setPublishedComp(null); }}
                >
                  <Play size={15} /> Play Now
                </button>
                <a
                  href={buildShareUrl(publishedComp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                  style={{ backgroundColor: '#16a34a', color: '#ffffff' }}
                >
                  <MessageCircle size={15} /> Invite Others on WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <div>
              {/* Mode Switch: AI Generate vs Write My Own */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.6rem', marginBottom: '1.15rem' }}>
                <button
                  type="button"
                  onClick={() => setCreateMode('ai')}
                  className={`btn ${createMode === 'ai' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '0.7rem', borderRadius: '10px', justifyContent: 'center' }}
                >
                  <Brain size={16} /> MR. RAY Generate
                </button>
                <button
                  type="button"
                  onClick={() => setCreateMode('manual')}
                  className={`btn ${createMode === 'manual' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '0.7rem', borderRadius: '10px', justifyContent: 'center' }}
                >
                  <PenLine size={16} /> Write My Own
                </button>
              </div>

              {/* Competition Details: Title, Class Range, Subject, Topic */}
              <div className="grid grid-2" style={{ gap: '0.75rem', marginBottom: '0.85rem' }}>
                <div>
                  <label className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>Competition Title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. JHS 2 Science Battle"
                  />
                </div>
                <div>
                  <label className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>Class Range</label>
                  <select className="form-control" value={classRange} onChange={(e) => setClassRange(e.target.value)}>
                    {CLASS_RANGES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>Subject</label>
                  <select className="form-control" value={subject} onChange={(e) => setSubject(e.target.value)}>
                    {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>Topic</label>
                  <input
                    type="text"
                    className="form-control"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Fractions, Photosynthesis"
                  />
                </div>
              </div>

              {/* MODE A: AI GENERATOR */}
              {createMode === 'ai' ? (
                <div style={{ backgroundColor: '#eff6ff', border: '2px solid #bfdbfe', borderRadius: '12px', padding: '1rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <label style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>Questions:</label>
                      <select
                        className="form-control"
                        value={aiCount}
                        onChange={(e) => setAiCount(Number(e.target.value))}
                        style={{ width: 'auto', padding: '0.4rem 0.7rem' }}
                      >
                        <option value={5}>5 Questions</option>
                        <option value={8}>8 Questions</option>
                        <option value={10}>10 Questions</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={generating}
                      onClick={handleGenerateAiQuestions}
                    >
                      <Brain size={15} /> {generating ? 'Generating with MR. RAY...' : 'Generate MR. RAY Questions'}
                    </button>
                  </div>
                </div>
              ) : (
                /* MODE B: MANUAL QUESTION BUILDER */
                <div style={{ backgroundColor: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: '12px', padding: '1rem', marginBottom: '1rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.65rem' }}>Add a Question</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <input
                      type="text"
                      className="form-control"
                      value={qText}
                      onChange={(e) => setQText(e.target.value)}
                      placeholder="Write your question here..."
                    />
                    <div className="grid grid-2" style={{ gap: '0.55rem' }}>
                      <input type="text" className="form-control" value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" />
                      <input type="text" className="form-control" value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" />
                      <input type="text" className="form-control" value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" />
                      <input type="text" className="form-control" value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" />
                    </div>
                    <div className="grid grid-2" style={{ gap: '0.55rem' }}>
                      <select className="form-control" value={correctIdx} onChange={(e) => setCorrectIdx(Number(e.target.value))}>
                        <option value={0}>Correct Answer: A</option>
                        <option value={1}>Correct Answer: B</option>
                        <option value={2}>Correct Answer: C</option>
                        <option value={3}>Correct Answer: D</option>
                      </select>
                      <input type="text" className="form-control" value={qHint} onChange={(e) => setQHint(e.target.value)} placeholder="Hint (Optional)" />
                    </div>
                    <button type="button" className="btn btn-secondary" onClick={handleAddManualQuestion}>
                      <Plus size={15} /> Add Question to Competition
                    </button>
                  </div>
                </div>
              )}

              {formMsg && <p style={{ fontSize: '0.88rem', fontWeight: 600, color: '#1d4ed8', marginBottom: '0.85rem' }}>{formMsg}</p>}

              {/* Preview Added / AI-Generated Questions */}
              {draftQuestions.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    Questions Ready ({draftQuestions.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1rem' }}>
                    {draftQuestions.map((dq, i) => (
                      <div
                        key={i}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.6rem 0.8rem',
                          borderRadius: '8px',
                          backgroundColor: '#ffffff',
                          border: '1px solid #e2e8f0',
                          fontSize: '0.86rem',
                        }}
                      >
                        <span>
                          <strong>Q{i + 1}:</strong> {dq.q}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDraftQuestions((prev) => prev.filter((_, idx) => idx !== i))}
                          aria-label="Remove question"
                          style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', padding: '2px' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handlePublishCompetition}
                    style={{ width: '100%', padding: '0.85rem', fontSize: '0.98rem', borderRadius: '10px', fontWeight: 700 }}
                  >
                    Publish Competition &amp; Get Share Code
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: SCHOOL-VS-SCHOOL REGIONAL LEADERBOARD */}
      {subTab === 'schools' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: '#475569' }}>
              Your School: <strong>{profile.schoolName || 'Not set yet'}</strong>
            </span>
            <select
              className="form-control"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              style={{ width: 'auto', padding: '0.38rem 0.75rem', fontSize: '0.84rem' }}
            >
              <option value="All">All Regions</option>
              <option value="Oti">Oti Region</option>
              <option value="Greater Accra">Greater Accra</option>
              <option value="Ashanti">Ashanti</option>
              <option value="Volta">Volta</option>
              <option value="Eastern">Eastern</option>
              <option value="Central">Central</option>
              <option value="Northern">Northern</option>
              <option value="Western">Western</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
            {[...schools]
              .filter((s) => regionFilter === 'All' || s.region === regionFilter)
              .sort((a, b) => (b.score || 0) - (a.score || 0))
              .map((s, i) => {
                const isMine = s.schoolKey === profile.schoolKey;
                return (
                  <div
                    key={s.schoolKey}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.6rem',
                      padding: '0.8rem 1rem',
                      borderRadius: '12px',
                      border: `2px solid ${isMine ? '#1d4ed8' : '#e2e8f0'}`,
                      backgroundColor: isMine ? '#eff6ff' : '#ffffff',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <span style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: i === 0 ? '#fef3c7' : '#f1f5f9', color: i === 0 ? '#b45309' : '#475569', fontWeight: 800, fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        #{i + 1}
                      </span>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#0f172a' }}>{s.schoolName}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{s.region} Region &middot; {s.players} players</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 800, color: '#1d4ed8', fontSize: '0.94rem' }}>
                        <Star size={14} fill="#1d4ed8" /> {s.score.toLocaleString()}
                      </span>
                      {isMine ? (
                        <span style={{ backgroundColor: '#16a34a', color: '#ffffff', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.74rem', fontWeight: 700 }}>
                          MY SCHOOL
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => onJoinSchool && onJoinSchool({ schoolName: s.schoolName, region: s.region })}
                          style={{ padding: '0.35rem 0.8rem', fontSize: '0.8rem', borderRadius: '999px' }}
                        >
                          JOIN
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!schoolNameInput.trim() || !onJoinSchool) return;
              const res = onJoinSchool({ schoolName: schoolNameInput, region: schoolRegionInput });
              if (res) {
                setSchoolMsg(`You now represent ${res.school.schoolName} (${res.school.region})!`);
                setSchoolNameInput('');
              }
            }}
            style={{ backgroundColor: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: '12px', padding: '1rem' }}
          >
            <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.65rem' }}>Add or Join Your School</div>
            <div className="grid grid-2" style={{ gap: '0.6rem', marginBottom: '0.65rem' }}>
              <input
                type="text"
                className="form-control"
                value={schoolNameInput}
                onChange={(e) => setSchoolNameInput(e.target.value)}
                placeholder="School Name (e.g. Kadjebi D/A JHS)"
              />
              <select
                className="form-control"
                value={schoolRegionInput}
                onChange={(e) => setSchoolRegionInput(e.target.value)}
              >
                <option value="Oti">Oti Region</option>
                <option value="Greater Accra">Greater Accra</option>
                <option value="Ashanti">Ashanti</option>
                <option value="Volta">Volta</option>
                <option value="Eastern">Eastern</option>
                <option value="Central">Central</option>
                <option value="Northern">Northern</option>
                <option value="Western">Western</option>
                <option value="Bono">Bono</option>
                <option value="Upper East">Upper East</option>
                <option value="Upper West">Upper West</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-mobile-full">Represent My School</button>
            {schoolMsg && <div style={{ marginTop: '0.5rem', color: '#15803d', fontWeight: 700, fontSize: '0.86rem' }}>{schoolMsg}</div>}
          </form>

          <AdSlot slot="competition-board" style={{ marginTop: '1.25rem', marginBottom: 0 }} />
        </div>
      )}

      {/* SUB-TAB 4: TEAM RANKINGS */}
      {subTab === 'teams' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: '#475569' }}>
              Your Team: <strong>{profile.groupName}</strong>
            </span>
            <a
              href={teamWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              style={{ backgroundColor: '#16a34a', color: '#ffffff', padding: '0.45rem 0.9rem', fontSize: '0.84rem', borderRadius: '999px' }}
            >
              <MessageCircle size={14} /> Invite to Team
            </a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
            {sortedGroups.map((g, i) => {
              const isMine = g.code === profile.groupCode;
              return (
                <div
                  key={g.code}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.6rem',
                    padding: '0.8rem 1rem',
                    borderRadius: '12px',
                    border: `2px solid ${isMine ? '#1d4ed8' : '#e2e8f0'}`,
                    backgroundColor: isMine ? '#eff6ff' : '#ffffff',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: i === 0 ? '#fef3c7' : '#f1f5f9', color: i === 0 ? '#b45309' : '#475569', fontWeight: 800, fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      #{i + 1}
                    </span>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#0f172a' }}>{g.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Code: {g.code} &middot; {g.members} players</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 800, color: '#1d4ed8', fontSize: '0.94rem' }}>
                      <Star size={14} fill="#1d4ed8" /> {g.score.toLocaleString()}
                    </span>
                    {isMine ? (
                      <span style={{ backgroundColor: '#16a34a', color: '#ffffff', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.74rem', fontWeight: 700 }}>
                        MY TEAM
                      </span>
                    ) : (
                      <button type="button" className="btn btn-primary" onClick={() => onSwitchGroup(g)} style={{ padding: '0.35rem 0.8rem', fontSize: '0.8rem', borderRadius: '999px' }}>
                        JOIN
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!teamCode.trim()) return;
              const res = onCreateOrJoinGroup({ code: teamCode, name: teamName });
              if (res) {
                setTeamMsg(`Joined ${res.group.name}!`);
                setTeamCode('');
                setTeamName('');
              }
            }}
            style={{ backgroundColor: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: '12px', padding: '1rem' }}
          >
            <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.65rem' }}>Create / Join Class Team</div>
            <div className="grid grid-2" style={{ gap: '0.6rem', marginBottom: '0.65rem' }}>
              <input type="text" className="form-control" value={teamCode} onChange={(e) => setTeamCode(e.target.value)} placeholder="Team Code (e.g. JHS2)" />
              <input type="text" className="form-control" value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="Team Name (Optional)" />
            </div>
            <button type="submit" className="btn btn-primary btn-mobile-full">Join / Create Team</button>
            {teamMsg && <div style={{ marginTop: '0.5rem', color: '#15803d', fontWeight: 700, fontSize: '0.86rem' }}>{teamMsg}</div>}
          </form>
        </div>
      )}
    </div>
  );
}
