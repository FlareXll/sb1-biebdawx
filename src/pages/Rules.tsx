import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

export default function Rules() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Rules & Regulations
          </h1>
          <p className="text-lg text-gray-600">
            Please read and follow all company policies to maintain our professional standards.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Last updated: January 15, 2024 • Version 2.1
          </p>
        </div>

        <div className="space-y-8">
          {/* General Conduct */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-blue-600">1. General Conduct</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">1.1 Professional Behavior</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>Maintain respectful communication at all times</li>
                  <li>Use appropriate language in all company channels</li>
                  <li>Represent the company professionally in public servers</li>
                  <li>Follow chain of command for reporting issues</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">1.2 Attendance</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>Notify management of extended absences (7+ days)</li>
                  <li>Participate in at least one company event per month</li>
                  <li>RSVP to events you plan to attend</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Driving Standards */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-green-600">2. Driving Standards</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">2.1 Traffic Laws</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>Follow all traffic laws and speed limits</li>
                  <li>Use proper signals and lane changes</li>
                  <li>Maintain safe following distances</li>
                  <li>No reckless or aggressive driving</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">2.2 Vehicle Standards</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>Keep trucks clean and well-maintained</li>
                  <li>Use company-approved paint schemes</li>
                  <li>No inappropriate modifications or accessories</li>
                  <li>Report vehicle damage promptly</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Job Requirements */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-orange-600">3. Job Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">3.1 Job Logging</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>Submit jobs within 48 hours of completion</li>
                  <li>Include accurate distance and cargo information</li>
                  <li>Provide clear screenshots of delivery confirmation</li>
                  <li>Report any incidents or delays</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">3.2 Quality Standards</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>Maintain damage below 5% on all deliveries</li>
                  <li>Deliver on time whenever possible</li>
                  <li>Use realistic fuel consumption</li>
                  <li>Follow designated routes when specified</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Event Participation */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-purple-600">4. Event Participation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">4.1 Convoy Events</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>Arrive 15 minutes before scheduled departure</li>
                  <li>Follow convoy leader instructions</li>
                  <li>Maintain proper spacing and formation</li>
                  <li>Use CB radio for communication</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">4.2 Special Events</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>Meet specific requirements (truck type, cargo, etc.)</li>
                  <li>Participate in pre-event briefings</li>
                  <li>Follow event-specific rules and procedures</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Disciplinary Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-red-600">5. Disciplinary Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">5.1 Warning System</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>First offense: Verbal warning</li>
                  <li>Second offense: Written warning</li>
                  <li>Third offense: Suspension (1-7 days)</li>
                  <li>Fourth offense: Termination</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">5.2 Serious Violations</h3>
                <p className="text-gray-600 mb-2">
                  The following may result in immediate termination:
                </p>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li>Harassment or discrimination</li>
                  <li>Intentional ramming or blocking</li>
                  <li>Cheating or exploiting game mechanics</li>
                  <li>Sharing confidential company information</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-gray-700">6. Questions & Appeals</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                If you have questions about these rules or need to appeal a disciplinary action:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-1">
                <li>Contact your direct supervisor first</li>
                <li>Submit a support ticket through our website</li>
                <li>Reach out to management on Discord</li>
                <li>All appeals must be submitted within 7 days</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <Card>
            <CardContent className="p-6">
              <p className="text-gray-600">
                By continuing to use our services, you agree to follow these rules and regulations. 
                Management reserves the right to update these policies at any time.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}