import { routes } from "../config/routes"
import DefaultAdminLayout from "../layouts/DefaultAdminLayout"
import DefaultLayout from "../layouts/DefaultLayout"
import SearchUser from "../pages/admin/SearchUser"
import UserDetail from "../pages/admin/UserDetail"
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
import ResultBooking from "../pages/ResultBooking";
import Trip from "../pages/Trip"
import SearchTrip from "../pages/SearchTrip"
import SearchRidePost from "../pages/admin/SearchRidePost"
import RidePostDetailAdmin from "../pages/admin/RidePostDetailAdmin"
import RidePostDetail from "../pages/RidePostDetail";
import CreateRideRequest from "../pages/CreateRideRequest"
import RideRequestList from "../pages/RideRequestList"
import RideRequestDetail from "../pages/RideRequestDetail"
import SearchRideRequest from "../pages/SearchRideRequest"
import SearchRideRequestAdmin from "../pages/admin/SearchRideRequestAdmin"
import RideRequestDetailAdmin from "../pages/admin/RideRequestDetailAdmin"
import CreateRouteSubscription from "../pages/CreateRouteSubscription"
import ResetPassword from "../pages/ResetPassword"
import ProfileAdmin from "../pages/admin/ProfileAdmin"
import ResetPasswordAdmin from "../pages/admin/ResetPasswordAdmin"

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
    { path: routes.createRideRequest, page: CreateRideRequest, layout: DefaultLayout },
    { path: routes.rideRequestList, page: RideRequestList, layout: DefaultLayout },
    { path: routes.rideRequestDetail, page: RideRequestDetail, layout: DefaultLayout },
    { path: routes.searchRideRequest, page: SearchRideRequest, layout: DefaultLayout },
    { path: routes.createRouteSubscription, page: CreateRouteSubscription, layout: DefaultLayout },
    { path: routes.password, page: ResetPassword, layout: DefaultLayout },
]

export const adminRoutes = [
    { path: routes.homeAdmin, page: SearchUser, layout: DefaultAdminLayout },
    { path: routes.userDetail, page: UserDetail, layout: DefaultAdminLayout },
    { path: routes.searchRidePost, page: SearchRidePost, layout: DefaultAdminLayout },
    { path: routes.ridePostDetailAdmin, page: RidePostDetailAdmin, layout: DefaultAdminLayout },
    { path: routes.searchRideRequestAdmin, page: SearchRideRequestAdmin, layout: DefaultAdminLayout },
    { path: routes.rideRequestDetailAdmin, page: RideRequestDetailAdmin, layout: DefaultAdminLayout },
    { path: routes.profileAdmin, page: ProfileAdmin, layout: DefaultAdminLayout },
    { path: routes.resetPasswordAdmin, page: ResetPasswordAdmin, layout: DefaultAdminLayout },
]