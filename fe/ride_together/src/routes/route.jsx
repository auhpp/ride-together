import { routes } from "../config/routes"
import DefaultLayout from "../layouts/DefaultLayout"
import ForgetPassword from "../pages/ForgetPassword"
import Home from "../pages/Home"
import Login from "../pages/Login"
import Profile from "../pages/Profile"
import Register from "../pages/Register"

export const publicRoutes = [
    { path: routes.login, page: Login, layout: null },
    { path: routes.register, page: Register, layout: null },
    { path: routes.resetPassword, page: ForgetPassword, layout: null },
    { path: routes.home, page: Home, layout: DefaultLayout },
    { path: routes.profile, page: Profile, layout: DefaultLayout },
]

export const privateRoutes = [

]

export const adminRoutes = [


]