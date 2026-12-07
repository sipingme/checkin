import type { NavGroup, NavItem } from '@/types';

const unavailable = /^\/dashboard\/(billing|exclusive|profile|workspaces)(\/|$)/;

function filterItems(items: NavItem[]): NavItem[] {
  return items.flatMap((item) => {
    if (item.access || unavailable.test(item.url)) return [];
    if (!item.items?.length) return [item];
    const children = filterItems(item.items);
    return children.length ? [{ ...item, items: children }] : [];
  });
}

export function useFilteredNavGroups(groups: NavGroup[]) {
  return groups
    .map((group) => ({ ...group, items: filterItems(group.items) }))
    .filter((group) => group.items.length > 0);
}
