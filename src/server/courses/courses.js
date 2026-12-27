import { api } from "../../api/client";
import {
  COURSES_ENDPOINT,
  INSTRUCTORS_ENDPOINT,
  MY_COURSES_ENDPOINT,
} from "../../endpoint";

export const getCourses = async () => {
  const { data } = await api.get(COURSES_ENDPOINT);
  const list = data?.data ?? data;
  return Array.isArray(list) ? list : [];
};

export const getMyCourses = async () => {
  const { data } = await api.get(MY_COURSES_ENDPOINT);
  return data;
};

export const getInstructors = async () => {
  const { data } = await api.get(INSTRUCTORS_ENDPOINT);
  return data;
};