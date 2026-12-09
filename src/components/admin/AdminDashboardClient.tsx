"use client";

import * as React from "react";
import Link from "next/link";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from "firebase/auth";
import {
  ShieldCheck,
  LogOut,
  ExternalLink,
  Loader2,
  CheckCircle2,
  AlertCircle,
  User,
  Briefcase,
  FolderKanban,
  BookOpen,
} from "lucide-react";
import {
  createGoogleAdminProvider,
  getAllowedAdminEmailClient,
  getFirebaseClientAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebaseClient";
import {
  DEFAULT_PROFILE_CONTENT,
  type ProfileContent,
} from "@/lib/portfolioDefaults";
import type { ManagedBlogPost, ManagedProject } from "@/lib/portfolioStore";
import { AdminProfileTab } from "./AdminProfileTab";
import { AdminAboutTab } from "./AdminAboutTab";
import { AdminProjectsTab } from "./AdminProjectsTab";
import { AdminBlogsTab } from "./AdminBlogsTab";
import {
  FullScreenBand,
  HatchedSeparator,
  SectionHeaderBand,
  WidthDimensionRule,
} from "@/components/ui/ArchitecturalLayout";

type AdminTab = "profile" | "about" | "projects" | "blogs";

interface AdminStatusResponse {
  admin: { uid: string; email: string };
  config: {
    firebaseConfigured: boolean;
    adminEmailConfigured: boolean;
    cloudinaryConfigured: boolean;
    cloudinaryCloudName: string;
  };
  firestoreCounts: {
    hasProfile: boolean;
    projects: number;
    blogs: number;
  };
}

export function AdminDashboardClient() {
  const firebaseReady = isFirebaseClientConfigured();
  const allowedEmail = getAllowedAdminEmailClient();

  const [authLoading, setAuthLoading] = React.useState(() =>
    isFirebaseClientConfigured(),
  );
  const [user, setUser] = React.useState<FirebaseUser | null>(null);
  const [authError, setAuthError] = React.useState<string | null>(null);

  const [activeTab, setActiveTab] = React.useState<AdminTab>("profile");
  const [statusData, setStatusData] =
    React.useState<AdminStatusResponse | null>(null);
  const [dataLoading, setDataLoading] = React.useState(false);

  const [profile, setProfile] = React.useState<ProfileContent>(
    DEFAULT_PROFILE_CONTENT,
  );
  const [projects, setProjects] = React.useState<ManagedProject[]>([]);
  const [blogs, setBlogs] = React.useState<ManagedBlogPost[]>([]);

  const [savingProfile, setSavingProfile] = React.useState(false);
  const [toast, setToast] = React.useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  const notify = React.useCallback((type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const getIdToken = React.useCallback(async (): Promise<string | null> => {
    const auth = getFirebaseClientAuth();
    const current = auth?.currentUser;
    if (!current) return null;
    return current.getIdToken(true);
  }, []);

  const loadAllAdminData = React.useCallback(
    async (fbUser: FirebaseUser) => {
      setDataLoading(true);
      try {
        const token = await fbUser.getIdToken();
        const headers = { Authorization: `Bearer ${token}` };

        const [statusRes, profileRes, projectsRes, blogsRes] =
          await Promise.all([
            fetch("/api/admin/status", { headers }),
            fetch("/api/admin/profile", { headers }),
            fetch("/api/admin/projects", { headers }),
            fetch("/api/admin/blogs", { headers }),
          ]);

        if (!statusRes.ok) {
          const errJson = (await statusRes.json().catch(() => ({}))) as {
            error?: string;
          };
          setAuthError(
            errJson.error ||
              "Server rejected admin verification for this account.",
          );
          const auth = getFirebaseClientAuth();
          if (auth) await signOut(auth);
          setUser(null);
          return;
        }

        const statusJson = (await statusRes.json()) as AdminStatusResponse;
        const profileJson = (await profileRes.json()) as {
          profile?: ProfileContent;
        };
        const projectsJson = (await projectsRes.json()) as {
          projects?: ManagedProject[];
        };
        const blogsJson = (await blogsRes.json()) as {
          posts?: ManagedBlogPost[];
        };

        setStatusData(statusJson);
        if (profileJson.profile) setProfile(profileJson.profile);
        if (projectsJson.projects) setProjects(projectsJson.projects);
        if (blogsJson.posts) setBlogs(blogsJson.posts);
      } catch {
        notify("error", "Failed to load admin workspace data.");
      } finally {
        setDataLoading(false);
      }
    },
    [notify],
  );

  React.useEffect(() => {
    const auth = getFirebaseClientAuth();
    if (!auth) {
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setAuthLoading(false);
        return;
      }

      const email = (fbUser.email || "").trim().toLowerCase();
      if (!allowedEmail || email !== allowedEmail) {
        setAuthError(
          `Access denied for ${
            fbUser.email || "unknown account"
          }. Only ${allowedEmail || "the configured ADMIN_EMAIL"} is allowed.`,
        );
        await signOut(auth);
        setUser(null);
        setAuthLoading(false);
        return;
      }

      setAuthError(null);
      setUser(fbUser);
      setAuthLoading(false);
      await loadAllAdminData(fbUser);
    });

    return () => unsubscribe();
  }, [allowedEmail, loadAllAdminData]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    const auth = getFirebaseClientAuth();
    if (!auth) {
      setAuthError("Firebase client keys are not configured yet.");
      return;
    }

    try {
      const provider = createGoogleAdminProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Google sign-in failed.",
      );
    }
  };

  const handleSignOut = async () => {
    const auth = getFirebaseClientAuth();
    if (auth) await signOut(auth);
    setUser(null);
    setStatusData(null);
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const token = await getIdToken();
      if (!token) {
        notify("error", "Session expired. Please sign in again.");
        return;
      }

      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ profile }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify("error", data.error || "Failed to save profile.");
        return;
      }
      notify("success", "Saved to Firestore and revalidated live pages.");
    } catch {
      notify("error", "Network error while saving profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="min-h-screen pt-[68px] pb-12 font-sans">
      <WidthDimensionRule />

      <SectionHeaderBand
        title="Admin Studio"
        as="h1"
        borderTop
        rightSlot={
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/[0.12] dark:border-white/[0.12] text-xs font-mono hover:border-primary transition-colors"
            >
              <span>Live Site</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/[0.12] dark:border-white/[0.12] text-xs font-mono text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        }
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-5 sm:right-5 z-[120] sm:max-w-sm px-4 py-3 rounded-xl border shadow-xl backdrop-blur-xl flex items-center gap-2.5 text-xs font-mono animate-in fade-in slide-in-from-bottom-2 duration-200 bg-white/95 dark:bg-[#0c1017]/95 border-black/15 dark:border-white/15">
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
          )}
          <span className="text-foreground">{toast.msg}</span>
        </div>
      )}

      {/* Auth Gate or Admin Workspace */}
      {authLoading ? (
        <FullScreenBand>
          <div className="py-20 flex items-center justify-center gap-2 text-xs font-mono text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            <span>Verifying admin session...</span>
          </div>
        </FullScreenBand>
      ) : !user ? (
        <FullScreenBand>
          <div className="px-4 sm:px-6 py-8 sm:py-12 max-w-md mx-auto text-center space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/25 flex items-center justify-center text-primary mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold text-foreground">
                Restricted Admin Access
              </h2>
              <p className="text-xs font-mono text-muted-foreground leading-relaxed">
                Sign in with the single authorized administrator Gmail
                configured in{" "}
                <code className="text-foreground">ADMIN_EMAIL</code>.
              </p>
            </div>

            {/* Config Diagnostics */}
            <div className="p-3.5 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-black/[0.02] dark:bg-white/[0.02] text-left space-y-1.5 text-[11px] font-mono">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Firebase Auth/DB:</span>
                <span
                  className={
                    firebaseReady
                      ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                      : "text-amber-600 dark:text-amber-400 font-semibold"
                  }
                >
                  {firebaseReady
                    ? "Configured"
                    : "Missing NEXT_PUBLIC_FIREBASE_*"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Allowed Gmail:</span>
                <span className="text-foreground truncate max-w-[200px]">
                  {allowedEmail || "Not set in .env"}
                </span>
              </div>
            </div>

            {authError && (
              <div className="p-3 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-xs font-mono text-left">
                {authError}
              </div>
            )}

            <button
              type="button"
              disabled={!firebaseReady || !allowedEmail}
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 px-4 rounded-xl bg-primary text-primary-foreground font-mono text-xs font-semibold hover:bg-primary/90 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              Continue with Google
            </button>
          </div>
        </FullScreenBand>
      ) : (
        <>
          {/* Admin Status & Seed Bar */}
          <FullScreenBand>
            <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {user.email}
                </span>
                {statusData && (
                  <span
                    className={`px-2 py-1 rounded-md border ${
                      statusData.config.cloudinaryConfigured
                        ? "border-sky-500/25 bg-sky-500/10 text-sky-600 dark:text-sky-400"
                        : "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    Cloudinary:{" "}
                    {statusData.config.cloudinaryConfigured
                      ? "Ready"
                      : "Missing Env"}
                  </span>
                )}
              </div>

              {statusData && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-muted-foreground tabular-nums">
                  <span>
                    Firestore: {statusData.firestoreCounts.projects} projects ·{" "}
                    {statusData.firestoreCounts.blogs} blogs
                  </span>
                </div>
              )}
            </div>
          </FullScreenBand>

          {/* Navigation Tabs */}
          <FullScreenBand>
            <div className="px-4 sm:px-5 py-2.5 flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "profile", label: "Profile & Bio", icon: User },
                  {
                    id: "about",
                    label: "Experience & Skills",
                    icon: Briefcase,
                  },
                  { id: "projects", label: "Projects", icon: FolderKanban },
                  { id: "blogs", label: "Blog Studio", icon: BookOpen },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </FullScreenBand>

          <HatchedSeparator />

          {/* Active Workspace Tab */}
          <FullScreenBand borderBottom={false}>
            <div className="p-3 sm:p-6">
              {dataLoading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-xs font-mono text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span>Loading Firestore content...</span>
                </div>
              ) : activeTab === "profile" ? (
                <AdminProfileTab
                  profile={profile}
                  onChange={setProfile}
                  onSave={handleSaveProfile}
                  saving={savingProfile}
                  getIdToken={getIdToken}
                  onNotify={notify}
                />
              ) : activeTab === "about" ? (
                <AdminAboutTab
                  profile={profile}
                  onChange={setProfile}
                  onSave={handleSaveProfile}
                  saving={savingProfile}
                  getIdToken={getIdToken}
                  onNotify={notify}
                />
              ) : activeTab === "projects" ? (
                <AdminProjectsTab
                  projects={projects}
                  setProjects={setProjects}
                  getIdToken={getIdToken}
                  onNotify={notify}
                />
              ) : (
                <AdminBlogsTab
                  posts={blogs}
                  setPosts={setBlogs}
                  getIdToken={getIdToken}
                  onNotify={notify}
                />
              )}
            </div>
          </FullScreenBand>
        </>
      )}
    </div>
  );
}
