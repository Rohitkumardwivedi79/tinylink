import { useState, useEffect } from 'react';
import Head from 'next/head';
import LinkForm from '../components/LinkForm';
import LinksTable from '../components/LinksTable';
import { createLink, getLinks, deleteLink } from '../lib/api';

export default function Home() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      const data = await getLinks();
      setLinks(data);
    } catch (err) {
      setError('Failed to fetch links');
    }
  };

  const handleCreateLink = async (url, code) => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      await createLink(url, code);
      setSuccess('Link created successfully!');
      fetchLinks();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLink = async (code) => {
    try {
      await deleteLink(code);
      setSuccess('Link deleted successfully!');
      fetchLinks();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <Head>
        <title>TinyLink - URL Shortener</title>
        <meta name="description" content="Simple URL shortener" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      
      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-center mb-8">TinyLink</h1>
          
          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
          
          {success && (
            <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
              {success}
            </div>
          )}
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <LinkForm onSubmit={handleCreateLink} loading={loading} />
            </div>
            
            <div className="lg:col-span-2">
              <LinksTable 
                links={links} 
                onDelete={handleDeleteLink}
                loading={loading}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}