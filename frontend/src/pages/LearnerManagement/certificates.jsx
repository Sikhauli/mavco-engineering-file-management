import React, { useState } from 'react';
import {
  FiDownload,
  FiPrinter,
  FiShare2,
  FiSearch,
  FiCheckCircle,
  FiExternalLink,
  FiCopy
} from 'react-icons/fi';
import { TbCertificate } from 'react-icons/tb';
// import { toast } from 'react-toastify';

const LearnerCertificates = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [verificationId, setVerificationId] = useState('');

  const certificates = [
    {
      id: 'CERT-2023-10842',
      title: 'Electrical Circuit Theory',
      issued: 'Oct 15, 2023',
      instructor: 'Prof. Sarah Johnson',
      grade: 'Distinction – 92%',
      skills: ['Circuit Analysis', 'Network Theorems', 'AC Design', 'Transformers'],
      verificationLink: 'https://verify.techacademy.edu/CERT-2023-10842',
      downloadUrl: '/certificates/CERT-2023-10842.pdf'
    },
    {
      id: 'CERT-2023-10841',
      title: 'Digital Electronics Fundamentals',
      issued: 'Sep 28, 2023',
      instructor: 'Dr. Michael Chen',
      grade: 'Merit – 85%',
      skills: ['Logic Gates', 'Boolean Algebra', 'K-Maps', 'Flip-Flops'],
      verificationLink: 'https://verify.techacademy.edu/CERT-2023-10841',
      downloadUrl: '/certificates/CERT-2023-10841.pdf'
    },
  ];

  const filteredCertificates = certificates.filter(cert => {
    const matchesSearch = cert.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         cert.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || 
                         (filter === 'recent' && cert.issued.includes('2023')) ||
                         (filter === 'distinction' && cert.grade.includes('Distinction'));
    return matchesSearch && matchesFilter;
  });

  const handleCopyVerificationLink = (link) => {
    navigator.clipboard.writeText(link);
    // toast.success('Verification link copied to clipboard!');
  };

  const handleVerifyCertificate = () => {
    const cert = certificates.find(c => c.id === verificationId);
    if (cert) {
      window.open(cert.verificationLink, '_blank');
    } else {
    //   toast.error('Certificate ID not found');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white px-4 py-8 sm:px-6 lg:px-8 font-sans">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <TbCertificate className="text-green-600 text-3xl" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-green-800 mb-2">
          Your Certificates
        </h1>
        <p className="text-gray-600 text-sm max-w-md mx-auto">
          Verified credentials showcasing your skills and accomplishments
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 bg-white p-4 rounded-xl shadow-sm border border-green-100">
        <div className="relative w-full md:w-96">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search certificates..."
            className="w-full pl-10 text-gray-500 pr-4 py-2 border border-green-200 rounded-lg focus:ring-2 focus:ring-green-300 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="w-full md:w-48 text-gray-500 py-2 px-3 border border-green-200 rounded-lg text-sm focus:ring-2 focus:ring-green-300 bg-white"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Certificates</option>
          <option value="recent">Recently Issued</option>
          <option value="distinction">Distinctions Only</option>
        </select>
      </div>

      {/* Certificate Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {filteredCertificates.length > 0 ? (
          filteredCertificates.map((cert, i) => (
            <div
              key={i}
              className="bg-white border border-green-100 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col h-full"
            >
              {/* Ribbon for distinction */}
              {cert.grade.includes('Distinction') && (
                <div className="absolute top-0 right-0 bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-bl-lg rounded-tr-lg">
                  Top Result
                </div>
              )}

              {/* Header */}
              <div className="bg-gradient-to-r from-green-600 to-green-500 text-white p-5 rounded-t-xl">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-lg font-semibold">{cert.title}</h2>
                    <p className="text-xs opacity-90 mt-1">{cert.instructor}</p>
                  </div>
                  <div className={`text-xs px-3 py-1 rounded-full ${
                    cert.grade.includes('Distinction') 
                      ? 'bg-yellow-100 text-yellow-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {cert.grade}
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex flex-col flex-grow justify-between">
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Issued:</span>
                    <span className="text-green-700 font-medium">{cert.issued}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Certificate ID:</span>
                    <span className="font-mono text-green-700">{cert.id}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2">Skills Demonstrated</p>
                  <div className="flex flex-wrap gap-2">
                    {cert.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="bg-green-50 text-green-700 text-xs px-3 py-1 rounded-full border border-green-100"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap justify-between gap-3 pt-4 border-t border-green-100">
                  <button 
                    onClick={() => handleCopyVerificationLink(cert.verificationLink)}
                    className="flex items-center gap-1 text-green-600 hover:text-green-800 text-xs font-medium"
                  >
                    <FiCopy size={14} /> Copy Link
                  </button>
                  <a 
                    href={cert.downloadUrl} 
                    download
                    className="flex items-center gap-1 text-green-600 hover:text-green-800 text-xs font-medium"
                  >
                    <FiDownload size={14} /> PDF
                  </a>
                  <a 
                    href={cert.verificationLink} 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-green-600 hover:text-green-800 text-xs font-medium"
                  >
                    <FiExternalLink size={14} /> Verify
                  </a>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-10">
            <TbCertificate className="mx-auto text-4xl text-gray-300 mb-3" />
            <h3 className="text-lg font-medium text-gray-700">No certificates found</h3>
            <p className="text-gray-500 text-sm mt-1">
              {searchTerm ? 'Try a different search term' : 'You currently have no certificates'}
            </p>
          </div>
        )}
      </div>

      {/* Verification Section */}
      <div className="bg-white border border-green-100 rounded-xl p-6 max-w-3xl mx-auto shadow-sm">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-green-100 p-2 rounded-full">
            <FiCheckCircle className="text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-green-800">
            Verify Certificate Authenticity
          </h3>
        </div>
        
        <p className="text-sm text-gray-600 mb-4">
          Enter a certificate ID below to verify its authenticity with our accredited registry.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Enter certificate ID (e.g. CERT-2023-10842)"
            className="flex-1 px-4 text-gray-500 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-300 text-sm"
            value={verificationId}
            onChange={(e) => setVerificationId(e.target.value)}
          />
          <button 
            onClick={handleVerifyCertificate}
            className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition flex items-center justify-center gap-2"
            disabled={!verificationId}
          >
            <FiExternalLink size={16} />
            Verify
          </button>
        </div>
      </div>
    </div>
  );
};

export default LearnerCertificates;