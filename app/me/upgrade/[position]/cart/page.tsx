import { notFound } from 'next/navigation';
import { loadCurrentMemberDashboard } from '../../../member-dashboard-server';
import { PositionUpgradeCart } from '../../position-upgrade-selection';

export default async function Page({ params, searchParams }: {
  params: Promise<{ position: string }>;
  searchParams: Promise<{ package?: string | string[] }>;
}) {
  const { position } = await params;
  if (position !== 'mc' && position !== 'md' && position !== 'st' && position !== 'sst') notFound();
  const query = await searchParams;
  const initial = await loadCurrentMemberDashboard().catch(() => null);
  return <PositionUpgradeCart
    position={position}
    sessionState={initial?.sessionState ?? 'error'}
    packageId={typeof query.package === 'string' ? query.package : undefined}
  />;
}
