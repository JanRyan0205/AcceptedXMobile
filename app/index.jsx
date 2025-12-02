import { Redirect } from "expo-router";

// This is the entry point - redirect to login
export default function Index() {
  return <Redirect href="/(auth)/login" />;
}
