import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, disabled = false, ...props }, ref) => (
    <input
      ref={ref}
      className={
        `bg-white/50 p-2 px-4 rounded-2xl  focus:outline-green-700/40 outline-white/80 outline-5 ${disabled ? "opacity-50" : ""}
        ` + className
      }
      {...props}
    />
  ),
);

Input.displayName = "Input";

export default Input;
