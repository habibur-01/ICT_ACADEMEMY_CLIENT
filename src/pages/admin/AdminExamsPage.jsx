import ExamWorkspace from "../../components/exam/ExamWorkspace";

export default function AdminExamsPage({ mode = "overview" }) {
  return <ExamWorkspace scope="admin" mode={mode} />;
}
