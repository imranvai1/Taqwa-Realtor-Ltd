import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initSecurityGuards } from './utils/securityGuards';

initSecurityGuards();

(window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};

const origErr = console.error;
console.error = (...args: unknown[]) => {
  if (
    args.some(
      (a) =>
        typeof a === 'string' &&
        (a.includes('OverQuotaMapError') || a.includes('QuotaExceededError'))
    )
  ) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
  origErr.apply(console, args);
};

createRoot(document.getElementById('root')!).render(<App />);

