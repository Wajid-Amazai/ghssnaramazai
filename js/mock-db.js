/* ==========================================================================
   GHSS Nara Amazai Haripur - Mock Database Engine (LocalStorage CRUD)
   ========================================================================== */

const STORAGE_PREFIX = "ghss_db_";

// Initial seed data for the website to make it look professional immediately
const SEED_DATA = {
  schoolInfo: {
    name: "Govt. Higher Secondary School Nara Amazai",
    slogan: "Striving for Excellence, Empowering Minds",
    address: "Nara Amazai, Haripur District, Khyber Pakhtunkhwa, Pakistan",
    phone: "+92 995 123456",
    email: "info@ghssnaraamazai.edu.pk",
    totalStudents: "850+",
    totalTeachers: "35+",
    classesOffered: "6th to 12th (Science & Humanities)",
    establishmentYear: "1965"
  },
  principal: {
    name: "Muhammad Siddique",
    qualification: "M.A (English), M.Ed",
    message: "Welcome to Government Higher Secondary School Nara Amazai, Haripur. Our institution has been a beacon of light, providing quality education to the youth of this region for over five decades. We believe in nurturing not only academic excellence but also the moral and social character of our students, preparing them to be responsible citizens of Pakistan. Through our dedicated staff and modern curriculum, we ensure that every student receives the guidance they need to succeed.",
    photoURL: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=300"
  },
  vicePrincipal: {
    name: "Sajid Khan",
    qualification: "M.Sc (Physics), B.Ed",
    message: "At GHSS Nara Amazai, we strive to create a stimulating environment where students are encouraged to ask questions, explore subjects deeply, and develop critical thinking. In this digital era, we are focused on integrating modern learning resources alongside traditional sciences. I invite parents and students to actively engage with us in this journey of academic growth.",
    photoURL: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300"
  },
  formerPrincipals: [
    { id: "fp1", name: "Abdur Rehman Shah", servicePeriod: "1998 - 2005", photoURL: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200", order: 1 },
    { id: "fp2", name: "Prof. Khalid Mahmood", servicePeriod: "2005 - 2012", photoURL: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200", order: 2 },
    { id: "fp3", name: "Zahid Ahmed Qureshi", servicePeriod: "2012 - 2020", photoURL: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200", order: 3 }
  ],
  staff: [
    { id: "s1", name: "Dr. Tariq Mahmood", qualification: "Ph.D in Chemistry", designation: "SST (Science)", subject: "Chemistry", photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150", createdAt: Date.now() - 100000 },
    { id: "s2", name: "Imran Khan", qualification: "M.Sc Mathematics", designation: "SST (Maths)", subject: "Mathematics", photoURL: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150", createdAt: Date.now() - 90000 },
    { id: "s3", name: "Yasir Shah", qualification: "M.A English, B.Ed", designation: "SST (General)", subject: "English", photoURL: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150", createdAt: Date.now() - 80000 },
    { id: "s4", name: "Shakeel Ahmed", qualification: "M.Sc Physics", designation: "SST (Physics)", subject: "Physics", photoURL: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&q=80&w=150", createdAt: Date.now() - 70000 }
  ],
  booksNotes: [
    { id: "bn1", title: "Class 9th Physics Textbook", class: "9th", subject: "Physics", type: "Books", pdfURL: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", fileName: "class_9_physics.pdf", createdAt: Date.now() - 100000 },
    { id: "bn2", title: "Class 10th Math Notes - Chapter 1", class: "10th", subject: "Mathematics", type: "Notes", pdfURL: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", fileName: "class_10_math_ch1.pdf", createdAt: Date.now() - 90000 },
    { id: "bn3", title: "Class 12th Chemistry Past Papers (2025)", class: "12th", subject: "Chemistry", type: "PastPapers", pdfURL: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", fileName: "class_12_chem_pp.pdf", createdAt: Date.now() - 80000 },
    { id: "bn4", title: "Class 11th English Assignment", class: "11th", subject: "English", type: "Assignments", pdfURL: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", fileName: "class_11_eng_assign.pdf", createdAt: Date.now() - 70000 }
  ],
  achievements: [
    { id: "a1", title: "First Position in District Science Fair", description: "GHSS Nara Amazai secured the 1st position in the Haripur District Science Project Exhibition. Our class 10th science students designed a solar-powered water filtration system that received praise from district officers.", imageURL: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=600", date: "2026-05-15", createdAt: Date.now() - 100000 },
    { id: "a2", title: "Champions of Inter-School Sports Tournament", description: "Our school cricket team clinched the regional Inter-School Cricket Championship trophy, defeating GHSS Haripur in a thrilling final match by 3 wickets.", imageURL: "https://images.unsplash.com/photo-1531415080290-bc98523c1598?auto=format&fit=crop&q=80&w=600", date: "2026-04-20", createdAt: Date.now() - 90000 }
  ],
  notices: [
    { id: "n1", title: "Admission Open for Session 2026-27", description: "Admissions for Class 6th to Class 11th (Pre-Medical, Pre-Engineering, and General Groups) are now open. Prospectuses can be obtained from the school administration office from 9:00 AM to 1:00 PM. Last date for form submission is June 15, 2026.", date: "2026-05-28", isImportant: true, createdAt: Date.now() - 10000 },
    { id: "n2", title: "Summer Vacation Schedule", description: "As per the government notifications, the school will remain closed for summer vacations starting from June 1, 2026, to August 14, 2026. Online homework tasks have been uploaded in the Books & Notes section.", date: "2026-05-25", isImportant: false, createdAt: Date.now() - 20000 },
    { id: "n3", title: "Parent-Teacher Meeting (PTM)", description: "A Parent-Teacher Meeting is scheduled for Saturday, May 31, 2026, to discuss the progress of annual exams results. All parents are requested to attend the meeting between 8:30 AM to 12:30 PM.", date: "2026-05-20", isImportant: true, createdAt: Date.now() - 30000 }
  ],
  results: [
    { id: "r1", title: "Class 9th Board Annual Exam Result Sheet 2025", class: "9th", pdfURL: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", fileName: "result_9th_2025.pdf", createdAt: Date.now() - 100000 },
    { id: "r2", title: "Class 10th Matric Board Results 2025", class: "10th", pdfURL: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", fileName: "result_10th_2025.pdf", createdAt: Date.now() - 90000 },
    { id: "r3", title: "Class 12th Intermediate Annual Results 2025", class: "12th", pdfURL: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", fileName: "result_12th_2025.pdf", createdAt: Date.now() - 80000 }
  ],
  gallery: [
    { id: "g1", imageURL: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=600", category: "Building", caption: "The Junior Classes Building Wing", createdAt: Date.now() - 100000 },
    { id: "g2", imageURL: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&q=80&w=600", category: "Sports", caption: "Annual Sports Day Athletics Meet", createdAt: Date.now() - 90000 },
    { id: "g3", imageURL: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=600", category: "Classrooms", caption: "Science Laboratory Session", createdAt: Date.now() - 80000 },
    { id: "g4", imageURL: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&q=80&w=600", category: "Functions", caption: "Independence Day Celebrations 2025", createdAt: Date.now() - 70000 }
  ]
};

// Initialize DB with seed data if empty
function initDb() {
  for (const [key, value] of Object.entries(SEED_DATA)) {
    const itemKey = STORAGE_PREFIX + key;
    if (!localStorage.getItem(itemKey)) {
      localStorage.setItem(itemKey, JSON.stringify(value));
    }
  }
}

initDb();

// --- DB Operations ---

export const mockDb = {
  // Get an entire collection (or object for singletons like principal)
  get: (collectionName) => {
    const data = localStorage.getItem(STORAGE_PREFIX + collectionName);
    return data ? JSON.parse(data) : null;
  },

  // Save an entire collection/object (for updates to singletons)
  set: (collectionName, value) => {
    try {
      localStorage.setItem(STORAGE_PREFIX + collectionName, JSON.stringify(value));
      return value;
    } catch (e) {
      if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22) {
        throw new Error("Local Browser Storage is FULL. The file you are trying to upload is too large. Please use a smaller file, clear existing files from this page, or configure real Firebase keys.");
      }
      throw e;
    }
  },

  // Add an item to an array collection
  add: (collectionName, item) => {
    const data = mockDb.get(collectionName) || [];
    const newItem = {
      id: "mock_" + Math.random().toString(36).substr(2, 9),
      createdAt: Date.now(),
      ...item
    };
    data.push(newItem);
    mockDb.set(collectionName, data);
    return newItem;
  },

  // Update a single item in an array collection
  update: (collectionName, itemId, updatedFields) => {
    const data = mockDb.get(collectionName);
    if (!Array.isArray(data)) return null;
    
    const index = data.findIndex(item => item.id === itemId);
    if (index !== -1) {
      data[index] = { ...data[index], ...updatedFields };
      mockDb.set(collectionName, data);
      return data[index];
    }
    return null;
  },

  // Delete a single item from an array collection
  delete: (collectionName, itemId) => {
    const data = mockDb.get(collectionName);
    if (!Array.isArray(data)) return false;
    
    const filtered = data.filter(item => item.id !== itemId);
    mockDb.set(collectionName, filtered);
    return true;
  }
};
