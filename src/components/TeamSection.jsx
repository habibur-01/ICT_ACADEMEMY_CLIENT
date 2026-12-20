import { useInstructors } from "../hooks/useCourses";

export function TeamSection() {
  const { data: t = [] } = useInstructors();
  return (
    <>
      <h2>আমাদের শিক্ষক প্যানেল</h2>
      <p className="sub text-[var(--mu)]">অভিজ্ঞ ও যত্নশীল শিক্ষকদের সাথে শিখুন</p>
      <div className="gr grid grid-cols-[repeat(auto-fill,minmax(265px,1fr))] gap-[18px]">
        {t?.map((x) => (
          <div
            className="c tc bg-[var(--cd)] border border-[var(--bd)] rounded-2xl p-[18px] text-center"
            key={x.id}
          >
            {x?.photo ? (
              <img
                className="w-[82px] h-[82px] rounded-full object-cover mx-auto mb-2.5 block border-[3px] border-[var(--bd)]"
                src={x?.photo}
                alt={x?.name}
              />
            ) : (
              <div className="w-[82px] h-[82px] rounded-full mx-auto mb-2.5 bg-[linear-gradient(135deg,var(--ac),var(--pr))] text-white grid place-items-center text-[28px] font-bold">
                {x?.name[0]}
              </div>
            )}
            <h3 className="m-0 mb-1 text-[17px] font-bold">{x.name}</h3>
            <small className="text-[var(--mu)]">{x?.role}</small>
          </div>
        ))}
      </div>
    </>
  );
}
