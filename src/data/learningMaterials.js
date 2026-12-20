

export const COURSE_ATTENDANCE_SESSIONS = [
  // SSC Regular Batch
  {
    id: 'ssc-reg-s1',
    courseId: 'ssc-regular-batch',
    title: 'Orientation & Chapter 1: Digital Bangladesh',
    date: '2026-12-08',
    time: '08:00 PM',
    type: 'Live Class',
  },
  {
    id: 'ssc-reg-s2',
    courseId: 'ssc-regular-batch',
    title: 'Chapter 2: Computer Maintenance & Security Lab',
    date: '2026-12-11',
    time: '08:00 PM',
    type: 'Lab Session',
  },
  {
    id: 'ssc-reg-s3',
    courseId: 'ssc-regular-batch',
    title: 'Chapter 4: Spreadsheet IF & Chart Formulas',
    date: '2026-12-15',
    time: '08:00 PM',
    type: 'Live Class',
  },
  {
    id: 'ssc-reg-s4',
    courseId: 'ssc-regular-batch',
    title: 'Chapter 6: Database Query Viva Review',
    date: '2026-12-18',
    time: '08:00 PM',
    type: 'Model Review',
  },

  // SSC MCQ Exam
  {
    id: 'ssc-mcq-s1',
    courseId: 'ssc-mcq-exam',
    title: '25-Minute MCQ Pacing Strategy',
    date: '2026-12-09',
    time: '07:30 PM',
    type: 'Live Class',
  },
  {
    id: 'ssc-mcq-s2',
    courseId: 'ssc-mcq-exam',
    title: 'Chapters 1–3 Repeated Board Questions',
    date: '2026-12-13',
    time: '07:30 PM',
    type: 'Model Review',
  },
  {
    id: 'ssc-mcq-s3',
    courseId: 'ssc-mcq-exam',
    title: 'Formula & Key Trap Drill',
    date: '2026-12-17',
    time: '07:30 PM',
    type: 'Model Review',
  },

  // HSC Regular Batch
  {
    id: 'hsc-reg-s1',
    courseId: 'hsc-regular-batch',
    title: 'Binary, Octal & Hex Conversion Shortcuts',
    date: '2026-12-07',
    time: '07:30 PM',
    type: 'Live Class',
  },
  {
    id: 'hsc-reg-s2',
    courseId: 'hsc-regular-batch',
    title: 'De Morgan Laws & NAND/NOR Implementation',
    date: '2026-12-10',
    time: '07:30 PM',
    type: 'Lab Session',
  },
  {
    id: 'hsc-reg-s3',
    courseId: 'hsc-regular-batch',
    title: 'HTML Tables with rowspan & colspan',
    date: '2026-12-14',
    time: '07:30 PM',
    type: 'Lab Session',
  },
  {
    id: 'hsc-reg-s4',
    courseId: 'hsc-regular-batch',
    title: 'C Programming: Nested Loops & Tracing',
    date: '2026-12-18',
    time: '07:30 PM',
    type: 'Live Class',
  },

  // Free Foundation Starter
  {
    id: 'free-s1',
    courseId: 'hsc-free-foundation',
    title: 'ICT A+ Roadmap Orientation',
    date: '2026-12-10',
    time: '06:30 PM',
    type: 'Live Class',
  },
  {
    id: 'free-s2',
    courseId: 'hsc-free-foundation',
    title: 'Binary Counting Workshop',
    date: '2026-12-14',
    time: '06:30 PM',
    type: 'Lab Session',
  },
  {
    id: 'free-s3',
    courseId: 'hsc-free-foundation',
    title: 'Build Your First HTML Page',
    date: '2026-12-18',
    time: '06:30 PM',
    type: 'Lab Session',
  },

  // Admission Speed Batch
  {
    id: 'adm-s1',
    courseId: 'admission-ict-pro',
    title: '10-Second Radix Conversion Sprint',
    date: '2026-12-09',
    time: '09:00 PM',
    type: 'Live Class',
  },
  {
    id: 'adm-s2',
    courseId: 'admission-ict-pro',
    title: 'C Pointer & Increment Output Tracing',
    date: '2026-12-13',
    time: '09:00 PM',
    type: 'Model Review',
  },
  {
    id: 'adm-s3',
    courseId: 'admission-ict-pro',
    title: 'DU/GST Past 7 Years ICT Mock Review',
    date: '2026-12-18',
    time: '09:00 PM',
    type: 'Model Review',
  },

  // HSC MCQ Booster
  {
    id: 'hsc-mcq-s1',
    courseId: 'hsc-mcq-booster',
    title: 'CQ Grading Rubric Breakdown',
    date: '2026-12-11',
    time: '08:30 PM',
    type: 'Model Review',
  },
  {
    id: 'hsc-mcq-s2',
    courseId: 'hsc-mcq-booster',
    title: 'SQL Queries & Database Security Quiz',
    date: '2026-12-16',
    time: '08:30 PM',
    type: 'Model Review',
  },
];

export const COURSE_TUTORIALS = [
  {
    id: 'tut-ssc-excel',
    courseId: 'ssc-regular-batch',
    chapter: 'Chapter 4: Spreadsheets',
    title: 'Nested IF Grade Sheet Tutorial',
    durationMinutes: 18,
    level: 'Beginner',
    description:
      'Step-by-step walkthrough to compute totals, averages, and letter grades from student marks in Excel/Calc.',
    steps: [
      'Place student marks inside cells B2 through B10.',
      'Use =SUM(B2:E2) for row totals and =AVERAGE(B2:E2) for mean score.',
      'Apply nested IF conditions starting from the highest boundary (80 -> A+).',
      'Drag the fill handle downward to compute every student row automatically.',
    ],
    codeExample: '=IF(F2>=80,"A+",IF(F2>=70,"A",IF(F2>=60,"A-","B")))',
  },
  {
    id: 'tut-ssc-db',
    courseId: 'ssc-regular-batch',
    chapter: 'Chapter 6: Database',
    title: 'Creating a Student Table & Primary Key',
    durationMinutes: 15,
    level: 'Exam Focus',
    description:
      'Design a clean relational table preventing duplicate Roll numbers and run simple pass/fail filter queries.',
    steps: [
      'Define Roll (Number), Name (Text), Class (Text), and GPA (Number).',
      'Mark Roll as Primary Key so duplicates and empty values are blocked.',
      'Insert at least 5 sample records and apply a filter for GPA >= 4.00.',
    ],
  },
  {
    id: 'tut-ssc-mcq',
    courseId: 'ssc-mcq-exam',
    chapter: 'Exam Strategy',
    title: 'Two-Pass 25-MCQ Elimination Method',
    durationMinutes: 12,
    level: 'Exam Focus',
    description:
      'Answer confident items in Pass 1 (12 min), resolve multi-statement prompts in Pass 2 (8 min), and audit bubbling in the final 5 minutes.',
    steps: [
      'Skip multi-statement (i, ii, iii) questions during the first sweep.',
      'Mark uncertain options cleanly in pencil without rushing guesses.',
      'Verify formula symbols (=, :, $) before filling your final OMR.',
    ],
  },
  {
    id: 'tut-hsc-binary',
    courseId: 'hsc-regular-batch',
    chapter: 'Chapter 3.1: Number Systems',
    title: 'Fast Binary ↔ Octal ↔ Hex Grouping Tutorial',
    durationMinutes: 20,
    level: 'Beginner',
    description:
      'Convert any large base-2 number without passing through decimal using 3-bit and 4-bit grouping.',
    steps: [
      'Start from the radix point (.) and group bits outward in sets of 3 for Octal.',
      'Pad missing edge bits with zeros so each group has exactly 3 (or 4) bits.',
      'Replace each group directly using the 4-2-1 (Octal) or 8-4-2-1 (Hex) lookup.',
    ],
    codeExample: '(11011010)₂ = [1101][1010] = (D)(A)₁₆ = (DA)₁₆',
  },
  {
    id: 'tut-hsc-html',
    courseId: 'hsc-regular-batch',
    chapter: 'Chapter 4: HTML',
    title: 'Building Exam-Ready Tables with rowspan & colspan',
    durationMinutes: 22,
    level: 'Intermediate',
    description:
      'Construct complex HSC board HTML table layouts accurately while avoiding unclosed row/cell bugs.',
    steps: [
      'Sketch the grid matrix first and count total columns per row.',
      'Apply colspan when a cell merges horizontally across columns.',
      'Apply rowspan when a cell merges vertically, and omit skipped <td> cells in subsequent rows.',
    ],
    codeExample: `<table border="1" cellspacing="0" cellpadding="6">\n  <tr><th rowspan="2">Student</th><th colspan="2">Marks</th></tr>\n  <tr><th>CQ</th><th>MCQ</th></tr>\n  <tr><td>Rafi</td><td>46</td><td>23</td></tr>\n</table>`,
  },
  {
    id: 'tut-hsc-c',
    courseId: 'hsc-regular-batch',
    chapter: 'Chapter 5: C Programming',
    title: 'Sum of Series with for & while Loops',
    durationMinutes: 24,
    level: 'Intermediate',
    description:
      'Convert classic board series problems (1 + 2 + 3 + ... + n) between flowchart, for-loop, and while-loop forms.',
    steps: [
      'Initialize accumulator variable sum = 0 before the loop begins.',
      'Set the loop counter i = 1, upper bound i <= n, and step update i++.',
      'Print sum once after the closing brace of the loop.',
    ],
    codeExample: `#include <stdio.h>\nint main() {\n  int n, i, sum = 0;\n  scanf("%d", &n);\n  for (i = 1; i <= n; i++) sum += i;\n  printf("Sum = %d\\n", sum);\n  return 0;\n}`,
  },
  {
    id: 'tut-free-binary',
    courseId: 'hsc-free-foundation',
    chapter: 'Starter Module',
    title: '8-4-2-1 Mental Conversion Walkthrough',
    durationMinutes: 14,
    level: 'Beginner',
    description:
      'Convert any decimal number from 0 to 255 into binary mentally in seconds using powers of two.',
    steps: [
      'Write column weights: 128 · 64 · 32 · 16 · 8 · 4 · 2 · 1.',
      'Put 1 under weights that add up to your target decimal number.',
      'Put 0 under all unused weights and drop leading zeros.',
    ],
    codeExample: 'Decimal 22 = 16 + 4 + 2 → 10110₂',
  },
  {
    id: 'tut-adm-gates',
    courseId: 'admission-ict-pro',
    chapter: 'Logic Gates',
    title: 'Universal Gate Minimum Count Cheat Method',
    durationMinutes: 16,
    level: 'Exam Focus',
    description:
      'Memorize and verify minimum NAND/NOR gate counts tested frequently in DU, JU, and GST admission exams.',
    steps: [
      'NOT: 1 NAND or 1 NOR',
      'AND: 2 NAND or 3 NOR',
      'OR: 3 NAND or 2 NOR',
      'XOR: 4 NAND or 5 NOR | XNOR: 5 NAND or 4 NOR',
    ],
  },
  {
    id: 'tut-hsc-sql',
    courseId: 'hsc-mcq-booster',
    chapter: 'Database SQL',
    title: 'High-Yield SQL Query Patterns',
    durationMinutes: 15,
    level: 'Exam Focus',
    description:
      'Quickly differentiate DDL vs DML statements and write error-free SELECT, WHERE, and UPDATE queries.',
    steps: [
      'DDL modifies schema structure: CREATE, ALTER, DROP.',
      'DML modifies table rows: SELECT, INSERT, UPDATE, DELETE.',
      'Always wrap text literals in single quotes inside WHERE clauses.',
    ],
    codeExample: `UPDATE Students SET GPA = 5.00 WHERE Roll = 101;`,
  },
];

export const COURSE_RESOURCES = [
  {
    id: 'res-ssc-formulas',
    courseId: 'ssc-regular-batch',
    chapter: 'Chapter 4 & 6',
    title: 'SSC Spreadsheet Formulas & Key Shortcuts',
    format: 'Formula Sheet',
    sizeLabel: '4 KB',
    filename: 'ssc-spreadsheet-formulas.txt',
    content: `ICTAcademyyy — SSC ICT Spreadsheet Formula Sheet\n================================================\n\n=SUM(B2:B10)          Sum a range\n=AVERAGE(B2:B10)      Average value\n=MAX(B2:B10)          Highest value\n=MIN(B2:B10)          Lowest value\n=COUNT(B2:B10)        Count numeric cells\n=IF(B2>=33,"Pass","Fail")  Conditional check\n\nCell References:\n- Relative: A1 (changes when copied)\n- Absolute: $A$1 (locked when copied)\n`,
  },
  {
    id: 'res-ssc-mcq-sheet',
    courseId: 'ssc-mcq-exam',
    chapter: 'All Chapters',
    title: 'SSC Board MCQ Rapid Revision Sheet',
    format: 'Cheat Sheet',
    sizeLabel: '5 KB',
    filename: 'ssc-mcq-revision.txt',
    content: `ICTAcademyyy — SSC ICT MCQ Rapid Revision\n=========================================\n\nCh 1: E-Governance, Telemedicine, E-Commerce basics.\nCh 2: Antivirus vs Malware, Backup, Disk Cleanup, Strong passwords.\nCh 3: E-book formats, Copyright, Creative Commons.\nCh 4: MS Word shortcuts (Ctrl+S, Ctrl+C, Ctrl+V, Ctrl+Z), Excel formulas.\nCh 5: Raster (JPEG/PNG) vs Vector (SVG/AI), RGB vs CMYK.\nCh 6: Primary Key = unique & NOT NULL. Queries filter records.\n`,
  },
  {
    id: 'res-hsc-radix',
    courseId: 'hsc-regular-batch',
    chapter: 'Chapter 3',
    title: 'Number Systems & Boolean Identities Cheat Sheet',
    format: 'Cheat Sheet',
    sizeLabel: '6 KB',
    filename: 'hsc-number-systems-boolean.txt',
    content: `ICTAcademyyy — HSC Chapter 3 Reference\n======================================\n\nBases: Binary (2), Octal (8), Decimal (10), Hexadecimal (16)\nHex digits: A=10, B=11, C=12, D=13, E=14, F=15\n\nBoolean Laws:\n- De Morgan: (A + B)' = A' . B'\n- De Morgan: (A . B)' = A' + B'\n- Absorption: A + AB = A\n- Identity: A + 0 = A, A . 1 = A\n- Complement: A + A' = 1, A . A' = 0\n\n2's Complement Subtraction:\nA - B = A + (2's complement of B)\n`,
  },
  {
    id: 'res-hsc-html-starter',
    courseId: 'hsc-regular-batch',
    chapter: 'Chapter 4',
    title: 'HSC HTML Exam Boilerplate & Table Starter',
    format: 'Code File',
    sizeLabel: '3 KB',
    filename: 'hsc-html-starter.html',
    content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <title>ICTAcademyyy HTML Practice</title>\n</head>\n<body>\n  <h2>Student Result Sheet</h2>\n  <table border="1" cellspacing="0" cellpadding="6">\n    <tr><th colspan="2">ICT Result</th></tr>\n    <tr><td>Name</td><td>Marks</td></tr>\n    <tr><td>Tanvir</td><td>92</td></tr>\n  </table>\n</body>\n</html>\n`,
  },
  {
    id: 'res-hsc-c-starter',
    courseId: 'hsc-regular-batch',
    chapter: 'Chapter 5',
    title: 'C Programming Exam Templates (Loop & If-Else)',
    format: 'Code File',
    sizeLabel: '4 KB',
    filename: 'hsc-c-templates.c',
    content: `#include <stdio.h>\n\nint main() {\n  int n, sum = 0;\n  printf("Enter n: ");\n  scanf("%d", &n);\n  for (int i = 1; i <= n; i++) {\n    sum += i;\n  }\n  printf("Total Sum = %d\\n", sum);\n  return 0;\n}\n`,
  },
  {
    id: 'res-free-roadmap',
    courseId: 'hsc-free-foundation',
    chapter: 'Starter Module',
    title: '30-Day ICT A+ Study Plan',
    format: 'PDF Note',
    sizeLabel: '3 KB',
    filename: 'ict-30-day-study-plan.txt',
    content: `ICTAcademyyy — 30-Day A+ ICT Study Plan\n=======================================\n\nWeek 1: Number Systems & Conversions (Ch 3.1)\nWeek 2: Logic Gates & Boolean Algebra (Ch 3.2)\nWeek 3: HTML Tables, Forms & Links (Ch 4)\nWeek 4: C Programming Loops + SQL Revision (Ch 5 & 6)\n\nDaily Habit: 1 recorded tutorial + 15 MCQ practice items + mark attendance.\n`,
  },
  {
    id: 'res-adm-bank',
    courseId: 'admission-ict-pro',
    chapter: 'Question Bank',
    title: 'DU, JU & GST Quick Formulas Pack',
    format: 'Formula Sheet',
    sizeLabel: '4 KB',
    filename: 'admission-ict-formulas.txt',
    content: `ICTAcademyyy — Admission ICT Speed Pack\n=======================================\n\n- IPv4 = 32-bit (2^32 addresses)\n- IPv6 = 128-bit (2^128 addresses)\n- ASCII = 7-bit (128 chars) | Extended = 8-bit\n- Unicode = 16-bit (65,536 chars)\n- Integer division in C: 5 / 2 == 2\n- XOR NAND count = 4 | NOR count = 5\n- Star topology fails if central Hub/Switch fails.\n`,
  },
  {
    id: 'res-hsc-sql-note',
    courseId: 'hsc-mcq-booster',
    chapter: 'Chapter 6',
    title: 'SQL Commands & Keys Summary Note',
    format: 'PDF Note',
    sizeLabel: '3 KB',
    filename: 'hsc-sql-summary.txt',
    content: `ICTAcademyyy — SQL & DBMS Summary\n=================================\n\nDDL: CREATE, ALTER, DROP\nDML: SELECT, INSERT, UPDATE, DELETE\n\nSample Queries:\nSELECT Name, GPA FROM Students WHERE GPA >= 4.5 ORDER BY GPA DESC;\nDELETE FROM Students WHERE Roll = 105;\n\nKeys:\n- Primary Key: Unique identifier\n- Foreign Key: References Primary Key in another table\n- Composite Key: Two or more fields combined\n`,
  },
];

export function downloadResourceFile(resource) {
  const blob = new Blob([resource.content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = resource.filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
