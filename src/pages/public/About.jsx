import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Shield, CheckCircle2, Award, Users, BookOpen, Landmark, Sparkles, MapPin, ArrowRight, Compass } from 'lucide-react';
import SectionEditBadge from '../../components/SectionEditBadge';
import api from '../../services/api';

export default function About() {
  const [settings, setSettings] = useState({
    about_tibetan_eyebrow: '༄༅། །དྲོ་བདུལ་ཕན་བདེ་གླིང་དགོན་པའི་ལོ་རྒྱུས། • Gelephu Mindfulness City, Bhutan',
    about_page_title: 'About Drodul Phendey Ling Foundation',
    about_page_subtitle: 'Drodul Phendey Ling Foundation is a Buddhist charitable and spiritual organisation established in Bhutan, dedicated to preserving Buddhist philosophy, supporting the monastic community, and building the 37-metre Great Stupa in Gelephu Mindfulness City.',
    about_pillar_1_title: 'Our Vision',
    about_pillar_1_desc: 'To preserve the precious teachings of the Buddha and inspire a world founded on wisdom, compassion, peace and harmony.',
    about_pillar_2_title: 'Shedra and Buddhist Education',
    about_pillar_2_desc: 'Through the Shedra and monastic learning activities, Drodul Phendey Ling supports the study of Buddhist philosophy, scriptures, traditional teachings, and spiritual practice.',
    about_pillar_3_title: 'The Great Stupa (37 Metres High)',
    about_pillar_3_desc: 'Located in Gelephu Mindfulness City, Bhutan, the Great Stupa stands 37 metres high—a lasting monument of peace, compassion, and enlightened wisdom.',
    about_leader_pill: 'Foundation Leadership',
    about_leader_heading: 'Spiritual Protector & Chairman',
    about_leader_name: 'Khenpo Yonten Phuntsho Rinpoche',
    about_leader_title: 'Chairman of Drodul Phendey Ling Foundation',
    about_leader_bio: 'Under his leadership, the Foundation continues to advance its spiritual vision through Buddhist education, religious activities and the development of meaningful projects. Guided by Spiritual Protector Ven. Lama Tshewang Dorje Rinpoche, Secretary Lopon. Dorje Nima, Treasurer Lopon. Karma, and Project Engineer Mr. Jamyang.',
    about_leader_blessing: 'May the precious teachings of the Buddha flourish throughout the world. May all sentient beings be free from suffering and its causes. May peace, happiness and harmony prevail everywhere.',
    about_leader_image: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80',
    about_leader_cta_text: 'Connect With Foundation',
    about_leader_cta_link: '/contact',
    about_prophecy_title: 'The Prophecy of H.E. Polo Khen Rinpoche',
    about_prophecy_body: 'H.E. Polo Khen Rinpoche Thupten Kunga Gyaltsen (c. 1896–1970) foresaw the Dudul Stupa in Gelephu, southern Bhutan—associated with purifying obstacles and bringing peace, happiness and harmony to Bhutan and the world. Passed down through the late Khenpo Karpo (1934–2017) to Ven. Lama Tshewang Dorje Rinpoche, this prophecy forms the spiritual inspiration behind the Great Stupa Project in Gelephu Mindfulness City, Bhutan.',
    about_prophecy_image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80',
    about_leadership_team_json: '',
    about_statutory_badge: 'Official Accreditation',
    about_statutory_title: 'Statutory Trust & Accountability',
    about_statutory_desc: 'Drodul Phendey Ling Foundation operates in strict accordance with the Religious Organizations Act of the Kingdom of Bhutan. Our accounts are audited annually by certified independent chartered accountants and submitted to statutory regulatory authorities.'
  });

  const openLiveEditor = (sec = 'about-header') => {
    window.dispatchEvent(new CustomEvent('ngo:open-live-editor', { detail: { section: sec } }));
  };

  useEffect(() => {
    api.get('/settings').then((res) => {
      if (res.data?.success && res.data.data) {
        setSettings((prev) => ({ ...prev, ...res.data.data }));
      }
    }).catch(() => {});

    const handleUpdate = (e) => {
      if (e.detail?.settings) {
        setSettings((prev) => ({ ...prev, ...e.detail.settings }));
      }
    };
    window.addEventListener('ngo:settings-updated', handleUpdate);
    return () => window.removeEventListener('ngo:settings-updated', handleUpdate);
  }, []);

  return (
    <div className="py-10 sm:py-16 px-3 xs:px-4 sm:px-8 space-y-12 sm:space-y-20 relative z-10 max-w-7xl mx-auto">
      {/* 1. Header Banner */}
      <div data-ngo-section="about-header" className="max-w-4xl mx-auto text-center space-y-3 sm:space-y-4 animate-fade-in-up relative">
        <SectionEditBadge
          sectionKey="about-header"
          sectionLabel="Edit About Header"
          onQuickEdit={openLiveEditor}
          position="top-0 right-0 sm:right-6"
        />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glow-pill-gold text-xs font-bold animate-float">
          <span className="font-tibetan text-sm sm:text-base truncate">
            {settings.about_tibetan_eyebrow || '༄༅། །དྲོ་བདུལ་ཕན་བདེ་གླིང་དགོན་པའི་ལོ་རྒྱུས། • Sacred Monastic Heritage'}
          </span>
        </div>

        <h1 className="font-serif-brand font-extrabold text-2xl xs:text-3xl sm:text-5xl text-[#0F172A] leading-tight break-words">
          {settings.about_page_title || 'About Drodul Phendey Ling Foundation'}
        </h1>

        <p className="text-xs sm:text-base text-gray-600 leading-relaxed max-w-2xl mx-auto font-light">
          {settings.about_page_subtitle || 'Established in the tranquil Himalayan foothills of Gelephu, Sarpang Dzongkhag, Bhutan, to nurture authentic Buddha Dharma, train monk scholars, and build the historic 108ft Great Druk Wangyel Peace Stupa.'}
        </p>
      </div>

      {/* 2. Core Pillars (Luxury Glass Cards) */}
      <div data-ngo-section="pillars" className="relative">
        <SectionEditBadge
          sectionKey="about-pillars"
          sectionLabel="Edit Core Pillars"
          onQuickEdit={openLiveEditor}
          position="top-0 right-4"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-luxury-card p-8 rounded-3xl space-y-4 border-t-4 border-t-rose-500">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-700 flex items-center justify-center p-3 shadow-sm">
              <Award className="w-7 h-7" />
            </div>
            <h3 className="font-serif-brand font-bold text-xl text-[#0F172A]">
              {settings.about_pillar_1_title || 'Sacred Lineage & Vision'}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-light">
              {settings.about_pillar_1_desc || 'Rooted in authentic Vajrayana and Mahayana traditions, our mission is to cultivate universal compassion, wisdom, and an enlightened sanctuary where monastic and lay practitioners realize inner peace.'}
            </p>
          </div>

          <div className="glass-luxury-card p-8 rounded-3xl space-y-4 border-t-4 border-t-blue-500">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/15 border border-blue-500/30 text-blue-700 flex items-center justify-center p-3 shadow-sm">
              <BookOpen className="w-7 h-7" />
            </div>
            <h3 className="font-serif-brand font-bold text-xl text-[#0F172A]">
              {settings.about_pillar_2_title || 'Shedra Monastic University'}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-light">
              {settings.about_pillar_2_desc || 'Providing 350+ enrolled monks with full residential scholarships, classical Tibetan linguistics, Abhidharma, Madhyamaka philosophy, debate epistemics, and contemplative solitary retreats.'}
            </p>
          </div>

          <div className="glass-luxury-card p-8 rounded-3xl space-y-4 border-t-4 border-t-amber-500">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-700 flex items-center justify-center p-3 shadow-sm">
              <Landmark className="w-7 h-7" />
            </div>
            <h3 className="font-serif-brand font-bold text-xl text-[#0F172A]">
              {settings.about_pillar_3_title || 'Great Peace Stupa'}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-light">
              {settings.about_pillar_3_desc || 'The monumental 108-foot Great Druk Wangyel Peace Stupa serves as a beacon of harmony, housing sacred relic chambers, 108 stone-carved prayer wheels, and pacifying discord for all beings.'}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Leadership & Spiritual Lineage (Frosted Glass Panel) */}
      <div data-ngo-section="leadership" className="glass-luxury-card rounded-3xl p-8 sm:p-14 border border-gray-200/80 shadow-2xl space-y-8 max-w-5xl mx-auto relative">
        <SectionEditBadge
          sectionKey="leadership"
          sectionLabel="Edit Spiritual Leadership"
          onQuickEdit={openLiveEditor}
          position="top-4 right-6"
        />

        <div className="text-center space-y-1.5">
          <span className="glow-pill-gold px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            {settings.about_leader_pill || 'Monastic Leadership'}
          </span>
          <h2 className="font-serif-brand font-bold text-2xl sm:text-3xl text-[#0F172A]">
            {settings.about_leader_heading || 'Venerable Spiritual Guidance'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 items-center">
          <div className="sm:col-span-5 rounded-2xl overflow-hidden border-2 border-[#D4AF37] max-h-80 shadow-xl group">
            <img
              src={settings.about_leader_image || 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80'}
              alt={settings.about_leader_name || 'Abbot'}
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80'; }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          </div>

          <div className="sm:col-span-7 space-y-4">
            <div>
              <h3 className="font-serif-brand font-bold text-2xl text-[#0F172A]">
                {settings.about_leader_name || 'Khenpo Tashi Dorji'}
              </h3>
              <p className="text-xs font-bold text-amber-700 uppercase tracking-widest mt-1">
                {settings.about_leader_title || 'Abbot & Principal of Shedra Academy'}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-light">
              {settings.about_leader_bio || 'Having completed nine years of rigorous Shedra curriculum and traditional solitary mountain retreat, Khenpo Rinpoche oversees the monastic training, sacred stupa construction, and philanthropic welfare programs in Gelephu, Bhutan.'}
            </p>

            <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 font-light space-y-1">
              <p className="font-semibold text-amber-950">Lineage Blessing:</p>
              <p className="italic font-serif">
                "{settings.about_leader_blessing || 'May every stone carved for this Stupa, every mantra chanted in this Shedra, bring peace to a troubled world.'}"
              </p>
            </div>

            <div className="pt-2 flex items-center gap-4">
              <Link
                to={settings.about_leader_cta_link || '/contact'}
                className="monastic-gold-btn px-6 py-3 rounded-full font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md"
              >
                <span>{settings.about_leader_cta_text || 'Connect With Foundation'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#070A12]" />
              </Link>
            </div>
          </div>
        </div>

        {/* Foundation Leadership Directory (Photo Cards) */}
        {(() => {
          const defaultTeam = [
            { role: 'Chairman', name: 'Khenpo Yonten Phuntsho Rinpoche', photo: '' },
            { role: 'Secretary', name: 'Lopon. Dorje Nima', photo: '' },
            { role: 'Treasurer', name: 'Lopon. Karma', photo: '' },
            { role: 'Project Engineer', name: 'Mr. Jamyang', photo: '' }
          ];
          let team = defaultTeam;
          if (settings.about_leadership_team_json) {
            try {
              const parsed = JSON.parse(settings.about_leadership_team_json);
              if (Array.isArray(parsed) && parsed.length > 0) team = parsed;
            } catch (_) {}
          }
          return (
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 pt-5 border-t border-gray-200/70">
              {team.map((member, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl overflow-hidden bg-white border border-[#D4AF37]/25 shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div className="h-44 sm:h-48 w-full bg-gradient-to-br from-[#FAF5F0] to-[#F3E7D3] relative overflow-hidden flex items-center justify-center">
                    {member.photo ? (
                      <img
                        src={member.photo}
                        alt={member.name}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-[#721C24]/40 space-y-1">
                        <div className="w-14 h-14 rounded-full bg-white/80 border border-[#D4AF37]/40 flex items-center justify-center text-2xl text-[#D4AF37] shadow-inner">
                          ☸
                        </div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-800/60">
                          {member.role}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-3.5 text-center space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">{member.role}</p>
                    <p className="font-bold text-xs sm:text-sm text-[#0F172A] leading-snug">{member.name}</p>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
      </div>

      {/* 3.5 The Prophecy of H.E. Polo Khen Rinpoche */}
      <div className="glass-luxury-card rounded-3xl p-6 sm:p-10 border border-[#D4AF37]/30 shadow-xl max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="md:col-span-5">
            <div className="rounded-2xl overflow-hidden border-2 border-[#D4AF37]/50 shadow-lg bg-[#0F172A] aspect-[4/3]">
              <img
                src={settings.about_prophecy_image || 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80'}
                alt={settings.about_prophecy_title || 'The Prophecy of H.E. Polo Khen Rinpoche'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="md:col-span-7 space-y-3">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-amber-700 flex-shrink-0" />
              <h2 className="font-serif-brand font-bold text-xl sm:text-2xl text-[#0F172A]">
                {settings.about_prophecy_title || 'The Prophecy of H.E. Polo Khen Rinpoche'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-light">
              {settings.about_prophecy_body || 'H.E. Polo Khen Rinpoche Thupten Kunga Gyaltsen (c. 1896–1970) foresaw the Dudul Stupa in Gelephu, southern Bhutan—associated with purifying obstacles and bringing peace, happiness and harmony to Bhutan and the world. Passed down through the late Khenpo Karpo (1934–2017) to Ven. Lama Tshewang Dorje Rinpoche, this prophecy forms the spiritual inspiration behind the Great Stupa Project in Gelephu Mindfulness City, Bhutan.'}
            </p>
          </div>
        </div>
      </div>

      {/* 4. Statutory Recognition & Bhutan Government Registration */}
      <div data-ngo-section="statutory" className="bg-[#070A12] text-white rounded-3xl p-8 sm:p-12 border border-[#D4AF37]/30 shadow-2xl relative">
        <SectionEditBadge
          sectionKey="statutory"
          sectionLabel="Edit Accreditation"
          onQuickEdit={openLiveEditor}
          position="top-4 right-6"
        />
        <div className="max-w-4xl mx-auto space-y-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-bold">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>{settings.about_statutory_badge || 'Official Accreditation'}</span>
          </div>

          <h2 className="font-serif-brand font-extrabold text-2xl sm:text-3xl">
            {settings.about_statutory_title || 'Statutory Trust & Accountability'}
          </h2>

          <p className="text-xs sm:text-sm text-gray-300 max-w-2xl mx-auto font-light leading-relaxed">
            {settings.about_statutory_desc || 'Drodul Phendey Ling Foundation operates in strict accordance with the Religious Organizations Act of the Kingdom of Bhutan. Our accounts are audited annually by certified independent chartered accountants and submitted to statutory regulatory authorities.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-[#D4AF37] font-bold">ROB Registered</p>
              <p className="text-gray-400 text-[11px] mt-1">
                {settings.tax_exempt_reg ? `Reg: ${settings.tax_exempt_reg}` : 'Accredited by the Commission for Religious Organizations of Bhutan'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-[#D4AF37] font-bold">80G Tax-Deductible</p>
              <p className="text-gray-400 text-[11px] mt-1">
                {settings.tax_80g_order_no ? `Order: ${settings.tax_80g_order_no}` : '100% tax exemption eligible for devotees and corporate sponsors'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-[#D4AF37] font-bold">Independent Audit</p>
              <p className="text-gray-400 text-[11px] mt-1">Statutory audited accounts published annually for donor transparency</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
