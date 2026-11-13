"use client";

import { Activity, Mail, Pencil, Shield, ShieldCheck, UserCircle, UserCheck } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Reveal } from "@/components/ui/Reveal";
import Select from "@/components/ui/Select";
import TiltCard from "@/components/ui/TiltCard";
import { useToast } from "@/components/ui/Toast";

type ProfileUser = {
  id: string;
  fullName: string;
  alias: string | null;
  gender: string | null;
  country: string | null;
  language: string | null;
  timezone: string | null;
  emailVerified: boolean;
  status: string;
  createdAt: string;
};

const GENDERS = ["Male", "Female", "Other"];
const COUNTRIES = ["United States", "United Kingdom", "Canada", "India", "Other"];
const LANGUAGES = ["English", "Spanish", "French", "Other"];
const TIMEZONES = ["UTC+00:00", "UTC+05:30", "UTC-05:00", "Other"];

const SECURITY_ROWS = [
  { icon: Mail, title: "Email Verification", value: (u: ProfileUser) => (u.emailVerified ? "Verified & Secure" : "Pending verification") },
  { icon: ShieldCheck, title: "Account Security", value: () => "Secured & Active" },
  { icon: UserCheck, title: "Trader Status", value: (u: ProfileUser) => `${u.status} — Accessing Resources` },
  { icon: Activity, title: "Trading Activity", value: () => "Synchronized & Operational" },
];

export default function ProfileView({ user }: { user: ProfileUser }) {
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState({
    fullName: user.fullName,
    alias: user.alias ?? "",
    gender: user.gender ?? "",
    country: user.country ?? "",
    language: user.language ?? "English",
    timezone: user.timezone ?? "",
  });

  const initial = user.fullName.trim().charAt(0).toUpperCase() || "U";
  const created = new Date(user.createdAt);
  const memberSinceShort = created.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const memberSinceFull = created.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const set =
    (field: keyof typeof values) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleEditToggle = async () => {
    if (!editing) {
      setEditing(true);
      return;
    }

    setSaving(true);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSaving(false);

    if (!res.ok) {
      toast("Couldn't save changes. Try again.");
      return;
    }

    toast("Identity parameters updated.");
    setEditing(false);
  };

  return (
    <div className="p-6 lg:p-8">
      <Reveal className="flex flex-col gap-4 rounded-card border border-line bg-panel p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-2 text-white">
            <UserCircle className="size-6" aria-hidden />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Personnel Profile</h1>
            <p className="mt-1 text-sm text-muted">
              Manage your institutional identity and security parameters
            </p>
          </div>
        </div>
        <Button onClick={handleEditToggle} disabled={saving} size="lg">
          <Pencil className="size-4" aria-hidden />
          {saving ? "Saving…" : editing ? "Save Changes" : "Edit Identity"}
        </Button>
      </Reveal>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <Reveal delay={0.05}>
          <TiltCard
            intensity={2}
            className="overflow-hidden rounded-card border border-line bg-panel"
          >
            <div className="relative h-28 bg-gradient-to-r from-accent/30 via-accent-2/20 to-transparent">
              <span className="absolute top-4 right-4 flex flex-col items-end rounded-ctl border border-line bg-bg/60 px-3 py-1.5 text-right backdrop-blur-sm">
                <span className="text-[10px] font-semibold tracking-wider text-accent uppercase">
                  Member Since
                </span>
                <span className="text-sm font-semibold text-text">{memberSinceShort}</span>
              </span>
            </div>

            <div className="-mt-12 flex items-end gap-4 px-6">
              <span className="flex size-24 shrink-0 items-center justify-center rounded-full border-4 border-panel bg-gradient-to-br from-accent to-accent-2 font-display text-4xl font-bold text-white shadow-[0_0_30px_rgba(168,85,247,.4)]">
                {initial}
              </span>
              <div className="pb-1">
                <h2 className="font-display text-xl font-bold">{user.fullName}</h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  Online
                </p>
              </div>
            </div>

            <div className="mt-8 border-t border-line px-6 py-6">
              <h3 className="font-display text-lg font-semibold">Identity Parameters</h3>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <Input
                  label="Full Legal Name"
                  id="profile-name"
                  placeholder="Legal name on record"
                  value={values.fullName}
                  onChange={set("fullName")}
                  disabled={!editing}
                />
                <Input
                  label="Alias / Nickname"
                  id="profile-alias"
                  placeholder="Institutional alias"
                  value={values.alias}
                  onChange={set("alias")}
                  disabled={!editing}
                />
                <Select
                  label="Gender"
                  id="profile-gender"
                  value={values.gender}
                  onChange={set("gender")}
                  disabled={!editing}
                >
                  <option value="">Select Gender</option>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g === "Other" ? "Other / Discrete" : g}
                    </option>
                  ))}
                </Select>
                <Select
                  label="Country"
                  id="profile-country"
                  value={values.country}
                  onChange={set("country")}
                  disabled={!editing}
                >
                  <option value="">Select Country</option>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c === "Other" ? "Other / Custom" : c}
                    </option>
                  ))}
                </Select>
                <Select
                  label="Primary Language"
                  id="profile-language"
                  value={values.language}
                  onChange={set("language")}
                  disabled={!editing}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l === "Other" ? "Other / Custom" : l}
                    </option>
                  ))}
                </Select>
                <Select
                  label="Timezone Node"
                  id="profile-timezone"
                  value={values.timezone}
                  onChange={set("timezone")}
                  disabled={!editing}
                >
                  <option value="">Select Timezone</option>
                  {TIMEZONES.map((t) => (
                    <option key={t} value={t}>
                      {t === "Other" ? "Other / Custom" : t}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </TiltCard>
        </Reveal>

        <div className="flex flex-col gap-6">
          <Reveal delay={0.1} className="rounded-card border border-line bg-panel p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Shield className="size-4 text-accent" aria-hidden />
              Account Security
            </h3>
            <div className="mt-4 flex flex-col gap-2">
              {SECURITY_ROWS.map(({ icon: Icon, title, value }) => (
                <div
                  key={title}
                  className="flex items-center gap-3 rounded-ctl border border-line bg-surface px-3.5 py-3"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-ctl bg-accent/10 text-accent">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text">{title}</p>
                    <p className="truncate text-xs text-muted">{value(user)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.15} className="rounded-card border border-line bg-panel p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Activity className="size-4 text-accent" aria-hidden />
              Network Metadata
            </h3>
            <dl className="mt-4 flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <dt className="text-muted">Identity ID</dt>
                <dd className="font-mono text-text">#{user.id.slice(-8)}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-line pb-3">
                <dt className="text-muted">Member Since</dt>
                <dd className="font-medium text-text">{memberSinceFull}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">Node Status</dt>
                <dd className="font-medium text-emerald-400">Online</dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
