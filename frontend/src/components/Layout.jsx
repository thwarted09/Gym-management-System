// src/components/Layout.jsx — wraps all authenticated pages
import Sidebar from './Sidebar';
import Topbar  from './Topbar';
import { MEMBERS } from '../data/mockData';

export default function Layout({ children, title, subtitle }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar memberCount={MEMBERS.length} />
      <div className="main-content" style={{ flex: 1 }}>
        <Topbar title={title} subtitle={subtitle} />
        <div style={{ padding: '24px 28px' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
