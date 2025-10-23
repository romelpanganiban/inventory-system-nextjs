import React from 'react';


export type ButtonVariant = "primary" | "secondary" | "danger" | "outline";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children?: React.ReactNode;
    variant?: ButtonVariant;
    isLoading?: boolean;
    disabled?: boolean;
};
