import { View, ViewProps } from "react-native";

interface CardProps extends ViewProps {
  variant?: "default" | "elevated";
}

export default function Card({
  variant = "default",
  className = "",
  children,
  ...props
}: CardProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case "elevated":
        return "bg-white shadow-lg";
      default:
        return "bg-white border border-slate-200";
    }
  };

  return (
    <View
      className={`rounded-xl p-4 ${getVariantStyles()} ${className}`}
      {...props}
    >
      {children}
    </View>
  );
}
