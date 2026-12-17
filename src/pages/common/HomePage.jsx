import S from "../../data/content";
import { LV } from "../../data/constants";
import { useCourses } from "../../hooks/useCourses";
import { CourseCard } from "../../components/CourseCard";
import { Testimonials } from "../../components/Testimonials";
import { TeamSection } from "../../components/TeamSection";

export function HomePage() {
  const { data: all = [] } = useCourses();
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: S.hero }} />
      <div className="w home">
        {["ssc", "hsc", "adm"].map((k) => (
          <div key={k}>
            <h2>{LV[k]} ICT</h2>
            <div className="cg">
              {all
                .filter((c) => c.level === k)
                .map((c) => (
                  <CourseCard key={c.id} c={c} />
                ))}
            </div>
          </div>
        ))}
        <div dangerouslySetInnerHTML={{ __html: S.rest1 }} />
        <Testimonials />
        <div dangerouslySetInnerHTML={{ __html: S.rest2a }} />
        <TeamSection />
        <div dangerouslySetInnerHTML={{ __html: S.rest2b }} />
      </div>
    </>
  );
}
