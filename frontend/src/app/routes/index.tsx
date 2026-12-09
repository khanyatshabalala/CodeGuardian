import DashboardPage from "./DashboardPage";
import RepositoriesPage from "./RepositoriesPage";

const routes = [
    {
        path: "/dashboard",
        element: <DashboardPage/>
    },
    {
        path: "/repositories",
        element: <RepositoriesPage/>
    }
];
export default routes;