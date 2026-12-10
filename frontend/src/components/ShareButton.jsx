import { useState } from 'react';
import { Share2 } from 'lucide-react';

export default function ShareButton({ title = 'MediRescue', text = 'View this healthcare profile on MediRescue.' }) {
  const [message, setMessage] = useState('');

  const handleShare = async () => {
    setMessage('');
    const url = window.location.href;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title, text, url });
        setMessage('Share sheet opened.');
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setMessage('Profile link copied.');
        return;
      }
      setMessage('Sharing is not available in this browser.');
    } catch (error) {
      if (error?.name !== 'AbortError') setMessage('Unable to share this profile. Please copy the page link.');
    }
  };

  return (
    <div>
      <button type="button" className="btn btn-outline btn-sm" onClick={handleShare}>
        <Share2 size={14} /> Share
      </button>
      {message && <span role="status" aria-live="polite" style={{ marginLeft: '0.5rem', fontSize: '0.8rem' }}>{message}</span>}
    </div>
  );
}
