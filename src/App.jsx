import './App.css'
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import RootLayout from './components/layout/rootLayout';
import LandingPage from './components/pages/landingPage';
import ErrorPage from './components/pages/errorPage';
import Dashboard from './components/pages/dashboard';
import EditUser from './components/pages/editUser';

// 🔥 Import Hot Toast
import { Toaster } from "react-hot-toast";
import DummyTrialsPage from './components/pages/trialPage';
import PublicationsPage from './components/pages/publicationPages';
import FindExpertsPage from './components/pages/expertsPage';
import InterestedTrials from './components/pages/InterestedTrial';
import InterestedPublications from './components/pages/FavoritePublication';
import ConnectionsRequestsPage from './components/pages/connectionRequest';
import MeetingsPage from './components/pages/meetingRequest';
import FollowedExpertsPage from './components/pages/followedExpets';
import Forum from './components/pages/Forum';

// ROUTER
const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        path: "/",
        element: <LandingPage />,
        errorElement: <ErrorPage />
      },
      {
        path: "/dashboard",
        element: <Dashboard />,
        errorElement: <ErrorPage />
      },
      {
        path: "/edit-user",
        element: <EditUser />,
        errorElement: <ErrorPage />
      },
       {
        path: "/trials",
        element: <DummyTrialsPage />,
        errorElement: <ErrorPage />
      },
       {
        path: "/publications",
        element: <PublicationsPage />,
        errorElement: <ErrorPage />
      },
      {
        path: "/experts",
        element: <FindExpertsPage />,
        errorElement: <ErrorPage />
      },
      {
        path: "/interestedtrials",
        element: <InterestedTrials />,
        errorElement: <ErrorPage />
      },
      {
        path: "/favoritePublication",
        element: <InterestedPublications />,
        errorElement: <ErrorPage />
      },
      {
        path: "/connectionRequests",
        element: <ConnectionsRequestsPage />,
        errorElement: <ErrorPage />
      },
      {
        path: "/meetingRequests",
        element: <MeetingsPage />,
        errorElement: <ErrorPage />
      },
      {
        path: "/followedExperts",
        element: <FollowedExpertsPage />,
        errorElement: <ErrorPage />
      }
      ,
      {
        path: "/forum",
        element: <Forum />,
        errorElement: <ErrorPage />
      }
    ]
  }
]);

function App() {
  return (
    <>
      {/* Global toast container */}
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: { fontSize: '14px', borderRadius: '8px' },
        }}
      />

      {/* Your router */}
      <RouterProvider router={router} />
    </>
  );
}

export default App;
