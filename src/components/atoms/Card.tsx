import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "bordered" | "shadow" | "glass";
  padding?: "sm" | "md" | "lg" | "none";
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  variant = "shadow",
  padding = "md",
  children,
  className = "",
  ...props
}) => {
  const variantStyles: Record<string, string> = {
    default: "bg-white",
    bordered: "bg-white border border-gray-200",
    shadow: "bg-white shadow-md",
    glass: "bg-white/10 backdrop-blur-md border border-white/20",
  };

  const paddingStyles: Record<string, string> = {
    sm: "p-3",
    md: "p-6",
    lg: "p-8",
    none: "",
  };

  return (
    <div
      className={`
        rounded-lg transition-all duration-200
        ${variantStyles[variant]} ${paddingStyles[padding]} ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  subtitle,
  action,
  className = "",
  children,
  ...props
}) => {
  return (
    <div
      className={`flex justify-between items-start mb-4 ${className}`}
      {...props}
    >
      <div>
        {title && <h3 className="text-lg font-bold text-gray-900">{title}</h3>}
        {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
      {children}
    </div>
  );
};

interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const CardBody: React.FC<CardBodyProps> = ({
  children,
  className = "",
  ...props
}) => {
  return (
    <div className={`text-gray-700 ${className}`} {...props}>
      {children}
    </div>
  );
};

interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const CardFooter: React.FC<CardFooterProps> = ({
  children,
  className = "",
  ...props
}) => {
  return (
    <div
      className={`border-t border-gray-200 mt-4 pt-4 flex justify-end gap-2 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
