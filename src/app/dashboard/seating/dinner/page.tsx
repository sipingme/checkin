import PageContainer from '@/components/layout/page-container';

export default function Page() {
  return (
    <PageContainer pageTitle='晚宴安排'>
      <p className='text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm'>
        暂无晚宴座位安排
      </p>
    </PageContainer>
  );
}
