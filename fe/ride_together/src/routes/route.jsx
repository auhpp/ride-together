import { routes } from "../config/routes"
import DefaultLayout from "../layouts/DefaultLayout"
import BookingDetail from "../pages/BookingDetail"
import Chat from "../pages/Chat"
import CreateRidePost from "../pages/CreateRidePost"
import Driver from "../pages/Driver"
import ForgetPassword from "../pages/ForgetPassword"
import Home from "../pages/Home"
import Login from "../pages/Login"
import Notification from "../pages/Notification"
import Profile from "../pages/Profile"
import Register from "../pages/Register"
import ResultBooking from "../pages/ResultBooking"
import RidePostDetail from "../pages/RidePostDetail"
import SearchTrip from "../pages/SearchTrip"
import Trip from "../pages/Trip"

export const publicRoutes = [
    { path: routes.login, page: Login, layout: null },
    { path: routes.register, page: Register, layout: null },
    { path: routes.resetPassword, page: ForgetPassword, layout: null },
]

export const privateRoutes = [
    { path: routes.home, page: Home, layout: DefaultLayout },
    { path: routes.profile, page: Profile, layout: DefaultLayout },
    { path: routes.driver, page: Driver, layout: DefaultLayout },
    { path: routes.createRidePost, page: CreateRidePost, layout: DefaultLayout },
    { path: routes.ridePostDetail, page: RidePostDetail, layout: DefaultLayout },
    { path: routes.searchTrip, page: SearchTrip, layout: DefaultLayout },
    { path: routes.resultBooking, page: ResultBooking, layout: DefaultLayout },
    { path: routes.trip, page: Trip, layout: DefaultLayout },
    { path: routes.bookingDetail, page: BookingDetail, layout: DefaultLayout },
    { path: routes.chat, page: Chat, layout: DefaultLayout },
    { path: routes.notification, page: Notification, layout: DefaultLayout },


]

export const adminRoutes = [


]