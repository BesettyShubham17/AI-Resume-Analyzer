import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  Zap, BarChart3, Shield, Sparkles, Target, Brain,
  CheckCircle, Star, ChevronDown, ArrowRight, Users,
  FileText, Award, TrendingUp
} from 'lucide-react';
import Navbar from '../components/Navbar';
import ParticleBackground from '../components/ParticleBackground';
import AnimatedCounter from '../components/AnimatedCounter';
import GlassCard from '../components/GlassCard';

const FadeInSection = ({ children, delay = 0 }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
};

const Landing = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const features = [
    { icon: BarChart3, title: 'ATS Score Analysis', desc: 'Get instant ATS compatibility scores with detailed breakdowns and optimization tips.', color: '#10B981' },
    { icon: Brain, title: 'AI-Powered Insights', desc: 'Advanced AI analyzes your resume content, structure, and impact for maximum results.', color: '#F59E0B' },
    { icon: Target, title: 'Keyword Optimization', desc: 'Identify missing keywords and optimize your resume for specific job descriptions.', color: '#3B82F6' },
    { icon: Sparkles, title: 'Smart Suggestions', desc: 'Get AI-generated improvements for bullet points, action verbs, and overall impact.', color: '#06B6D4' },
    { icon: Shield, title: 'Job Match Analysis', desc: 'Compare your resume against job descriptions to find the perfect match.', color: '#FFB800' },
    { icon: FileText, title: 'Skill Extraction', desc: 'Automatically extract and categorize technical and soft skills from your resume.', color: '#10B981' },
  ];

  const stats = [
    { value: 50000, suffix: '+', label: 'Resumes Analyzed' },
    { value: 95, suffix: '%', label: 'Success Rate' },
    { value: 4.9, suffix: '/5', label: 'User Rating' },
  ];

  const testimonials = [
    { name: 'Sarah Chen', role: 'Software Engineer at Google', text: 'AI Resume Analyzer helped me optimize my resume and land my dream job. The ATS analysis was incredibly accurate.', rating: 5 },
    { name: 'Marcus Johnson', role: 'Product Manager at Meta', text: 'The AI suggestions transformed my resume from average to outstanding. Got 3x more interview callbacks.', rating: 5 },
    { name: 'Priya Patel', role: 'Data Scientist at Netflix', text: 'Best resume tool I have ever used. The skill insights and job matching features are game-changers.', rating: 5 },
  ];

  const pricing = [
    { name: 'Free', price: '$0', period: '/forever', features: ['3 Resume Analyses', 'Basic ATS Score', 'Skill Extraction', 'Email Support'], cta: 'Get Started', popular: false },
    { name: 'Pro', price: '$19', period: '/month', features: ['Unlimited Analyses', 'Advanced AI Insights', 'Job Match Analysis', 'Priority Support', 'Export PDF Reports', 'Resume Templates'], cta: 'Start Free Trial', popular: true },
    { name: 'Enterprise', price: '$49', period: '/month', features: ['Everything in Pro', 'Team Management', 'API Access', 'Custom Integrations', 'Dedicated Account Manager', 'SLA Guarantee'], cta: 'Contact Sales', popular: false },
  ];

  const faqs = [
    { q: 'How does the ATS scoring work?', a: 'Our AI analyzes your resume against 50+ ATS criteria including keyword optimization, formatting, section structure, readability, and content impact to generate a comprehensive score.' },
    { q: 'Is my resume data secure?', a: 'Absolutely. We use enterprise-grade encryption, and your data is never shared with third parties. You can delete your data at any time.' },
    { q: 'Can I use it without an OpenAI key?', a: 'Yes! The app includes a powerful built-in analysis engine that works without any API key. Adding an OpenAI key enhances the analysis with GPT-4 powered insights.' },
    { q: 'What file formats are supported?', a: 'Currently we support PDF format, which is the most commonly accepted format by ATS systems and recruiters.' },
    { q: 'How accurate is the job matching?', a: 'Our job matching algorithm analyzes keyword overlap, skill alignment, and experience relevance to provide accurate compatibility scores with detailed recommendations.' },
  ];

  return (
    <div className="min-h-screen bg-bg-primary relative overflow-hidden">
      <ParticleBackground />

      {/* Gradient Blobs */}
      <div className="blob blob-blue w-[500px] h-[500px] top-[-200px] left-[-100px]" />
      <div className="blob blob-purple w-[400px] h-[400px] top-[20%] right-[-100px]" />
      <div className="blob blob-pink w-[300px] h-[300px] bottom-[30%] left-[20%]" />

      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 sm:pt-40 pb-20 px-4">
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-neon-blue/20 text-sm text-neon-blue mb-8"
          >
            <Sparkles size={14} />
            <span>Powered by Advanced AI</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-4xl sm:text-5xl md:text-7xl font-bold leading-tight mb-6"
          >
            Upgrade Your Resume
            <br />
            <span className="bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink bg-clip-text text-transparent">
              With AI Intelligence
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto mb-10"
          >
            Get instant ATS scores, AI-powered improvements, and land your dream job
            with the most advanced resume analyzer on the planet.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link
              to="/signup"
              className="btn-neon px-8 py-4 text-base font-semibold flex items-center justify-center gap-2 group"
            >
              Analyze Resume
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#features"
              className="btn-outline px-8 py-4 text-base"
            >
              See How It Works
            </a>
          </motion.div>

          {/* Dashboard Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.2 }}
            className="mt-16 max-w-4xl mx-auto"
          >
            <div className="glass-card p-4 gradient-border">
              <div className="bg-bg-secondary rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-xs text-text-muted ml-2">AI Resume Analyzer Dashboard</span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="glass-card p-4">
                    <div className="text-xs text-text-muted mb-2">ATS Score</div>
                    <div className="text-2xl font-bold text-neon-blue">87</div>
                    <div className="h-1.5 bg-white/5 rounded mt-2"><div className="h-full w-[87%] bg-gradient-to-r from-neon-blue to-neon-purple rounded" /></div>
                  </div>
                  <div className="glass-card p-4">
                    <div className="text-xs text-text-muted mb-2">Keywords Found</div>
                    <div className="text-2xl font-bold text-neon-purple">24</div>
                    <div className="h-1.5 bg-white/5 rounded mt-2"><div className="h-full w-[72%] bg-gradient-to-r from-neon-purple to-neon-pink rounded" /></div>
                  </div>
                  <div className="glass-card p-4">
                    <div className="text-xs text-text-muted mb-2">Skills Match</div>
                    <div className="text-2xl font-bold text-neon-green">92%</div>
                    <div className="h-1.5 bg-white/5 rounded mt-2"><div className="h-full w-[92%] bg-gradient-to-r from-neon-green to-neon-blue rounded" /></div>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {['React', 'Node.js', 'TypeScript', 'AWS', 'Docker', 'GraphQL'].map(s => (
                    <span key={s} className="px-3 py-1 rounded-full text-xs glass border border-neon-blue/20 text-neon-blue">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 relative z-10">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, i) => (
            <FadeInSection key={i} delay={i * 0.1}>
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">
                  <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                </div>
                <p className="text-sm text-text-secondary mt-2">{stat.label}</p>
              </div>
            </FadeInSection>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <FadeInSection>
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Powerful Features for{' '}
                <span className="bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">Career Growth</span>
              </h2>
              <p className="text-text-secondary max-w-xl mx-auto">
                Everything you need to create a perfect, ATS-optimized resume that gets you interviews.
              </p>
            </div>
          </FadeInSection>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <FadeInSection key={i} delay={i * 0.1}>
                <GlassCard className="h-full">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: `${f.color}15`, boxShadow: `0 0 20px ${f.color}20` }}
                  >
                    <f.icon size={24} style={{ color: f.color }} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{f.desc}</p>
                </GlassCard>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <FadeInSection>
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Loved by{' '}
                <span className="bg-gradient-to-r from-neon-purple to-neon-pink bg-clip-text text-transparent">Professionals</span>
              </h2>
              <p className="text-text-secondary">See what our users have to say about their experience.</p>
            </div>
          </FadeInSection>

          <div className="grid sm:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <FadeInSection key={i} delay={i * 0.15}>
                <GlassCard className="h-full">
                  <div className="flex gap-1 mb-4">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star key={j} size={16} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-sm text-text-secondary mb-6 leading-relaxed">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center text-sm font-bold">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{t.name}</p>
                      <p className="text-xs text-text-muted">{t.role}</p>
                    </div>
                  </div>
                </GlassCard>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>



      {/* FAQ */}
      <section id="faq" className="py-20 px-4 relative z-10">
        <div className="max-w-3xl mx-auto">
          <FadeInSection>
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Frequently Asked{' '}
                <span className="bg-gradient-to-r from-neon-pink to-neon-purple bg-clip-text text-transparent">Questions</span>
              </h2>
            </div>
          </FadeInSection>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <FadeInSection key={i} delay={i * 0.1}>
                <div className="glass-card overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-5 text-left"
                  >
                    <span className="font-medium text-sm sm:text-base">{faq.q}</span>
                    <ChevronDown
                      size={18}
                      className={`text-text-muted transition-transform flex-shrink-0 ml-4 ${openFaq === i ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <motion.div
                    initial={false}
                    animate={{ height: openFaq === i ? 'auto' : 0, opacity: openFaq === i ? 1 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-sm text-text-secondary leading-relaxed">{faq.a}</p>
                  </motion.div>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 relative z-10">
        <FadeInSection>
          <div className="max-w-3xl mx-auto text-center glass-card p-12 gradient-border">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Transform Your Resume?</h2>
            <p className="text-text-secondary mb-8">Join thousands of professionals who have already upgraded their careers.</p>
            <Link to="/signup" className="btn-neon px-10 py-4 text-base inline-flex items-center gap-2">
              Get Started Free <ArrowRight size={18} />
            </Link>
          </div>
        </FadeInSection>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-4 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Zap size={20} className="text-neon-blue" />
            <span className="font-bold bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">AI Resume Analyzer</span>
          </div>
          <p className="text-sm text-text-muted">&copy; Shubham Besetty AI Resume Analyzer. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="text-sm text-text-muted hover:text-neon-blue transition-colors">Privacy</a>
            <a href="#" className="text-sm text-text-muted hover:text-neon-blue transition-colors">Terms</a>
            <a href="#" className="text-sm text-text-muted hover:text-neon-blue transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
