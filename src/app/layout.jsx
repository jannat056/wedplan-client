export const metadata = {
  title: "WedPlan | Wedding Planning & Local Payments",
  description: "Wedding planning platform for Bangladesh with local payments",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}