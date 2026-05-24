import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100">

      {/* Navbar */}
      <nav className="flex justify-between items-center px-10 py-5 bg-white shadow-md">
        <h1 className="text-xl font-bold text-indigo-600">SkillSwap</h1>

        <div className="space-x-4">
          <Link to="/login" className="text-gray-700 hover:text-indigo-600">
            Login
          </Link>
          <Link
            to="/register"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            Register
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center text-center mt-24 px-4">

        <h1 className="text-5xl font-bold text-gray-800 mb-6">
          Learn by Teaching. Grow Together.
        </h1>

        <p className="text-gray-600 max-w-xl mb-8">
          SkillSwap connects learners and teachers through mutual skill exchange.
          No money, just growth.
        </p>

        <div className="flex gap-4">
          <Link
            to="/register"
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
          >
            Get Started
          </Link>

          <Link
            to="/login"
            className="border border-indigo-600 text-indigo-600 px-6 py-3 rounded-lg hover:bg-indigo-50"
          >
            Login
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Home;