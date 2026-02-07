"use client";

import { useEffect, useActionState } from "react";
import { toast } from "sonner";
import { loginAction } from "@/app/actions/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const initialState = { ok: true, message: "" };

export default function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialState);
``
  useEffect(() => {
    if (!state?.ok && state?.message) toast.error(state.message);
  }, [state]);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>Log in to Cadence</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="you@example.com" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" placeholder="••••••••" required />
          </div>

          <Button type="submit" className="w-full">
            Log in
          </Button>

          <p className="text-sm text-muted-foreground">
            No account?{" "}
            <a className="underline" href="/signup">
              Sign up
            </a>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
