import type { Metadata } from 'next';
import { AdminStudioPage } from '@/components/AdminStudioPage';

export const metadata: Metadata = {
  title: "Aymen's Expedition — Private Atlas Studio",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminStudioPage />;
}
