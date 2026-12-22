import { InstitutionProvider } from "@/components/InstitutionProvider";
import { RequireSignIn } from "@/components/InternetIdentity";
import { Layout } from "@/components/Layout";
import { OnboardingModal } from "@/components/OnboardingModal";
import { ThemeProvider } from "@/components/theme-provider";
import AttachmentsPage from "@/pages/AttachmentsPage";
import ConsolidationPage from "@/pages/ConsolidationPage";
import DashboardPage from "@/pages/DashboardPage";
import LogbookPage from "@/pages/LogbookPage";
import { LoginScreen } from "@/pages/LoginScreen";
import PaymentFailurePage from "@/pages/PaymentFailurePage";
import PaymentSuccessPage from "@/pages/PaymentSuccessPage";
import PrintPage from "@/pages/PrintPage";
import ProfilePage from "@/pages/ProfilePage";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "_app",
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const dashboardRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/",
  component: DashboardPage,
});

const logbookRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/logbook",
  component: LogbookPage,
});

const consolidationRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/consolidation",
  component: ConsolidationPage,
});

const attachmentsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/attachments",
  component: AttachmentsPage,
});

const printRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/print",
  component: PrintPage,
});

const profileRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/profile",
  component: ProfilePage,
});

const paymentSuccessRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/payment-success",
  validateSearch: (
    search: Record<string, unknown>,
  ): { session_id?: string } => ({
    session_id:
      typeof search.session_id === "string" ? search.session_id : undefined,
  }),
  component: PaymentSuccessPage,
});

const paymentFailureRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/payment-failure",
  component: PaymentFailurePage,
});

const routeTree = rootRoute.addChildren([
  appRoute.addChildren([
    dashboardRoute,
    logbookRoute,
    consolidationRoute,
    attachmentsRoute,
    printRoute,
    profileRoute,
    paymentSuccessRoute,
    paymentFailureRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider>
      <RequireSignIn fallback={<LoginScreen />}>
        <InstitutionProvider>
          <OnboardingModal />
          <RouterProvider router={router} />
        </InstitutionProvider>
      </RequireSignIn>
    </ThemeProvider>
  );
}
