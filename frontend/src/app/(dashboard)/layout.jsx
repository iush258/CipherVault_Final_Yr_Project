import { AuthGuard } from '@/components/auth/AuthGuard';

export default function DashboardRouteLayout({ children }) {
  return <AuthGuard>{children}</AuthGuard>;
}
