
export type Employee = {
  employee_id: string;
  name: string;
  email: string;
  team: string;
  manager: string;
  status: "Active" | "Inactive";
};

export const mockEmployees: Employee[] = [
  {
    employee_id: "CS-001",
    name: "Aarav Sharma",
    email: "aarav@cloudswift.com",
    team: "Engineering",
    manager: "Purav",
    status: "Active",
  },
  {
    employee_id: "CS-002",
    name: "Priya Kumar",
    email: "priya@cloudswift.com",
    team: "AI/ML",
    manager: "Arun",
    status: "Active",
  },
  {
    employee_id: "CS-003",
    name: "Rahul Verma",
    email: "rahul@cloudswift.com",
    team: "Engineering",
    manager: "Purav",
    status: "Inactive",
  },
];
