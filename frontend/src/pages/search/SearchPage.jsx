import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import ProfileAvatar from '../../components/ProfileAvatar';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [companyResults, setCompanyResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [companyQuestion, setCompanyQuestion] = useState('Compare these companies using the available profile information. Summarize their industries, locations and sizes, and explain what I should verify before choosing one.');
  const [companyAiResult, setCompanyAiResult] = useState('');
  const [companyAiLoading, setCompanyAiLoading] = useState(false);
  const [companyAiError, setCompanyAiError] = useState('');

  useEffect(() => {
    if (query.trim().length >= 2) {
      const timer = window.setTimeout(() => {
        setLoading(true);
        api.get('/user/search', { params: { q: query.trim() } })
          .then(res => {
            const data = res.data.data || {};
            setCompanyResults(data.companies || []);
            const combined = [
              ...(data.users || []).map(item => ({ id: item.id, type: 'Person', displayName: item.fullName, profilePictureId: item.profilePictureId, url: item.profileSlug ? `/public/profile/${item.profileSlug}` : null })),
              ...(data.companies || []).map(item => ({ id: item.id, type: 'Company', displayName: item.name, url: `/company/${item.id}` })),
              ...(data.jobs || []).map(item => ({ id: item.id, type: 'Job', displayName: item.title, url: `/jobs/${item.id}` })),
              ...(data.posts || []).map(item => ({ id: item.id, type: 'Post', displayName: item.content, url: `/posts/${item.id}` })),
              ...(data.hashtags || []).map(item => ({ id: item.id, type: 'Hashtag', displayName: `#${item.tag}`, url: null }))
            ];
            setResults(combined);
            setCompanyAiResult('');
            setCompanyAiError('');
            setError('');
          })
          .catch(() => setError('Search failed'))
          .finally(() => setLoading(false));
      }, 300);
      return () => window.clearTimeout(timer);
    }
    setResults([]);
    setCompanyResults([]);
    setCompanyAiResult('');
    setLoading(false);
  }, [query]);

  const askAboutCompanies = async () => {
    if (!companyResults.length || companyAiLoading) return;
    setCompanyAiLoading(true);
    setCompanyAiError('');
    setCompanyAiResult('');
    try {
      const context = JSON.stringify({
        searchQuery: query,
        companies: companyResults.slice(0, 12).map(company => ({
          id: company.id,
          name: company.name,
          industry: company.industry,
          headquarters: company.headquarters,
          size: company.size
        }))
      });
      const response = await api.post('/user/ai/ask', {
        question: companyQuestion.trim() || `Summarize the companies returned for the search “${query}”.`,
        context
      });
      setCompanyAiResult(response.data.data?.result || 'No response was returned.');
    } catch (requestError) {
      setCompanyAiError(requestError.response?.data?.message || 'AI could not analyze these results. Check that GEMINI_API_KEY is configured on the backend.');
    } finally {
      setCompanyAiLoading(false);
    }
  };

  return (
    <div className="search-container">
      <div className="page-header"><h1 className="page-title">Search</h1></div>

      <div className="search-form">
        <input type="search" value={query} onChange={event => { setQuery(event.target.value); setError(''); }} placeholder="Search for people, jobs, companies…" className="form-control form-control-lg flex-grow-1" style={{ minHeight: 56, fontSize: '1.1rem' }} aria-label="Search people, jobs, companies and posts" />
        <button className="btn btn-primary" onClick={() => setQuery(query)}>Search</button>
      </div>

      {loading && <div className="loading-spinner">Searching…</div>}
      {error && <div className="error-message">{error}</div>}

      {results.length > 0 && (
        <div className="results-section">
          <h2>Results for “{query}”</h2>
          {results.map(result => (
            <div key={`${result.type}-${result.id}`} className="result-item">
              <div className="d-flex align-items-center gap-2">{result.type === 'Person' && <ProfileAvatar imageId={result.profilePictureId} name={result.displayName} size={42} />}<div><div className="result-type">{result.type}</div><div className="result-content">{result.displayName}</div></div></div>
              {result.url && <Link to={result.url} className="result-link">View Details</Link>}
            </div>
          ))}
        </div>
      )}

      {companyResults.length > 0 && (
        <section className="om-panel mt-4">
          <h2><i className="fa fa-wand-magic-sparkles me-2" />AI company research</h2>
          <p className="text-muted small">Ask Gemini to compare the companies returned by this OMSeek search. The analysis is grounded in the company fields shown in these results.</p>
          <textarea className="form-control mb-2" rows="3" value={companyQuestion} onChange={event => setCompanyQuestion(event.target.value)} aria-label="Question about company search results" />
          <button type="button" className="btn btn-primary" onClick={askAboutCompanies} disabled={companyAiLoading}>
            {companyAiLoading ? 'Researching…' : `Ask AI about ${companyResults.length} ${companyResults.length === 1 ? 'company' : 'companies'}`}
          </button>
          {companyAiError && <div className="alert alert-warning mt-3 mb-0">{companyAiError}</div>}
          {companyAiResult && <div className="mt-3" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: 1.65 }}>{companyAiResult}</div>}
        </section>
      )}
    </div>
  );
}
