'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function LoginPage() {
  const [isOrganization, setIsOrganization] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);
    formData.append('grant_type', 'password');

    try {
      const response = await fetch('http://localhost:8000/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Login failed');
      }

      const data = await response.json();
      localStorage.setItem('access_token', data.access_token);
      window.location.href = '/dashboard';
      
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="w-full max-w-md">
      <h2 className="text-3xl font-bold text-center text-green-700 dark:text-green-400 mb-6">
        {isOrganization ? 'Organization Login' : 'User Login'}
      </h2>
      <div className="flex justify-center mb-6">
        <button
          className={`py-2 px-4 rounded-l-lg text-lg font-medium ${!isOrganization ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}
          onClick={() => setIsOrganization(false)}
        >
          User
        </button>
        <button
          className={`py-2 px-4 rounded-r-lg text-lg font-medium ${isOrganization ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}
          onClick={() => setIsOrganization(true)}
        >
          Organization
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="email" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">
            Email
          </label>
          <input
            type="email"
            id="email"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-6">
          <label htmlFor="password" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">
            Password
          </label>
          <input
            type="password"
            id="password"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div className="flex items-center justify-between mb-4">
          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-full focus:outline-none focus:shadow-outline transform transition duration-300 hover:scale-105"
          >
            Sign In
          </button>
          <Link
            href="#"
            className="inline-block align-baseline font-bold text-sm text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-500"
          >
            Forgot Password?
          </Link>
        </div>
        <div className="text-center mt-4">
          <p className="text-gray-600 dark:text-gray-300">
            Don't have an account?{' '}
            <Link 
              href="/auth/register" 
              className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-500 font-semibold hover:underline"
            >
              Register here
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
