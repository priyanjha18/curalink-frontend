import { useRouteError } from "react-router-dom";

export default function ErrorPage() {
  const error = useRouteError(); // get error details from React Router

  return (
    <div className="min-h-screen flex flex-col justify-center items-center text-center">
      <h1 className="text-4xl font-bold mb-4 text-red-500">Oops! Something went wrong 😬</h1>
      <p className="text-gray-600 mb-2">
        {error?.statusText || error?.message || "Page not found."}
      </p>
      <a href="/dashboard" className="text-blue-500 hover:underline">
        Go back to dashboard
      </a>
    </div>
  );
}