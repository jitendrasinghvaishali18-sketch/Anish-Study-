import { Course, Lesson, Note, Quiz, SiteSettings } from '../types/study';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'Anish Study',
  tagline: 'Class 9 to UPSC | ITI All Trades',
  welcomeHindi: 'नमस्ते! Anish Study में आपका स्वागत है। यहाँ कक्षा 9 से UPSC और ITI के सभी ट्रेड की पढ़ाई करें।',
  ownerName: 'Anish Kumar',
  ownerTitle: 'Founder & Lead Mentor · Class 9–12, UPSC & ITI All Trades',
  ownerBio:
    'Building strong fundamentals from NCERT Class 9–12 to UPSC Civil Services and practical NCVT ITI Trade mastery with clear Hindi & English instruction.',
  ownerPhotoUrl: '',
  announcement: 'Academic Session 2026–27 · Class 9–12 NCERT, UPSC GS & ITI CBT Practice Live',
};

export const DEFAULT_COURSES: Course[] = [
  {
    id: 'course_class9_foundation',
    title: 'Class 9 NCERT Complete Foundation (Maths & Science)',
    category: 'class-9',
    subjectGroup: 'Mathematics, Science & Social Studies',
    tradeOrClassCode: 'CLASS-09',
    language: 'Hindi & English',
    description:
      'Step-by-step NCERT Class 9 coverage of Number Systems, Motion, Force, Matter, Gravitation, and Democratic Politics with solved examples and chapter tests.',
    instructorName: 'Anish Sir',
    isPublished: true,
    orderIndex: 1,
  },
  {
    id: 'course_class10_board',
    title: 'Class 10 Board Masterclass (100% NCERT + PYQs)',
    category: 'class-10',
    subjectGroup: 'Maths, Science, SST, Hindi & English',
    tradeOrClassCode: 'CLASS-10',
    language: 'Hindi & English',
    description:
      'High-scoring Class 10 board preparation covering Trigonometry, Quadratic Equations, Chemical Reactions, Electricity, Nationalism in India, and past 10-year papers.',
    instructorName: 'Anish Sir',
    isPublished: true,
    orderIndex: 2,
  },
  {
    id: 'course_class11_science',
    title: 'Class 11 Science & Humanities Core Batch',
    category: 'class-11',
    subjectGroup: 'Physics, Chemistry, Maths & Polity',
    tradeOrClassCode: 'CLASS-11',
    language: 'Hindi & English',
    description:
      'Conceptual depth for Class 11 covering Kinematics, Laws of Motion, Atomic Structure, Sets & Functions, and Indian Constitution at Work.',
    instructorName: 'Anish Sir',
    isPublished: true,
    orderIndex: 3,
  },
  {
    id: 'course_class12_board',
    title: 'Class 12 Board + CUET Integrated Program',
    category: 'class-12',
    subjectGroup: 'Physics, Chemistry, Maths, History & Polity',
    tradeOrClassCode: 'CLASS-12',
    language: 'Hindi & English',
    description:
      'Complete Class 12 syllabus with Electrostatics, Calculus, Electrochemistry, Contemporary World Politics, and board answer-writing templates.',
    instructorName: 'Anish Sir',
    isPublished: true,
    orderIndex: 4,
  },
  {
    id: 'course_upsc_gs',
    title: 'UPSC CSE Prelims & Mains General Studies (GS I–IV)',
    category: 'upsc',
    subjectGroup: 'Polity, History, Geography, Economy & CSAT',
    tradeOrClassCode: 'UPSC-CSE',
    language: 'Hindi & English',
    description:
      'Structured UPSC preparation integrating NCERT base (6–12), Indian Polity, Modern History, Economy, Environment, Ethics case studies, and Prelims MCQ drills.',
    instructorName: 'Anish Sir',
    isPublished: true,
    orderIndex: 5,
  },
  {
    id: 'course_iti_electrician',
    title: 'ITI Electrician Trade (NCVT Theory + Practical + CBT)',
    category: 'iti-trade',
    subjectGroup: 'Trade Theory, Workshop Calculation & ED',
    tradeOrClassCode: 'ITI-ELEC',
    language: 'Hindi & English',
    description:
      'Complete 2-year ITI Electrician trade syllabus: Ohm’s Law, DC/AC Circuits, Transformers, Induction Motors, Domestic Wiring, Earthing, and NIMI CBT mock tests.',
    instructorName: 'Anish Sir',
    isPublished: true,
    orderIndex: 6,
  },
  {
    id: 'course_iti_fitter',
    title: 'ITI Fitter Trade (Measurement, Bench Work & Machining)',
    category: 'iti-trade',
    subjectGroup: 'Fitter Theory, Engineering Drawing & Safety',
    tradeOrClassCode: 'ITI-FITTER',
    language: 'Hindi & English',
    description:
      'Precision measuring instruments (Vernier Caliper, Micrometer), Filing, Drilling, Threading, Lathe basics, Heat Treatment, and Railway/DRDO Technician prep.',
    instructorName: 'Anish Sir',
    isPublished: true,
    orderIndex: 7,
  },
  {
    id: 'course_iti_welder_copa',
    title: 'ITI Welder, COPA, MMV & All Technical Trades Hub',
    category: 'iti-trade',
    subjectGroup: 'Welder, COPA, MMV, Electronics, Turner, RAC & Plumber',
    tradeOrClassCode: 'ITI-ALL',
    language: 'Hindi & English',
    description:
      'Unified trade module covering Gas & Arc Welding, COPA (MS Office, HTML, Networking), Electronics Mechanic, MMV Engine Systems, Turner, Machinist, RAC, and Employability Skills.',
    instructorName: 'Anish Sir',
    isPublished: true,
    orderIndex: 8,
  },
];

export const DEFAULT_LESSONS: Lesson[] = [
  {
    id: 'lesson_c9_motion',
    courseId: 'course_class9_foundation',
    title: 'Motion, Speed, Velocity & Equations of Motion',
    subject: 'Physics (Class 9)',
    durationMinutes: 32,
    summary:
      'Understand scalar vs vector quantities, distance-time graphs, acceleration, and derive the three kinematic equations.',
    content:
      '1. Reference Point & Motion: An object is in motion if its position changes with time relative to a stationary reference point.\n\n2. Distance vs Displacement: Distance is total path length (scalar, always positive). Displacement is shortest straight-line distance from initial to final position (vector, can be zero).\n\n3. Uniform Acceleration Equations:\n• First Equation: v = u + at\n• Second Equation: s = ut + ½at²\n• Third Equation: v² - u² = 2as\n\nHindi Note: वेग (Velocity) एक सदिश राशि है जबकि चाल (Speed) अदिश राशि है।',
    keyPoints: [
      'SI unit of speed and velocity is m/s; acceleration is m/s².',
      'Slope of distance-time graph gives speed.',
      'Area under velocity-time graph gives displacement.',
    ],
    videoUrl: '',
    orderIndex: 1,
  },
  {
    id: 'lesson_c10_trig',
    courseId: 'course_class10_board',
    title: 'Introduction to Trigonometry & Standard Ratios',
    subject: 'Mathematics (Class 10)',
    durationMinutes: 40,
    summary:
      'Master sin, cos, tan ratios in right triangles, standard angle table (0° to 90°), and board-level identity proofs.',
    content:
      'In a right-angled triangle ABC (right angled at B), for acute angle θ at A:\n• sin θ = Opposite / Hypotenuse (लंब / कर्ण)\n• cos θ = Adjacent / Hypotenuse (आधार / कर्ण)\n• tan θ = Opposite / Adjacent (लंब / आधार)\n\nFundamental Trigonometric Identities:\n1. sin²θ + cos²θ = 1\n2. 1 + tan²θ = sec²θ\n3. 1 + cot²θ = cosec²θ\n\nBoard Exam Tip: Always express tan θ as sin θ / cos θ when proving complex identities.',
    keyPoints: [
      'Memorize sin values for 0°, 30°, 45°, 60°, 90°: √0/2, √1/2, √2/2, √3/2, √4/2.',
      'tan θ = sin θ / cos θ and cot θ = 1 / tan θ.',
      'Value of sin θ and cos θ never exceeds 1 for real acute angles.',
    ],
    videoUrl: '',
    orderIndex: 1,
  },
  {
    id: 'lesson_c11_laws_motion',
    courseId: 'course_class11_science',
    title: 'Newton’s Laws of Motion & Free Body Diagrams',
    subject: 'Physics (Class 11)',
    durationMinutes: 45,
    summary:
      'Deep dive into Inertia, Impulse-Momentum theorem, Conservation of Linear Momentum, and Friction on inclined planes.',
    content:
      'Newton’s First Law defines Inertia. Second Law states F_net = dp/dt = ma (for constant mass). Third Law states every action has an equal and opposite reaction acting on two DIFFERENT bodies.\n\nSteps to Draw a Free Body Diagram (FBD):\n1. Isolate the body of interest.\n2. Mark Weight (mg) vertically downwards.\n3. Mark Normal reaction (N) perpendicular to contact surface.\n4. Mark Tension (T) along strings pulling away from body.\n5. Apply ΣF_x = ma_x and ΣF_y = ma_y.',
    keyPoints: [
      'Action and reaction forces never cancel each other because they act on different bodies.',
      'Static friction is self-adjusting up to f_max = μ_s N.',
      'Impulse J = F_avg × Δt = Δp (change in momentum).',
    ],
    videoUrl: '',
    orderIndex: 1,
  },
  {
    id: 'lesson_c12_electrostatics',
    courseId: 'course_class12_board',
    title: 'Coulomb’s Law, Electric Field & Gauss’s Theorem',
    subject: 'Physics (Class 12)',
    durationMinutes: 48,
    summary:
      'Covers vector form of Coulomb’s Law, Electric Dipole field on axial/equatorial lines, and Gauss’s Law applications.',
    content:
      'Coulomb’s Law: F = (1 / 4πε₀) · (q₁q₂ / r²), where 1/(4πε₀) = 9 × 10⁹ N·m²/C².\n\nGauss’s Law: Total electric flux Φ through any closed Gaussian surface is equal to 1/ε₀ times the net charge enclosed inside it: ∮ E · dA = q_enclosed / ε₀.\n\nApplications for Board Exam:\n• Field due to infinitely long straight charged wire: E = λ / (2πε₀r)\n• Field due to infinite plane sheet of charge: E = σ / (2ε₀)',
    keyPoints: [
      'Electric field lines start from positive charges and terminate on negative charges; they never intersect.',
      'Inside a hollow charged spherical shell, Electric Field E = 0.',
      'Electric potential inside a conductor is constant everywhere.',
    ],
    videoUrl: '',
    orderIndex: 1,
  },
  {
    id: 'lesson_upsc_polity',
    courseId: 'course_upsc_gs',
    title: 'Fundamental Rights (Articles 12–35) & Basic Structure',
    subject: 'Indian Polity (UPSC GS-II)',
    durationMinutes: 55,
    summary:
      'Comprehensive Prelims + Mains analysis of Articles 14–32, Writ Jurisdiction, and Kesavananda Bharati doctrine.',
    content:
      'Part III of the Indian Constitution (Articles 12 to 35) is known as the Magna Carta of India.\n\nSix Fundamental Rights:\n1. Right to Equality (Art. 14–18)\n2. Right to Freedom (Art. 19–22)\n3. Right against Exploitation (Art. 23–24)\n4. Right to Freedom of Religion (Art. 25–28)\n5. Cultural and Educational Rights (Art. 29–30)\n6. Right to Constitutional Remedies (Art. 32 — Heart & Soul per Dr. B.R. Ambedkar)\n\nKey Writs: Habeas Corpus, Mandamus, Prohibition, Certiorari, Quo Warranto.',
    keyPoints: [
      'Article 20 and 21 cannot be suspended even during a National Emergency (44th Amendment, 1978).',
      'Right to Property was moved from Art. 31 to Art. 300A as a legal right.',
      'Supreme Court issues writs under Art. 32; High Courts under Art. 226.',
    ],
    videoUrl: '',
    orderIndex: 1,
  },
  {
    id: 'lesson_iti_elec_ohm',
    courseId: 'course_iti_electrician',
    title: 'Safety Rules, Ohm’s Law & Kirchhoff’s Circuit Laws',
    subject: 'Electrician Trade Theory',
    durationMinutes: 35,
    summary:
      'Workshop electrical safety, fire extinguisher classes (A–D), Ohm’s Law calculations, and Series/Parallel resistor networks.',
    content:
      'Electrical Workshop Safety:\n• Class A Fire: Wood/Paper (Water)\n• Class B Fire: Flammable Liquids (Foam/CO₂)\n• Class C Fire: Gases / Live Electrical Equipment (CO₂ / Dry Chemical Powder — NEVER use water on live electrical fires).\n\nOhm’s Law: At constant temperature, Current (I) is directly proportional to Voltage (V): V = I × R.\n• Series Circuit: R_total = R₁ + R₂ + R₃ (Current same across all)\n• Parallel Circuit: 1/R_total = 1/R₁ + 1/R₂ + 1/R₃ (Voltage same across all)',
    keyPoints: [
      'Never use water on Class C / electrical fires; use CO₂ or Halon/Dry Powder extinguisher.',
      '1 kWh (1 Board of Trade unit) = 1000 Watts × 3600 sec = 3.6 × 10⁶ Joules.',
      'Earthing wire is always green and connected to the thick top pin of a 3-pin plug.',
    ],
    videoUrl: '',
    orderIndex: 1,
  },
  {
    id: 'lesson_iti_fitter_vernier',
    courseId: 'course_iti_fitter',
    title: 'Vernier Caliper & Outside Micrometer Least Count',
    subject: 'Fitter Trade Theory',
    durationMinutes: 30,
    summary:
      'Learn how to calculate Least Count, read zero error, and measure precision tolerances in workshop fitting.',
    content:
      '1. Vernier Caliper:\nTypically 1 Main Scale Division (MSD) = 1 mm, and 50 Vernier Scale Divisions (VSD) = 49 MSD.\nLeast Count (LC) = 1 MSD - 1 VSD = 1 - 49/50 = 0.02 mm.\nTotal Reading = Main Scale Reading + (Vernier Coinciding Division × 0.02 mm).\n\n2. Outside Micrometer:\nWorks on nut and bolt principle. Pitch = 0.5 mm, Thimble has 50 divisions.\nLeast Count = Pitch / Number of Thimble Divisions = 0.5 / 50 = 0.01 mm.',
    keyPoints: [
      'Standard metric Vernier Caliper Least Count = 0.02 mm.',
      'Standard metric Micrometer Least Count = 0.01 mm.',
      'Ratchet stop on a micrometer ensures uniform measuring pressure.',
    ],
    videoUrl: '',
    orderIndex: 1,
  },
  {
    id: 'lesson_iti_all_copa_welder',
    courseId: 'course_iti_welder_copa',
    title: 'Arc Welding Polarity & COPA Computer Fundamentals',
    subject: 'Welder & COPA Combined Module',
    durationMinutes: 38,
    summary:
      'Dual trade capsule covering DCEN vs DCEP welding polarity and COPA CPU architecture, OSI layers & MS Excel formulas.',
    content:
      'Part A — ITI Welder (Arc Welding):\n• DCSP / DCEN (Straight Polarity): Electrode Negative, Workpiece Positive — 66% heat at workpiece (deep penetration for thick plates).\n• DCRP / DCEP (Reverse Polarity): Electrode Positive, Workpiece Negative — 66% heat at electrode (ideal for thin sheets & non-ferrous metals).\n\nPart B — ITI COPA (Computer Fundamentals):\n• CPU consists of ALU (Arithmetic Logic Unit), CU (Control Unit), and Registers.\n• 1 Byte = 8 Bits; 1 KB = 1024 Bytes.\n• Essential Excel Shortcuts: =SUM(), =AVERAGE(), =VLOOKUP(), Ctrl+S (Save), F2 (Edit Cell).',
    keyPoints: [
      'Acetylene gas cylinder is maroon colored with left-hand threads on valve.',
      'Oxygen cylinder is black colored with right-hand threads.',
      'HTTP operates at the Application Layer (Layer 7) of the OSI model.',
    ],
    videoUrl: '',
    orderIndex: 1,
  },
];

export const DEFAULT_NOTES: Note[] = [
  {
    id: 'note_c9_formulas',
    courseId: 'course_class9_foundation',
    title: 'Class 9 Science & Maths Quick Revision Sheet',
    subject: 'Maths & Science',
    classOrTrade: 'Class 9',
    content:
      'Key Formulas & Definitions (कक्षा 9 त्वरित पुनरावृत्ति नोट्स):\n• Average Speed = Total Distance / Total Time\n• Momentum (p) = m × v (SI Unit: kg·m/s)\n• Universal Gravitation: F = G(m₁m₂)/r², where G = 6.67 × 10⁻¹¹ N·m²/kg²\n• Heron’s Formula: Area = √[s(s-a)(s-b)(s-c)], s = (a+b+c)/2\n• Cell Organelles: Mitochondria (Powerhouse / ATP), Ribosome (Protein factory), Lysosome (Suicidal bag).',
    resourceUrl: '',
  },
  {
    id: 'note_c10_reactions',
    courseId: 'course_class10_board',
    title: 'Class 10 Chemical Reactions & Optics One-Pager',
    subject: 'Science (Class 10)',
    classOrTrade: 'Class 10',
    content:
      'Types of Chemical Reactions:\n1. Combination: CaO + H₂O → Ca(OH)₂ + Heat\n2. Decomposition: 2FeSO₄ → Fe₂O₃ + SO₂ + SO₃\n3. Displacement: Fe + CuSO₄ → FeSO₄ + Cu\n4. Double Displacement: Na₂SO₄ + BaCl₂ → BaSO₄↓ + 2NaCl\n\nMirror Formula: 1/f = 1/v + 1/u | Lens Formula: 1/f = 1/v - 1/u | Power P = 1/f (in meters), unit Dioptre (D).',
    resourceUrl: '',
  },
  {
    id: 'note_c12_calculus',
    courseId: 'course_class12_board',
    title: 'Class 12 Differentiation & Integration Formula Handbook',
    subject: 'Mathematics (Class 12)',
    classOrTrade: 'Class 12',
    content:
      'Standard Derivatives:\n• d/dx (xⁿ) = n·xⁿ⁻¹\n• d/dx (sin x) = cos x | d/dx (cos x) = -sin x\n• d/dx (eˣ) = eˣ | d/dx (ln x) = 1/x\n\nStandard Integrals:\n• ∫ xⁿ dx = xⁿ⁺¹ / (n+1) + C (n ≠ -1)\n• ∫ (1/x) dx = ln|x| + C\n• Integration by Parts (ILATE rule): ∫ u·v dx = u ∫ v dx - ∫ (du/dx · ∫ v dx) dx.',
    resourceUrl: '',
  },
  {
    id: 'note_upsc_schedules',
    courseId: 'course_upsc_gs',
    title: '12 Schedules of Indian Constitution & Constitutional Amendments',
    subject: 'Indian Polity (UPSC)',
    classOrTrade: 'UPSC CSE',
    content:
      'Memory Trick — TEARS OF OLD PM:\n1. Territories & States\n2. Emoluments\n3. Affirmations & Oaths\n4. Rajya Sabha Seat Allocation\n5. Scheduled Areas (5th Schedule)\n6. Other Tribal Areas (AMTM: Assam, Meghalaya, Tripura, Mizoram)\n7. Federal Lists (Union, State, Concurrent)\n8. Official Languages (22 Languages)\n9. Land Reforms (1st Amendment, 1951)\n10. Anti-Defection Law (52nd Amendment, 1985)\n11. Panchayats (73rd Amendment, 1992)\n12. Municipalities (74th Amendment, 1992).',
    resourceUrl: '',
  },
  {
    id: 'note_iti_electrician_tables',
    courseId: 'course_iti_electrician',
    title: 'ITI Electrician NIMI Important Symbols, SWG & Earthing Notes',
    subject: 'Electrician Trade',
    classOrTrade: 'ITI Electrician',
    content:
      'Important NCVT CBT Exam Points:\n• Resistor Colour Code (BB ROY of Great Britain had a Very Good Wife): Black(0), Brown(1), Red(2), Orange(3), Yellow(4), Green(5), Blue(6), Violet(7), Grey(8), White(9).\n• Earth Resistance Limit: Large Power Stations < 0.5 Ω, Major Substations < 1.0 Ω, Domestic Installations < 5.0 Ω.\n• Transformer Core Material: Silicon Steel laminations (0.35 mm to 0.5 mm) to minimize Eddy Current & Hysteresis losses.\n• Megger measures very high insulation resistance in Megaohms (MΩ).',
    resourceUrl: '',
  },
  {
    id: 'note_iti_fitter_limits',
    courseId: 'course_iti_fitter',
    title: 'ITI Fitter Limits, Fits, Tolerances & Drill Tap Size Chart',
    subject: 'Fitter Trade',
    classOrTrade: 'ITI Fitter',
    content:
      'Key Workshop Formulas:\n• Tap Drill Size (TDS) = Major Diameter - Pitch (for Metric threads)\n• Cutting Speed (V) = (π × D × N) / 1000 meters/min\n• Types of Fits (BIS System): Clearance Fit, Transition Fit, Interference Fit.\n• Angle of Chisel for Cast Iron = 60°, Mild Steel = 55°, Brass = 50°, Aluminium = 30°.\n• Hacksaw Pitch for thin tubes/sheets = 0.8 mm (Fine pitch).',
    resourceUrl: '',
  },
];

export const DEFAULT_QUIZZES: Quiz[] = [
  {
    id: 'quiz_c9_science',
    courseId: 'course_class9_foundation',
    title: 'Class 9 Physics & Cell Biology Practice Test',
    subject: 'Science (Class 9)',
    timeLimitMinutes: 10,
    questions: [
      {
        question: 'What does the slope of a Velocity-Time graph represent?',
        options: ['Distance', 'Displacement', 'Acceleration', 'Momentum'],
        correctIndex: 2,
        explanation: 'Slope = Δv / Δt, which by definition is Acceleration (m/s²).',
      },
      {
        question: 'Which cell organelle is known as the powerhouse of the cell?',
        options: ['Golgi Apparatus', 'Mitochondria', 'Lysosome', 'Nucleolus'],
        correctIndex: 1,
        explanation: 'Mitochondria release energy required for cellular activities in the form of ATP.',
      },
      {
        question: 'What is the SI unit of Force according to Newton’s Second Law?',
        options: ['Joule', 'Pascal', 'Newton', 'Watt'],
        correctIndex: 2,
        explanation: '1 Newton = 1 kg·m/s², which is the SI unit of force.',
      },
    ],
  },
  {
    id: 'quiz_c10_board',
    courseId: 'course_class10_board',
    title: 'Class 10 Board Important MCQs (Maths & Science)',
    subject: 'Class 10 Board',
    timeLimitMinutes: 12,
    questions: [
      {
        question: 'What is the value of (sin² 30° + cos² 30°)?',
        options: ['0', '1/2', '1', '√3/2'],
        correctIndex: 2,
        explanation: 'By the fundamental trigonometric identity, sin²θ + cos²θ = 1 for any angle θ.',
      },
      {
        question: 'Which mirror is used by dentists to see a magnified image of teeth?',
        options: ['Convex Mirror', 'Concave Mirror', 'Plane Mirror', 'Cylindrical Mirror'],
        correctIndex: 1,
        explanation: 'When an object is placed between Pole and Focus of a concave mirror, it forms an erect, magnified virtual image.',
      },
      {
        question: 'What is the pH value of a neutral aqueous solution at 25°C?',
        options: ['0', '5', '7', '14'],
        correctIndex: 2,
        explanation: 'Pure water and neutral solutions have pH = 7 at 25°C.',
      },
    ],
  },
  {
    id: 'quiz_upsc_prelims',
    courseId: 'course_upsc_gs',
    title: 'UPSC Prelims GS Mini-Mock (Polity & History)',
    subject: 'UPSC GS',
    timeLimitMinutes: 15,
    questions: [
      {
        question: 'Which Article of the Indian Constitution cannot be suspended even during a National Emergency?',
        options: ['Article 14', 'Article 19', 'Article 21', 'Article 32'],
        correctIndex: 2,
        explanation: 'Under the 44th Constitutional Amendment Act (1978), Articles 20 and 21 cannot be suspended during a National Emergency.',
      },
      {
        question: 'Which Constitutional Amendment added the Tenth Schedule (Anti-Defection Law)?',
        options: ['42nd Amendment', '44th Amendment', '52nd Amendment', '73rd Amendment'],
        correctIndex: 2,
        explanation: 'The 52nd Amendment Act of 1985 inserted the Tenth Schedule into the Constitution.',
      },
      {
        question: 'Who presided over the historic Lahore Session of the Indian National Congress in 1929?',
        options: ['Mahatma Gandhi', 'Jawaharlal Nehru', 'Subhas Chandra Bose', 'Sardar Patel'],
        correctIndex: 1,
        explanation: 'Jawaharlal Nehru presided over the 1929 Lahore Session where the Purna Swaraj resolution was adopted.',
      },
    ],
  },
  {
    id: 'quiz_iti_electrician',
    courseId: 'course_iti_electrician',
    title: 'ITI Electrician NIMI CBT Mock Test',
    subject: 'Electrician Trade',
    timeLimitMinutes: 12,
    questions: [
      {
        question: 'Which fire extinguisher is safest to use on live electrical equipment fire?',
        options: ['Water filled extinguisher', 'Foam extinguisher', 'CO₂ / Halon extinguisher', 'Soda-acid extinguisher'],
        correctIndex: 2,
        explanation: 'CO₂ and Dry Chemical Powder do not conduct electricity and leave no conductive residue.',
      },
      {
        question: 'What is the unit of electrical energy consumed in domestic meters?',
        options: ['Volt-Ampere', 'Kilowatt-Hour (kWh)', 'Joule per second', 'Ohm-meter'],
        correctIndex: 1,
        explanation: '1 Unit of electrical energy = 1 Kilowatt-Hour (kWh).',
      },
      {
        question: 'Transformer cores are laminated to reduce which type of loss?',
        options: ['Copper loss', 'Eddy current loss', 'Dielectric loss', 'Friction loss'],
        correctIndex: 1,
        explanation: 'Thin insulated silicon steel laminations increase core resistance and restrict circulating eddy currents.',
      },
    ],
  },
  {
    id: 'quiz_iti_fitter',
    courseId: 'course_iti_fitter',
    title: 'ITI Fitter Precision Measurement CBT Quiz',
    subject: 'Fitter Trade',
    timeLimitMinutes: 10,
    questions: [
      {
        question: 'What is the Least Count of a standard metric Outside Micrometer?',
        options: ['0.1 mm', '0.05 mm', '0.02 mm', '0.01 mm'],
        correctIndex: 3,
        explanation: 'Pitch (0.5 mm) divided by 50 thimble divisions gives 0.01 mm Least Count.',
      },
      {
        question: 'What is the point angle of a general-purpose Twist Drill for mild steel?',
        options: ['90°', '118°', '135°', '60°'],
        correctIndex: 1,
        explanation: 'Standard twist drill point angle for mild steel is 118°.',
      },
      {
        question: 'Which file is used for filing narrow grooves and sharp corners greater than 10°?',
        options: ['Flat file', 'Knife-edge file', 'Round file', 'Square file'],
        correctIndex: 1,
        explanation: 'A knife-edge file tapers to a sharp edge and is suited for acute angles above 10°.',
      },
    ],
  },
];
