import './globals.css';

export const metadata = {
  title: 'Fleet Payload Dashboard',
  description: 'Track payload assignments and delivery statuses for the fleet.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
