import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import S from "../../data/content";
import { LV } from "../../data/constants";
import { api } from "../../api/client";
import { useCourses } from "../../hooks/useCourses";
import { CourseCard } from "../../components/CourseCard";
import { Testimonials } from "../../components/Testimonials";
import { TeamSection } from "../../components/TeamSection";

function renderHeroTitle(title) {
  const text = title || "শেখা হোক আনন্দে! ICT-তে A+ এখন হাতের মুঠোয়";
  const highlight = "ICT-তে A+";
  if (!text.includes(highlight)) return text;
  const [before, ...rest] = text.split(highlight);
  return (
    <>
      {before}
      <span>{highlight}</span>
      {rest.join(highlight)}
    </>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const { data: all = [] } = useCourses();
  const [cmsSections, setCmsSections] = useState([]);
  const [bannerDismissed, setBannerDismissed] = useState(() => {
    try {
      return sessionStorage.getItem("dismiss_announcement_bar") === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    let active = true;
    api
      .get("/api/cms")
      .then((res) => {
        if (!active) return;
        const list = res.data?.data ?? res.data;
        if (Array.isArray(list)) setCmsSections(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const heroBanner = cmsSections.find(
    (s) => s.section_key === "hero_banner" && s.is_active
  );
  const announcementBar = cmsSections.find(
    (s) => s.section_key === "announcement_bar" && s.is_active
  );

  const announcementText = announcementBar
    ? [announcementBar.title, announcementBar.content]
        .filter(Boolean)
        .join(" · ")
    : "🎉 নতুন ব্যাচে ভর্তি চলছে: প্রথম ১০০ জনের জন্য ২৫% ছাড় · হেল্পলাইন: ০১৭XX-XXXXXX";

  const heroDescription =
    heroBanner?.content ||
    "SSC, HSC ও Admission ICT এর সম্পূর্ণ প্রস্তুতি: লাইভ ক্লাস, রেকর্ডেড লেকচার, আনলিমিটেড MCQ প্র্যাকটিস ও ২৪ ঘণ্টা ডাউট সলভ।";
  const heroCtaLabel = heroBanner?.cta_label || "কোর্স দেখুন";
  const heroCtaUrl = heroBanner?.cta_url || "/courses";

  return (
    <>
      {!bannerDismissed && (
        <div className="nt relative flex items-center justify-center px-10">
          <span>{announcementText}</span>
          <button
            type="button"
            aria-label="Close announcement"
            onClick={() => {
              setBannerDismissed(true);
              try {
                sessionStorage.setItem("dismiss_announcement_bar", "1");
              } catch {
                // ignore
              }
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full hover:bg-black/10 transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <section className="hero">
        <div className="w">
          <h1>{renderHeroTitle(heroBanner?.title)}</h1>
          <p>{heroDescription}</p>
          <button
            type="button"
            className="b"
            onClick={() => navigate(heroCtaUrl)}
          >
            {heroCtaLabel}
          </button>{" "}
          <button
            type="button"
            className="b g"
            style={{ color: "#fff" }}
            onClick={() => navigate("/register")}
          >
            ফ্রি অ্যাকাউন্ট খুলুন
          </button>
          <div className="cl">
            <div onClick={() => navigate("/courses?level=ssc")}>
              <b>SSC ICT</b>
              <small>নবম-দশম শ্রেণি</small>
            </div>
            <div onClick={() => navigate("/courses?level=hsc")}>
              <b>HSC ICT</b>
              <small>HSC ২০২৭ ও ২০২৮</small>
            </div>
            <div onClick={() => navigate("/courses?level=adm")}>
              <b>Admission ICT</b>
              <small>বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি</small>
            </div>
          </div>
        </div>
      </section>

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
