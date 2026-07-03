import './globals.css';
import { AuthProvider } from '../lib/auth-context';

export const metadata = {
  title: 'EQ Platform — Grow Your Emotional Intelligence',
  description: 'Assess, reflect, and grow your emotional intelligence.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
