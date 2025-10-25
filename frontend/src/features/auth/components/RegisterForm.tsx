// src/features/auth/components/RegisterForm.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../../services/auth.service';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import { RegisterRequest } from '../../../types/user.types';

type FormErrors = Partial<Record<keyof RegisterRequest | 'general', string>>;

const RegisterForm: React.FC = () => {
    const [formData, setFormData] = useState<RegisterRequest>({
        username: '',
        email: '',
        password: '',
    });
    const [errors, setErrors] = useState<FormErrors>({}); // For field-specific and general errors
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Optionally clear the error for this field when user types
        if (errors[name as keyof RegisterRequest]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
         if (errors.general) {
            setErrors(prev => ({...prev, general: undefined}));
        }
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsLoading(true);
        setErrors({}); // Clear previous errors

        // Basic frontend validation (optional, backend validates anyway)
        if (!formData.username || !formData.email || !formData.password) {
             setErrors({ general: 'Please fill in all fields.'});
             setIsLoading(false);
             return;
        }
        if (formData.password.length < 6) {
            setErrors(prev => ({...prev, password: 'Password must be at least 6 characters.'}));
            setIsLoading(false);
            return;
        }
        // Add more validation if needed (e.g., email format)

        try {
            await authService.register(formData);
            console.log('Registration successful');
            // Redirect to login page with a success message (optional)
            navigate('/login?registered=true');
        } catch (err: any) {
            console.error("Registration failed:", err);
             if (err && typeof err === 'object' && !err.success) {
                 // Handle specific backend errors (ApiResponse or ValidationErrorResponse)
                 if(err.message) { // Likely ApiResponse { success: false, message: '...' }
                      setErrors({ general: err.message });
                 } else { // Likely ValidationErrorResponse { field: 'message', ... }
                     setErrors(err as FormErrors); // Directly map backend validation errors
                 }

            } else {
                setErrors({ general: 'Registration failed. Please try again.' });
            }
            setIsLoading(false);
        }
    };

    return (
        <Card title="Register" className="max-w-md mx-auto w-[400px]">
            <form onSubmit={handleSubmit}>
                {errors.general && (
                    <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded">
                        {errors.general}
                    </div>
                )}
                <Input
                    id="username"
                    name="username" // Name attribute is important for handleChange
                    label="Username"
                    type="text"
                    value={formData.username}
                    onChange={handleChange}
                    error={errors.username}
                    required
                    disabled={isLoading}
                />
                <Input
                    id="email"
                    name="email"
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    error={errors.email}
                    required
                    disabled={isLoading}
                />
                <Input
                    id="password"
                    name="password"
                    label="Password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    error={errors.password}
                    required
                    disabled={isLoading}
                    minLength={6} // HTML5 validation attribute
                />
                <Button
                    type="submit"
                    variant="primary"
                    className="w-full mt-2" // Add margin top
                    isLoading={isLoading}
                    disabled={isLoading}
                >
                    {isLoading ? 'Registering...' : 'Register'}
                </Button>
            </form>
        </Card>
    );
};

export default RegisterForm;