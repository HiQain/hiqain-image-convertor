import { lazy, Suspense } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import { CONVERT_PAGES } from "@/lib/convert-pages";

const AboutPage = lazy(() => import("./pages/about").then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import("./pages/contact"));
const Blog = lazy(() => import("./pages/blog").then((m) => ({ default: m.Blog })));
const BlogPost = lazy(() => import("./pages/blog-post").then((m) => ({ default: m.BlogPost })));
const DisclaimerPage = lazy(() => import("./pages/disclaimer"));
const PrivacyPolicy = lazy(() => import("./pages/privacy-policy").then((m) => ({ default: m.PrivacyPolicy })));
const TermsOfService = lazy(() => import("./pages/terms-of-service").then((m) => ({ default: m.TermsOfService })));
const AdminLogin = lazy(() => import("./pages/admin-login").then((m) => ({ default: m.AdminLogin })));
const Admin = lazy(() => import("./pages/admin").then((m) => ({ default: m.Admin })));
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function Router() {
  const [location] = useLocation();
  // One Home instance for "/" and every tool page, so switching tools keeps its state.
  if (location === "/" || location.startsWith("/tools/") || Object.hasOwn(CONVERT_PAGES, location.slice(1))) return <Home />;

  return (
    <Suspense fallback={<div className="min-h-screen" />}>
    <Switch>
      <Route path="/about" component={AboutPage} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/disclaimer" component={DisclaimerPage} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/terms-of-service" component={TermsOfService} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
