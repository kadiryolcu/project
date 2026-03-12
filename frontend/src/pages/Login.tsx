// Login page - Keycloak ile authentication
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '../hooks/useAuth';
import { LoginFormData } from '../types';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import { MESSAGES, VALIDATION_MESSAGES } from '../constants';

// Form validasyon şeması
const loginSchema = Yup.object().shape({
  email: Yup.string()
    .email(VALIDATION_MESSAGES.EMAIL)
    .required(VALIDATION_MESSAGES.REQUIRED),
  password: Yup.string()
    .min(8, VALIDATION_MESSAGES.PASSWORD_MIN)
    .required(VALIDATION_MESSAGES.REQUIRED),
});

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Eğer kullanıcı zaten giriş yapmışsa dashboard'a yönlendir
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Form başlangıç değerleri
  const initialValues: LoginFormData = {
    email: '',
    password: '',
  };

  // Form submit işlemi
  const handleSubmit = async (values: LoginFormData) => {
    try {
      setIsSubmitting(true);
      
      // Keycloak ile login
      await login();
      
      toast.success(MESSAGES.AUTH.LOGIN_SUCCESS);
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      toast.error(MESSAGES.AUTH.LOGIN_FAILED);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <div className="flex justify-center">
          <div className="h-12 w-12 bg-primary-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-lg">C</span>
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Corporate App
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Kurumsal yönetim paneline hoş geldiniz
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-lg sm:rounded-lg sm:px-10">
          <Formik
            initialValues={initialValues}
            validationSchema={loginSchema}
            onSubmit={handleSubmit}
          >
            {({ errors, touched, isValid }) => (
              <Form className="space-y-6">
                {/* Email alanı */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    E-posta Adresi
                  </label>
                  <div className="mt-1">
                    <Field
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className={`input-field ${
                        errors.email && touched.email ? 'input-error' : ''
                      }`}
                      placeholder="ornek@corporate.com"
                    />
                    <ErrorMessage
                      name="email"
                      component="div"
                      className="mt-1 text-sm text-error-600"
                    />
                  </div>
                </div>

                {/* Password alanı */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Şifre
                  </label>
                  <div className="mt-1 relative">
                    <Field
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className={`input-field pr-10 ${
                        errors.password && touched.password ? 'input-error' : ''
                      }`}
                      placeholder="•••••••••"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                    <ErrorMessage
                      name="password"
                      component="div"
                      className="mt-1 text-sm text-error-600"
                    />
                  </div>
                </div>

                {/* Submit butonu */}
                <div>
                  <button
                    type="submit"
                    disabled={!isValid || isSubmitting || isLoading}
                    className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                  >
                    {(isSubmitting || isLoading) && (
                      <div className="spinner h-4 w-4 mr-2"></div>
                    )}
                    {isSubmitting || isLoading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
                  </button>
                </div>

                {/* Şifremi unuttum */}
                <div className="text-center">
                  <button
                    type="button"
                    className="text-sm text-primary-600 hover:text-primary-500 font-medium"
                    onClick={() => {
                      // Keycloak forgot password sayfasına yönlendir
                      window.location.href = `${process.env.REACT_APP_KEYCLOAK_URL}/realms/${process.env.REACT_APP_KEYCLOAK_REALM}/login-actions/reset-credentials`;
                    }}
                  >
                    Şifrenizi mi unuttunuz?
                  </button>
                </div>
              </Form>
            )}
          </Formik>

          {/* Demo kullanıcı bilgileri */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-2">
              Demo Kullanıcı Bilgileri
            </h4>
            <div className="space-y-1 text-xs text-gray-600">
              <p><strong>Admin:</strong> admin@corporate.com / Admin123!</p>
              <p><strong>Manager:</strong> manager@corporate.com / Manager123!</p>
              <p><strong>User:</strong> user@corporate.com / User123!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
