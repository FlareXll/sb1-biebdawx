import React from 'react';
import { TruckIcon, UsersIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            About Our Company
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We are a professional Virtual Trucking Company dedicated to providing 
            realistic logistics experiences in American Truck Simulator.
          </p>
        </div>

        {/* Mission Section */}
        <div className="mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="text-center text-2xl">Our Mission</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-lg text-gray-600 leading-relaxed">
                To create the most professional and realistic virtual trucking experience 
                while building a strong community of dedicated drivers who share our passion 
                for the open road and logistics excellence.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Values Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="text-center">
            <CardContent className="p-8">
              <TruckIcon className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Professionalism</h3>
              <p className="text-gray-600">
                We maintain the highest standards in all our operations, 
                from convoy events to daily deliveries.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-8">
              <UsersIcon className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Community</h3>
              <p className="text-gray-600">
                Building lasting friendships and supporting each other 
                both on and off the virtual highways.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-8">
              <MapPinIcon className="h-12 w-12 text-orange-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Excellence</h3>
              <p className="text-gray-600">
                Striving for perfection in every delivery and 
                continuously improving our services.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Company History */}
        <div className="mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Our Story</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose max-w-none">
                <p className="text-gray-600 mb-4">
                  Founded in 2024, our Virtual Trucking Company began as a small group 
                  of American Truck Simulator enthusiasts who wanted to experience 
                  realistic logistics operations in a professional environment.
                </p>
                <p className="text-gray-600 mb-4">
                  What started as weekend convoy events has grown into a comprehensive 
                  trucking operation with multiple divisions, professional management, 
                  and a commitment to excellence that sets us apart in the virtual 
                  trucking community.
                </p>
                <p className="text-gray-600">
                  Today, we continue to expand our operations while maintaining the 
                  core values that made us successful: professionalism, community, 
                  and a shared passion for the trucking industry.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Divisions */}
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
            Our Divisions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-blue-600">Freight Division</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Our main freight operations handling standard cargo deliveries 
                  across the continental United States. Perfect for new drivers 
                  looking to build experience.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-green-600">Heavy Haul Division</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Specialized in oversized and heavy cargo transportation. 
                  Requires advanced skills and experience with escort vehicles 
                  and special permits.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-orange-600">Logistics Division</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Focused on efficient route planning and supply chain management. 
                  Handles complex multi-stop deliveries and time-sensitive cargo.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-purple-600">Training Division</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Dedicated to developing new drivers and providing ongoing 
                  education on safety, regulations, and best practices in 
                  virtual trucking.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}