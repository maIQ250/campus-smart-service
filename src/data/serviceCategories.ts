import type { GuideCategory, ServiceCategory } from '../types';

export const serviceCategories: ServiceCategory[] = [
  {
    id: 'academic',
    name: '教务服务',
    description: '课程、成绩、学籍等教学事务',
    icon: 'graduation-cap',
    accent: '#2563eb',
  },
  {
    id: 'library',
    name: '图书馆服务',
    description: '借阅、空间与文献资源',
    icon: 'library',
    accent: '#0891b2',
  },
  {
    id: 'campus-life',
    name: '校园生活',
    description: '校园卡、住宿与生活保障',
    icon: 'coffee',
    accent: '#0f766e',
  },
  {
    id: 'activities',
    name: '校园活动',
    description: '活动资讯与场地申请',
    icon: 'calendar-heart',
    accent: '#7c3aed',
  },
  {
    id: 'new-student',
    name: '新生服务',
    description: '报到、入学与校园指引',
    icon: 'sparkles',
    accent: '#ea580c',
  },
];

export const guideCategoryLabels: Record<GuideCategory, string> = {
  academic: '教务服务',
  library: '图书馆服务',
  'campus-life': '校园生活',
  activities: '校园活动',
  'new-student': '新生服务',
};
