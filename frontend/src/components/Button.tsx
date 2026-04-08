import React from "react";

type ButtonVariant = "primary" | "ghost";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const baseClasses = "rounded-2xl px-4 font-medium py-2";
const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-green-800 text-white",
  ghost: "bg-white/50 text-green-800 outline-1 outline-green-800",
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", ...props }, ref) => (
    <button
      ref={ref}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...props}
    />
  ),
);

Button.displayName = "Button";

export default Button;
