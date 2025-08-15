import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDropzone } from 'react-dropzone';
import { PhotoIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/auth';
import { supabase } from '../../lib/supabase';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

const jobSchema = z.object({
  cargo: z.string().min(2, 'Cargo description must be at least 2 characters'),
  originCity: z.string().min(2, 'Origin city must be at least 2 characters'),
  destinationCity: z.string().min(2, 'Destination city must be at least 2 characters'),
  distance: z.number().min(1, 'Distance must be at least 1 mile').max(10000, 'Distance seems too high'),
  deliveryTime: z.string().min(1, 'Delivery time is required'),
  fuelUsed: z.number().min(0, 'Fuel used cannot be negative').max(100, 'Fuel used cannot exceed 100%').optional(),
  damagePercentage: z.number().min(0, 'Damage cannot be negative').max(100, 'Damage cannot exceed 100%'),
  notes: z.string().optional(),
});

type JobForm = z.infer<typeof jobSchema>;

export default function NewJob() {
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<JobForm>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      damagePercentage: 0,
      fuelUsed: 0,
    },
  });

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (file) {
        setScreenshot(file);
        const reader = new FileReader();
        reader.onload = () => setScreenshotPreview(reader.result as string);
        reader.readAsDataURL(file);
      }
    },
  });

  const uploadScreenshot = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${user!.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('job-screenshots')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('job-screenshots')
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const onSubmit = async (data: JobForm) => {
    if (!user) return;

    try {
      setError('');
      setUploading(true);

      let screenshotUrl: string | undefined;

      if (screenshot) {
        screenshotUrl = await uploadScreenshot(screenshot);
      }

      const { error: submitError } = await supabase
        .from('jobs')
        .insert({
          user_id: user.id,
          cargo: data.cargo,
          origin_city: data.originCity,
          destination_city: data.destinationCity,
          distance: data.distance,
          delivery_time: data.deliveryTime,
          fuel_used: data.fuelUsed || null,
          damage_percentage: data.damagePercentage,
          screenshot_url: screenshotUrl || null,
          notes: data.notes || null,
        });

      if (submitError) throw submitError;

      // Update user's total stats
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('total_jobs, total_distance')
        .eq('id', user.id)
        .single();

      if (currentProfile) {
        await supabase
          .from('profiles')
          .update({
            total_jobs: currentProfile.total_jobs + 1,
            total_distance: currentProfile.total_distance + data.distance,
          })
          .eq('id', user.id);
      }

      // Trigger achievement check
      try {
        await supabase.functions.invoke('award-achievements', {
          body: {
            user_id: user.id,
            trigger_type: 'job',
            trigger_value: data.distance,
          },
        });
      } catch (achievementError) {
        console.warn('Achievement check failed:', achievementError);
      }

      navigate('/dashboard/jobs');
    } catch (err: any) {
      setError(err.message || 'An error occurred while submitting your job');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/dashboard/jobs')}
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Jobs
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Log New Delivery</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg">
                  {error}
                </div>
              )}

              <Input
                label="Cargo"
                {...register('cargo')}
                error={errors.cargo?.message}
                placeholder="e.g., Electronics, Food Products, Machinery"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Origin City"
                  {...register('originCity')}
                  error={errors.originCity?.message}
                  placeholder="e.g., Los Angeles, CA"
                />

                <Input
                  label="Destination City"
                  {...register('destinationCity')}
                  error={errors.destinationCity?.message}
                  placeholder="e.g., Phoenix, AZ"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Distance (miles)"
                  type="number"
                  {...register('distance', { valueAsNumber: true })}
                  error={errors.distance?.message}
                  placeholder="0"
                />

                <Input
                  label="Delivery Date & Time"
                  type="datetime-local"
                  {...register('deliveryTime')}
                  error={errors.deliveryTime?.message}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Fuel Used (%)"
                  type="number"
                  step="0.1"
                  {...register('fuelUsed', { valueAsNumber: true })}
                  error={errors.fuelUsed?.message}
                  placeholder="0"
                />

                <Input
                  label="Damage (%)"
                  type="number"
                  step="0.1"
                  {...register('damagePercentage', { valueAsNumber: true })}
                  error={errors.damagePercentage?.message}
                  placeholder="0"
                />
              </div>

              {/* Screenshot Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Delivery Screenshot
                </label>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                    isDragActive
                      ? 'border-blue-400 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input {...getInputProps()} />
                  {screenshotPreview ? (
                    <div className="space-y-4">
                      <img
                        src={screenshotPreview}
                        alt="Screenshot preview"
                        className="mx-auto max-h-48 rounded-lg"
                      />
                      <p className="text-sm text-gray-600">
                        Click or drag to replace screenshot
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="text-sm text-gray-600">
                        {isDragActive ? (
                          <p>Drop the screenshot here...</p>
                        ) : (
                          <p>
                            <span className="font-medium text-blue-600">Click to upload</span> or
                            drag and drop your delivery screenshot
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, JPEG up to 5MB
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  {...register('notes')}
                  rows={3}
                  placeholder="Any additional notes about this delivery..."
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-2">Before Submitting</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Ensure all information is accurate</li>
                  <li>• Screenshot should show delivery confirmation</li>
                  <li>• Jobs are reviewed by management before approval</li>
                  <li>• False information may result in disciplinary action</li>
                </ul>
              </div>

              <Button
                type="submit"
                loading={uploading}
                size="lg"
                className="w-full"
              >
                Submit Job for Review
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}