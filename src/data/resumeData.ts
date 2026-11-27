export type KyberThemeId = 'cyan' | 'crimson' | 'amber' | 'emerald';

export interface KyberTheme {
  id: KyberThemeId;
  label: string;
  faction: string;
  primary: string;
  secondary: string;
  lightPrimary: string;
  lightSecondary: string;
  glow: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  location: string;
  tag: string;
  focus: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  organizationUrl: string;
  period: string;
  mode: string;
  highlights: { label: string; detail: string }[];
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  codename: string;
  title: string;
  period: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  categories: string[];
  tags: string[];
  metrics: { value: string; label: string }[];
  bullets: string[];
  link?: string;
  linkLabel?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  code: string;
  description: string;
  skills: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  description: string;
  url: string;
  featured?: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  event: string;
  description: string;
  url: string;
}

export const KYBER_THEMES: KyberTheme[] = [
  {
    id: 'cyan',
    label: 'Electric Cyan',
    faction: 'Deep Blue',
    primary: '#00e5ff',
    secondary: '#3b82f6',
    lightPrimary: '#0369a1',
    lightSecondary: '#1d4ed8',
    glow: 'rgba(0, 229, 255, 0.45)',
  },
  {
    id: 'crimson',
    label: 'Crimson Red',
    faction: 'High Contrast',
    primary: '#ff2a55',
    secondary: '#f97316',
    lightPrimary: '#be123c',
    lightSecondary: '#c2410c',
    glow: 'rgba(255, 42, 85, 0.45)',
  },
  {
    id: 'amber',
    label: 'Amber Gold',
    faction: 'Warm Accent',
    primary: '#f59e0b',
    secondary: '#ef4444',
    lightPrimary: '#b45309',
    lightSecondary: '#b91c1c',
    glow: 'rgba(245, 158, 11, 0.45)',
  },
  {
    id: 'emerald',
    label: 'Emerald Green',
    faction: 'Teal Accent',
    primary: '#10b981',
    secondary: '#06b6d4',
    lightPrimary: '#047857',
    lightSecondary: '#0e7490',
    glow: 'rgba(16, 185, 129, 0.45)',
  },
];

export const PROFILE = {
  name: 'Pratham Sharma',
  initials: 'PS',
  callsign: 'PS-77 // EIC-CSE',
  status: 'Available for Internships & Robotics R&D',
  roles: [
    'Robotics & Autonomous Systems Engineer',
    'Embedded Firmware Developer (STM32 / ROS2)',
    'AI, Computer Vision & Quantum ML Builder',
    'Aerospace Telemetry & Control Systems Designer',
  ],
  summary:
    'B.Tech Electronics Instrumentation & Control undergraduate with a Minor in Computer Science & Engineering at Thapar Institute of Engineering and Technology. Engineering real-time parallel robots, autonomous ROS2 agricultural rovers, CanSat ground control stations, UAV flight control, and quantum machine learning systems.',
  email: '109pratham77@gmail.com',
  phone: '+91 6283367123',
  location: 'Ludhiana, India',
  dob: '03-01-2005',
  website: 'https://109pratham77.tech/',
  linkedin: 'https://www.linkedin.com/in/pratham77/',
  github: 'https://github.com/L-Pratham77',
  githubUsername: 'L-Pratham77',
  githubAvatar: 'https://avatars.githubusercontent.com/u/68536590?v=4',
  certificatesFolder:
    'https://drive.google.com/drive/folders/1GavRvVgQWoYV2-B-nk8QJlxdS6vGNFCp?usp=drive_link',
  resumePdfUrl: '/Pratham_Sharma_Resume.pdf',
};

export const EDUCATION: EducationItem[] = [
  {
    id: 'btech-eic',
    degree: 'Bachelor of Technology (B.Tech) in Electronics Instrumentation and Control',
    institution: 'Thapar Institute Of Engineering And Technology',
    period: '08/2023 – 05/2027',
    location: 'Patiala',
    tag: 'PRIMARY DEGREE',
    focus: ['Control Systems', 'Embedded Firmware', 'Robotics & Sensors', 'Signal Processing'],
  },
  {
    id: 'minor-cse',
    degree: 'Minor in Computer Science & Engineering',
    institution: 'Thapar Institute Of Engineering And Technology',
    period: '08/2024 – 05/2027',
    location: 'Patiala',
    tag: 'MINOR SPECIALIZATION',
    focus: ['DSA & System Design', 'AI / Deep Learning', 'Operating Systems', 'Computer Networks'],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'india-space-lab',
    role: 'Indian Space Lab Summer Internship & Technical Training Program 2026',
    organization: 'INDIA SPACE LAB',
    organizationUrl: 'https://www.isl.ac.in/',
    period: '06/2026 – 08/2026',
    mode: 'Online',
    highlights: [
      { label: 'Control', detail: 'PID Tuning & Autonomous Navigation' },
      { label: 'Telemetry', detail: 'CanSat Ground Control Station (GCS)' },
      { label: 'CFD / FEA', detail: 'SimScale Rocket Fin Evaluation' },
      { label: 'Resilience', detail: 'Heat Wave Disaster-Tech Study' },
    ],
    bullets: [
      'Worked on PID Controller Tuning and Autonomous Navigation.',
      'Designed a Ground Control Station (GCS) for CanSat, focusing on telemetry, mission monitoring, and satellite communication concepts.',
      'Conducted structural and aerodynamic evaluation of rocket fins using SimScale, applying simulation-based engineering analysis.',
      'Developed a technology-focused study on Heat Wave Response, Recovery, and Future Challenges, exploring technological interventions for disaster management.',
    ],
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'award-dfta',
    title: 'Award of Honor — Bootcamp On DFTA',
    event: 'SwaYaan & MeitY • Drone Flight Technology And Application',
    description:
      'Scored highest at Bootcamp On DFTA : Drone Flight Technology And Application under the aegis of Ministry of Electronics and Information Technology (MeitY) and SwaYaan.',
    url: 'https://drive.google.com/drive/folders/1ZG3qce9-zCwdvs8f8mCYctG9PcZqfV3N',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'delta-robot',
    codename: 'PROJECT 01 // ROBOTICS',
    title: 'Master–Slave Teleoperation of a 3-DOF Delta Parallel Robot',
    period: '01/2026 – Present',
    subtitle: 'Embedded Systems | Robotics | Control Systems | STM32',
    image: '/projects/delta-robot.jpg',
    imageAlt: '3-DOF Delta parallel robot with STM32 controller, acrylic base, and stainless-steel linkages',
    categories: ['Robotics', 'Embedded'],
    tags: [
      'STM32F411CEU6',
      'C/C++',
      'Inverse Kinematics',
      'Jacobian Modelling',
      'Fusion 360',
      'MATLAB Simscape',
      'Python UDP Telemetry',
    ],
    metrics: [
      { value: '<100 ms', label: 'Master-to-Slave UDP Latency' },
      { value: '3-DOF', label: 'Closed-Loop Delta Kinematics' },
      { value: 'STM32', label: 'Real-Time Bare-Metal Firmware' },
    ],
    bullets: [
      'Designed and developed a low-cost 3-DOF Delta parallel robot with a master–slave teleoperation architecture for real-time robotic manipulation.',
      'Derived and implemented analytical inverse kinematics, forward kinematics, Jacobian modelling, and singularity analysis for the Delta mechanism.',
      'Developed embedded firmware in C/C++ on the STM32F411CEU6 microcontroller for real-time kinematic computation and closed-loop servo control.',
      'Designed the mechanical assembly using Fusion 360, incorporating 3D-printed components, an acrylic base, and stainless-steel linkage mechanisms.',
      'Simulated and validated robot kinematics, joint behavior, torque response, and reachable workspace using MATLAB/Simulink Simscape Multibody.',
      'Developed a Python-based monitoring dashboard for real-time joint angles, Cartesian XYZ coordinates, and sensor telemetry.',
      'Implemented UART/Wi-Fi communication with UDP-based telemetry, achieving sub-100 ms master-to-slave latency during testing.',
    ],
    link: 'https://drive.google.com/drive/folders/1GavRvVgQWoYV2-B-nk8QJlxdS6vGNFCp',
    linkLabel: 'View Project Files',
  },
  {
    id: 'xai-rover',
    codename: 'PROJECT 02 // AI & ROBOTICS',
    title: 'XAI Autonomous Rover and Robotic Arm for Disease and Pest Detection In Crops',
    period: '06/2025',
    subtitle: 'ROS2 | Python | YOLOv8 | ResNet | OpenCV | Raspberry Pi 5 | Explainable AI',
    image: '/projects/xai-rover.jpg',
    imageAlt: 'Six-wheel rocker-bogie autonomous agricultural rover with 4-DOF robotic arm scanning wheat crops',
    categories: ['Robotics', 'AI & Vision', 'Embedded'],
    tags: [
      'ROS2',
      'YOLOv8n',
      'SE-ResNet18',
      'LIME XAI',
      'OpenCV',
      'Raspberry Pi 5',
      'ESP32',
      '4-DOF Arm',
    ],
    metrics: [
      { value: '84.84%', label: 'SE-ResNet18 Test Accuracy' },
      { value: '+34.84 pp', label: 'Gain Over Baseline CNN' },
      { value: '13,011', label: 'Images / 15 Disease Classes' },
    ],
    bullets: [
      'Developed an Autonomous six-wheel rocker-bogie agricultural rover with a 4-DOF robotic arm capable of diagnosing crop health.',
      'Developed a hardware platform integrating Raspberry Pi 5, ESP32, six DC motors and servo-based camera positioning.',
      'Built a multi-node ROS2 architecture integrating YOLOv8n crop/leaf detection, OpenCV pixel-to-world mapping and autonomous navigation for targeted plant inspection.',
      'Trained and evaluated 5 CNN architectures on 13,011 images across 15 wheat disease categories; SE-ResNet18 achieved 84.84% test accuracy and 80.20% weighted F1-score, outperforming the baseline CNN by 34.84 percentage points.',
      'Integrated LIME explainability for disease predictions (confidence >= 0.6), enabling visual identification of disease-relevant image regions and automated classification-result logging.',
    ],
    link: 'https://drive.google.com/drive/folders/1GavRvVgQWoYV2-B-nk8QJlxdS6vGNFCp',
    linkLabel: 'View Project Files',
  },
  {
    id: 'drone-dfta',
    codename: 'PROJECT 03 // AEROSPACE & UAV',
    title: 'Drone Flight Technology Bootcamp',
    period: '08/2025',
    subtitle: 'SwaYaan & MeitY',
    image: '/projects/drone-dfta.jpg',
    imageAlt: 'Custom carbon-fiber autonomous quadcopter UAV with Pixhawk flight controller and GPS mast',
    categories: ['Aerospace', 'Robotics', 'Embedded'],
    tags: [
      'Pixhawk',
      'IMU Sensor Fusion',
      'PID Roll/Pitch/Yaw',
      'ESC-BLDC',
      'Waypoint Nav',
      'DGCA Compliance',
    ],
    metrics: [
      { value: '#1 Top', label: 'Award of Honor Recipient' },
      { value: '6-Axis+', label: 'IMU + Mag + GPS Fusion' },
      { value: 'RTH / WP', label: 'Autonomous Flight Modes' },
    ],
    bullets: [
      'Under the aegis of Ministry of Electronics and Information Technology and SwaYaan.',
      'Worked on quadcopter drone architecture, flight stabilization, and autonomous flight concepts using Pixhawk flight controller.',
      'Studied IMU-based sensor fusion using gyroscope, accelerometer, magnetometer, and GPS data for attitude estimation and navigation.',
      'Implemented and analysed PID-based flight stabilization for roll, pitch, and yaw control.',
      'Configured ESC–BLDC motor interfacing, RC communication, telemetry systems, and flight calibration procedures.',
      'Learned autonomous flight operations including waypoint navigation, altitude hold, and return-to-home functionality. Also studied DGCA drone safety regulations, UAV classifications, and no-fly zone compliance.',
    ],
    link: 'https://drive.google.com/drive/folders/1GavRvVgQWoYV2-B-nk8QJlxdS6vGNFCp',
    linkLabel: 'View Project Files',
  },
  {
    id: 'quantum-ml',
    codename: 'PROJECT 04 // QUANTUM ML',
    title: 'Quantum Machine Learning – Quantum SVM, KNN and Neural Network Implementations',
    period: '12/2024',
    subtitle: 'Python | Qiskit | Quantum Computing | Machine Learning | Scikit-learn',
    image: '/projects/quantum-ml.jpg',
    imageAlt: 'Quantum processor visualization with glowing 3D Bloch sphere and quantum circuit traces',
    categories: ['AI & Vision', 'Quantum'],
    tags: [
      'IBM Qiskit',
      'Quantum SVM',
      'ZZFeatureMap',
      'FidelityQuantumKernel',
      'SWAP-Test KNN',
      'VQC',
      'Scikit-learn',
    ],
    metrics: [
      { value: 'QSVM', label: 'ZZFeatureMap + Fidelity Kernel' },
      { value: 'SWAP-Test', label: 'Quantum Similarity Estimation' },
      { value: 'VQC', label: 'Hybrid Quantum-Classical ML' },
    ],
    bullets: [
      'Implemented quantum machine learning algorithms using IBM Qiskit and quantum circuit simulation.',
      'Developed Quantum SVM using ZZFeatureMap and FidelityQuantumKernel for classification.',
      'Experimented with quantum KNN, SWAP-test similarity estimation, and Variational Quantum Classifiers.',
      'Explored hybrid quantum-classical learning, quantum feature encoding, and circuit optimization.',
    ],
    link: 'https://drive.google.com/drive/folders/1GavRvVgQWoYV2-B-nk8QJlxdS6vGNFCp',
    linkLabel: 'View Project Files',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'programming',
    title: 'Programming & Software Development',
    code: 'MOD-01',
    description: 'Core languages, full-stack web frameworks, mobile & game engineering.',
    skills: [
      'Python',
      'C',
      'C++',
      'Java',
      'JavaScript',
      'R',
      'SQL',
      'PL/SQL',
      'Embedded C',
      'DSA',
      'OOPS',
      'FastAPI',
      'Django',
      'Flask',
      'Node.js',
      'Express.js',
      'React.js',
      'REST APIs',
      'WebSockets',
      'OAuth',
      'Android & iOS Development',
      'Game Development',
    ],
  },
  {
    id: 'ai-ml',
    title: 'AI, Machine Learning & Data Science',
    code: 'MOD-02',
    description: 'Deep learning, computer vision, GenAI/LLMs, and quantum ML circuits.',
    skills: [
      'ML',
      'Deep Learning',
      'Generative AI',
      'LLMs',
      'Transformer Architecture',
      'RAG',
      'PyTorch',
      'TensorFlow',
      'Scikit-learn',
      'CNNs',
      'ResNet',
      'YOLO',
      'Computer Vision',
      'OpenCV',
      'Quantum ML',
      'Qiskit',
      'Quantum SVM & KNN',
      'Variational Quantum Classifiers',
    ],
  },
  {
    id: 'robotics',
    title: 'Robotics & Autonomous Systems',
    code: 'MOD-03',
    description: 'ROS2 middleware, SLAM, path planning, sensor fusion & kinematics.',
    skills: [
      'ROS2',
      'RViz',
      'Gazebo',
      'TF2',
      'URDF/Xacro',
      'GPS-Denied Navigation',
      'SLAM',
      'Autonomous Navigation',
      'Path Planning',
      'Sensor Fusion (EKF)',
      'Kinematics & Jacobian Modelling',
    ],
  },
  {
    id: 'hardware',
    title: 'Hardware, Embedded Systems & Electronics',
    code: 'MOD-04',
    description: 'Microcontrollers, FPGAs, bare-metal firmware, PCB design & buses.',
    skills: [
      'ARM',
      'FPGA',
      'STM32',
      'ESP32',
      'Arduino',
      'Raspberry Pi',
      'Embedded Systems',
      'Firmware Development',
      'DMA',
      'PCB Design',
      'IoT',
      'Sensor & Actuator Interfacing',
      'CAN Bus',
      'I2C',
      'ADC/DAC',
    ],
  },
  {
    id: 'systems',
    title: 'Systems, Databases, Cloud & DevOps',
    code: 'MOD-05',
    description: 'Operating systems, networking, databases, containers & cloud infra.',
    skills: [
      'Operating Systems',
      'DBMS',
      'Computer Networks',
      'Cisco Packet Tracer',
      'System Design',
      'MySQL',
      'MongoDB',
      'Firebase',
      'Docker',
      'Git',
      'GitHub',
      'Google Cloud Platform (GCP)',
      'Bash',
      'Linux',
    ],
  },
  {
    id: 'engineering',
    title: 'Engineering, Simulation & Design Tools',
    code: 'MOD-06',
    description: 'CAD, control theory, SCADA, HIL/SIL validation & physical simulation.',
    skills: [
      'MATLAB',
      'EAGLE',
      'Control Systems',
      'SCADA',
      'HIL/SIL',
      'SolidWorks',
      'Fusion 360',
      'AutoCAD',
      'PID Control',
      'Nonlinear Control',
      'State-Space Modelling',
    ],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert-dfta',
    title: 'BootCamp On DFTA : Drone Flight Technology',
    issuer: 'SwaYaan & MeitY',
    description:
      'Bootcamp covering Drone Flight Technology under the aegis of SwaYaan and MeitY (Award of Honor — Highest Scorer).',
    url: 'https://drive.google.com/drive/folders/1ZG3qce9-zCwdvs8f8mCYctG9PcZqfV3N',
    featured: true,
  },
  {
    id: 'cert-python-ds',
    title: 'Python For Data Science',
    issuer: 'MSME - Technology Center',
    description:
      'Python programming with data science applications by MSME - Technology center.',
    url: 'https://drive.google.com/drive/folders/1ZG3qce9-zCwdvs8f8mCYctG9PcZqfV3N',
  },
  {
    id: 'cert-qml',
    title: 'FDP Quantum Machine Learning',
    issuer: 'Faculty Development Program',
    description:
      'Certification in quantum ML : theory, implementation and practical application.',
    url: 'https://drive.google.com/drive/folders/1ZG3qce9-zCwdvs8f8mCYctG9PcZqfV3N',
  },
  {
    id: 'cert-mobile',
    title: 'Certified IOS And Android Developer',
    issuer: 'WhiteHat Jr',
    description:
      'Certification for developing applications on iOS and Android platforms by WhiteHat Jr.',
    url: 'https://drive.google.com/drive/folders/1ZG3qce9-zCwdvs8f8mCYctG9PcZqfV3N',
  },
  {
    id: 'cert-game',
    title: 'Certified Game Developer',
    issuer: 'WhiteHat Jr',
    description: 'Certification in game development by WhiteHat Jr.',
    url: 'https://drive.google.com/drive/folders/1ZG3qce9-zCwdvs8f8mCYctG9PcZqfV3N',
  },
  {
    id: 'cert-uiux',
    title: 'Certified UI/UX Designer',
    issuer: 'WhiteHat Jr',
    description:
      'Certification in user interface and user experience design by WhiteHat Jr.',
    url: 'https://drive.google.com/drive/folders/1ZG3qce9-zCwdvs8f8mCYctG9PcZqfV3N',
  },
];

export const NAV_SECTIONS = [
  { id: 'home', label: 'Home', sector: '01' },
  { id: 'about', label: 'Education', sector: '02' },
  { id: 'experience', label: 'Experience', sector: '03' },
  { id: 'projects', label: 'Projects', sector: '04' },
  { id: 'skills', label: 'Skills', sector: '05' },
  { id: 'certifications', label: 'Certifications', sector: '06' },
  { id: 'github', label: 'GitHub', sector: '07' },
  { id: 'contact', label: 'Contact', sector: '08' },
] as const;

export const TOTAL_SKILL_COUNT = SKILL_CATEGORIES.reduce(
  (sum, cat) => sum + cat.skills.length,
  0
);
