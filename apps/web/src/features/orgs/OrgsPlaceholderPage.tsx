import { Card } from '../../components/Card';
import { PageHeader } from '../../components/PageHeader';
import { useAuth } from '../auth/AuthProvider';

export function OrgsPlaceholderPage() {
  const { user } = useAuth();

  return (
    <Card>
      <PageHeader
        title="Your organizations"
        description={`Signed in as ${user?.name}. Organization management will be added next.`}
      />
    </Card>
  );
}
