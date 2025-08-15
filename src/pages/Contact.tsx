import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  EnvelopeIcon, 
  PhoneIcon, 
  MapPinIcon,
  ChatBubbleLeftRightIcon 
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../store/auth';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

const contactSchema = z.object({
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(20, 'Message must be at least 20 characters'),
  priority: z.enum(['low', 'medium', 'high']),
});

type ContactForm = z.infer<typeof contactSchema>;

export default function Contact() {
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      priority: 'medium',
    },
  });

  const onSubmit = async (data: ContactForm) => {
    if (!user) {
      setError('You must be logged in to submit a support ticket.');
      return;
    }

    try {
      setError('');
      setLoading(true);

      const { error: submitError } = await supabase
        .from('tickets')
        .insert({
          user_id: user.id,
          subject: data.subject,
          message: data.message,
          priority: data.priority,
        });

      if (submitError) throw submitError;

      setSuccess('Your support ticket has been submitted successfully. We will get back to you soon!');
      reset();
    } catch (err: any) {
      setError(err.message || 'An error occurred while submitting your ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Contact & Support
          </h1>
          <p className="text-lg text-gray-600">
            Get in touch with our team for support, questions, or feedback
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Information */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ChatBubbleLeftRightIcon className="h-5 w-5 mr-2" />
                  Get Support
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <EnvelopeIcon className="h-5 w-5 text-blue-600 mt-1" />
                  <div>
                    <h3 className="font-medium">Email Support</h3>
                    <p className="text-sm text-gray-600">
                      support@yourvtc.com
                    </p>
                    <p className="text-xs text-gray-500">
                      Response within 24 hours
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <ChatBubbleLeftRightIcon className="h-5 w-5 text-green-600 mt-1" />
                  <div>
                    <h3 className="font-medium">Discord Support</h3>
                    <p className="text-sm text-gray-600">
                      Join our Discord server
                    </p>
                    <p className="text-xs text-gray-500">
                      Real-time chat support
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <MapPinIcon className="h-5 w-5 text-orange-600 mt-1" />
                  <div>
                    <h3 className="font-medium">Virtual Office</h3>
                    <p className="text-sm text-gray-600">
                      American Truck Simulator
                    </p>
                    <p className="text-xs text-gray-500">
                      Available during convoy events
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Support Hours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Monday - Friday</span>
                    <span className="text-gray-600">9 AM - 6 PM EST</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Saturday</span>
                    <span className="text-gray-600">10 AM - 4 PM EST</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sunday</span>
                    <span className="text-gray-600">Closed</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  Emergency support available 24/7 via Discord
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Support Ticket Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Submit a Support Ticket</CardTitle>
              </CardHeader>
              <CardContent>
                {!user ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600 mb-4">
                      You must be logged in to submit a support ticket.
                    </p>
                    <Button onClick={() => window.location.href = '/login'}>
                      Sign In
                    </Button>
                  </div>
                ) : (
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
                      <Input
                        label="Subject"
                        {...register('subject')}
                        error={errors.subject?.message}
                        placeholder="Brief description of your issue"
                      />

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Priority
                        </label>
                        <select
                          {...register('priority')}
                          className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                          <option value="low">Low - General question</option>
                          <option value="medium">Medium - Issue affecting gameplay</option>
                          <option value="high">High - Urgent issue</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Message
                      </label>
                      <textarea
                        {...register('message')}
                        rows={6}
                        placeholder="Please describe your issue in detail. Include any relevant information such as error messages, steps to reproduce the problem, etc."
                        className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                      {errors.message && (
                        <p className="mt-1 text-sm text-red-600">{errors.message.message}</p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      loading={loading}
                      size="lg"
                      className="w-full"
                    >
                      Submit Ticket
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">How do I apply to join the VTC?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  First, create an account on our website, then visit the Careers page 
                  to submit your application. Our management team will review it within 
                  2-3 business days.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">How do I log my deliveries?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Once you're approved as a driver, you can log deliveries through 
                  your dashboard. Include screenshots of your delivery confirmation 
                  and accurate distance/cargo information.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">When are convoy events held?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  We typically hold convoy events on weekends. Check our Events page 
                  for upcoming schedules and RSVP to participate. Events are announced 
                  in advance on Discord.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">What are the requirements to join?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  You must be at least 13 years old, own American Truck Simulator, 
                  and be willing to follow our rules and maintain professional 
                  standards during company activities.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}