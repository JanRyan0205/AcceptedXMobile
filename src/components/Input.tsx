import { View, Text, TextInput, TextInputProps } from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export default function Input({
  label,
  error,
  className = "",
  ...props
}: InputProps) {
  return (
    <View className="mb-4">
      {label && <Text className="text-slate-700 mb-2">{label}</Text>}
      <TextInput
        className={`h-12 px-4 rounded-xl border ${
          error ? "border-red-500" : "border-slate-200"
        } bg-white ${className}`}
        placeholderTextColor="#9CA3AF"
        {...props}
      />
      {error && <Text className="text-red-500 text-sm mt-1">{error}</Text>}
    </View>
  );
}
