"use client";

import { useEffect, useActionState } from "react";
import { toast } from "sonner";
import { signupAction } from "@/app/actions/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const initialState = { ok: true, message: "" };

export default function SignupForm() {
  const [state, formAction] = useActionState(signupAction, initialState);

  useEffect(() => {
    if (!state?.ok && state?.message) toast.error(state.message);
  }, [state]);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Create your account</CardTitle>
        <CardDescription>Start tracking with Cadence</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="you@example.com" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input id="full_name" name="full_name" type="text" placeholder="Full Name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" placeholder="Create a password" required />
          </div>

          <Button type="submit" className="w-full">
            Sign up
          </Button>

          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <a className="underline" href="/login">
              Log in
            </a>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
