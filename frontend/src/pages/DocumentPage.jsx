import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Brand, Button } from '../components/ui.jsx';
import EditorShell from '../components/EditorShell.jsx';
import { ShareDialog } from '../components/dialogs.jsx';
import { api } from '../api/client.js';
import { ErrorMessage, LoadingMessage } from '../components/ui.jsx';
import { useAuth } from '../auth.jsx';
const EMPTY_DOCUMENT = { type: 'doc', content: [{ type: 'paragraph' }] };
export default function DocumentPage() {
  const { id } = useParams(); const [document, setDocument] = useState(null); const [title, setTitle] = useState(''); const [content, setContent] = useState(EMPTY_DOCUMENT); const [access, setAccess] = useState(null); const [status, setStatus] = useState('loading'); const [error, setError] = useState(''); const [share, setShare] = useState(false); const { user } = useAuth();
  useEffect(() => { let active = true; setStatus('loading'); setError(''); api.getDocument(id).then((result) => { if (!active) return; setDocument(result.document); setTitle(result.document.title); setContent(result.document.content); setAccess(result.access); setStatus('saved'); }).catch((err) => { if (active) { setError(err.message); setStatus('error'); } }); return () => { active = false; }; }, [id]);
  const save = async () => { if (!title.trim()) { setError('A document title is required.'); setStatus('error'); return; } setStatus('saving'); setError(''); try { const result = await api.updateDocument(id, { title: title.trim(), content }); setDocument(result.document); setTitle(result.document.title); setAccess(result.access); setStatus('saved'); } catch (err) { setError(err.message); setStatus('error'); } };
  if (status === 'loading') return <main className="route-loading"><LoadingMessage>Loading document…</LoadingMessage></main>;
  if (!document) return <main className="route-loading"><ErrorMessage>{error || 'Document unavailable.'}</ErrorMessage><Link to="/dashboard">← Back to documents</Link></main>;
  const initials = user?.name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(); const statusText = status === 'saving' ? 'Saving…' : status === 'error' ? 'Save failed' : 'Saved';
  return <div className="editor"><header><div><Brand compact /><Link to="/dashboard">← <span>Documents</span></Link></div><input aria-label="Document title" value={title} onChange={(e) => { setTitle(e.target.value); setStatus('unsaved'); }} /><nav><small className={status === 'error' ? 'save-error' : ''}><i />{statusText}</small><Button disabled={status === 'saving'} onClick={save}>{status === 'saving' ? 'Saving…' : 'Save'}</Button>{access?.role === 'owner' && <Button variant="secondary" onClick={() => setShare(true)}>Share</Button>}<b>{initials}</b></nav></header>{error && <ErrorMessage>{error}</ErrorMessage>}<EditorShell content={document.content} onChange={(nextContent) => { setContent(nextContent); setStatus('unsaved'); }} />{share && <ShareDialog id={id} title={title || `Document ${id}`} onClose={() => setShare(false)} />}</div>;
}
