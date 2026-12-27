import ExamWorkspace from "../../components/exam/ExamWorkspace";

export function TeacherExamsPage({ mode = "overview" }) {
  return <ExamWorkspace scope="teacher" mode={mode} />;
}
