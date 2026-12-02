import { Text } from "@/components/Text";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="flex flex-1 flex-col items-start justify-start gap-component-lg p-component-xl">
      <Text variant="heading-h1">Log in</Text>
      <LoginForm />
    </div>
  );
}
