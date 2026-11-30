"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { contactTopics } from "@/data/site";
import { Button } from "@/components/ui/Button";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Fields = { name: string; email: string; topic: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

const empty: Fields = { name: "", email: "", topic: contactTopics[0], message: "" };

function validate(values: Fields): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Enter your name.";
  if (!EMAIL.test(values.email.trim())) {
    errors.email = "Enter an email address like name@example.com, so we can reply.";
  }
  if (values.message.trim().length < 10) {
    errors.message = "Write a few words so we know how to help.";
  }
  return errors;
}

const fieldClass =
  "w-full border-[3px] border-ink bg-transparent px-4 py-3 text-body placeholder:text-ink/45";
const labelClass = "mb-2 block text-small font-semibold";
const errorClass = "mt-1.5 text-small text-pop";

/**
 * Contact form. There is no backend behind it yet: it validates, then
 * shows the confirmation. Post `values` to your own endpoint or form
 * service where the comment below says so.
 */
export function ContactForm() {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const set = (key: keyof Fields) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    const firstInvalid = (Object.keys(found) as (keyof Fields)[])[0];
    if (firstInvalid) {
      form.current
        ?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
        ?.focus();
      return;
    }
    // TODO: send `values` to your endpoint or form service here.
    setSent(true);
    requestAnimationFrame(() => {
      if (!done.current) return;
      done.current.focus();
      if (prefersReducedMotion()) return;
      gsap.from(done.current.children, {
        y: 24,
        opacity: 0,
        duration: 0.7,
        ease: "expo.out",
        stagger: 0.08,
      });
    });
  };

  if (sent) {
    return (
      <div
        ref={done}
        tabIndex={-1}
        data-theme="paper"
        className="frame bg-stock p-6 outline-none sm:p-8"
      >
        <h2 className="display wdth-125 text-[2rem]">Message sent</h2>
        <p className="mt-4 max-w-[40ch]">
          Thanks, {values.name.trim().split(" ")[0]}. We reply within two
          working days, to {values.email.trim()}.
        </p>
        <div className="mt-6">
          <Button
            variant="outline"
            onClick={() => {
              setValues(empty);
              setSent(false);
            }}
          >
            Send another message
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={form}
      onSubmit={handleSubmit}
      noValidate
      data-theme="paper"
      className="frame space-y-5 bg-stock p-6 sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>
            Your name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={set("name")}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? `${id}-name-error` : undefined}
            className={fieldClass}
          />
          {errors.name && (
            <p id={`${id}-name-error`} className={errorClass}>
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className={labelClass}>
            Email address
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={set("email")}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? `${id}-email-error` : undefined}
            className={fieldClass}
          />
          {errors.email && (
            <p id={`${id}-email-error`} className={errorClass}>
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-topic`} className={labelClass}>
          What&rsquo;s it about?
        </label>
        <div className="relative">
          <select
            id={`${id}-topic`}
            name="topic"
            value={values.topic}
            onChange={set("topic")}
            className={`${fieldClass} appearance-none pr-12`}
          >
            {contactTopics.map((topic) => (
              <option key={topic}>{topic}</option>
            ))}
          </select>
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2"
          >
            <path d="M2 5l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="3" />
          </svg>
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-message`} className={labelClass}>
          Message
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={6}
          value={values.message}
          onChange={set("message")}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? `${id}-message-error` : undefined}
          className={`${fieldClass} resize-y`}
        />
        {errors.message && (
          <p id={`${id}-message-error`} className={errorClass}>
            {errors.message}
          </p>
        )}
      </div>

      <Button type="submit" size="lg">
        Send message
      </Button>
    </form>
  );
}
