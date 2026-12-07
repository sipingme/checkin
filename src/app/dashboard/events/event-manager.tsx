'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

type Topic = { id: number; title: string; paused: 0 | 1; created_at: string };
type Editor = { id?: number; title: string };

async function request<T>(method = 'GET', data?: object): Promise<T> {
  const response = await fetch('/api/events', {
    method,
    cache: 'no-store',
    ...(data && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.message ?? '操作失败，请重试');
  return result as T;
}

export default function EventManager() {
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      setTopics(await request<Topic[]>());
    } catch {
      setError('加载签到主题失败，请重试');
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(method: 'POST' | 'PATCH', data: object, closeEditor = false) {
    setPending(true);
    setError('');
    try {
      const topic = await request<Topic>(method, data);
      setTopics((current) =>
        method === 'POST'
          ? [topic, ...(current ?? [])]
          : (current ?? []).map((item) => (item.id === topic.id ? topic : item))
      );
      if (closeEditor) setEditor(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '操作失败，请重试');
    } finally {
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || pending) return;
    void save(editor.id ? 'PATCH' : 'POST', editor, true);
  }

  return (
    <section className='space-y-4'>
      <Button
        disabled={pending || !topics}
        onClick={() => {
          setError('');
          setEditor({ title: '' });
        }}
      >
        新建签到主题
      </Button>
      {editor && (
        <form onSubmit={submit} className='bg-card space-y-4 rounded-lg border p-4'>
          <h2 className='font-semibold'>{editor.id ? '编辑签到主题' : '新建签到主题'}</h2>
          <div className='max-w-md space-y-2'>
            <label htmlFor='topic-title' className='text-sm font-medium'>
              主题名称
            </label>
            <Input
              id='topic-title'
              value={editor.title}
              maxLength={100}
              required
              autoFocus
              disabled={pending}
              onChange={(event) => setEditor({ ...editor, title: event.target.value })}
            />
          </div>
          <div className='flex gap-2'>
            <Button type='submit' disabled={pending || !editor.title.trim()}>
              {editor.id ? '保存' : '创建'}
            </Button>
            <Button
              type='button'
              variant='outline'
              disabled={pending}
              onClick={() => setEditor(null)}
            >
              取消
            </Button>
          </div>
        </form>
      )}
      {error && (
        <p role='alert' className='text-destructive text-sm'>
          {error}
        </p>
      )}
      {!topics &&
        (error ? (
          <Button variant='outline' onClick={load}>
            重新加载
          </Button>
        ) : (
          <p role='status'>正在加载签到主题…</p>
        ))}
      {topics?.length === 0 && (
        <p className='text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm'>
          暂无签到主题
        </p>
      )}
      {!!topics?.length && (
        <ul className='bg-card divide-y rounded-lg border'>
          {topics.map((topic) => (
            <li key={topic.id} className='flex flex-wrap items-center justify-between gap-3 p-4'>
              <div className='flex min-w-0 flex-wrap items-center gap-2'>
                <h2 className='break-all font-medium'>{topic.title}</h2>
                <Badge variant={topic.paused ? 'secondary' : 'default'}>
                  {topic.paused ? '已暂停' : '进行中'}
                </Badge>
              </div>
              <div className='flex gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={pending}
                  onClick={() => {
                    setError('');
                    setEditor({ id: topic.id, title: topic.title });
                  }}
                >
                  编辑
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={pending}
                  onClick={() => void save('PATCH', { id: topic.id, paused: !topic.paused })}
                >
                  {topic.paused ? '恢复签到' : '暂停签到'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
