export const schools = [
  {
    id: "business",
    label: "School of Business",
    departments: [
      "Department of Accounting",
      "Department of Management"
    ]
  },
  {
    id: "education",
    label: "School of Education, Humanities & Social Sciences",
    departments: [
      "Department of Education",
      "Department of Humanities & Social Sciences"
    ]
  },
  {
    id: "nursing",
    label: "School of Nursing & Health Sciences",
    departments: [
      "Department of Nursing",
      "Department of Foods, Nutrition & Dietetics",
      "Department of Medical Laboratory Science",
      "Department of Public Health"
    ]
  },
  {
    id: "science",
    label: "School of Science & Technology",
    departments: [
      "Department of Biological Sciences & Agriculture",
      "Department of Information Systems & Computing",
      "Department of Mathematics, Chemistry & Physics",
      "Department of Technology & Applied Sciences"
    ]
  },
  {
    id: "theology",
    label: "School of Theology & Religious Studies",
    departments: [
      "Department of Theology",
      "Department of Religious Studies & Ministry"
    ]
  },
  {
    id: "graduate",
    label: "School of Graduate Studies & Research",
    departments: [
      "Graduate Business Programs",
      "Graduate Education Programs",
      "Graduate Science Programs",
      "Graduate Theology Programs"
    ]
  }
];
export function getDepartments(schoolId) {
  if (!schoolId) return [];
  return schools.find((s) => s.id === schoolId)?.departments ?? [];
}
export const allDepartments = schools.flatMap((s) => s.departments);
