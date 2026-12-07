import PageContainer from '@/components/layout/page-container';

export default function Page() {
  return (
    <PageContainer pageTitle='签到记录'>
      <p className='text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm'>
        暂无签到记录
      </p>
    </PageContainer>
  );
}
