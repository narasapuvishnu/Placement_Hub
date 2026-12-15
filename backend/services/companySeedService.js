const Company = require("../models/Company");

const expandedCompanies = [
  // Product-Based Companies
  {
    name: "Meta",
    website: "https://www.metacareers.com",
    industry: "Big Tech / Social & AI",
    headquarters: "Menlo Park, CA, USA",
    description: "Meta builds technologies that help people connect, find communities, and grow businesses.",
    difficulty: "Very Hard",
    hiringRoles: ["Software Engineer (E3/E4)", "Production Engineer", "Data Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Technical Screen", roundType: "Technical", duration: "45 mins", description: "2 medium-to-hard DSA problems focusing on trees, graphs, and strings.", tips: "Aim to solve both problems cleanly with optimal complexity." },
      { roundNumber: 2, name: "Onsite Loop (Coding + Design + Behavioral)", roundType: "Technical & System Design", duration: "45 mins each", description: "2 coding rounds, 1 system design (E4+), and 1 behavioral round.", tips: "Verify edge cases and dry-run your code." }
    ],
    frequentTopics: ["Trees & Graphs", "Sliding Window", "Dynamic Programming", "System Design"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Apple",
    website: "https://jobs.apple.com",
    industry: "Consumer Hardware & Software",
    headquarters: "Cupertino, CA, USA",
    description: "Apple designs and develops consumer electronics, software, and cloud services.",
    difficulty: "Hard",
    hiringRoles: ["Software Engineer", "iOS / macOS Engineer", "Cloud Infrastructure Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Recruiter & Technical Phone Screen", roundType: "Technical", duration: "45 mins", description: "Team-specific coding and CS fundamentals.", tips: "Know OS, memory management, and concurrency basics." },
      { roundNumber: 2, name: "Onsite Panel", roundType: "Technical & Domain", duration: "4-5 rounds", description: "Data structures, domain deep-dive, and architecture.", tips: "Be ready to explain projects in depth." }
    ],
    frequentTopics: ["Arrays & Strings", "OS & Concurrency", "System Design", "OOP"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Netflix",
    website: "https://jobs.netflix.com",
    industry: "Streaming & Entertainment Tech",
    headquarters: "Los Gatos, CA, USA",
    description: "Netflix is a global streaming entertainment service powered by cloud-native microservices.",
    difficulty: "Very Hard",
    hiringRoles: ["Software Engineer", "Distributed Systems Engineer", "UI Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Technical Screen", roundType: "Technical", duration: "60 mins", description: "Practical coding and distributed systems fundamentals.", tips: "Focus on reliability, observability, and clean code." },
      { roundNumber: 2, name: "Culture & Architecture Loop", roundType: "System Design & Culture", duration: "4 rounds", description: "Deep system design and Netflix culture memo alignment.", tips: "Demonstrate ownership and candid communication." }
    ],
    frequentTopics: ["Distributed Systems", "Microservices", "Caching & CDN", "Java / Node.js"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Adobe",
    website: "https://careers.adobe.com",
    industry: "Digital Media & Cloud Software",
    headquarters: "San Jose, CA, USA",
    description: "Adobe creates creative, document, and digital experience software.",
    difficulty: "Hard",
    hiringRoles: ["Member of Technical Staff (MTS-1)", "Software Engineer", "Frontend Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Online Assessment", roundType: "Online Assessment", duration: "90 mins", description: "Aptitude, CS fundamentals, and 2-3 coding questions.", tips: "Practice bit manipulation, arrays, and OS." },
      { roundNumber: 2, name: "Technical Rounds (2-3)", roundType: "Technical", duration: "45-60 mins", description: "DSA, OOP, and project architecture.", tips: "Be strong in C++/Java and OS concepts." }
    ],
    frequentTopics: ["Arrays & Strings", "Trees", "OOP", "Operating Systems"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Salesforce",
    website: "https://careers.salesforce.com",
    industry: "Enterprise Cloud CRM",
    headquarters: "San Francisco, CA, USA",
    description: "Salesforce is an enterprise cloud computing and CRM leader.",
    difficulty: "Hard",
    hiringRoles: ["Associate Member of Technical Staff (AMTS)", "Software Engineer", "Intern"],
    interviewRounds: [
      { roundNumber: 1, name: "HackerRank OA", roundType: "Online Assessment", duration: "75 mins", description: "2-3 DSA problems.", tips: "Focus on greedy, DP, and graphs." },
      { roundNumber: 2, name: "Technical + Hiring Manager", roundType: "Technical & HR", duration: "2-3 rounds", description: "DSA, DBMS, OOP, and behavioral.", tips: "Highlight scalable projects." }
    ],
    frequentTopics: ["DSA", "DBMS & SQL", "OOP", "Java"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Oracle",
    website: "https://careers.oracle.com",
    industry: "Database & Enterprise Cloud",
    headquarters: "Austin, TX, USA",
    description: "Oracle provides database software, cloud engineered systems, and enterprise applications.",
    difficulty: "Medium-Hard",
    hiringRoles: ["Member of Technical Staff", "Applications Developer", "Cloud Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Online Test", roundType: "Online Assessment", duration: "90 mins", description: "MCQs on CS fundamentals, SQL, and coding.", tips: "Revise DBMS, OS, and Java." },
      { roundNumber: 2, name: "Technical & HR Rounds", roundType: "Technical", duration: "2-3 rounds", description: "DSA, SQL queries, and system fundamentals.", tips: "Be thorough with SQL joins and normalization." }
    ],
    frequentTopics: ["SQL & DBMS", "Java", "Data Structures", "Operating Systems"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Atlassian",
    website: "https://www.atlassian.com/company/careers",
    industry: "Collaboration & Developer Tools",
    headquarters: "Sydney, Australia",
    description: "Atlassian builds Jira, Confluence, Bitbucket, and Trello for software teams.",
    difficulty: "Very Hard",
    hiringRoles: ["Software Engineer (P30/P40)", "Backend Engineer", "Frontend Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Karat / HackerRank OA", roundType: "Online Assessment", duration: "60-90 mins", description: "Practical coding and data structure design.", tips: "Write clean, modular, testable code." },
      { roundNumber: 2, name: "Code Design + System Design + Values", roundType: "Technical & Values", duration: "3-4 rounds", description: "Rate limiter / file system design, HLD, and Atlassian values.", tips: "Focus on clean APIs and modularity." }
    ],
    frequentTopics: ["Code Design (LLD)", "HashMap & Heap", "System Design", "Concurrency"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Flipkart",
    website: "https://www.flipkartcareers.com",
    industry: "E-Commerce",
    headquarters: "Bengaluru, India",
    description: "Flipkart is one of India's leading e-commerce marketplaces.",
    difficulty: "Hard",
    hiringRoles: ["SDE-1", "SDE Intern", "Data Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Online Coding Round", roundType: "Online Assessment", duration: "90 mins", description: "3 DSA problems (medium-hard).", tips: "Practice graphs, DP, and sliding window." },
      { roundNumber: 2, name: "Machine Coding + Problem Solving + Hiring Manager", roundType: "Technical", duration: "3 rounds", description: "90-min LLD machine coding round + DSA + HM.", tips: "Write working, extensible OOP code for machine coding." }
    ],
    frequentTopics: ["Machine Coding (LLD)", "Graphs & DP", "OOP", "Concurrency"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Walmart",
    website: "https://careers.walmart.com",
    industry: "Retail Tech & E-Commerce",
    headquarters: "Bentonville, AR, USA / Bengaluru, India",
    description: "Walmart Global Tech powers large-scale retail and e-commerce systems.",
    difficulty: "Medium-Hard",
    hiringRoles: ["Software Engineer II/III", "SDE Intern", "Data Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "HackerEarth / Sparkplug OA", roundType: "Online Assessment", duration: "90 mins", description: "Coding + CS MCQs.", tips: "Focus on Java, SQL, and arrays." },
      { roundNumber: 2, name: "Technical & HM Rounds", roundType: "Technical", duration: "2-3 rounds", description: "DSA, Java/Spring Boot, and system basics.", tips: "Explain trade-offs clearly." }
    ],
    frequentTopics: ["Java & Spring Boot", "DSA", "SQL", "System Design"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "PayPal",
    website: "https://careers.pypl.com",
    industry: "FinTech & Payments",
    headquarters: "San Jose, CA, USA",
    description: "PayPal operates a global digital payments platform.",
    difficulty: "Hard",
    hiringRoles: ["Software Engineer 1", "Backend Engineer", "SDE Intern"],
    interviewRounds: [
      { roundNumber: 1, name: "HackerRank OA", roundType: "Online Assessment", duration: "75 mins", description: "2 coding questions.", tips: "Focus on strings, arrays, and hash maps." },
      { roundNumber: 2, name: "Technical Rounds (2-3)", roundType: "Technical", duration: "45-60 mins", description: "DSA, REST APIs, and database design.", tips: "Know transaction consistency and idempotency." }
    ],
    frequentTopics: ["DSA", "REST APIs", "SQL & Transactions", "Java / Node.js"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Goldman Sachs",
    website: "https://www.goldmansachs.com/careers",
    industry: "Investment Banking & FinTech",
    headquarters: "New York, NY, USA",
    description: "Goldman Sachs is a global financial institution with a large engineering division.",
    difficulty: "Hard",
    hiringRoles: ["Analyst (Software Engineering)", "Summer Analyst Intern"],
    interviewRounds: [
      { roundNumber: 1, name: "HackerRank OA", roundType: "Online Assessment", duration: "90-120 mins", description: "Coding + Math/Quant MCQs.", tips: "Practice DP, probability, and arrays." },
      { roundNumber: 2, name: "CoderPad + Superday", roundType: "Technical", duration: "2-3 rounds", description: "Live coding, CS fundamentals, and behavioral.", tips: "Write clean edge-case-free code." }
    ],
    frequentTopics: ["Dynamic Programming", "Arrays & Strings", "Probability & Quant", "OOP"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "JPMorgan Chase",
    website: "https://careers.jpmorgan.com",
    industry: "Financial Services & Tech",
    headquarters: "New York, NY, USA",
    description: "JPMorgan Chase builds enterprise financial systems and cloud platforms.",
    difficulty: "Medium-Hard",
    hiringRoles: ["Software Engineer Program (SEP)", "Code for Good Intern"],
    interviewRounds: [
      { roundNumber: 1, name: "HackerRank OA / Code for Good", roundType: "Online Assessment", duration: "60 mins", description: "2 coding problems + HireVue / Hackathon.", tips: "Focus on teamwork during Code for Good." },
      { roundNumber: 2, name: "Technical & Behavioral", roundType: "Technical", duration: "45 mins", description: "DSA, OOP, and project discussion.", tips: "Know your resume projects thoroughly." }
    ],
    frequentTopics: ["Arrays & HashMaps", "Java / Python", "SQL", "Teamwork"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Razorpay",
    website: "https://razorpay.com/jobs/",
    industry: "FinTech / Payments",
    headquarters: "Bengaluru, India",
    description: "Razorpay provides payment gateway and banking infrastructure for Indian businesses.",
    difficulty: "Hard",
    hiringRoles: ["SDE-1", "Backend Engineer", "Frontend Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Machine Coding / OA", roundType: "Technical", duration: "90 mins", description: "LLD machine coding or DSA assessment.", tips: "Focus on clean, modular design." },
      { roundNumber: 2, name: "DSA + System Design + HM", roundType: "Technical", duration: "3 rounds", description: "Problem solving, API design, and culture fit.", tips: "Understand payment webhooks and idempotency." }
    ],
    frequentTopics: ["LLD", "REST APIs", "Databases", "DSA"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Swiggy",
    website: "https://careers.swiggy.com",
    industry: "Food Delivery & Quick Commerce",
    headquarters: "Bengaluru, India",
    description: "Swiggy is India's leading on-demand convenience and food delivery platform.",
    difficulty: "Hard",
    hiringRoles: ["SDE-1", "Backend Engineer", "Frontend Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Online Coding / Machine Coding", roundType: "Online Assessment", duration: "90 mins", description: "DSA + LLD problem.", tips: "Practice clean OOP and design patterns." },
      { roundNumber: 2, name: "Problem Solving & HM", roundType: "Technical", duration: "2-3 rounds", description: "Graphs, trees, and scalability.", tips: "Discuss real-world trade-offs." }
    ],
    frequentTopics: ["LLD & Design Patterns", "Graphs", "Caching", "Microservices"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Zomato",
    website: "https://www.zomato.com/careers",
    industry: "Food Tech & Delivery",
    headquarters: "Gurugram, India",
    description: "Zomato connects customers, restaurant partners, and delivery partners across India.",
    difficulty: "Hard",
    hiringRoles: ["SDE-1", "Backend Developer", "iOS/Android Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Technical Screen", roundType: "Technical", duration: "60 mins", description: "DSA + SQL/Backend fundamentals.", tips: "Focus on optimization." },
      { roundNumber: 2, name: "System & HM Rounds", roundType: "Technical", duration: "2 rounds", description: "Architecture, databases, and ownership.", tips: "Be ready to discuss past impact." }
    ],
    frequentTopics: ["DSA", "SQL", "Backend Architecture", "Caching"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "D. E. Shaw",
    website: "https://www.deshawindia.com/careers",
    industry: "Quantitative Finance & Tech",
    headquarters: "New York, NY / Hyderabad, India",
    description: "The D. E. Shaw group is a global investment and technology development firm.",
    difficulty: "Very Hard",
    hiringRoles: ["Member Technical", "Software Developer Intern"],
    interviewRounds: [
      { roundNumber: 1, name: "HackerRank OA", roundType: "Online Assessment", duration: "90 mins", description: "Hard DSA + CS MCQs.", tips: "Master DP, graphs, and OS/CN." },
      { roundNumber: 2, name: "Technical Panels (3-4)", roundType: "Technical", duration: "60 mins each", description: "Deep CS fundamentals, puzzles, and algorithmic coding.", tips: "Expect deep follow-ups on complexity." }
    ],
    frequentTopics: ["Dynamic Programming", "Graphs", "OS & Networks", "C++ / Java"],
    salaryRange: "Refer to official offer"
  },

  // Service-Based Companies
  {
    name: "TCS",
    website: "https://www.tcs.com/careers",
    industry: "IT Services & Consulting",
    headquarters: "Mumbai, India",
    description: "Tata Consultancy Services hires freshers primarily through TCS Free NQT into Ninja, Digital, and Prime tracks.",
    difficulty: "Easy-Medium",
    hiringRoles: ["TCS Ninja (Assistant System Engineer)", "TCS Digital", "TCS Prime"],
    interviewRounds: [
      { roundNumber: 1, name: "TCS NQT (Foundation + Advanced)", roundType: "Online Assessment", duration: "190 mins", description: "Numerical, Verbal, Reasoning, plus Advanced Coding (2 problems) for Digital/Prime.", tips: "Score high in Advanced Coding to qualify for Digital or Prime." },
      { roundNumber: 2, name: "Technical + Managerial + HR Interview", roundType: "Technical & HR", duration: "30-45 mins", description: "Core CS (OOP, DBMS, SQL), resume projects, and basic coding.", tips: "Be thorough with your final-year project and SQL queries." }
    ],
    frequentTopics: ["Quantitative Aptitude", "Arrays & Strings", "SQL & DBMS", "OOP"],
    salaryRange: "Ninja / Digital / Prime tracks"
  },
  {
    name: "Infosys",
    website: "https://www.infosys.com/careers",
    industry: "IT Services & Consulting",
    headquarters: "Bengaluru, India",
    description: "Infosys recruits engineering graduates across Systems Engineer (SE), Digital Specialist Engineer (DSE), and Specialist Programmer (SP L1/L2/L3) including HackWithInfy.",
    difficulty: "Medium",
    hiringRoles: ["Systems Engineer (SE)", "Digital Specialist Engineer (DSE)", "Specialist Programmer (SP L1/L2/L3)"],
    interviewRounds: [
      { roundNumber: 1, name: "Infosys Online Test / HackWithInfy", roundType: "Online Assessment", duration: "100-180 mins", description: "Aptitude + Reasoning for SE; 3 competitive coding problems for HackWithInfy (DSE/SP).", tips: "Practice DP, greedy, and graphs for SP roles." },
      { roundNumber: 2, name: "Technical & HR Interview", roundType: "Technical & HR", duration: "30-45 mins", description: "Coding, DBMS, OOP, and behavioral questions.", tips: "Explain your projects and preferred language clearly." }
    ],
    frequentTopics: ["Greedy & DP", "Aptitude & Puzzles", "DBMS & SQL", "OOP"],
    salaryRange: "SE / DSE / SP L1-L3 tracks"
  },
  {
    name: "Wipro",
    website: "https://careers.wipro.com",
    industry: "IT Services & Consulting",
    headquarters: "Bengaluru, India",
    description: "Wipro hires freshers through NLTH / Elite fresher recruitment programs.",
    difficulty: "Easy-Medium",
    hiringRoles: ["Project Engineer", "Software Engineer (Elite / Turbo)"],
    interviewRounds: [
      { roundNumber: 1, name: "Online Assessment", roundType: "Online Assessment", duration: "128 mins", description: "Aptitude, essay writing, and 2 coding questions.", tips: "Manage time across all sections." },
      { roundNumber: 2, name: "Technical + HR", roundType: "Technical & HR", duration: "30 mins", description: "Basic programming, DBMS, and communication.", tips: "Be clear and concise." }
    ],
    frequentTopics: ["Aptitude", "Basic Coding", "DBMS", "Communication"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Accenture",
    website: "https://www.accenture.com/in-en/careers",
    industry: "Consulting & IT Services",
    headquarters: "Dublin, Ireland",
    description: "Accenture hires freshers for Associate Software Engineer (ASE) and Advanced Associate Software Engineer (AASE) roles.",
    difficulty: "Easy-Medium",
    hiringRoles: ["Associate Software Engineer (ASE)", "Advanced Associate Software Engineer (AASE)"],
    interviewRounds: [
      { roundNumber: 1, name: "Cognitive, Technical & Coding Assessment", roundType: "Online Assessment", duration: "90 + 45 mins", description: "Aptitude, pseudocode, networking/cloud MCQs, and 2 coding questions.", tips: "Practice pseudocode tracing." },
      { roundNumber: 2, name: "Communication + Interview", roundType: "HR & Technical", duration: "30 mins", description: "Project discussion and behavioral questions.", tips: "Highlight teamwork and adaptability." }
    ],
    frequentTopics: ["Pseudocode", "Aptitude", "Basic DSA", "Cloud & Networking"],
    salaryRange: "ASE / AASE tracks"
  },
  {
    name: "Cognizant",
    website: "https://careers.cognizant.com",
    industry: "IT Services & Consulting",
    headquarters: "Teaneck, NJ, USA",
    description: "Cognizant recruits freshers through GenC, GenC Elevate, GenC Pro, and GenC Next tracks.",
    difficulty: "Easy-Medium",
    hiringRoles: ["GenC", "GenC Elevate", "GenC Next"],
    interviewRounds: [
      { roundNumber: 1, name: "GenC Assessment", roundType: "Online Assessment", duration: "120 mins", description: "Aptitude, communication, SQL, and coding (for Elevate/Next).", tips: "Practice SQL queries and Java/Python basics." },
      { roundNumber: 2, name: "Technical & HR Interview", roundType: "Technical & HR", duration: "30-40 mins", description: "Core Java/Python, SQL, and project walk-through.", tips: "Know OOP principles." }
    ],
    frequentTopics: ["Java / Python", "SQL", "Aptitude", "OOP"],
    salaryRange: "GenC / Elevate / Next tracks"
  },
  {
    name: "Capgemini",
    website: "https://www.capgemini.com/careers/",
    industry: "IT Consulting",
    headquarters: "Paris, France",
    description: "Capgemini hires engineering graduates via its Exceller campus recruitment process.",
    difficulty: "Easy-Medium",
    hiringRoles: ["Analyst", "Senior Analyst", "Software Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Technical + Game-Based Aptitude", roundType: "Online Assessment", duration: "90 mins", description: "Pseudocode, English, game-based cognitive tests, and coding.", tips: "Practice pseudocode and cognitive games." },
      { roundNumber: 2, name: "Technical & HR", roundType: "Technical & HR", duration: "30 mins", description: "Core CS and project questions.", tips: "Stay calm and structured." }
    ],
    frequentTopics: ["Pseudocode", "Cognitive Games", "SQL", "OOP"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "HCLTech",
    website: "https://www.hcltech.com/careers",
    industry: "IT Services",
    headquarters: "Noida, India",
    description: "HCLTech provides IT, engineering, and cloud services globally.",
    difficulty: "Easy-Medium",
    hiringRoles: ["Graduate Engineer Trainee (GET)", "Software Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Online Aptitude & Technical Test", roundType: "Online Assessment", duration: "75 mins", description: "Quant, logical, and basic programming.", tips: "Focus on accuracy." },
      { roundNumber: 2, name: "Technical & HR", roundType: "Technical & HR", duration: "30 mins", description: "C/Java/Python basics and project discussion.", tips: "Be confident." }
    ],
    frequentTopics: ["Aptitude", "C / Java", "DBMS", "Networking"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Tech Mahindra",
    website: "https://careers.techmahindra.com",
    industry: "IT Services & Telecom",
    headquarters: "Pune, India",
    description: "Tech Mahindra delivers digital transformation and consulting services.",
    difficulty: "Easy-Medium",
    hiringRoles: ["Associate Software Engineer", "Graduate Engineer Trainee"],
    interviewRounds: [
      { roundNumber: 1, name: "Aptitude + Technical + Psychometric", roundType: "Online Assessment", duration: "90 mins", description: "Aptitude, English, and basic coding.", tips: "Practice basic string/array problems." },
      { roundNumber: 2, name: "Technical & HR", roundType: "Technical & HR", duration: "30 mins", description: "OOP, DBMS, and communication.", tips: "Explain projects clearly." }
    ],
    frequentTopics: ["Aptitude", "OOP", "SQL", "Communication"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "LTIMindtree",
    website: "https://www.ltimindtree.com/careers/",
    industry: "IT Services & Consulting",
    headquarters: "Mumbai, India",
    description: "LTIMindtree is a global technology consulting and digital solutions company.",
    difficulty: "Easy-Medium",
    hiringRoles: ["Graduate Engineer Trainee", "Software Engineer"],
    interviewRounds: [
      { roundNumber: 1, name: "Online Assessment", roundType: "Online Assessment", duration: "90 mins", description: "Aptitude, CS fundamentals, and 1-2 coding problems.", tips: "Practice arrays and strings." },
      { roundNumber: 2, name: "Technical & HR", roundType: "Technical & HR", duration: "30 mins", description: "Java/Python, SQL, and project.", tips: "Revise DBMS." }
    ],
    frequentTopics: ["Java / Python", "SQL", "Aptitude", "DSA Basics"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Deloitte",
    website: "https://www2.deloitte.com/in/en/careers.html",
    industry: "Consulting & Technology",
    headquarters: "London, UK",
    description: "Deloitte USI & India hire freshers through Deloitte NLA (National Level Assessment) for Analyst roles.",
    difficulty: "Medium",
    hiringRoles: ["Analyst (Deloitte NLA)", "Associate Analyst", "Technology Consultant"],
    interviewRounds: [
      { roundNumber: 1, name: "Deloitte NLA Online Test", roundType: "Online Assessment", duration: "90 mins", description: "Aptitude, logical reasoning, verbal, and coding.", tips: "Balance speed and accuracy." },
      { roundNumber: 2, name: "Technical + JAM / HR", roundType: "Technical & HR", duration: "30-40 mins", description: "Resume deep-dive, SQL/Python, and communication.", tips: "Highlight analytical thinking." }
    ],
    frequentTopics: ["Aptitude", "SQL", "Python / Java", "Communication"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "IBM",
    website: "https://www.ibm.com/careers",
    industry: "Enterprise Tech & Cloud/AI",
    headquarters: "Armonk, NY, USA",
    description: "IBM builds hybrid cloud, AI, and enterprise software solutions.",
    difficulty: "Medium",
    hiringRoles: ["Associate System Engineer", "Software Developer", "Data Scientist"],
    interviewRounds: [
      { roundNumber: 1, name: "HackerRank Coding + Cognitive", roundType: "Online Assessment", duration: "75 mins", description: "1-2 coding questions + English.", tips: "Practice string/array manipulation." },
      { roundNumber: 2, name: "Technical & Managerial", roundType: "Technical & HR", duration: "40 mins", description: "DSA, DBMS, and project architecture.", tips: "Be ready to write code live." }
    ],
    frequentTopics: ["Strings & Arrays", "SQL", "OOP", "Cloud Basics"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Hexaware",
    website: "https://jobs.hexaware.com",
    industry: "IT Services",
    headquarters: "Navi Mumbai, India",
    description: "Hexaware is a global technology and business process services company.",
    difficulty: "Easy",
    hiringRoles: ["Graduate Engineer Trainee (GET)", "Premier Graduate Engineer Trainee (PGET)"],
    interviewRounds: [
      { roundNumber: 1, name: "Online Test + Communication", roundType: "Online Assessment", duration: "90 mins", description: "Aptitude, domain MCQs, and coding.", tips: "Focus on communication round too." },
      { roundNumber: 2, name: "Technical & HR", roundType: "Technical & HR", duration: "30 mins", description: "Basic coding and projects.", tips: "Keep answers clear." }
    ],
    frequentTopics: ["Aptitude", "Core Java", "SQL", "Communication"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Virtusa",
    website: "https://www.virtusa.com/careers",
    industry: "IT Services & Digital Engineering",
    headquarters: "Southborough, MA, USA",
    description: "Virtusa provides digital engineering and IT outsourcing services.",
    difficulty: "Easy-Medium",
    hiringRoles: ["Associate Engineer", "NeuralHack Winner"],
    interviewRounds: [
      { roundNumber: 1, name: "Online Coding & Aptitude", roundType: "Online Assessment", duration: "90 mins", description: "Java/SQL/DSA coding.", tips: "Practice Java collections." },
      { roundNumber: 2, name: "Technical & HR", roundType: "Technical & HR", duration: "30 mins", description: "OOP, SQL, and project.", tips: "Revise core Java." }
    ],
    frequentTopics: ["Java", "SQL", "OOP", "Aptitude"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "CGI",
    website: "https://www.cgi.com/en/careers",
    industry: "IT & Business Consulting",
    headquarters: "Montreal, Canada",
    description: "CGI is a global IT and business consulting services firm.",
    difficulty: "Easy-Medium",
    hiringRoles: ["Associate Software Engineer", "Junior Developer"],
    interviewRounds: [
      { roundNumber: 1, name: "Online Assessment", roundType: "Online Assessment", duration: "60 mins", description: "Aptitude and technical MCQs.", tips: "Review DBMS and OOP." },
      { roundNumber: 2, name: "Technical & HR", roundType: "Technical & HR", duration: "30 mins", description: "Project and core CS.", tips: "Be concise." }
    ],
    frequentTopics: ["Aptitude", "SQL", "OOP", "Java / Python"],
    salaryRange: "Refer to official offer"
  },
  {
    name: "Zoho",
    website: "https://www.zoho.com/careers/",
    industry: "SaaS & Enterprise Software",
    headquarters: "Chennai, India",
    description: "Zoho builds a comprehensive suite of cloud-based business and productivity applications.",
    difficulty: "Medium-Hard",
    hiringRoles: ["Software Developer", "Member Technical Staff"],
    interviewRounds: [
      { roundNumber: 1, name: "Aptitude + C/Java Output", roundType: "Online Assessment", duration: "90 mins", description: "Puzzles, pointers, and output tracing.", tips: "Practice C/Java output questions." },
      { roundNumber: 2, name: "Basic & Advanced Programming", roundType: "Technical", duration: "2-3 hours", description: "Hands-on coding without built-in library shortcuts, plus LLD console app.", tips: "Write clean modular console apps (e.g., Railway/Taxi booking)." }
    ],
    frequentTopics: ["C/Java Pointers & Loops", "Console App LLD", "Arrays & Strings", "Puzzles"],
    salaryRange: "Refer to official offer"
  },
];

const ensureCompaniesSeeded = async () => {
  try {
    let added = 0;
    for (const c of expandedCompanies) {
      const exists = await Company.findOne({ name: { $regex: new RegExp(`^${c.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") } });
      if (!exists) {
        await Company.create(c);
        added += 1;
      }
    }
    if (added > 0) {
      console.log(`[CompanySeed] Added ${added} new companies.`);
    }
  } catch (err) {
    console.error("[CompanySeed] Error seeding companies:", err.message);
  }
};

module.exports = { ensureCompaniesSeeded, expandedCompanies };
