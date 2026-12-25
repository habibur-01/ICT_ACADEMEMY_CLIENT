import { useContext } from "react";
import { FormikContext } from "formik";

/**
 * Reusable text/number/textarea field that integrates automatically with Formik
 * when rendered inside a <Formik> provider, and also works as a standard
 * controlled input when value/onChange props are supplied directly.
 */
export default function FormInput({
  name,
  label,
  type = "text",
  as = "input",
  rows = 4,
  placeholder,
  icon: Icon,
  required = false,
  helperText,
  value: propValue,
  onChange: propOnChange,
  onBlur: propOnBlur,
  error: propError,
  touched: propTouched,
  className = "",
  containerClassName = "",
  labelClassName = "",
  id,
  ...rest
}) {
  const formik = useContext(FormikContext);
  const isFormikBound = Boolean(formik && name && propValue === undefined);

  const value = isFormikBound
    ? formik.values?.[name] ?? ""
    : propValue ?? "";

  const handleChange = propOnChange || (isFormikBound ? formik.handleChange : undefined);
  const handleBlur = propOnBlur || (isFormikBound ? formik.handleBlur : undefined);

  const errorMessage =
    propError !== undefined
      ? propError
      : isFormikBound && formik.touched?.[name]
        ? formik.errors?.[name]
        : undefined;

  const isTouched =
    propTouched !== undefined
      ? propTouched
      : isFormikBound
        ? Boolean(formik.touched?.[name])
        : Boolean(errorMessage);

  const showError = Boolean(isTouched && errorMessage);
  const fieldId = id || (name ? `field-${name}` : undefined);

  const baseClasses =
    "w-full rounded-xl border bg-slate-50 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 dark:bg-[#182246] dark:text-white dark:placeholder:text-slate-400 dark:focus:bg-[#182246]";
  const stateClasses = showError
    ? "border-red-400 focus:border-red-400 focus:ring-red-100 dark:border-red-500"
    : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100 dark:border-slate-700 dark:focus:border-indigo-400";

  const paddingClasses =
    as === "textarea"
      ? "px-4 py-3.5 resize-y"
      : Icon
        ? "h-12 pl-11 pr-4"
        : "h-11 px-3.5";

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={fieldId}
          className={`block text-sm font-semibold text-slate-700 dark:text-slate-200 ${labelClassName}`}
        >
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        {Icon && as !== "textarea" && (
          <Icon
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}

        {as === "textarea" ? (
          <textarea
            id={fieldId}
            name={name}
            rows={rows}
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={showError || undefined}
            className={`${baseClasses} ${stateClasses} ${paddingClasses} ${className}`}
            {...rest}
          />
        ) : (
          <input
            id={fieldId}
            type={type}
            name={name}
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={showError || undefined}
            className={`${baseClasses} ${stateClasses} ${paddingClasses} ${className}`}
            {...rest}
          />
        )}
      </div>

      {helperText && !showError && (
        <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
      )}

      {showError && (
        <p className="text-xs font-medium text-red-500">{errorMessage}</p>
      )}
    </div>
  );
}
