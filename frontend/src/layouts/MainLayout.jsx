import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SkipLink from '../components/SkipLink';

export default function MainLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <SkipLink />
      <Navbar />
      <main id="main-content" tabIndex="-1" style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  );
}
