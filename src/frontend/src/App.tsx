import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  CheckCircle2,
  Download,
  Eye,
  Info,
  Loader2,
  Palette,
  Power,
} from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription } from "./components/ui/alert";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
import { Switch } from "./components/ui/switch";
import { useAutoClickerSettings } from "./hooks/useQueries";

export default function App() {
  const { identity, login, clear, isLoggingIn, isLoginSuccess } =
    useInternetIdentity();
  const { enabled, isLoading, toggle, isToggling } = useAutoClickerSettings();
  const [localEnabled, setLocalEnabled] = useState(false);

  const handleToggle = async (checked: boolean) => {
    setLocalEnabled(checked);
    await toggle(checked);
  };

  const isAuthenticated = isLoginSuccess && identity;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Power className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Auto-Clicker Control
              </h1>
              <p className="text-xs text-muted-foreground">
                Web Dialer Assistant
              </p>
            </div>
          </div>
          <div>
            {!isAuthenticated ? (
              <Button onClick={login} disabled={isLoggingIn} variant="default">
                {isLoggingIn ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  "Login"
                )}
              </Button>
            ) : (
              <Button onClick={clear} variant="outline">
                Logout
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-2xl">
        {!isAuthenticated ? (
          <Card className="border-2">
            <CardHeader>
              <CardTitle>Welcome</CardTitle>
              <CardDescription>
                Please login to manage your auto-clicker settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  This control panel allows you to enable or disable the
                  auto-clicker functionality for web-based dialers. Your
                  preferences are securely stored on the Internet Computer
                  blockchain.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Extension Install Card */}
            <Card className="border-2 border-primary/30 shadow-lg bg-gradient-to-br from-primary/5 to-accent/5">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Download className="w-5 h-5 text-primary" />
                    Chrome Extension
                  </CardTitle>
                  <Badge variant="secondary">v1.2 — Color Detection</Badge>
                </div>
                <CardDescription>
                  Install the extension to auto-answer calls on the FutureGroup
                  dialer
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-card border border-border p-4 space-y-3">
                  <p className="text-sm font-semibold text-foreground">
                    Installation steps:
                  </p>
                  {[
                    {
                      step: "1",
                      text: "Download the extension folder from /extension/",
                    },
                    { step: "2", text: "Open Chrome → chrome://extensions" },
                    { step: "3", text: 'Enable "Developer mode" (top right)' },
                    {
                      step: "4",
                      text: 'Click "Load unpacked" → select the extension folder',
                    },
                    {
                      step: "5",
                      text: "Navigate to the FutureGroup dialer — auto-answer is active!",
                    },
                  ].map(({ step, text }) => (
                    <div key={step} className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                        {step}
                      </span>
                      <p className="text-sm text-muted-foreground">{text}</p>
                    </div>
                  ))}
                </div>

                <a
                  href="/extension/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button
                    variant="default"
                    className="w-full"
                    type="button"
                    data-ocid="extension.download_button"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    View Extension Files
                  </Button>
                </a>
              </CardContent>
            </Card>

            {/* Auto-clicker toggle */}
            <Card className="border-2 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Power className="w-5 h-5" />
                  Auto-Answer Status
                </CardTitle>
                <CardDescription>
                  Syncs your preference to the extension via blockchain storage
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div
                  className="flex items-center justify-between p-5 rounded-lg bg-muted/50 border border-border"
                  data-ocid="autoclicker.toggle"
                >
                  <div className="space-y-1">
                    <p className="font-medium">Enable Auto-Answer</p>
                    <p className="text-sm text-muted-foreground">
                      {isLoading
                        ? "Loading..."
                        : enabled || localEnabled
                          ? "Active — will click when button turns orange"
                          : "Inactive — manual answering required"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {isToggling && (
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    )}
                    <Switch
                      checked={enabled || localEnabled}
                      onCheckedChange={handleToggle}
                      disabled={isLoading || isToggling}
                      className="data-[state=checked]:bg-primary"
                      data-ocid="autoclicker.switch"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border bg-muted/30 p-3 flex items-start gap-2">
                    <Palette className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Color Detection
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Watches for turquoise → orange/yellow SVG fill change
                      </p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/30 p-3 flex items-start gap-2">
                    <Eye className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Text Fallback
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Also watches for "Click to Answer" popup button
                      </p>
                    </div>
                  </div>
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    <strong>~50ms response:</strong> MutationObserver detects
                    the SVG fill attribute change the instant Angular applies
                    it, then clicks the nearest clickable ancestor. A 150ms
                    polling interval acts as a safety net.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            {/* How detection works */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  Detection Strategy
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                {[
                  {
                    color: "bg-primary",
                    label: "SVG attribute change",
                    detail:
                      "Watches style/fill on <rect>, <circle>, <path> elements via MutationObserver",
                  },
                  {
                    color: "bg-accent",
                    label: "150ms polling fallback",
                    detail:
                      "Scans all SVG elements for orange/yellow fill — catches Angular [ngStyle] bindings",
                  },
                  {
                    color: "bg-destructive",
                    label: "Text matching",
                    detail:
                      'New DOM nodes with "Click to Answer" text are clicked immediately',
                  },
                  {
                    color: "bg-primary",
                    label: "Single-click dedup",
                    detail:
                      "WeakSet tracks clicked elements to prevent double-clicking per call",
                  },
                ].map(({ color, label, detail }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${color} mt-1.5 flex-shrink-0`}
                    />
                    <p>
                      <strong className="text-foreground">{label}:</strong>{" "}
                      {detail}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <footer className="border-t border-border/40 mt-12 py-6 bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            © 2025. Built with{" "}
            <span className="text-destructive inline-block animate-pulse">
              ❤
            </span>{" "}
            using{" "}
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
