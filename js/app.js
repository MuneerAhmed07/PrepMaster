// Change this password before publishing. Client-side password checks are not secure authentication.
const ADMIN_PASSWORD = "ChangeMe123!";
let currentCategoryId = null;
const pageIds = ["homePage","subcategoryPage","quizPage","loginPage","adminPage"];
function showPage(id) {
  pageIds.forEach(page => document.getElementById(page)?.classList.add("hidden"));
  document.getElementById(id)?.classList.remove("hidden");
  window.scrollTo({top:0,behavior:"smooth"});
}
function showHome(){ showPage("homePage"); renderCategories(); }
function getCategoryIcon(name) {
  const n = name.toLowerCase();
  if(n.includes("fia")) return "🛡️";
  if(n.includes("ppsc")||n.includes("fpsc")||n.includes("css")) return "🏛️";
  if(n.includes("computer")||n.includes("it")) return "💻";
  if(n.includes("english")) return "📖";
  if(n.includes("math")) return "🔢";
  if(n.includes("pakistan")) return "🇵🇰";
  return "📚";
}
function renderCategories() {
  const grid=document.getElementById("categoryGrid"); if(!grid)return;
  grid.innerHTML=database.categories.length ? database.categories.map(c=>{
    const count=database.subcategories.filter(s=>s.categoryId===c.id).length;
    return `<article class="category-card" onclick="showSubcategories('${c.id}')"><div class="category-icon">${getCategoryIcon(c.name)}</div><h3>${escapeHTML(c.name)}</h3><p>${escapeHTML(c.description||"Explore MCQs")}</p><div class="card-footer">${count} Collections →</div></article>`;
  }).join("") : `<div class="empty">No categories available yet.</div>`;
}
function showSubcategories(id) {
  currentCategoryId=id;
  const cat=database.categories.find(c=>c.id===id); if(!cat){showHome();return;}
  document.getElementById("subcategoryHeading").textContent=cat.name+" Subcategories";
  const subs=database.subcategories.filter(s=>s.categoryId===id);
  document.getElementById("subcategoryGrid").innerHTML=subs.length?subs.map(s=>{
    const count=database.questions.filter(q=>q.subcategoryId===s.id).length;
    return `<article class="category-card" onclick="startQuiz('${s.id}')"><div class="category-icon">📝</div><h3>${escapeHTML(s.name)}</h3><p>${escapeHTML(s.description||"Practice MCQs")}</p><div class="card-footer">${count} Questions →</div></article>`;
  }).join(""):`<div class="empty">No subcategories found.</div>`;
  showPage("subcategoryPage");
}
function showAdmin(){
  if(sessionStorage.getItem("prep_admin")==="true") openDashboard();
  else {showPage("loginPage");document.getElementById("loginMessage").textContent="";document.getElementById("adminPassword").value="";}
}
document.getElementById("loginForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(document.getElementById("adminPassword").value===ADMIN_PASSWORD){
    sessionStorage.setItem("prep_admin","true");openDashboard();
  }else document.getElementById("loginMessage").textContent="Incorrect password. Please try again.";
});
function adminLogout(){sessionStorage.removeItem("prep_admin");showHome();}
document.addEventListener("DOMContentLoaded",async()=>{await loadDatabase();renderCategories();});
