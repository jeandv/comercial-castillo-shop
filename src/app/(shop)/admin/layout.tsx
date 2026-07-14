import { auth } from '@/auth';
import { AdminStatusFeedback } from '@/components';
import { redirect } from 'next/navigation';

export default async function AdminLayout({children}: {
 children: React.ReactNode;
}) {

  const session = await auth();

  const role = session?.user.role;
  if (role !== 'admin' && role !== 'employee') {
    redirect('/auth/login');
  }

  return (
    <>
      { children }
      <AdminStatusFeedback />
    </>
  );
}