'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type Lang = 'bn' | 'en';

const dict = {
  // Navbar / brand
  brand: { bn: 'পাঠশালা', en: 'Pathshala' },
  brandSub: { bn: 'নিজস্ব লাইব্রেরি', en: 'Private Library' },
  navDashboard: { bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
  navBooks: { bn: 'বইয়ের তালিকা', en: 'Books' },
  navMembers: { bn: 'সদস্য', en: 'Members' },
  navLoans: { bn: 'বই বিতরণ', en: 'Circulation' },
  footer: { bn: 'পাঠশালা — নিজস্ব লাইব্রেরি ব্যবস্থাপনা', en: 'Pathshala — Private Library Management' },

  // Common
  add: { bn: 'যোগ করুন', en: 'Add' },
  edit: { bn: 'সম্পাদনা', en: 'Edit' },
  save: { bn: 'সংরক্ষণ করুন', en: 'Save' },
  update: { bn: 'হালনাগাদ করুন', en: 'Update' },
  cancel: { bn: 'বাতিল', en: 'Cancel' },
  delete: { bn: 'মুছে ফেলুন', en: 'Delete' },
  back: { bn: 'পেছনে', en: 'Back' },
  change: { bn: 'পরিবর্তন', en: 'Change' },
  viewAll: { bn: 'সব দেখুন', en: 'View all' },

  // Dashboard
  welcome: { bn: 'স্বাগতম', en: 'Welcome' },
  welcomeTitle: { bn: 'পাঠশালা লাইব্রেরিতে', en: 'to Pathshala Library' },
  welcomeText: {
    bn: 'আপনার বাংলা বইয়ের সংগ্রহ, সদস্য ও বই বিতরণ এক জায়গা থেকে সহজে ব্যবস্থাপনা করুন।',
    en: 'Manage your Bengali book collection, members and lending from one place.',
  },
  statTotalTitles: { bn: 'মোট বইয়ের শিরোনাম', en: 'Total titles' },
  statTotalCopies: { bn: 'মোট কপি', en: 'Total copies' },
  statMembers: { bn: 'মোট সদস্য', en: 'Total members' },
  statActive: { bn: 'সক্রিয়', en: 'Active' },
  statIssued: { bn: 'বিতরণকৃত বই', en: 'Books issued' },
  statOnShelf: { bn: 'তাকে আছে', en: 'On shelf' },
  statOverdue: { bn: 'সময়োত্তীর্ণ বই', en: 'Overdue books' },
  statNeedReturn: { bn: 'ফেরত প্রয়োজন', en: 'Needs return' },
  recentIssued: { bn: 'সম্প্রতি ইস্যুকৃত বই', en: 'Recently issued books' },
  newBooks: { bn: 'নতুন সংযোজন — বই', en: 'Recent additions — books' },
  noLoansYet: { bn: 'এখনো কোনো বই ইস্যু করা হয়নি', en: 'No books issued yet' },
  noBooks: { bn: 'কোনো বই নেই', en: 'No books yet' },
  addFirstBook: { bn: 'প্রথম বই যোগ করুন', en: 'Add the first book' },
  issueNow: { bn: 'বই ইস্যু করুন', en: 'Issue a book' },
  unknownBook: { bn: 'অজানা বই', en: 'Unknown book' },
  returnBy: { bn: 'ফেরত', en: 'Return by' },
  overdue: { bn: 'সময়োত্তীর্ণ', en: 'Overdue' },
  copiesAvail: { bn: 'কপি আছে', en: 'copies in' },
  allOut: { bn: 'সম্পূর্ণ ধারে আছে', en: 'All copies out' },
  allOutShort: { bn: 'সম্পূর্ণ ধারে', en: 'All out' },

  // Books page
  booksTitle: { bn: 'বইয়ের তালিকা', en: 'Book Collection' },
  titlesCount: { bn: 'টি শিরোনাম', en: 'titles' },
  addBook: { bn: 'নতুন বই যোগ করুন', en: 'Add new book' },
  searchBooks: { bn: 'বই বা লেখকের নাম খুনুন…', en: 'Search books or authors…' },
  allCategories: { bn: 'সব বিভাগ', en: 'All categories' },
  category: { bn: 'বিভাগ', en: 'Category' },
  shelf: { bn: 'তাক', en: 'Shelf' },
  bookTitle: { bn: 'বইয়ের নাম', en: 'Book title' },
  author: { bn: 'লেখক', en: 'Author' },
  totalCopies: { bn: 'মোট কপি', en: 'Total copies' },
  pubYear: { bn: 'প্রকাশনার সাল', en: 'Published year' },
  coverColor: { bn: 'প্রচ্ছদের রং', en: 'Cover colour' },
  description: { bn: 'সংক্ষিপ্ত বিবরণ', en: 'Description' },
  editBook: { bn: 'বইয়ের তথ্য সম্পাদনা', en: 'Edit book details' },
  addBookTitle: { bn: 'নতুন বই যোগ করুন', en: 'Add a new book' },
  fillBookDetails: { bn: 'বইয়ের বিবরণ পূরণ করুন', en: 'Fill in the book details' },
  noBooksFound: { bn: 'কোনো বই পাওয়া যায়নি', en: 'No books found' },
  deleteBookQ: { bn: 'বইটি মুছে ফেলবেন?', en: 'Delete this book?' },
  deleteBookWarn: { bn: 'এই বইটি স্থায়ীভাবে মুছে যাবে।', en: 'This book will be permanently deleted.' },
  errTitleAuthor: { bn: 'বইয়ের নাম ও লেখকের নাম দিন', en: 'Enter the book title and author' },
  errSave: { bn: 'সংরক্ষণ করা যায়নি', en: 'Could not save' },
  errLoad: { bn: 'তথ্য লোড করা যায়নি', en: 'Could not load data' },
  errDelete: { bn: 'মুছে ফেলা যায়নি', en: 'Could not delete' },
  okBookAdded: { bn: 'নতুন বই যোগ হয়েছে', en: 'New book added' },
  okBookUpdated: { bn: 'বইয়ের তথ্য হালনাগাদ হয়েছে', en: 'Book details updated' },
  okBookDeleted: { bn: 'বইটি মুছে ফেলা হয়েছে', en: 'Book deleted' },
  errBookOnLoan: {
    bn: 'এই বই এখন ধারে আছে, ফেরত আসার আগে মুছে ফেলা যাবে না',
    en: 'This book is on loan and cannot be deleted until returned',
  },
  issue: { bn: 'ইস্যু করুন', en: 'Issue' },

  // Issue flow
  issueTitle: { bn: 'বই ইস্যু করুন', en: 'Issue a book' },
  issuePickMember: { bn: 'কোন সদস্যকে দেওয়া হবে?', en: 'Who will receive the book?' },
  issueDays: { bn: 'ফেরতের সময়', en: 'Return within' },
  days: { bn: 'দিন', en: 'days' },
  issueNoMembers: {
    bn: 'কোনো সক্রিয় সদস্য নেই। আগে সদস্য যোগ করুন।',
    en: 'No active members. Add a member first.',
  },
  searchMember: { bn: 'সদস্যের নাম খুনুন…', en: 'Search members…' },
  selected: { bn: 'নির্বাচিত', en: 'Selected' },
  noMatch: { bn: 'মেলে নি', en: 'No match' },
  errIssue: { bn: 'বই ইস্যু করা যায়নি', en: 'Could not issue the book' },
  errCopiesUpdate: { bn: 'কপির সংখ্যা হালনাগাদ করা যায়নি', en: 'Could not update copies' },
  errLoadMembers: { bn: 'সদস্য তালিকা লোড করা যায়নি', en: 'Could not load members' },
  okIssued: { bn: 'ইস্যু করা হয়েছে — ফেরতের তারিখ', en: 'issued — return by' },

  // Members page
  membersTitle: { bn: 'সদস্যবৃন্দ', en: 'Members' },
  membersCount: { bn: 'জন সদস্য', en: 'members' },
  addMember: { bn: 'নতুন সদস্য', en: 'New member' },
  searchMembersPage: { bn: 'নাম বা ফোন নম্বর খুনুন…', en: 'Search by name or phone…' },
  name: { bn: 'নাম', en: 'Name' },
  phone: { bn: 'ফোন', en: 'Phone' },
  email: { bn: 'ইমেইল', en: 'Email' },
  address: { bn: 'ঠিকানা', en: 'Address' },
  membership: { bn: 'সদস্যপদ', en: 'Membership' },
  status: { bn: 'অবস্থা', en: 'Status' },
  joined: { bn: 'যোগদান', en: 'Joined' },
  onLoan: { bn: 'ধারে', en: 'on loan' },
  totalRead: { bn: 'মোট বই পড়েছেন', en: 'Books borrowed in total' },
  editMember: { bn: 'সদস্যের তথ্য সম্পাদনা', en: 'Edit member details' },
  addMemberTitle: { bn: 'নতুন সদস্য যোগ করুন', en: 'Add a new member' },
  fillMemberDetails: { bn: 'সদস্যের বিবরণ পূরণ করুন', en: 'Fill in the member details' },
  fullName: { bn: 'সদস্যের পুরো নাম', en: "Member's full name" },
  noMembersFound: { bn: 'কোনো সদস্য পাওয়া যায়নি', en: 'No members found' },
  deleteMemberQ: { bn: 'সদস্যকে মুছে ফেলবেন?', en: 'Delete this member?' },
  deleteMemberWarn: { bn: 'এই সদস্যের তথ্য স্থায়ীভাবে মুছে যাবে।', en: 'This member will be permanently deleted.' },
  errNameRequired: { bn: 'সদস্যের নাম দিন', en: 'Enter the member name' },
  okMemberAdded: { bn: 'নতুন সদস্য যোগ হয়েছে', en: 'New member added' },
  okMemberUpdated: { bn: 'সদস্যের তথ্য হালনাগাদ হয়েছে', en: 'Member details updated' },
  okMemberDeleted: { bn: 'সদস্যকে মুছে ফেলা হয়েছে', en: 'Member deleted' },
  errMemberOnLoan: {
    bn: 'এই সদস্যের কাছে ধারে বই আছে, আগে ফেরত নিন',
    en: 'This member has books on loan — return them first',
  },

  // Loans page
  loansTitle: { bn: 'বই বিতরণ', en: 'Circulation' },
  loansCurrentlyOut: { bn: 'টি বই বর্তমানে ধারে আছে', en: 'books currently on loan' },
  newIssue: { bn: 'নতুন বই ইস্যু', en: 'New issue' },
  overdueFine: { bn: 'টি বই সময়োত্তীর্ণ — মোট জরিমানা প্রায়', en: 'books overdue — total fines approx.' },
  finePerDay: { bn: 'দিনে', en: 'per day' },
  fineMax: { bn: 'সর্বোচ্চ', en: 'max' },
  tabActive: { bn: 'চলমান', en: 'Active' },
  tabOverdue: { bn: 'সময়োত্তীর্ণ', en: 'Overdue' },
  tabReturned: { bn: 'ফেরত প্রাপ্ত', en: 'Returned' },
  noRecords: { bn: 'এখানে কোনো রেকর্ড নেই', en: 'No records here' },
  colBook: { bn: 'বই', en: 'Book' },
  colMember: { bn: 'সদস্য', en: 'Member' },
  colIssued: { bn: 'ইস্যুর তারিখ', en: 'Issued on' },
  colDue: { bn: 'ফেরতের তারিখ', en: 'Due date' },
  colStatus: { bn: 'অবস্থা', en: 'Status' },
  colAction: { bn: 'কার্য', en: 'Action' },
  returned: { bn: 'ফেরত', en: 'Returned' },
  ongoing: { bn: 'চলমান', en: 'Active' },
  fine: { bn: 'জরিমানা', en: 'fine' },
  returnBook: { bn: 'ফেরত', en: 'Return' },
  returnTitle: { bn: 'বই ফেরত নিন', en: 'Receive returned book' },
  dueWas: { bn: 'ফেরতের নির্ধারিত তারিখ', en: 'Due date was' },
  fineDue: { bn: 'সময়োত্তীর্ণ — জরিমানা', en: 'Overdue — fine' },
  fineEditable: { bn: 'প্রাপ্য জরিমানা', en: 'Fine to collect' },
  errReturn: { bn: 'ফেরত নিতে ব্যর্থ', en: 'Failed to receive return' },
  okReturned: { bn: 'বই ফেরত নেওয়া হয়েছে', en: 'Book return received' },

  // Issue flow (2-step)
  issueNewTitle: { bn: 'নতুন বই ইস্যু', en: 'New issue' },
  issueStep1: { bn: 'ধাপ ১ — কোন বই দেওয়া হবে নির্বাচন করুন', en: 'Step 1 — choose which book to lend' },
  issueStep2: { bn: 'ধাপ ২ — কোন সদস্যকে দেওয়া হবে নির্বাচন করুন', en: 'Step 2 — choose which member receives it' },
  issueNoBooks: { bn: 'কোনো বই নেই বা সব বই ধারে আছে', en: 'No books available — all copies may be on loan' },
  issueNoActive: { bn: 'কোনো সক্রিয় সদস্য নেই', en: 'No active members' },
  issueTo: { bn: 'ফেরত', en: 'return by' },
} as const;

export type DictKey = keyof typeof dict;

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: DictKey) => string;
  bnNum: (n: number) => string;
  fmtDate: (iso: string | null | undefined) => string;
};

const LanguageContext = createContext<Ctx | null>(null);

const BN_MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];
const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('bn');

  useEffect(() => {
    const saved = window.localStorage.getItem('pathshala-lang');
    if (saved === 'en' || saved === 'bn') setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    window.localStorage.setItem('pathshala-lang', l);
  };

  const t = (key: DictKey) => dict[key][lang];

  const bnNum = (n: number) =>
    lang === 'bn' ? n.toLocaleString('bn-BD') : n.toLocaleString('en-US');

  const fmtDate = (iso: string | null | undefined) => {
    if (!iso) return '—';
    const d = new Date(iso);
    const months = lang === 'bn' ? BN_MONTHS : EN_MONTHS;
    const day = lang === 'bn' ? d.getDate().toLocaleString('bn-BD') : String(d.getDate());
    const year = lang === 'bn' ? d.getFullYear().toLocaleString('bn-BD') : String(d.getFullYear());
    return `${day} ${months[d.getMonth()]}, ${year}`;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, bnNum, fmtDate }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang(): Ctx {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used within LanguageProvider');
  return ctx;
}
