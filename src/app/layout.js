import './globals.css';

export const metadata = {
  title: 'Online Examination System',
  description: 'A modern platform for online exams',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
