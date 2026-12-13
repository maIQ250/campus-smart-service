import type { QuickQuestion } from '../types';

export const mockQuestions: QuickQuestion[] = [
  {
    id: 'grade',
    question: '课程成绩在哪里查询？',
    guideId: 'course-grade-query',
  },
  {
    id: 'student-proof',
    question: '学籍证明需要准备哪些材料？',
    guideId: 'student-status-certificate',
  },
  {
    id: 'library',
    question: '图书馆借阅流程是什么？',
    guideId: 'library-borrowing',
  },
  {
    id: 'card',
    question: '校园卡丢失后怎么处理？',
    guideId: 'campus-card-services',
  },
  {
    id: 'new-student',
    question: '新生报到需要准备什么？',
    guideId: 'new-student-check-in',
  },
];
