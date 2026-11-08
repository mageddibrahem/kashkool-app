import { useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { LoaderCircle, Sparkles } from "lucide-react";
import { authClient, GROK_PROVIDERS, signIn } from "@/lib/auth/client";
import { emailAndPasswordEnabled } from "@/lib/auth/email-password";
import { resolveLoginRouteState } from "@/lib/auth/login-route-state";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

const DASHBOARD_PATH = "/";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const { user, isPending } = useCurrentUserState();
  const routeState = resolveLoginRouteState({
    isPending,
    hasUser: user !== null,
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [oauthPending, setOauthPending] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const [formError, setFormError] = useState<string | null>(null);

  if (routeState === "pending") {
    return (
      <main className="grid min-h-dvh place-items-center px-4 text-sm text-muted">
        جاري التحقق من الجلسة...
      </main>
    );
  }
  if (routeState === "redirect_dashboard") {
    return <Navigate to={DASHBOARD_PATH} replace />;
  }

  async function handleEmailLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim()) nextErrors.email = "اكتب البريد الإلكتروني";
    else if (!/^\S+@\S+\.\S+$/.test(email)) {
      nextErrors.email = "صيغة البريد الإلكتروني غير صحيحة";
    }
    if (!password.trim()) nextErrors.password = "اكتب كلمة المرور";
    else if (password.length < 8) {
      nextErrors.password = "كلمة المرور لازم تكون 8 أحرف على الأقل";
    }
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    if (!emailAndPasswordEnabled) {
      setFormError("الدخول بالبريد الإلكتروني غير مفعل حالياً. استخدم أحد الخيارات بالأسفل.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = isSignUp
        ? await authClient.signUp.email({
            name: name.trim() || email.split("@")[0] || "مستخدم كشكول",
            email,
            password,
            callbackURL: DASHBOARD_PATH,
          })
        : await authClient.signIn.email({
            email,
            password,
            callbackURL: DASHBOARD_PATH,
          });
      if (error) throw new Error(error.message ?? "فشل تسجيل الدخول");
      window.location.href = DASHBOARD_PATH;
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "تعذر تسجيل الدخول حالياً");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleProviderLogin(providerId: string) {
    setFormError(null);
    setOauthPending(providerId);
    try {
      await signIn(providerId, { callbackURL: DASHBOARD_PATH });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "تعذر بدء تسجيل الدخول");
    } finally {
      setOauthPending(null);
    }
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-bg px-4 py-8 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,var(--color-sage-soft),transparent_62%),radial-gradient(circle_at_bottom,var(--color-dusk-soft),transparent_58%)]"
      />
      <div className="mx-auto grid w-full max-w-5xl items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="hidden rounded-3xl border border-border bg-bg-elevated/70 p-8 lg:block">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-bg px-3 py-1 text-xs text-muted">
            <Sparkles className="size-4 text-sage" />
            كشكول
          </span>
          <h1 className="mt-6 text-3xl font-semibold text-fg">أهلاً بيك في كشكول</h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-muted">
            نظّم مذاكرتك، راجع النوتس، وحوّل ملفاتك لأسئلة واختبارات سريعة من مكان واحد.
          </p>
        </section>

        <section className="rounded-3xl border border-border bg-bg-elevated p-5 shadow-[var(--shadow-soft)] sm:p-7">
          <div className="mb-6 space-y-2 text-center lg:text-right">
            <p className="text-xs text-muted">{isSignUp ? "إنشاء حساب" : "تسجيل الدخول"}</p>
            <h2 className="text-2xl font-semibold text-fg">
              {isSignUp ? "اعمل حسابك في كشكول" : "ابدأ جلستك الآن"}
            </h2>
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-4" noValidate>
            {isSignUp ? (
              <label className="block space-y-2 text-sm">
                <span className="text-muted">الاسم</span>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  className="h-12 w-full rounded-xl border border-border bg-bg px-3 outline-none transition focus:border-border-strong"
                  placeholder="اسمك"
                  disabled={submitting || oauthPending !== null}
                />
              </label>
            ) : null}
            <label className="block space-y-2 text-sm">
              <span className="text-muted">البريد الإلكتروني</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                className="h-12 w-full rounded-xl border border-border bg-bg px-3 outline-none transition focus:border-border-strong"
                placeholder="name@example.com"
                disabled={submitting || oauthPending !== null}
              />
              {errors.email ? <span className="text-xs text-danger">{errors.email}</span> : null}
            </label>

            <label className="block space-y-2 text-sm">
              <span className="text-muted">كلمة المرور</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                className="h-12 w-full rounded-xl border border-border bg-bg px-3 outline-none transition focus:border-border-strong"
                placeholder="••••••••"
                disabled={submitting || oauthPending !== null}
              />
              {errors.password ? (
                <span className="text-xs text-danger">{errors.password}</span>
              ) : null}
            </label>

            <button
              type="submit"
              disabled={submitting || oauthPending !== null}
              className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-sage px-4 text-sm font-semibold text-bg transition hover:brightness-105 disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="ml-2 size-4 animate-spin" />
                  جاري تسجيل الدخول...
                </>
              ) : (
                isSignUp ? "إنشاء الحساب" : "تسجيل الدخول"
              )}
            </button>
          </form>

          <button
            type="button"
            className="mt-4 w-full text-center text-sm text-muted underline-offset-4 hover:text-fg hover:underline"
            onClick={() => {
              setIsSignUp((current) => !current);
              setErrors({});
              setFormError(null);
            }}
          >
            {isSignUp ? "عندك حساب؟ سجّل الدخول" : "مستخدم جديد؟ اعمل حساب"}
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-border" />
            أو
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-2">
            {GROK_PROVIDERS.map((provider) => {
              const pending = oauthPending === provider.providerId;
              return (
                <button
                  key={provider.providerId}
                  type="button"
                  onClick={() => {
                    void handleProviderLogin(provider.providerId);
                  }}
                  disabled={submitting || oauthPending !== null}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border bg-bg px-3 text-sm font-medium transition hover:bg-bg-subtle disabled:cursor-wait disabled:opacity-70"
                >
                  {pending ? (
                    <>
                      <LoaderCircle className="ml-2 size-4 animate-spin" />
                      جاري المتابعة...
                    </>
                  ) : (
                    `المتابعة عبر ${provider.label}`
                  )}
                </button>
              );
            })}
          </div>

          {formError ? (
            <p role="alert" className="mt-4 rounded-xl border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-danger">
              {formError}
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}
