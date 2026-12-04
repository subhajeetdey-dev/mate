import { SignupForm } from "@/components/signup-form";
import { COUNTRIES } from "@/lib/countries";

export default function SignupPage() {
  return <SignupForm countries={COUNTRIES} />;
}
