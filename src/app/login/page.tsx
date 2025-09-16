import { supabase } from '../../lib/supabase/client';
import { redirect } from 'next/navigation'
import LoginForm from './loginform'

export default async function Login() {
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
        redirect('/dashboard')
    }

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
                        Sign in to RLS Guard Dog
                    </h2>
                </div>
                <LoginForm />
            </div>
        </div>
    )
}