import * as Yup from "yup";

export const loginSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(4, "Password must be at least 4 characters")
    .required("Password is required"),
});

export const registerSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .required("Full name is required"),
  email: Yup.string()
    .trim()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

export const enrollSchema = Yup.object({
  method: Yup.string().required("Payment method is required"),
  trx: Yup.string()
    .trim()
    .min(4, "Enter a valid Transaction ID")
    .required("Transaction ID is required"),
});

export const courseSchema = Yup.object({
  title: Yup.string().trim().required("Course title is required"),
  price: Yup.number()
    .typeError("Price must be a number")
    .min(0, "Price cannot be negative")
    .required("Price is required"),
  teacher: Yup.string().trim().required("Instructor name is required"),
  about: Yup.string().trim().required("Course description is required"),
  minutes: Yup.number()
    .typeError("Minutes must be a number")
    .min(1, "At least 1 minute")
    .required("Exam minutes is required"),
  pass: Yup.number()
    .typeError("Pass mark must be a number")
    .min(1, "Minimum 1%")
    .max(100, "Maximum 100%")
    .required("Pass mark is required"),
  level: Yup.string().oneOf(["ssc", "hsc", "adm"]).required(),
});

export const questionSchema = Yup.object({
  q: Yup.string().trim().required("Question text is required"),
  o0: Yup.string().trim().required("Option 1 is required"),
  o1: Yup.string().trim().required("Option 2 is required"),
  o2: Yup.string().trim().required("Option 3 is required"),
  o3: Yup.string().trim().required("Option 4 is required"),
  ans: Yup.string().oneOf(["0", "1", "2", "3"]).required(),
});

export const instructorSchema = Yup.object({
  name: Yup.string().trim().required("Instructor name is required"),
  role: Yup.string().trim().required("Role / designation is required"),
});
