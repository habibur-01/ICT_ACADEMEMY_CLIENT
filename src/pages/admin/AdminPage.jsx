import { useState } from "react";
import { Formik } from "formik";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";
import { LV } from "../../data/constants";
import { useCourses, useInstructors } from "../../hooks/useCourses";
import {
  courseSchema,
  questionSchema,
  instructorSchema,
} from "../../utils/validation";
import { tkn } from "../../utils/format";
import { pick } from "../../utils/image";

export function AdminPage() {
  const E = { q: "", o0: "", o1: "", o2: "", o3: "", ans: "0" },
    C0 = {
      title: "",
      level: "ssc",
      price: "",
      teacher: "",
      about: "",
      minutes: "10",
      pass: "40",
      image: "",
    };

  const queryClient = useQueryClient();
  const { data: all = [] } = useCourses();
  const { data: team = [] } = useInstructors();

  const [tab, st] = useState("Overview"),
    [cid, scid] = useState("");

  const { data: stats } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => api.get("/admin/stats"),
  });
  const { data: students = [] } = useQuery({
    queryKey: ["admin", "students"],
    queryFn: () => api.get("/admin/students"),
  });
  const { data: messages = [] } = useQuery({
    queryKey: ["admin", "messages"],
    queryFn: () => api.get("/admin/messages"),
  });
  const { data: qs = [] } = useQuery({
    queryKey: ["admin", "questions", cid],
    queryFn: () => api("/admin/questions/" + cid),
    enabled: !!cid,
  });

  const bad = (e) => alert(e.message);
  const refreshCourses = () => {
    queryClient.invalidateQueries({ queryKey: ["courses"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
  };

  const addCourse = useMutation({
    mutationFn: (payload) => api("/admin/courses", "POST", payload),
    onSuccess: refreshCourses,
    onError: bad,
  });

  const addQuestion = useMutation({
    mutationFn: (payload) => api("/admin/questions", "POST", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "questions", cid] });
      refreshCourses();
    },
    onError: bad,
  });

  const addInstructor = useMutation({
    mutationFn: (payload) => api("/admin/instructors", "POST", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructors"] });
    },
    onError: bad,
  });

  return (
    <div className="dash">
      <div className="sd">
        <div style={{ fontWeight: 700, padding: "6px 14px 14px" }}>
          Admin Panel
        </div>
        {[
          ["Overview", "📊 Overview"],
          ["Courses", "📚 কোর্স"],
          ["Exams", "📝 MCQ পরীক্ষা"],
          ["Team", "👨‍🏫 শিক্ষক"],
          ["Students", "👥 স্টুডেন্ট"],
          ["Messages", "💬 মেসেজ"],
        ].map(([t, l]) => (
          <a key={t} className={tab === t ? "on" : ""} onClick={() => st(t)}>
            {l}
          </a>
        ))}
      </div>
      <div className="mn">
        <h2 style={{ marginTop: 0 }}>{tab}</h2>
        {tab === "Overview" && (
          <div className="st">
            {[
              ["Students", stats?.students],
              ["Courses", stats?.courses],
              ["Enrollments", stats?.enrollments],
              ["Revenue", tkn(stats?.revenue)],
              ["Exams taken", stats?.exams],
            ].map(([k, v]) => (
              <div className="c" key={k}>
                <b>{v ?? 0}</b>
                <span>{k}</span>
              </div>
            ))}
          </div>
        )}
        {tab === "Courses" && (
          <>
            <Formik
              initialValues={C0}
              validationSchema={courseSchema}
              onSubmit={(values, { resetForm }) => {
                addCourse.mutate(values, { onSuccess: () => resetForm() });
              }}
            >
              {({
                errors,
                touched,
                handleSubmit,
                handleChange,
                handleBlur,
                values,
                setFieldValue,
              }) => (
                <form className="c" onSubmit={handleSubmit} noValidate>
                  <h3>Add course</h3>
                  {[
                    ["title", "Title"],
                    ["price", "Price (BDT)"],
                    ["teacher", "Instructor"],
                    ["about", "About"],
                    ["minutes", "Exam minutes"],
                    ["pass", "Pass mark %"],
                  ].map(([k, l]) => (
                    <div key={k}>
                      <input
                        name={k}
                        placeholder={l}
                        value={values[k]}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      {touched[k] && errors[k] && (
                        <span className="field-err" style={{ marginTop: -6, marginBottom: 8 }}>
                          {errors[k]}
                        </span>
                      )}
                    </div>
                  ))}
                  <select
                    name="level"
                    value={values.level}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  >
                    <option value="ssc">SSC</option>
                    <option value="hsc">HSC</option>
                    <option value="adm">Admission</option>
                  </select>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={pick((v) => setFieldValue("image", v))}
                  />
                  {values.image && (
                    <img
                      className="cimg"
                      style={{ maxWidth: 240 }}
                      src={values.image}
                    />
                  )}
                  <button type="submit" disabled={addCourse.isPending}>
                    {addCourse.isPending ? "Adding..." : "Add course"}
                  </button>
                </form>
              )}
            </Formik>
            <table>
              <tbody>
                {all.map((x) => (
                  <tr key={x.id}>
                    <td>{x.title}</td>
                    <td>{LV[x.level]}</td>
                    <td>{tkn(x.price)}</td>
                    <td>{x.qn} MCQ</td>
                    <td>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ width: 170 }}
                        onChange={pick((v) =>
                          api("/admin/courses/" + x.id + "/image", "PUT", {
                            image: v,
                          }).then(refreshCourses),
                        )}
                      />
                    </td>
                    <td>
                      <button
                        onClick={() =>
                          confirm("Delete this course?") &&
                          api("/admin/courses/" + x.id, "DELETE").then(
                            refreshCourses,
                          )
                        }
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        {tab === "Exams" && (
          <>
            <select value={cid} onChange={(e) => scid(e.target.value)}>
              <option value="">Select course</option>
              {all.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.title}
                </option>
              ))}
            </select>
            {cid && (
              <>
                <Formik
                  initialValues={E}
                  validationSchema={questionSchema}
                  onSubmit={(values, { resetForm }) => {
                    addQuestion.mutate(
                      {
                        course_id: cid,
                        q: values.q,
                        opts: [values.o0, values.o1, values.o2, values.o3],
                        ans: values.ans,
                      },
                      { onSuccess: () => resetForm() },
                    );
                  }}
                >
                  {({
                    errors,
                    touched,
                    handleSubmit,
                    handleChange,
                    handleBlur,
                    values,
                  }) => (
                    <form className="c" onSubmit={handleSubmit} noValidate>
                      <input
                        name="q"
                        placeholder="Question"
                        value={values.q}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      {touched.q && errors.q && (
                        <span className="field-err" style={{ marginTop: -6, marginBottom: 8 }}>
                          {errors.q}
                        </span>
                      )}
                      {[0, 1, 2, 3].map((i) => {
                        const key = "o" + i;
                        return (
                          <div key={i}>
                            <input
                              name={key}
                              placeholder={"Option " + (i + 1)}
                              value={values[key]}
                              onChange={handleChange}
                              onBlur={handleBlur}
                            />
                            {touched[key] && errors[key] && (
                              <span className="field-err" style={{ marginTop: -6, marginBottom: 8 }}>
                                {errors[key]}
                              </span>
                            )}
                          </div>
                        );
                      })}
                      <select
                        name="ans"
                        value={values.ans}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      >
                        {[0, 1, 2, 3].map((i) => (
                          <option key={i} value={i}>
                            Correct: Option {i + 1}
                          </option>
                        ))}
                      </select>
                      <button type="submit" disabled={addQuestion.isPending}>
                        {addQuestion.isPending ? "Adding..." : "Add question"}
                      </button>
                    </form>
                  )}
                </Formik>
                {qs.map((x) => (
                  <div className="c" key={x.id}>
                    {x.q} <small>(answer: {x.opts[x.ans]})</small>{" "}
                    <button
                      onClick={() =>
                        api("/admin/questions/" + x.id, "DELETE").then(() => {
                          queryClient.invalidateQueries({
                            queryKey: ["admin", "questions", cid],
                          });
                          refreshCourses();
                        })
                      }
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </>
            )}
          </>
        )}
        {tab === "Team" && (
          <>
            <Formik
              initialValues={{ name: "", role: "", photo: "" }}
              validationSchema={instructorSchema}
              onSubmit={(values, { resetForm }) => {
                addInstructor.mutate(values, { onSuccess: () => resetForm() });
              }}
            >
              {({
                errors,
                touched,
                handleSubmit,
                handleChange,
                handleBlur,
                values,
                setFieldValue,
              }) => (
                <form className="c" onSubmit={handleSubmit} noValidate>
                  <h3>শিক্ষক যোগ করুন</h3>
                  <input
                    name="name"
                    placeholder="নাম"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {touched.name && errors.name && (
                    <span className="field-err" style={{ marginTop: -6, marginBottom: 8 }}>
                      {errors.name}
                    </span>
                  )}
                  <input
                    name="role"
                    placeholder="পরিচিতি (যেমন: ICT Specialist)"
                    value={values.role}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {touched.role && errors.role && (
                    <span className="field-err" style={{ marginTop: -6, marginBottom: 8 }}>
                      {errors.role}
                    </span>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={pick((v) => setFieldValue("photo", v))}
                  />
                  <button type="submit" disabled={addInstructor.isPending}>
                    {addInstructor.isPending ? "যোগ হচ্ছে..." : "যোগ করুন"}
                  </button>
                </form>
              )}
            </Formik>
            <table>
              <tbody>
                {team.map((x) => (
                  <tr key={x.id}>
                    <td>
                      {x.photo ? <img className="tmb" src={x.photo} /> : "—"}
                    </td>
                    <td>{x.name}</td>
                    <td>{x.role}</td>
                    <td>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ width: 170 }}
                        onChange={pick((v) =>
                          api("/admin/instructors/" + x.id + "/photo", "PUT", {
                            image: v,
                          }).then(() =>
                            queryClient.invalidateQueries({
                              queryKey: ["instructors"],
                            }),
                          ),
                        )}
                      />
                    </td>
                    <td>
                      <button
                        onClick={() =>
                          api("/admin/instructors/" + x.id, "DELETE").then(() =>
                            queryClient.invalidateQueries({
                              queryKey: ["instructors"],
                            }),
                          )
                        }
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        {tab === "Students" && (
          <table>
            <tbody>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Courses</th>
              </tr>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.courses}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === "Messages" &&
          messages.map((m) => (
            <div className="c" key={m.id}>
              <b>{m.name}</b> {m.phone}
              <p>{m.msg}</p>
              <small>{m.at}</small>
            </div>
          ))}
      </div>
    </div>
  );
}
