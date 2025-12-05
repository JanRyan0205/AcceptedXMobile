import { View, Text, TextInput, Pressable } from "react-native";

interface AuthFormProps {
  email: string;
  password: string;
  showPassword: boolean;
  onEmailChange: (text: string) => void;
  onPasswordChange: (text: string) => void;
  onTogglePassword: () => void;
}

export default function AuthForm({
  email,
  password,
  showPassword,
  onEmailChange,
  onPasswordChange,
  onTogglePassword,
}: AuthFormProps) {
  return (
    <>
      {/* Email */}
      <Text className="text-slate-700 mb-2">Email</Text>
      <TextInput
        className="h-12 px-4 rounded-xl border border-slate-200 bg-white"
        placeholder="Enter email address"
        placeholderTextColor="#9CA3AF"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={onEmailChange}
      />

      {/* Password */}
      <Text className="text-slate-700 mt-4 mb-2">Password</Text>
      <View className="flex-row items-center h-12 px-4 rounded-xl border border-slate-200 bg-white">
        <TextInput
          className="flex-1"
          placeholder="Enter password"
          placeholderTextColor="#9CA3AF"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={onPasswordChange}
        />
        <Pressable onPress={onTogglePassword}>
          <Text className="text-slate-400 text-xs">
            {showPassword ? "HIDE" : "SHOW"}
          </Text>
        </Pressable>
      </View>

      <Pressable className="self-end mt-2">
        <Text className="text-slate-500">Forgot Password?</Text>
      </Pressable>
    </>
  );
}
