"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function loginAction(_: any, formData: FormData) {
  const supabase = await createClient();
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { ok: false, message: error.message };

  redirect("/dashboard");
}

export async function signupAction(_: any, formData: FormData) {
  const supabase = await createClient();
  const fullName = String(formData.get("full_name") || "").trim();
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName }, // <-- stored in raw_user_meta_data
    },
  });

  if (error) return { ok: false, message: error.message };

  redirect("/dashboard");
}


export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
