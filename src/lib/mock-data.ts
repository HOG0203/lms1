import type { Course } from './types';

export const courses: Course[] = [
  {
    id: '1',
    title: 'React & Next.js를 이용한 최신 웹 개발',
    description: '최신 기술을 사용하여 빠르고 현대적인 웹 애플리케이션을 구축하기 위한 포괄적인 가이드입니다.',
    instructor: 'Jane Doe',
    imageId: 'course-1',
    modules: [
      {
        id: 'm1-1',
        title: '모듈 1: React 소개',
        lessons: [
          { id: 'l1-1', title: 'React란 무엇인가?', type: 'video', duration: 10, isCompleted: true },
          { id: 'l1-2', title: '개발 환경 설정하기', type: 'document', duration: 15, isCompleted: true },
          { id: 'l1-3', title: '나의 첫 React 컴포넌트', type: 'video', duration: 25, isCompleted: false },
          { id: 'l1-4', title: '모듈 1 퀴즈', type: 'quiz', duration: 10, isCompleted: false },
        ],
      },
      {
        id: 'm1-2',
        title: '모듈 2: React 고급 개념',
        lessons: [
          { id: 'l2-1', title: 'Hook을 이용한 상태 관리', type: 'video', duration: 30, isCompleted: false },
          { id: 'l2-2', title: '전역 상태를 위한 Context API', type: 'video', duration: 20, isCompleted: false },
          { id: 'l2-3', title: '성능 최적화', type: 'document', duration: 15, isCompleted: false },
        ],
      },
      {
        id: 'm1-3',
        title: '모듈 3: Next.js 소개',
        lessons: [
          { id: 'l3-1', title: '왜 Next.js인가?', type: 'video', duration: 15, isCompleted: false },
          { id: 'l3-2', title: '페이지와 라우팅', type: 'video', duration: 25, isCompleted: false },
          { id: 'l3-3', title: '모듈 3 퀴즈', type: 'quiz', duration: 10, isCompleted: false },
        ],
      },
    ],
  },
  {
    id: '2',
    title: '데이터 과학 및 머신러닝 부트캠프',
    description: '데이터 과학의 세계로 여러분을 안내합니다. Python, Pandas, Matplotlib, Scikit-learn을 배워보세요.',
    instructor: 'John Smith',
    imageId: 'course-2',
    modules: [
      {
        id: 'm2-1',
        title: '모듈 1: 데이터 과학을 위한 Python',
        lessons: [
          { id: 'l2-1-1', title: 'Python 기초', type: 'video', duration: 45, isCompleted: true },
          { id: 'l2-1-2', title: 'NumPy와 Pandas', type: 'video', duration: 60, isCompleted: false },
          { id: 'l2-1-3', title: '데이터 시각화', type: 'document', duration: 30, isCompleted: false },
        ],
      },
      {
        id: 'm2-2',
        title: '모듈 2: 머신러닝 기초',
        lessons: [
          { id: 'l2-2-1', title: '머신러닝 소개', type: 'video', duration: 20, isCompleted: false },
          { id: 'l2-2-2', title: '선형 회귀', type: 'video', duration: 40, isCompleted: false },
          { id: 'l2-2-3', title: '분류 모델', type: 'quiz', duration: 25, isCompleted: false },
        ],
      },
    ],
  },
  {
    id: '3',
    title: 'UI/UX 디자인 마스터클래스',
    description: '업계 전문가로부터 사용자 인터페이스 및 사용자 경험 디자인의 원칙을 배우세요.',
    instructor: 'Emily White',
    imageId: 'course-3',
    modules: [
       {
        id: 'm3-1',
        title: '모듈 1: 디자인 원칙',
        lessons: [
          { id: 'l3-1-1', title: 'UI/UX 소개', type: 'video', duration: 15, isCompleted: true },
          { id: 'l3-1-2', title: '색상 이론', type: 'document', duration: 20, isCompleted: true },
          { id: 'l3-1-3', title: '타이포그래피', type: 'video', duration: 25, isCompleted: false },
        ],
      },
    ],
  },
    {
    id: '4',
    title: '애자일 프로젝트 관리',
    description: '애자일 방법론을 마스터하고 공인 스크럼 마스터가 되세요.',
    instructor: 'Michael Brown',
    imageId: 'course-4',
    modules: [],
  },
  {
    id: '5',
    title: '창의적 글쓰기의 기술',
    description: '내면의 작가 본능을 깨우고 흡입력 있는 이야기를 쓰는 법을 배우세요.',
    instructor: 'Sarah Green',
    imageId: 'course-5',
    modules: [],
  },
  {
    id: '6',
    title: '초보자를 위한 디지털 사진',
    description: '어떤 카메라로든 멋진 사진을 찍는 법을 배우세요.',
    instructor: 'David Clark',
    imageId: 'course-6',
    modules: [],
  },
];
