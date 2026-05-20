import React from 'react';
import { Shield, Mail, Phone, Twitter, Instagram, Globe } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{ 
      background: 'var(--color-card)', 
      borderTop: '1px solid var(--border-light)', 
      padding: '4rem 2rem 2rem 2rem',
      marginTop: 'auto'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '3rem' }}>
        
        {/* Brand Section */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Shield color="var(--color-primary)" size={32} />
            <h2 style={{ color: 'var(--color-primary)', margin: 0, fontSize: '1.6rem', letterSpacing: '-0.5px' }}>NAGRIK</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            Empowering citizens with AI-driven civic intelligence. Report issues, track progress, and build a better city together.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Twitter size={20} color="var(--text-secondary)" style={{ cursor: 'pointer' }} />
            <Instagram size={20} color="var(--text-secondary)" style={{ cursor: 'pointer' }} />
            <Globe size={20} color="var(--text-secondary)" style={{ cursor: 'pointer' }} />
          </div>
        </div>

        {/* Links Section */}
        <div>
          <h4 style={{ color: 'var(--color-primary)', marginBottom: '1.5rem', fontWeight: '700' }}>Platform</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: 'var(--text-secondary)', display: 'grid', gap: '0.75rem' }}>
            <li style={{ cursor: 'pointer' }}>Real-time Feed</li>
            <li style={{ cursor: 'pointer' }}>Live Map</li>
            <li style={{ cursor: 'pointer' }}>Admin Command Center</li>
            <li style={{ cursor: 'pointer' }}>Department Portal</li>
          </ul>
        </div>

        {/* Support Section */}
        <div>
          <h4 style={{ color: 'var(--color-primary)', marginBottom: '1.5rem', fontWeight: '700' }}>Support</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: 'var(--text-secondary)', display: 'grid', gap: '0.75rem' }}>
            <li style={{ cursor: 'pointer' }}>Privacy Policy</li>
            <li style={{ cursor: 'pointer' }}>Terms of Service</li>
            <li style={{ cursor: 'pointer' }}>Help Center</li>
            <li style={{ cursor: 'pointer' }}>Open Data Policy</li>
          </ul>
        </div>

        {/* Contact Section */}
        <div>
          <h4 style={{ color: 'var(--color-primary)', marginBottom: '1.5rem', fontWeight: '700' }}>Contact</h4>
          <div style={{ display: 'grid', gap: '1rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Mail size={18} /> support@nagrik.gov.in
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Phone size={18} /> 1800-CIVIC-101
            </div>
          </div>
        </div>

      </div>

      <div style={{ 
        maxWidth: '1200px', 
        margin: '3rem auto 0 auto', 
        paddingTop: '2rem', 
        borderTop: '1px solid var(--border-light)', 
        textAlign: 'center', 
        color: 'var(--text-secondary)',
        fontSize: '0.9rem'
      }}>
        © 2026 NAGRIK Project. Built for National Civic Intelligence.
      </div>
    </footer>
  );
};

export default Footer;
