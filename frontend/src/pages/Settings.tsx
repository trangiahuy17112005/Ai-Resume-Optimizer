import { useState } from "react";
import type {
  ChangeEvent,
  FormEvent,
  ReactElement,
  ReactNode,
} from "react";
import { Sun, Moon, Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../components/ui/Tabs";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/UIContext";
import { authApi } from "../services/auth";
import { cn } from "../lib/utils";

type ThemeValue = "light" | "dark";

interface FieldLabelProps {
  children: ReactNode;
}

interface ThemeOptionProps {
  value: ThemeValue;
  label: string;
  icon: LucideIcon;
  current: ThemeValue;
  onSelect: (value: ThemeValue) => void;
}

function FieldLabel({ children }: FieldLabelProps): ReactElement {
  return (
    <label className="text-xs font-medium text-[var(--ink-muted)] mb-1.5 block">
      {children}
    </label>
  );
}

function ProfileSection(): ReactElement {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const userName = user && user.name ? user.name : "";
  const userEmail = user && user.email ? user.email : "";
  const initial =
    user && user.name && user.name.length > 0
      ? user.name.charAt(0).toUpperCase()
      : "?";
  const [name, setName] = useState<string>(userName);
  const [saving, setSaving] = useState<boolean>(false);

  const dirty = name.trim() !== userName && name.trim().length > 0;

  async function onSave(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!dirty) return;

    setSaving(true);

    try {
      await updateProfile({ name: name.trim() });
      toast.success("Profile updated");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong.";
      toast.error("Couldn't update profile", message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card padding="lg" className="max-w-2xl">
      <CardHeader>
        <div>
          <CardTitle className="text-base">Profile</CardTitle>
          <CardDescription className="mt-1">
            Your display name appears on the dashboard greeting and on your
            resumes.
          </CardDescription>
        </div>
      </CardHeader>

      <form onSubmit={onSave} className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] font-semibold flex items-center justify-center text-lg ring-2 ring-[var(--surface)] shrink-0">
            {initial}
          </div>
          <div className="text-xs text-[var(--ink-muted)]">
            Avatar is generated from your initial.
          </div>
        </div>

        <div>
          <FieldLabel>Full name</FieldLabel>
          <Input
            value={name}
            onChange={(event: ChangeEvent<HTMLInputElement>): void =>
              setName(event.target.value)
            }
            maxLength={80}
            placeholder="Your name"
          />
        </div>

        <div>
          <FieldLabel>Email</FieldLabel>
          <Input value={userEmail} disabled />
          <p className="text-[11px] text-[var(--ink-muted)] mt-1.5">
            Email changes aren&apos;t supported yet.
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={!dirty || saving}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function ThemeOption({
  value,
  label,
  icon: Icon,
  current,
  onSelect,
}: ThemeOptionProps): ReactElement {
  const active = current === value;

  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={cn(
        "relative flex-1 flex flex-col items-start gap-3 p-4 rounded-2xl border text-left transition-all",
        active
          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
          : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)]"
      )}
    >
      <div
        className={cn(
          "h-9 w-9 rounded-xl flex items-center justify-center",
          active
            ? "bg-[var(--surface)] text-[var(--accent-strong)]"
            : "bg-[var(--surface-2)] text-[var(--ink-muted)]"
        )}
      >
        <Icon size={16} />
      </div>
      <div>
        <div className="text-sm font-semibold text-[var(--ink)]">{label}</div>
        <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
          {value === "light" ? "Soft, airy blue tones" : "Calm, low-glare night"}
        </div>
      </div>
      {active && (
        <span className="absolute top-3 right-3 h-5 w-5 rounded-full bg-[var(--ink)] text-[var(--bg)] flex items-center justify-center">
          <Check size={12} />
        </span>
      )}
    </button>
  );
}

function AppearanceSection(): ReactElement {
  const { theme, setTheme } = useTheme();

  return (
    <Card padding="lg" className="max-w-2xl">
      <CardHeader>
        <div>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription className="mt-1">
            Pick a theme. Your choice is remembered on this device.
          </CardDescription>
        </div>
      </CardHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <ThemeOption
          value="light"
          label="Light"
          icon={Sun}
          current={theme}
          onSelect={setTheme}
        />
        <ThemeOption
          value="dark"
          label="Dark"
          icon={Moon}
          current={theme}
          onSelect={setTheme}
        />
      </div>
    </Card>
  );
}

function PasswordSection(): ReactElement {
  const toast = useToast();
  const [currentPassword, setCurrent] = useState<string>("");
  const [newPassword, setNext] = useState<string>("");
  const [confirm, setConfirm] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);

  const newTooShort = newPassword.length > 0 && newPassword.length < 8;
  const mismatch = confirm.length > 0 && confirm !== newPassword;
  const canSubmit =
    currentPassword.length > 0 &&
    newPassword.length >= 8 &&
    confirm === newPassword &&
    !saving;

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!canSubmit) return;

    setSaving(true);

    try {
      await authApi.changePassword({ currentPassword, newPassword });
      toast.success("Password changed");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong.";
      toast.error("Couldn't change password", message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card padding="lg" className="max-w-2xl">
      <CardHeader>
        <div>
          <CardTitle className="text-base">Password</CardTitle>
          <CardDescription className="mt-1">
            Use at least 8 characters. Mix letters, numbers, and a symbol for a
            stronger password.
          </CardDescription>
        </div>
      </CardHeader>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <FieldLabel>Current password</FieldLabel>
          <Input
            type="password"
            value={currentPassword}
            onChange={(event: ChangeEvent<HTMLInputElement>): void =>
              setCurrent(event.target.value)
            }
            autoComplete="current-password"
          />
        </div>

        <div>
          <FieldLabel>New password</FieldLabel>
          <Input
            type="password"
            value={newPassword}
            onChange={(event: ChangeEvent<HTMLInputElement>): void =>
              setNext(event.target.value)
            }
            autoComplete="new-password"
          />
          {newTooShort && (
            <p className="text-[11px] text-[var(--danger)] mt-1.5">
              Needs to be at least 8 characters.
            </p>
          )}
        </div>

        <div>
          <FieldLabel>Confirm new password</FieldLabel>
          <Input
            type="password"
            value={confirm}
            onChange={(event: ChangeEvent<HTMLInputElement>): void =>
              setConfirm(event.target.value)
            }
            autoComplete="new-password"
          />
          {mismatch && (
            <p className="text-[11px] text-[var(--danger)] mt-1.5">
              Passwords don&apos;t match.
            </p>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={!canSubmit}>
            {saving ? "Updating..." : "Update password"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function Settings(): ReactElement {
  const [tab, setTab] = useState<string>("profile");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your account, look & feel, and password."
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
        </TabsList>

        <div className="mt-6">
          <TabsContent value="profile">
            <ProfileSection />
          </TabsContent>
          <TabsContent value="appearance">
            <AppearanceSection />
          </TabsContent>
          <TabsContent value="password">
            <PasswordSection />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}