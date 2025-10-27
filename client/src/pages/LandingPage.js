import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const LandingPage = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className={`landing-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-container">
          <div className="nav-logo">
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M30 20 L50 10 L70 20 L70 50 Q70 75 50 85 Q30 75 30 50 Z" fill="#17a2b8"/>
              <ellipse cx="50" cy="35" rx="12" ry="15" fill="white"/>
              <path d="M45 30 Q50 25 55 30 M45 32 Q50 28 55 32 M45 34 Q50 31 55 34" stroke="#17a2b8" strokeWidth="1.5"/>
            </svg>
            <span>MedPrint</span>
          </div>
          
          <div className="nav-links">
            <button onClick={() => scrollToSection('home')}>Home</button>
            <button onClick={() => scrollToSection('features')}>Features</button>
            <button onClick={() => scrollToSection('how-it-works')}>How It Works</button>
            <button onClick={() => scrollToSection('about')}>About</button>
            <button onClick={() => scrollToSection('contact')}>Contact</button>
          </div>

          <div className="nav-buttons">
            <Link to="/login" className="btn-nav-login">Login</Link>
            <Link to="/signup" className="btn-nav-signup">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="hero-section">
        <div className="hero-content">
          <div className="hero-text fade-in-up">
            <h1>Revolutionary Healthcare with <span className="gradient-text">Fingerprint Technology</span></h1>
            <p className="hero-subtitle">
              Secure, Fast, and Intelligent Medical Record Management System powered by AI
            </p>
            <div className="hero-buttons">
              <Link to="/signup" className="btn-hero-primary">
                Start Free Trial
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </Link>
              <button onClick={() => scrollToSection('how-it-works')} className="btn-hero-secondary">
                Watch Demo
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </button>
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-number">10K+</span>
                <span className="stat-label">Patients</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">99.9%</span>
                <span className="stat-label">Accuracy</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">50+</span>
                <span className="stat-label">Hospitals</span>
              </div>
            </div>
          </div>

          <div className="hero-image fade-in-right">
            <div className="floating-card card-1">
              <div className="card-icon">🏥</div>
              <div className="card-text">
                <strong>Instant Access</strong>
                <p>Touch & Go</p>
              </div>
            </div>
            <div className="floating-card card-2">
              <div className="card-icon">🤖</div>
              <div className="card-text">
                <strong>AI Powered</strong>
                <p>Smart Diagnosis</p>
              </div>
            </div>
            <div className="floating-card card-3">
              <div className="card-icon">🔒</div>
              <div className="card-text">
                <strong>100% Secure</strong>
                <p>Encrypted Data</p>
              </div>
            </div>
            
            {/* Fingerprint Illustration */}
            <div className="hero-fingerprint">
              <svg viewBox="0 0 300 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                <ellipse cx="150" cy="200" rx="100" ry="150" fill="url(#fingerprint-gradient)" opacity="0.1"/>
                <path d="M150 80 Q100 120 100 200 Q100 280 150 320" stroke="#17a2b8" strokeWidth="3" opacity="0.6"/>
                <path d="M150 80 Q200 120 200 200 Q200 280 150 320" stroke="#17a2b8" strokeWidth="3" opacity="0.6"/>
                <path d="M120 150 Q120 200 140 240" stroke="#17a2b8" strokeWidth="2" opacity="0.5"/>
                <path d="M180 150 Q180 200 160 240" stroke="#17a2b8" strokeWidth="2" opacity="0.5"/>
                <circle cx="150" cy="200" r="80" stroke="#17a2b8" strokeWidth="2" opacity="0.4" fill="none"/>
                <circle cx="150" cy="200" r="60" stroke="#17a2b8" strokeWidth="2" opacity="0.4" fill="none"/>
                <circle cx="150" cy="200" r="40" stroke="#17a2b8" strokeWidth="2" opacity="0.4" fill="none"/>
                <defs>
                  <linearGradient id="fingerprint-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#17a2b8"/>
                    <stop offset="100%" stopColor="#20c997"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="scroll-indicator" onClick={() => scrollToSection('features')}>
          <span>Scroll Down</span>
          <div className="mouse">
            <div className="wheel"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="section-header fade-in-up">
          <span className="section-tag">FEATURES</span>
          <h2>Everything You Need in One Platform</h2>
          <p>Powerful features designed for modern healthcare</p>
        </div>

        <div className="features-grid">
          <div className="feature-card fade-in-up" style={{animationDelay: '0.1s'}}>
            <div className="feature-icon">👆</div>
            <h3>Fingerprint Authentication</h3>
            <p>Secure patient identification using advanced biometric technology</p>
          </div>

          <div className="feature-card fade-in-up" style={{animationDelay: '0.2s'}}>
            <div className="feature-icon">🤖</div>
            <h3>AI Health Risk Assessment</h3>
            <p>Intelligent risk prediction with personalized recommendations</p>
          </div>

          <div className="feature-card fade-in-up" style={{animationDelay: '0.3s'}}>
            <div className="feature-icon">💊</div>
            <h3>Drug Interaction Checker</h3>
            <p>Automatic warnings for dangerous medication combinations</p>
          </div>

          <div className="feature-card fade-in-up" style={{animationDelay: '0.4s'}}>
            <div className="feature-icon">📄</div>
            <h3>PDF Export</h3>
            <p>Professional medical records with one click download</p>
          </div>

          <div className="feature-card fade-in-up" style={{animationDelay: '0.5s'}}>
            <div className="feature-icon">🔍</div>
            <h3>Smart Search</h3>
            <p>Find patients instantly by name or phone number</p>
          </div>

          <div className="feature-card fade-in-up" style={{animationDelay: '0.6s'}}>
            <div className="feature-icon">🔒</div>
            <h3>Enterprise Security</h3>
            <p>Military-grade encryption and secure data storage</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="how-it-works-section">
        <div className="section-header fade-in-up">
          <span className="section-tag">HOW IT WORKS</span>
          <h2>Simple 3-Step Process</h2>
          <p>Get started in minutes</p>
        </div>

        <div className="steps-container">
          <div className="step-item fade-in-left">
            <div className="step-number">01</div>
            <div className="step-content">
              <h3>Scan Fingerprint</h3>
              <p>Upload or capture patient's fingerprint using our secure system</p>
              <div className="step-icon">👆📸</div>
            </div>
          </div>

          <div className="step-arrow">→</div>

          <div className="step-item fade-in-up">
            <div className="step-number">02</div>
            <div className="step-content">
              <h3>Instant Match</h3>
              <p>AI matches fingerprint with existing records in milliseconds</p>
              <div className="step-icon">⚡🔍</div>
            </div>
          </div>

          <div className="step-arrow">→</div>

          <div className="step-item fade-in-right">
            <div className="step-number">03</div>
            <div className="step-content">
              <h3>Access Records</h3>
              <p>View complete medical history with AI-powered insights</p>
              <div className="step-icon">📋✨</div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about-section">
        <div className="about-container">
          <div className="about-content fade-in-left">
            <span className="section-tag">ABOUT US</span>
            <h2>Revolutionizing Healthcare Access</h2>
            <p className="about-text">
              MedPrint is a cutting-edge medical records management system that combines 
              biometric authentication with artificial intelligence to provide instant, 
              secure access to patient information.
            </p>
            <p className="about-text">
              Founded by healthcare professionals and technology experts, we're on a 
              mission to eliminate paperwork, reduce errors, and save lives through 
              innovative technology.
            </p>

            <div className="about-achievements">
              <div className="achievement">
                <span className="achievement-number">5+</span>
                <span className="achievement-label">Years Experience</span>
              </div>
              <div className="achievement">
                <span className="achievement-number">24/7</span>
                <span className="achievement-label">Support</span>
              </div>
              <div className="achievement">
                <span className="achievement-number">ISO</span>
                <span className="achievement-label">Certified</span>
              </div>
            </div>
          </div>

          <div className="about-image fade-in-right">
            <div className="about-card">
              <div className="card-badge">AI Powered</div>
              <div className="card-body">
                <h4>🤖 Intelligent System</h4>
                <ul>
                  <li>✓ Risk Assessment</li>
                  <li>✓ Drug Interaction Detection</li>
                  <li>✓ Diagnosis Suggestions</li>
                  <li>✓ Predictive Analytics</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="contact-section">
        <div className="section-header fade-in-up">
          <span className="section-tag">CONTACT US</span>
          <h2>Get In Touch</h2>
          <p>We'd love to hear from you</p>
        </div>

        <div className="contact-container">
          <div className="contact-info fade-in-left">
            <div className="contact-item">
              <div className="contact-icon">📧</div>
              <div>
                <h4>Email</h4>
                <p>support@medprint.com</p>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon">📞</div>
              <div>
                <h4>Phone</h4>
                <p>+1 (555) 123-4567</p>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon">📍</div>
              <div>
                <h4>Address</h4>
                <p>123 Healthcare Ave, Medical District</p>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon">⏰</div>
              <div>
                <h4>Hours</h4>
                <p>24/7 Support Available</p>
              </div>
            </div>
          </div>

          <div className="contact-form fade-in-right">
            <form onSubmit={(e) => { e.preventDefault(); alert('Thank you! We will contact you soon.'); }}>
              <input type="text" placeholder="Your Name" required />
              <input type="email" placeholder="Your Email" required />
              <input type="text" placeholder="Subject" required />
              <textarea placeholder="Your Message" rows="5" required></textarea>
              <button type="submit" className="btn-submit">Send Message</button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-column">
            <div className="footer-logo">
              <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M30 20 L50 10 L70 20 L70 50 Q70 75 50 85 Q30 75 30 50 Z" fill="#17a2b8"/>
                <ellipse cx="50" cy="35" rx="12" ry="15" fill="white"/>
              </svg>
              <span>MedPrint</span>
            </div>
            <p>Revolutionary healthcare management with biometric technology.</p>
          </div>

          <div className="footer-column">
            <h4>Product</h4>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
          </div>

          <div className="footer-column">
            <h4>Company</h4>
            <a href="#about">About Us</a>
            <a href="#contact">Contact</a>
            <button onClick={() => alert('Coming soon')}>Privacy Policy</button>
            <button onClick={() => alert('Coming soon')}>Terms of Service</button>
          </div>

          <div className="footer-column">
            <h4>Connect</h4>
            <button onClick={() => alert('Coming soon')}>Twitter</button>
            <button onClick={() => alert('Coming soon')}>LinkedIn</button>
            <button onClick={() => alert('Coming soon')}>Facebook</button>
            <button onClick={() => alert('Coming soon')}>Instagram</button>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2025 MedPrint. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
