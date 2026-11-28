import { AuthGuard } from '@/components/auth/AuthGuard';
import { Admin } from '@/pages/Admin/Admin';

export default function AdminPage() {
  return (
    <AuthGuard adminOnly>
      <Admin />
    </AuthGuard>
  );
}
