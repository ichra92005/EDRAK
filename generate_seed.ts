import fs from 'fs';

const coursesData = [
  // Primary
  { id: 'course-primary-ar', title_ar: 'لغة عربية - ابتدائي', title_fr: 'Arabe - Primaire', section: 'support_lessons', sub: 'primary', subj: 'arabic', price: 2000, thumb: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-primary-math', title_ar: 'رياضيات - ابتدائي', title_fr: 'Mathématiques - Primaire', section: 'support_lessons', sub: 'primary', subj: 'math', price: 2500, thumb: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-primary-en', title_ar: 'إنجليزية - ابتدائي', title_fr: 'Anglais - Primaire', section: 'support_lessons', sub: 'primary', subj: 'english', price: 2500, thumb: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=400' },
  
  // Middle
  { id: 'course-middle-math', title_ar: 'رياضيات - متوسط', title_fr: 'Mathématiques - Moyen', section: 'support_lessons', sub: 'middle', subj: 'math', price: 3000, thumb: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-middle-physics', title_ar: 'فيزياء - متوسط', title_fr: 'Physique - Moyen', section: 'support_lessons', sub: 'middle', subj: 'physics', price: 3000, thumb: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-middle-science', title_ar: 'علوم - متوسط', title_fr: 'Sciences - Moyen', section: 'support_lessons', sub: 'middle', subj: 'sciences', price: 3000, thumb: 'https://images.unsplash.com/photo-1530210120071-aa1d23570a31?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-middle-fr', title_ar: 'فرنسية - متوسط', title_fr: 'Français - Moyen', section: 'support_lessons', sub: 'middle', subj: 'french', price: 2500, thumb: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-middle-en', title_ar: 'إنجليزية - متوسط', title_fr: 'Anglais - Moyen', section: 'support_lessons', sub: 'middle', subj: 'english', price: 2500, thumb: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=400' },
  
  // Secondary
  { id: 'course-secondary-business', title_ar: 'تسيير واقتصاد - ثانوي', title_fr: 'Gestion et Economie - Lycée', section: 'support_lessons', sub: 'secondary', subj: 'business', price: 4000, thumb: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-secondary-engineering', title_ar: 'هندسة - ثانوي', title_fr: 'Ingénierie - Lycée', section: 'support_lessons', sub: 'secondary', subj: 'engineering', price: 4500, thumb: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-secondary-math', title_ar: 'رياضيات - ثانوي', title_fr: 'Mathématiques - Lycée', section: 'support_lessons', sub: 'secondary', subj: 'math', price: 4000, thumb: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-secondary-physics', title_ar: 'فيزياء - ثانوي', title_fr: 'Physique - Lycée', section: 'support_lessons', sub: 'secondary', subj: 'physics', price: 4000, thumb: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-secondary-science', title_ar: 'علوم - ثانوي', title_fr: 'Sciences Naturelles - Lycée', section: 'support_lessons', sub: 'secondary', subj: 'sciences', price: 4000, thumb: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-secondary-fr', title_ar: 'فرنسية - ثانوي', title_fr: 'Français - Lycée', section: 'support_lessons', sub: 'secondary', subj: 'french', price: 3500, thumb: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-secondary-en', title_ar: 'إنجليزية - ثانوي', title_fr: 'Anglais - Lycée', section: 'support_lessons', sub: 'secondary', subj: 'english', price: 3500, thumb: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=400' },

  // Languages
  { id: 'course-lang-fr', title_ar: 'فرنسية تواصلية', title_fr: 'Français Communicatif', section: 'languages', sub: 'french', subj: 'french', price: 5000, thumb: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-lang-en', title_ar: 'إنجليزية تواصلية', title_fr: 'Anglais Communicatif', section: 'languages', sub: 'english', subj: 'english', price: 5000, thumb: 'https://images.unsplash.com/photo-1513635269975-59663e0ca1ad?auto=format&fit=crop&q=80&w=400' },

  // Specialized
  { id: 'course-spec-pharmacy', title_ar: 'دورة بائع صيدلي', title_fr: 'Assistant en Pharmacie', section: 'specialized', sub: 'pharmacy', subj: 'pharmacy', price: 12000, thumb: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-spec-firstaid', title_ar: 'إسعافات أولية', title_fr: 'Premiers Secours', section: 'specialized', sub: 'first_aid', subj: 'first_aid', price: 8000, thumb: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&q=80&w=400' },

  // Self Development
  { id: 'course-self-time', title_ar: 'تنظيم الوقت', title_fr: 'Gestion du Temps', section: 'self_development', sub: 'time_management', subj: 'self_development', price: 3000, thumb: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-self-confidence', title_ar: 'الثقة بالنفس', title_fr: 'Confiance en Soi', section: 'self_development', sub: 'confidence', subj: 'self_development', price: 3000, thumb: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=400' },
  { id: 'course-self-speaking', title_ar: 'مهارات التحدث والإلقاء', title_fr: 'Prise de Parole en Public', section: 'self_development', sub: 'public_speaking', subj: 'self_development', price: 4000, thumb: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&q=80&w=400' }
];

let seedContent = fs.readFileSync('seed.ts', 'utf8');

const replacement = `
  const courses = [
${coursesData.map(c => `    {
      id: '${c.id}',
      title_ar: '${c.title_ar}',
      title_fr: '${c.title_fr}',
      section_type: '${c.section}',
      sub_section: '${c.sub}',
      subject: '${c.subj}',
      description_ar: '${c.title_ar} - تفاصيل الدورة',
      description_fr: '${c.title_fr} - Détails du cours',
      thumbnail: '${c.thumb}',
      price: ${c.price},
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    }`).join(',\n')}
  ];
`;

seedContent = seedContent.replace(/const courses = \[[\s\S]*?\];\n/, replacement + '\n');
fs.writeFileSync('seed.ts', seedContent);
console.log('seed.ts updated with all courses!');
