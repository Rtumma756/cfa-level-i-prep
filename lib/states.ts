// State boards of accountancy — CPA licensure rules vary by state.
// Washington's rules below were verified Nov 28, 2026 against WAC 4-30-060
// and Washington State Board of Accountancy guidance (plus NASBA).
// Date-stamp: rules change — confirm with your own state board before
// applying. Fees are deliberately NOT stated here; confirm current
// amounts with the board. Add new states by appending to STATE_BOARDS;
// the "general" entry is the fallback for states not yet covered.

export interface LicensurePathway {
  id: "A" | "B" | "C";
  label: string;
  education: string;
  experience: string;
  note?: string;
}

export interface StateBoard {
  id: string;
  name: string;
  boardName: string;
  sitHours: string;
  sitPoints: string[];
  sitNote: string;
  pathways: LicensurePathway[];
  pathwayNote?: string;
  creditMonths: number;
  creditNote: string;
  ethics: string;
  experienceNote: string;
  cpe: string;
  quirks: string[];
  feeNote: string;
}

export const WASHINGTON_BOARD: StateBoard = {
  id: "wa",
  name: "Washington",
  boardName: "Washington State Board of Accountancy",
  sitHours: "120 semester hours (180 quarter hours)",
  sitPoints: [
    "Bachelor's degree or higher from an accredited college or university",
    "Accounting concentration: 24 semester hours in accounting subjects, at least 15 at the upper or graduate level",
    "24 semester hours in business administration subjects",
    "Business law, payroll accounting and accounting-software courses do not count toward the accounting requirement",
  ],
  sitNote:
    "180-day provision: you can sit up to 180 days before finishing your education, with a signed Certificate of Enrollment from your school stating you will meet the requirements within 180 days of your first sitting. Full proof is due within 210 days of that first sitting.",
  pathways: [
    {
      id: "A",
      label: "Option A — Bachelor's degree",
      education: "Bachelor's degree + accounting concentration",
      experience: "2 years — at least 24 months and 4,000 hours",
    },
    {
      id: "B",
      label: "Option B — Master's / post-baccalaureate degree",
      education: "Post-baccalaureate degree + accounting concentration",
      experience: "1 year — at least 12 months and 2,000 hours",
    },
    {
      id: "C",
      label: "Option C — Bachelor's + 30 extra hours",
      education: "Bachelor's degree + 30 extra semester hours + accounting concentration",
      experience: "1 year — at least 12 months and 2,000 hours",
      note: "Option C expires December 31, 2035 — it will not be available after that date.",
    },
  ],
  creditMonths: 36,
  creditNote:
    "36-month rolling credit window from the score release date of your first pass — longer than the 30-month standard in most states. NASBA notes that Washington allows no exceptions to this window.",
  ethics:
    "Before licensure, pass the 8-hour AICPA Code of Professional Conduct course “For Licensure” with a score of 90% or better.",
  experienceNote:
    "Experience must fall within the 8 years before you apply, and be verified by a CPA who has held a valid licence for at least 5 years. Public accounting, industry, government and (in some cases) academia all count.",
  cpe: "120 CPE hours every 3 years, at least 20 hours each year, including a 4-hour board-approved Washington ethics course. Licence renews every 3 years.",
  quirks: [
    "The board issues no new licences between November 1 and December 31 — plan your application around that window.",
    "No US citizenship or in-state residency required; minimum age 18.",
  ],
  feeNote:
    "Washington board application and education-evaluation fees change — confirm the current amounts with the Washington State Board of Accountancy before you apply.",
};

export const GENERIC_STATE_BOARD: StateBoard = {
  id: "general",
  name: "General — most states",
  boardName: "your state Board of Accountancy",
  sitHours: "120 semester hours (varies by state)",
  sitPoints: [
    "Bachelor's degree or higher, with an accounting concentration",
    "Most states: 24 semester hours in accounting (15 at the upper level) + 24 in business",
    "Some states require the full 150 hours before you can sit — check your board",
  ],
  sitNote:
    "Many states let you sit before finishing your education (often within 120–180 days of completion). Check your board's exact rule.",
  pathways: [],
  pathwayNote:
    "Licensure pathways vary by state — most require 150 semester hours and about 1 year of verified experience. Pick your state above for the exact rules.",
  creditMonths: 30,
  creditNote:
    "30-month rolling credit window from the score release date to pass the remaining sections (most states; 36 months in Indiana, South Carolina and Washington; Hawaii 18 months from the exam date). The clock starts the day your first section's score is released.",
  ethics:
    "Licensure needs an ethics exam in many states (commonly the AICPA Code of Professional Conduct course) plus experience — requirements vary by state.",
  experienceNote:
    "Most states require about 1 year of verified experience, gained recently and verified by a licensed CPA. Check your board's exact rule.",
  cpe: "Most states require ongoing CPE (commonly 120 hours every 3 years) to keep the licence active.",
  quirks: [],
  feeNote:
    "State board application and education-evaluation fees vary by state — confirm the current amounts with your board before you apply.",
};

// Washington is first (and the default) because the user asked for it.
// Add more states here as they are researched — the picker renders this list.
export const STATE_BOARDS: StateBoard[] = [WASHINGTON_BOARD, GENERIC_STATE_BOARD];

export function getStateBoard(id: string): StateBoard {
  return STATE_BOARDS.find((b) => b.id === id) ?? GENERIC_STATE_BOARD;
}
