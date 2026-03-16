import { useState } from "react";
import Signup from "./components/Signup";
import Login from "./components/Login";

function App() {
  const [activeTab, setActiveTab] = useState("login");

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-extrabold text-center text-gray-800 mb-8">
        Pure Node.js + React Auth
      </h1>

      <div className="w-full max-w-md">
        <div className="flex justify-center space-x-4 mb-4">
          <button
            onClick={() => setActiveTab("login")}
            className={`px-6 py-2 rounded-full font-semibold transition-colors duration-300 ${
              activeTab === "login"
                ? "bg-green-500 text-white shadow-md"
                : "bg-gray-200 text-gray-600 hover:bg-gray-300"
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setActiveTab("signup")}
            className={`px-6 py-2 rounded-full font-semibold transition-colors duration-300 ${
              activeTab === "signup"
                ? "bg-blue-500 text-white shadow-md"
                : "bg-gray-200 text-gray-600 hover:bg-gray-300"
            }`}
          >
            Sign Up
          </button>
        </div>

        {activeTab === "login" ? <Login /> : <Signup />}
      </div>
    </div>
  );
}

export default App;
