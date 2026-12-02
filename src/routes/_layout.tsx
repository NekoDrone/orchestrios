import { Footer } from "#/components/nav/Footer";
import { Header } from "#/components/nav/Header";
import { NotFound } from "#/components/page/NotFound";
import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_layout")({
    component: RouteComponent,
    notFoundComponent: NotFound,
});

function RouteComponent() {
    return (
        <>
            <Header />
            <Outlet />
            <Footer />
        </>
    );
}
