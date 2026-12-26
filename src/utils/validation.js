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
  old: Yup.number()
    .transform((v, orig) => (orig === "" || orig === null ? undefined : v))
    .typeError("Regular price must be a number")
    .min(0, "Regular price cannot be negative")
    .optional()
    .nullable(),
  teacher: Yup.string().trim().optional().nullable(),
  category_id: Yup.mixed().optional().nullable(),
  delivery_mode: Yup.string()
    .oneOf(["recorded", "live", "mixed"])
    .optional(),
  live_classes_per_week: Yup.number()
    .transform((v, orig) => (orig === "" || orig === null ? undefined : v))
    .typeError("Must be a number")
    .min(1, "Minimum 1 class/week")
    .max(7, "Maximum 7 classes/week")
    .optional()
    .nullable(),
  about: Yup.string().trim().optional().nullable(),
  minutes: Yup.number()
    .transform((v, orig) => (orig === "" || orig === null ? undefined : v))
    .typeError("Minutes must be a number")
    .min(1, "At least 1 minute")
    .optional()
    .nullable(),
  pass: Yup.number()
    .transform((v, orig) => (orig === "" || orig === null ? undefined : v))
    .typeError("Pass mark must be a number")
    .min(1, "Minimum 1%")
    .max(100, "Maximum 100%")
    .optional()
    .nullable(),
  level: Yup.string().oneOf(["ssc", "hsc", "adm"]).required("Level is required"),
  image: Yup.string().optional().nullable(),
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
