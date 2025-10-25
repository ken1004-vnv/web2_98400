// src/features/auth/components/LoginForm.tsx
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { authService } from '../../../services/auth.service';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card'; // Use Card for styling
import { LoginRequest, JwtResponse } from '../../../types/user.types';

const LoginForm: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null); // For general form errors
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation(); // Get location for redirect

    // Determine where to redirect after login
    const from = location.state?.from?.pathname || '/'; // Default to home page

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsLoading(true);
        setError(null); // Clear previous errors

        const credentials: LoginRequest = { username, password };

        try {
            const jwtResponse: JwtResponse = await authService.login(credentials);
            login(jwtResponse); // Update auth context
            console.log('Login successful, navigating to:', from);
            navigate(from, { replace: true }); // Redirect to original destination or home
        } catch (err: any) {
            console.error("Login failed:", err);
            // Handle specific error messages from the backend
            if (err && typeof err.message === 'string') {
                 // Check if it's the generic ApiResponse structure
                if (err.success === false) {
                    setError(err.message);
                } else {
                     // Otherwise use the error message directly (e.g., from new Error())
                     // Or specifically check for common auth errors
                     if(err.message.includes('Unauthorized') || err.status === 401) {
                         setError('Invalid username or password.');
                     } else {
                        setError(err.message || 'Login failed. Please check your credentials.');
                     }
                }
            } else {
                setError('Login failed. Please check your credentials.');
            }
            setIsLoading(false);
        }
    };

    return (
        <Card title="Login" className="max-w-md mx-auto w-[400px]">
            <form onSubmit={handleSubmit}>
                {error && (
                    <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded">
                        {error}
                    </div>
                )}
                <Input
                    id="username"
                    label="Username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    disabled={isLoading}
                />
                <Input
                    id="password"
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                />
                <Button
                    type="submit"
                    variant="primary"
                    className="w-full"
                    isLoading={isLoading}
                    disabled={isLoading}
                >
                    {isLoading ? 'Logging In...' : 'Login'}
                </Button>
            </form>
        </Card>
    );
};

export default LoginForm;