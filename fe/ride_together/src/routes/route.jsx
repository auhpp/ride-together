import { routes } from "../config/routes"
import ForgetPassword from "../pages/ForgetPassword"
import Login from "../pages/Login"
import Register from "../pages/Register"

export const publicRoutes = [
    { path: routes.login, page: Login, layout: null },
    { path: routes.register, page: Register, layout: null },
    { path: routes.resetPassword, page: ForgetPassword, layout: null },

]

export const privateRoutes = [

]

export const adminRoutes = [


]