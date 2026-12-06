import Navbar from "../components/Navbar";

function Home() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="flex items-center justify-center min-h-[calc(100vh-72px)]">
        <div className="text-center">

          <h1 className="text-4xl font-bold text-gray-800">
            Restaurant Order System
          </h1>

          <p className="mt-4 text-gray-600">
            Order food and reserve your table easily.
          </p>

        </div>
      </div>
    </div>
  );
}

export default Home;