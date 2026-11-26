
export type Job = {
  id: number;
  company: string;
  role: string;
  location: string;
  salary: string;
  type: string;
  match: number;
  status: "New" | "Applied" | "Interview";
};

export const jobs: Job[] = [
  {
    id: 1,
    company: "Microsoft",
    role: "Junior Software Engineer",
    location: "Hyderabad",
    salary: "₹6–9 LPA",
    type: "Full-time",
    match: 94,
    status: "New",
  },
  {
    id: 2,
    company: "Deloitte",
    role: "Data Analyst",
    location: "Hyderabad",
    salary: "₹4–7 LPA",
    type: "Full-time",
    match: 91,
    status: "Applied",
  },
  {
    id: 3,
    company: "Accenture",
    role: "Python Developer",
    location: "Bengaluru",
    salary: "₹5–8 LPA",
    type: "Full-time",
    match: 88,
    status: "Interview",
  },
  {
    id: 4,
    company: "TCS",
    role: "Associate Developer",
    location: "Hyderabad",
    salary: "₹3.5–5 LPA",
    type: "Full-time",
    match: 85,
    status: "New",
  },
];
