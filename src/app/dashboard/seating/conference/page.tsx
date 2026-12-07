import PageContainer from '@/components/layout/page-container';

export default function Page() {
  return (
    <PageContainer pageTitle='会议安排'>
      <p className='text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm'>
        暂无会议座位安排
      </p>
    </PageContainer>
  );
}
