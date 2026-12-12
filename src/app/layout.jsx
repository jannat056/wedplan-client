import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ToastProvider from "@/components/ToastProvider";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f9fafb" }}>
        <Navbar />
        <div style={{ minHeight: "70vh" }}>{children}</div>
        <Footer />
        <ToastProvider />
      </body>
    </html>
  );
}
