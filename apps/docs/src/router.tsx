import { createRouter as createTanStackRouter, lazyRouteComponent } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createTanStackRouter({
    defaultNotFoundComponent: lazyRouteComponent(
      () => import("@/components/not-found"),
      "NotFound",
    ),
    defaultPreload: "intent",
    routeTree,
    scrollRestoration: true,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
