"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { Button } from "@/components/ui/Button";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Restock-alert sign-up. There is no backend behind it yet: on submit it
 * validates the address and shows the confirmation. Send `email` to your
 * mailing-list provider where the comment below says so.
 */
export function NewsletterForm() {
  const id = useId();
  const done = useRef<HTMLParagraphElement>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setError("Enter an email address like name@example.com.");
      return;
    }
    setError("");
    // TODO: send `value` to your mailing-list provider here.
    setSent(true);
    requestAnimationFrame(() => {
      if (!done.current) return;
      done.current.focus();
      if (prefersReducedMotion()) return;
      gsap.from(done.current, { y: 16, opacity: 0, duration: 0.6, ease: "expo.out" });
    });
  };

  if (sent) {
    return (
      <p ref={done} tabIndex={-1} className="text-lead outline-none">
        You&rsquo;re on the list. We&rsquo;ll email <strong>{email.trim()}</strong>{" "}
        when the next batch lands.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-xl">
      <label htmlFor={id} className="mb-2 block text-small">
        Email address
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          placeholder="name@example.com"
          className="min-h-13 min-w-0 grow border-[3px] border-stock bg-transparent px-4 text-body text-stock placeholder:text-stock/50 focus-visible:outline-stock focus-visible:shadow-none"
        />
        <Button type="submit" variant="inverse">
          Sign me up
        </Button>
      </div>
      <p id={`${id}-error`} role="alert" className="mt-2 min-h-6 text-small">
        {error}
      </p>
    </form>
  );
}
