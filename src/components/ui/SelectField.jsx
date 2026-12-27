import { useContext, useMemo, useState } from "react";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { FormikContext } from "formik";
import { Check, ChevronDown, Search, X } from "lucide-react";

const normalizeOption = (opt) => {
  if (opt !== null && typeof opt === "object") {
    return {
      value: opt.value ?? opt.id ?? opt.code ?? "",
      label: String(opt.label ?? opt.name ?? opt.title ?? opt.value ?? ""),
      description: opt.description,
      disabled: Boolean(opt.disabled),
    };
  }
  return {
    value: opt,
    label: String(opt),
    disabled: false,
  };
};

/**
 * Reusable Select component built on @headlessui/react Listbox.
 * Supports optional built-in search filtering (`searchable`), Formik binding,
 * and standard controlled `value`/`onChange(nextValue)` usage.
 */
export default function SelectField({
  name,
  label,
  options = [],
  value: propValue,
  onChange: propOnChange,
  onBlur: propOnBlur,
  placeholder = "Select an option",
  searchable = false,
  searchPlaceholder = "Search...",
  emptyText = "No matching options",
  icon: Icon,
  required = false,
  disabled = false,
  error: propError,
  touched: propTouched,
  className = "",
  buttonClassName = "",
  labelClassName = "",
  id,
  "aria-label": ariaLabel,
}) {
  const [query, setQuery] = useState("");
  const formik = useContext(FormikContext);
  const isFormikBound = Boolean(formik && name && propValue === undefined);

  const currentValue = isFormikBound
    ? formik.values?.[name] ?? ""
    : propValue ?? "";

  const normalizedOptions = useMemo(
    () => options.map(normalizeOption),
    [options]
  );

  const selectedOption = useMemo(
    () =>
      normalizedOptions.find(
        (opt) => String(opt.value) === String(currentValue)
      ) || null,
    [normalizedOptions, currentValue]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!searchable || !q) return normalizedOptions;
    return normalizedOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.description && opt.description.toLowerCase().includes(q))
    );
  }, [normalizedOptions, query, searchable]);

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

  const handleSelect = (nextVal) => {
    setQuery("");
    if (propOnChange) {
      propOnChange(nextVal);
    } else if (isFormikBound) {
      formik.setFieldValue(name, nextVal);
      formik.setFieldTouched(name, true, false);
    }
    propOnBlur?.();
  };

  const buttonBorderClasses = showError
    ? "border-red-400 focus:border-red-400 focus:ring-red-100 dark:border-red-500"
    : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-100 dark:border-slate-700 dark:focus:border-indigo-400";

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className={`block text-sm font-semibold text-slate-700 dark:text-slate-200 ${labelClassName}`}
        >
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <Listbox
        value={selectedOption ? selectedOption.value : currentValue}
        onChange={handleSelect}
        disabled={disabled}
      >
        <div className="relative">
          <ListboxButton
            id={id}
            aria-label={ariaLabel || label || placeholder}
            className={`relative flex w-full items-center justify-between rounded-xl border bg-slate-50 py-2.5 pr-3 text-left text-sm font-medium outline-none transition focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#182246] dark:text-white dark:focus:bg-[#182246] ${
              Icon ? "pl-10" : "pl-3.5"
            } ${buttonBorderClasses} ${buttonClassName}`}
          >
            {Icon && (
              <Icon
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            )}

            <span
              className={`block truncate ${
                selectedOption
                  ? "text-slate-800 dark:text-white"
                  : "text-slate-400 dark:text-slate-400"
              }`}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>

            <ChevronDown
              size={16}
              className="ml-2 shrink-0 text-slate-400 transition ui-open:rotate-180"
            />
          </ListboxButton>

          <ListboxOptions
            anchor="bottom start"
            transition
            className="z-[9999] mt-1.5 max-h-64 w-(--button-width) min-w-[180px] overflow-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl outline-none transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 dark:border-slate-700 dark:bg-[#131B38]"
          >
            {searchable && (
              <div
                className="sticky top-0 z-10 mb-1.5 bg-white pb-1 dark:bg-[#131B38]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative">
                  <Search
                    size={14}
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    placeholder={searchPlaceholder}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-[#182246] dark:text-white"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Clear search"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {filteredOptions.length === 0 ? (
              <div className="px-3 py-2.5 text-center text-xs text-slate-400">
                {emptyText}
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = String(opt.value) === String(currentValue);
                return (
                  <ListboxOption
                    key={String(opt.value)}
                    value={opt.value}
                    disabled={opt.disabled}
                    className="group relative flex cursor-pointer select-none items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-700 transition data-disabled:cursor-not-allowed data-disabled:opacity-40 data-focus:bg-indigo-50 data-focus:text-indigo-700 dark:text-slate-200 dark:data-focus:bg-indigo-500/20 dark:data-focus:text-indigo-200"
                  >
                    <div className="min-w-0 pr-2">
                      <span
                        className={`block truncate ${
                          isSelected ? "font-semibold" : "font-normal"
                        }`}
                      >
                        {opt.label}
                      </span>
                      {opt.description && (
                        <span className="block truncate text-xs text-slate-400">
                          {opt.description}
                        </span>
                      )}
                    </div>

                    {isSelected && (
                      <Check
                        size={15}
                        className="shrink-0 text-indigo-600 dark:text-indigo-400"
                      />
                    )}
                  </ListboxOption>
                );
              })
            )}
          </ListboxOptions>
        </div>
      </Listbox>

      {showError && (
        <p className="text-xs font-medium text-red-500">{errorMessage}</p>
      )}
    </div>
  );
}
