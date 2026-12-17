import { useInstructors } from "../hooks/useCourses";

export function TeamSection() {
  const { data: t = [] } = useInstructors();
  console.log("🚀 ~ TeamSection ~ data:", t)
  return (
    <>
      <h2>আমাদের শিক্ষক প্যানেল</h2>
      <p className="sub">অভিজ্ঞ ও যত্নশীল শিক্ষকদের সাথে শিখুন</p>
      <div className="gr">
        {t?.map((x) => (
          <div className="c tc" key={x.id}>
            {x?.photo ? (
              <img className="pimg" src={x?.photo} alt={x?.name} />
            ) : (
              <div className="pimg ph">{x?.name[0]}</div>
            )}
            <h3 style={{ margin: "0 0 4px" }}>{x.name}</h3>
            <small>{x?.role}</small>
          </div>
        ))}
      </div>
    </>
  );
}
