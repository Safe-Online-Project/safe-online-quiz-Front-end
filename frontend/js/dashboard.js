import './api.js';
import { formatDurationSeconds } from './attempt-duration.js';

(() => {
  const roles = {
    student: {
      name: 'Dara Sok',
      accountId: 'U-1001',
      title: 'Student',
      initials: 'DS',
      subtitle: 'Keep up your momentum and make your next attempt count.',
      nav: [
        ['overview', 'Dashboard', 'bi-grid-1x2'],
        ['quizzes', 'Available Quizzes', 'bi-journal-check'],
        ['history', 'My Quiz History', 'bi-clock-history'],
        ['results', 'My Results', 'bi-bar-chart-line'],
        ['achievements', 'My Achievements', 'bi-award'],
        ['classmates', 'Classmates', 'bi-people'],
        ['profile', 'My Profile', 'bi-person'],
        ['settings', 'Settings', 'bi-gear']
      ]
    },
    teacher: {
      name: 'Sophea Chan',
      accountId: 'U-1002',
      title: 'Teacher',
      initials: 'SC',
      subtitle: 'Your classes, quizzes, and student progress at a glance.',
      nav: [
        ['overview', 'Dashboard', 'bi-grid-1x2'],
        ['quizzes', 'My Quizzes', 'bi-journal-check'],
        ['create-quiz', 'Create Quiz', 'bi-plus-square'],
        ['question-bank', 'Question Bank', 'bi-collection'],
        ['classes', 'My Classes', 'bi-easel'],
        ['students', 'Students', 'bi-people'],
        ['schedule', 'Exam Schedule', 'bi-calendar3'],
        ['exam-monitor', 'Live Exam Monitoring', 'bi-eye'],
        ['submissions', 'Student Submissions', 'bi-inbox'],
        ['reports', 'Results & Reports', 'bi-graph-up-arrow'],
        ['profile', 'My Profile', 'bi-person'],
        ['settings', 'Settings', 'bi-gear']
      ]
    },
    admin: {
      name: 'Alex Morgan',
      accountId: 'U-1006',
      title: 'Administrator',
      initials: 'AM',
      subtitle: 'Monitor and manage the online examination workspace.',
      nav: [
        ['overview', 'Dashboard', 'bi-grid-1x2'],
        ['users', 'User Management', 'bi-people'],
        ['teachers', 'Teacher Management', 'bi-person-video3'],
        ['students', 'Student Management', 'bi-mortarboard'],
        ['classes', 'Class Management', 'bi-easel'],
        ['quizzes', 'Quiz Management', 'bi-journal-check'],
        ['exams', 'Examination Monitoring', 'bi-display'],
        ['analytics', 'Reports & Analytics', 'bi-bar-chart-line'],
        ['activity', 'Activity Logs', 'bi-list-check'],
        ['notifications', 'Notifications', 'bi-bell'],
        ['settings', 'System Settings', 'bi-gear'],
        ['profile', 'My Profile', 'bi-person']
      ]
    },
    platform_admin: {
      name: 'Platform Administrator',
      accountId: '',
      title: 'Platform Administrator',
      initials: 'PA',
      subtitle: 'Manage schools and their administrator accounts.',
      nav: [
        ['schools', 'School Management', 'bi-buildings'],
        ['profile', 'My Profile', 'bi-person'],
        ['settings', 'Settings', 'bi-gear']
      ]
    }
  };

  const questionTypes = [
    { value: 'Multiple choice', label: 'Multiple Choice', icon: 'bi-list-check' },
    { value: 'Multiple select', label: 'Multiple Select', icon: 'bi-check-square' },
    { value: 'True / False', label: 'True / False', icon: 'bi-toggle-on' },
    { value: 'Fill in the blank', label: 'Fill in the Blank', icon: 'bi-input-cursor-text' },
    { value: 'Short answer', label: 'Short Answer', icon: 'bi-pencil-square' },
    { value: 'Matching', label: 'Matching', icon: 'bi-shuffle' }
  ];

  const quizSeeds = [
    { id: 'q-101', title: 'Foundations of Algebra', subject: 'Mathematics', teacher: 'Sophea Chan', className: 'Grade 10 · A', duration: 20, marks: 5, start: '2026-12-15T08:00', end: '2026-12-20T23:59', status: 'Available', questions: [
      { text: 'Solve for x: 3x + 5 = 20.', options: ['3', '5', '7', '15'], answer: 1 },
      { text: 'Which expression is equivalent to 2(x + 4)?', options: ['2x + 4', '2x + 8', 'x + 8', '6x'], answer: 1 },
      { text: 'What is the value of 4²?', options: ['8', '12', '16', '24'], answer: 2 },
      { text: 'A line has slope 2 and y-intercept 1. What is its equation?', options: ['y = x + 2', 'y = 2x + 1', 'y = 2 + x', 'y = 1 - 2x'], answer: 1 },
      { text: 'True or false: Every square is a rectangle.', options: ['True', 'False'], answer: 0 }
    ] },
    { id: 'q-102', title: 'Cell Biology Essentials', subject: 'Biology', teacher: 'Sophea Chan', className: 'Grade 10 · A', duration: 25, marks: 5, start: '2026-12-18T09:00', end: '2026-12-26T23:59', status: 'Upcoming', questions: [
      { text: 'Which organelle is primarily responsible for producing ATP?', options: ['Ribosome', 'Mitochondrion', 'Golgi apparatus', 'Lysosome'], answer: 1 },
      { text: 'What structure controls movement into and out of a cell?', options: ['Cell membrane', 'Nucleolus', 'Cytoplasm', 'Vacuole'], answer: 0 },
      { text: 'True or false: Plant cells contain chloroplasts.', options: ['True', 'False'], answer: 0 },
      { text: 'Where is most genetic information stored in a eukaryotic cell?', options: ['Nucleus', 'Cell wall', 'Ribosome', 'Vesicle'], answer: 0 },
      { text: 'Which process do cells use to divide for growth?', options: ['Diffusion', 'Mitosis', 'Fermentation', 'Osmosis'], answer: 1 }
    ] },
    { id: 'q-103', title: 'English Grammar: Tenses', subject: 'English', teacher: 'Rithy Phan', className: 'Grade 10 · B', duration: 15, marks: 5, start: '2026-12-10T08:00', end: '2026-12-14T23:59', status: 'Expired', questions: [
      { text: 'Choose the correct form: She ___ to school every day.', options: ['go', 'goes', 'going', 'gone'], answer: 1 },
      { text: 'Which sentence uses the past perfect?', options: ['I eat lunch.', 'I was eating lunch.', 'I had eaten lunch.', 'I will eat lunch.'], answer: 2 },
      { text: 'True or false: “They are studying” is in the present continuous tense.', options: ['True', 'False'], answer: 0 },
      { text: 'Complete: By next week, we ___ the project.', options: ['finish', 'finished', 'will have finished', 'are finishing'], answer: 2 },
      { text: 'What is the past tense of “teach”?', options: ['Teached', 'Taught', 'Teaching', 'Teaches'], answer: 1 }
    ] },
    { id: 'q-104', title: 'Motion and Forces', subject: 'Physics', teacher: 'Sophea Chan', className: 'Grade 10 · A', duration: 20, marks: 5, start: '2026-12-16T09:00', end: '2026-12-24T23:59', status: 'Upcoming', questions: [
      { text: 'What is the SI unit of force?', options: ['Joule', 'Newton', 'Watt', 'Pascal'], answer: 1 },
      { text: 'Which quantity describes how quickly velocity changes?', options: ['Mass', 'Distance', 'Acceleration', 'Energy'], answer: 2 },
      { text: 'True or false: An object at rest has zero speed.', options: ['True', 'False'], answer: 0 },
      { text: 'What force pulls objects toward Earth?', options: ['Friction', 'Magnetism', 'Gravity', 'Tension'], answer: 2 },
      { text: 'If a 2 kg object accelerates at 3 m/s², what is the net force?', options: ['5 N', '6 N', '9 N', '12 N'], answer: 1 }
    ] }
  ];

  const seedState = {
    quizzes: quizSeeds.map((quiz) => ({ ...quiz, passingScore: 50, maxAttempts: 1, shuffleQuestions: false })),
    results: [
      { id: 'r-301', quizId: 'q-old-1', title: 'Introduction to Geometry', subject: 'Mathematics', date: '2026-12-10', duration: '18 min', score: 88, status: 'Passed', correct: 7, total: 8 },
      { id: 'r-302', quizId: 'q-old-2', title: 'Reading Comprehension', subject: 'English', date: '2026-12-06', duration: '22 min', score: 76, status: 'Passed', correct: 6, total: 8 },
      { id: 'r-303', quizId: 'q-old-3', title: 'Ecosystems & Environment', subject: 'Biology', date: '2026-11-29', duration: '24 min', score: 61, status: 'Passed', correct: 5, total: 8 }
    ],
    users: [
      { id: 'U-1001', name: 'Dara Sok', email: 'dara.sok@school.edu', role: 'Student', status: 'Active', className: 'Grade 10 · A', examStatus: 'Completed' },
      { id: 'U-1002', name: 'Sophea Chan', email: 'sophea.chan@school.edu', role: 'Teacher', status: 'Active', className: 'Grade 10 · A' },
      { id: 'U-1003', name: 'Rithy Phan', email: 'rithy.phan@school.edu', role: 'Teacher', status: 'Active', className: 'Grade 10 · B' },
      { id: 'U-1004', name: 'Malis Vann', email: 'malis.vann@school.edu', role: 'Student', status: 'Active', className: 'Grade 10 · A', examStatus: 'In progress' },
      { id: 'U-1005', name: 'Kosal Lim', email: 'kosal.lim@school.edu', role: 'Student', status: 'Inactive', className: 'Grade 10 · B', examStatus: 'Not started' },
      { id: 'U-1006', name: 'Alex Morgan', email: 'alex.morgan@school.edu', role: 'Admin', status: 'Active', className: '—' }
    ],
    classes: [
      { id: 'C-10A', name: 'Grade 10 · A', subject: 'Mathematics & Biology', teacher: 'Sophea Chan', students: 28, year: '2026–27', status: 'Active' },
      { id: 'C-10B', name: 'Grade 10 · B', subject: 'English', teacher: 'Rithy Phan', students: 25, year: '2026–27', status: 'Active' },
      { id: 'C-09A', name: 'Grade 9 · A', subject: 'General Science', teacher: 'Mina Keo', students: 31, year: '2026–27', status: 'Active' }
    ],
    notifications: [
      { id: 'n-1', title: 'Biology quiz opens soon', body: 'Cell Biology Essentials opens on December 18.', date: 'Today' },
      { id: 'n-2', title: 'Results are ready', body: 'Your Geometry results are available to review.', date: 'Dec 10' }
    ],
    profile: { name: 'Dara Sok', email: 'dara.sok@school.edu', studentId: 'ST-2026-0148', className: 'Grade 10 · A' },
    completedIds: ['q-old-1', 'q-old-2', 'q-old-3'],
    attemptCounts: {},
    settings: { notifications: true }
  };

  const storageKey = 'safeQuizDashboardPreferences_v3';
  let state;
  try {
    const saved = localStorage.getItem(storageKey);
    const savedState = saved ? JSON.parse(saved) : {};
    state = {
      ...structuredClone(seedState),
      ...savedState,
      profile: structuredClone(seedState.profile),
      settings: { ...structuredClone(seedState.settings), ...(savedState.settings || {}) },
    };
  } catch (error) {
    state = structuredClone(seedState);
    window.setTimeout(() => toast('Saved preview data could not be read. Showing the original sample data.', true), 0);
  }

  const requestedRole = document.body.dataset.dashboardRole;
  const role = roles[requestedRole] ? requestedRole : 'student';
  let authenticatedAccount = null;
  let platformSchools = [];
  let currentLanguage = localStorage.getItem('safeQuizDemoLanguage') === 'km' ? 'km' : 'en';
  let page = role === 'platform_admin' ? 'schools' : 'overview';
  let searchTerm = '';
  let statusFilter = 'all';
  let currentPage = 1;
  let exam = null;
  let questionBankQuizId = 'all';
  let chartInstances = [];
  let timerInterval = null;
  let notificationRefreshTimer = null;
  let monitorRefreshTimer = null;
  let monitorRequestGeneration = 0;
  let answerSaveTimer = null;
  let answerSavePromise = Promise.resolve();

  const navElement = document.querySelector('#sidebarNav');
  const content = document.querySelector('#pageContent');
  const dialog = document.querySelector('#appDialog');
  const dialogBody = document.querySelector('#dialogBody');
  const dialogFooter = document.querySelector('#dialogFooter');
  const dialogForm = document.querySelector('#dialogForm');
  const originalTextNodes = new WeakMap();
  const originalAttributes = new WeakMap();

  const khmerTranslations = {
    'Dashboard': 'ផ្ទាំងគ្រប់គ្រង',
    'Dashboard navigation': 'ម៉ឺនុយផ្ទាំងគ្រប់គ្រង',
    'WORKSPACE': 'កន្លែងធ្វើការ',
    'Workspace': 'កន្លែងធ្វើការ',
    'Learning platform': 'វេទិកាសិក្សា',
    'Safe assessment': 'ការវាយតម្លៃប្រកបដោយសុវត្ថិភាព',
    'Focused learning starts here.': 'ការសិក្សាដែលមានការផ្តោតអារម្មណ៍ចាប់ផ្តើមនៅទីនេះ។',
    'Sign out': 'ចាកចេញពីគណនី',
    'Search quizzes, people...': 'ស្វែងរកកម្រងសំណួរ និងមនុស្ស...',
    'Language': 'ភាសា',
    'Toggle dark mode': 'បិទបើករបៀបងងឹត',
    'My profile': 'ប្រវត្តិរូបរបស់ខ្ញុំ',
    'Add question': 'បន្ថែមសំណួរ',
    'Select question type': 'ជ្រើសរើសប្រភេទសំណួរ',
    'Filter by subject': 'ត្រងតាមមុខវិជ្ជា',
    'Filter by status': 'ត្រងតាមស្ថានភាព',
    'Filter records': 'ត្រងទិន្នន័យ',
    'Filter questions by quiz': 'ត្រងសំណួរតាមកម្រងសំណួរ',
    'Filter quiz history': 'ត្រងប្រវត្តិកម្រងសំណួរ',
    'Sort quizzes': 'តម្រៀបកម្រងសំណួរ',
    'Search quizzes': 'ស្វែងរកកម្រងសំណួរ',
    'Search question bank': 'ស្វែងរកក្នុងបណ្ណាល័យសំណួរ',
    'View quiz details': 'មើលព័ត៌មានកម្រងសំណួរ',
    'Edit account': 'កែសម្រួលគណនី',
    'Delete user': 'លុបអ្នកប្រើប្រាស់',
    'Delete class': 'លុបថ្នាក់',
    'Delete question': 'លុបសំណួរ',
    'Delete quiz': 'លុបកម្រងសំណួរ',
    'Copy invitation code': 'ចម្លងលេខកូដអញ្ជើញ',
    'Invite students': 'អញ្ជើញសិស្ស',
    'Invite students by email': 'អញ្ជើញសិស្សតាមអ៊ីមែល',
    'Class to invite students': 'ថ្នាក់សម្រាប់អញ្ជើញសិស្ស',
    'No active classes are assigned to you.': 'មិនមានថ្នាក់សកម្មដែលបានចាត់តាំងឱ្យអ្នកទេ។',
    'Choose an active class.': 'សូមជ្រើសរើសថ្នាក់សកម្ម។',
    'You can invite up to 25 students at a time.': 'អ្នកអាចអញ្ជើញសិស្សបានច្រើនបំផុត ២៥ នាក់ក្នុងម្តង។',
    'Enter at least one student email address.': 'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលសិស្សយ៉ាងតិចមួយ។',
    'Add student': 'បន្ថែមសិស្ស',
    'Student full name': 'ឈ្មោះពេញសិស្ស',
    'Student email address': 'អាសយដ្ឋានអ៊ីមែលសិស្ស',
    'Student email addresses': 'អាសយដ្ឋានអ៊ីមែលសិស្ស',
    'Review question': 'ពិនិត្យសំណួរ',
    'Answer option A': 'ជម្រើសចម្លើយ A',
    'Answer option B': 'ជម្រើសចម្លើយ B',
    'Answer option C': 'ជម្រើសចម្លើយ C',
    'Answer option D': 'ជម្រើសចម្លើយ D',
    'My performance': 'លទ្ធផលរបស់ខ្ញុំ',
    'User & exam activity': 'សកម្មភាពអ្នកប្រើប្រាស់ និងការប្រឡង',
    'Admin': 'អ្នកគ្រប់គ្រង',
    'My account': 'គណនីរបស់ខ្ញុំ',
    'My performance': 'លទ្ធផលរបស់ខ្ញុំ',
    'Student performance': 'លទ្ធផលសិស្ស',
    'User & exam activity': 'សកម្មភាពអ្នកប្រើប្រាស់ និងការប្រឡង',
    'Performance chart': 'គំនូសតាងលទ្ធផល',
    'Best score': 'ពិន្ទុល្អបំផុត',
    'In your history': 'នៅក្នុងប្រវត្តិរបស់អ្នក',
    'September 2026': 'កញ្ញា ២០២៦',
    'Create quiz': 'បង្កើតកម្រងសំណួរ',
    'Student management': 'ការគ្រប់គ្រងសិស្ស',
    'Teacher management': 'ការគ្រប់គ្រងគ្រូ',
    'User management': 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់',
    'Examination monitoring': 'ការត្រួតពិនិត្យការប្រឡង',
    'Review active attempts and recorded browser activity. Activity signals are best-effort and do not prove misconduct or AI use.': 'ពិនិត្យការប្រឡងដែលកំពុងដំណើរការ និងសកម្មភាពកម្មវិធីរុករកដែលបានកត់ត្រា។ សញ្ញាទាំងនេះអាចមិនពេញលេញ ហើយមិនអាចបញ្ជាក់ការប្រព្រឹត្តខុស ឬការប្រើ AI បានទេ។',
    'Tab changes, loss of browser focus, fullscreen exits, and copy/paste attempts in the exam may be recorded. Copy/paste blocking is a browser-level deterrent, not foolproof. These signals cannot detect other devices or prove AI use.': 'ការប្តូរផ្ទាំង ការបាត់បង់ការផ្តោតអារម្មណ៍ ការចាកចេញពីពេញអេក្រង់ និងការប៉ុនប៉ងចម្លង/បិទភ្ជាប់ក្នុងការប្រឡងអាចត្រូវបានកត់ត្រា។ ការទប់ស្កាត់ការចម្លង/បិទភ្ជាប់គ្រាន់តែជាការរារាំងក្នុងកម្មវិធីរុករកប៉ុណ្ណោះ មិនអាចទប់ស្កាត់បានទាំងស្រុងទេ។ សញ្ញាទាំងនេះមិនអាចរកឃើញឧបករណ៍ផ្សេងទៀត ឬបញ្ជាក់ពីការប្រើ AI បានទេ។',
    'Fullscreen is required for this exam. Allow fullscreen in your browser and start again.': 'ការប្រឡងនេះតម្រូវឱ្យប្រើពេញអេក្រង់។ សូមអនុញ្ញាតពេញអេក្រង់ក្នុងកម្មវិធីរុករក ហើយចាប់ផ្តើមម្តងទៀត។',
    'Fullscreen could not be enabled. This exam allows you to continue, but browser activity monitoring is limited.': 'មិនអាចបើកពេញអេក្រង់បានទេ។ ការប្រឡងនេះអនុញ្ញាតឱ្យបន្ត ប៉ុន្តែការត្រួតពិនិត្យសកម្មភាពក្នុងកម្មវិធីរុករកមានកម្រិត។',
    'Exam security settings could not be loaded, so the exam was not started.': 'មិនអាចផ្ទុកការកំណត់សុវត្ថិភាពការប្រឡងបានទេ ដូច្នេះការប្រឡងមិនត្រូវបានចាប់ផ្តើមទេ។',
    'The exam security settings response did not include the fullscreen requirement.': 'ការឆ្លើយតបការកំណត់សុវត្ថិភាពការប្រឡងមិនបានបញ្ជាក់ថាតើត្រូវការពេញអេក្រង់ឬអត់ទេ។',
    'Activity monitoring could not report this browser event. Tell your teacher if this continues.': 'ការត្រួតពិនិត្យសកម្មភាពមិនអាចរាយការណ៍ព្រឹត្តិការណ៍កម្មវិធីរុករកនេះបានទេ។ សូមប្រាប់គ្រូ ប្រសិនបើបញ្ហានេះនៅតែបន្ត។',
    'The quiz was automatically submitted after reaching the configured activity limit.': 'កម្រងសំណួរត្រូវបានដាក់ស្នើដោយស្វ័យប្រវត្តិ បន្ទាប់ពីសកម្មភាពឈានដល់កម្រិតដែលបានកំណត់។',
    'The quiz was automatically submitted because fullscreen was exited. This quiz cannot be retaken.': 'កម្រងសំណួរត្រូវបានដាក់ស្នើដោយស្វ័យប្រវត្តិ ព្រោះអ្នកបានចាកចេញពីពេញអេក្រង់។ អ្នកមិនអាចប្រឡងកម្រងសំណួរនេះម្ដងទៀតបានទេ។',
    'This quiz was automatically submitted because fullscreen was exited. You cannot retake it.': 'កម្រងសំណួរនេះត្រូវបានដាក់ស្នើដោយស្វ័យប្រវត្តិ ព្រោះអ្នកបានចាកចេញពីពេញអេក្រង់។ អ្នកមិនអាចប្រឡងម្ដងទៀតបានទេ។',
    'This quiz was automatically submitted after fullscreen was exited. You cannot retake it.': 'កម្រងសំណួរនេះត្រូវបានដាក់ស្នើដោយស្វ័យប្រវត្តិ បន្ទាប់ពីបានចាកចេញពីពេញអេក្រង់។ អ្នកមិនអាចប្រឡងម្ដងទៀតបានទេ។',
    'Questions in bank': 'សំណួរក្នុងបណ្ណាល័យ',
    'Recorded submissions': 'ការដាក់ស្នើដែលបានកត់ត្រា',
    'Assigned to your account': 'បានចាត់តាំងទៅគណនីរបស់អ្នក',
    'Across your classes': 'ទូទាំងថ្នាក់របស់អ្នក',
    'Including drafts': 'រួមទាំងសេចក្តីព្រាង',
    'Currently available': 'អាចប្រើបាននៅពេលនេះ',
    'Submissions received': 'ការដាក់ស្នើដែលបានទទួល',
    'Across recorded results': 'ទូទាំងលទ្ធផលដែលបានកត់ត្រា',
    'Across all account roles': 'ទូទាំងតួនាទីគណនីទាំងអស់',
    'Active teaching accounts': 'គណនីគ្រូសកម្ម',
    'Across all classes': 'ទូទាំងថ្នាក់ទាំងអស់',
    'Academic year 2026–27': 'ឆ្នាំសិក្សា ២០២៦–២៧',
    'Published and draft': 'បានផ្សព្វផ្សាយ និងសេចក្តីព្រាង',
    'Open for students': 'បើកសម្រាប់សិស្ស',
    'Recorded submissions': 'ការដាក់ស្នើដែលបានកត់ត្រា',
    'Across all examinations': 'ទូទាំងការប្រឡងទាំងអស់',
    'Active accounts': 'គណនីសកម្ម',
    'Registered classes': 'ថ្នាក់ដែលបានចុះឈ្មោះ',
    'You completed your first examination.': 'អ្នកបានបញ្ចប់ការប្រឡងដំបូងរបស់អ្នក។',
    'Search dashboard': 'ស្វែងរកក្នុងផ្ទាំងគ្រប់គ្រង',
    '· Sample data is stored in this browser only. No account or exam data is sent to a server.': '· ទិន្នន័យគំរូត្រូវបានរក្សាទុកតែក្នុងកម្មវិធីរុករកនេះប៉ុណ្ណោះ។ មិនមានទិន្នន័យគណនី ឬការប្រឡងត្រូវបានផ្ញើទៅម៉ាស៊ីនមេទេ។',
    'Profile changes in this preview are saved only in your browser.': 'ការផ្លាស់ប្តូរប្រវត្តិរូបក្នុងការមើលជាមុននេះត្រូវបានរក្សាទុកតែក្នុងកម្មវិធីរុករករបស់អ្នកប៉ុណ្ណោះ។',
    'The end date must be after the start date.': 'កាលបរិច្ឆេទបញ្ចប់ត្រូវតែក្រោយកាលបរិច្ឆេទចាប់ផ្តើម។',
    'Saved preview data could not be read. Showing the original sample data.': 'មិនអាចអានទិន្នន័យមើលជាមុនដែលបានរក្សាទុកទេ។ កំពុងបង្ហាញទិន្នន័យគំរូដើម។',
    'This browser could not save the preview changes. Check its storage settings.': 'កម្មវិធីរុករកនេះមិនអាចរក្សាទុកការផ្លាស់ប្តូរបានទេ។ សូមពិនិត្យការកំណត់ផ្ទុកទិន្នន័យ។',
    'Class not found.': 'រកមិនឃើញថ្នាក់ទេ។',
    'Select one of your active classes before saving the quiz.': 'សូមជ្រើសរើសថ្នាក់សកម្មមួយរបស់អ្នក មុនពេលរក្សាទុកកម្រងសំណួរ។',
    'You can only generate codes for your own classes.': 'អ្នកអាចបង្កើតលេខកូដសម្រាប់តែថ្នាក់របស់អ្នកប៉ុណ្ណោះ។',
    'Secure code generation is unavailable in this browser.': 'មិនអាចបង្កើតលេខកូដសុវត្ថិភាពក្នុងកម្មវិធីរុករកនេះបានទេ។',
    'Invitation code not found.': 'រកមិនឃើញលេខកូដអញ្ជើញទេ។',
    'Clipboard access is unavailable. Select and copy the code from the table.': 'មិនអាចចូលប្រើក្ដារតម្បៀតខ្ទាស់បានទេ។ សូមជ្រើសរើស និងចម្លងលេខកូដពីតារាង។',
    'Invitation code copied.': 'បានចម្លងលេខកូដអញ្ជើញ។',
    'Could not access the clipboard. Select and copy the code from the table.': 'មិនអាចចូលប្រើក្ដារតម្បៀតខ្ទាស់បានទេ។ សូមជ្រើសរើស និងចម្លងលេខកូដពីតារាង។',
    'Create setup link': 'បង្កើតតំណកំណត់ពាក្យសម្ងាត់',
    'Teacher password setup': 'ការកំណត់ពាក្យសម្ងាត់គ្រូ',
    'Teacher setup link': 'តំណកំណត់គណនីគ្រូ',
    'Copy link': 'ចម្លងតំណ',
    'This demo link works only in the same browser on this device. It expires in 7 days and can be used once. Do not use a real password.': 'តំណសាកល្បងនេះដំណើរការតែក្នុងកម្មវិធីរុករកដដែលលើឧបករណ៍នេះប៉ុណ្ណោះ។ វាផុតកំណត់ក្នុងរយៈពេល ៧ ថ្ងៃ និងអាចប្រើបានតែម្តង។ កុំប្រើពាក្យសម្ងាត់ពិត។',
    'Teacher setup link copied.': 'បានចម្លងតំណកំណត់គណនីគ្រូ។',
    'Could not access the clipboard. Select and copy the setup link.': 'មិនអាចចូលប្រើក្ដារតម្បៀតខ្ទាស់បានទេ។ សូមជ្រើសរើស និងចម្លងតំណកំណត់គណនី។',
    'Account pending setup.': 'គណនីកំពុងរង់ចាំការកំណត់។',
    'Pending setup': 'កំពុងរង់ចាំការកំណត់',
    'Question not found.': 'រកមិនឃើញសំណួរទេ។',
    'Create a quiz before adding questions.': 'បង្កើតកម្រងសំណួរមុនពេលបន្ថែមសំណួរ។',
    'Choose one of your quizzes for this question.': 'ជ្រើសរើសកម្រងសំណួរមួយរបស់អ្នកសម្រាប់សំណួរនេះ។',
    'Provide at least two answer options without gaps.': 'បញ្ចូលជម្រើសចម្លើយយ៉ាងតិចពីរ ដោយមិនទុកចន្លោះ។',
    'Select at least one correct answer.': 'ជ្រើសរើសចម្លើយត្រឹមត្រូវយ៉ាងតិចមួយ។',
    'Choose the correct answer.': 'ជ្រើសរើសចម្លើយត្រឹមត្រូវ។',
    'Choose True or False as the correct answer.': 'ជ្រើសរើស ពិត ឬ មិនពិត ជាចម្លើយត្រឹមត្រូវ។',
    'Provide at least one accepted answer.': 'បញ្ចូលចម្លើយដែលទទួលយកយ៉ាងតិចមួយ។',
    'Complete at least two matching pairs without gaps.': 'បំពេញគូផ្គូផ្គងយ៉ាងតិចពីរ ដោយមិនទុកចន្លោះ។',
    'Each matching item and answer must be unique.': 'ធាតុផ្គូផ្គង និងចម្លើយនីមួយៗមិនត្រូវស្ទួនគ្នាទេ។',
    'An account with that email already exists.': 'មានគណនីដែលប្រើអ៊ីមែលនេះរួចហើយ។',
    'There are no records to export.': 'មិនមានទិន្នន័យសម្រាប់នាំចេញទេ។',
    'Result not found.': 'រកមិនឃើញលទ្ធផលទេ។',
    'Quiz published.': 'បានផ្សព្វផ្សាយកម្រងសំណួរ។',
    'Quiz unpublished.': 'បានដកការផ្សព្វផ្សាយកម្រងសំណួរ។',
    'Account active.': 'គណនីបានធ្វើឱ្យសកម្ម។',
    'Account inactive.': 'គណនីបានបិទសកម្មភាព។',
    'Question deleted.': 'បានលុបសំណួរ។',
    'Use at least 8 characters for the new password.': 'ប្រើពាក្យសម្ងាត់ថ្មីដែលមានយ៉ាងតិច ៨ តួអក្សរ។',
    'The new passwords do not match.': 'ពាក្យសម្ងាត់ថ្មីមិនត្រូវគ្នាទេ។',
    'Password form validated. Password changes require a connected authentication backend.': 'បានផ្ទៀងផ្ទាត់ទម្រង់ពាក្យសម្ងាត់។ ការប្តូរពាក្យសម្ងាត់ត្រូវការប្រព័ន្ធផ្ទៀងផ្ទាត់ដែលបានភ្ជាប់។',
    'Choose a PNG, JPEG, or WebP image.': 'ជ្រើសរើសរូបភាព PNG, JPEG ឬ WebP។',
    'Choose an image smaller than 512 KB.': 'ជ្រើសរើសរូបភាពដែលមានទំហំតូចជាង 512 KB។',
    'Choose a valid PNG, JPEG, or WebP profile photo.': 'សូមជ្រើសរើសរូបថតប្រវត្តិរូប PNG, JPEG ឬ WebP ត្រឹមត្រូវ។',
    'The profile photo is invalid or exceeds 512 KB.': 'រូបថតប្រវត្តិរូបមិនត្រឹមត្រូវ ឬមានទំហំលើស 512 KB។',
    'Profile photo saved to your account.': 'បានរក្សាទុករូបថតប្រវត្តិរូបក្នុងគណនីរបស់អ្នក។',
    'Sign in to save your profile photo.': 'សូមចូលគណនីដើម្បីរក្សាទុករូបថតប្រវត្តិរូប។',
    'The image could not be read.': 'មិនអាចអានរូបភាពបានទេ។',
    'There are no records to export.': 'មិនមានទិន្នន័យសម្រាប់នាំចេញទេ។',
    'CSV export downloaded.': 'បានទាញយកឯកសារ CSV។',
    'Sample data restored.': 'បានស្ដារទិន្នន័យគំរូ។',
    'Account updated.': 'បានធ្វើបច្ចុប្បន្នភាពគណនី។',
    'Edit account': 'កែសម្រួលគណនី',
    'Add user': 'បន្ថែមអ្នកប្រើប្រាស់',
    'Add teacher': 'បន្ថែមគ្រូ',
    'Create class': 'បង្កើតថ្នាក់',
    'Create quiz': 'បង្កើតកម្រងសំណួរ',
    'Question bank': 'បណ្ណាល័យសំណួរ',
    'QUESTION BANK': 'បណ្ណាល័យសំណួរ',
    'USER MANAGEMENT': 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់',
    'CLASS MANAGEMENT': 'ការគ្រប់គ្រងថ្នាក់',
    'RESULT SUMMARY': 'សេចក្តីសង្ខេបលទ្ធផល',
    'ASSESSMENT': 'ការវាយតម្លៃ',
    'MY PROFILE': 'ប្រវត្តិរូបរបស់ខ្ញុំ',
    'ACCOUNT SECURITY': 'សុវត្ថិភាពគណនី',
    'NOTIFICATIONS': 'ការជូនដំណឹង',
    'Announcement title': 'ចំណងជើងសេចក្តីប្រកាស',
    'Question saved.': 'បានរក្សាទុកសំណួរ។',
    'Question updated.': 'បានធ្វើបច្ចុប្បន្នភាពសំណួរ។',
    'Quiz duplicated as a draft.': 'បានចម្លងកម្រងសំណួរជាសេចក្តីព្រាង។',
    'Question deleted.': 'បានលុបសំណួរ។',
    'Profile updated.': 'បានធ្វើបច្ចុប្បន្នភាពប្រវត្តិរូប។',
    'Assessment notifications enabled.': 'បានបើកការជូនដំណឹងការវាយតម្លៃ។',
    'Assessment notifications disabled.': 'បានបិទការជូនដំណឹងការវាយតម្លៃ។',
    'Biology quiz opens soon': 'កម្រងសំណួរជីវវិទ្យានឹងបើកឆាប់ៗនេះ',
    'Cell Biology Essentials opens on December 18.': 'កម្រង Cell Biology Essentials នឹងបើកនៅថ្ងៃទី ១៨ ខែធ្នូ។',
    'Results are ready': 'លទ្ធផលរួចរាល់ហើយ',
    'Your Geometry results are available to review.': 'លទ្ធផលធរណីមាត្ររបស់អ្នកអាចពិនិត្យបានហើយ។',
    'A quiz opens soon': 'កម្រងសំណួរនឹងបើកឆាប់ៗនេះ',
    'A new quiz is available': 'មានកម្រងសំណួរថ្មី',
    'Your quiz result is ready': 'លទ្ធផលកម្រងសំណួររបស់អ្នករួចរាល់ហើយ',
    'A student submitted a quiz': 'សិស្សបានដាក់ស្នើកម្រងសំណួរ',
    'A student joined your class': 'មានសិស្សចូលថ្នាក់របស់អ្នក',
    'A class was created': 'បានបង្កើតថ្នាក់ថ្មី',
    'A class was updated': 'បានធ្វើបច្ចុប្បន្នភាពថ្នាក់',
    'A quiz was created': 'បានបង្កើតកម្រងសំណួរថ្មី',
    'A quiz was updated': 'បានធ្វើបច្ចុប្បន្នភាពកម្រងសំណួរ',
    'A new account was invited': 'បានអញ្ជើញគណនីថ្មី',
    'A user account was updated': 'បានធ្វើបច្ចុប្បន្នភាពគណនីអ្នកប្រើ',
    'A user account status changed': 'បានផ្លាស់ប្ដូរស្ថានភាពគណនីអ្នកប្រើ',
    'A user account was removed': 'បានលុបគណនីអ្នកប្រើ',
    'A student account was created': 'បានបង្កើតគណនីសិស្សថ្មី',
    'User added to the sample workspace.': 'បានបន្ថែមអ្នកប្រើប្រាស់ទៅប្រព័ន្ធគំរូ។',
    'Class updated.': 'បានធ្វើបច្ចុប្បន្នភាពថ្នាក់។',
    'Class created.': 'បានបង្កើតថ្នាក់។',
    'Quiz updated.': 'បានធ្វើបច្ចុប្បន្នភាពកម្រងសំណួរ។',
    'Quiz created. Add questions from Question Bank when you are ready.': 'បានបង្កើតកម្រងសំណួរ។ បន្ថែមសំណួរពីបណ្ណាល័យសំណួរនៅពេលអ្នករួចរាល់។',
    'This quiz is not available to start in the preview.': 'កម្រងសំណួរនេះមិនអាចចាប់ផ្តើមក្នុងការមើលជាមុនបានទេ។',
    'Only the student preview can start an examination.': 'មានតែការមើលជាមុនរបស់សិស្សប៉ុណ្ណោះដែលអាចចាប់ផ្តើមការប្រឡងបាន។',
    'Your quiz was submitted successfully.': 'កម្រងសំណួររបស់អ្នកត្រូវបានដាក់ស្នើដោយជោគជ័យ។',
    'Time is up. Your answers were submitted.': 'អស់ពេលហើយ។ ចម្លើយរបស់អ្នកត្រូវបានដាក់ស្នើ។',
    'Review question': 'ពិនិត្យសំណួរ',
    'Fill in the blank': 'បំពេញចន្លោះ',
    'Short answer': 'ចម្លើយខ្លី',
    'No matches': 'រកមិនឃើញលទ្ធផលត្រូវគ្នា',
    'Interactive front-end preview': 'ការមើលជាមុនអន្តរកម្មផ្នែកខាងមុខ',
    'Sample data is stored in this browser only. No account or exam data is sent to a server.': 'ទិន្នន័យគំរូត្រូវបានរក្សាទុកតែក្នុងកម្មវិធីរុករកនេះប៉ុណ្ណោះ។ មិនមានទិន្នន័យគណនី ឬការប្រឡងត្រូវបានផ្ញើទៅម៉ាស៊ីនមេទេ។',
    'Add item': 'បន្ថែមធាតុ',
    'Close dialog': 'បិទប្រអប់',
    'Search dashboard': 'ស្វែងរកក្នុងផ្ទាំងគ្រប់គ្រង',
    'Search quizzes, people...': 'ស្វែងរកកម្រងសំណួរ និងមនុស្ស...',
    'Switch to dark mode': 'ប្តូរទៅរបៀបងងឹត',
    'Switch to light mode': 'ប្តូរទៅរបៀបភ្លឺ',
    'Available Quizzes': 'កម្រងសំណួរដែលមាន',
    'My Quiz History': 'ប្រវត្តិកម្រងសំណួររបស់ខ្ញុំ',
    'My Results': 'លទ្ធផលរបស់ខ្ញុំ',
    'My Achievements': 'សមិទ្ធផលរបស់ខ្ញុំ',
    'Classmates': 'មិត្តរួមថ្នាក់',
    'My Profile': 'ប្រវត្តិរូបរបស់ខ្ញុំ',
    'Settings': 'ការកំណត់',
    'My Quizzes': 'កម្រងសំណួររបស់ខ្ញុំ',
    'My quizzes': 'កម្រងសំណួររបស់ខ្ញុំ',
    'Create Quiz': 'បង្កើតកម្រងសំណួរ',
    'Question Bank': 'បណ្ណាល័យសំណួរ',
    'My Classes': 'ថ្នាក់របស់ខ្ញុំ',
    'Students': 'សិស្ស',
    'Exam Schedule': 'កាលវិភាគប្រឡង',
    'Student Submissions': 'ការដាក់ស្នើរបស់សិស្ស',
    'Results & Reports': 'លទ្ធផល និងរបាយការណ៍',
    'User Management': 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់',
    'Teacher Management': 'ការគ្រប់គ្រងគ្រូ',
    'Student Management': 'ការគ្រប់គ្រងសិស្ស',
    'Class Management': 'ការគ្រប់គ្រងថ្នាក់',
    'Quiz Management': 'ការគ្រប់គ្រងកម្រងសំណួរ',
    'Examination Monitoring': 'ការត្រួតពិនិត្យការប្រឡង',
    'Reports & Analytics': 'របាយការណ៍ និងការវិភាគ',
    'Activity Logs': 'កំណត់ហេតុសកម្មភាព',
    'Notifications': 'ការជូនដំណឹង',
    'System Settings': 'ការកំណត់ប្រព័ន្ធ',
    'Student': 'សិស្ស',
    'Teacher': 'គ្រូ',
    'Administrator': 'អ្នកគ្រប់គ្រង',
    'Welcome back, ': 'សូមស្វាគមន៍មកវិញ, ',
    'Keep up your momentum and make your next attempt count.': 'បន្តការខិតខំប្រឹងប្រែង និងធ្វើឱ្យការប៉ុនប៉ងបន្ទាប់របស់អ្នកកាន់តែប្រសើរ។',
    'Your classes, quizzes, and student progress at a glance.': 'មើលថ្នាក់ កម្រងសំណួរ និងវឌ្ឍនភាពសិស្សរបស់អ្នកបានយ៉ាងរហ័ស។',
    'Monitor and manage the online examination workspace.': 'ត្រួតពិនិត្យ និងគ្រប់គ្រងប្រព័ន្ធប្រឡងអនឡាញ។',
    'Ready to continue your learning journey?': 'ត្រៀមបន្តដំណើរសិក្សារបស់អ្នកហើយឬនៅ?',
    'Available quizzes': 'កម្រងសំណួរដែលអាចធ្វើបាន',
    'Completed quizzes': 'កម្រងសំណួរដែលបានបញ្ចប់',
    'Average score': 'ពិន្ទុមធ្យម',
    'Upcoming quizzes': 'កម្រងសំណួរនាពេលខាងមុខ',
    'My classes': 'ថ្នាក់របស់ខ្ញុំ',
    'Total students': 'ចំនួនសិស្សសរុប',
    'Total quizzes': 'កម្រងសំណួរសរុប',
    'Active quizzes': 'កម្រងសំណួរសកម្ម',
    'Completed exams': 'ការប្រឡងដែលបានបញ្ចប់',
    'Average student score': 'ពិន្ទុសិស្សជាមធ្យម',
    'Total users': 'អ្នកប្រើប្រាស់សរុប',
    'Teachers': 'គ្រូ',
    'Classes': 'ថ្នាក់',
    'Active examinations': 'ការប្រឡងសកម្ម',
    'Completed examinations': 'ការប្រឡងដែលបានបញ្ចប់',
    'Total submissions': 'ការដាក់ស្នើសរុប',
    'Ready': 'រួចរាល់',
    'to take': 'សម្រាប់ធ្វើ',
    'In your quiz history': 'នៅក្នុងប្រវត្តិកម្រងសំណួររបស់អ្នក',
    'Across completed quizzes': 'ពីកម្រងសំណួរដែលបានបញ្ចប់',
    'No upcoming quizzes': 'មិនមានកម្រងសំណួរនាពេលខាងមុខទេ',
    'No recent activity': 'មិនមានសកម្មភាពថ្មីៗទេ',
    'What is scheduled next': 'កាលវិភាគបន្ទាប់',
    'The latest updates in your workspace': 'ព័ត៌មានថ្មីៗក្នុងប្រព័ន្ធរបស់អ្នក',
    'At a glance': 'សង្ខេប',
    'Your scores across recent assessments': 'ពិន្ទុរបស់អ្នកពីការវាយតម្លៃថ្មីៗ',
    'A snapshot of activity across the workspace': 'ទិដ្ឋភាពសង្ខេបនៃសកម្មភាពក្នុងប្រព័ន្ធ',
    'Upcoming examinations': 'ការប្រឡងនាពេលខាងមុខ',
    'Examination overview': 'ទិដ្ឋភាពទូទៅនៃការប្រឡង',
    'Recent quiz activities': 'សកម្មភាពកម្រងសំណួរថ្មីៗ',
    'Recent quiz activity': 'សកម្មភាពកម្រងសំណួរថ្មីៗ',
    'Recent system activity': 'សកម្មភាពប្រព័ន្ធថ្មីៗ',
    'Learning snapshot': 'សង្ខេបការសិក្សា',
    'Class snapshot': 'សង្ខេបថ្នាក់',
    'System overview': 'ទិដ្ឋភាពទូទៅប្រព័ន្ធ',
    'Browse all quizzes': 'មើលកម្រងសំណួរទាំងអស់',
    'Start': 'ចាប់ផ្តើម',
    'Start quiz': 'ចាប់ផ្តើមកម្រងសំណួរ',
    'View result': 'មើលលទ្ធផល',
    'View details': 'មើលព័ត៌មានលម្អិត',
    'View quiz details': 'មើលព័ត៌មានកម្រងសំណួរ',
    'Manage questions': 'គ្រប់គ្រងសំណួរ',
    'Edit quiz': 'កែសម្រួលកម្រងសំណួរ',
    'Duplicate quiz': 'ចម្លងកម្រងសំណួរ',
    'Delete quiz': 'លុបកម្រងសំណួរ',
    'Publish quiz': 'ផ្សព្វផ្សាយកម្រងសំណួរ',
    'Unpublish quiz': 'ដកការផ្សព្វផ្សាយកម្រងសំណួរ',
    'Unavailable': 'មិនអាចប្រើបាន',
    'Available': 'មាន',
    'Upcoming': 'នឹងមកដល់',
    'In Progress': 'កំពុងដំណើរការ',
    'Completed': 'បានបញ្ចប់',
    'Expired': 'ផុតកំណត់',
    'Draft': 'សេចក្តីព្រាង',
    'Published': 'បានផ្សព្វផ្សាយ',
    'Unpublished': 'មិនទាន់ផ្សព្វផ្សាយ',
    'Active': 'សកម្ម',
    'Inactive': 'អសកម្ម',
    'Passed': 'ជាប់',
    'Needs review': 'ត្រូវការពិនិត្យ',
    'Submitted': 'បានដាក់ស្នើ',
    'Pending': 'កំពុងរង់ចាំ',
    'Search quizzes...': 'ស្វែងរកកម្រងសំណួរ...',
    'All subjects': 'គ្រប់មុខវិជ្ជា',
    'All statuses': 'គ្រប់ស្ថានភាព',
    'All statuses / roles': 'គ្រប់ស្ថានភាព / តួនាទី',
    'All subjects & statuses': 'គ្រប់មុខវិជ្ជា និងស្ថានភាព',
    'Sort quizzes': 'តម្រៀបកម្រងសំណួរ',
    'Sort: Soonest first': 'តម្រៀប៖ ជិតដល់មុន',
    'Sort: Latest first': 'តម្រៀប៖ ថ្មីៗមុន',
    'Sort: Title A–Z': 'តម្រៀប៖ ចំណងជើង ក-អ',
    'Find a quiz, check its schedule, and start when it becomes available.': 'ស្វែងរកកម្រងសំណួរ ពិនិត្យកាលវិភាគ ហើយចាប់ផ្តើមនៅពេលអាចធ្វើបាន។',
    'Create, organize, and monitor assessments for your classes.': 'បង្កើត រៀបចំ និងត្រួតពិនិត្យការវាយតម្លៃសម្រាប់ថ្នាក់របស់អ្នក។',
    'No quizzes found': 'រកមិនឃើញកម្រងសំណួរទេ',
    'Try changing your search or filters.': 'សាកល្បងផ្លាស់ប្តូរការស្វែងរក ឬតម្រង។',
    'questions': 'សំណួរ',
    'question': 'សំណួរ',
    'min': 'នាទី',
    'marks': 'ពិន្ទុ',
    'Starts': 'ចាប់ផ្តើម',
    'Ends': 'បញ្ចប់',
    'Teacher: ': 'គ្រូ៖ ',
    'My quiz history': 'ប្រវត្តិកម្រងសំណួររបស់ខ្ញុំ',
    'Review your previous examinations and result details.': 'ពិនិត្យមើលការប្រឡងមុនៗ និងព័ត៌មានលម្អិតលទ្ធផល។',
    'QUIZ NAME': 'ឈ្មោះកម្រងសំណួរ',
    'SUBJECT': 'មុខវិជ្ជា',
    'EXAM DATE': 'កាលបរិច្ឆេទប្រឡង',
    'DURATION': 'រយៈពេល',
    'SCORE': 'ពិន្ទុ',
    'STATUS': 'ស្ថានភាព',
    'ACTION': 'សកម្មភាព',
    'View details': 'មើលព័ត៌មានលម្អិត',
    'My results': 'លទ្ធផលរបស់ខ្ញុំ',
    'Track your examination scores and recent performance.': 'តាមដានពិន្ទុប្រឡង និងលទ្ធផលថ្មីៗរបស់អ្នក។',
    'Export CSV': 'នាំចេញ CSV',
    'Quizzes completed': 'កម្រងសំណួរដែលបានបញ្ចប់',
    'Highest score': 'ពិន្ទុខ្ពស់បំផុត',
    'Personal best': 'លទ្ធផលល្អបំផុតផ្ទាល់ខ្លួន',
    'Passed': 'ជាប់',
    'Based on recorded results': 'ផ្អែកលើលទ្ធផលដែលបានរក្សាទុក',
    'Performance trend': 'និន្នាការលទ្ធផល',
    'Scores from your recent completed quizzes': 'ពិន្ទុពីកម្រងសំណួរដែលបានបញ្ចប់ថ្មីៗ',
    'Recent examination results': 'លទ្ធផលប្រឡងថ្មីៗ',
    'Open a result to see its score summary.': 'បើកលទ្ធផលដើម្បីមើលសេចក្តីសង្ខេបពិន្ទុ។',
    'QUIZ': 'កម្រងសំណួរ',
    'DATE': 'កាលបរិច្ឆេទ',
    'CORRECT': 'ត្រឹមត្រូវ',
    'Details': 'ព័ត៌មានលម្អិត',
    'No results yet.': 'មិនទាន់មានលទ្ធផលទេ។',
    'My achievements': 'សមិទ្ធផលរបស់ខ្ញុំ',
    'Celebrate milestones you have genuinely earned.': 'អបអរសាទរសមិទ្ធផលដែលអ្នកបានខិតខំសម្រេច។',
    'Keep learning consistently': 'បន្តរៀនជាប្រចាំ',
    'Your highest recorded score': 'ពិន្ទុខ្ពស់បំផុតដែលបានកត់ត្រា',
    'Achievements earned': 'សមិទ្ធផលដែលទទួលបាន',
    'Milestones unlocked': 'សមិទ្ធផលដែលបានសម្រេច',
    'First quiz completed': 'បានបញ្ចប់កម្រងសំណួរដំបូង',
    'You completed your first examination.': 'អ្នកបានបញ្ចប់ការប្រឡងដំបូងរបស់អ្នក។',
    'Perfect score': 'ពិន្ទុពេញ',
    'Earn a full score on an examination.': 'ទទួលបានពិន្ទុពេញក្នុងការប្រឡង។',
    'Consistent learner': 'អ្នកសិក្សាខ្ជាប់ខ្ជួន',
    'Complete at least three quizzes.': 'បញ្ចប់កម្រងសំណួរយ៉ាងតិចបី។',
    '10 quizzes completed': 'បានបញ្ចប់កម្រងសំណួរ ១០',
    'Reach ten completed examinations.': 'បញ្ចប់ការប្រឡងចំនួនដប់។',
    'Excellent performance': 'លទ្ធផលល្អឥតខ្ចោះ',
    'Earn a score of 90% or higher.': 'ទទួលបានពិន្ទុ ៩០% ឬខ្ពស់ជាងនេះ។',
    'Your next milestone is waiting': 'សមិទ្ធផលបន្ទាប់កំពុងរង់ចាំអ្នក',
    'Complete a quiz to unlock your first achievement.': 'បញ្ចប់កម្រងសំណួរដើម្បីទទួលបានសមិទ្ធផលដំបូង។',
    'Classmates & teachers': 'មិត្តរួមថ្នាក់ និងគ្រូ',
    'View profiles of the people in your class.': 'មើលប្រវត្តិរូបរបស់មនុស្សក្នុងថ្នាក់របស់អ្នក។',
    'Your teachers': 'គ្រូរបស់អ្នក',
    'No teachers assigned': 'មិនទាន់មានគ្រូត្រូវបានចាត់តាំងទេ',
    'Active students in your class': 'សិស្សសកម្មក្នុងថ្នាក់របស់អ្នក',
    'No classmates to show': 'មិនមានមិត្តរួមថ្នាក់បង្ហាញទេ',
    'There are no active student profiles in your class yet.': 'មិនទាន់មានប្រវត្តិរូបសិស្សសកម្មក្នុងថ្នាក់របស់អ្នកទេ។',
    'You': 'អ្នក',
    'USER': 'អ្នកប្រើប្រាស់',
    'EMAIL': 'អ៊ីមែល',
    'ROLE': 'តួនាទី',
    'CLASS': 'ថ្នាក់',
    'ACTIONS': 'សកម្មភាព',
    'Manage accounts, roles, and class membership.': 'គ្រប់គ្រងគណនី តួនាទី និងសមាជិកភាពថ្នាក់។',
    'Add user': 'បន្ថែមអ្នកប្រើប្រាស់',
    'Edit user': 'កែសម្រួលអ្នកប្រើប្រាស់',
    'Change status': 'ប្តូរស្ថានភាព',
    'Change account status': 'ប្តូរស្ថានភាពគណនី',
    'Delete user': 'លុបអ្នកប្រើប្រាស់',
    'Manage accounts, roles, and class membership.': 'គ្រប់គ្រងគណនី តួនាទី និងសមាជិកភាពថ្នាក់។',
    'Class management': 'ការគ្រប់គ្រងថ្នាក់',
    'Organize classes, review enrollment, and generate student invitation codes.': 'រៀបចំថ្នាក់ ពិនិត្យការចុះឈ្មោះ និងបង្កើតលេខកូដអញ្ជើញសិស្ស។',
    'Add class': 'បន្ថែមថ្នាក់',
    'Create class': 'បង្កើតថ្នាក់',
    'Assign subject and teacher': 'ចាត់តាំងមុខវិជ្ជា និងគ្រូ',
    'CLASS SUBJECTS': 'មុខវិជ្ជាក្នុងថ្នាក់',
    'Subject name (reuse a name to assign another teacher)': 'ឈ្មោះមុខវិជ្ជា (ប្រើឈ្មោះដដែល ដើម្បីចាត់តាំងគ្រូផ្សេងទៀត)',
    'Select a subject': 'ជ្រើសរើសមុខវិជ្ជា',
    'Select a class first': 'សូមជ្រើសរើសថ្នាក់ជាមុនសិន',
    'No assigned subjects available': 'មិនមានមុខវិជ្ជាដែលបានចាត់តាំងទេ',
    'No active classes with assigned subjects': 'មិនមានថ្នាក់សកម្មដែលមានមុខវិជ្ជាបានចាត់តាំងទេ',
    'Create or join an active class with an assigned subject before creating a quiz.': 'សូមបង្កើត ឬចូលរួមថ្នាក់សកម្មដែលមានមុខវិជ្ជាបានចាត់តាំង មុនពេលបង្កើតកម្រងសំណួរ។',
    'Select a subject assigned to this class.': 'សូមជ្រើសរើសមុខវិជ្ជាដែលបានចាត់តាំងឱ្យថ្នាក់នេះ។',
    'Select a subject assigned to this class before saving the quiz.': 'សូមជ្រើសរើសមុខវិជ្ជាដែលបានចាត់តាំងឱ្យថ្នាក់នេះ មុនពេលរក្សាទុកកម្រងសំណួរ។',
    'You are not assigned to teach this subject.': 'អ្នកមិនត្រូវបានចាត់តាំងឱ្យបង្រៀនមុខវិជ្ជានេះទេ។',
    'Only an administrator can assign class subjects.': 'មានតែអ្នកគ្រប់គ្រងប៉ុណ្ណោះដែលអាចចាត់តាំងមុខវិជ្ជាក្នុងថ្នាក់បាន។',
    'Create a teacher account before assigning a subject.': 'សូមបង្កើតគណនីគ្រូមុនពេលចាត់តាំងមុខវិជ្ជា។',
    'Subject assignment saved.': 'បានរក្សាទុកការចាត់តាំងមុខវិជ្ជា។',
    'CLASS': 'ថ្នាក់',
    'TEACHER': 'គ្រូ',
    'INVITATION CODE': 'លេខកូដអញ្ជើញ',
    'STUDENTS': 'សិស្ស',
    'ACADEMIC YEAR': 'ឆ្នាំសិក្សា',
    'Not generated': 'មិនទាន់បង្កើត',
    'Generate invitation code': 'បង្កើតលេខកូដអញ្ជើញ',
    'Regenerate invitation code': 'បង្កើតលេខកូដអញ្ជើញឡើងវិញ',
    'Copy invitation code': 'ចម្លងលេខកូដអញ្ជើញ',
    'Edit class': 'កែសម្រួលថ្នាក់',
    'Delete class': 'លុបថ្នាក់',
    'Question bank': 'បណ្ណាល័យសំណួរ',
    'Build a quiz question by question, then review the complete set here.': 'បង្កើតកម្រងសំណួរម្តងមួយសំណួរ រួចពិនិត្យសំណុំសំណួរទាំងមូលនៅទីនេះ។',
    'Add questions': 'បន្ថែមសំណួរ',
    'QUESTION': 'សំណួរ',
    'TYPE': 'ប្រភេទ',
    'MARKS': 'ពិន្ទុ',
    'Review question': 'ពិនិត្យសំណួរ',
    'Edit question': 'កែសម្រួលសំណួរ',
    'Delete question': 'លុបសំណួរ',
    'Points for this question': 'ពិន្ទុសម្រាប់សំណួរនេះ',
    'Each question adds its points to the quiz total.': 'ពិន្ទុសំណួរនីមួយៗនឹងត្រូវបូកជាពិន្ទុសរុបកម្រងសំណួរ។',
    'Total is calculated from question points.': 'ពិន្ទុសរុបគណនាពីពិន្ទុសំណួរ។',
    'No questions in this quiz yet': 'មិនទាន់មានសំណួរក្នុងកម្រងនេះទេ',
    'Choose “Add questions” to start building it.': 'ជ្រើសរើស «បន្ថែមសំណួរ» ដើម្បីចាប់ផ្តើមបង្កើត។',
    'All my quizzes': 'កម្រងសំណួររបស់ខ្ញុំទាំងអស់',
    'Multiple Choice': 'ជ្រើសរើសចម្លើយមួយ',
    'Multiple Select': 'ជ្រើសរើសចម្លើយច្រើន',
    'True / False': 'ពិត / មិនពិត',
    'True': 'ពិត',
    'False': 'មិនពិត',
    'Fill in the Blank': 'បំពេញចន្លោះ',
    'Short Answer': 'ចម្លើយខ្លី',
    'Matching': 'ផ្គូផ្គង',
    'Choose the correct answer': 'ជ្រើសរើសចម្លើយត្រឹមត្រូវ',
    'Answer options': 'ជម្រើសចម្លើយ',
    'Add 2–4 options and select every correct answer. Students must select the complete correct set.': 'បន្ថែមជម្រើស ២–៤ ហើយជ្រើសរើសចម្លើយត្រឹមត្រូវទាំងអស់។ សិស្សត្រូវជ្រើសរើសចម្លើយត្រឹមត្រូវគ្រប់ចំណុច។',
    'Add 2–4 options and choose one correct answer. Leave unused options blank.': 'បន្ថែមជម្រើស ២–៤ ហើយជ្រើសរើសចម្លើយត្រឹមត្រូវមួយ។ ទុកជម្រើសដែលមិនប្រើឱ្យទទេ។',
    'Accepted answer(s)': 'ចម្លើយដែលទទួលយក',
    'Enter an accepted answer': 'បញ្ចូលចម្លើយដែលទទួលយក',
    'Students type the missing word or phrase. Add alternate correct answers on separate lines or separated by |.': 'សិស្សបញ្ចូលពាក្យ ឬឃ្លាដែលបាត់។ បញ្ចូលចម្លើយត្រឹមត្រូវផ្សេងទៀតនៅបន្ទាត់ដាច់ដោយឡែក ឬបំបែកដោយ |។',
    'Students type a short response. Add accepted answer variants on separate lines or separated by |.': 'សិស្សបញ្ចូលចម្លើយខ្លី។ បញ្ចូលចម្លើយជំនួសដែលទទួលយកនៅបន្ទាត់ដាច់ដោយឡែក ឬបំបែកដោយ |។',
    'Answers are checked automatically without case sensitivity.': 'ចម្លើយត្រូវបានពិនិត្យដោយស្វ័យប្រវត្តិ ដោយមិនប្រកាន់អក្សរធំឬតូច។',
    'Students type the missing word or phrase. Add alternate correct answers on separate lines or separated by |. Answers are checked automatically without case sensitivity.': 'សិស្សបញ្ចូលពាក្យ ឬឃ្លាដែលបាត់។ បញ្ចូលចម្លើយត្រឹមត្រូវផ្សេងទៀតនៅបន្ទាត់ដាច់ដោយឡែក ឬបំបែកដោយ |។ ចម្លើយត្រូវបានពិនិត្យដោយស្វ័យប្រវត្តិ ដោយមិនប្រកាន់អក្សរធំឬតូច។',
    'Students type a short response. Add accepted answer variants on separate lines or separated by |. Answers are checked automatically without case sensitivity.': 'សិស្សបញ្ចូលចម្លើយខ្លី។ បញ្ចូលចម្លើយជំនួសដែលទទួលយកនៅបន្ទាត់ដាច់ដោយឡែក ឬបំបែកដោយ |។ ចម្លើយត្រូវបានពិនិត្យដោយស្វ័យប្រវត្តិ ដោយមិនប្រកាន់អក្សរធំឬតូច។',
    'Matching pairs': 'គូផ្គូផ្គង',
    'Add 2–4 unique pairs. Students will match each left item to one right item, using each match once.': 'បន្ថែមគូដែលមិនស្ទួនចំនួន ២–៤។ សិស្សត្រូវផ្គូផ្គងធាតុខាងឆ្វេងនីមួយៗទៅធាតុខាងស្តាំមួយ ដោយប្រើមួយដង។',
    'Left ': 'ខាងឆ្វេង ',
    'Match ': 'ផ្គូផ្គង ',
    'Prompt or item': 'សំណួរ ឬធាតុ',
    'Correct match': 'ចម្លើយផ្គូផ្គងត្រឹមត្រូវ',
    'Select Question Type': 'ជ្រើសរើសប្រភេទសំណួរ',
    'Question text': 'អត្ថបទសំណួរ',
    'Write your question or instructions': 'សរសេរសំណួរ ឬការណែនាំរបស់អ្នក',
    'Save changes': 'រក្សាទុកការផ្លាស់ប្តូរ',
    'Review saved': 'ពិនិត្យសំណួរដែលបានរក្សាទុក',
    'Save & add another': 'រក្សាទុក និងបន្ថែមមួយទៀត',
    'Save & review': 'រក្សាទុក និងពិនិត្យ',
    'Cancel': 'បោះបង់',
    'Close': 'បិទ',
    'Done': 'រួចរាល់',
    'Correct answer': 'ចម្លើយត្រឹមត្រូវ',
    'Exam schedule': 'កាលវិភាគប្រឡង',
    'Review upcoming, active, and completed examinations.': 'ពិនិត្យការប្រឡងនាពេលខាងមុខ សកម្ម និងបានបញ្ចប់។',
    'EXAMINATION': 'ការប្រឡង',
    'START TIME': 'ម៉ោងចាប់ផ្តើម',
    'Student submissions': 'ការដាក់ស្នើរបស់សិស្ស',
    'Review recorded quiz attempts and submission details.': 'ពិនិត្យការធ្វើកម្រងសំណួរ និងព័ត៌មានលម្អិតការដាក់ស្នើដែលបានកត់ត្រា។',
    'STUDENT': 'សិស្ស',
    'SUBMITTED': 'បានដាក់ស្នើ',
    'TIME TAKEN': 'រយៈពេលប្រើប្រាស់',
    'Review': 'ពិនិត្យ',
    'Reports & analytics': 'របាយការណ៍ និងការវិភាគ',
    'Results & reports': 'លទ្ធផល និងរបាយការណ៍',
    'Understand score trends and assessment outcomes.': 'ស្វែងយល់ពីនិន្នាការពិន្ទុ និងលទ្ធផលការវាយតម្លៃ។',
    'Print report': 'បោះពុម្ពរបាយការណ៍',
    'Across submitted exams': 'ពីការប្រឡងដែលបានដាក់ស្នើ',
    'Recorded personal best': 'លទ្ធផលល្អបំផុតដែលបានកត់ត្រា',
    'Pass rate': 'អត្រាជាប់',
    'Passing threshold: 50%': 'កម្រិតពិន្ទុជាប់៖ ៥០%',
    'Completion rate': 'អត្រាបញ្ចប់',
    'Recorded sample submissions': 'ការដាក់ស្នើគំរូដែលបានកត់ត្រា',
    'Performance overview': 'ទិដ្ឋភាពទូទៅលទ្ធផល',
    'Recent assessment results': 'លទ្ធផលការវាយតម្លៃថ្មីៗ',
    'Activity logs': 'កំណត់ហេតុសកម្មភាព',
    'A read-only view of sample account and examination activity.': 'ទិដ្ឋភាពសម្រាប់មើលតែប៉ុណ្ណោះនៃសកម្មភាពគណនី និងការប្រឡងគំរូ។',
    'Recent activity': 'សកម្មភាពថ្មីៗ',
    'Sample events in this browser preview': 'ព្រឹត្តិការណ៍គំរូក្នុងការមើលជាមុននេះ',
    'Notifications': 'ការជូនដំណឹង',
    'Announcements and updates for your workspace.': 'សេចក្តីប្រកាស និងព័ត៌មានថ្មីៗសម្រាប់ប្រព័ន្ធរបស់អ្នក។',
    'New announcement': 'សេចក្តីប្រកាសថ្មី',
    'Recent notifications': 'ការជូនដំណឹងថ្មីៗ',
    'Updates in your dashboard': 'ព័ត៌មានថ្មីៗក្នុងផ្ទាំងគ្រប់គ្រងរបស់អ្នក',
    'No notifications to display.': 'មិនមានការជូនដំណឹងបង្ហាញទេ។',
    'My profile': 'ប្រវត្តិរូបរបស់ខ្ញុំ',
    'Manage your personal information and account details.': 'គ្រប់គ្រងព័ត៌មានផ្ទាល់ខ្លួន និងព័ត៌មានលម្អិតគណនីរបស់អ្នក។',
    'Edit profile': 'កែសម្រួលប្រវត្តិរូប',
    'Update photo': 'ធ្វើបច្ចុប្បន្នភាពរូបថត',
    'Email': 'អ៊ីមែល',
    'Student ID': 'លេខសម្គាល់សិស្ស',
    'Account ID': 'លេខសម្គាល់គណនី',
    'Account status': 'ស្ថានភាពគណនី',
    'Account information': 'ព័ត៌មានគណនី',
    'Basic details associated with this demo profile': 'ព័ត៌មានមូលដ្ឋានដែលភ្ជាប់នឹងប្រវត្តិរូបសាកល្បងនេះ',
    'Role': 'តួនាទី',
    'Member since': 'សមាជិកចាប់តាំងពី',
    'Change password': 'ប្តូរពាក្យសម្ងាត់',
    'Profile changes in this preview are saved only in your browser.': 'ការផ្លាស់ប្តូរប្រវត្តិរូបក្នុងការមើលជាមុននេះត្រូវបានរក្សាទុកតែក្នុងកម្មវិធីរុករករបស់អ្នកប៉ុណ្ណោះ។',
    'System settings': 'ការកំណត់ប្រព័ន្ធ',
    'Choose how the dashboard behaves in this browser.': 'ជ្រើសរើសរបៀបដំណើរការផ្ទាំងគ្រប់គ្រងក្នុងកម្មវិធីរុករកនេះ។',
    'Preferences': 'ចំណូលចិត្ត',
    'These preferences are saved locally for this preview.': 'ចំណូលចិត្តទាំងនេះត្រូវបានរក្សាទុកក្នុងកម្មវិធីរុករកសម្រាប់ការមើលជាមុននេះ។',
    'Dark appearance': 'រូបរាងងងឹត',
    'Use a darker palette for dashboard pages.': 'ប្រើពណ៌ងងឹតសម្រាប់ទំព័រផ្ទាំងគ្រប់គ្រង។',
    'Enable dark mode': 'បើករបៀបងងឹត',
    'Assessment notifications': 'ការជូនដំណឹងការវាយតម្លៃ',
    'Show local reminders for quiz schedule changes.': 'បង្ហាញការរំលឹកក្នុងតំបន់អំពីការផ្លាស់ប្តូរកាលវិភាគកម្រងសំណួរ។',
    'Enable assessment notifications': 'បើកការជូនដំណឹងការវាយតម្លៃ',
    'Interface language': 'ភាសាចំណុចប្រទាក់',
    'Choose the language setting for this demo.': 'ជ្រើសរើសភាសាសម្រាប់ការសាកល្បងនេះ។',
    'English': 'អង់គ្លេស',
    'Khmer': 'ខ្មែរ',
    'Reset browser-only data': 'កំណត់ទិន្នន័យក្នុងកម្មវិធីរុករកឡើងវិញ',
    'Reset the local notification preference and profile photos.': 'កំណត់ចំណូលចិត្តការជូនដំណឹង និងរូបថតប្រវត្តិរូបក្នុងកម្មវិធីរុករកឡើងវិញ។',
    'Reset local settings': 'កំណត់ការកំណត់ក្នុងកម្មវិធីរុករកឡើងវិញ',
    'Quiz title, schedule, and questions are stored in the SafeQuiz backend.': 'ចំណងជើង កាលវិភាគ និងសំណួរកម្រងសំណួរត្រូវបានរក្សាទុកក្នុង backend របស់ SafeQuiz។',
    'Account name and email are saved to the backend; profile photos are saved in this browser.': 'ឈ្មោះ និងអ៊ីមែលគណនីត្រូវបានរក្សាទុកក្នុង backend ចំណែករូបថតប្រវត្តិរូបត្រូវបានរក្សាទុកក្នុងកម្មវិធីរុករកនេះ។',
    'Create a quiz': 'បង្កើតកម្រងសំណួរ',
    'Edit quiz': 'កែសម្រួលកម្រងសំណួរ',
    'Set up an assessment for your students.': 'រៀបចំការវាយតម្លៃសម្រាប់សិស្សរបស់អ្នក។',
    'Back to quizzes': 'ត្រឡប់ទៅកម្រងសំណួរ',
    'Quiz details': 'ព័ត៌មានកម្រងសំណួរ',
    'Fields are saved to this browser preview only.': 'វាលព័ត៌មានត្រូវបានរក្សាទុកតែក្នុងការមើលជាមុននេះប៉ុណ្ណោះ។',
    'Quiz title': 'ចំណងជើងកម្រងសំណួរ',
    'e.g. Algebra fundamentals': 'ឧ. មូលដ្ឋានគ្រឹះពិជគណិត',
    'Subject': 'មុខវិជ្ជា',
    'Choose or enter a subject': 'ជ្រើសរើស ឬបញ្ចូលមុខវិជ្ជា',
    'Class': 'ថ្នាក់',
    'Duration (minutes)': 'រយៈពេល (នាទី)',
    'Total marks': 'ពិន្ទុសរុប',
    'Passing score (%)': 'ពិន្ទុជាប់ (%)',
    'Maximum attempts': 'ចំនួនដងអតិបរមា',
    'Start date & time': 'កាលបរិច្ឆេទ និងម៉ោងចាប់ផ្តើម',
    'End date & time': 'កាលបរិច្ឆេទ និងម៉ោងបញ្ចប់',
    'Description': 'ការពិពណ៌នា',
    'Add clear instructions for students.': 'បន្ថែមសេចក្តីណែនាំច្បាស់លាស់សម្រាប់សិស្ស។',
    'Status': 'ស្ថានភាព',
    'Shuffle question order': 'លាយលំដាប់សំណួរ',
    'Use a different question order for each attempt.': 'ប្រើលំដាប់សំណួរផ្សេងគ្នាសម្រាប់ការប៉ុនប៉ងនីមួយៗ។',
    'Save quiz': 'រក្សាទុកកម្រងសំណួរ',
    'Examination in progress': 'ការប្រឡងកំពុងដំណើរការ',
    'Take examination': 'ធ្វើការប្រឡង',
    'Your answers are kept in this browser preview until you submit.': 'ចម្លើយរបស់អ្នកត្រូវបានរក្សាទុកក្នុងការមើលជាមុននេះរហូតដល់អ្នកដាក់ស្នើ។',
    'Question navigator': 'កម្មវិធីរុករកសំណួរ',
    'Previous': 'មុន',
    'Marked for review': 'បានសម្គាល់សម្រាប់ពិនិត្យ',
    'Mark for review': 'សម្គាល់សម្រាប់ពិនិត្យ',
    'Next': 'បន្ទាប់',
    'Submit quiz': 'ដាក់ស្នើកម្រងសំណួរ',
    'Current question': 'សំណួរបច្ចុប្បន្ន',
    'Answered': 'បានឆ្លើយ',
    'Unanswered': 'មិនទាន់ឆ្លើយ',
    'Your answer': 'ចម្លើយរបស់អ្នក',
    'Your short answer': 'ចម្លើយខ្លីរបស់អ្នក',
    'Choose a match': 'ជ្រើសរើសការផ្គូផ្គង',
    'Review question': 'ពិនិត្យសំណួរ',
    'Multiple choice': 'ជ្រើសរើសចម្លើយមួយ',
    'Multiple select': 'ជ្រើសរើសចម្លើយច្រើន',
    'Fill in the blank': 'បំពេញចន្លោះ',
    'Short answer': 'ចម្លើយខ្លី',
    'Question': 'សំណួរ',
    'Correct answer': 'ចម្លើយត្រឹមត្រូវ',
    'English typography enabled.': 'បានបើកការបង្ហាញភាសាអង់គ្លេស។',
    'Language changed to Khmer.': 'បានប្តូរភាសាទៅជាខ្មែរ។',
    'Language changed to English.': 'បានប្តូរភាសាទៅជាអង់គ្លេស។',
    'No records found': 'រកមិនឃើញទិន្នន័យទេ',
    'Try another search or add a new record.': 'សាកល្បងស្វែងរកផ្សេង ឬបន្ថែមទិន្នន័យថ្មី។',
    'No records to show': 'គ្មានទិន្នន័យសម្រាប់បង្ហាញ',
    'Previous page': 'ទំព័រមុន',
    'Next page': 'ទំព័របន្ទាប់',
    'No matches': 'រកមិនឃើញលទ្ធផលត្រូវគ្នា',
    'Try a different search.': 'សាកល្បងស្វែងរកពាក្យផ្សេង។',
    'Notifications': 'ការជូនដំណឹង',
    'recent updates': 'ព័ត៌មានថ្មីៗ',
    'You are all caught up.': 'អ្នកបានពិនិត្យព័ត៌មានថ្មីៗទាំងអស់ហើយ។',
    'No notifications': 'មិនមានការជូនដំណឹងទេ',
    'View all notifications': 'មើលការជូនដំណឹងទាំងអស់',
    'Search dashboard': 'ស្វែងរកក្នុងផ្ទាំងគ្រប់គ្រង',
    'Open navigation': 'បើកម៉ឺនុយ',
    'Switch to light mode': 'ប្តូរទៅរបៀបភ្លឺ',
    'Switch to dark mode': 'ប្តូរទៅរបៀបងងឹត',
    'Profile menu': 'ម៉ឺនុយប្រវត្តិរូប',
    'Log out': 'ចាកចេញ',
    'First': 'ដំបូង',
    'Last': 'ចុងក្រោយ',
    'Mathematics': 'គណិតវិទ្យា',
    'Biology': 'ជីវវិទ្យា',
    'Physics': 'រូបវិទ្យា',
    'Chemistry': 'គីមីវិទ្យា',
    'General Science': 'វិទ្យាសាស្ត្រទូទៅ',
    'Computer Science': 'វិទ្យាសាស្ត្រកុំព្យូទ័រ',
    'History': 'ប្រវត្តិសាស្ត្រ',
    'Geography': 'ភូមិសាស្ត្រ',
    'Civics': 'ពលរដ្ឋវិជ្ជា',
    'Social Studies': 'សិក្សាសង្គម',
    'Economics': 'សេដ្ឋកិច្ច',
    'Arts': 'សិល្បៈ',
    'Physical Education': 'អប់រំកាយ',
    'Mathematics & Biology': 'គណិតវិទ្យា និងជីវវិទ្យា',
    'quiz': 'កម្រងសំណួរ',
    'user': 'អ្នកប្រើប្រាស់',
    'class': 'ថ្នាក់',
    'Today': 'ថ្ងៃនេះ',
    'Just now': 'ឥឡូវនេះ',
    'No results yet': 'មិនទាន់មានលទ្ធផលទេ',
    'Search results': 'លទ្ធផលស្វែងរក',
    'Full name': 'ឈ្មោះពេញ',
    'Email address': 'អាសយដ្ឋានអ៊ីមែល',
    'Class name': 'ឈ្មោះថ្នាក់',
    'Number of students': 'ចំនួនសិស្ស',
    'Academic year': 'ឆ្នាំសិក្សា',
    'Assigned teacher': 'គ្រូដែលបានចាត់តាំង',
    'Select a teacher': 'ជ្រើសរើសគ្រូ',
    'No eligible teachers available': 'មិនមានគ្រូដែលអាចជ្រើសរើសបានទេ',
    'Create a teacher account before creating a class.': 'សូមបង្កើតគណនីគ្រូមុនពេលបង្កើតថ្នាក់។',
    'Choose an active or pending-setup teacher account.': 'សូមជ្រើសរើសគ្រូដែលសកម្ម ឬកំពុងរង់ចាំកំណត់គណនី។',
    'Announcement title': 'ចំណងជើងសេចក្តីប្រកាស',
    'Message': 'សារ',
    'New password': 'ពាក្យសម្ងាត់ថ្មី',
    'Confirm new password': 'បញ្ជាក់ពាក្យសម្ងាត់ថ្មី',
    'Current password': 'ពាក្យសម្ងាត់បច្ចុប្បន្ន',
    'New password (minimum 8 characters)': 'ពាក្យសម្ងាត់ថ្មី (យ៉ាងតិច ៨ តួអក្សរ)',
    'Quiz': 'កម្រងសំណួរ',
    'Score': 'ពិន្ទុ',
    'Correct answers': 'ចម្លើយត្រឹមត្រូវ',
    'Examination date': 'កាលបរិច្ឆេទប្រឡង',
    'Examination result': 'លទ្ធផលប្រឡង',
    'Quiz details': 'ព័ត៌មានកម្រងសំណួរ',
    'Schedule': 'កាលវិភាគ',
    'Questions / duration': 'សំណួរ / រយៈពេល',
    'Account security': 'សុវត្ថិភាពគណនី',
    'Change password': 'ប្តូរពាក្យសម្ងាត់',
    'Announcement added to the local preview.': 'បានបន្ថែមសេចក្តីប្រកាសក្នុងការមើលជាមុននេះ។',
    'Close dialog': 'បិទប្រអប់'
  };

  function translatePhrase(value) {
    const monthNames = { Jan: 'មករា', Feb: 'កុម្ភៈ', Mar: 'មីនា', Apr: 'មេសា', May: 'ឧសភា', Jun: 'មិថុនា', Jul: 'កក្កដា', Aug: 'សីហា', Sep: 'កញ្ញា', Oct: 'តុលា', Nov: 'វិច្ឆិកា', Dec: 'ធ្នូ' };
    if (Object.prototype.hasOwnProperty.call(khmerTranslations, value)) return khmerTranslations[value];
    if (/^Assign a subject to /.test(value)) return `ចាត់តាំងមុខវិជ្ជាទៅ ${value.replace(/^Assign a subject to /, '')}`;
    if (/^Welcome back, /.test(value)) return value.replace(/^Welcome back, /, 'សូមស្វាគមន៍មកវិញ, ');
    if (/^Teacher: /.test(value)) return value.replace(/^Teacher: /, 'គ្រូ៖ ');
    if (/^Teacher · /.test(value)) return `គ្រូ · ${translatePhrase(value.replace(/^Teacher · /, ''))}`;
    if (/^Teachers assigned to /.test(value)) return `គ្រូដែលបានចាត់តាំងទៅ ${translatePhrase(value.replace(/^Teachers assigned to /, ''))}`;
    if (/^Next: /.test(value)) return `បន្ទាប់៖ ${translatePhrase(value.replace(/^Next: /, ''))}`;
    if (/^\d+ questions?$/.test(value)) return value.replace(/^(\d+) questions?$/, '$1 សំណួរ');
    if (/^\d+ min$/.test(value)) return value.replace(/^(\d+) min$/, '$1 នាទី');
    if (/^\d+(?:\.\d+)? marks?$/.test(value)) return value.replace(/^(\d+(?:\.\d+)?) marks?$/, '$1 ពិន្ទុ');
    if (/^\d+(?:\.\d+)? mark$/.test(value)) return value.replace(/^(\d+(?:\.\d+)?) mark$/, '$1 ពិន្ទុ');
    if (/^\d+% score$/.test(value)) return value.replace(/^(\d+)% score$/, '$1% ពិន្ទុ');
    if (/^.+ · (Quiz|Class|User|Result)$/.test(value)) {
      return value.replace(/ · Quiz$/, ' · កម្រងសំណួរ').replace(/ · Class$/, ' · ថ្នាក់').replace(/ · User$/, ' · អ្នកប្រើប្រាស់').replace(/ · Result$/, ' · លទ្ធផល');
    }
    if (/^Showing \d+–\d+ of \d+ records$/.test(value)) return value.replace(/^Showing (\d+)–(\d+) of (\d+) records$/, 'បង្ហាញ $1–$2 ក្នុងចំណោម $3 ទិន្នន័យ');
    if (/^Invitation code generated for .+\.$/.test(value)) return value.replace(/^Invitation code generated for (.+)\.$/, 'បានបង្កើតលេខកូដអញ្ជើញសម្រាប់ $1។');
    if (/^(Quiz|User|Class) deleted\.$/.test(value)) return value.replace(/^(Quiz|User|Class) deleted\.$/, (_, label) => `${translatePhrase(label.toLowerCase())} ត្រូវបានលុប។`);
    if (/^Question saved\. \d+ in .+\.$/.test(value)) return value.replace(/^Question saved\. (\d+) in (.+)\.$/, 'បានរក្សាទុកសំណួរ។ មាន $1 សំណួរក្នុង $2។');
    if (/^Question saved\. Review all \d+ questions in .+\.$/.test(value)) return value.replace(/^Question saved\. Review all (\d+) questions in (.+)\.$/, 'បានរក្សាទុកសំណួរ។ ពិនិត្យសំណួរទាំង $1 ក្នុង $2។');
    if (/^Quiz (published|unpublished)\.$/.test(value)) return value.replace(/^Quiz (published|unpublished)\.$/, (_, status) => status === 'published' ? 'បានផ្សព្វផ្សាយកម្រងសំណួរ។' : 'បានដកការផ្សព្វផ្សាយកម្រងសំណួរ។');
    if (/^Account (active|inactive)\.$/.test(value)) return value.replace(/^Account (active|inactive)\.$/, (_, status) => status === 'active' ? 'គណនីបានធ្វើឱ្យសកម្ម។' : 'គណនីបានបិទសកម្មភាព។');
    if (/^Manage questions for /.test(value)) return value.replace(/^Manage questions for /, 'គ្រប់គ្រងសំណួរសម្រាប់ ');
    if (/^Copy invitation code for /.test(value)) return value.replace(/^Copy invitation code for /, 'ចម្លងលេខកូដអញ្ជើញសម្រាប់ ');
    if (/^Create setup link for /.test(value)) return value.replace(/^Create setup link for /, 'បង្កើតតំណកំណត់សម្រាប់ ');
    if (/^Mark option [A-D] as correct$/.test(value)) return value.replace(/^Mark option ([A-D]) as correct$/, 'សម្គាល់ជម្រើស $1 ថាត្រឹមត្រូវ');
    if (/^Review saved \(\d+\)$/.test(value)) return value.replace(/^Review saved \((\d+)\)$/, 'ពិនិត្យសំណួរដែលបានរក្សាទុក ($1)');
    if (/^Answer option [A-D]$/.test(value)) return value.replace(/^Answer option ([A-D])$/, 'ជម្រើសចម្លើយ $1');
    if (/^Left \d+$/.test(value)) return value.replace(/^Left (\d+)$/, 'ខាងឆ្វេង $1');
    if (/^Match \d+$/.test(value)) return value.replace(/^Match (\d+)$/, 'ផ្គូផ្គង $1');
    if (/^Grade \d+ · [A-Z]$/.test(value)) return value.replace(/^Grade (\d+) · ([A-Z])$/, 'ថ្នាក់ទី $1 · $2');
    if (/^\d+ quizzes?$/.test(value)) return value.replace(/^(\d+) quizzes?$/, '$1 កម្រងសំណួរ');
    if (/^(Student|Teacher|Admin) account$/.test(value)) return value.replace(/^(Student|Teacher|Admin) account$/, 'គណនី$1');
    if (/^.+ account$/.test(value)) return value.replace(/ account$/, ' គណនី');
    if (/^.+ submitted$/.test(value)) return value.replace(/ submitted$/, ' បានដាក់ស្នើ');
    if (/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{1,2}:\d{2} (AM|PM)$/.test(value)) {
      const timeMatch = value.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{1,2}:\d{2}) (AM|PM)$/);
      if (timeMatch) return `${timeMatch[2]} ${monthNames[timeMatch[1]]}, ម៉ោង ${timeMatch[3]} ${timeMatch[4] === 'AM' ? 'ព្រឹក' : 'ល្ងាច'}`;
    }
    if (/^(\d+) recent updates$/.test(value)) return value.replace(/^(\d+) recent updates$/, '$1 ព័ត៌មានថ្មីៗ');
    if (/^(\d+) questions? in this quiz$/.test(value)) return value.replace(/^(\d+) questions? in this quiz$/, '$1 សំណួរក្នុងកម្រងនេះ');
    if (/^(\d+) questions? across your quizzes$/.test(value)) return value.replace(/^(\d+) questions? across your quizzes$/, '$1 សំណួរនៅគ្រប់កម្រងរបស់អ្នក');
    if (/^Question \d+ of \d+$/.test(value)) return value.replace(/^Question (\d+) of (\d+)$/, 'សំណួរ $1 នៃ $2');
    if (/^\d+ answered · \d+ remaining$/.test(value)) return value.replace(/^(\d+) answered · (\d+) remaining$/, '$1 បានឆ្លើយ · $2 នៅសល់');
    if (/^\d+ \/ \d+ answered$/.test(value)) return value.replace(/^(\d+) \/ (\d+) answered$/, '$1 / $2 បានឆ្លើយ');
    if (/^Showing \d+–\d+ of \d+ records$/.test(value)) return value.replace(/^Showing (\d+)–(\d+) of (\d+) records$/, 'បង្ហាញ $1–$2 ក្នុងចំណោម $3 ទិន្នន័យ');
    if (/^Search .+\.\.\.$/.test(value)) return `ស្វែងរក ${translatePhrase(value.replace(/^Search (.+)\.\.\.$/, '$1'))}...`;
    if (/^Search .+$/.test(value)) return `ស្វែងរក ${translatePhrase(value.replace(/^Search (.+)$/, '$1'))}`;
    if (/^Question \d+, (answered|unanswered)$/.test(value)) return value.replace(/^Question (\d+), (answered|unanswered)$/, 'សំណួរ $1, $2' ).replace(', answered', ', បានឆ្លើយ').replace(', unanswered', ', មិនទាន់ឆ្លើយ');
    const dateMatch = value.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})(, \d{4})?$/);
    if (dateMatch) return `${dateMatch[2]} ${monthNames[dateMatch[1]]}${dateMatch[3] ? `, ${dateMatch[3].slice(2)}` : ''}`;
    if (value.includes(' · ')) return value.split(' · ').map((part) => translatePhrase(part)).join(' · ');
    return value;
  }

  function translateTree(root = document.body) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      if (!originalTextNodes.has(node)) originalTextNodes.set(node, node.nodeValue);
      const source = originalTextNodes.get(node);
      if (currentLanguage === 'km') {
        const trimmed = source.trim();
        const start = source.indexOf(trimmed);
        node.nodeValue = trimmed
          ? `${source.slice(0, start)}${translatePhrase(trimmed)}${source.slice(start + trimmed.length)}`
          : source;
      } else {
        node.nodeValue = source;
      }
      node = walker.nextNode();
    }

    const elements = root.nodeType === Node.ELEMENT_NODE ? [root, ...root.querySelectorAll('*')] : [...root.querySelectorAll('*')];
    elements.forEach((element) => ['placeholder', 'aria-label', 'title'].forEach((attribute) => {
      if (!element.hasAttribute(attribute)) return;
      let originals = originalAttributes.get(element);
      if (!originals) {
        originals = new Map();
        originalAttributes.set(element, originals);
      }
      if (!originals.has(attribute)) originals.set(attribute, element.getAttribute(attribute));
      const source = originals.get(attribute);
      element.setAttribute(attribute, currentLanguage === 'km' ? translatePhrase(source) : source);
    }));
  }

  function setLocalizedAttribute(element, attribute, source) {
    let originals = originalAttributes.get(element);
    if (!originals) {
      originals = new Map();
      originalAttributes.set(element, originals);
    }
    originals.set(attribute, source);
    element.setAttribute(attribute, currentLanguage === 'km' ? translatePhrase(source) : source);
  }

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        settings: { notifications: Boolean(state.settings.notifications) }
      }));
    } catch (error) {
      toast('This browser could not save the preview changes. Check its storage settings.', true);
    }
  }

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function initials(value) {
    return String(value || '').split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase();
  }

  function displayRole(value) {
    return ({ student: 'Student', teacher: 'Teacher', admin: 'Admin' })[value] || value;
  }

  function displayStatus(value) {
    return ({ pending_setup: 'Pending setup', active: 'Active', inactive: 'Inactive' })[value] || value;
  }

  function mapApiUser(user, isAuthenticatedAccount = false) {
    return {
      ...user,
      role: displayRole(user.role),
      status: displayStatus(user.status),
      className: user.className || '—',
      avatar: isAuthenticatedAccount ? user.avatar : undefined
    };
  }

  function mapApiClass(item) {
    const subjects = (Array.isArray(item.subjects) ? item.subjects : []).map((subject) => ({
      id: subject.id,
      classId: subject.classId || item.id,
      subjectName: subject.subjectName,
      teachers: (Array.isArray(subject.teachers) ? subject.teachers : []).map((teacher) => ({
        id: teacher.id,
        name: teacher.name || '',
        email: teacher.email || '',
        status: teacher.status || ''
      }))
    })).filter((subject) => role !== 'teacher' || subject.teachers.some((teacher) =>
      teacher.id === authenticatedAccount?.id && teacher.status === 'active'
    ));
    const teachers = [...new Set(subjects.flatMap((subject) => subject.teachers.map((teacher) => teacher.name).filter(Boolean)))];
    return {
      id: item.id,
      name: item.name,
      subject: subjects.length
        ? subjects.map((subject) => subject.subjectName).join(', ')
        : role === 'teacher' ? '' : item.subject || '',
      teacher: teachers.join(', ') || (role === 'teacher' ? '' : item.teachers || ''),
      subjects,
      students: Number(item.student_count) || 0,
      year: item.academic_year || item.academicYear || '',
      status: item.status === 'active' ? 'Active' : 'Inactive'
    };
  }

  function displayQuizStatus(value) {
    return ({ draft: 'Draft', upcoming: 'Upcoming', available: 'Available', expired: 'Expired' })[value] || value;
  }

  function inputDateTime(value) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  function mapApiQuestion(question) {
    const typeLabels = {
      multiple_choice: 'Multiple choice',
      multiple_select: 'Multiple select',
      true_false: 'True / False',
      fill_blank: 'Fill in the blank',
      short_answer: 'Short answer',
      matching: 'Matching'
    };
    const data = question.data || {};
    const mapped = { text: question.prompt, type: typeLabels[question.type], points: Number(question.points) || 1 };
    if (question.type === 'multiple_choice' || question.type === 'multiple_select') {
      mapped.options = (data.options || []).map((option) => option.text);
      const correct = (data.options || []).reduce((items, option, index) => option.isCorrect ? items.concat(index) : items, []);
      mapped.answer = question.type === 'multiple_select' ? correct : correct[0];
    } else if (question.type === 'true_false') {
      mapped.options = ['True', 'False'];
      mapped.answer = data.correctValue === true || data.correctValue === 'true' ? 0 : 1;
    } else if (question.type === 'fill_blank' || question.type === 'short_answer') {
      mapped.acceptedAnswers = data.acceptedAnswers || [];
    } else if (question.type === 'matching') {
      if (Array.isArray(data.pairs)) {
        mapped.pairs = data.pairs;
      } else if (Array.isArray(data.leftItems) && Array.isArray(data.rightOptions)) {
        // Public student payloads intentionally separate the left prompts from the
        // shuffled right-side choices. Do not pair them by array index: that would
        // accidentally expose/replace the correct mapping and break scoring.
        mapped.pairs = data.leftItems.map((left) => ({ left, right: null }));
        mapped.matchOptions = data.rightOptions;
        mapped.publicMatching = true;
      }
    }
    if (question.id) mapped.id = question.id;
    return mapped;
  }

  function mapApiQuiz(quiz) {
    const questions = Array.isArray(quiz.questions) ? quiz.questions.map(mapApiQuestion) : [];
    return {
      id: quiz.id,
      title: quiz.title,
      subject: quiz.subject,
      description: quiz.description || '',
      classId: quiz.class_id,
      classSubjectId: quiz.class_subject_id || '',
      className: quiz.class_name || '—',
      teacher: quiz.teacher_name || roles[role].name,
      duration: Number(quiz.duration_minutes) || 20,
      marks: Number(quiz.total_marks) || totalQuestionPoints(questions) || Number(quiz.question_count) || 0,
      questionCount: Number(quiz.question_count) || questions.length,
      questions,
      start: inputDateTime(quiz.start_at),
      end: inputDateTime(quiz.end_at),
      status: displayQuizStatus(quiz.status),
      passingScore: Number(quiz.passing_score) || 0,
      maxAttempts: Number(quiz.max_attempts) || 1,
      shuffleQuestions: Boolean(quiz.shuffle_questions)
    };
  }

  function apiQuestion(question, points) {
    const types = {
      'Multiple choice': 'multiple_choice',
      'Multiple select': 'multiple_select',
      'True / False': 'true_false',
      'Fill in the blank': 'fill_blank',
      'Short answer': 'short_answer',
      Matching: 'matching'
    };
    const type = questionTypeOf(question);
    let data;
    if (type === 'Multiple choice' || type === 'Multiple select') {
      const correct = Array.isArray(question.answer) ? question.answer.map(Number) : [Number(question.answer)];
      data = { options: (question.options || []).map((text, index) => ({ text, isCorrect: correct.includes(index) })) };
    } else if (type === 'True / False') {
      data = { correctValue: Number(question.answer) === 0 };
    } else if (type === 'Fill in the blank' || type === 'Short answer') {
      data = { acceptedAnswers: question.acceptedAnswers || [] };
    } else {
      data = { pairs: question.pairs || [] };
    }
    return { type: types[type], prompt: question.text, points: Number(question.points ?? points ?? 1), data };
  }

  function totalQuestionPoints(questions = []) {
    return questions.reduce((total, question) => total + Number(question.points ?? 1), 0);
  }

  function apiQuizPayload(quiz) {
    const apiStatus = ({ Draft: 'draft', Upcoming: 'upcoming', Available: 'available' })[quiz.status] || 'draft';
    const assignedClass = state.classes.find((item) => item.id === quiz.classId && item.status === 'Active');
    if (!assignedClass) throw new Error('Select one of your active classes before saving the quiz.');
    const assignedSubject = (assignedClass.subjects || []).find((item) => item.id === quiz.classSubjectId);
    if (!assignedSubject) throw new Error('Select a subject assigned to this class before saving the quiz.');
    if (role === 'teacher' && !assignedSubject.teachers.some((teacher) =>
      teacher.id === authenticatedAccount?.id && teacher.status === 'active'
    )) {
      throw new Error('You are not assigned to teach this subject.');
    }
    return {
      title: quiz.title,
      subject: assignedSubject.subjectName,
      description: quiz.description,
      durationMinutes: Number(quiz.duration),
      startAt: quiz.start ? new Date(quiz.start).toISOString() : null,
      endAt: quiz.end ? new Date(quiz.end).toISOString() : null,
      status: apiStatus,
      passingScore: Number(quiz.passingScore),
      maxAttempts: Number(quiz.maxAttempts),
      shuffleQuestions: Boolean(quiz.shuffleQuestions),
      classId: assignedClass.id,
      classSubjectId: assignedSubject.id,
      questions: (quiz.questions || []).map((question) => apiQuestion(question, 1))
    };
  }

  function currentRoleAccount() {
    return authenticatedAccount || state.users.find((user) => user.id === roles[role].accountId);
  }

  function avatarImageMarkup() {
    const account = currentRoleAccount();
    const photo = account?.avatar;
    return photo
      ? `<img class="avatar-image" src="${esc(photo)}" data-fallback="${esc(initials(account?.name || roles[role].name))}" alt="" />`
      : esc(initials(account?.name || roles[role].name));
  }

  function userAvatarMarkup(user) {
    const isCurrentUser = user.id === authenticatedAccount?.id;
    const photo = isCurrentUser ? authenticatedAccount.avatar : '';
    const fallback = initials(user.name);
    return `<span class="mini-avatar">${photo ? `<img class="avatar-image" src="${esc(photo)}" data-fallback="${esc(fallback)}" alt="" />` : esc(fallback)}</span>`;
  }

  function toast(message, error = false) {
    const item = document.createElement('div');
    item.className = `toast-message${error ? ' error' : ''}`;
    item.innerHTML = `<i class="bi ${error ? 'bi-exclamation-circle' : 'bi-check-circle'}"></i><span>${esc(message)}</span>`;
    document.querySelector('#toastRegion').append(item);
    translateTree(item);
    window.setTimeout(() => item.remove(), 3400);
  }

  function activeNav() {
    return roles[role].nav.find((item) => item[0] === page) || roles[role].nav[0];
  }

  function updateDocumentTitle() {
    document.title = currentLanguage === 'km'
      ? role === 'student' ? 'ផ្ទាំងគ្រប់គ្រងសិស្ស' : role === 'teacher' ? 'ផ្ទាំងគ្រប់គ្រងគ្រូ' : role === 'platform_admin' ? 'ផ្ទាំងគ្រប់គ្រងវេទិកា' : 'ផ្ទាំងគ្រប់គ្រងអ្នកគ្រប់គ្រង'
      : role === 'admin' ? 'Admin Dashboard | Safe Online Quiz' : `${roles[role].title} Dashboard | Safe Online Quiz`;
  }

  function renderNav() {
    navElement.innerHTML = roles[role].nav.map(([key, title, icon]) =>
      `<button class="nav-link${page === key ? ' active' : ''}" type="button" data-page="${key}"${page === key ? ' aria-current="page"' : ''}><i class="bi ${icon}"></i><span>${title}</span></button>`
    ).join('');
  }

  function setPage(nextPage) {
    if (exam) recordExamActivity('page_leave');
    page = roles[role].nav.some((item) => item[0] === nextPage) ? nextPage : 'overview';
    currentPage = 1;
    searchTerm = '';
    statusFilter = 'all';
    exam = null;
    window.clearInterval(timerInterval);
    window.clearInterval(monitorRefreshTimer);
    monitorRefreshTimer = null;
    monitorRequestGeneration += 1;
    render();
    closeSidebar();
  }

  function render() {
    const examActive = page === 'exam' && Boolean(exam);
    setExamPresentation(examActive);
    updateDocumentTitle();
    renderNav();
    const active = activeNav();
    document.querySelector('#currentPageLabel').textContent = active[1];
    document.querySelector('#topName').textContent = roles[role].name;
    document.querySelector('#topRole').textContent = roles[role].title;
    document.querySelector('#topAvatar').innerHTML = avatarImageMarkup();
    document.querySelector('#profileMenu').hidden = true;
    document.querySelector('#notificationMenu').hidden = true;
    document.querySelector('#profileMenuButton').setAttribute('aria-expanded', 'false');
    document.querySelector('#notificationButton').setAttribute('aria-expanded', 'false');
    renderNotificationMenu();
    if (page === 'exam' && exam) {
      renderExam();
      translateTree(document.body);
      return;
    }

    if (page === 'overview') renderOverview();
    else if (page === 'quizzes') renderQuizzes();
    else if (page === 'history') renderHistory();
    else if (page === 'results') renderResults();
    else if (page === 'achievements') renderAchievements();
    else if (page === 'classmates') renderClassmates();
    else if (page === 'profile') renderProfile();
    else if (page === 'settings') renderSettings();
    else if (page === 'schools' && role === 'platform_admin') renderPlatformSchools();
    else if (page === 'create-quiz') renderQuizForm();
    else if (['users', 'teachers', 'students'].includes(page)) renderUsers();
    else if (page === 'classes') renderClasses();
    else if (page === 'question-bank') renderQuestionBank();
    else if (page === 'schedule') renderSchedule();
    else if (page === 'exams' || page === 'exam-monitor') renderExamMonitor();
    else if (page === 'submissions') renderSubmissions();
    else if (page === 'reports' || page === 'analytics') renderReports();
    else if (page === 'activity') renderActivity();
    else if (page === 'notifications') renderNotifications();
    else renderOverview();
    translateTree(document.body);
  }

  function renderNotificationMenu() {
    const target = document.querySelector('#notificationMenu');
    const badge = document.querySelector('#notificationBadge');
    const notifications = state.notifications.slice(0, 4);
    const unreadCount = state.notifications.filter((item) => !item.read).length;
    if (badge) {
      badge.hidden = unreadCount === 0;
      badge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
    }
    const unreadText = unreadCount ? `${unreadCount} unread · ${notifications.length} recent updates` : `${notifications.length} recent updates`;
    if (target) {
      target.innerHTML = `<div class="notification-menu-heading"><div><h3>Notifications</h3><p>${unreadText}</p></div><button class="notification-read-button" type="button" data-action="mark-notifications-read" ${unreadCount ? '' : 'disabled'}>Mark all read</button></div>${notifications.map((item) => `<div class="activity-item${item.read ? '' : ' unread'}"><span class="activity-icon"><i class="bi ${item.read ? 'bi-bell' : 'bi-bell-fill'}"></i></span><div class="activity-copy"><strong>${esc(item.title)}</strong><small>${esc(item.body)}</small></div></div>`).join('') || '<div class="empty-state"><i class="bi bi-bell-slash"></i><strong>No notifications</strong></div>'}<button class="btn-linkish" type="button" data-page="notifications">View all notifications</button>`;
      translateTree(target);
    }
  }

  function findGlobalMatches(query) {
    const matches = [];
    state.quizzes.filter((item) => `${item.title} ${item.subject} ${item.teacher}`.toLowerCase().includes(query)).slice(0, 3).forEach((item) => matches.push({ type: 'quiz', page: 'quizzes', icon: 'bi-journal-check', title: item.title, subtitle: `${item.subject} · Quiz` }));
    state.users.filter((item) => `${item.name} ${item.email} ${item.role}`.toLowerCase().includes(query)).slice(0, 5).forEach((item) => {
      const targetPage = role === 'admin' && item.role === 'Teacher' ? 'teachers' : role === 'admin' && item.role === 'Student' ? 'students' : role === 'admin' ? 'users' : 'students';
      matches.push({ type: 'user', page: targetPage, icon: item.role === 'Teacher' ? 'bi-person-video3' : item.role === 'Student' ? 'bi-mortarboard' : 'bi-person', title: item.name, subtitle: `${item.role} · ${item.role === 'Teacher' ? 'Teacher' : item.role === 'Student' ? 'Student' : 'User'}` });
    });
    state.classes.filter((item) => `${item.name} ${item.subject} ${item.teacher}`.toLowerCase().includes(query)).slice(0, 2).forEach((item) => matches.push({ type: 'class', page: 'classes', icon: 'bi-easel', title: item.name, subtitle: `${item.subject} · Class` }));
    state.results.filter((item) => `${item.title} ${item.subject}`.toLowerCase().includes(query)).slice(0, 2).forEach((item) => matches.push({ type: 'result', page: role === 'student' ? 'history' : role === 'teacher' ? 'submissions' : 'analytics', icon: 'bi-bar-chart', title: item.title, subtitle: `${item.score}% · Result` }));
    return matches.slice(0, 7);
  }

  function heading(title, description, actions = '') {
    return `<div class="page-heading"><div><h1>${title}</h1><p>${description}</p></div><div class="heading-actions">${actions}</div></div>`;
  }

  function statCard(label, value, icon, note) {
    return `<article class="stat-card"><div class="stat-top"><span class="stat-label">${label}</span><span class="stat-icon"><i class="bi ${icon}"></i></span></div><div class="stat-number">${value}</div><div class="stat-note">${note}</div></article>`;
  }

  function panel(title, subtitle, body, extraClass = '') {
    return `<section class="panel ${extraClass}"><header class="panel-header"><div><h2>${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ''}</div></header><div class="panel-body">${body}</div></section>`;
  }

  function badge(status) {
    const kind = /available|active|passed|published|submitted|complete/i.test(status) ? '' :
      /upcoming|pending|review|scheduled/i.test(status) ? 'warning' :
      /expired|inactive|failed|draft/i.test(status) ? 'danger' : 'neutral';
    return `<span class="badge-status ${kind}">${esc(status)}</span>`;
  }

  function studentStats() {
    const available = state.quizzes.filter((quiz) => studentQuizStatus(quiz) === 'Available').length;
    const upcomingQuizzes = state.quizzes.filter((quiz) => studentQuizStatus(quiz) === 'Upcoming');
    const upcoming = upcomingQuizzes.length;
    const nextQuiz = [...upcomingQuizzes].sort((a, b) => new Date(a.start) - new Date(b.start))[0];
    const scores = state.results.map((result) => Number(result.score) || 0);
    const average = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0;
    return [
      statCard('Available quizzes', available, 'bi-journal-bookmark', '<span class="positive">Ready</span> to take'),
      statCard('Completed quizzes', state.results.length, 'bi-check2-square', 'In your quiz history'),
      statCard('Average score', `${average}%`, 'bi-graph-up-arrow', 'Across completed quizzes'),
      statCard('Upcoming quizzes', upcoming, 'bi-calendar-event', nextQuiz ? `Next: ${formatDate(nextQuiz.start)}` : 'No upcoming quizzes')
    ];
  }

  function teacherStats() {
    const quizzes = state.quizzes.filter((quiz) => quiz.teacher === roles.teacher.name);
    const classes = state.classes.filter((item) => item.teacher === roles.teacher.name);
    return [
      statCard('Total students', classes.reduce((sum, item) => sum + Number(item.students || 0), 0), 'bi-people', 'Across your classes'),
      statCard('Total quizzes', quizzes.length, 'bi-journal-check', 'Created for your classes'),
      statCard('Active quizzes', quizzes.filter((quiz) => quiz.status === 'Available').length, 'bi-lightning-charge', 'Currently available'),
      statCard('Completed exams', state.results.length, 'bi-check2-circle', 'Submissions received')
    ];
  }

  function adminStats() {
    return [
      statCard('Total users', state.users.length, 'bi-people', 'Across all account roles'),
      statCard('Teachers', state.users.filter((user) => user.role === 'Teacher').length, 'bi-person-video3', 'Active teaching accounts'),
      statCard('Students', state.users.filter((user) => user.role === 'Student').length, 'bi-mortarboard', 'Across all classes'),
      statCard('Classes', state.classes.length, 'bi-easel', 'Academic year 2026–27'),
      statCard('Total quizzes', state.quizzes.length, 'bi-journal-check', 'Published and draft'),
      statCard('Active examinations', state.quizzes.filter((quiz) => quiz.status === 'Available').length, 'bi-display', 'Open for students'),
      statCard('Completed examinations', state.results.length, 'bi-check2-circle', 'Recorded submissions'),
      statCard('Total submissions', state.results.length, 'bi-inbox', 'Across all examinations')
    ];
  }

  function renderOverview() {
    const person = roles[role];
    const stats = role === 'student' ? studentStats() : role === 'teacher' ? teacherStats() : adminStats();
    const recent = role === 'student' ? state.results.slice(0, 4).map((item) => ({
      icon: 'bi-journal-check', title: item.title, subtitle: `${item.subject} · ${item.score}% score`, time: item.date
    })) : state.quizzes.slice(0, 4).map((item) => ({
      icon: role === 'admin' ? 'bi-shield-check' : 'bi-journal-check', title: item.title, subtitle: `${item.subject} · ${item.status}`, time: item.start.slice(0, 10)
    }));
    const activities = recent.length ? recent.map((item) =>
      `<div class="activity-item"><span class="activity-icon"><i class="bi ${item.icon}"></i></span><div class="activity-copy"><strong>${esc(item.title)}</strong><small>${esc(item.subtitle)}</small></div><span class="activity-time">${esc(item.time)}</span></div>`
    ).join('') : '<div class="empty-state"><i class="bi bi-inbox"></i><strong>No recent activity</strong></div>';
    const chartTitle = role === 'student' ? 'My performance' : role === 'teacher' ? 'Student performance' : 'User & exam activity';
    content.innerHTML = `${heading(`Welcome back, ${esc(person.name.split(' ')[0])}!`, role === 'student' ? 'Ready to continue your learning journey?' : person.subtitle, `<span class="badge-status neutral"><i class="bi bi-calendar3"></i>&nbsp; ${new Date().toLocaleDateString(currentLanguage === 'km' ? 'km-KH' : 'en', { month: 'short', day: 'numeric', year: 'numeric' })}</span>`)}
      <div class="stats-grid ${role === 'admin' || role === 'teacher' ? 'expanded-stats' : ''}">${stats.join('')}</div>
      <div class="overview-grid">${panel(chartTitle, role === 'student' ? 'Your scores across recent assessments' : 'A snapshot of activity across the workspace', '<div class="chart-wrap"><canvas id="performanceChart" aria-label="Performance chart"></canvas></div>')}
      ${panel(role === 'student' ? 'Upcoming quizzes' : role === 'teacher' ? 'Upcoming examinations' : 'Examination overview', 'What is scheduled next', `<div class="activity-list">${upcomingActivity()}</div>`)}</div>
      <div class="overview-lower">${panel(role === 'student' ? 'Recent quiz activities' : role === 'teacher' ? 'Recent quiz activity' : 'Recent system activity', 'The latest updates in your workspace', `<div class="activity-list">${activities}</div>`)}
      ${panel(role === 'student' ? 'Learning snapshot' : role === 'teacher' ? 'Class snapshot' : 'System overview', 'At a glance', `<div class="detail-grid">${snapshotCards()}</div>`)}</div>`;
    drawChart(role === 'student' ? 'performanceChart' : 'performanceChart', role);
  }

  function upcomingActivity() {
    const list = state.quizzes.filter((quiz) => {
      const status = role === 'student' ? studentQuizStatus(quiz) : quiz.status;
      return (role !== 'teacher' || quiz.teacher === roles.teacher.name) && (status === 'Upcoming' || status === 'Available');
    }).sort((a, b) => new Date(a.start) - new Date(b.start)).slice(0, 3);
    if (!list.length) {
      const emptyState = '<div class="empty-state"><i class="bi bi-calendar2-check"></i><strong>No upcoming quizzes</strong></div>';
      return emptyState + (role === 'student' ? '<button class="btn-linkish student-browse-quizzes" type="button" data-page="quizzes">Browse all quizzes <i class="bi bi-arrow-right"></i></button>' : '');
    }
    const activities = list.map((quiz) => {
      const status = role === 'student' ? studentQuizStatus(quiz) : quiz.status;
      const action = role === 'student' && status === 'Available'
        ? `<button class="btn-linkish" type="button" data-action="start-quiz" data-id="${esc(quiz.id)}"><i class="bi bi-play-fill"></i> Start</button>`
        : badge(status);
      return `<div class="activity-item"><span class="activity-icon"><i class="bi bi-calendar-event"></i></span><div class="activity-copy"><strong>${esc(quiz.title)}</strong><small>${esc(quiz.subject)} · ${quiz.duration} min · ${formatDate(quiz.start)}</small></div><span class="${role === 'student' ? 'student-quiz-actions' : 'activity-time'}">${action}</span></div>`;
    }).join('');
    return activities + (role === 'student' ? '<button class="btn-linkish student-browse-quizzes" type="button" data-page="quizzes">Browse all quizzes <i class="bi bi-arrow-right"></i></button>' : '');
  }

  function snapshotCards() {
    if (role === 'student') {
      return `<article class="detail-card"><span>Class</span><strong>${esc(state.profile.className)}</strong></article><article class="detail-card"><span>Student ID</span><strong>${esc(state.profile.studentId)}</strong></article><article class="detail-card"><span>Best score</span><strong>${Math.max(0, ...state.results.map((result) => Number(result.score) || 0))}%</strong></article>`;
    }
    if (role === 'teacher') {
      const quizzes = state.quizzes.filter((quiz) => quiz.teacher === roles.teacher.name);
      return `<article class="detail-card"><span>Classes</span><strong>${state.classes.filter((item) => item.teacher === roles.teacher.name).length}</strong></article><article class="detail-card"><span>Questions in bank</span><strong>${quizzes.reduce((sum, quiz) => sum + (quiz.questionCount || quiz.questions.length), 0)}</strong></article><article class="detail-card"><span>Recorded submissions</span><strong>${state.results.length}</strong></article>`;
    }
    return `<article class="detail-card"><span>Active accounts</span><strong>${state.users.filter((user) => user.status === 'Active').length}</strong></article><article class="detail-card"><span>Registered classes</span><strong>${state.classes.length}</strong></article><article class="detail-card"><span>Recent quiz activity</span><strong>${state.quizzes.length} quizzes</strong></article>`;
  }

  function drawChart(id, chartRole) {
    const canvas = document.getElementById(id);
    if (!canvas || !window.Chart) return;
    chartInstances.forEach((chart) => chart.destroy());
    chartInstances = [];
    const isStudent = chartRole === 'student';
    const completedResults = state.results.filter((result) => result.status !== 'In progress');
    const chartResults = completedResults.slice(0, 6).reverse();
    const labels = isStudent ? chartResults.map((result) => result.title.length > 14 ? `${result.title.slice(0, 13)}…` : result.title) : currentLanguage === 'km' ? ['កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ', 'មករា', 'កុម្ភៈ'] : ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];
    const values = isStudent ? chartResults.map((result) => result.score) : [58, 65, 61, 76, 72, 84];
    const dark = document.body.classList.contains('dark-mode');
    const tickColor = dark ? '#94a3b8' : '#718096';
    chartInstances.push(new Chart(canvas, {
      type: 'line',
      data: { labels: labels.length ? labels : [currentLanguage === 'km' ? 'មិនទាន់មានលទ្ធផលទេ' : 'No results yet'], datasets: [{ label: currentLanguage === 'km' ? 'ពិន្ទុ' : 'Score', data: values.length ? values : [0], borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, .12)', borderWidth: 2, fill: true, tension: .35, pointRadius: 3, pointBackgroundColor: '#065f46' }] },
      options: { maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { displayColors: false } }, scales: { x: { grid: { display: false }, ticks: { color: tickColor, font: { size: 9 } } }, y: { min: 0, max: 100, grid: { color: dark ? '#29364a' : '#edf1f5' }, ticks: { color: tickColor, font: { size: 9 }, callback: (value) => `${value}%` } } } }
    }));
  }

  function renderQuizzes() {
    const isStudent = role === 'student';
    const title = role === 'admin' ? 'Quiz Management' : isStudent ? 'Available quizzes' : 'My quizzes';
    const actions = role === 'teacher' ? '<button class="btn-primary" type="button" data-action="create-quiz"><i class="bi bi-plus-lg"></i> Create quiz</button>' : '';
    const subjects = [...new Set(state.quizzes.map((quiz) => quiz.subject))];
    const subjectFilter = `<select class="filter-control" id="subjectFilter" aria-label="Filter by subject"><option value="all">All subjects</option>${subjects.map((subject) => `<option>${esc(subject)}</option>`).join('')}</select>`;
    const statusOptions = isStudent
      ? ['all', 'Available', 'Upcoming']
      : ['all', 'Available', 'Upcoming', 'In Progress', 'Completed', 'Expired', 'Draft', 'Published', 'Unpublished'];
    const statusSelect = `<select class="filter-control" id="statusFilter" aria-label="Filter by status">${statusOptions.map((option) => `<option value="${option}">${option === 'all' ? 'All statuses' : option}</option>`).join('')}</select>`;
    content.innerHTML = `${heading(title, isStudent ? 'Find a quiz, check its schedule, and start when it becomes available.' : 'Create, organize, and monitor assessments for your classes.', actions)}
      <div class="table-toolbar"><label class="search-control"><i class="bi bi-search"></i><input id="quizSearch" type="search" placeholder="Search quizzes..." aria-label="Search quizzes" /></label>${subjectFilter}${statusSelect}<select class="filter-control" id="dateSort" aria-label="Sort quizzes"><option value="soon">Sort: Soonest first</option><option value="latest">Sort: Latest first</option><option value="title">Sort: Title A–Z</option></select></div>
      <div class="quiz-grid" id="quizGrid"></div>`;
    document.querySelector('#quizSearch').value = searchTerm;
    document.querySelector('#statusFilter').value = statusFilter;
    drawQuizCards();
  }

  function studentQuizStatus(quiz) {
    if (role === 'student' && state.results.some((result) =>
      result.quizId === quiz.id && result.fullscreenExitSubmitted
    )) return 'Completed';
    const attemptsUsed = state.attemptCounts?.[quiz.id] ?? (state.completedIds.includes(quiz.id) ? 1 : 0);
    if (state.results.some((result) => result.quizId === quiz.id && result.status === 'In progress')) return 'In progress';
    if (role === 'student' && attemptsUsed >= (Number(quiz.maxAttempts) || 1)) return 'Completed';
    return quiz.status;
  }

  function drawQuizCards() {
    const search = (document.querySelector('#quizSearch')?.value || '').trim().toLowerCase();
    const subject = document.querySelector('#subjectFilter')?.value || 'all';
    const status = document.querySelector('#statusFilter')?.value || 'all';
    const sort = document.querySelector('#dateSort')?.value || 'soon';
    let list = state.quizzes.filter((quiz) => role !== 'teacher' || quiz.teacher === roles.teacher.name).map((quiz) => ({ ...quiz, displayStatus: studentQuizStatus(quiz) }))
      .filter((quiz) => `${quiz.title} ${quiz.subject} ${quiz.teacher} ${quiz.className}`.toLowerCase().includes(search))
      .filter((quiz) => subject === 'all' || quiz.subject === subject)
      .filter((quiz) => role !== 'student' || ['Available', 'Upcoming', 'In progress'].includes(quiz.displayStatus))
      .filter((quiz) => status === 'all' || quiz.displayStatus === status || quiz.status === status);
    list.sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) : sort === 'latest' ? new Date(b.start) - new Date(a.start) : new Date(a.start) - new Date(b.start));
    const target = document.querySelector('#quizGrid');
    target.innerHTML = list.length ? list.map((quiz) => quizCard(quiz)).join('') : '<div class="panel" style="grid-column:1/-1"><div class="empty-state"><i class="bi bi-search"></i><strong>No quizzes found</strong><p>Try changing your search or filters.</p></div></div>';
    translateTree(target);
  }

  function quizCard(quiz) {
    const action = role === 'student'
      ? quiz.displayStatus === 'Available' || quiz.displayStatus === 'In progress' ? `<button class="btn-primary" type="button" data-action="start-quiz" data-id="${esc(quiz.id)}"><i class="bi bi-play-fill"></i> ${quiz.displayStatus === 'In progress' ? 'Resume quiz' : 'Start quiz'}</button>` : `<button class="btn-secondary" type="button" data-action="quiz-info" data-id="${esc(quiz.id)}">${quiz.displayStatus === 'Completed' ? 'View result' : quiz.displayStatus === 'Upcoming' ? 'View details' : 'Unavailable'}</button>`
      : `<div class="row-actions"><button class="row-action" type="button" title="View details" aria-label="View quiz details" data-action="quiz-info" data-id="${esc(quiz.id)}"><i class="bi bi-eye"></i></button>${['teacher', 'admin'].includes(role) ? `${role === 'teacher' ? `<button class="row-action" type="button" title="Manage questions" aria-label="Manage questions for ${esc(quiz.title)}" data-action="manage-questions" data-id="${esc(quiz.id)}"><i class="bi bi-collection"></i></button>` : ''}<button class="row-action" type="button" title="Edit quiz" aria-label="Edit quiz" data-action="edit-quiz" data-id="${esc(quiz.id)}"><i class="bi bi-pencil"></i></button><button class="row-action" type="button" title="Duplicate quiz" aria-label="Duplicate quiz" data-action="duplicate-quiz" data-id="${esc(quiz.id)}"><i class="bi bi-copy"></i></button><button class="row-action" type="button" title="${quiz.status === 'Available' ? 'Unpublish' : 'Publish'} quiz" aria-label="${quiz.status === 'Available' ? 'Unpublish' : 'Publish'} quiz" data-action="toggle-quiz" data-id="${esc(quiz.id)}"><i class="bi ${quiz.status === 'Available' ? 'bi-pause-circle' : 'bi-send'}"></i></button><button class="row-action" type="button" title="Delete quiz" aria-label="Delete quiz" data-action="delete-quiz" data-id="${esc(quiz.id)}"><i class="bi bi-trash3"></i></button>` : ''}</div>`;
    return `<article class="quiz-card"><div class="quiz-card-top"><span class="subject-mark"><i class="bi ${quiz.subject === 'Biology' ? 'bi-flower1' : quiz.subject === 'English' ? 'bi-chat-square-text' : quiz.subject === 'Physics' ? 'bi-lightning-charge' : 'bi-calculator'}"></i></span>${badge(quiz.displayStatus)}</div><h3>${esc(quiz.title)}</h3><p class="quiz-subject">${esc(quiz.subject)} · ${esc(quiz.teacher)}</p><div class="quiz-meta"><span><i class="bi bi-question-circle"></i>${quiz.questionCount || quiz.questions.length} questions</span><span><i class="bi bi-clock"></i>${quiz.duration} min</span><span><i class="bi bi-award"></i>${quiz.marks} marks</span></div><div class="quiz-dates"><span>Starts<strong>${formatDate(quiz.start)}</strong></span><span>Ends<strong>${formatDate(quiz.end)}</strong></span></div><div class="quiz-card-footer"><span>${role !== 'student' ? esc(quiz.className) : 'Teacher: ' + esc(quiz.teacher)}</span>${action}</div></article>`;
  }

  function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? esc(value) : date.toLocaleDateString(currentLanguage === 'km' ? 'km-KH' : 'en', { month: 'short', day: 'numeric' });
  }

  function tablePage(title, subtitle, columns, rows, options = {}) {
    const actions = options.actions || '';
    content.innerHTML = `${heading(title, subtitle, actions)}<section class="panel"><div class="table-toolbar"><label class="search-control"><i class="bi bi-search"></i><input id="tableSearch" type="search" placeholder="Search ${title.toLowerCase()}..." aria-label="Search ${title.toLowerCase()}" /></label>${options.filter || ''}${options.extra || ''}</div><div class="table-wrap"><table class="data-table"><thead><tr>${columns.map((col) => `<th>${col}</th>`).join('')}</tr></thead><tbody id="tableBody"></tbody></table></div><div class="pagination-row"><span id="paginationInfo"></span><div class="pagination-controls" id="paginationControls"></div></div></section>`;
    document.querySelector('#tableSearch').value = searchTerm;
    baseTableRows = rows;
    tableRows = rows;
    drawRows(rows, columns.length);
  }

  let tableRows = [];
  let baseTableRows = [];
  function drawRows(rows = tableRows, colCount = 6) {
    tableRows = rows;
    const search = (document.querySelector('#tableSearch')?.value || '').trim().toLowerCase();
    const filtered = rows.filter((row) => row.search.toLowerCase().includes(search));
    const perPage = 6;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    currentPage = Math.min(currentPage, totalPages);
    const start = (currentPage - 1) * perPage;
    const visible = filtered.slice(start, start + perPage);
    document.querySelector('#tableBody').innerHTML = visible.length ? visible.map((row) => `<tr>${row.cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${colCount}"><div class="empty-state"><i class="bi bi-inbox"></i><strong>No records found</strong><p>Try another search or add a new record.</p></div></td></tr>`;
    document.querySelector('#paginationInfo').textContent = filtered.length ? `Showing ${start + 1}–${Math.min(start + perPage, filtered.length)} of ${filtered.length} records` : 'No records to show';
    document.querySelector('#paginationControls').innerHTML = `<button type="button" data-action="page-prev" ${currentPage === 1 ? 'disabled' : ''} aria-label="Previous page"><i class="bi bi-chevron-left"></i></button>${Array.from({ length: totalPages }, (_, index) => `<button type="button" data-action="page-number" data-page-number="${index + 1}" class="${currentPage === index + 1 ? 'active' : ''}">${index + 1}</button>`).join('')}<button type="button" data-action="page-next" ${currentPage === totalPages ? 'disabled' : ''} aria-label="Next page"><i class="bi bi-chevron-right"></i></button>`;
    translateTree(content);
  }

  function statusFilterOption(values) {
    return `<select class="filter-control" id="roleFilter" aria-label="Filter records"><option value="all">All statuses / roles</option>${values.map((item) => `<option>${esc(item)}</option>`).join('')}</select>`;
  }

  function renderHistory() {
    const subjects = [...new Set(state.results.map((result) => result.subject))];
    const resultRows = state.results.map((result) => ({
      search: `${result.title} ${result.subject} ${result.date} ${result.status}`,
      cells: [`<div class="table-title"><span class="mini-avatar"><i class="bi bi-journal-check"></i></span><span><strong>${esc(result.title)}</strong><small>${esc(result.subject)}</small></span></div>`, esc(result.subject), esc(result.date), esc(result.duration), `${result.score}%`, badge(result.status), `<button class="btn-linkish" type="button" data-action="view-result" data-id="${esc(result.id)}">View details</button>`]
    }));
    const filter = `<select class="filter-control" id="roleFilter" aria-label="Filter quiz history"><option value="all">All subjects &amp; statuses</option>${[...subjects, 'Passed', 'Needs review'].map((value) => `<option>${esc(value)}</option>`).join('')}</select>`;
    tablePage('My quiz history', 'Review your previous examinations and result details.', ['QUIZ NAME', 'SUBJECT', 'EXAM DATE', 'DURATION', 'SCORE', 'STATUS', 'ACTION'], resultRows, { filter });
  }

  function renderResults() {
    const results = [...state.results].sort((a, b) => new Date(b.date) - new Date(a.date));
    const average = results.length ? Math.round(results.reduce((sum, result) => sum + result.score, 0) / results.length) : 0;
    content.innerHTML = `${heading('My results', 'Track your examination scores and recent performance.', '<button class="btn-secondary" type="button" data-action="export-results"><i class="bi bi-download"></i> Export CSV</button>')}
      <div class="stats-grid">${statCard('Average score', `${average}%`, 'bi-graph-up-arrow', 'Across completed quizzes')}${statCard('Quizzes completed', results.length, 'bi-check2-square', 'In your history')}${statCard('Highest score', `${Math.max(0, ...results.map((result) => result.score))}%`, 'bi-award', 'Personal best')}${statCard('Passed', results.filter((result) => result.status === 'Passed').length, 'bi-patch-check', 'Based on recorded results')}</div>
      ${panel('Performance trend', 'Scores from your recent completed quizzes', '<div class="chart-wrap"><canvas id="resultsChart" aria-label="Results performance chart"></canvas></div>')}
      <div style="height:16px"></div><section class="panel"><header class="panel-header"><div><h2>Recent examination results</h2><p>Open a result to see its score summary.</p></div></header><div class="table-wrap"><table class="data-table"><thead><tr><th>QUIZ</th><th>DATE</th><th>SCORE</th><th>POINTS</th><th>STATUS</th><th></th></tr></thead><tbody>${results.map((result) => `<tr><td>${esc(result.title)}</td><td>${esc(result.date)}</td><td>${result.score}%</td><td>${result.correct}/${result.total}</td><td>${badge(result.status)}</td><td><button class="btn-linkish" type="button" data-action="view-result" data-id="${esc(result.id)}">Details</button></td></tr>`).join('') || '<tr><td colspan="6"><div class="empty-state">No results yet.</div></td></tr>'}</tbody></table></div></section>`;
    drawChart('resultsChart', 'student');
  }

  function renderAchievements() {
    const completed = state.results.length;
    const best = Math.max(0, ...state.results.map((result) => result.score));
    const earned = [
      { title: 'First quiz completed', detail: 'You completed your first examination.', icon: 'bi-flag-fill', ready: completed >= 1 },
      { title: 'Perfect score', detail: 'Earn a full score on an examination.', icon: 'bi-stars', ready: best === 100 },
      { title: 'Consistent learner', detail: 'Complete at least three quizzes.', icon: 'bi-calendar-check', ready: completed >= 3 },
      { title: '10 quizzes completed', detail: 'Reach ten completed examinations.', icon: 'bi-patch-check', ready: completed >= 10 },
      { title: 'Excellent performance', detail: 'Earn a score of 90% or higher.', icon: 'bi-trophy', ready: best >= 90 }
    ].filter((item) => item.ready);
    content.innerHTML = `${heading('My achievements', 'Celebrate milestones you have genuinely earned.', '')}<div class="stats-grid">${statCard('Completed quizzes', completed, 'bi-check2-circle', 'Keep learning consistently')}${statCard('Personal best', `${best}%`, 'bi-trophy', 'Your highest recorded score')}${statCard('Achievements earned', earned.length, 'bi-award', 'Milestones unlocked')}</div><div style="height:16px"></div><div class="achievement-grid">${earned.length ? earned.map((item) => `<article class="achievement-card"><i class="bi ${item.icon}"></i><h3>${item.title}</h3><p>${item.detail}</p></article>`).join('') : '<section class="panel" style="grid-column:1/-1"><div class="empty-state"><i class="bi bi-award"></i><strong>Your next milestone is waiting</strong><p>Complete a quiz to unlock your first achievement.</p></div></section>'}</div>`;
  }

  function renderClassmates() {
    const className = state.profile.className;
    const teachers = state.users.filter((user) =>
      user.role === 'Teacher' &&
      user.status === 'Active' &&
      String(user.className || '').split(', ').includes(className)
    );
    const classmates = state.users
      .filter((user) => user.role === 'Student' && user.status === 'Active' && String(user.className || '').split(', ').includes(className))
      .sort((a, b) => a.name.localeCompare(b.name));
    const teacherCards = teachers.map((user) =>
      `<article class="classmate-card">${userAvatarMarkup(user)}<div class="classmate-copy"><strong>${esc(user.name)}</strong><small>Teacher · ${esc(className)}</small></div></article>`
    ).join('');
    const cards = classmates.map((user) => {
      const isCurrentStudent = user.id === currentRoleAccount()?.id;
      return `<article class="classmate-card">${userAvatarMarkup(user)}<div class="classmate-copy"><strong>${esc(user.name)}</strong><small>${esc(user.className)}</small></div>${isCurrentStudent ? '<span class="classmate-tag">You</span>' : ''}</article>`;
    }).join('');
    content.innerHTML = `${heading('Classmates & teachers', 'View profiles of the people in your class.', '')}
      ${panel('Your teachers', `Teachers assigned to ${esc(className)}`, teacherCards || '<div class="empty-state"><i class="bi bi-person-video3"></i><strong>No teachers assigned</strong></div>')}
      <div style="height:16px"></div>
      ${panel('Classmates', 'Active students in your class', classmates.length
        ? `<div class="classmate-grid">${cards}</div>`
        : '<div class="empty-state"><i class="bi bi-people"></i><strong>No classmates to show</strong><p>There are no active student profiles in your class yet.</p></div>')}`;
  }

  function renderUsers() {
    const kind = page;
    const filtered = state.users.filter((user) => kind === 'users' || (kind === 'teachers' ? user.role === 'Teacher' : user.role === 'Student'));
    const rows = filtered.map((user) => ({
      search: `${user.id} ${user.name} ${user.email} ${user.role} ${user.status} ${user.className}`,
      cells: [
        `<div class="table-title">${userAvatarMarkup(user)}<span><strong>${esc(user.name)}</strong><small>${esc(user.id)}</small></span></div>`,
        esc(user.email),
        badge(user.role),
        esc(user.className),
        badge(user.status),
        `<div class="row-actions">${user.role === 'Admin' || user.id === authenticatedAccount?.id ? '' : `${user.role === 'Teacher' || user.status === 'Pending setup' ? `<button class="row-action" type="button" title="Create password setup link" aria-label="Create password setup link for ${esc(user.name)}" data-action="teacher-invite" data-id="${esc(user.id)}"><i class="bi bi-envelope-plus"></i></button>` : ''}<button class="row-action" type="button" title="Edit user" aria-label="Edit user" data-action="edit-user" data-id="${esc(user.id)}"><i class="bi bi-pencil"></i></button><button class="row-action" type="button" title="Change status" aria-label="Change account status" data-action="toggle-user" data-id="${esc(user.id)}"><i class="bi bi-person-check"></i></button><button class="row-action" type="button" title="Delete user" aria-label="Delete user" data-action="delete-user" data-id="${esc(user.id)}"><i class="bi bi-trash3"></i></button>`}</div>`
      ]
    }));
    const title = kind === 'users' ? 'User management' : kind === 'teachers' ? 'Teacher management' : 'Student management';
    const filters = kind === 'users'
      ? statusFilterOption(['Student', 'Teacher', 'Admin', 'Active', 'Inactive', 'Pending setup'])
      : kind === 'students'
        ? statusFilterOption([...new Set(state.classes.map((item) => item.name)), 'Active', 'Inactive'])
        : statusFilterOption(['Active', 'Inactive']);
    const addLabel = kind === 'teachers' ? 'Add teacher' : 'Add user';
    const membershipAction = kind === 'users'
      ? '<button class="btn-secondary" type="button" data-action="add-existing-member"><i class="bi bi-person-add"></i> Add existing account</button>'
      : '';
    tablePage(title, 'Manage accounts, roles, and class membership.', ['USER', 'EMAIL', 'ROLE', 'CLASS', 'STATUS', 'ACTIONS'], rows, { filter: filters, actions: `${membershipAction}<button class="btn-primary" type="button" data-action="add-user"><i class="bi bi-plus-lg"></i> ${addLabel}</button>` });
  }

  function renderClasses() {
    const classes = role === 'teacher' && !authenticatedAccount
      ? state.classes.filter((item) => item.teacher === roles.teacher.name)
      : state.classes;
    const rows = classes.map((item) => ({
      search: `${item.id} ${item.name} ${item.subject} ${item.teacher} ${item.year}`,
      cells: [
        `<div class="table-title"><span class="mini-avatar"><i class="bi bi-easel"></i></span><span><strong>${esc(item.name)}</strong><small>${esc(item.id)}</small></span></div>`,
        esc(item.subject),
        esc(item.teacher),
        String(item.students),
        esc(item.year),
        badge(item.status),
        `<div class="row-actions"><button class="btn-secondary class-code-action" type="button" data-action="add-class-student" data-id="${esc(item.id)}"><i class="bi bi-person-plus"></i> Add student</button><button class="row-action" type="button" title="Invite multiple students by email" aria-label="Invite multiple students by email" data-action="invite-class-students" data-id="${esc(item.id)}"><i class="bi bi-envelope-plus"></i></button>${role === 'admin' ? `<button class="row-action" type="button" title="Assign subject and teacher" aria-label="Assign subject and teacher for ${esc(item.name)}" data-action="manage-class-subjects" data-id="${esc(item.id)}"><i class="bi bi-journal-plus"></i></button>` : ''}<button class="row-action" type="button" title="Edit class" aria-label="Edit class" data-action="edit-class" data-id="${esc(item.id)}"><i class="bi bi-pencil"></i></button><button class="row-action" type="button" title="Delete class" aria-label="Delete class" data-action="delete-class" data-id="${esc(item.id)}"><i class="bi bi-trash3"></i></button></div>`
      ]
    }));
    tablePage(role === 'admin' ? 'Class management' : 'My classes', 'Create a class, add student details, and automatically email each student a secure join link.', ['CLASS', 'SUBJECT', 'TEACHER', 'STUDENTS', 'ACADEMIC YEAR', 'STATUS', 'ACTIONS'], rows, { actions: '<button class="btn-primary" type="button" data-action="add-class"><i class="bi bi-plus-lg"></i> Add class</button>' });
  }

  function showStudentInvitation(response, values) {
    const invitation = response.invitation || {};
    const emailSent = invitation.status === 'sent';
    document.querySelector('#dialogTitle').textContent = emailSent ? 'Invitation email sent' : 'Student added — share the join link';
    document.querySelector('#dialogEyebrow').textContent = 'STUDENT INVITATION';
    const fallbackLink = invitation.inviteUrl
      ? `<label class="modal-label" for="newStudentInviteLink">Student join link</label><div style="display:flex;gap:8px;align-items:center"><input class="field-control" id="newStudentInviteLink" type="text" readonly value="${esc(invitation.inviteUrl)}" /><button class="btn-secondary" type="button" data-copy-new-student-invite>Copy</button></div>`
      : '';
    const accountMessage = response.student?.status === 'pending_setup'
      ? 'A pending student account was created. The student must open the link, set a password, and join the class.'
      : 'This email already belongs to a student account. The student can sign in with that email and join the class.';
    dialog.classList.add('invitation-dialog');
    dialogBody.innerHTML = `
      <div class="invitation-success-message">
        <span class="invitation-success-icon"><i class="bi bi-person-check"></i></span>
        <div><strong>${esc(response.student?.name || values.name)}</strong><small>${esc(response.student?.email || values.email)}</small></div>
      </div>
      <p class="invitation-description">${emailSent ? 'The invitation email was sent successfully.' : invitation.status === 'email_failed' ? 'The email could not be sent because the mail server rejected it.' : 'Email delivery is not configured yet.'} ${esc(accountMessage)}</p>
      ${fallbackLink ? `<div class="invitation-link-card">${fallbackLink}</div>` : ''}
      <p class="invitation-expiry"><i class="bi bi-clock"></i> The secure link expires in 14 days and can only be used by this email address.</p>`;
    dialogFooter.innerHTML = '<button class="btn-primary" type="button" data-dialog-close>Done</button>';
    dialogForm.onsubmit = (event) => event.preventDefault();
    dialogFooter.onclick = async (event) => {
      const copyButton = event.target.closest('[data-copy-new-student-invite]');
      if (copyButton) {
        const input = dialogBody.querySelector('#newStudentInviteLink');
        try {
          await navigator.clipboard.writeText(input.value);
          toast('Student join link copied.');
        } catch (error) {
          input.select();
          toast('Select the join link and copy it manually.', true);
        }
        return;
      }
      if (event.target.closest('[data-dialog-close]')) dialog.close();
    };
  }

  function addStudentToClass(classId) {
    const item = state.classes.find((entry) => entry.id === classId);
    if (!item) return toast('Class not found.', true);
    openDialog(`Add student to ${item.name}`, 'NEW STUDENT', [
      { name: 'name', label: 'Student full name', required: true, maxlength: 120, placeholder: 'Student full name' },
      { name: 'email', label: 'Student email address', type: 'email', required: true, maxlength: 254, placeholder: 'student@example.com' }
    ], async (values) => {
      const response = await window.SafeQuizApi.post(`/api/classes/${encodeURIComponent(classId)}/students`, {
        name: values.name,
        email: values.email
      });
      showStudentInvitation(response, values);
      return false;
    });
  }

  function inviteStudents(classId = '') {
    const activeClasses = state.classes.filter((item) => String(item.status).toLowerCase() === 'active');
    const selectedClass = classId ? activeClasses.find((item) => item.id === classId) : null;
    if (classId && !selectedClass) return toast('Class not found.', true);
    if (!classId && !activeClasses.length) return toast('No active classes are assigned to you.', true);

    const fields = classId ? [] : [{
      name: 'classId',
      label: 'Class to invite students',
      type: 'select',
      value: activeClasses[0].id,
      options: activeClasses.map((item) => ({
        value: item.id,
        label: `${item.name} · ${item.subject || 'No subject'}`
      })),
      required: true
    }];
    fields.push({
      name: 'emails',
      label: 'Student email addresses',
      type: 'textarea',
      rows: 5,
      maxlength: 3000,
      required: true,
      placeholder: 'student1@example.com\nstudent2@example.com\nstudent3@example.com'
    });

    openDialog(selectedClass ? `Invite students to ${selectedClass.name}` : 'Invite students by email', 'EMAIL INVITATIONS', fields, async (values) => {
      const targetClass = selectedClass || activeClasses.find((item) => item.id === values.classId);
      if (!targetClass) {
        toast('Choose an active class.', true);
        return false;
      }
      const emails = [...new Set(String(values.emails || '').split(/[\s,;]+/).map((email) => email.trim().toLowerCase()).filter(Boolean))];
      if (!emails.length) {
        toast('Enter at least one student email address.', true);
        return false;
      }
      if (emails.length > 25) {
        toast('You can invite up to 25 students at a time.', true);
        return false;
      }

      const response = await window.SafeQuizApi.post(`/api/classes/${encodeURIComponent(targetClass.id)}/email-invitations`, { emails });
      const results = response.invitations || [];
      const sent = results.filter((entry) => entry.status === 'sent').length;
      const notSent = results.filter((entry) => entry.status !== 'sent').length;
      const needsCopy = results.filter((entry) => entry.inviteUrl);
      const resultRows = results.map((entry) => {
        const statusText = entry.status === 'sent'
          ? 'Mail server accepted the email; use this link if it does not arrive.'
          : entry.status === 'email_not_configured' ? 'Email not configured — share this link manually' : 'Email could not be sent — share this link manually';
        return `<div style="padding:12px 0;border-bottom:1px solid var(--border-color,#e5eee9)"><strong>${esc(entry.email)}</strong><p class="muted" style="margin:4px 0">${esc(statusText)}</p>${entry.inviteUrl ? `<div style="display:flex;gap:8px;align-items:center"><input class="field-control" type="text" readonly value="${esc(entry.inviteUrl)}" /><button class="btn-secondary" type="button" data-copy-class-invite="${esc(entry.inviteUrl)}">Copy</button></div>` : ''}</div>`;
      }).join('');
      document.querySelector('#dialogTitle').textContent = 'Student invitations';
      document.querySelector('#dialogEyebrow').textContent = 'INVITATIONS';
      dialogBody.innerHTML = `<p>${sent} of ${results.length} invitation email(s) accepted by the mail server.${needsCopy.length ? ` ${needsCopy.length} invitation link(s) are available to copy as a backup.` : ''}</p><div>${resultRows}</div><p class="muted" style="margin-top:12px">Each invitation is for the specified email only and expires after 14 days. Students can create an account or sign in using that same email.</p>`;
      dialogFooter.innerHTML = '<button class="btn-primary" type="button" data-dialog-close>Done</button>';
      dialogForm.onsubmit = (event) => event.preventDefault();
      dialogBody.onclick = async (event) => {
        const button = event.target.closest('[data-copy-class-invite]');
        if (!button) return;
        try {
          await navigator.clipboard.writeText(button.dataset.copyClassInvite);
          toast('Invitation link copied.');
        } catch (error) {
          toast('Could not copy this link. Select it and copy manually.', true);
        }
      };
      if (notSent) toast('Some invitation emails were not accepted. Share their links manually.', true);
      else toast('Invitation emails accepted by the mail server. Copy a link if it is not received.');
      return false;
    });
  }

  async function generateClassCode(id) {
    const item = state.classes.find((entry) => entry.id === id);
    if (!item) return toast('Class not found.', true);
    if (role === 'teacher' && !authenticatedAccount && item.teacher !== roles.teacher.name) return toast('You can only generate codes for your own classes.', true);
    try {
      const { code } = await window.SafeQuizApi.post(`/api/classes/${encodeURIComponent(id)}/invitation-codes`, {});
      item.invitationCode = code;
      renderClasses();
      toast(`Invitation code generated for ${item.name}. Copy it now; the server stores only its hash.`);
    } catch (error) {
      toast(error.message || 'Could not generate an invitation code.', true);
    }
  }

  function copyClassCode(id) {
    const item = state.classes.find((entry) => entry.id === id);
    if (!item || !item.invitationCode) return toast('Invitation code not found.', true);
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      return toast('Clipboard access is unavailable. Select and copy the code from the table.', true);
    }
    navigator.clipboard.writeText(item.invitationCode)
      .then(() => toast('Invitation code copied.'))
      .catch(() => toast('Could not access the clipboard. Select and copy the code from the table.', true));
  }

  function renderQuestionBank() {
    const quizzes = role === 'teacher' ? state.quizzes.filter((quiz) => quiz.teacher === roles.teacher.name) : state.quizzes;
    if (questionBankQuizId !== 'all' && !quizzes.some((quiz) => quiz.id === questionBankQuizId)) questionBankQuizId = 'all';
    const selectedQuiz = quizzes.find((quiz) => quiz.id === questionBankQuizId);
    const visibleQuizzes = selectedQuiz ? [selectedQuiz] : quizzes;
    const questions = visibleQuizzes.flatMap((quiz) => quiz.questions.map((question, index) => ({ ...question, quizId: quiz.id, quizTitle: quiz.title, subject: quiz.subject, number: index + 1 })));
    const rows = questions.map((question) => ({
      search: `${question.text} ${question.subject} ${question.quizTitle}`,
      cells: [
        `<div class="table-title"><span class="mini-avatar"><i class="bi bi-patch-question"></i></span><span><strong>${esc(question.text)}</strong><small>${esc(question.quizTitle)}</small></span></div>`,
        esc(question.subject),
        esc(questionTypeLabel(questionTypeOf(question))),
        esc(Number(question.points) || 1),
        `<div class="row-actions"><button class="row-action" type="button" title="Review question" aria-label="Review question" data-action="question-preview" data-quiz-id="${esc(question.quizId)}" data-index="${question.number - 1}"><i class="bi bi-eye"></i></button><button class="row-action" type="button" title="Edit question" aria-label="Edit question" data-action="edit-question" data-quiz-id="${esc(question.quizId)}" data-index="${question.number - 1}"><i class="bi bi-pencil"></i></button><button class="row-action" type="button" title="Delete question" aria-label="Delete question" data-action="delete-question" data-quiz-id="${esc(question.quizId)}" data-index="${question.number - 1}"><i class="bi bi-trash3"></i></button></div>`
      ]
    }));
    const quizFilter = `<select class="filter-control" id="questionBankQuizFilter" aria-label="Filter questions by quiz"><option value="all" ${questionBankQuizId === 'all' ? 'selected' : ''}>All my quizzes</option>${quizzes.map((quiz) => `<option value="${esc(quiz.id)}" ${quiz.id === questionBankQuizId ? 'selected' : ''}>${esc(quiz.title)} (${quiz.questionCount || quiz.questions.length})</option>`).join('')}</select>`;
    const actions = `<button class="btn-primary" type="button" data-action="add-question"><i class="bi bi-plus-lg"></i> Add questions</button>`;
    tablePage('Question bank', 'Build a quiz question by question, then review the complete set here.', ['QUESTION', 'SUBJECT', 'TYPE', 'MARKS', 'ACTIONS'], rows, { actions, filter: quizFilter });
    if (!questions.length && selectedQuiz) {
      document.querySelector('#tableBody').innerHTML = '<tr><td colspan="5"><div class="empty-state"><i class="bi bi-patch-question"></i><strong>No questions in this quiz yet</strong><p>Choose “Add questions” to start building it.</p></div></td></tr>';
    }
    const toolbar = content.querySelector('.table-toolbar');
    if (toolbar) {
      const progress = document.createElement('span');
      progress.className = 'question-bank-count';
      progress.textContent = `${questions.length} ${questions.length === 1 ? 'question' : 'questions'}${selectedQuiz ? ` in ${selectedQuiz.title}` : ' across your quizzes'}`;
      toolbar.append(progress);
    }
  }

  function questionTypeOf(question) {
    if (questionTypes.some((item) => item.value === question?.type)) return question.type;
    return question?.options?.length === 2 ? 'True / False' : 'Multiple choice';
  }

  function questionTypeLabel(type) {
    return questionTypes.find((item) => item.value === type)?.label || 'Multiple Choice';
  }

  function questionEditorFields(type, existing) {
    const optionValues = existing?.options || [];
    if (type === 'True / False') {
      return `<fieldset class="question-answer-editor"><legend>Choose the correct answer</legend>${['True', 'False'].map((value, index) => `<label class="answer-option"><input type="radio" name="correctAnswer" value="${index}" ${Number(existing?.answer ?? 0) === index ? 'checked' : ''} /><span>${value}</span></label>`).join('')}</fieldset>`;
    }

    if (type === 'Multiple choice' || type === 'Multiple select') {
      const correctAnswers = type === 'Multiple select'
        ? Array.isArray(existing?.answer) ? existing.answer.map(Number) : existing ? [Number(existing.answer ?? 0)] : []
        : [Number(existing?.answer ?? 0)];
      const inputs = [0, 1, 2, 3].map((index) => {
        const correctInput = type === 'Multiple select'
          ? `<input type="checkbox" name="correctAnswer" value="${index}" ${correctAnswers.includes(index) ? 'checked' : ''} aria-label="Mark option ${String.fromCharCode(65 + index)} as correct" />`
          : `<input type="radio" name="correctAnswer" value="${index}" ${correctAnswers[0] === index ? 'checked' : ''} aria-label="Mark option ${String.fromCharCode(65 + index)} as correct" />`;
        return `<div class="question-option-editor"><label class="answer-option"><span class="option-letter">${String.fromCharCode(65 + index)}</span><input class="field-control" name="option${index}" aria-label="Answer option ${String.fromCharCode(65 + index)}" value="${esc(optionValues[index] || '')}" maxlength="250" placeholder="Answer option ${String.fromCharCode(65 + index)}" ${index < 2 ? 'required' : ''} /></label>${correctInput}</div>`;
      }).join('');
      const helper = type === 'Multiple select'
        ? 'Add 2–4 options and select every correct answer. Students must select the complete correct set.'
        : 'Add 2–4 options and choose one correct answer. Leave unused options blank.';
      return `<fieldset class="question-answer-editor"><legend>Answer options</legend><p class="question-editor-help">${helper}</p>${inputs}</fieldset>`;
    }

    if (type === 'Fill in the blank' || type === 'Short answer') {
      const acceptedAnswers = Array.isArray(existing?.acceptedAnswers) ? existing.acceptedAnswers.join('\n') : '';
      const description = type === 'Fill in the blank'
        ? 'Students type the missing word or phrase. Add alternate correct answers on separate lines or separated by |.'
        : 'Students type a short response. Add accepted answer variants on separate lines or separated by |.';
      return `<label class="modal-label" for="acceptedAnswers">Accepted answer(s)</label><textarea class="field-control" id="acceptedAnswers" name="acceptedAnswers" rows="3" maxlength="500" required placeholder="Enter an accepted answer">${esc(acceptedAnswers)}</textarea><p class="question-editor-help">${description} Answers are checked automatically without case sensitivity.</p>`;
    }

    const pairs = existing?.pairs || [];
    const rows = [0, 1, 2, 3].map((index) => `<div class="matching-pair-editor"><label><span>Left ${index + 1}</span><input class="field-control" name="left${index}" maxlength="160" value="${esc(pairs[index]?.left || '')}" placeholder="Prompt or item" ${index < 2 ? 'required' : ''} /></label><label><span>Match ${index + 1}</span><input class="field-control" name="right${index}" maxlength="160" value="${esc(pairs[index]?.right || '')}" placeholder="Correct match" ${index < 2 ? 'required' : ''} /></label></div>`).join('');
    return `<fieldset class="question-answer-editor"><legend>Matching pairs</legend><p class="question-editor-help">Add 2–4 unique pairs. Students will match each left item to one right item, using each match once.</p>${rows}</fieldset>`;
  }

  function editQuestion(quizId, index) {
    const quiz = state.quizzes.find((item) => item.id === quizId);
    const question = quiz?.questions[index];
    if (!quiz || !question) return toast('Question not found.', true);
    openQuestionDialog(quiz, question, index);
  }

  function openQuestionDialog(quiz, existing = null, index = -1) {
    let selectedType = questionTypeOf(existing);
    const availableQuizzes = role === 'teacher' ? state.quizzes.filter((item) => item.teacher === roles.teacher.name) : state.quizzes;
    if (!quiz && !availableQuizzes.length) return toast('Create a quiz before adding questions.', true);
    if (!quiz && questionBankQuizId !== 'all' && availableQuizzes.some((item) => item.id === questionBankQuizId)) {
      quiz = availableQuizzes.find((item) => item.id === questionBankQuizId);
    }
    const targetQuizId = quiz?.id || availableQuizzes[0]?.id;
    const initialQuiz = availableQuizzes.find((item) => item.id === targetQuizId);
    dialogBody.onclick = null;
    dialogFooter.onclick = null;
    document.querySelector('#dialogTitle').textContent = existing ? 'Edit question' : 'Add question';
    document.querySelector('#dialogEyebrow').textContent = 'QUESTION BANK';
    dialogBody.innerHTML = `${quiz ? `<div class="question-builder-context"><strong>${esc(quiz.title)}</strong><span>${quiz.questions.length} questions · ${totalQuestionPoints(quiz.questions)} total marks</span></div>` : `<label class="modal-label" for="questionQuiz">Quiz</label><select class="field-control" id="questionQuiz" name="quizId" required>${availableQuizzes.map((item) => `<option value="${esc(item.id)}" ${item.id === targetQuizId ? 'selected' : ''}>${esc(item.title)}</option>`).join('')}</select>`}<span class="modal-label">Select Question Type</span><div class="question-type-grid" role="group" aria-label="Select question type">${questionTypes.map((item) => `<button class="question-type-option${item.value === selectedType ? ' active' : ''}" type="button" data-question-type="${esc(item.value)}" aria-pressed="${item.value === selectedType}"><i class="bi ${item.icon}" aria-hidden="true"></i><span>${item.label}</span></button>`).join('')}</div><label class="modal-label" for="questionText">Question text</label><textarea class="field-control" id="questionText" name="text" rows="2" maxlength="500" required placeholder="Write your question or instructions">${esc(existing?.text || '')}</textarea><div class="question-points-field"><label class="modal-label" for="questionPoints">Points for this question</label><input class="field-control" id="questionPoints" name="points" type="number" min="0.01" max="1000" step="0.01" required value="${Number(existing?.points ?? 1)}" /><small class="field-hint">Each question adds its points to the quiz total.</small></div><div id="questionEditorFields"></div>`;
    dialogFooter.innerHTML = existing
      ? '<button class="btn-secondary" type="button" data-dialog-close>Cancel</button><button class="btn-primary" type="submit" name="questionSaveMode" value="finish"><i class="bi bi-check2"></i> Save changes</button>'
      : `<button class="btn-secondary" type="button" data-dialog-close>Cancel</button><button class="btn-secondary" type="button" data-review-saved><i class="bi bi-list-ul"></i> Review saved (${initialQuiz?.questions.length || 0})</button><button class="btn-secondary" type="submit" name="questionSaveMode" value="continue"><i class="bi bi-plus-lg"></i> Save &amp; add another</button><button class="btn-primary" type="submit" name="questionSaveMode" value="finish"><i class="bi bi-eye"></i> Save &amp; review</button>`;

    const renderFields = (question = existing) => {
      dialogBody.querySelector('#questionEditorFields').innerHTML = questionEditorFields(selectedType, question);
      translateTree(dialogBody);
    };
    const updateReviewCount = () => {
      const selectedId = quiz?.id || dialogBody.querySelector('#questionQuiz')?.value || targetQuizId;
      const selectedQuiz = availableQuizzes.find((item) => item.id === selectedId);
      const reviewButton = dialogFooter.querySelector('[data-review-saved]');
      if (reviewButton) reviewButton.innerHTML = `<i class="bi bi-list-ul"></i> Review saved (${selectedQuiz?.questions.length || 0})`;
      translateTree(dialogFooter);
    };
    renderFields();
    dialogBody.querySelector('#questionQuiz')?.addEventListener('change', updateReviewCount);
    dialogBody.onclick = (event) => {
      const button = event.target.closest('[data-question-type]');
      if (!button) return;
      selectedType = button.dataset.questionType;
      dialogBody.querySelectorAll('[data-question-type]').forEach((item) => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      renderFields();
    };

    dialogForm.onsubmit = async (event) => {
      event.preventDefault();
      if (!dialogForm.reportValidity()) return;
      const formData = new FormData(dialogForm);
      const targetQuizId = quiz ? quiz.id : String(formData.get('quizId') || '');
      const targetQuiz = state.quizzes.find((item) => item.id === targetQuizId);
      if (!targetQuiz || (role === 'teacher' && targetQuiz.teacher !== roles.teacher.name)) {
        toast('Choose one of your quizzes for this question.', true);
        return;
      }

      const text = String(formData.get('text') || '').trim();
      const points = Number(formData.get('points'));
      if (!Number.isFinite(points) || points <= 0 || points > 1000) {
        toast('Question points must be greater than 0 and no more than 1,000.', true);
        return;
      }
      let nextQuestion = { text, type: selectedType, points };
      if (selectedType === 'Multiple choice' || selectedType === 'Multiple select') {
        const rawOptions = [0, 1, 2, 3].map((optionIndex) => String(formData.get(`option${optionIndex}`) || '').trim());
        let lastOption = rawOptions.length - 1;
        while (lastOption >= 0 && !rawOptions[lastOption]) lastOption -= 1;
        const options = rawOptions.slice(0, lastOption + 1);
        if (options.length < 2 || options.some((option) => !option)) {
          toast('Provide at least two answer options without gaps.', true);
          return;
        }
        const correctAnswers = formData.getAll('correctAnswer').map(Number).filter((answer) => answer < options.length);
        if (!correctAnswers.length) {
          toast(selectedType === 'Multiple select' ? 'Select at least one correct answer.' : 'Choose the correct answer.', true);
          return;
        }
        nextQuestion.options = options;
        nextQuestion.answer = selectedType === 'Multiple select' ? [...new Set(correctAnswers)].sort((a, b) => a - b) : correctAnswers[0];
      } else if (selectedType === 'True / False') {
        const correctAnswer = formData.get('correctAnswer');
        if (correctAnswer === null) {
          toast('Choose True or False as the correct answer.', true);
          return;
        }
        nextQuestion.options = ['True', 'False'];
        nextQuestion.answer = Number(correctAnswer);
      } else if (selectedType === 'Fill in the blank' || selectedType === 'Short answer') {
        const acceptedAnswers = String(formData.get('acceptedAnswers') || '').split(/\n|\|/).map((answer) => answer.trim()).filter(Boolean);
        if (!acceptedAnswers.length) {
          toast('Provide at least one accepted answer.', true);
          return;
        }
        nextQuestion.acceptedAnswers = [...new Set(acceptedAnswers)];
      } else {
        const rawPairs = [0, 1, 2, 3].map((pairIndex) => ({
          left: String(formData.get(`left${pairIndex}`) || '').trim(),
          right: String(formData.get(`right${pairIndex}`) || '').trim()
        }));
        let lastPair = rawPairs.length - 1;
        while (lastPair >= 0 && !rawPairs[lastPair].left && !rawPairs[lastPair].right) lastPair -= 1;
        const pairs = rawPairs.slice(0, lastPair + 1);
        if (pairs.length < 2 || pairs.some((pair) => !pair.left || !pair.right)) {
          toast('Complete at least two matching pairs without gaps.', true);
          return;
        }
        const leftItems = pairs.map((pair) => pair.left.toLocaleLowerCase());
        const rightItems = pairs.map((pair) => pair.right.toLocaleLowerCase());
        if (new Set(leftItems).size !== pairs.length || new Set(rightItems).size !== pairs.length) {
          toast('Each matching item and answer must be unique.', true);
          return;
        }
        nextQuestion.pairs = pairs;
      }

      const previousQuestions = structuredClone(targetQuiz.questions);
      if (existing) targetQuiz.questions[index] = nextQuestion;
      else targetQuiz.questions.push(nextQuestion);
      dialogFooter.querySelectorAll('button[type="submit"]').forEach((button) => { button.disabled = true; });
      try {
        await saveQuizToApi(targetQuiz);
        persist();
      } catch (error) {
        targetQuiz.questions = previousQuestions;
        dialogFooter.querySelectorAll('button[type="submit"]').forEach((button) => { button.disabled = false; });
        toast(error.message || 'Could not save this question.', true);
        return;
      }
      dialogFooter.querySelectorAll('button[type="submit"]').forEach((button) => { button.disabled = false; });
      if (!existing && event.submitter?.value === 'continue') {
        dialogBody.querySelector('#questionText').value = '';
        dialogBody.querySelector('#questionPoints').value = '1';
        renderFields(null);
        const context = dialogBody.querySelector('.question-builder-context');
        if (context) context.querySelector('span').textContent = `${targetQuiz.questions.length} questions · ${targetQuiz.marks} total marks`;
        const reviewButton = dialogFooter.querySelector('[data-review-saved]');
        if (reviewButton) reviewButton.innerHTML = `<i class="bi bi-list-ul"></i> Review saved (${targetQuiz.questions.length})`;
        dialogBody.querySelector('#questionText').focus();
        toast(`Question saved. ${targetQuiz.questions.length} in ${targetQuiz.title}.`);
        return;
      }

      dialog.close();
      if (existing) {
        renderQuestionBank();
        toast('Question updated.');
      } else {
        questionBankQuizId = targetQuiz.id;
        setPage('question-bank');
        toast(`Question saved. Review all ${targetQuiz.questions.length} questions in ${targetQuiz.title}.`);
      }
    };

    dialogFooter.onclick = (event) => {
      const button = event.target.closest('[data-review-saved]');
      if (!button || existing) return;
      dialog.close();
      const selectedId = quiz ? quiz.id : dialogBody.querySelector('#questionQuiz')?.value || targetQuizId;
      questionBankQuizId = selectedId;
      setPage('question-bank');
    };
    dialog.showModal();
    translateTree(dialog);
  }

  function previewQuestion(quizId, index) {
    const quiz = state.quizzes.find((item) => item.id === quizId);
    const question = quiz?.questions[index];
    if (!quiz || !question) return toast('Question not found.', true);
    const type = questionTypeOf(question);
    let answerMarkup = '';
    if (type === 'Multiple choice' || type === 'Multiple select' || type === 'True / False') {
      const correct = Array.isArray(question.answer) ? question.answer.map(Number) : [Number(question.answer)];
      answerMarkup = `<ol class="question-preview-options">${(question.options || []).map((option, optionIndex) => `<li class="${correct.includes(optionIndex) ? 'correct' : ''}">${esc(option)}${correct.includes(optionIndex) ? '<span>Correct answer</span>' : ''}</li>`).join('')}</ol>`;
    } else if (type === 'Fill in the blank' || type === 'Short answer') {
      answerMarkup = `<p class="question-preview-answer">${(question.acceptedAnswers || []).map(esc).join('<br>')}</p>`;
    } else {
      answerMarkup = `<div class="question-preview-pairs">${(question.pairs || []).map((pair) => `<div><span>${esc(pair.left)}</span><i class="bi bi-arrow-right"></i><strong>${esc(pair.right)}</strong></div>`).join('')}</div>`;
    }
    document.querySelector('#dialogTitle').textContent = 'Review question';
    document.querySelector('#dialogEyebrow').textContent = `${esc(quiz.title)} · QUESTION ${index + 1}`;
    dialogBody.onclick = null;
    dialogBody.innerHTML = `<span class="question-kind">${esc(questionTypeLabel(type))}</span><span class="question-kind">${Number(question.points ?? 1)} marks</span><h3 class="question-preview-prompt">${esc(question.text)}</h3><div class="question-preview-content">${answerMarkup}</div>`;
    dialogFooter.innerHTML = `<button class="btn-secondary" type="button" data-dialog-close>Close</button><button class="btn-primary" type="button" data-action="edit-question" data-quiz-id="${esc(quiz.id)}" data-index="${index}"><i class="bi bi-pencil"></i> Edit question</button>`;
    dialogFooter.onclick = (event) => {
      const button = event.target.closest('[data-action="edit-question"]');
      if (!button) return;
      dialog.close();
      editQuestion(button.dataset.quizId, Number(button.dataset.index));
    };
    dialog.showModal();
    translateTree(dialog);
  }

  function renderSchedule() {
    const list = state.quizzes.filter((quiz) => role !== 'teacher' || quiz.teacher === roles.teacher.name).sort((a, b) => new Date(a.start) - new Date(b.start));
    const rows = list.map((quiz) => ({
      search: `${quiz.title} ${quiz.subject} ${quiz.teacher} ${quiz.className} ${quiz.status}`,
      cells: [`<div class="table-title"><span class="mini-avatar"><i class="bi bi-journal-check"></i></span><span><strong>${esc(quiz.title)}</strong><small>${esc(quiz.subject)}</small></span></div>`, esc(quiz.className), esc(new Date(quiz.start).toLocaleString(currentLanguage === 'km' ? 'km-KH' : 'en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })), esc(new Date(quiz.end).toLocaleString(currentLanguage === 'km' ? 'km-KH' : 'en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })), `${quiz.duration} min`, badge(quiz.status)]
    }));
    tablePage(role === 'admin' ? 'Examination monitoring' : 'Exam schedule', 'Review upcoming, active, and completed examinations.', ['EXAMINATION', 'TEACHER', 'CLASS', 'START TIME', 'DURATION', 'STATUS'], rows);
  }

  function renderSubmissions() {
    const rows = state.results.map((result) => {
      const student = { id: result.studentId, name: result.student || 'Student', role: 'Student', email: result.studentEmail };
      const status = result.status === 'In progress' ? 'In progress' : result.status === 'Expired' ? 'Expired' : 'Submitted';
      return {
        search: `${result.title} ${result.subject} ${student.name} ${student.id || ''} ${result.date} ${result.score}`,
        cells: [
          `<div class="table-title">${userAvatarMarkup(student)}<span><strong>${esc(student.name)}</strong><small>${esc(student.id)}</small></span></div>`,
          esc(result.title), esc(result.date), esc(result.duration), `${result.score}%`, badge(status),
          `<button class="btn-linkish" type="button" data-action="view-result" data-id="${esc(result.id)}">Review</button>`
        ]
      };
    });
    tablePage('Student submissions', 'Review recorded quiz attempts and submission details.', ['STUDENT', 'QUIZ', 'SUBMITTED', 'TIME TAKEN', 'SCORE', 'STATUS', 'ACTION'], rows);
  }

  function renderReports() {
    const completedResults = state.results.filter((result) => result.status !== 'In progress');
    const scores = completedResults.map((result) => result.score);
    const average = scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : 0;
    const passRate = scores.length ? Math.round(completedResults.filter((item) => item.status === 'Passed').length / scores.length * 100) : 0;
    const completionRate = state.results.length ? Math.round(completedResults.length / state.results.length * 100) : 0;
    content.innerHTML = `${heading(role === 'admin' ? 'Reports & analytics' : 'Results & reports', 'Understand score trends and assessment outcomes.', '<button class="btn-secondary" type="button" data-action="export-results"><i class="bi bi-download"></i> Export CSV</button><button class="btn-secondary" type="button" data-action="print-report"><i class="bi bi-printer"></i> Print report</button>')}<div class="stats-grid">${statCard('Average score', `${average}%`, 'bi-graph-up-arrow', 'Across completed exams')}${statCard('Highest score', `${Math.max(0, ...scores)}%`, 'bi-award', 'Completed results only')}${statCard('Pass rate', `${passRate}%`, 'bi-patch-check', 'Based on completed attempts')}${statCard('Completion rate', `${completionRate}%`, 'bi-check2-square', 'Submitted or expired attempts')}</div><div class="analytics-grid">${panel('Performance overview', 'Recent assessment results', '<div class="chart-wrap"><canvas id="reportChart" aria-label="Report performance chart"></canvas></div>')}${panel('Score distribution', 'Pass and needs-review outcomes', '<div class="chart-wrap chart-small"><canvas id="scoreDistributionChart" aria-label="Score distribution chart"></canvas></div>')}</div>`;
    drawChart('reportChart', 'student');
    drawScoreDistributionChart();
  }

  function drawScoreDistributionChart() {
    const canvas = document.getElementById('scoreDistributionChart');
    if (!canvas || !window.Chart) return;
    const completedResults = state.results.filter((result) => result.status !== 'In progress');
    const passed = completedResults.filter((result) => result.status === 'Passed').length;
    const needsReview = completedResults.length - passed;
    chartInstances.push(new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Passed', 'Needs review'],
        datasets: [{
          data: [passed, needsReview],
          backgroundColor: ['#10b981', '#f59e0b'],
          borderColor: document.body.classList.contains('dark-mode') ? '#1d2a40' : '#ffffff',
          borderWidth: 4,
          hoverOffset: 4
        }]
      },
      options: {
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              color: document.body.classList.contains('dark-mode') ? '#94a3b8' : '#64748b',
              boxWidth: 7,
              font: { size: 10 }
            }
          }
        }
      }
    }));
  }

  function renderActivity() {
    const items = [
      ...state.users.map((user) => ({ title: `${user.name} account`, body: `${user.role} account · ${user.status}`, date: 'Dec 15', icon: 'bi-person-check' })),
      ...state.quizzes.map((quiz) => ({ title: quiz.title, body: `${quiz.subject} · ${quiz.status}`, date: formatDate(quiz.start), icon: 'bi-journal-check' })),
      ...state.results.map((result) => ({ title: `${result.title} submitted`, body: `${result.score}% score · ${result.status}`, date: result.date, icon: 'bi-send-check' }))
    ];
    content.innerHTML = `${heading('Activity logs', 'A read-only view of sample account and examination activity.', '<button class="btn-secondary" type="button" data-action="export-activity"><i class="bi bi-download"></i> Export CSV</button>')}${panel('Recent activity', 'Sample events in this browser preview', `<div class="activity-list">${items.slice(0, 12).map((item) => `<div class="activity-item"><span class="activity-icon"><i class="bi ${item.icon}"></i></span><div class="activity-copy"><strong>${esc(item.title)}</strong><small>${esc(item.body)}</small></div><span class="activity-time">${esc(item.date)}</span></div>`).join('')}</div>`)}`;
  }

  function renderNotifications() {
    const canPublish = ['admin', 'teacher'].includes(role);
    const action = canPublish
      ? '<button class="btn-primary" type="button" data-action="add-notification"><i class="bi bi-plus-lg"></i> New announcement</button>'
      : '';
    content.innerHTML = `${heading('Notifications', 'Announcements and updates for your workspace.', action)}${panel('Recent notifications', 'Updates in your dashboard', `<div class="activity-list">${state.notifications.map((item) => `<div class="activity-item${item.read ? '' : ' unread'}"><span class="activity-icon"><i class="bi ${item.read ? 'bi-bell' : 'bi-bell-fill'}"></i></span><div class="activity-copy"><strong>${esc(item.title)}</strong><small>${esc(item.body)}</small></div><span class="activity-time">${esc(item.date)}</span></div>`).join('') || '<div class="empty-state">No notifications to display.</div>'}</div>`)}`;
  }

  function renderProfile() {
    const account = currentRoleAccount();
    const person = {
      name: account?.name || state.profile.name || roles[role].name,
      email: account?.email || state.profile.email || '—',
      studentId: account?.id || '—',
      className: role === 'student'
        ? state.profile.className || '—'
        : role === 'teacher'
          ? account?.className || 'No classes assigned'
          : 'Administration',
      status: account?.status || 'Active'
    };
    content.innerHTML = `${heading('My profile', 'View and manage your personal account details.', '<button class="btn-primary" type="button" data-action="edit-profile"><i class="bi bi-pencil"></i> Edit profile</button><label class="btn-secondary profile-photo-button" for="avatarUpload"><i class="bi bi-camera"></i> Update photo<input id="avatarUpload" type="file" accept="image/png,image/jpeg,image/webp" hidden /></label>')}<div class="profile-grid"><section class="panel profile-summary"><span class="avatar">${avatarImageMarkup()}</span><h2>${esc(person.name)}</h2><p>${esc(roles[role].title)}</p><div class="profile-summary-actions"><button class="btn-primary" type="button" data-action="edit-profile"><i class="bi bi-pencil"></i> Edit profile</button><label class="btn-secondary" for="avatarUpload"><i class="bi bi-camera"></i> Change photo</label></div><div class="profile-info"><div><span>Email</span><strong>${esc(person.email)}</strong></div><div><span>${role === 'student' ? 'Student ID' : 'Account ID'}</span><strong class="profile-id">${esc(person.studentId)}</strong></div><div><span>${role === 'student' ? 'Class' : 'Workspace'}</span><strong>${esc(person.className)}</strong></div><div><span>Account status</span>${badge(person.status)}</div></div></section><section class="panel profile-details-panel"><header class="panel-header"><div><h2>Account information</h2><p>Details associated with your SafeQuiz account.</p></div></header><div class="panel-body"><div class="profile-detail-grid"><article class="profile-detail-card"><span>Full name</span><strong>${esc(person.name)}</strong></article><article class="profile-detail-card"><span>Email address</span><strong>${esc(person.email)}</strong></article><article class="profile-detail-card"><span>Role</span><strong>${esc(roles[role].title)}</strong></article><article class="profile-detail-card"><span>Account status</span>${badge(person.status)}</article><article class="profile-detail-card profile-id-card"><span>${role === 'student' ? 'Student ID' : 'Account ID'}</span><div class="profile-id-row"><strong>${esc(person.studentId)}</strong><button class="profile-copy-button" type="button" data-action="copy-account-id" aria-label="Copy account ID" title="Copy account ID"><i class="bi bi-copy"></i></button></div></article><article class="profile-detail-card"><span>${role === 'student' ? 'Class' : 'Workspace'}</span><strong>${esc(person.className)}</strong></article></div><section class="password-security-card"><div class="password-security-icon"><i class="bi bi-shield-lock"></i></div><div><strong>Account security</strong><p>Update your password regularly to keep your account secure.</p></div><button class="btn-primary" type="button" data-action="change-password"><i class="bi bi-key"></i> Change password</button></section></div></section></div>`;
  }

  function renderSettings() {
    content.innerHTML = `${heading(role === 'admin' ? 'System settings' : 'Settings', 'Choose how the dashboard behaves in this browser.', '')}${panel('Preferences', 'These preferences are saved locally for this preview.', `<div class="settings-list"><div class="setting-row"><div><strong>Dark appearance</strong><small>Use a darker palette for dashboard pages.</small></div><input class="switch" id="darkSetting" type="checkbox" ${document.body.classList.contains('dark-mode') ? 'checked' : ''} aria-label="Enable dark mode" /></div><div class="setting-row"><div><strong>Assessment notifications</strong><small>Show local reminders for quiz schedule changes.</small></div><input class="switch" id="notificationsSetting" type="checkbox" ${state.settings.notifications ? 'checked' : ''} aria-label="Enable assessment notifications" /></div><div class="setting-row"><div><strong>Interface language</strong><small>Choose the language setting for this demo.</small></div><select class="filter-control" id="settingsLanguage" aria-label="Interface language"><option value="en">English</option><option value="km">Khmer</option></select></div><div class="setting-row"><div><strong>Reset sample data</strong><small>Restore the original preview records and settings.</small></div><button class="btn-danger" type="button" data-action="reset-data"><i class="bi bi-arrow-counterclockwise"></i> Reset data</button></div></div>`)}`;
    document.querySelector('#settingsLanguage').value = document.documentElement.lang === 'km' ? 'km' : 'en';
    const resetSetting = content.querySelector('[data-action="reset-data"]').closest('.setting-row');
    resetSetting.querySelector('strong').textContent = 'Reset browser-only data';
    resetSetting.querySelector('small').textContent = 'Reset the local notification preference and profile photos.';
    resetSetting.querySelector('[data-action="reset-data"]').innerHTML = '<i class="bi bi-arrow-counterclockwise"></i> Reset local settings';
  }

  function renderPlatformSchools() {
    const rows = platformSchools.map((school) => {
      const admins = school.admins || [];
      const adminMarkup = admins.length
        ? admins.map((administrator) =>
          `<div class="row-actions"><span>${esc(administrator.name)} · ${esc(administrator.email)} (${esc(administrator.status)})</span><button class="row-action" type="button" title="Remove school administrator" aria-label="Remove ${esc(administrator.name)} from ${esc(school.name)}" data-action="remove-platform-admin" data-school-id="${esc(school.id)}" data-id="${esc(administrator.id)}" ${admins.length <= 1 ? 'disabled' : ''}><i class="bi bi-person-dash"></i></button></div>`
        ).join('')
        : '<span>No active administrators</span>';
      return {
        search: `${school.name} ${school.slug} ${admins.map((administrator) => `${administrator.name} ${administrator.email}`).join(' ')}`,
        cells: [
          esc(school.name),
          esc(school.slug),
          String(Number(school.adminCount) || admins.length),
          adminMarkup,
          formatDate(school.created_at),
          `<div class="row-actions"><button class="row-action" type="button" title="Rename school" aria-label="Rename ${esc(school.name)}" data-action="rename-platform-school" data-id="${esc(school.id)}"><i class="bi bi-pencil"></i></button><button class="row-action" type="button" title="Add administrator" aria-label="Add an administrator to ${esc(school.name)}" data-action="add-platform-admin" data-id="${esc(school.id)}"><i class="bi bi-person-plus"></i></button></div>`
        ]
      };
    });
    tablePage('School management', 'Manage schools and their administrator accounts.', ['SCHOOL', 'SLUG', 'ADMIN COUNT', 'ACTIVE ADMINISTRATORS', 'CREATED', 'ACTIONS'], rows, {
      actions: '<button class="btn-primary" type="button" data-action="create-platform-school"><i class="bi bi-plus-lg"></i> Create school</button>'
    });
  }

  async function loadPlatformSchools() {
    const { schools } = await window.SafeQuizApi.get('/api/platform/schools');
    platformSchools = schools;
  }

  function addPlatformSchool() {
    openDialog('Create school', 'PLATFORM MANAGEMENT', [
      { name: 'name', label: 'School name', required: true },
      { name: 'administratorName', label: 'Administrator name', required: true },
      { name: 'administratorEmail', label: 'Administrator email', type: 'email', required: true }
    ], async (values) => {
      const { administrator } = await window.SafeQuizApi.post('/api/platform/schools', values);
      await loadPlatformSchools();
      render();
      if (administrator?.setupUrl) {
        showSetupLink(administrator.setupUrl, 'School administrator', 'PLATFORM MANAGEMENT');
        return false;
      }
      toast('School created and administrator assigned.');
    });
  }

  function renamePlatformSchool(id) {
    const school = platformSchools.find((item) => item.id === id);
    if (!school) return toast('School not found.', true);
    openDialog('Rename school', 'PLATFORM MANAGEMENT', [
      { name: 'name', label: 'School name', value: school.name, required: true }
    ], async (values) => {
      await window.SafeQuizApi.patch(`/api/platform/schools/${encodeURIComponent(id)}`, values);
      await loadPlatformSchools();
      render();
      toast('School name updated.');
    });
  }

  function addPlatformAdmin(schoolId) {
    const school = platformSchools.find((item) => item.id === schoolId);
    if (!school) return toast('School not found.', true);
    openDialog(`Add administrator · ${school.name}`, 'PLATFORM MANAGEMENT', [
      { name: 'name', label: 'Administrator name', required: true },
      { name: 'email', label: 'Administrator email', type: 'email', required: true }
    ], async (values) => {
      const { administrator } = await window.SafeQuizApi.post(
        `/api/platform/schools/${encodeURIComponent(schoolId)}/admins`,
        values
      );
      await loadPlatformSchools();
      render();
      if (administrator?.setupUrl) {
        showSetupLink(administrator.setupUrl, 'School administrator', 'PLATFORM MANAGEMENT');
        return false;
      }
      toast('School administrator added.');
    });
  }

  async function removePlatformAdmin(schoolId, userId) {
    const school = platformSchools.find((item) => item.id === schoolId);
    if (!school) return toast('School not found.', true);
    if (!confirmAction(`Remove this administrator from ${school.name}?`, `ដកអ្នកគ្រប់គ្រងនេះចេញពី ${school.name} ឬទេ?`)) return;
    try {
      await window.SafeQuizApi.delete(
        `/api/platform/schools/${encodeURIComponent(schoolId)}/admins/${encodeURIComponent(userId)}`
      );
      await loadPlatformSchools();
      render();
      toast('School administrator removed.');
    } catch (error) {
      toast(error.message || 'Could not remove this administrator.', true);
    }
  }

  function quizSubjectOptions(classId, selectedSubjectId = '') {
    const selectedClass = state.classes.find((item) => item.id === classId && item.status === 'Active');
    const subjects = selectedClass?.subjects || [];
    if (!classId) return '<option value="" selected disabled>Select a class first</option>';
    if (!subjects.length) return '<option value="" selected disabled>No assigned subjects available</option>';
    return `<option value="" disabled ${selectedSubjectId ? '' : 'selected'}>Select a subject</option>${subjects.map((subject) => {
      const teacherNames = subject.teachers.map((teacher) => teacher.name).filter(Boolean);
      const label = role === 'admin' && teacherNames.length
        ? `${subject.subjectName} · ${teacherNames.join(', ')}`
        : subject.subjectName;
      return `<option value="${esc(subject.id)}" ${subject.id === selectedSubjectId ? 'selected' : ''}>${esc(label)}</option>`;
    }).join('')}`;
  }

  function updateQuizSubjectOptions(classId) {
    const subjectSelect = document.querySelector('#quizSubject');
    if (!subjectSelect) return;
    const selectedClass = state.classes.find((item) => item.id === classId && item.status === 'Active');
    const subjects = selectedClass?.subjects || [];
    subjectSelect.innerHTML = quizSubjectOptions(classId);
    subjectSelect.disabled = !classId || !subjects.length;
    subjectSelect.value = '';
  }

  function renderQuizForm(editId = null) {
    const quiz = editId ? state.quizzes.find((item) => item.id === editId) : null;
    const existing = quiz || { title: '', subject: '', classId: '', classSubjectId: '', className: '', duration: 20, marks: 5, passingScore: 50, maxAttempts: 1, shuffleQuestions: false, status: 'Draft', start: '', end: '' };
    const totalMarks = totalQuestionPoints(existing.questions || []);
    const activeClasses = state.classes.filter((item) => item.status === 'Active' && item.subjects?.length);
    const selectedClassId = activeClasses.some((item) => item.id === existing.classId) ? existing.classId : '';
    const selectedClass = activeClasses.find((item) => item.id === selectedClassId);
    const matchingSubject = selectedClass?.subjects.find((item) => item.subjectName === existing.subject);
    const selectedSubjectId = selectedClass?.subjects.some((item) => item.id === existing.classSubjectId)
      ? existing.classSubjectId
      : matchingSubject?.id || '';
    const classOptions = activeClasses.map((item) =>
      `<option value="${esc(item.id)}" ${item.id === selectedClassId ? 'selected' : ''}>${esc(item.name)}</option>`
    ).join('');
    const subjectDisabled = !selectedClass?.subjects.length;
    content.innerHTML = `${heading(quiz ? 'Edit quiz' : 'Create a quiz', 'Set up an assessment for your students.', '<button class="btn-secondary" type="button" data-page="quizzes"><i class="bi bi-arrow-left"></i> Back to quizzes</button>')}
      <form class="panel" id="quizForm" data-edit-id="${esc(editId || '')}">
        <header class="panel-header"><div><h2>Quiz details</h2><p>Quiz title, schedule, and questions are stored in the SafeQuiz backend.</p></div></header>
        <div class="panel-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="modal-label" for="quizTitle">Quiz title</label>
              <input class="field-control" id="quizTitle" name="title" maxlength="100" required value="${esc(existing.title)}" placeholder="e.g. Algebra fundamentals" />
            </div>
            <div class="col-md-6">
              <label class="modal-label" for="quizClass">Class</label>
              <select class="field-control" id="quizClass" name="classId" required ${activeClasses.length ? '' : 'disabled'}>
                <option value="" disabled ${selectedClassId ? '' : 'selected'}>${activeClasses.length ? 'Select a class' : 'No active classes available'}</option>
                ${classOptions}
              </select>
              ${activeClasses.length ? '' : '<small class="field-hint">Create or join an active class before creating a quiz.</small>'}
            </div>
            <div class="col-md-6">
              <label class="modal-label" for="quizSubject">Subject</label>
              <select class="field-control" id="quizSubject" name="classSubjectId" required ${subjectDisabled ? 'disabled' : ''}>
                ${quizSubjectOptions(selectedClassId, selectedSubjectId)}
              </select>
            </div>
            <div class="col-md-3">
              <label class="modal-label" for="quizDuration">Duration (minutes)</label>
              <input class="field-control" id="quizDuration" name="duration" type="number" min="1" max="240" required value="${existing.duration}" />
            </div>
            <div class="col-md-3">
              <label class="modal-label" for="quizMarks">Total marks</label>
              <input class="field-control" id="quizMarks" name="marks" type="number" min="0" max="200000" step="0.01" readonly value="${totalMarks}" />
              <small class="field-hint">Total is calculated from question points.</small>
            </div>
            <div class="col-md-3">
              <label class="modal-label" for="passingScore">Passing score (%)</label>
              <input class="field-control" id="passingScore" name="passingScore" type="number" min="0" max="100" required value="${Number(existing.passingScore) || 0}" />
            </div>
            <div class="col-md-3">
              <label class="modal-label" for="maxAttempts">Maximum attempts</label>
              <input class="field-control" id="maxAttempts" name="maxAttempts" type="number" min="1" max="5" required value="${Number(existing.maxAttempts) || 1}" />
            </div>
            <div class="col-md-6">
              <label class="modal-label" for="quizStart">Start date &amp; time</label>
              <input class="field-control" id="quizStart" name="start" type="datetime-local" value="${esc(existing.start)}" required />
            </div>
            <div class="col-md-6">
              <label class="modal-label" for="quizEnd">End date &amp; time</label>
              <input class="field-control" id="quizEnd" name="end" type="datetime-local" value="${esc(existing.end)}" required />
            </div>
            <div class="col-12">
              <label class="modal-label" for="quizDescription">Description</label>
              <textarea class="field-control" id="quizDescription" name="description" maxlength="500" placeholder="Add clear instructions for students.">${esc(existing.description || '')}</textarea>
            </div>
            <div class="col-md-6">
              <label class="modal-label" for="quizStatus">Status</label>
              <select class="field-control" id="quizStatus" name="status">
                <option ${existing.status === 'Draft' ? 'selected' : ''}>Draft</option>
                <option ${existing.status === 'Upcoming' ? 'selected' : ''}>Upcoming</option>
                <option ${existing.status === 'Available' ? 'selected' : ''}>Available</option>
              </select>
            </div>
            <div class="col-md-6 setting-row">
              <label for="shuffleQuestions"><strong>Shuffle question order</strong><small>Use a different question order for each attempt.</small></label>
              <input id="shuffleQuestions" name="shuffleQuestions" type="checkbox" class="switch" ${existing.shuffleQuestions ? 'checked' : ''} />
            </div>
          </div>
          <div class="dialog-footer" style="margin:16px -18px -17px">
            <button class="btn-secondary" type="button" data-page="quizzes">Cancel</button>
            <button class="btn-primary" type="submit"><i class="bi bi-check2"></i> Save quiz</button>
          </div>
        </div>
      </form>`;
  }

  function answerIsPresent(question, answer) {
    if (answer === null || answer === undefined) return false;
    const type = questionTypeOf(question);
    if (type === 'Multiple select') return Array.isArray(answer) && answer.length > 0;
    if (type === 'Fill in the blank' || type === 'Short answer') return typeof answer === 'string' && Boolean(answer.trim());
    if (type === 'Matching') return Array.isArray(answer) && answer.some((item) => item !== null && item !== undefined && item !== '');
    return Number.isInteger(Number(answer));
  }

  function normalizeAnswer(value) {
    return String(value ?? '').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  }

  function answerMatchesQuestion(question, answer) {
    if (!answerIsPresent(question, answer)) return false;
    const type = questionTypeOf(question);
    if (type === 'Multiple choice' || type === 'True / False') return Number(answer) === Number(question.answer);
    if (type === 'Multiple select') {
      if (!Array.isArray(answer) || !Array.isArray(question.answer)) return false;
      const selected = [...new Set(answer.map(Number))].sort((a, b) => a - b);
      const correct = [...new Set(question.answer.map(Number))].sort((a, b) => a - b);
      return selected.length === correct.length && selected.every((item, index) => item === correct[index]);
    }
    if (type === 'Fill in the blank' || type === 'Short answer') {
      const expected = (question.acceptedAnswers || []).map(normalizeAnswer);
      return expected.includes(normalizeAnswer(answer));
    }
    return type === 'Matching' && Array.isArray(question.pairs) && Array.isArray(answer) &&
      question.pairs.every((_, index) => Number(answer[index]) === index);
  }

  function updateExamProgress() {
    if (!exam) return;
    const answered = exam.questions.reduce((total, question, index) => total + Number(answerIsPresent(question, exam.answers[index])), 0);
    const remaining = exam.questions.length - answered;
    const progress = document.querySelector('.question-progress span');
    if (progress) progress.style.width = `${(answered / exam.questions.length) * 100}%`;
    const summary = document.querySelector('.exam-sidebar .panel-header p');
    if (summary) summary.textContent = `${answered} answered · ${remaining} remaining`;
    const count = document.querySelector('#examAnswerCount');
    if (count) count.textContent = `${answered} / ${exam.questions.length} answered`;
    exam.questions.forEach((question, index) => {
      const button = document.querySelector(`[data-action="go-question"][data-index="${index}"]`);
      if (!button) return;
      const isAnswered = answerIsPresent(question, exam.answers[index]);
      button.classList.toggle('answered', isAnswered);
      setLocalizedAttribute(button, 'aria-label', `Question ${index + 1}${isAnswered ? ', answered' : ', unanswered'}`);
    });
    translateTree(document.querySelector('.exam-sidebar'));
  }

  function updateExamAnswer(target) {
    if (!exam) return;
    const question = exam.questions[exam.index];
    const type = questionTypeOf(question);
    if (target.name === 'matchingAnswer') {
      if (!Array.isArray(exam.answers[exam.index])) exam.answers[exam.index] = Array(question.pairs.length).fill(null);
      exam.answers[exam.index][Number(target.dataset.pairIndex)] = target.value === '' ? null : Number(target.value);
      content.querySelectorAll('select[name="matchingAnswer"]').forEach((select, pairIndex) => {
        select.querySelectorAll('option[value]').forEach((option) => {
          const optionIndex = Number(option.value);
          option.disabled = option.value !== '' && exam.answers[exam.index].some((match, index) => index !== pairIndex && match === optionIndex);
        });
      });
    } else if (target.type === 'checkbox' && type === 'Multiple select') {
      exam.answers[exam.index] = Array.from(content.querySelectorAll('input[name="answer"]:checked'), (input) => Number(input.value)).sort((a, b) => a - b);
    } else if (target.type === 'radio') {
      exam.answers[exam.index] = Number(target.value);
    } else {
      exam.answers[exam.index] = target.value;
    }
    const option = target.closest('.answer-option');
    if (option) option.classList.toggle('selected', target.checked);
    updateExamProgress();
    queueAttemptSave();
  }

  function renderExam() {
    if (!exam) return;
    setExamPresentation(true);
    const quiz = state.quizzes.find((item) => item.id === exam.quizId);
    if (!quiz) return setPage('quizzes');
    const question = exam.questions[exam.index];
    const questionType = questionTypeOf(question);
    const currentAnswer = exam.answers[exam.index];
    const answered = exam.questions.reduce((total, item, index) => total + Number(answerIsPresent(item, exam.answers[index])), 0);
    const remaining = exam.questions.length - answered;
    let responseMarkup = '';

    if (questionType === 'Multiple choice' || questionType === 'True / False') {
      responseMarkup = (question.options || []).map((option, index) => {
        const selected = currentAnswer !== null && currentAnswer !== undefined && Number(currentAnswer) === index;
        return `<label class="answer-option${selected ? ' selected' : ''}"><input type="radio" name="answer" value="${index}" ${selected ? 'checked' : ''} /><span>${esc(option)}</span></label>`;
      }).join('');
    } else if (questionType === 'Multiple select') {
      const selected = Array.isArray(currentAnswer) ? currentAnswer.map(Number) : [];
      responseMarkup = (question.options || []).map((option, index) => `<label class="answer-option${selected.includes(index) ? ' selected' : ''}"><input type="checkbox" name="answer" value="${index}" ${selected.includes(index) ? 'checked' : ''} /><span>${esc(option)}</span></label>`).join('');
    } else if (questionType === 'Fill in the blank' || questionType === 'Short answer') {
      responseMarkup = `<label class="modal-label" for="examTextAnswer">${questionType === 'Fill in the blank' ? 'Your answer' : 'Your short answer'}</label>${questionType === 'Fill in the blank' ? `<input class="field-control exam-text-answer" id="examTextAnswer" name="answer" maxlength="250" value="${esc(currentAnswer || '')}" autocomplete="off" />` : `<textarea class="field-control exam-text-answer" id="examTextAnswer" name="answer" rows="3" maxlength="500">${esc(currentAnswer || '')}</textarea>`}`;
    } else {
      const selected = Array.isArray(currentAnswer) ? currentAnswer : [];
      const matchOrder = exam.matchOrders?.[exam.index] || (question.pairs || []).map((_, index) => index);
      responseMarkup = `<div class="matching-answer-list">${(question.pairs || []).map((pair, pairIndex) => {
        const selectedMatch = selected[pairIndex] === null || selected[pairIndex] === undefined || selected[pairIndex] === '' ? '' : String(selected[pairIndex]);
        const matchOptions = question.matchOptions || (question.pairs || []).map((item) => item.right);
        const options = matchOrder.map((choiceIndex) => {
          const choiceText = matchOptions[choiceIndex];
          const usedElsewhere = selected.some((match, index) => index !== pairIndex && match !== null && match !== undefined && match !== '' && Number(match) === choiceIndex);
          return `<option value="${choiceIndex}" ${selectedMatch === String(choiceIndex) ? 'selected' : ''} ${usedElsewhere ? 'disabled' : ''}>${esc(choiceText)}</option>`;
        }).join('');
        return `<div class="matching-answer-row"><span>${esc(pair.left)}</span><select class="field-control" name="matchingAnswer" data-pair-index="${pairIndex}" aria-label="Match for ${esc(pair.left)}"><option value="" ${selectedMatch === '' ? 'selected' : ''}>Choose a match</option>${options}</select></div>`;
      }).join('')}</div>`;
    }

    const grid = exam.questions.map((item, index) => {
      const isAnswered = answerIsPresent(item, exam.answers[index]);
      const classes = [index === exam.index ? 'current' : '', isAnswered ? 'answered' : '', exam.review.includes(index) ? 'review' : ''].filter(Boolean).join(' ');
      return `<button type="button" class="question-number ${classes}" data-action="go-question" data-index="${index}" aria-label="Question ${index + 1}${isAnswered ? ', answered' : ', unanswered'}">${index + 1}</button>`;
    }).join('');
    document.querySelector('#currentPageLabel').textContent = 'Take examination';
    content.innerHTML = `${heading('Examination in progress', 'Your answers are saved securely as you work.', '')}<div class="exam-shell notranslate" translate="no"><section class="panel"><header class="exam-header"><div><h1>${esc(quiz.title)}</h1><p>${esc(quiz.subject)} · ${esc(roles[role].name)}</p></div><div class="timer-box${exam.seconds <= 60 ? ' warning' : ''}" id="examTimer"><i class="bi bi-stopwatch"></i><span>${formatTimer(exam.seconds)}</span></div></header><div class="question-panel"><div class="question-topline"><span>Question ${exam.index + 1} of ${exam.questions.length}</span><span>${question.points || quiz.marks / exam.questions.length} mark${Number(question.points || quiz.marks / exam.questions.length) === 1 ? '' : 's'}</span></div><div class="question-progress"><span style="width:${(answered / exam.questions.length) * 100}%"></span></div><span class="question-kind">${esc(questionTypeLabel(questionType))}</span><h2>${esc(question.text)}</h2><div class="answer-list">${responseMarkup}</div><div class="exam-controls"><div><button class="btn-secondary" type="button" data-action="previous-question" ${exam.index === 0 ? 'disabled' : ''}><i class="bi bi-arrow-left"></i> Previous</button><button class="btn-secondary" type="button" data-action="toggle-review"><i class="bi ${exam.review.includes(exam.index) ? 'bi-bookmark-check-fill' : 'bi-bookmark'}"></i> ${exam.review.includes(exam.index) ? 'Marked for review' : 'Mark for review'}</button><button class="btn-secondary" type="button" data-action="next-question" ${exam.index === exam.questions.length - 1 ? 'disabled' : ''}>Next <i class="bi bi-arrow-right"></i></button></div><button class="btn-primary" type="button" data-action="submit-exam"><i class="bi bi-send"></i> Submit quiz</button></div></div></section><aside class="panel exam-sidebar"><header class="panel-header"><div><h2>Question navigator</h2><p>${answered} answered · ${remaining} remaining</p></div></header><div class="panel-body"><div class="question-grid">${grid}</div><div class="legend"><span><i class="current" style="background:#065f46"></i>Current question</span><span><i class="answered"></i>Answered</span><span><i class="review"></i>Marked for review</span><span><i></i>Unanswered</span></div><div style="margin-top:16px"><span class="badge-status" id="examAnswerCount">${answered} / ${exam.questions.length} answered</span></div></div></aside></div>`;
    const activityNotice = document.createElement('div');
    activityNotice.id = 'examActivityNotice';
    activityNotice.className = `exam-activity-notice${exam.violationCount ? ' has-violation' : ''}`;
    activityNotice.setAttribute('role', 'status');
    activityNotice.textContent = exam.monitorWarning || 'Tab changes, loss of browser focus, fullscreen exits, and copy/paste attempts in the exam may be recorded. Copy/paste blocking is a browser-level deterrent, not foolproof. These signals cannot detect other devices or prove AI use.';
    content.querySelector('.exam-shell')?.before(activityNotice);
    if (exam.durationMinutes !== exam.quizDurationMinutes) {
      const durationNotice = document.createElement('div');
      durationNotice.className = 'exam-duration-notice';
      durationNotice.setAttribute('role', 'status');
      durationNotice.textContent = currentLanguage === 'km'
        ? `ការកំណត់ប្រឡងបានកំណត់រយៈពេលនេះ ${exam.durationMinutes} នាទី ខណៈកម្រងសំណួរត្រូវបានកំណត់ ${exam.quizDurationMinutes} នាទី។`
        : `Exam security settings set this attempt to ${exam.durationMinutes} minutes; the quiz is configured for ${exam.quizDurationMinutes} minutes.`;
      activityNotice.before(durationNotice);
    }
    translateTree(document.body);
  }

  function setExamPresentation(active) {
    document.body.classList.toggle('exam-active', active);
    if (active) {
      content.setAttribute('translate', 'no');
      content.classList.add('notranslate');
      if (!document.querySelector('#examNoTranslate')) {
        const meta = document.createElement('meta');
        meta.id = 'examNoTranslate';
        meta.name = 'google';
        meta.content = 'notranslate';
        document.head.append(meta);
      }
    } else {
      content.removeAttribute('translate');
      content.classList.remove('notranslate');
      document.querySelector('#examNoTranslate')?.remove();
    }
  }

  function formatTimer(seconds) {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function answerResponse(question, answer) {
    const type = questionTypeOf(question);
    if (type === 'True / False') return Number(answer) === 0;
    if (type === 'Matching') {
      const matchOptions = question.matchOptions || (question.pairs || []).map((pair) => pair.right);
      return Array.isArray(answer)
        ? Object.fromEntries(answer.map((choiceIndex, index) => [
          index,
          choiceIndex === null || choiceIndex === undefined ? null : matchOptions[Number(choiceIndex)]
        ]))
        : {};
    }
    return answer;
  }

  function pendingExamResponses() {
    if (!exam) return [];
    return exam.questions.reduce((responses, question, index) => {
      if (!question.id) return responses;
      if (answerIsPresent(question, exam.answers[index])) {
        responses.push({ questionId: question.id, response: answerResponse(question, exam.answers[index]) });
      } else if (exam.savedAnswerIds?.has(question.id)) {
        responses.push({ questionId: question.id, clear: true });
      }
      return responses;
    }, []);
  }

  async function saveExamAnswers() {
    const savingExam = exam;
    if (!savingExam) return;
    const responses = pendingExamResponses();
    if (!responses.length) return;
    await window.SafeQuizApi.put(`/api/quizzes/attempts/${encodeURIComponent(savingExam.attemptId)}/answers`, { responses });
    responses.forEach((item) => {
      if (item.clear) savingExam.savedAnswerIds?.delete(item.questionId);
      else savingExam.savedAnswerIds?.add(item.questionId);
    });
  }

  function queueAttemptSave() {
    window.clearTimeout(answerSaveTimer);
    answerSaveTimer = window.setTimeout(() => {
      answerSavePromise = answerSavePromise
        .then(saveExamAnswers)
        .catch((error) => toast(error.message || 'An answer could not be saved.', true));
    }, 350);
  }

  async function flushAttemptAnswers() {
    window.clearTimeout(answerSaveTimer);
    await answerSavePromise;
    await saveExamAnswers();
  }

  function restoreExamAnswer(question, response) {
    const type = questionTypeOf(question);
    if (type === 'True / False') return response === null || response === undefined ? null : response === true || response === 'true' ? 0 : 1;
    if (type === 'Multiple choice') return response === null || response === undefined ? null : typeof response === 'number' ? response : question.options.indexOf(response);
    if (type === 'Multiple select') {
      return Array.isArray(response)
        ? response.map((value) => typeof value === 'number' ? value : question.options.indexOf(value)).filter((index) => index >= 0)
        : [];
    }
    if (type === 'Matching') {
      return question.pairs.map((_, index) => {
        const selected = response && response[index];
        return selected === null || selected === undefined
          ? null
          : (question.matchOptions || question.pairs.map((pair) => pair.right)).indexOf(selected);
      });
    }
    return typeof response === 'string' ? response : '';
  }

  function requestExamFullscreen() {
    if (document.fullscreenElement) return Promise.resolve(true);
    if (typeof document.documentElement.requestFullscreen !== 'function') return Promise.resolve(false);
    try {
      return document.documentElement.requestFullscreen()
        .then(() => Boolean(document.fullscreenElement))
        .catch(() => false);
    } catch {
      return Promise.resolve(false);
    }
  }

  async function startQuiz(id) {
    const quiz = state.quizzes.find((item) => item.id === id);
    const attemptsUsed = state.attemptCounts?.[id] ?? (state.completedIds.includes(id) ? 1 : 0);
    const fullscreenSubmitted = state.results.some((result) =>
      result.quizId === id && result.fullscreenExitSubmitted
    );
    const existingAttempt = state.results.find((result) => result.quizId === id && result.status === 'In progress');
    if (fullscreenSubmitted) {
      toast('This quiz was automatically submitted because fullscreen was exited. You cannot retake it.', true);
      return;
    }
    if (!quiz || (!existingAttempt && quiz.status !== 'Available') || !(quiz.questionCount || quiz.questions.length) ||
        (!existingAttempt && attemptsUsed >= (Number(quiz.maxAttempts) || 1))) {
      toast('This quiz is not available to start.', true);
      return;
    }
    if (role !== 'student') {
      toast('Only the student preview can start an examination.', true);
      return;
    }
    const confirmText = existingAttempt
      ? `Resume “${quiz.title}”? The original timer continues.`
      : `Start “${quiz.title}”? The timer begins immediately.`;
    if (!confirmAction(confirmText, `ចាប់ផ្តើម ឬបន្ត “${quiz.title}” ឬទេ? កម្មវិធីកំណត់ពេលនឹងបន្តដំណើរការ។`)) return;
    const fullscreenRequest = requestExamFullscreen();
    let fullscreenEnteredForStart = false;
    try {
      let settings;
      try {
        ({ settings } = await window.SafeQuizApi.get(`/api/exams/quizzes/${encodeURIComponent(id)}/settings`));
      } catch (error) {
        console.error('Could not load exam security settings:', error);
        throw new Error('Exam security settings could not be loaded, so the exam was not started.');
      }
      if (typeof settings?.fullscreenRequired !== 'boolean') {
        throw new Error('The exam security settings response did not include the fullscreen requirement.');
      }
      const fullscreenEntered = await fullscreenRequest;
      fullscreenEnteredForStart = fullscreenEntered;
      if (settings.fullscreenRequired && !fullscreenEntered) {
        toast('Fullscreen is required for this exam. Allow fullscreen in your browser and start again.', true);
        return;
      }
      if (!fullscreenEntered) {
        toast('Fullscreen could not be enabled. This exam allows you to continue, but browser activity monitoring is limited.', true);
      }

      let attemptDetails = existingAttempt
        ? await window.SafeQuizApi.get(`/api/quizzes/attempts/${encodeURIComponent(existingAttempt.id)}`)
        : null;
      let { quiz: details } = attemptDetails || await window.SafeQuizApi.get(`/api/quizzes/${encodeURIComponent(id)}`);
      let attempt;
      if (attemptDetails) {
        attempt = attemptDetails.attempt;
      } else {
        attempt = await window.SafeQuizApi.post(`/api/quizzes/${encodeURIComponent(id)}/attempts`, {});
        if (attempt.resumed) {
          attemptDetails = await window.SafeQuizApi.get(`/api/quizzes/attempts/${encodeURIComponent(attempt.attemptId)}`);
          details = attemptDetails.quiz;
        }
      }
      quiz.questions = details.questions.map(mapApiQuestion);
      quiz.questionCount = quiz.questions.length;
      quiz.duration = Number(details.durationMinutes);
      quiz.marks = quiz.questions.reduce((sum, question) => sum + Number(question.points || 1), 0);
      quiz.passingScore = Number(details.passingScore);
      quiz.maxAttempts = Number(details.maxAttempts);
      quiz.shuffleQuestions = Boolean(details.shuffleQuestions);

      const attemptId = attempt.attemptId || attempt.id;
      const { startedAt, durationMinutes } = attempt;
      if (!attemptId) throw new Error('The server did not return a valid quiz attempt ID.');
      const attemptDurationMinutes = Number(durationMinutes);
      const quizDurationMinutes = Number(details.durationMinutes);
      if (!Number.isInteger(attemptDurationMinutes) || attemptDurationMinutes < 1 ||
          !Number.isInteger(quizDurationMinutes) || quizDurationMinutes < 1) {
        throw new Error('The server returned an invalid exam duration.');
      }
      const questions = quiz.questions.slice();
      if (quiz.shuffleQuestions) {
        for (let index = questions.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [questions[index], questions[swapIndex]] = [questions[swapIndex], questions[index]];
        }
      }
      const matchOrders = questions.map((question) => {
        if (questionTypeOf(question) !== 'Matching') return null;
        const order = question.pairs.map((_, index) => index);
        for (let index = order.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
        }
        return order;
      });
      const startedAtMs = new Date(startedAt).getTime();
      const startTime = Number.isNaN(startedAtMs) ? Date.now() : startedAtMs;
      const durationDeadline = startTime + attemptDurationMinutes * 60000;
      const scheduledEnd = attempt.endAt ? new Date(attempt.endAt).getTime() : Number.POSITIVE_INFINITY;
      const deadline = Math.min(durationDeadline, Number.isNaN(scheduledEnd) ? Number.POSITIVE_INFINITY : scheduledEnd);
      const secondsRemaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      const savedAnswers = new Map((attemptDetails?.answers || []).map((item) => [item.questionId, item.response]));
      exam = {
        quizId: id,
        attemptId,
        questions,
        matchOrders,
        index: 0,
        answers: questions.map((question) => savedAnswers.has(question.id)
          ? restoreExamAnswer(question, savedAnswers.get(question.id))
          : null),
        savedAnswerIds: new Set(savedAnswers.keys()),
        review: [],
        seconds: secondsRemaining,
        startedAt: startTime,
        deadline,
        durationMinutes: attemptDurationMinutes,
        quizDurationMinutes,
        monitoringQueue: Promise.resolve(),
        violationCount: 0,
        focusTransition: null,
        fullscreenWasActive: Boolean(document.fullscreenElement),
        lastShortcutReportedAt: 0,
        monitorWarning: '',
        monitoringErrorShown: false
      };
      answerSavePromise = Promise.resolve();
      setPageDirect('exam');
      if (exam.seconds > 0) startExamTimer();
      else window.setTimeout(() => finishExam(true), 0);
    } catch (error) {
      const fullscreenEntered = fullscreenEnteredForStart || await fullscreenRequest;
      if (fullscreenEntered && !exam && document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch (exitError) {
          console.error('Could not exit fullscreen after the exam failed to start:', exitError);
        }
      }
      toast(error.message || 'Could not start this quiz.', true);
    }
  }

  function setPageDirect(nextPage) {
    page = nextPage;
    renderNav();
    document.querySelector('#currentPageLabel').textContent = 'Take examination';
    renderExam();
  }

  function startExamTimer() {
    window.clearInterval(timerInterval);
    timerInterval = window.setInterval(() => {
      if (!exam) return window.clearInterval(timerInterval);
      exam.seconds = Math.max(0, Math.ceil((exam.deadline - Date.now()) / 1000));
      const timer = document.querySelector('#examTimer');
      if (timer) {
        timer.querySelector('span').textContent = formatTimer(exam.seconds);
        timer.classList.toggle('warning', exam.seconds <= 60);
      }
      if (exam.seconds <= 0) finishExam(true);
    }, 1000);
  }

  function updateExamActivityNotice(activeExam) {
    if (exam !== activeExam) return;
    const notice = document.querySelector('#examActivityNotice');
    if (!notice) return;
    notice.classList.toggle('has-violation', Number(activeExam.violationCount) > 0);
    notice.textContent = activeExam.monitorWarning ||
      'Tab changes, loss of browser focus, fullscreen exits, and copy/paste attempts in the exam may be recorded. Copy/paste blocking is a browser-level deterrent, not foolproof. These signals cannot detect other devices or prove AI use.';
  }

  function completeAutoSubmittedExam(activeExam, result) {
    const quiz = state.quizzes.find((item) => item.id === activeExam.quizId);
    if (!quiz || !result) return;
    window.clearInterval(timerInterval);
    window.clearTimeout(answerSaveTimer);
    const scorePoints = Number(result.score) || 0;
    const total = Number(result.maximum) || 0;
    const score = total ? Math.round(scorePoints / total * 100) : 0;
    state.results.unshift({
      id: result.attemptId,
      quizId: quiz.id,
      title: quiz.title,
      subject: quiz.subject,
      date: new Date().toISOString().slice(0, 10),
      duration: formatDurationSeconds((Date.now() - activeExam.startedAt) / 1000, currentLanguage),
      score,
      scorePoints,
      total,
      correct: scorePoints,
      status: 'Auto submitted',
      fullscreenExitSubmitted: result.autoSubmitReason === 'fullscreen_exit'
    });
    state.attemptCounts[quiz.id] = (state.attemptCounts[quiz.id] || 0) + 1;
    if (result.autoSubmitReason === 'fullscreen_exit' ||
        state.attemptCounts[quiz.id] >= (Number(quiz.maxAttempts) || 1)) {
      state.completedIds.push(quiz.id);
    }
    exam = null;
    page = 'results';
    render();
    toast(result.autoSubmitReason === 'fullscreen_exit'
      ? 'The quiz was automatically submitted because fullscreen was exited. This quiz cannot be retaken.'
      : 'The quiz was automatically submitted after reaching the configured activity limit.', true);
  }

  function recordExamActivity(type, durationSeconds = 0, description = '') {
    const activeExam = exam;
    if (!activeExam) return;
    activeExam.monitoringQueue = activeExam.monitoringQueue.then(async () => {
      if (type === 'fullscreen_exit') {
        try {
          await flushAttemptAnswers();
        } catch (error) {
          console.error('Could not save the latest answers before fullscreen auto-submit:', error);
        }
      }
      const response = await window.SafeQuizApi.post(
        `/api/exams/attempts/${encodeURIComponent(activeExam.attemptId)}/events`,
        { type, durationSeconds, ...(description ? { description } : {}) }
      );
      if (exam !== activeExam) return;
      activeExam.violationCount = Number(response.violationCount) || 0;
      if (Number(response.warningLevel) > 0) {
        const limit = Number(response.maxViolations) || 0;
        const countLabel = limit ? `${activeExam.violationCount}/${limit}` : String(activeExam.violationCount);
        activeExam.monitorWarning = `${response.warningMessage || 'Browser activity was recorded.'} (${countLabel} incidents recorded.)`;
        updateExamActivityNotice(activeExam);
        toast(activeExam.monitorWarning, true);
      }
      if (response.autoSubmitted) {
        completeAutoSubmittedExam(activeExam, {
          ...response.result,
          autoSubmitReason: response.autoSubmitReason
        });
      }
    }).catch((error) => {
      if (exam !== activeExam) return;
      if (!activeExam.monitoringErrorShown) {
        activeExam.monitoringErrorShown = true;
        activeExam.monitorWarning = 'Activity monitoring could not report this browser event. Tell your teacher if this continues.';
        updateExamActivityNotice(activeExam);
      }
      console.error('Could not report exam activity:', error);
    });
  }

  function recordExamFocusLoss(kind) {
    if (!exam || exam.focusTransition) return;
    exam.focusTransition = { kind, startedAt: Date.now() };
    recordExamActivity(kind === 'tab' ? 'tab_hidden' : 'window_blur');
  }

  function recordExamFocusReturn() {
    if (!exam?.focusTransition) return;
    const transition = exam.focusTransition;
    exam.focusTransition = null;
    const durationSeconds = Math.max(0, Math.round((Date.now() - transition.startedAt) / 1000));
    recordExamActivity(transition.kind === 'tab' ? 'tab_visible' : 'window_focus', durationSeconds);
  }

  function blockExamClipboardAction(event) {
    if (!exam || !event.target.closest?.('.exam-shell')) return;
    event.preventDefault();
    event.stopPropagation();
    const isPaste = event.type === 'paste';
    const description = event.type === 'cut' ? 'A cut action was attempted in the exam UI.' : '';
    recordExamActivity(isPaste ? 'paste_attempt' : 'copy_attempt', 0, description);
  }

  async function finishExam(auto = false) {
    if (!exam) return;
    const quiz = state.quizzes.find((item) => item.id === exam.quizId);
    if (!quiz) return;
    if (!auto && !confirmAction('Submit this quiz now? You will not be able to change your answers.', 'ដាក់ស្នើកម្រងសំណួរឥឡូវនេះឬទេ? អ្នកនឹងមិនអាចកែប្រែចម្លើយបានទៀតទេ។')) return;
    window.clearInterval(timerInterval);
    try {
      try {
        await flushAttemptAnswers();
      } catch (error) {
        if (!/time limit has ended/i.test(error.message || '')) throw error;
      }
      const { attemptId, status, score: scorePoints, maximum } = await window.SafeQuizApi.post(`/api/quizzes/attempts/${encodeURIComponent(exam.attemptId)}/submit`, {});
      const score = maximum ? Math.round(Number(scorePoints) / Number(maximum) * 100) : 0;
    const passingScore = quiz.passingScore === undefined ? 50 : Number(quiz.passingScore);
      const result = {
        id: attemptId,
        quizId: quiz.id,
        title: quiz.title,
        subject: quiz.subject,
        date: new Date().toISOString().slice(0, 10),
        duration: formatDurationSeconds((Date.now() - exam.startedAt) / 1000, currentLanguage),
        score,
        scorePoints: Number(scorePoints),
        total: Number(maximum),
        correct: Number(scorePoints),
        status: status === 'expired' ? 'Expired' : score >= passingScore ? 'Passed' : 'Needs review'
      };
      state.results.unshift(result);
      state.attemptCounts[quiz.id] = (state.attemptCounts[quiz.id] || 0) + 1;
      if (state.attemptCounts[quiz.id] >= (Number(quiz.maxAttempts) || 1)) state.completedIds.push(quiz.id);
      exam = null;
      page = 'results';
      render();
      toast(auto ? 'Time is up. Your answers were submitted.' : 'Your quiz was submitted successfully.');
    } catch (error) {
      toast(error.message || 'Could not submit this quiz. Your saved answers are still available.', true);
      if (exam) {
        renderExam();
        if (!auto && exam.seconds > 0) startExamTimer();
      }
    }
  }

  function openDialog(title, eyebrow, fields, onSave, readOnly = false) {
    dialog.classList.remove('invitation-dialog');
    dialogBody.onclick = null;
    dialogFooter.onclick = null;
    document.querySelector('#dialogTitle').textContent = title;
    document.querySelector('#dialogEyebrow').textContent = eyebrow;
    dialogBody.innerHTML = fields.map((field) => {
      if (readOnly) return `<span class="modal-label">${esc(field.label)}</span><div class="field-control read-only-value">${esc(field.value || '—')}</div>`;
      const control = field.type === 'select'
        ? `<select class="field-control" id="field-${field.name}" name="${field.name}" ${field.required ? 'required' : ''}>${field.options.map((item) => {
          const value = typeof item === 'string' ? item : item.value;
          const label = typeof item === 'string' ? item : item.label;
          return `<option value="${esc(value)}" ${value === field.value ? 'selected' : ''}>${esc(label)}</option>`;
        }).join('')}</select>`
        : field.type === 'textarea'
          ? `<textarea class="field-control" id="field-${field.name}" name="${field.name}" rows="${field.rows || 4}" maxlength="${field.maxlength || 1000}" placeholder="${esc(field.placeholder || '')}" ${field.required ? 'required' : ''}>${esc(field.value || '')}</textarea>`
          : `<input class="field-control" id="field-${field.name}" name="${field.name}" type="${field.type || 'text'}" maxlength="${field.maxlength || 100}" value="${esc(field.value || '')}" placeholder="${esc(field.placeholder || '')}" ${field.required ? 'required' : ''} />`;
      return `<label class="modal-label" for="field-${field.name}">${esc(field.label)}</label>${control}`;
    }).join('');
    dialogFooter.innerHTML = readOnly
      ? '<button class="btn-primary" type="button" data-dialog-close>Close</button>'
      : '<button class="btn-secondary" type="button" data-dialog-close>Cancel</button><button class="btn-primary" type="submit"><i class="bi bi-check2"></i> Save changes</button>';
    dialogForm.onsubmit = readOnly ? (event) => event.preventDefault() : async (event) => {
      event.preventDefault();
      if (!dialogForm.reportValidity()) return;
      const values = Object.fromEntries(new FormData(dialogForm).entries());
      try {
        if (await onSave(values) === false) return;
        dialog.close();
      } catch (error) {
        toast(error.message || 'Could not save your changes.', true);
      }
    };
    dialog.showModal();
    translateTree(dialog);
  }

  function editUser(id) {
    const user = state.users.find((item) => item.id === id);
    if (!user) return;
    openDialog('Edit account', 'USER MANAGEMENT', [
      { name: 'name', label: 'Full name', value: user.name, required: true },
      { name: 'email', label: 'Email address', type: 'email', value: user.email, required: true },
      { name: 'role', label: 'Role', type: 'select', value: user.role, options: ['Student', 'Teacher'], required: true }
    ], async (values) => {
      const { user: updated } = await window.SafeQuizApi.patch(`/api/admin/users/${encodeURIComponent(id)}`, {
        ...values,
        role: values.role.toLowerCase()
      });
      Object.assign(user, mapApiUser(updated));
      render();
      toast('Account updated.');
    });
  }

  function addUser() {
    if (role === 'teacher') {
      const activeClasses = state.classes.filter((item) => item.status === 'Active');
      openDialog('Add student', 'STUDENT MANAGEMENT', [
        { name: 'name', label: 'Student full name', required: true, maxlength: 120, placeholder: 'Student full name' },
        { name: 'email', label: 'Student email address', type: 'email', required: true, maxlength: 254, placeholder: 'student@example.com' },
        {
          name: 'classId',
          label: 'Class',
          type: 'select',
          value: activeClasses[0]?.id || '',
          required: true,
          options: activeClasses.length
            ? activeClasses.map((item) => ({ value: item.id, label: item.name }))
            : [{ value: '', label: 'No active classes available' }]
        }
      ], async (values) => {
        if (!activeClasses.length) {
          toast('Create or join an active class before adding a student.', true);
          return false;
        }
        const selectedClass = activeClasses.find((item) => item.id === values.classId);
        if (!selectedClass) {
          toast('Choose an active class.', true);
          return false;
        }
        const response = await window.SafeQuizApi.post(`/api/classes/${encodeURIComponent(selectedClass.id)}/students`, {
          name: values.name,
          email: values.email
        });
        const { members } = await window.SafeQuizApi.get('/api/classes/members');
        state.users = members.map(mapApiUser);
        render();
        showStudentInvitation(response, values);
        return false;
      });
      return;
    }

    openDialog('Add user', 'USER MANAGEMENT', [
      { name: 'name', label: 'Full name', required: true },
      { name: 'email', label: 'Email address', type: 'email', required: true },
      { name: 'role', label: 'Role', type: 'select', value: page === 'teachers' ? 'Teacher' : 'Student', options: ['Student', 'Teacher'] },
      {
        name: 'className',
        label: 'Class assignment (required for students)',
        type: 'select',
        value: 'None',
        options: [{ value: 'None', label: 'No class' }, ...state.classes.map((item) => ({
          value: item.id,
          label: `${item.name} · ${item.subject}`
        }))]
      }
    ], async (values) => {
      const selectedClass = state.classes.find((item) => item.id === values.className);
      if (values.role === 'Student' && !selectedClass) {
        toast('Assign the student to an active class.', true);
        return false;
      }
      const { user, setupUrl } = await window.SafeQuizApi.post('/api/admin/users', {
        ...values,
        role: values.role.toLowerCase(),
        classId: selectedClass?.id || null
      });
      const account = mapApiUser(user);
      state.users.unshift(account);
      render();
      showSetupLink(setupUrl, values.role === 'Teacher' ? 'Teacher' : 'Account');
      return false;
    });
  }

  function addExistingMember() {
    openDialog('Add existing account to this school', 'SCHOOL MEMBERSHIP', [
      { name: 'email', label: 'Existing account email', type: 'email', required: true },
      { name: 'role', label: 'Role in this school', type: 'select', value: 'Student', options: ['Student', 'Teacher', 'Admin'], required: true }
    ], async (values) => {
      await window.SafeQuizApi.post('/api/admin/memberships', {
        email: values.email,
        role: values.role.toLowerCase()
      });
      const { users } = await window.SafeQuizApi.get('/api/admin/users');
      state.users = users.map(mapApiUser);
      render();
      toast('Account added to this school.');
    });
  }

  function showSetupLink(link, label) {
    document.querySelector('#dialogTitle').textContent = `${label} password setup`;
    document.querySelector('#dialogEyebrow').textContent = 'USER MANAGEMENT';
    dialogBody.innerHTML = `<label class="modal-label" for="teacherInviteLink">One-time password setup link</label><input class="field-control" id="teacherInviteLink" type="text" readonly value="${esc(link)}" /><p class="muted">Share this link with the account owner. It expires in 7 days and can only be used once. Configure email delivery for automatic invitations.</p>`;
    dialogFooter.innerHTML = '<button class="btn-secondary" type="button" data-copy-teacher-invite>Copy link</button><button class="btn-primary" type="button" data-dialog-close>Close</button>';
    dialogForm.onsubmit = (event) => event.preventDefault();
    dialogFooter.onclick = async (event) => {
      if (!event.target.closest('[data-copy-teacher-invite]')) return;
      const input = dialogBody.querySelector('#teacherInviteLink');
      input.select();
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        return toast('Could not access the clipboard. Select and copy the setup link.', true);
      }
      try {
        await navigator.clipboard.writeText(input.value);
        toast('Setup link copied.');
      } catch (error) {
        input.select();
        toast('Could not access the clipboard. Select and copy the setup link.', true);
      }
    };
    translateTree(dialog);
    if (!dialog.open) dialog.showModal();
  }

  async function sendTeacherSetupLink(id) {
    const user = state.users.find((item) => item.id === id && ['Teacher', 'Student'].includes(item.role));
    if (!user) return toast('Account not found.', true);
    try {
      const { setupUrl } = await window.SafeQuizApi.post(`/api/admin/users/${encodeURIComponent(id)}/setup-link`, {});
      showSetupLink(setupUrl, user.role);
    } catch (error) {
      toast(error.message || 'Could not create the password setup link.', true);
    }
  }

  function addClassSubjectAssignment(classId) {
    if (role !== 'admin') return toast('Only an administrator can assign class subjects.', true);
    const item = state.classes.find((entry) => entry.id === classId && entry.status === 'Active');
    if (!item) return toast('Active class not found.', true);
    const assignableTeachers = state.users.filter((user) =>
      user.role === 'Teacher' && ['Active', 'Pending setup'].includes(user.status)
    );
    if (!assignableTeachers.length) return toast('Create a teacher account before assigning a subject.', true);

    openDialog(`Assign a subject to ${item.name}`, 'CLASS SUBJECTS', [
      { name: 'subjectName', label: 'Subject name (reuse a name to assign another teacher)', maxlength: 120, required: true },
      {
        name: 'teacherId',
        label: 'Assigned teacher',
        type: 'select',
        value: '',
        required: true,
        options: [
          { value: '', label: 'Select a teacher' },
          ...assignableTeachers.map((teacher) => ({
            value: teacher.id,
            label: `${teacher.name} · ${teacher.status}`
          }))
        ]
      }
    ], async (values) => {
      await window.SafeQuizApi.post(`/api/admin/classes/${encodeURIComponent(classId)}/subjects`, {
        assignments: [{ subjectName: values.subjectName.trim(), teacherId: values.teacherId }]
      });
      const { classes } = await window.SafeQuizApi.get('/api/classes');
      state.classes = classes.map(mapApiClass);
      render();
      toast('Subject assignment saved.');
    });
  }

  function editClass(id) {
    const item = state.classes.find((entry) => entry.id === id);
    if (!item) return;
    openDialog('Edit class', 'CLASS MANAGEMENT', [
      { name: 'name', label: 'Class name', value: item.name, required: true },
      { name: 'year', label: 'Academic year', value: item.year, required: true }
    ], async (values) => {
      const { class: updated } = await window.SafeQuizApi.put(`/api/classes/${encodeURIComponent(id)}`, {
        name: values.name,
        academicYear: values.year
      });
      Object.assign(item, { name: updated.name, year: updated.academicYear });
      render();
      toast('Class updated.');
    });
  }

  function addClass() {
    const assignableTeachers = state.users.filter((user) =>
      user.role === 'Teacher' && ['Active', 'Pending setup'].includes(user.status)
    );
    openDialog('Create class', 'CLASS MANAGEMENT', [
      { name: 'name', label: 'Class name', required: true },
      { name: 'subject', label: 'Subject', required: true },
      ...(role === 'admin' ? [{
        name: 'teacher',
        label: 'Assigned teacher',
        type: 'select',
        value: '',
        required: true,
        options: [
          { value: '', label: assignableTeachers.length ? 'Select a teacher' : 'No eligible teachers available' },
          ...assignableTeachers.map((teacher) => ({
            value: teacher.id,
            label: `${teacher.name} · ${teacher.status}`
          }))
        ]
      }] : []),
      { name: 'year', label: 'Academic year', value: '2026-27', required: true }
    ], async (values) => {
      const teacher = role === 'admin'
        ? assignableTeachers.find((user) => user.id === values.teacher)
        : authenticatedAccount;
      if (!teacher) {
        toast(role === 'admin' ? 'Create a teacher account before creating a class.' : 'Choose an active or pending-setup teacher account.', true);
        return false;
      }
      const { class: created } = await window.SafeQuizApi.post('/api/classes', {
        name: values.name,
        subject: values.subject,
        academicYear: values.year,
        teacherId: teacher.id
      });
      state.classes.unshift(mapApiClass({
        ...created,
        student_count: 0,
        teachers: teacher.name,
        subjects: (created.subjects || []).map((subject) => ({
          ...subject,
          classId: created.id,
          teachers: [{ id: teacher.id, name: teacher.name, email: teacher.email, status: 'active' }]
        }))
      }));
      render();
      toast('Class created. Add your first student.');
      dialog.close();
      window.setTimeout(() => addStudentToClass(created.id), 0);
      return false;
    });
  }

  async function saveQuiz(event) {
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    if (new Date(values.end) <= new Date(values.start)) return toast('The end date must be after the start date.', true);
    const editId = form.dataset.editId;
    const current = editId ? state.quizzes.find((quiz) => quiz.id === editId) : null;
    const selectedClass = state.classes.find((item) => item.id === values.classId && item.status === 'Active');
    const selectedSubject = selectedClass?.subjects.find((item) => item.id === values.classSubjectId);
    if (!selectedSubject) return toast('Select a subject assigned to this class.', true);
    const updated = {
      ...(current || { teacher: roles[role].name, questions: [] }),
      title: values.title.trim(), subject: selectedSubject.subjectName,
      classId: selectedClass.id, classSubjectId: selectedSubject.id,
      className: selectedClass.name,
      duration: Number(values.duration), marks: current ? totalQuestionPoints(current.questions) : 0, start: values.start, end: values.end,
      description: values.description.trim(), status: values.status,
      passingScore: Number(values.passingScore), maxAttempts: Number(values.maxAttempts),
      shuffleQuestions: values.shuffleQuestions === 'on'
    };
    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    try {
      const payload = apiQuizPayload(updated);
      if (current) {
        await window.SafeQuizApi.put(`/api/quizzes/${encodeURIComponent(current.id)}`, payload);
        Object.assign(current, updated, { questionCount: updated.questions.length });
      } else {
        const created = await window.SafeQuizApi.post('/api/quizzes', payload);
        updated.id = created.id;
        updated.questionCount = Number(created.questionCount) || updated.questions.length;
        state.quizzes.unshift(updated);
      }
      setPage('quizzes');
      toast(current ? 'Quiz updated.' : 'Quiz created. Add questions from Question Bank when you are ready.');
    } catch (error) {
      submitButton.disabled = false;
      toast(error.message || 'Could not save this quiz.', true);
    }
  }

  function editQuiz(id) {
    renderQuizForm(id);
  }

  async function saveQuizToApi(quiz) {
    const payload = apiQuizPayload(quiz);
    await window.SafeQuizApi.put(`/api/quizzes/${encodeURIComponent(quiz.id)}`, payload);
    quiz.questionCount = quiz.questions.length;
    quiz.marks = totalQuestionPoints(payload.questions);
  }

  function downloadCsv(filename, rows) {
    if (!rows.length) return toast('There are no records to export.', true);
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = filename; link.click();
    URL.revokeObjectURL(url);
    toast('CSV export downloaded.');
  }

  function showResult(id) {
    const result = state.results.find((item) => item.id === id);
    if (!result) return toast('Result not found.', true);
    openDialog('Examination result', 'RESULT SUMMARY', [
      { name: 'quiz', label: 'Quiz', value: result.title },
      { name: 'score', label: 'Score', value: `${result.score}% · ${result.status}` },
      { name: 'correct', label: 'Points earned', value: `${result.correct} of ${result.total}` },
      { name: 'date', label: 'Examination date', value: result.date }
    ], () => {}, true);
    dialogFooter.innerHTML = '<button class="btn-primary" type="button" data-dialog-close>Done</button>';
  }

  async function deleteRecord(collection, id, label) {
    const translatedLabel = translatePhrase(label);
    if (!confirmAction(`Delete this ${label}? This action cannot be undone.`, `លុប ${translatedLabel} នេះឬទេ? សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយបានទេ។`)) return;
    try {
      if (collection === 'users') await window.SafeQuizApi.delete(`/api/admin/users/${encodeURIComponent(id)}`);
      else if (collection === 'classes') await window.SafeQuizApi.delete(`/api/classes/${encodeURIComponent(id)}`);
      else if (collection === 'quizzes') await window.SafeQuizApi.delete(`/api/quizzes/${encodeURIComponent(id)}`);
      else return toast('This record cannot be deleted from the server yet.', true);
      state[collection] = state[collection].filter((item) => item.id !== id);
      persist();
      render();
      toast(`${label[0].toUpperCase()}${label.slice(1)} deleted.`);
    } catch (error) {
      toast(error.message || `Could not delete the ${label}.`, true);
    }
  }

  function changeLanguage(language) {
    currentLanguage = language === 'km' ? 'km' : 'en';
    localStorage.setItem('safeQuizDemoLanguage', currentLanguage);
    document.documentElement.lang = currentLanguage;
    document.body.style.fontFamily = currentLanguage === 'km' ? '"Noto Sans Khmer", "Inter", system-ui, sans-serif' : '"Inter", "Noto Sans Khmer", system-ui, sans-serif';
    document.querySelector('#languageSelect').value = currentLanguage;
    const setting = document.querySelector('#settingsLanguage');
    if (setting) setting.value = currentLanguage;
    render();
    toast(currentLanguage === 'km' ? 'បានប្តូរភាសាទៅជាខ្មែរ។' : 'Language changed to English.');
  }

  function confirmAction(english, khmer) {
    return window.confirm(currentLanguage === 'km' ? khmer : english);
  }

  async function logout() {
    try {
      await window.SafeQuizApi.post('/api/auth/logout', {});
      window.location.assign('/auth/login.html');
    } catch (error) {
      toast(error.message || 'Could not sign out. Please try again.', true);
    }
  }

  function closeSidebar() {
    document.querySelector('#sidebar').classList.remove('is-open');
    document.querySelector('#sidebarBackdrop').classList.remove('is-open');
    document.querySelector('#sidebarToggle').setAttribute('aria-expanded', 'false');
  }

  navElement.addEventListener('click', (event) => {
    const button = event.target.closest('[data-page]');
    if (button) setPage(button.dataset.page);
  });

  content.addEventListener('click', (event) => {
    const pageButton = event.target.closest('[data-page]');
    if (pageButton) return setPage(pageButton.dataset.page);
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    const { action, id } = button.dataset;
    if (action === 'create-platform-school') return addPlatformSchool();
    if (action === 'rename-platform-school') return renamePlatformSchool(id);
    if (action === 'add-platform-admin') return addPlatformAdmin(id);
    if (action === 'remove-platform-admin') return removePlatformAdmin(button.dataset.schoolId, id);
    if (action === 'create-quiz') return setPage('create-quiz');
    if (action === 'start-quiz') return startQuiz(id);
    if (action === 'refresh-exam-monitor') return refreshExamMonitor();
    if (action === 'view-exam-activity') return viewExamActivity(id);
    if (action === 'manage-questions') {
      questionBankQuizId = id;
      return setPage('question-bank');
    }
    if (action === 'quiz-info') {
      const quiz = state.quizzes.find((item) => item.id === id);
      if (!quiz) return;
      return openDialog('Quiz details', 'ASSESSMENT', [
        { name: 'title', label: 'Quiz title', value: quiz.title },
        { name: 'subject', label: 'Subject', value: quiz.subject },
        { name: 'teacher', label: 'Teacher', value: quiz.teacher },
        { name: 'schedule', label: 'Schedule', value: `${formatDate(quiz.start)} – ${formatDate(quiz.end)}` },
        { name: 'details', label: 'Questions / duration', value: `${quiz.questionCount || quiz.questions.length} questions · ${quiz.duration} minutes` }
      ], () => {}, true);
    }
    if (action === 'edit-quiz') return editQuiz(id);
    if (action === 'duplicate-quiz') {
      const source = state.quizzes.find((quiz) => quiz.id === id);
      if (!source) return;
      const duplicate = { ...structuredClone(source), title: `${source.title} (copy)`, status: 'Draft' };
      return window.SafeQuizApi.post('/api/quizzes', apiQuizPayload(duplicate))
        .then((created) => {
          duplicate.id = created.id;
          duplicate.questionCount = Number(created.questionCount) || duplicate.questions.length;
          state.quizzes.unshift(duplicate);
          render();
          toast('Quiz duplicated as a draft.');
        })
        .catch((error) => toast(error.message || 'Could not duplicate this quiz.', true));
    }
    if (action === 'toggle-quiz') {
      const quiz = state.quizzes.find((item) => item.id === id);
      if (!quiz) return;
      const previousStatus = quiz.status;
      quiz.status = quiz.status === 'Available' ? 'Draft' : 'Available';
      return saveQuizToApi(quiz)
        .then(() => { render(); toast(`Quiz ${quiz.status === 'Available' ? 'published' : 'unpublished'}.`); })
        .catch((error) => {
          quiz.status = previousStatus;
          toast(error.message || 'Could not change the quiz status.', true);
        });
    }
    if (action === 'delete-quiz') return deleteRecord('quizzes', id, 'quiz');
    if (action === 'add-user') return addUser();
    if (action === 'invite-students') return inviteStudents();
    if (action === 'add-existing-member') return addExistingMember();
    if (action === 'teacher-invite') return sendTeacherSetupLink(id);
    if (action === 'edit-user') return editUser(id);
    if (action === 'toggle-user') {
      const user = state.users.find((item) => item.id === id);
      if (!user) return;
      const status = user.status === 'Active' ? 'inactive' : 'active';
      return window.SafeQuizApi.patch(`/api/admin/users/${encodeURIComponent(id)}/status`, { status })
        .then((response) => {
          user.status = displayStatus(response.status);
          render();
          toast(`Account ${user.status.toLowerCase()}.`);
        })
        .catch((error) => toast(error.message || 'Could not change account status.', true));
    }
    if (action === 'delete-user') return deleteRecord('users', id, 'user');
    if (action === 'add-class') return addClass();
    if (action === 'add-class-student') return addStudentToClass(id);
    if (action === 'invite-class-students') return inviteStudents(id);
    if (action === 'generate-class-code') return generateClassCode(id);
    if (action === 'copy-class-code') return copyClassCode(id);
    if (action === 'manage-class-subjects') return addClassSubjectAssignment(id);
    if (action === 'edit-class') return editClass(id);
    if (action === 'delete-class') return deleteRecord('classes', id, 'class');
    if (action === 'add-question') {
      if (!state.quizzes.some((quiz) => role !== 'teacher' || quiz.teacher === roles.teacher.name)) return toast('Create a quiz before adding questions.', true);
      return openQuestionDialog(null);
    }
    if (action === 'edit-question') return editQuestion(button.dataset.quizId, Number(button.dataset.index));
    if (action === 'delete-question') {
      const quiz = state.quizzes.find((item) => item.id === button.dataset.quizId);
      const questionIndex = Number(button.dataset.index);
      if (!quiz || !quiz.questions[questionIndex]) return toast('Question not found.', true);
      if (!confirmAction('Delete this question from the quiz?', 'លុបសំណួរនេះចេញពីកម្រងសំណួរឬទេ?')) return;
      const previousQuestions = structuredClone(quiz.questions);
      quiz.questions.splice(questionIndex, 1);
      return saveQuizToApi(quiz)
        .then(() => { renderQuestionBank(); toast('Question deleted.'); })
        .catch((error) => {
          quiz.questions = previousQuestions;
          renderQuestionBank();
          toast(error.message || 'Could not delete the question.', true);
        });
    }
    if (action === 'view-result') return showResult(id);
    if (action === 'export-results') return downloadCsv('safequiz-results.csv', [['Quiz', 'Subject', 'Date', 'Duration', 'Score', 'Correct', 'Total', 'Status'], ...state.results.map((item) => [item.title, item.subject, item.date, item.duration, `${item.score}%`, item.correct, item.total, item.status])]);
    if (action === 'export-activity') return downloadCsv('safequiz-activity.csv', [['User / record', 'Event', 'Date'], ...state.users.map((user) => [user.name, `${user.role} · ${user.status}`, 'Dec 15']), ...state.quizzes.map((quiz) => [quiz.title, `${quiz.subject} · ${quiz.status}`, formatDate(quiz.start)])]);
    if (action === 'print-report') return window.print();
    if (action === 'copy-account-id') {
      const accountId = currentRoleAccount()?.id || roles[role].accountId || '—';
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        return toast('Clipboard access is unavailable. Select and copy the account ID.', true);
      }
      navigator.clipboard.writeText(accountId)
        .then(() => toast('Account ID copied.'))
        .catch(() => toast('Could not copy the account ID.', true));
      return;
    }
    if (action === 'reset-data') {
      if (!confirmAction('Reset the browser-only notification preference? Server accounts, profile photos, classes, quizzes, and results will not be changed.', 'កំណត់ចំណូលចិត្តការជូនដំណឹងក្នុងកម្មវិធីរុករកឡើងវិញឬទេ? គណនី រូបថតប្រវត្តិរូប ថ្នាក់ កម្រងសំណួរ និងលទ្ធផលនៅលើម៉ាស៊ីនមេនឹងមិនផ្លាស់ប្តូរទេ។')) return;
      state.settings = structuredClone(seedState.settings);
      persist();
      render();
      return toast('Browser-only notification preference reset. Server data was not changed.');
    }
    if (action === 'edit-profile') {
      const account = currentRoleAccount();
      const profile = role === 'student' ? state.profile : {
        name: account?.name || roles[role].name,
        email: account?.email || `${roles[role].name.toLowerCase().replace(' ', '.')}@school.edu`
      };
      return openDialog('Edit profile', 'MY PROFILE', [
        { name: 'name', label: 'Full name', value: profile.name, required: true },
        { name: 'email', label: 'Email address', type: 'email', value: profile.email, required: true }
      ], async (values) => {
        const { user } = await window.SafeQuizApi.patch('/api/auth/profile', values);
        const avatar = authenticatedAccount?.avatar;
        authenticatedAccount = mapApiUser(user, true);
        authenticatedAccount.avatar = avatar;
        if (role === 'student') {
          Object.assign(state.profile, { name: user.name, email: user.email });
        }
        if (account) Object.assign(account, { name: user.name, email: user.email });
        roles[role].name = user.name;
        roles[role].initials = initials(user.name);
        persist();
        render();
        toast('Profile updated.');
      });
    }
    if (action === 'change-password') return openDialog('Change password', 'ACCOUNT SECURITY', [
      { name: 'current', label: 'Current password', type: 'password', required: true },
      { name: 'next', label: 'New password (minimum 8 characters)', type: 'password', required: true },
      { name: 'confirm', label: 'Confirm new password', type: 'password', required: true }
    ], async (values) => {
      if (values.next.length < 8) { toast('Use at least 8 characters for the new password.', true); return false; }
      if (values.next !== values.confirm) { toast('The new passwords do not match.', true); return false; }
      await window.SafeQuizApi.post('/api/auth/change-password', {
        currentPassword: values.current,
        newPassword: values.next
      });
      toast('Password changed successfully.');
    });
    if (action === 'submit-exam') return finishExam(false);
    if (action === 'previous-question') { if (exam && exam.index > 0) exam.index -= 1; return renderExam(); }
    if (action === 'next-question') { if (exam && exam.index < exam.answers.length - 1) exam.index += 1; return renderExam(); }
    if (action === 'go-question') { if (exam) exam.index = Number(button.dataset.index); return renderExam(); }
    if (action === 'toggle-review') {
      if (!exam) return;
      if (exam.review.includes(exam.index)) exam.review = exam.review.filter((index) => index !== exam.index);
      else exam.review.push(exam.index);
      return renderExam();
    }
    if (action === 'page-prev') { currentPage = Math.max(1, currentPage - 1); return drawRows(tableRows); }
    if (action === 'page-next') { currentPage += 1; return drawRows(tableRows); }
    if (action === 'page-number') { currentPage = Number(button.dataset.pageNumber); return drawRows(tableRows); }
    if (action === 'question-preview') return previewQuestion(button.dataset.quizId, Number(button.dataset.index));
    if (action === 'add-notification') return openDialog('New announcement', 'NOTIFICATIONS', [
      { name: 'title', label: 'Announcement title', required: true },
      { name: 'body', label: 'Message', type: 'textarea', rows: 5, maxlength: 10000, required: true }
    ], async (values) => {
      await window.SafeQuizApi.post('/api/announcements', values);
      await refreshNotifications();
      render();
      toast('Announcement published to your school.');
    });
  });

  content.addEventListener('input', (event) => {
    if (event.target.id === 'quizSearch') { searchTerm = event.target.value; drawQuizCards(); }
    if (event.target.id === 'tableSearch') { searchTerm = event.target.value; currentPage = 1; drawRows(tableRows); }
    if (exam && event.target.name === 'answer') updateExamAnswer(event.target);
  });

  document.addEventListener('error', (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.classList.contains('avatar-image')) return;
    image.replaceWith(document.createTextNode(image.dataset.fallback || ''));
  }, true);

  content.addEventListener('change', (event) => {
    if (event.target.id === 'quizClass') updateQuizSubjectOptions(event.target.value);
    if (event.target.id === 'questionBankQuizFilter') {
      questionBankQuizId = event.target.value;
      currentPage = 1;
      return renderQuestionBank();
    }
    if (exam && event.target.name === 'matchingAnswer') updateExamAnswer(event.target);
    if (event.target.id === 'subjectFilter' || event.target.id === 'statusFilter' || event.target.id === 'dateSort') drawQuizCards();
    if (event.target.id === 'roleFilter') {
      const selected = event.target.value.toLowerCase();
      const rows = baseTableRows.filter((row) => selected === 'all' || row.search.toLowerCase().includes(selected));
      currentPage = 1;
      drawRows(rows);
    }
    if (event.target.id === 'darkSetting') toggleTheme(event.target.checked);
    if (event.target.id === 'notificationsSetting') {
      state.settings.notifications = event.target.checked; persist();
      toast(event.target.checked ? 'Assessment notifications enabled.' : 'Assessment notifications disabled.');
    }
    if (event.target.id === 'settingsLanguage') {
      document.querySelector('#languageSelect').value = event.target.value;
      localStorage.setItem('safeQuizDemoLanguage', event.target.value);
      changeLanguage(event.target.value);
    }
    if (event.target.id === 'avatarUpload') {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return toast('Choose a PNG, JPEG, or WebP image.', true);
      if (file.size > 512 * 1024) return toast('Choose an image smaller than 512 KB.', true);
      if (!authenticatedAccount) return toast('Sign in to save your profile photo.', true);
      const reader = new FileReader();
      reader.addEventListener('load', async () => {
        try {
          const { avatar } = await window.SafeQuizApi.post('/api/auth/profile-photo', { photo: String(reader.result) });
          authenticatedAccount.avatar = avatar;
          render();
          toast('Profile photo saved to your account.');
        } catch (error) {
          toast(error.message || 'The profile photo could not be saved.', true);
        }
      });
      reader.addEventListener('error', () => toast('The image could not be read.', true));
      reader.readAsDataURL(file);
    }
  });

  content.addEventListener('submit', (event) => {
    if (event.target.id === 'quizForm') saveQuiz(event);
  });

  function toggleTheme(force) {
    document.body.classList.toggle('dark-mode', Boolean(force));
    document.documentElement.dataset.theme = force ? 'dark' : 'light';
    localStorage.setItem('safe-online-theme', force ? 'dark' : 'light');
    localStorage.setItem('safeQuizDemoDark', String(Boolean(force)));
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute('content', force ? '#0f172a' : '#f5f8f6');
    const button = document.querySelector('#themeToggle');
    button.innerHTML = `<i class="bi ${force ? 'bi-sun' : 'bi-moon'}"></i>`;
    setLocalizedAttribute(button, 'aria-label', force ? 'Switch to light mode' : 'Switch to dark mode');
    render();
  }

  document.querySelector('#sidebarToggle').addEventListener('click', () => {
    document.querySelector('#sidebar').classList.add('is-open');
    document.querySelector('#sidebarBackdrop').classList.add('is-open');
    document.querySelector('#sidebarToggle').setAttribute('aria-expanded', 'true');
  });
  document.querySelector('#sidebarBackdrop').addEventListener('click', closeSidebar);
  document.querySelector('#globalSearch').addEventListener('input', (event) => {
    const query = event.target.value.trim().toLowerCase();
    const results = document.querySelector('#globalSearchResults');
    if (query.length < 2) {
      results.hidden = true;
      results.innerHTML = '';
      return;
    }
    const matches = findGlobalMatches(query);
    results.innerHTML = matches.length ? matches.map((item) => `<button type="button" data-global-page="${item.page}" data-global-type="${item.type}" data-global-query="${esc(event.target.value.trim())}"><i class="bi ${item.icon}"></i><span><strong>${esc(item.title)}</strong><small> · ${esc(item.subtitle)}</small></span></button>`).join('') : '<div class="empty-state" style="padding:18px"><strong>No matches</strong><p>Try a different search.</p></div>';
    results.hidden = false;
    translateTree(results);
  });
  document.querySelector('#globalSearchResults').addEventListener('click', (event) => {
    const result = event.target.closest('[data-global-page]');
    if (!result) return;
    const targetPage = result.dataset.globalPage;
    const query = result.dataset.globalQuery;
    setPage(targetPage);
    if (result.dataset.globalType === 'quiz') {
      const input = document.querySelector('#quizSearch');
      if (input) { input.value = query; drawQuizCards(); }
    } else if (['user', 'class', 'result'].includes(result.dataset.globalType)) {
      const input = document.querySelector('#tableSearch');
      if (input) { input.value = query; drawRows(tableRows); }
    }
    document.querySelector('#globalSearch').value = '';
    document.querySelector('#globalSearchResults').hidden = true;
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.global-search-wrap')) document.querySelector('#globalSearchResults').hidden = true;
  });
  document.querySelector('#themeToggle').addEventListener('click', () => toggleTheme(!document.body.classList.contains('dark-mode')));
  document.querySelector('#languageSelect').addEventListener('change', (event) => {
    localStorage.setItem('safeQuizDemoLanguage', event.target.value);
    const setting = document.querySelector('#settingsLanguage');
    if (setting) setting.value = event.target.value;
    changeLanguage(event.target.value);
  });
  document.querySelector('#profileMenuButton').addEventListener('click', () => {
    const menu = document.querySelector('#profileMenu');
    menu.hidden = !menu.hidden;
    document.querySelector('#profileMenuButton').setAttribute('aria-expanded', String(!menu.hidden));
  });
  document.querySelector('#notificationButton').addEventListener('click', () => {
    const menu = document.querySelector('#notificationMenu');
    menu.hidden = !menu.hidden;
    document.querySelector('#notificationButton').setAttribute('aria-expanded', String(!menu.hidden));
  });
  document.querySelector('#notificationMenu').addEventListener('click', async (event) => {
    const markRead = event.target.closest('[data-action="mark-notifications-read"]');
    if (markRead) {
      try {
        await window.SafeQuizApi.post('/api/notifications/read', {});
        state.notifications.forEach((item) => { item.read = true; });
        renderNotificationMenu();
        if (page === 'notifications') renderNotifications();
      } catch (error) {
        toast(error.message || 'Notifications could not be marked as read.', true);
      }
      return;
    }
    const button = event.target.closest('[data-page]');
    if (button) setPage(button.dataset.page);
  });
  document.querySelector('#profileMenu').addEventListener('click', (event) => {
    const button = event.target.closest('[data-page], #menuLogout');
    if (!button) return;
    if (button.id === 'menuLogout') return logout();
    setPage(button.dataset.page);
  });
  document.querySelector('#logoutButton').addEventListener('click', () => {
    if (!confirmAction('Sign out and return to the sign-in page?', 'ចាកចេញ និងត្រឡប់ទៅទំព័រចូលឬទេ?')) return;
    logout();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-dialog-close]')) dialog.close();
  });
  document.addEventListener('visibilitychange', () => {
    if (!exam) return;
    if (document.hidden) recordExamFocusLoss('tab');
    else recordExamFocusReturn();
  });
  window.addEventListener('blur', () => {
    if (exam && !document.hidden) recordExamFocusLoss('window');
  });
  window.addEventListener('focus', () => {
    if (exam && !document.hidden) recordExamFocusReturn();
  });
  document.addEventListener('fullscreenchange', () => {
    if (!exam) return;
    if (document.fullscreenElement) {
      exam.fullscreenWasActive = true;
    } else if (exam.fullscreenWasActive) {
      exam.fullscreenWasActive = false;
      recordExamActivity('fullscreen_exit');
    }
  });
  ['copy', 'cut', 'paste'].forEach((type) =>
    content.addEventListener(type, blockExamClipboardAction, true)
  );
  ['contextmenu', 'selectstart'].forEach((type) => content.addEventListener(type, (event) => {
    if (!exam || !event.target.closest?.('.exam-shell')) return;
    event.preventDefault();
  }, true));
  window.addEventListener('keydown', (event) => {
    if (!exam) return;
    const key = event.key.toLowerCase();
    const modifierKey = event.ctrlKey || event.metaKey;
    const pasteShortcut = (modifierKey && key === 'v') || (event.shiftKey && key === 'insert');
    const copyShortcut = (modifierKey && ['c', 'x'].includes(key)) || (modifierKey && key === 'insert');
    if (pasteShortcut || copyShortcut) {
      event.preventDefault();
      event.stopPropagation();
      if (Date.now() - exam.lastShortcutReportedAt >= 1000) {
        exam.lastShortcutReportedAt = Date.now();
        recordExamActivity(pasteShortcut ? 'paste_attempt' : 'copy_attempt');
      }
      return;
    }
    const browserShortcut = key === 'f12' ||
      (modifierKey && ['p', 's', 'u'].includes(key)) ||
      (modifierKey && event.shiftKey && ['i', 'j', 'c'].includes(key));
    if (!browserShortcut) return;
    event.preventDefault();
    event.stopPropagation();
    if (Date.now() - exam.lastShortcutReportedAt < 1000) return;
    exam.lastShortcutReportedAt = Date.now();
    recordExamActivity('shortcut_attempt');
  });
  const sharedTheme = localStorage.getItem('safe-online-theme');
  const shouldUseDarkTheme = sharedTheme ? sharedTheme === 'dark' : localStorage.getItem('safeQuizDemoDark') === 'true';
  toggleTheme(shouldUseDarkTheme);
  window.addEventListener('storage', (event) => {
    if (event.key !== 'safe-online-theme') return;
    toggleTheme(event.newValue === 'dark');
  });
  document.querySelector('#languageSelect').value = currentLanguage;
  document.documentElement.lang = currentLanguage;
  document.body.style.fontFamily = currentLanguage === 'km' ? '"Noto Sans Khmer", "Inter", system-ui, sans-serif' : '"Inter", "Noto Sans Khmer", system-ui, sans-serif';

  async function refreshNotifications() {
    const { notifications } = await window.SafeQuizApi.get('/api/notifications');
    state.notifications = notifications.map((item) => ({
      id: item.id,
      type: item.type,
      title: item.title,
      body: item.body,
      date: formatDate(item.created_at),
      read: Boolean(item.read_at)
    }));
    renderNotificationMenu();
    if (page === 'notifications') renderNotifications();
  }

  async function bootstrapDashboard() {
    content.innerHTML = '<div class="empty-state" role="status"><i class="bi bi-arrow-repeat" aria-hidden="true"></i><strong>Loading your dashboard</strong></div>';
    try {
      const { user } = await window.SafeQuizApi.get('/api/auth/me');
      if (user.role !== role) {
        const destinations = {
          student: '/dashboard.html',
          teacher: '/teacher-dashboard.html',
          admin: '/admin-dashboard.html',
          platform_admin: '/platform-dashboard.html'
        };
        window.location.assign(destinations[user.role] || '/auth/login.html');
        return;
      }

      if (role === 'platform_admin') {
        authenticatedAccount = mapApiUser(user, true);
        roles[role].accountId = user.id;
        roles[role].name = user.name;
        roles[role].initials = initials(user.name);
        await loadPlatformSchools();
        render();
        return;
      }

      authenticatedAccount = mapApiUser(user, true);
      roles[role].accountId = user.id;
      roles[role].name = user.name;
      roles[role].initials = initials(user.name);
      if (role === 'student') {
        state.profile.name = user.name;
        state.profile.email = user.email;
        state.profile.studentId = user.id;
      } else if (!state.users.some((item) => item.id === user.id)) {
        state.users.unshift(mapApiUser(user));
      }

      if (role === 'admin') {
        const { users } = await window.SafeQuizApi.get('/api/admin/users');
        state.users = users.map(mapApiUser);
      } else {
        const { members } = await window.SafeQuizApi.get('/api/classes/members');
        state.users = members.map(mapApiUser);
      }
      const { classes } = await window.SafeQuizApi.get('/api/classes');
      state.classes = classes.map(mapApiClass);
      if (role === 'student') state.profile.className = state.classes[0]?.name || '—';
      const { quizzes } = await window.SafeQuizApi.get(`/api/quizzes${role === 'student' ? '' : '?includeQuestions=1'}`);
      state.quizzes = quizzes.map(mapApiQuiz);
      const { results } = await window.SafeQuizApi.get('/api/quizzes/results');
      await refreshNotifications();
      state.results = results.map((result) => {
        const scorePoints = Number(result.score) || 0;
        const maxScore = Number(result.max_score) || 0;
        const quiz = state.quizzes.find((item) => item.id === result.quiz_id);
        const score = maxScore ? Math.round(scorePoints / maxScore * 100) : 0;
        return {
          id: result.id,
          quizId: result.quiz_id,
          title: result.title,
          subject: result.subject,
          student: result.student_name,
          studentId: result.student_id,
          studentEmail: result.student_email,
          date: String(result.submitted_at || result.started_at || '').slice(0, 10),
          duration: result.duration_seconds !== undefined && result.duration_seconds !== null
            ? formatDurationSeconds(result.duration_seconds, currentLanguage)
            : result.submitted_at && result.started_at
              ? formatDurationSeconds((new Date(result.submitted_at) - new Date(result.started_at)) / 1000, currentLanguage)
              : '—',
          score,
          scorePoints,
          total: maxScore,
          correct: scorePoints,
          fullscreenExitSubmitted: Boolean(result.fullscreen_exit_submitted),
          status: result.exam_session_status === 'auto_submitted'
            ? 'Auto submitted'
            : result.status === 'submitted'
              ? (score >= (quiz?.passingScore ?? 50) ? 'Passed' : 'Needs review')
              : result.status === 'expired' ? 'Expired' : 'In progress'
        };
      });
      state.attemptCounts = state.results.reduce((counts, result) => {
        counts[result.quizId] = (counts[result.quizId] || 0) + 1;
        return counts;
      }, {});
      state.completedIds = [...new Set(state.results.filter((result) =>
        ['Passed', 'Needs review', 'Expired'].includes(result.status) || result.fullscreenExitSubmitted
      ).map((result) => result.quizId))];
      render();
      if (notificationRefreshTimer) window.clearInterval(notificationRefreshTimer);
      notificationRefreshTimer = window.setInterval(async () => {
        try {
          await refreshNotifications();
        } catch (error) {
          console.error('Could not refresh notifications:', error);
        }
      }, 30000);
    } catch (error) {
      if (error.status === 401) {
        window.location.assign('/auth/login.html');
        return;
      }
      content.innerHTML = `<div class="empty-state" role="alert"><i class="bi bi-exclamation-triangle" aria-hidden="true"></i><strong>Live dashboard data could not be loaded</strong><p>${esc(error.message || 'Check your connection and try again.')}</p><button class="btn-primary" id="retryDashboardButton" type="button">Try again</button></div>`;
      content.querySelector('#retryDashboardButton').addEventListener('click', bootstrapDashboard, { once: true });
    }
  }

  bootstrapDashboard();
})();
