import { AppLayout } from '@/components/layout/AppLayout';
import { Reports } from '@/components/reports/Reports';
import { TeamReports } from '@/components/admin/TeamReportsSimple';
import { AdminOnly, EmployeeOnly } from '@/components/auth/RoleBasedAccess';

const ReportsPage = () => {
  return (
    <AppLayout>
      <AdminOnly>
        <TeamReports />
      </AdminOnly>
      <EmployeeOnly>
        <Reports />
      </EmployeeOnly>
    </AppLayout>
  );
};

export default ReportsPage;
