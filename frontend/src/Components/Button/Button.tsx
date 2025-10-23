import React from 'react';
import type { ButtonProps } from './Button.types';
export const Button: React.FC<ButtonProps> = ({
    children,
    variant = "primary",
    isLoading = false,
    disabled = false,
    ...rest
}) => {
    const baseStyles = "px-4 py-2 rounded-xl font-medium transition-colors duration-200";
    const variants = {
        primary: "bg-blue-600 text-white hover:bg-blue-700",
        secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
        danger: "bg-red-600 text-white hover:bg-red-700",
        outline: "border border-gray-400 text-gray-700 hover:bg-gray-100"
    };
    return (
        <button {...rest}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${variants[variant]} ${(disabled || isLoading) ? "opacity-50 cursor-not-allowed": ""}`}
        >
            {children}
        </button>
    );
};
export default Button;

