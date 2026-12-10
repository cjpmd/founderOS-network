/**
 * Courses for credit: the University of Dundee School of Business Enterprise
 * Development Programme. Any student can take these for credit on their
 * programme, or without credit through the audit route.
 *
 * Details come from each course's page on dundee.ac.uk (checked December 2026).
 * Summaries are in our own words. The module leader always decides whether a
 * brief can be used in assessment, and does all the marking.
 *
 * Other universities can add their own courses here (set `university`).
 */
export type Course = {
  code: string;
  title: string;
  university: string;
  school: string;
  credits: number;
  /** As dundee.ac.uk shows it: Level 1–4 undergraduate, Level 5 postgraduate. */
  level: string;
  semester: string;
  url: string;
  summary: string;
  assessment: string;
  /** Brief types this course suits (keys of briefTypeLabels). */
  fits: string[];
  /** How working on a venture brief can help a student on this course. */
  howBriefHelps: string;
  /** True when assessment is mainly an exam, so a brief is practice rather than assessed work. */
  examLed?: boolean;
};

const UOD = "University of Dundee";
const UDSB = "School of Business";
const page = (code: string) => `https://www.dundee.ac.uk/module/${code.toLowerCase()}`;

export const courses: Course[] = [
  {
    code: "BU12008",
    title: "Digital Business and Innovation",
    university: UOD, school: UDSB, credits: 20, level: "Level 1", semester: "Semester 1", url: page("BU12008"),
    summary: "How digital products shake up whole industries, and the strategy and leadership behind them.",
    assessment: "Disruptive innovation case study (70%) and a group poster (30%). No exam.",
    fits: ["brand_ux", "software_prototype", "consultancy_report", "market_sizing"],
    howBriefHelps: "A real venture's digital product can be the case study students write about.",
  },
  {
    code: "BU21008",
    title: "New Venture Creation and Business Models",
    university: UOD, school: UDSB, credits: 20, level: "Level 2", semester: "Semesters 1 and 2", url: page("BU21008"),
    summary: "Take an idea from first concept through every block of the Business Model Canvas, in a small team.",
    assessment: "Individual essay (70%) and a Business Model Canvas report (30%). No exam.",
    fits: ["market_sizing", "consultancy_report", "brand_ux"],
    howBriefHelps: "Students build and test a Business Model Canvas for your venture, with real customers to talk to.",
  },
  {
    code: "BU22001",
    title: "Business Law",
    university: UOD, school: UDSB, credits: 20, level: "Level 2", semester: "Semester 2", url: page("BU22001"),
    summary: "The legal rules that apply to businesses in Scotland and the UK, and how to argue a legal problem through.",
    assessment: "Online test (20%) and a closed-book exam (80%).",
    fits: ["legal_research", "regulatory_pathway"],
    howBriefHelps: "Mostly exam-assessed, so a brief gives students real problems to practise on and counts towards their Enterprise Development Programme certificate.",
    examLed: true,
  },
  {
    code: "BU31004",
    title: "Doing Business in Scotland",
    university: UOD, school: UDSB, credits: 15, level: "Level 3", semester: "Semester 1", url: page("BU31004"),
    summary: "Launch a Scottish business into national or international markets: plan, sell and market it.",
    assessment: "Individual business plan (70%) and a poster (30%). No exam.",
    fits: ["market_sizing", "financial_model", "consultancy_report"],
    howBriefHelps: "The business plan can be written for your venture, using your numbers and your market.",
  },
  {
    code: "BU52040",
    title: "Practicing Entrepreneurship: Starting Your Business",
    university: UOD, school: UDSB, credits: 20, level: "Level 5 (postgraduate)", semester: "Semesters 1 and 2", url: page("BU52040"),
    summary: "Hands-on start-up skills: test the market, negotiate, network and sell.",
    assessment: "Group report (30%), individual elevator pitch (20%) and a learning reflection (50%). No exam.",
    fits: ["market_sizing", "consultancy_report", "brand_ux", "internship"],
    howBriefHelps: "A group report on your venture, with the reflection drawn from working alongside you.",
  },
  {
    code: "BU52047",
    title: "Venture Capital and Private Equity",
    university: UOD, school: UDSB, credits: 20, level: "Level 5 (postgraduate)", semester: "Semester 1", url: page("BU52047"),
    summary: "How venture capital and private equity firms work, and how they screen and choose businesses.",
    assessment: "Group business plan on a set scenario (30%) and a two-hour exam (70%).",
    fits: ["financial_model"],
    howBriefHelps: "The assessed plan uses a set scenario, so a financial model review is extra practice that builds the certificate.",
    examLed: true,
  },
  {
    code: "BU51049",
    title: "AI-Driven Innovations and Global Impact",
    university: UOD, school: UDSB, credits: 20, level: "Level 5 (postgraduate)", semester: "Semester 1", url: page("BU51049"),
    summary: "How AI is changing innovation and trade, judged against the UN Sustainable Development Goals.",
    assessment: "In-class quizzes (40%) and coursework (60%). No exam.",
    fits: ["software_prototype", "consultancy_report"],
    howBriefHelps: "Coursework can look at how an AI-based venture creates value and impact.",
  },
  {
    code: "RD52005",
    title: "Entrepreneurship and Innovation",
    university: UOD, school: UDSB, credits: 30, level: "Level 5 (postgraduate)", semester: "MBA", url: page("RD52005"),
    summary: "Innovation and entrepreneurship for MBA students, led by the Chair of Innovation and Entrepreneurship.",
    assessment: "See the course page.",
    fits: ["consultancy_report", "market_sizing", "financial_model"],
    howBriefHelps: "MBA teams can take on a consultancy-style brief with a real founder as the client.",
  },
];

export const courseByCode = (code: string) => courses.find((c) => c.code === code);

/** Courses whose assessment suits a type of brief, coursework-led first. */
export function coursesFor(briefType: string): Course[] {
  return courses.filter((c) => c.fits.includes(briefType)).sort((a, b) => Number(!!a.examLed) - Number(!!b.examLed));
}

/** Kept for older imports. */
export const edpModules = courses;
