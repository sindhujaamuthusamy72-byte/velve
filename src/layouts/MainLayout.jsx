import { useLocation } from 'react-router-dom';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';

export default function MainLayout({ children }) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <div className="velve-shell">
      <Header />
      <main style={isHome ? undefined : { paddingTop: 'var(--header-height)' }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
