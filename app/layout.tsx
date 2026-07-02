export const metadata = {
  title: 'Hermes GUI - AI Agent Management',
  description: 'Professional GUI for managing Hermes AI Agents',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}