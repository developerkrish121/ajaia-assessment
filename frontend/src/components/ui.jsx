import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export function Brand({ compact = false }) { return <Link className="brand" to="/dashboard" aria-label="Ajaia dashboard"><b>A</b>{!compact && <span>Ajaia</span>}</Link>; }
export function Button({ children, variant = 'primary', className = '', ...props }) { return <button className={`button ${variant} ${className}`} {...props}>{children}</button>; }
export function ErrorMessage({ children }) { return children ? <p className="message error" role="alert">{children}</p> : null; }
export function LoadingMessage({ children }) { return <p className="message loading" role="status"><i />{children}</p>; }
export function Modal({ title, onClose, children }) {
  useEffect(() => { const key = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [onClose]);
  return <div className="backdrop" onMouseDown={onClose}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onMouseDown={(e) => e.stopPropagation()}><header><h2 id="modal-title">{title}</h2><button className="close" aria-label="Close dialog" onClick={onClose}>×</button></header>{children}</section></div>;
}
export function AppShell({ children }) {
  const location = useLocation();
  const navigate = useNavigate(); const { user, logout } = useAuth(); const initials = user?.name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'A';
  return <div className="shell"><header className="app-header"><Brand /><div className="search" role="search">⌕ <span>Search documents</span><kbd>⌘ K</kbd></div><nav><Link className={location.pathname === '/dashboard' ? 'active' : ''} to="/dashboard">Documents</Link><span className="user"><b>{initials}</b><span>{user?.name?.split(' ')[0] || 'User'}</span></span><Button variant="ghost" onClick={() => { logout(); navigate('/login'); }}>Log out</Button></nav></header>{children}</div>;
}
export function DocumentList({ documents, emptyTitle, emptyText }) {
  if (!documents.length) return <div className="empty"><span>▤</span><h3>{emptyTitle}</h3><p>{emptyText}</p></div>;
  return <div className="document-list">{documents.map((doc) => <article className="document-card" key={doc.id}><span className="doc-icon">▤</span><div><h3>{doc.title}</h3><p>{doc.owner ? `Owned by ${doc.owner.name || doc.owner} · ` : ''}{doc.updatedAt ? `Edited ${new Date(doc.updatedAt).toLocaleString()}` : ''}</p>{doc.permission && <small>Shared · {doc.permission}</small>}</div><Link to={`/documents/${doc.id}`}>Open →</Link></article>)}</div>;
}
