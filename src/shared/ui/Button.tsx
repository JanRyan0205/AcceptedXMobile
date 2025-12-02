import { TouchableOpacity, Text, TouchableOpacityProps } from "react-native";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secondary" | "outline";
}

export default function Button({
  title,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case "primary":
        return "bg-orange-500";
      case "secondary":
        return "bg-slate-700";
      case "outline":
        return "bg-transparent border border-slate-300";
      default:
        return "bg-orange-500";
    }
  };

  const getTextStyles = () => {
    switch (variant) {
      case "outline":
        return "text-slate-700";
      default:
        return "text-white";
    }
  };

  return (
    <TouchableOpacity
      className={`h-12 rounded-full items-center justify-center ${getVariantStyles()} ${className}`}
      {...props}
    >
      <Text className={`font-semibold ${getTextStyles()}`}>{title}</Text>
    </TouchableOpacity>
  );
}
