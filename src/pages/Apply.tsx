import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../store/auth';
import { supabase, type Division } from '../lib/supabase';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';

const applicationSchema = z.object({
  preferredDivisionId: z.string().optional(),
  age: z.number().min(13, 'Must be at least 13 years old').max(100),
  experienceAts: z.string().min(50, 'Please provide at least 50 characters about your ATS experience'),
  experienceTrucking: z.string().min(20, 'Please provide some details about real-world trucking experience (or "None")'),
  whyJoin: z.string().min(100, 'Please provide at least 100 characters about why you want to join'),
  availability: z.string().min(20, 'Please describe your availability'),
  additionalInfo: z.string().optional(),
});

type ApplicationForm = z.infer<typeof applicationSchema>;

export default function Apply() {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [existingApplication, setExistingApplication] = useState<any>(null);
  
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<ApplicationForm>({
    resolver: zodResolver(applicationSchema),
  });

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      // Load divisions
      const { data: divisionsData } = await supabase
        .from('divisions')
        .select('*')
        .order('name');
      
      setDivisions(divisionsData || []);

      // Check for existing application
      if (user) {
        const { data: applicationData } = await supabase
          .from('applications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        
        setExistingApplication(applicationData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const onSubmit = async (data: ApplicationForm) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setError('');
      setLoading(true);

      const { error: submitError } = await supabase
        .from('applications')
        .insert({
          user_id: user.id,
          preferred_division_id: data.preferredDivisionId || null,
          age: data.age,
          experience_ats: data.experienceAts,
          experience_trucking: data.experienceTrucking,
          why_join: data.whyJoin,
          availability: data.availability,
          additional_info: data.additionalInfo || null,
        });

      if (submitError) throw submitError;

      // Update user role to applicant
      await supabase
        .from('profiles')
        .update({ role: 'applicant' })
        .eq('id', user.id);

      setSuccess('Application submitted successfully! We will review it and get back to you soon.');
      setTimeout(() => navigate('/dashboard'), 3000);
    } catch (err: any) {
      setError(err.message || 'An error occurred while submitting your application');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <CardTitle>Login Required</CardTitle>
            <CardDescription>
              You must be logged in to submit an application.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => navigate('/login')}>
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (existingApplication) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader className="text-center">
              <CardTitle>Application Status</CardTitle>
              <CardDescription>
                Your application has been submitted and is currently being reviewed.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Status:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    existingApplication.status === 'approved' 
                      ? 'bg-green-100 text-green-800'
                      : existingApplication.status === 'rejected'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {existingApplication.status.charAt(0).toUpperCase() + existingApplication.status.slice(1)}
                  </span>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  Submitted: {new Date(existingApplication.created_at).toLocaleDateString()}
                </div>
                {existingApplication.notes && (
                  <div className="mt-2">
                    <div className="font-medium text-sm">Admin Notes:</div>
                    <div className="text-sm text-gray-600">{existingApplication.notes}</div>
                  </div>
                )}
              </div>
              <div className="text-center">
                <Button onClick={() => navigate('/dashboard')}>
                  Go to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Join Our Fleet</h1>
          <p className="mt-4 text-lg text-gray-600">
            Apply to become a professional driver with our VTC
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Driver Application</CardTitle>
            <CardDescription>
              Please fill out all fields honestly. All applications are reviewed by our management team.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg">
                  {error}
                </div>
              )}

              {success && (
                <div className="p-3 text-sm text-green-600 bg-green-50 rounded-lg">
                  {success}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Division
                  </label>
                  <select
                    {...register('preferredDivisionId')}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="">No preference</option>
                    {divisions.map((division) => (
                      <option key={division.id} value={division.id}>
                        {division.name}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  label="Age"
                  type="number"
                  {...register('age', { valueAsNumber: true })}
                  error={errors.age?.message}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  American Truck Simulator Experience
                </label>
                <textarea
                  {...register('experienceAts')}
                  rows={4}
                  placeholder="Tell us about your experience with American Truck Simulator. How long have you been playing? What do you enjoy most about the game?"
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {errors.experienceAts && (
                  <p className="mt-1 text-sm text-red-600">{errors.experienceAts.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Real-World Trucking Experience
                </label>
                <textarea
                  {...register('experienceTrucking')}
                  rows={3}
                  placeholder="Do you have any real-world trucking or logistics experience? If not, simply write 'None'."
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {errors.experienceTrucking && (
                  <p className="mt-1 text-sm text-red-600">{errors.experienceTrucking.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Why do you want to join our VTC?
                </label>
                <textarea
                  {...register('whyJoin')}
                  rows={4}
                  placeholder="What interests you about joining our company? What are you looking forward to?"
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {errors.whyJoin && (
                  <p className="mt-1 text-sm text-red-600">{errors.whyJoin.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Availability
                </label>
                <textarea
                  {...register('availability')}
                  rows={2}
                  placeholder="When are you typically available to participate in convoy events and company activities?"
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {errors.availability && (
                  <p className="mt-1 text-sm text-red-600">{errors.availability.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Information (Optional)
                </label>
                <textarea
                  {...register('additionalInfo')}
                  rows={3}
                  placeholder="Anything else you'd like us to know about you?"
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <Button
                type="submit"
                loading={loading}
                size="lg"
                className="w-full"
              >
                Submit Application
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}