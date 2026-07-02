"use client";

import { Mail, MessageCircle, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Reveal } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { useToast } from "@/components/ui/Toast";
import { contact } from "@/lib/content";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = { name?: string; email?: string; message?: string };

export default function Contact() {
  const { toast } = useToast();
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});

  const set =
    (field: keyof typeof values) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!values.name.trim()) next.name = "Please tell us your name.";
    if (!EMAIL_RE.test(values.email)) next.email = "Enter a valid email address.";
    if (values.message.trim().length < 10)
      next.message = "Give us a little more detail (10+ characters).";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setValues({ name: "", email: "", message: "" });
    toast("Message sent — we'll get back to you soon.");
  };

  return (
    <section id="contact" className="scroll-mt-24 border-t border-line bg-panel/40">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="Contact"
              title="Talk to a human, not a bot"
              sub="Questions about classes, mentorship, or signals — message us directly and we'll respond fast."
            />

            <Reveal className="mt-10 flex flex-col gap-5" delay={0.1}>
              <a
                href={`mailto:${contact.email}`}
                className="group flex items-center gap-4 text-sm"
              >
                <span className="rounded-ctl border border-line p-2.5 text-muted transition-colors group-hover:border-white/25 group-hover:text-text">
                  <Mail className="size-4" aria-hidden />
                </span>
                <span>
                  <span className="block text-muted">Email</span>
                  <span className="font-mono">{contact.email}</span>
                </span>
              </a>
              <a
                href={contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 text-sm"
              >
                <span className="rounded-ctl border border-line p-2.5 text-muted transition-colors group-hover:border-white/25 group-hover:text-text">
                  <MessageCircle className="size-4" aria-hidden />
                </span>
                <span>
                  <span className="block text-muted">WhatsApp</span>
                  <span className="font-mono">{contact.whatsapp}</span>
                </span>
              </a>
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="group flex items-center gap-4 text-sm">
                <span className="rounded-ctl border border-line p-2.5 text-muted transition-colors group-hover:border-white/25 group-hover:text-text">
                  <Phone className="size-4" aria-hidden />
                </span>
                <span>
                  <span className="block text-muted">Phone</span>
                  <span className="font-mono">{contact.phone}</span>
                </span>
              </a>

              <div className="mt-4">
                <Button href={contact.whatsappUrl} size="lg">
                  Join WhatsApp group
                </Button>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-5 rounded-card border border-line bg-panel p-6 lg:p-8"
            >
              <Input
                label="Name"
                id="contact-name"
                placeholder="Your name"
                value={values.name}
                onChange={set("name")}
                error={errors.name}
                autoComplete="name"
              />
              <Input
                label="Email"
                id="contact-email"
                type="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={set("email")}
                error={errors.email}
                autoComplete="email"
              />
              <Input
                label="Message"
                id="contact-message"
                textarea
                rows={5}
                placeholder="What do you want to learn?"
                value={values.message}
                onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
                error={errors.message}
              />
              <Button type="submit" size="lg" className="mt-1">
                Send message
              </Button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
