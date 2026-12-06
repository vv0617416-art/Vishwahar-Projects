import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleProtectedRoute from "./components/RoleProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Packages from "./pages/Packages";
import PackageDetails from "./pages/PackageDetails";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";
import Traveler from "./pages/Traveler";
import Payment from "./pages/Payment";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import GuideDashboard from "./pages/GuideDashboard";
import TravelerList from "./pages/TravelerList";
import UploadTravelerDocument from "./pages/UploadTravelerDocument";
import NotFound from "./pages/NotFound";
import CustomerDashboard from "./pages/CustomerDashboard";
import AdminPackages from "./pages/AdminPackages";
import GuideTravelerList from "./pages/GuideTravelerList";
import AssignGuide from "./pages/AssignGuide";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";

function App() {
    return (
        <>
            <Navbar />

            <Routes>

                {/* Public Routes */}

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                {/* Protected Routes */}

                <Route
                    path="/packages"
                    element={
                        <ProtectedRoute>
                            <Packages />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/packages/:id"
                    element={
                        <ProtectedRoute>
                            <PackageDetails />
                        </ProtectedRoute>
                    }
                />

                {/* Customer Routes */}

                <Route
                    path="/booking/:id"
                    element={
                        <RoleProtectedRoute allowedRoles={["customer"]}>
                            <Booking />
                        </RoleProtectedRoute>
                    }
                />

                <Route
                    path="/my-bookings"
                    element={
                        <RoleProtectedRoute allowedRoles={["customer"]}>
                            <MyBookings />
                        </RoleProtectedRoute>
                    }
                />

                <Route
                    path="/traveler/:bookingId"
                    element={
                        <RoleProtectedRoute allowedRoles={["customer"]}>
                            <Traveler />
                        </RoleProtectedRoute>
                    }
                />

                <Route
                    path="/travelers/:bookingId"
                    element={
                        <RoleProtectedRoute allowedRoles={["customer"]}>
                            <TravelerList />
                        </RoleProtectedRoute>
                    }
                />

                <Route
                    path="/payment/:bookingId"
                    element={
                        <RoleProtectedRoute allowedRoles={["customer"]}>
                            <Payment />
                        </RoleProtectedRoute>
                    }
                />

                <Route
                    path="/upload-document"
                    element={
                        <RoleProtectedRoute allowedRoles={["customer"]}>
                            <UploadTravelerDocument />
                        </RoleProtectedRoute>
                    }
                />

                {/* Admin Routes */}

                <Route
                    path="/dashboard"
                    element={
                        <RoleProtectedRoute allowedRoles={["admin"]}>
                            <Dashboard />
                        </RoleProtectedRoute>
                    }
                />

                <Route
                    path="/admin-dashboard"
                    element={
                        <RoleProtectedRoute allowedRoles={["admin"]}>
                            <AdminDashboard />
                        </RoleProtectedRoute>
                    }
                />

                {/* Tour Guide Routes */}

                <Route
                    path="/guide-dashboard"
                    element={
                        <RoleProtectedRoute allowedRoles={["tour_guide"]}>
                            <GuideDashboard />
                        </RoleProtectedRoute>
                    }
                />

                <Route
                   path="/customer-dashboard"
                   element={
                       <RoleProtectedRoute allowedRoles={["customer"]}>
                            <CustomerDashboard />
                       </RoleProtectedRoute>
                     }
                />

                <Route
                   path="/admin/packages"
                   element={
                         <RoleProtectedRoute allowedRoles={["admin"]}>
                           <AdminPackages />
                         </RoleProtectedRoute>
                   }
                />

                <Route
                   path="/guide/travelers/:packageId"
                   element={
                        <RoleProtectedRoute allowedRoles={["tour_guide"]}>
                             <GuideTravelerList />
                         </RoleProtectedRoute>
                 }
               />

               <Route
                     path="/assign-guide"
                     element={
                          <RoleProtectedRoute allowedRoles={["admin"]}>
                               <AssignGuide />
                            </RoleProtectedRoute>
                }
                 />

                 <Route
                    path="/payment-success"
                    element={
                          <RoleProtectedRoute allowedRoles={["customer"]}>
                            <PaymentSuccess />
                          </RoleProtectedRoute>
                }
                />

                 <Route
                    path="/payment-cancel"
                    element={
                        <RoleProtectedRoute allowedRoles={["customer"]}>
                           <PaymentCancel />
                       </RoleProtectedRoute>
                }
                />

               

                {/* 404 Page */}

                <Route
                    path="*"
                    element={<NotFound />}
                />

            </Routes>

            <Footer />

        </>
    );
}

export default App;