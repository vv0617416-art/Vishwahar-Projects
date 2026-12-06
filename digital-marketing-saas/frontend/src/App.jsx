import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Campaigns from "./pages/Campaigns";
import Approvals from "./pages/Approvals";
import Users from "./pages/Users";
import SocialAccounts from "./pages/SocialAccounts";
import SocialPosts from "./pages/SocialPosts";
import Subscription from "./pages/Subscription";
import Organizations from "./pages/Organizations";
import SubscriptionSuccess from "./pages/SubscriptionSuccess";
import SubscriptionCancel from "./pages/SubscriptionCancel";

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/clients"
          element={<Clients />}
        />

        <Route
          path="/campaigns"
          element={<Campaigns />}
        />

        <Route
          path="/approvals"
          element={<Approvals />}
        />

        <Route
          path="/users"
          element={<Users />}
        />

        <Route
          path="/social-accounts"
          element={<SocialAccounts />}
        />

        <Route
          path="/social-posts"
          element={<SocialPosts />}
        />

        <Route
          path="/subscription"
          element={<Subscription />}
        />

        <Route
          path="/organizations"
          element={<Organizations />}
        />

        <Route
          path="/subscription/success"
          element={<SubscriptionSuccess />}
        />

        <Route
          path="/subscription/cancel"
          element={<SubscriptionCancel />}
        />

      </Routes>

    </BrowserRouter>

  );

}

export default App;