import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../auth.jsx';
import { AppShell, Button, DocumentList, ErrorMessage, LoadingMessage } from '../components/ui.jsx';
import { CreateDocumentDialog, ImportDocumentDialog } from '../components/dialogs.jsx';
export default function DashboardPage() {
  const [dialog, setDialog] = useState(null); const [documents, setDocuments] = useState({ owned: [], shared: [] }); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const navigate = useNavigate(); const { user } = useAuth();
  const load = useCallback(async () => { setLoading(true); setError(''); try { setDocuments(await api.listDocuments()); } catch (err) { setError(err.message); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  const opened = (document) => { setDialog(null); navigate(`/documents/${document.id}`); };
  return <AppShell><main className="dashboard"><section className="hero"><div><p className="eyebrow">YOUR WORKSPACE</p><h1>Good afternoon, {user?.name?.split(' ')[0] || 'there'}.</h1><p>Pick up where you left off or start something new.</p></div><div><Button onClick={() => setDialog('create')}>+ New document</Button><Button variant="secondary" onClick={() => setDialog('import')}>↑ Import file</Button></div></section>{loading ? <LoadingMessage>Loading documents…</LoadingMessage> : <>{error && <><ErrorMessage>{error}</ErrorMessage><Button variant="secondary" onClick={load}>Try again</Button></>}<section><header className="section-title"><div><h2>My documents</h2><p>Documents you own and can share with others.</p></div></header><DocumentList documents={documents.owned} emptyTitle="No documents yet" emptyText="Create your first document to get started." /></section><section><header className="section-title"><div><h2>Shared with me</h2><p>Documents other people have invited you to edit.</p></div></header><DocumentList documents={documents.shared} emptyTitle="Nothing shared with you yet" emptyText="Shared documents will appear here when a teammate invites you." /></section></>}</main>{dialog === 'create' && <CreateDocumentDialog onClose={() => setDialog(null)} onCreated={opened} />}{dialog === 'import' && <ImportDocumentDialog onClose={() => setDialog(null)} onImported={opened} />}</AppShell>;
}
