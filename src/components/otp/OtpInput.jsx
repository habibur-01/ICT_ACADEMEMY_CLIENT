
import { useRef, useState } from "react";

export default function OtpInput({
  length = 6,
  onSubmit,
  inputProps = {},
  disabled = false,
}) {
  const [otp, setOtp] = useState(
    Array(length).fill("")
  );

  const inputRefs = useRef([]);

  const focusInput = (index) => {
    if (index >= 0 && index < length) {
      inputRefs.current[index]?.focus();
    }
  };

  const handleChange = (value, index) => {
    const digit = value.replace(/\D/g, "");

    // Handle paste or multiple characters
    if (digit.length > 1) {
      const nextOtp = [...otp];

      digit
        .slice(0, length - index)
        .split("")
        .forEach((char, i) => {
          nextOtp[index + i] = char;
        });

      setOtp(nextOtp);

      const nextIndex = Math.min(
        index + digit.length,
        length - 1
      );

      focusInput(nextIndex);
      return;
    }

    const nextOtp = [...otp];
    nextOtp[index] = digit;

    setOtp(nextOtp);

    if (digit && index < length - 1) {
      focusInput(index + 1);
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      e.preventDefault();

      const nextOtp = [...otp];

      if (nextOtp[index]) {
        nextOtp[index] = "";
        setOtp(nextOtp);
      } else if (index > 0) {
        nextOtp[index - 1] = "";
        setOtp(nextOtp);
        focusInput(index - 1);
      }

      return;
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusInput(index - 1);
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      focusInput(index + 1);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const value = otp.join("");

    if (value.length !== length) return;

    onSubmit?.(value);
  };

  const handlePaste = (e, index) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "");

    if (!pasted) return;

    const nextOtp = [...otp];

    pasted
      .slice(0, length - index)
      .split("")
      .forEach((char, i) => {
        nextOtp[index + i] = char;
      });

    setOtp(nextOtp);

    focusInput(
      Math.min(index + pasted.length, length - 1)
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex gap-2">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={digit}
            disabled={disabled}
            onChange={(e) =>
              handleChange(e.target.value, index)
            }
            onKeyDown={(e) =>
              handleKeyDown(e, index)
            }
            onPaste={(e) =>
              handlePaste(e, index)
            }
            {...inputProps}
          />
        ))}
      </div>

      <button
        type="submit"
        disabled={disabled || otp.some((x) => !x)}
      >
        Verify OTP
      </button>
    </form>
  );
}
