import './styles/globals.css';

export const metadata = {
  title: 'School Communication Portal',
  description: 'Connect with students, teachers, and administration',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        {children}
      </body>
    </html>
  );
}
