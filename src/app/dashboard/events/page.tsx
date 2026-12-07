import PageContainer from '@/components/layout/page-container';
import EventManager from './event-manager';

export default function Page() {
  return (
    <PageContainer pageTitle='签到主题'>
      <EventManager />
    </PageContainer>
  );
}
