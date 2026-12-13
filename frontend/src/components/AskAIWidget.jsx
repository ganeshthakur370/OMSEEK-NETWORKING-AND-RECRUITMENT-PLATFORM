import { useEffect, useRef, useState } from 'react';
import api from '../services/api';

export default function AskAIWidget() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hi! I’m OMSeek AI. Ask me about resumes, careers, job searches, professional profiles, or company research.' }
  ]);
  const messagesRef = useRef(null);

  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, open]);

  const sendQuestion = async (event) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || busy) return;
    setQuestion('');
    setError('');
    setMessages(previous => [...previous, { role: 'user', text }]);
    setBusy(true);
    try {
      const context = messages.slice(-6).map(message => `${message.role === 'user' ? 'User' : 'Assistant'}: ${message.text}`).join('\n\n');
      const response = await api.post('/user/ai/ask', { question: text, context });
      const answer = response.data.data?.result || 'No response was returned.';
      setMessages(previous => [...previous, { role: 'assistant', text: answer }]);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'AI could not respond. Check that GEMINI_API_KEY is configured on the backend.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {open && (
        <section className="om-ask-ai-panel" aria-label="Ask AI assistant">
          <header className="om-ask-ai-header">
            <div><strong><i className="fa fa-wand-magic-sparkles me-2" />OMSeek AI</strong><small>Your career and company assistant</small></div>
            <button type="button" className="btn btn-sm btn-light" onClick={() => setOpen(false)} aria-label="Close Ask AI"><i className="fa fa-times" /></button>
          </header>
          <div className="om-ask-ai-messages" ref={messagesRef} aria-live="polite">
            {messages.map((message, index) => <div className={`om-ask-ai-message ${message.role}`} key={`${message.role}-${index}`}>{message.text}</div>)}
            {busy && <div className="om-ask-ai-message assistant">Thinking…</div>}
            {error && <div className="alert alert-warning py-2 mb-0 small">{error}</div>}
          </div>
          <form className="om-ask-ai-form" onSubmit={sendQuestion}>
            <textarea value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask about a resume, role, or company…" rows="2" aria-label="Ask OMSeek AI" />
            <button type="submit" disabled={busy || !question.trim()} aria-label="Send question"><i className="fa fa-paper-plane" /></button>
          </form>
        </section>
      )}
      <button type="button" className="om-ask-ai-launcher" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-label={open ? 'Close Ask AI' : 'Open Ask AI'}>
        <i className="fa fa-wand-magic-sparkles" /> <span>Ask AI</span>
      </button>
    </>
  );
}
