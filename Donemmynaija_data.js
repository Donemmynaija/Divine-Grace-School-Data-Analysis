/* ==========================================================================
   Divine Grace School (Awoyaya, Lekki, Lagos) — KG 1 to SS 3 Term & Session Data
   Developed by Donemmynaija Software Development
   ========================================================================== */

const Donemmynaija_CLASS_ORDER = [
  "KG 1", "KG 2", "Nursery 1", "Nursery 2",
  "Primary 1", "Primary 2", "Primary 3", "Primary 4", "Primary 5", "Primary 6",
  "JSS 1", "JSS 2", "JSS 3",
  "SS 1", "SS 2", "SS 3"
];

const Donemmynaija_CLASS_META = {
  "KG 1":       { section: "Early Years",      sessionFee: 195000 },
  "KG 2":       { section: "Early Years",      sessionFee: 195000 },
  "Nursery 1":  { section: "Early Years",      sessionFee: 210000 },
  "Nursery 2":  { section: "Early Years",      sessionFee: 210000 },
  "Primary 1":  { section: "Primary",          sessionFee: 240000 },
  "Primary 2":  { section: "Primary",          sessionFee: 240000 },
  "Primary 3":  { section: "Primary",          sessionFee: 246000 },
  "Primary 4":  { section: "Primary",          sessionFee: 246000 },
  "Primary 5":  { section: "Primary",          sessionFee: 255000 },
  "Primary 6":  { section: "Primary",          sessionFee: 270000 },
  "JSS 1":      { section: "Junior Secondary", sessionFee: 285000 },
  "JSS 2":      { section: "Junior Secondary", sessionFee: 285000 },
  "JSS 3":      { section: "Junior Secondary", sessionFee: 315000 },
  "SS 1":       { section: "Senior Secondary", sessionFee: 330000 },
  "SS 2":       { section: "Senior Secondary", sessionFee: 330000 },
  "SS 3":       { section: "Senior Secondary", sessionFee: 375000 }
};

const Donemmynaija_STUDENT_RECORDS = [
  { id: "DGS-001", name: "Oluwatobi Adebayo", class: "KG 1", firstTerm: 78, secondTerm: 81, thirdTerm: 85, daysOpened: 195, daysPresent: 189, feePaid: 195000 },
  { id: "DGS-002", name: "Chidinma Okafor", class: "KG 2", firstTerm: 68, secondTerm: 71, thirdTerm: 74, daysOpened: 195, daysPresent: 178, feePaid: 180000 },
  { id: "DGS-003", name: "Iniobong Bassey", class: "Nursery 1", firstTerm: 80, secondTerm: 82, thirdTerm: 84, daysOpened: 195, daysPresent: 191, feePaid: 210000 },
  { id: "DGS-004", name: "Daniel Ogunleye", class: "Nursery 2", firstTerm: 46, secondTerm: 48, thirdTerm: 52, daysOpened: 195, daysPresent: 146, feePaid: 150000 },
  { id: "DGS-005", name: "Zainab Abdullahi", class: "Primary 1", firstTerm: 75, secondTerm: 78, thirdTerm: 81, daysOpened: 195, daysPresent: 186, feePaid: 240000 },
  { id: "DGS-006", name: "Ayomide Balogun", class: "Primary 3", firstTerm: 82, secondTerm: 84, thirdTerm: 86, daysOpened: 195, daysPresent: 190, feePaid: 246000 },
  { id: "DGS-007", name: "Miracle Nwosu", class: "Primary 4", firstTerm: 44, secondTerm: 47, thirdTerm: 49, daysOpened: 195, daysPresent: 142, feePaid: 190000 },
  { id: "DGS-008", name: "David Chukwuma", class: "Primary 6", firstTerm: 85, secondTerm: 87, thirdTerm: 89, daysOpened: 195, daysPresent: 194, feePaid: 270000 },
  { id: "DGS-009", name: "Favour Onyeka", class: "JSS 1", firstTerm: 70, secondTerm: 73, thirdTerm: 76, daysOpened: 195, daysPresent: 182, feePaid: 285000 },
  { id: "DGS-010", name: "Ibrahim Musa", class: "JSS 2", firstTerm: 42, secondTerm: 45, thirdTerm: 48, daysOpened: 195, daysPresent: 140, feePaid: 210000 },
  { id: "DGS-011", name: "Samuel Uche", class: "JSS 3", firstTerm: 77, secondTerm: 80, thirdTerm: 83, daysOpened: 195, daysPresent: 188, feePaid: 315000 },
  { id: "DGS-012", name: "Blessing Edet", class: "SS 1", firstTerm: 66, secondTerm: 69, thirdTerm: 72, daysOpened: 195, daysPresent: 179, feePaid: 330000 },
  { id: "DGS-013", name: "Chiamaka Nnamdi", class: "SS 2", firstTerm: 81, secondTerm: 83, thirdTerm: 85, daysOpened: 195, daysPresent: 189, feePaid: 330000 },
  { id: "DGS-014", name: "Toluwani Akinwale", class: "SS 3", firstTerm: 84, secondTerm: 86, thirdTerm: 88, daysOpened: 195, daysPresent: 192, feePaid: 375000 }
];