
import { Formik } from "formik";

import { instructorSchema } from "../../utils/validation";
import { pick } from "../../utils/image";

const initialValues = {
  name: "",
  role: "",
  photo: "",
};

export default function InstructorForm({
  onSubmit,
  isPending,
}) {
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={instructorSchema}
      onSubmit={(values, { resetForm }) => {
        onSubmit(values, {
          onSuccess: () => resetForm(),
        });
      }}
    >
      {({
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        handleSubmit,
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
            <span className="field-err">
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
            <span className="field-err">
              {errors.role}
            </span>
          )}

          <input
            type="file"
            accept="image/*"
            onChange={pick((image) =>
              setFieldValue("photo", image)
            )}
          />

          {values.photo && (
            <img
              src={values.photo}
              alt="Instructor preview"
              className="tmb"
            />
          )}

          <button type="submit" disabled={isPending}>
            {isPending ? "যোগ হচ্ছে..." : "যোগ করুন"}
          </button>
        </form>
      )}
    </Formik>
  );
}
