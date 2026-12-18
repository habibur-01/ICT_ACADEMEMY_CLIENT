
export default function QuestionList({
  questions,
  onDelete,
  isDeleting,
}) {
  const handleDelete = (id) => {
    if (confirm("Delete this question?")) {
      onDelete(id);
    }
  };

  if (!questions.length) {
    return <p>No questions found for this course.</p>;
  }

  return (
    <div>
      <h3>Questions ({questions.length})</h3>

      {questions.map((question) => (
        <div className="c" key={question.id}>
          <b>{question.q}</b>

          <div>
            {question.opts.map((option, index) => (
              <p key={index}>
                {index + 1}. {option}
                {Number(question.ans) === index && " ✓"}
              </p>
            ))}
          </div>

          <button
            type="button"
            disabled={isDeleting}
            onClick={() => handleDelete(question.id)}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}
