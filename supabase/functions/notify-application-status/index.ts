const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

interface ApplicationStatusPayload {
  application_id: string;
  status: string;
  user_email: string;
  user_name: string;
  notes?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { application_id, status, user_email, user_name, notes }: ApplicationStatusPayload = 
      await req.json();

    // Here you would integrate with your email service (SendGrid, etc.)
    // For now, we'll just log the notification
    console.log(`Application ${application_id} status changed to ${status} for ${user_email}`);
    
    const emailContent = generateEmailContent(status, user_name, notes);
    
    // Mock email sending - replace with actual email service
    const emailSent = await mockSendEmail(user_email, emailContent.subject, emailContent.body);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Notification sent for application ${application_id}`,
        email_sent: emailSent
      }),
      { 
        headers: { 
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      }
    );
  } catch (error) {
    console.error('Error in notify-application-status:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { 
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      }
    );
  }
});

function generateEmailContent(status: string, userName: string, notes?: string) {
  const baseUrl = Deno.env.get('SITE_URL') || 'https://your-vtc.com';
  
  switch (status) {
    case 'approved':
      return {
        subject: 'Welcome to the Team! Your VTC Application Approved',
        body: `
          Dear ${userName},

          Congratulations! Your application to join our Virtual Trucking Company has been approved.

          You can now:
          - Access the driver portal at ${baseUrl}/dashboard
          - Start logging your deliveries
          - Join our convoy events
          - Connect with other drivers on Discord

          ${notes ? `Additional notes: ${notes}` : ''}

          Welcome aboard!

          Best regards,
          The VTC Management Team
        `
      };
      
    case 'rejected':
      return {
        subject: 'VTC Application Update',
        body: `
          Dear ${userName},

          Thank you for your interest in joining our Virtual Trucking Company.

          After careful review, we regret to inform you that your application has not been approved at this time.

          ${notes ? `Feedback: ${notes}` : 'You are welcome to reapply in the future.'}

          Best regards,
          The VTC Management Team
        `
      };
      
    default:
      return {
        subject: 'VTC Application Update',
        body: `
          Dear ${userName},

          Your VTC application status has been updated to: ${status}

          ${notes ? `Notes: ${notes}` : ''}

          You can check your application status at ${baseUrl}/dashboard

          Best regards,
          The VTC Management Team
        `
      };
  }
}

async function mockSendEmail(to: string, subject: string, body: string): Promise<boolean> {
  // This is a mock function - replace with actual email service integration
  console.log('Mock email sent:', { to, subject, body });
  return true;
}