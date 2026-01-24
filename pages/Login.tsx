
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, AlertCircle, ArrowRight } from 'lucide-react';
import { User } from '../types';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('admin@angelsnursing.es');
  const [password, setPassword] = useState('password');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.auth.login(email, password);
      localStorage.setItem('token', response.token);
      onLogin(response.user);
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
      <div className="mb-8 flex flex-col items-center">
        <Link to="/" className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg mb-4 hover:scale-105 transition-transform">
            <HeartHandshake className="text-white w-10 h-10" />
        </Link>
        <h1 className="text-3xl font-bold text-slate-900">{t('login.title')}</h1>
        <p className="text-slate-500 mt-2">{t('login.subtitle')}</p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100">
        {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center text-red-700 text-sm">
                <AlertCircle size={16} className="mr-2" /> {error}
            </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('login.email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('login.password')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-red-600 text-white font-semibold py-3 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center shadow-md shadow-red-900/10"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              t('login.signin')
            )}
          </button>
        </form>
        <div className="mt-6 text-center">
            <a href="#" className="text-sm text-slate-400 hover:text-red-600 hover:underline">{t('login.forgot')}</a>
        </div>
      </div>

      {/* Public Booking Link */}
      <div className="mt-8 text-center max-w-md w-full">
          <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center">
                  <span className="bg-slate-50 px-2 text-xs text-slate-400 uppercase tracking-widest">{t('login.new_patient')}</span>
              </div>
          </div>
          <div className="mt-4">
              <Link 
                to="/appointment-request" 
                className="group flex items-center justify-center p-4 bg-white border border-emerald-100 rounded-xl shadow-sm hover:shadow-md hover:border-emerald-200 transition-all"
              >
                  <div className="flex items-center text-emerald-700 font-bold">
                      {t('login.book_assessment')} <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                  </div>
              </Link>
          </div>
      </div>
      
      <p className="mt-8 text-xs text-gray-400 text-center">
        {t('login.footer')}
      </p>
    </div>
  );
};

export default Login;
