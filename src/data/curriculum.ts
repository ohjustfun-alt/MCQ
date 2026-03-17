
export interface DetailedChapter {
  chapter: string;
  title: string;
  page: string;
}

export interface Subject {
  name: string;
  chapters: (string | DetailedChapter)[];
}

export interface Group {
  name: string;
  subjects: Subject[];
}

export interface Section {
  name: string;
  subjects?: Subject[];
  groups?: Group[];
}

export interface ClassLevel {
  id: string;
  name: string;
  subjects?: Subject[];
  groups?: Group[];
  sections?: Section[];
}

const commonChapters = [
  "অধ্যায় ১", "অধ্যায় ২", "অধ্যায় ৩", "অধ্যায় ৪", "অধ্যায় ৫",
  "অধ্যায় ৬", "অধ্যায় ৭", "অধ্যায় ৮", "অধ্যায় ৯", "অধ্যায় ১০"
];

const physicsChapters: DetailedChapter[] = [
  { chapter: "প্রথম", title: "ভৌত রাশি এবং পরিমাপ", page: "১" },
  { chapter: "দ্বিতীয়", title: "গতি", page: "৩১" },
  { chapter: "তৃতীয়", title: "বল", page: "৬১" },
  { chapter: "চতুর্থ", title: "কাজ, ক্ষমতা ও শক্তি", page: "৯৭" },
  { chapter: "পঞ্চম", title: "পদার্থের অবস্থা ও চাপ", page: "১২৭" },
  { chapter: "ষষ্ঠ", title: "বস্তুর উপর তাপের প্রভাব", page: "১৬৩" },
  { chapter: "সপ্তম", title: "তরঙ্গ ও শব্দ", page: "১৮৭" },
  { chapter: "অষ্টম", title: "আলোর প্রতিফলন", page: "২১১" },
  { chapter: "নবম", title: "আলোর প্রতিসরণ", page: "২৪২" },
  { chapter: "দশম", title: "স্থির বিদ্যুৎ", page: "২৭৮" },
  { chapter: "একাদশ", title: "চল বিদ্যুৎ", page: "৩০৭" },
  { chapter: "দ্বাদশ", title: "বিদ্যুতের চৌম্বক ক্রিয়া", page: "৩৩৮" },
  { chapter: "ত্রয়োদশ", title: "আধুনিক পদার্থবিজ্ঞান ও ইলেকট্রনিক্স", page: "৩৫৫" },
  { chapter: "চতুর্দশ", title: "জীবন বাঁচাতে পদার্থবিজ্ঞান", page: "৩৮৯" },
];

const chemistryChapters: DetailedChapter[] = [
  { chapter: "প্রথম", title: "রসায়নের ধারণা", page: "১" },
  { chapter: "দ্বিতীয়", title: "পদার্থের অবস্থা", page: "১৭" },
  { chapter: "তৃতীয়", title: "পদার্থের গঠন", page: "৩৫" },
  { chapter: "চতুর্থ", title: "পর্যায় সারণি", page: "৫৯" },
  { chapter: "পঞ্চম", title: "রাসায়নিক বন্ধন", page: "৮২" },
  { chapter: "ষষ্ঠ", title: "মোলের ধারণা ও রাসায়নিক গণনা", page: "১০৯" },
  { chapter: "সপ্তম", title: "রাসায়নিক বিক্রিয়া", page: "১৪২" },
  { chapter: "অষ্টম", title: "রসায়ন ও শক্তি", page: "১৬৮" },
  { chapter: "নবম", title: "এসিড-ক্ষারক সমতা", page: "২০৬" },
  { chapter: "দশম", title: "খনিজ সম্পদ: ধাতু-অধাতু", page: "২৩৩" },
  { chapter: "একাদশ", title: "খনিজ সম্পদ: জীবাশ্ম", page: "২৬২" },
  { chapter: "দ্বাদশ", title: "আমাদের জীবনে রসায়ন", page: "২৮৮" },
];

const subjects6to8: Subject[] = [
  { name: "বাংলা", chapters: commonChapters },
  { name: "ইংরেজি", chapters: commonChapters },
  { name: "গণিত", chapters: commonChapters },
  { name: "বিজ্ঞান", chapters: commonChapters },
  { name: "বাংলাদেশ ও বিশ্বপরিচয়", chapters: commonChapters },
  { name: "ডিজিটাল প্রযুক্তি", chapters: commonChapters },
  { name: "ইসলাম শিক্ষা", chapters: commonChapters },
  { name: "হিন্দুধর্ম শিক্ষা", chapters: commonChapters },
  { name: "বৌদ্ধধর্ম শিক্ষা", chapters: commonChapters },
  { name: "খ্রিষ্টধর্ম শিক্ষা", chapters: commonChapters },
];

const subjects9to10Common: Subject[] = [
  { name: "বাংলা ১ম পত্র", chapters: commonChapters },
  { name: "বাংলা ২য় পত্র", chapters: commonChapters },
  { name: "English 1st Paper", chapters: commonChapters },
  { name: "English 2nd Paper", chapters: commonChapters },
  { name: "গণিত", chapters: commonChapters },
  { name: "তথ্য ও যোগাযোগ প্রযুক্তি", chapters: commonChapters },
  { name: "বাংলাদেশ ও বিশ্বপরিচয়", chapters: commonChapters },
  { name: "ইসলাম শিক্ষা", chapters: commonChapters },
  { name: "হিন্দুধর্ম শিক্ষা", chapters: commonChapters },
  { name: "বৌদ্ধধর্ম শিক্ষা", chapters: commonChapters },
  { name: "খ্রিষ্টধর্ম শিক্ষা", chapters: commonChapters },
];

const subjects9to10Science: Subject[] = [
  { name: "পদার্থবিজ্ঞান", chapters: physicsChapters },
  { name: "রসায়ন", chapters: chemistryChapters },
  { name: "জীববিজ্ঞান", chapters: commonChapters },
  { name: "উচ্চতর গণিত", chapters: commonChapters },
];

const subjects9to10Arts: Subject[] = [
  { name: "ভূগোল ও পরিবেশ", chapters: commonChapters },
  { name: "অর্থনীতি", chapters: commonChapters },
  { name: "পৌরনীতি ও নাগরিকতা", chapters: commonChapters },
];

const subjects9to10Commerce: Subject[] = [
  { name: "হিসাববিজ্ঞান", chapters: commonChapters },
  { name: "ফিন্যান্স ও ব্যাংকিং", chapters: commonChapters },
  { name: "ব্যবসায় উদ্যোগ", chapters: commonChapters },
];

const hscCommon: Subject[] = [
  { name: "বাংলা", chapters: commonChapters },
  { name: "ইংরেজি", chapters: commonChapters },
  { name: "তথ্য ও যোগাযোগ প্রযুক্তি", chapters: commonChapters },
];

const hscScience: Subject[] = [
  ...hscCommon,
  { name: "পদার্থবিজ্ঞান ১ম পত্র", chapters: commonChapters },
  { name: "পদার্থবিজ্ঞান ২য় পত্র", chapters: commonChapters },
  { name: "রসায়ন ১ম পত্র", chapters: commonChapters },
  { name: "রসায়ন ২য় পত্র", chapters: commonChapters },
  { name: "জীববিজ্ঞান ১ম পত্র", chapters: commonChapters },
  { name: "জীববিজ্ঞান ২য় পত্র", chapters: commonChapters },
  { name: "উচ্চতর গণিত ১ম পত্র", chapters: commonChapters },
  { name: "উচ্চতর গণিত ২য় পত্র", chapters: commonChapters },
];

const hscCommerce: Subject[] = [
  ...hscCommon,
  { name: "হিসাববিজ্ঞান ১ম পত্র", chapters: commonChapters },
  { name: "হিসাববিজ্ঞান ২য় পত্র", chapters: commonChapters },
  { name: "ব্যবসায় সংগঠন ও ব্যবস্থাপনা ১ম পত্র", chapters: commonChapters },
  { name: "ব্যবসায় সংগঠন ও ব্যবস্থাপনা ২য় পত্র", chapters: commonChapters },
  { name: "ফিন্যান্স, ব্যাংকিং ও বীমা ১ম পত্র", chapters: commonChapters },
  { name: "ফিন্যান্স, ব্যাংকিং ও বীমা ২য় পত্র", chapters: commonChapters },
];

const hscArts: Subject[] = [
  ...hscCommon,
  { name: "ইতিহাস ১ম পত্র", chapters: commonChapters },
  { name: "ইতিহাস ২য় পত্র", chapters: commonChapters },
  { name: "ইসলামের ইতিহাস ও সংস্কৃতি ১ম পত্র", chapters: commonChapters },
  { name: "ইসলামের ইতিহাস ও সংস্কৃতি ২য় পত্র", chapters: commonChapters },
  { name: "সমাজবিজ্ঞান ১ম পত্র", chapters: commonChapters },
  { name: "সমাজবিজ্ঞান ২য় পত্র", chapters: commonChapters },
  { name: "অর্থনীতি ১ম পত্র", chapters: commonChapters },
  { name: "অর্থনীতি ২য় পত্র", chapters: commonChapters },
  { name: "পৌরনীতি ও সুশাসন ১ম পত্র", chapters: commonChapters },
  { name: "পৌরনীতি ও সুশাসন ২য় পত্র", chapters: commonChapters },
];

const sections9to10: Section[] = [
  { name: "সাধারণ বিষয়সমূহ", subjects: subjects9to10Common },
  { 
    name: "বিভাগভিত্তিক বিষয়সমূহ", 
    groups: [
      { name: "বিজ্ঞান", subjects: subjects9to10Science },
      { name: "মানবিক", subjects: subjects9to10Arts },
      { name: "ব্যবসায় শিক্ষা", subjects: subjects9to10Commerce },
    ] 
  }
];

export const curriculum: ClassLevel[] = [
  { id: "6", name: "ষষ্ঠ শ্রেণী", subjects: subjects6to8 },
  { id: "7", name: "সপ্তম শ্রেণী", subjects: subjects6to8 },
  { id: "8", name: "অষ্টম শ্রেণী", subjects: subjects6to8 },
  { id: "9", name: "নবম শ্রেণী", sections: sections9to10 },
  { id: "10", name: "দশম শ্রেণী", sections: sections9to10 },
  { 
    id: "11", 
    name: "একাদশ শ্রেণী", 
    groups: [
      { name: "বিজ্ঞান", subjects: hscScience },
      { name: "ব্যবসায় শিক্ষা", subjects: hscCommerce },
      { name: "মানবিক", subjects: hscArts },
    ] 
  },
  { 
    id: "12", 
    name: "দ্বাদশ শ্রেণী", 
    groups: [
      { name: "বিজ্ঞান", subjects: hscScience },
      { name: "ব্যবসায় শিক্ষা", subjects: hscCommerce },
      { name: "মানবিক", subjects: hscArts },
    ] 
  },
];
