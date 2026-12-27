
import { Formik } from "formik";

import { instructorSchema } from "../../utils/validation";
import { pick } from "../../utils/image";
import { FormInput } from "../ui";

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
        handleSubmit,
        setFieldValue,
      }) => (
        <form className="c space-y-3" onSubmit={handleSubmit} noValidate>
          <h3>শিক্ষক যোগ করুন</h3>

          <FormInput
            name="name"
            placeholder="নাম"
          />

          <FormInput
            name="role"
            placeholder="পরিচিতি (যেমন: ICT Specialist)"
          />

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
