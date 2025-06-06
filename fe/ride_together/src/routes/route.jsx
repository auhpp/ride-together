import { routes } from "../config/routes"
import DefaultLayout from "../layouts/DefaultLayout"
import CreateRidePost from "../pages/CreateRidePost"
import Driver from "../pages/Driver"
import ForgetPassword from "../pages/ForgetPassword"
import Home from "../pages/Home"
import Login from "../pages/Login"
import Profile from "../pages/Profile"
import Register from "../pages/Register"
import RidePostDetail from "../pages/RidePostDetail"
import SearchTrip from "../pages/SearchTrip"

export const publicRoutes = [
    { path: routes.login, page: Login, layout: null },
    { path: routes.register, page: Register, layout: null },
    { path: routes.resetPassword, page: ForgetPassword, layout: null },
    { path: routes.home, page: Home, layout: DefaultLayout },
    { path: routes.profile, page: Profile, layout: DefaultLayout },
    { path: routes.driver, page: Driver, layout: DefaultLayout },
    { path: routes.createRidePost, page: CreateRidePost, layout: DefaultLayout },
    { path: routes.ridePostDetail, page: RidePostDetail, layout: DefaultLayout },
    { path: routes.trip, page: SearchTrip, layout: DefaultLayout },

]

export const privateRoutes = [

]

export const adminRoutes = [


]