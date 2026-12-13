import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function AIToolsPage() {
  const { user } = useAuth();
  const [activeTool, setActiveTool] = useState('resume');
  const [resumeText, setResumeText] = useState('');
  const [aboutText, setAboutText] = useState('');
  const [keyAchievements, setKeyAchievements] = useState('');
  const [targetRole, setTargetRole] = useState(user?.headline || '');
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const runTool = async (event) => {
    event.preventDefault();
    const isResume = activeTool === 'resume';
    const isAbout = activeTool === 'about';
    const source = isResume ? resumeText.trim() : isAbout ? aboutText.trim() : question.trim();
    if (!source || loading) return;
    setLoading(true);
    setResult('');
    setError('');
    try {
      const response = isResume
        ? await api.post('/user/ai/resume-feedback', { resumeText: source, targetRole: targetRole.trim() || 'General' })
        : isAbout
          ? await api.post('/user/ai/improve-about', { currentAbout: source, targetRole: targetRole.trim() || 'Professional', industry: 'General', keyAchievements })
          : await api.post('/user/ai/ask', { question: source, context: 'The user is using OMSeek AI Tools.' });
      setResult(response.data.data?.result || 'No response was returned.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'AI could not complete this request. Check that GEMINI_API_KEY is configured on the backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="application-container">
      <div className="page-header">
        <h1 className="page-title">AI Tools</h1>
        <p className="text-muted">Get practical help with your resume, career planning and professional questions.</p>
      </div>

      <div className="profile-content">
        <div className="d-flex flex-wrap gap-2 mb-4" role="tablist" aria-label="AI tools">
          <button type="button" className={`btn ${activeTool === 'resume' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => { setActiveTool('resume'); setResult(''); setError(''); }}>
            <i className="fa fa-file-lines me-2" />Resume Analyzer
          </button>
          <button type="button" className={`btn ${activeTool === 'about' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => { setActiveTool('about'); setResult(''); setError(''); }}>
            <i className="fa fa-user-edit me-2" />Improve About
          </button>
          <button type="button" className={`btn ${activeTool === 'ask' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => { setActiveTool('ask'); setResult(''); setError(''); }}>
            <i className="fa fa-wand-magic-sparkles me-2" />Ask AI
          </button>
        </div>

        {activeTool === 'resume' ? (
          <form onSubmit={runTool} className="form-group">
            <label className="form-label fw-semibold" htmlFor="resume-text">Paste your resume text</label>
            <textarea id="resume-text" value={resumeText} onChange={event => setResumeText(event.target.value)} placeholder="Paste the text from your resume here…" className="profile-input" rows="12" required />
            <div className="form-text mb-3">The analyzer reviews structure, ATS keywords, achievements, missing information and role fit. Do not paste sensitive information you do not want processed by the AI service.</div>
            <label className="form-label fw-semibold" htmlFor="target-role">Target role (optional)</label>
            <input id="target-role" value={targetRole} onChange={event => setTargetRole(event.target.value)} className="form-control mb-3" placeholder="e.g. Software Engineer" />
            <button type="submit" className="btn btn-primary" disabled={loading || !resumeText.trim()}>
              {loading ? 'Analyzing resume…' : 'Analyze Resume'}
            </button>
          </form>
        ) : activeTool === 'about' ? (
          <form onSubmit={runTool} className="form-group">
            <label className="form-label fw-semibold" htmlFor="about-text">Current About section</label>
            <textarea id="about-text" value={aboutText} onChange={event => setAboutText(event.target.value)} placeholder="Paste your current professional About section…" className="profile-input" rows="6" required />
            <label className="form-label fw-semibold mt-3" htmlFor="about-achievements">Key achievements (optional)</label>
            <textarea id="about-achievements" value={keyAchievements} onChange={event => setKeyAchievements(event.target.value)} className="profile-input" rows="3" placeholder="Add measurable achievements or projects…" />
            <label className="form-label fw-semibold mt-3" htmlFor="about-target-role">Target role (optional)</label>
            <input id="about-target-role" value={targetRole} onChange={event => setTargetRole(event.target.value)} className="form-control mb-3" placeholder="e.g. Product Manager" />
            <button type="submit" className="btn btn-primary" disabled={loading || !aboutText.trim()}>
              {loading ? 'Improving About section…' : 'Improve About Section'}
            </button>
          </form>
        ) : (
          <form onSubmit={runTool} className="form-group">
            <label className="form-label fw-semibold" htmlFor="ai-question">What would you like help with?</label>
            <textarea id="ai-question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask about careers, job searches, interview preparation, profiles or company research…" className="profile-input" rows="5" required />
            <button type="submit" className="btn btn-primary mt-2" disabled={loading || !question.trim()}>
              {loading ? 'Thinking…' : 'Ask OMSeek AI'}
            </button>
          </form>
        )}

        {error && <div className="alert alert-warning mt-3" role="alert">{error}</div>}
        {result && <section className="network-card mt-4"><h3>AI Response</h3><div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: 1.65 }}>{result}</div></section>}
      </div>
    </div>
  );
}
