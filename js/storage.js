const STORAGE_KEY = "prepmaster_database_v2";
const DATA_FILES = {
  categories: "data/categories.json",
  subcategories: "data/subcategories.json",
  questions: "data/questions.json"
};
const demoData = {
  categories: [
  {
    "id": "cat1",
    "name": "FIA",
    "description": "Federal Investigation Agency preparation"
  },
  {
    "id": "cat2",
    "name": "PPSC",
    "description": "Punjab Public Service Commission"
  },
  {
    "id": "cat3",
    "name": "FPSC",
    "description": "Federal Public Service Commission"
  },
  {
    "id": "cat4",
    "name": "NTS",
    "description": "National Testing Service"
  },
  {
    "id": "cat5",
    "name": "CSS",
    "description": "Central Superior Services"
  }
],
  subcategories: [
  {
    "id": "sub1",
    "categoryId": "cat1",
    "name": "FIA General Knowledge",
    "description": "General knowledge questions"
  },
  {
    "id": "sub2",
    "categoryId": "cat1",
    "name": "FIA English MCQs",
    "description": "English grammar and vocabulary"
  },
  {
    "id": "sub3",
    "categoryId": "cat2",
    "name": "PPSC General Knowledge",
    "description": "General knowledge practice"
  }
],
  questions: [
  {
    "id": "q1",
    "subcategoryId": "sub1",
    "title": "What is the capital of Pakistan?",
    "options": [
      "Lahore",
      "Islamabad",
      "Karachi",
      "Peshawar"
    ],
    "correct": 1,
    "description": "Islamabad is the capital city of Pakistan."
  },
  {
    "id": "q2",
    "subcategoryId": "sub1",
    "title": "Which is the largest province of Pakistan by area?",
    "options": [
      "Punjab",
      "Sindh",
      "Balochistan",
      "KPK"
    ],
    "correct": 2,
    "description": "Balochistan is the largest province by area."
  },
  {
    "id": "q3",
    "subcategoryId": "sub2",
    "title": "Choose the synonym of Abundant.",
    "options": [
      "Rare",
      "Plentiful",
      "Weak",
      "Small"
    ],
    "correct": 1,
    "description": "Abundant means plentiful or existing in large quantities."
  },
  {
    "id": "q4",
    "subcategoryId": "sub3",
    "title": "Which planet is known as the Red Planet?",
    "options": [
      "Venus",
      "Jupiter",
      "Mars",
      "Saturn"
    ],
    "correct": 2,
    "description": "Mars is known as the Red Planet due to its reddish appearance."
  }
]
};
let database = JSON.parse(JSON.stringify(demoData));

async function loadDatabase() {
  try {
    const [categories, subcategories, questions] = await Promise.all(
      Object.values(DATA_FILES).map(async path => {
        const response = await fetch(path, { cache: "no-store" });
        if (!response.ok) throw new Error("Could not load " + path);
        return response.json();
      })
    );
    const remote = { categories, subcategories, questions };
    validateDatabase(remote);
    database = remote;
    // Browser-local edits take precedence on the same device until JSON is republished.
    const local = localStorage.getItem(STORAGE_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      validateDatabase(parsed);
      database = parsed;
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
    }
  } catch (error) {
    console.warn("JSON loading fallback:", error.message);
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local);
        validateDatabase(parsed);
        database = parsed;
      } else {
        database = JSON.parse(JSON.stringify(demoData));
      }
    } catch {
      database = JSON.parse(JSON.stringify(demoData));
    }
  }
  return database;
}

function validateDatabase(data) {
  if (!data || !Array.isArray(data.categories) ||
      !Array.isArray(data.subcategories) || !Array.isArray(data.questions)) {
    throw new Error("Invalid database structure.");
  }
}
function downloadJSON(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function saveDatabase() {
  try {
    validateDatabase(database);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
    downloadJSON("categories.json", database.categories);
    setTimeout(() => downloadJSON("subcategories.json", database.subcategories), 350);
    setTimeout(() => downloadJSON("questions.json", database.questions), 700);
    showSaveNotice("Saved in this browser. Three JSON files are downloading; replace the files in your data folder and publish to GitHub.");
    return true;
  } catch (error) {
    console.error(error);
    alert("Could not save data: " + error.message);
    return false;
  }
}
function generateId() {
  return (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);
}
function showSaveNotice(message) {
  let el = document.getElementById("saveNotice");
  if (!el) {
    el = document.createElement("div");
    el.id = "saveNotice";
    el.className = "notice";
    document.querySelector("#adminPage .notice")?.before(el);
  }
  if (el) el.textContent = message;
}
