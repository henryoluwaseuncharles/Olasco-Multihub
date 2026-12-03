"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Icon } from "@/components/Icon";
import { adminSignInAction } from "@/app/actions/auth";
import { getFirebaseClientAuth } from "@/lib/firebase-client";

function authErrorMessage(code: string | undefined) {
  switch (code) {
    case "auth/invalid-email":
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Email or password is not correct.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";
    default:
      return "Could not sign in. Please try again.";
  }
}

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      try {
        const credential = await signInWithEmailAndPassword(
          getFirebaseClientAuth(),
          email.trim(),
          password,
        );
        const idToken = await credential.user.getIdToken();
        const result = await adminSignInAction(idToken);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push(result.redirectTo);
        router.refresh();
      } catch (error) {
        const code =
          typeof error === "object" && error && "code" in error
            ? String((error as { code?: unknown }).code)
            : undefined;
        const message = String(error instanceof Error ? error.message : error);
        if (
          message.includes("Failed to find Server Action") ||
          message.includes("was not found on the server") ||
          message.includes("older or newer deployment")
        ) {
          window.location.reload();
          return;
        }
        setError(authErrorMessage(code));
      }
    });
  };

  return (
    <form onSubmit={submit} className="admin-login-form">
      <div className="field">
        <label htmlFor="admin-email">Email</label>
        <input
          id="admin-email"
          className="input"
          type="email"
          autoComplete="email"
          placeholder="admin@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>
      <div className="field">
        <label htmlFor="admin-password">Password</label>
        <input
          id="admin-password"
          className="input"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>

      {error ? (
        <div className="error-banner" role="alert">
          <Icon name="alert" size={16} /> {error}
        </div>
      ) : null}

      <button className="btn btn-primary btn-block" disabled={pending}>
        {pending ? "Signing in?" : "Enter Admin Office"}
      </button>
    </form>
  );
}
