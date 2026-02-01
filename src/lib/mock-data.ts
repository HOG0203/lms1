import type { Course } from './types';

export const courses: Course[] = [
  {
    id: '1',
    title: 'Modern Web Development with React & Next.js',
    description: 'A comprehensive guide to building fast, modern web applications with the latest technologies.',
    instructor: 'Jane Doe',
    imageId: 'course-1',
    modules: [
      {
        id: 'm1-1',
        title: 'Module 1: Introduction to React',
        lessons: [
          { id: 'l1-1', title: 'What is React?', type: 'video', duration: 10, isCompleted: true },
          { id: 'l1-2', title: 'Setting up your environment', type: 'document', duration: 15, isCompleted: true },
          { id: 'l1-3', title: 'Your first React component', type: 'video', duration: 25, isCompleted: false },
          { id: 'l1-4', title: 'Module 1 Quiz', type: 'quiz', duration: 10, isCompleted: false },
        ],
      },
      {
        id: 'm1-2',
        title: 'Module 2: Advanced React Concepts',
        lessons: [
          { id: 'l2-1', title: 'State Management with Hooks', type: 'video', duration: 30, isCompleted: false },
          { id: 'l2-2', title: 'Context API for global state', type: 'video', duration: 20, isCompleted: false },
          { id: 'l2-3', title: 'Performance Optimization', type: 'document', duration: 15, isCompleted: false },
        ],
      },
      {
        id: 'm1-3',
        title: 'Module 3: Introduction to Next.js',
        lessons: [
          { id: 'l3-1', title: 'Why Next.js?', type: 'video', duration: 15, isCompleted: false },
          { id: 'l3-2', title: 'Pages and Routing', type: 'video', duration: 25, isCompleted: false },
          { id: 'l3-3', title: 'Module 3 Quiz', type: 'quiz', duration: 10, isCompleted: false },
        ],
      },
    ],
  },
  {
    id: '2',
    title: 'Data Science & Machine Learning Bootcamp',
    description: 'Go from zero to hero in data science. Learn Python, Pandas, Matplotlib, and Scikit-learn.',
    instructor: 'John Smith',
    imageId: 'course-2',
    modules: [
      {
        id: 'm2-1',
        title: 'Module 1: Python for Data Science',
        lessons: [
          { id: 'l2-1-1', title: 'Python Basics', type: 'video', duration: 45, isCompleted: true },
          { id: 'l2-1-2', title: 'NumPy and Pandas', type: 'video', duration: 60, isCompleted: false },
          { id: 'l2-1-3', title: 'Data Visualization', type: 'document', duration: 30, isCompleted: false },
        ],
      },
      {
        id: 'm2-2',
        title: 'Module 2: Machine Learning Fundamentals',
        lessons: [
          { id: 'l2-2-1', title: 'Introduction to ML', type: 'video', duration: 20, isCompleted: false },
          { id: 'l2-2-2', title: 'Linear Regression', type: 'video', duration: 40, isCompleted: false },
          { id: 'l2-2-3', title: 'Classification Models', type: 'quiz', duration: 25, isCompleted: false },
        ],
      },
    ],
  },
  {
    id: '3',
    title: 'UI/UX Design Masterclass',
    description: 'Learn the principles of user interface and user experience design from an industry expert.',
    instructor: 'Emily White',
    imageId: 'course-3',
    modules: [
       {
        id: 'm3-1',
        title: 'Module 1: Design Principles',
        lessons: [
          { id: 'l3-1-1', title: 'Intro to UI/UX', type: 'video', duration: 15, isCompleted: true },
          { id: 'l3-1-2', title: 'Color Theory', type: 'document', duration: 20, isCompleted: true },
          { id: 'l3-1-3', title: 'Typography', type: 'video', duration: 25, isCompleted: false },
        ],
      },
    ],
  },
    {
    id: '4',
    title: 'Agile Project Management',
    description: 'Master Agile methodologies and become a certified Scrum Master.',
    instructor: 'Michael Brown',
    imageId: 'course-4',
    modules: [],
  },
  {
    id: '5',
    title: 'The Art of Creative Writing',
    description: 'Unleash your inner author and learn to write compelling stories.',
    instructor: 'Sarah Green',
    imageId: 'course-5',
    modules: [],
  },
  {
    id: '6',
    title: 'Digital Photography for Beginners',
    description: 'Learn to take stunning photos with any camera.',
    instructor: 'David Clark',
    imageId: 'course-6',
    modules: [],
  },
];
