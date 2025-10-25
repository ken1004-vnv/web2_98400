// src/layouts/AdminLayout.tsx
import React, { ReactNode } from 'react';
import Header from '../components/shared/Header'; // Vẫn có thể dùng Header chung
import Footer from '../components/shared/Footer'; // Vẫn có thể dùng Footer chung
import AdminSidebar from '../components/admin/AdminSidebar'; // Import Sidebar mới

interface AdminLayoutProps {
  children: ReactNode;
  title?: string; // Vẫn giữ lại title cho trang admin
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children, title }) => {
  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900"> {/* Container chính dùng flex */}
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col"> {/* Container nội dung chiếm phần còn lại và xếp dọc */}
        {/* Header (có thể là header đơn giản hơn cho admin nếu muốn) */}
        <Header />

        {/* Nội dung chính của trang admin */}
        <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8"> {/* Thêm padding */}
           {title && (
            <h1 className="text-2xl md:text-3xl font-bold mb-6 text-gray-800 dark:text-gray-100">
                {title}
            </h1>
           )}
          {children}
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default AdminLayout;