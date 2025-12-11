import React from 'react';
import { ArrowLeft, CheckCircle, Mail, MapPin, Shield, Users, Briefcase, GraduationCap, Code } from 'lucide-react';
import { Link } from 'react-router-dom';

export type InfoPageType = 'about' | 'privacy' | 'terms' | 'contact' | 'business' | 'education' | 'developers';

interface PageContent {
  title: string;
  icon: React.ElementType;
  content: React.ReactNode;
}

const CONTENT: Record<InfoPageType, PageContent> = {
  about: {
    title: "About Us",
    icon: Users,
    content: (
      <div className="space-y-6">
        <p className="text-lg text-gray-600">
          PDFMaster was founded by a team of senior engineers with a simple mission: to make powerful PDF tools accessible to everyone, directly in the browser.
        </p>
        <p>
          We believe that document management shouldn't require expensive software or complex installations. That's why we've built a suite of 20+ tools that are fast, free, and easy to use.
        </p>
        <h3 className="text-xl font-bold text-gray-900 mt-8">Our Values</h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <li className="flex items-start gap-3">
            <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0" />
            <span><strong>Privacy First:</strong> We process files locally whenever possible.</span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0" />
            <span><strong>Simplicity:</strong> Tools designed for humans, not robots.</span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0" />
            <span><strong>Accessibility:</strong> Free tools for students and non-profits.</span>
          </li>
        </ul>
      </div>
    )
  },
  privacy: {
    title: "Privacy Policy",
    icon: Shield,
    content: (
      <div className="space-y-4">
        <p className="text-gray-600">Last Updated: October 2023</p>
        <p>
          At PDFMaster, we take your privacy seriously. This policy describes how we handle your data.
        </p>
        <h3 className="text-xl font-bold text-gray-900 mt-6">1. File Processing</h3>
        <p>
          The majority of our tools (Merge, Split, Compress, etc.) run entirely in your browser using WebAssembly technology. This means your files never leave your device.
        </p>
        <p>
          For tools that require server-side processing (like Office conversions), files are transmitted over a secure SSL connection, processed on isolated servers, and permanently deleted immediately after conversion. We do not store, view, or share your files.
        </p>
        <h3 className="text-xl font-bold text-gray-900 mt-6">2. Data Collection</h3>
        <p>
          We use anonymous analytics to improve our service. We do not collect personal identification information unless you explicitly provide it (e.g., contacting support).
        </p>
      </div>
    )
  },
  terms: {
    title: "Terms of Service",
    icon: Shield,
    content: (
      <div className="space-y-4">
        <p>
          By using PDFMaster, you agree to the following terms.
        </p>
        <h3 className="text-xl font-bold text-gray-900 mt-6">Usage Rights</h3>
        <p>
          You may use our tools for personal and commercial purposes. You remain the owner of all documents you process through our service.
        </p>
        <h3 className="text-xl font-bold text-gray-900 mt-6">Limitations</h3>
        <p>
          The service is provided "as is". We are not liable for any data loss or damages resulting from the use of our tools. Please ensure you have backups of your original files.
        </p>
      </div>
    )
  },
  contact: {
    title: "Contact Us",
    icon: Mail,
    content: (
      <div className="space-y-8">
        <p className="text-lg text-gray-600">
          Have a question, suggestion, or bug report? We'd love to hear from you.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
            <Mail className="h-8 w-8 text-brand-600 mb-4" />
            <h3 className="font-bold text-gray-900 mb-2">Email Support</h3>
            <p className="text-gray-600 mb-4">For general inquiries and technical support.</p>
            <a href="mailto:support@pdfmaster.com" className="text-brand-600 font-medium hover:underline">support@pdfmaster.com</a>
          </div>
          
          <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
             <MapPin className="h-8 w-8 text-brand-600 mb-4" />
             <h3 className="font-bold text-gray-900 mb-2">Office</h3>
             <p className="text-gray-600">
               123 Tech Park Blvd.<br/>
               San Francisco, CA 94107<br/>
               United States
             </p>
          </div>
        </div>
      </div>
    )
  },
  business: {
    title: "For Business",
    icon: Briefcase,
    content: (
      <div className="space-y-6">
        <p className="text-lg text-gray-600">
          Enterprise-grade PDF solutions for teams of all sizes.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="border p-6 rounded-xl">
                <h3 className="font-bold text-lg mb-2">API Access</h3>
                <p className="text-sm text-gray-500">Integrate our PDF engine directly into your applications.</p>
            </div>
            <div className="border p-6 rounded-xl">
                <h3 className="font-bold text-lg mb-2">Batch Processing</h3>
                <p className="text-sm text-gray-500">Process thousands of documents at once with high priority.</p>
            </div>
            <div className="border p-6 rounded-xl">
                <h3 className="font-bold text-lg mb-2">SSO & Security</h3>
                <p className="text-sm text-gray-500">Advanced security controls and Single Sign-On integration.</p>
            </div>
        </div>
        <div className="bg-gray-900 text-white p-8 rounded-xl mt-8 text-center">
            <h3 className="text-2xl font-bold mb-4">Ready to upgrade?</h3>
            <button className="bg-brand-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-brand-700 transition-colors">
                Contact Sales
            </button>
        </div>
      </div>
    )
  },
  education: {
    title: "For Education",
    icon: GraduationCap,
    content: (
      <div className="space-y-6">
        <p className="text-lg text-gray-600">
          Empowering students, teachers, and institutions with powerful document tools.
        </p>
        <ul className="space-y-4 mt-6">
            <li className="flex gap-3">
                <CheckCircle className="text-brand-600 h-6 w-6" />
                <span><strong>Free for Students:</strong> Essential tools will always be free.</span>
            </li>
            <li className="flex gap-3">
                <CheckCircle className="text-brand-600 h-6 w-6" />
                <span><strong>Classroom Management:</strong> Bulk merge and split for assignments.</span>
            </li>
        </ul>
        <p className="mt-6">
            Are you a school administrator? Contact us for campus-wide deployment.
        </p>
      </div>
    )
  },
  developers: {
    title: "Developers",
    icon: Code,
    content: (
      <div className="space-y-6">
        <p className="text-lg text-gray-600">
          Build the next generation of document apps with PDFMaster API.
        </p>
        <div className="bg-slate-900 text-slate-200 p-6 rounded-xl font-mono text-sm overflow-x-auto">
            <p className="text-gray-500 mb-2">// Example API Request</p>
            <p><span className="text-purple-400">POST</span> /v1/pdf/merge</p>
            <p>Authorization: Bearer YOUR_API_KEY</p>
            <p>Content-Type: multipart/form-data</p>
        </div>
        <p>
            Our API documentation is currently in closed beta. <a href="#" className="text-brand-600 underline">Join the waitlist</a> to get early access.
        </p>
      </div>
    )
  }
};

const InfoPage: React.FC<{ type: InfoPageType }> = ({ type }) => {
  const data = CONTENT[type];
  const Icon = data.icon;

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-brand-600 hover:text-brand-700 font-medium mb-8 transition-colors group">
          <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </Link>
        
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-100 px-8 py-10 flex items-center gap-4">
                <div className="bg-white p-3 rounded-xl shadow-sm">
                    <Icon className="h-8 w-8 text-brand-600" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{data.title}</h1>
            </div>
            <div className="p-8 md:p-12">
                <div className="prose prose-lg text-gray-600 max-w-none">
                    {data.content}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default InfoPage;