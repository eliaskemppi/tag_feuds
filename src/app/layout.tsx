import "./globals.css";
import SideNav from "@/components/SideNav";

export const metadata = {
  title: "Tag Feuds",
  icons: {
    icon: "/menu-icon.png",
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="relative bg-gray-100 text-gray-900">
        {/* Background blur layer */}
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-0"></div>

        <div className="flex min-h-screen relative z-10">
          {/* Sidenav */}
          <SideNav />

          {/* Main content */}
          <main className="flex-1 h-screen overflow-y-auto p-6 md:ml-64">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}