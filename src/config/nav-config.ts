import type { NavGroup } from '@/types';

export const navGroups: NavGroup[] = [
  {
    label: '',
    items: [
      { title: '签到主题', url: '/dashboard/events', icon: 'calendar', isActive: false },
      { title: '名单管理', url: '/dashboard/rosters', icon: 'teams', isActive: false },
      { title: '签到记录', url: '/dashboard/records', icon: 'checks', isActive: false },
      {
        title: '座位安排',
        url: '#',
        icon: 'dashboard',
        isActive: false,
        items: [
          {
            title: '会议安排',
            url: '/dashboard/seating/conference',
            icon: 'calendar',
            isActive: false
          },
          { title: '晚宴安排', url: '/dashboard/seating/dinner', icon: 'teams', isActive: false }
        ]
      }
    ]
  }
];
