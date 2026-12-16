const ADMIN_QUESTIONS_PER_PAGE=10;
let adminQuestionCurrentPage=1;
function openDashboard(){
  if(sessionStorage.getItem("prep_admin")!=="true"){showAdmin();return;}
  showPage("adminPage");updateStats();openAdminTab("categories");
}
function updateStats(){
  document.getElementById("dashboardStats").innerHTML=[
    ["Total Categories",database.categories.length],["Total Subcategories",database.subcategories.length],["Total MCQs",database.questions.length]
  ].map(([label,n])=>`<div class="stat-card"><span>${label}</span><strong>${n}</strong></div>`).join("");
}
function saveAndRefresh(tab){if(!saveDatabase())return;updateStats();openAdminTab(tab);}
function openAdminTab(tab,button){
  document.querySelectorAll(".side-link").forEach(b=>b.classList.remove("active"));
  if(button)button.classList.add("active");
  else {const buttons=[...document.querySelectorAll(".side-link")];const index=["categories","subcategories","questions","backup"].indexOf(tab);buttons[index]?.classList.add("active");}
  const c=document.getElementById("adminContent");
  if(tab==="categories")renderCategoryManager(c);
  if(tab==="subcategories")renderSubcategoryManager(c);
  if(tab==="questions")renderQuestionManager(c);
  if(tab==="backup")renderBackupManager(c);
}
function renderCategoryManager(content,editId=null){
  const item=database.categories.find(x=>x.id===editId);
  content.innerHTML=`<h2>${item?"Edit":"Add"} Category</h2><form id="categoryForm"><label>Category Name</label><input id="categoryName" required value="${escapeHTML(item?.name||"")}" placeholder="FIA, PPSC, FPSC"><label>Description</label><textarea id="categoryDescription">${escapeHTML(item?.description||"")}</textarea><button class="btn btn-primary">${item?"Update":"Add"} Category</button></form><hr><h3>All Categories (${database.categories.length})</h3><div class="admin-list">${database.categories.map(x=>`<div class="admin-item"><div><b>${escapeHTML(x.name)}</b><p>${escapeHTML(x.description||"")}</p></div><button class="small-btn" onclick="renderCategoryManager(document.getElementById('adminContent'),'${x.id}')">Edit</button><button class="small-btn delete" onclick="deleteCategory('${x.id}')">Delete</button></div>`).join("")||'<div class="empty">No categories yet.</div>'}</div>`;
  document.getElementById("categoryForm").onsubmit=e=>{e.preventDefault();const name=document.getElementById("categoryName").value.trim(),description=document.getElementById("categoryDescription").value.trim();if(database.categories.some(x=>x.name.toLowerCase()===name.toLowerCase()&&x.id!==editId)){alert("Category already exists.");return;}if(item){item.name=name;item.description=description;}else database.categories.push({id:generateId(),name,description});saveAndRefresh("categories");};
}
function deleteCategory(id){
  if(!confirm("Delete this category and all related subcategories and MCQs?"))return;
  const subIds=database.subcategories.filter(s=>s.categoryId===id).map(s=>s.id);
  database.categories=database.categories.filter(x=>x.id!==id);
  database.subcategories=database.subcategories.filter(x=>x.categoryId!==id);
  database.questions=database.questions.filter(q=>!subIds.includes(q.subcategoryId));
  saveAndRefresh("categories");
}
function renderSubcategoryManager(content,editId=null){
  const item=database.subcategories.find(x=>x.id===editId);
  content.innerHTML=`<h2>${item?"Edit":"Add"} Subcategory</h2><form id="subcategoryForm"><label>Main Category</label><select id="parentCategory" required><option value="">Select Category</option>${database.categories.map(c=>`<option value="${c.id}" ${item?.categoryId===c.id?"selected":""}>${escapeHTML(c.name)}</option>`).join("")}</select><label>Subcategory Name</label><input id="subcategoryName" required value="${escapeHTML(item?.name||"")}" placeholder="General Knowledge"><label>Description</label><textarea id="subcategoryDescription">${escapeHTML(item?.description||"")}</textarea><button class="btn btn-primary">${item?"Update":"Add"} Subcategory</button></form><hr><h3>All Subcategories (${database.subcategories.length})</h3><div class="admin-list">${database.subcategories.map(s=>{const p=database.categories.find(c=>c.id===s.categoryId);return `<div class="admin-item"><div><b>${escapeHTML(s.name)}</b><p>${escapeHTML(p?.name||"Unknown")} · ${escapeHTML(s.description||"")}</p></div><button class="small-btn" onclick="renderSubcategoryManager(document.getElementById('adminContent'),'${s.id}')">Edit</button><button class="small-btn delete" onclick="deleteSubcategory('${s.id}')">Delete</button></div>`;}).join("")||'<div class="empty">No subcategories yet.</div>'}</div>`;
  document.getElementById("subcategoryForm").onsubmit=e=>{e.preventDefault();const categoryId=document.getElementById("parentCategory").value,name=document.getElementById("subcategoryName").value.trim(),description=document.getElementById("subcategoryDescription").value.trim();if(database.subcategories.some(s=>s.categoryId===categoryId&&s.name.toLowerCase()===name.toLowerCase()&&s.id!==editId)){alert("Subcategory already exists.");return;}if(item){Object.assign(item,{categoryId,name,description});}else database.subcategories.push({id:generateId(),categoryId,name,description});saveAndRefresh("subcategories");};
}
function deleteSubcategory(id){if(!confirm("Delete this subcategory and its MCQs?"))return;database.subcategories=database.subcategories.filter(s=>s.id!==id);database.questions=database.questions.filter(q=>q.subcategoryId!==id);saveAndRefresh("subcategories");}
function renderQuestionManager(content,editId=null){
  adminQuestionCurrentPage=1;const q=database.questions.find(x=>x.id===editId),sub=database.subcategories.find(s=>s.id===q?.subcategoryId);
  content.innerHTML=`<h2>${q?"Edit":"Add"} MCQ</h2><form id="questionForm"><label>Main Category</label><select id="questionCategory" required><option value="">Select Category</option>${database.categories.map(c=>`<option value="${c.id}" ${sub?.categoryId===c.id?"selected":""}>${escapeHTML(c.name)}</option>`).join("")}</select><label>Subcategory</label><select id="questionSubcategory" required></select><label>Question</label><textarea id="questionTitle" required>${escapeHTML(q?.title||"")}</textarea>${[0,1,2,3].map(i=>`<label>Option ${String.fromCharCode(65+i)}</label><input id="option${i}" required value="${escapeHTML(q?.options?.[i]||"")}">`).join("")}<label>Correct Answer</label><select id="correctAnswer">${[0,1,2,3].map(i=>`<option value="${i}" ${q?.correct===i?"selected":""}>Option ${String.fromCharCode(65+i)}</option>`).join("")}</select><label>Explanation</label><textarea id="questionExplanation">${escapeHTML(q?.description||"")}</textarea><button class="btn btn-primary">${q?"Update":"Add"} MCQ</button></form><hr><h3>All MCQs (${database.questions.length})</h3><div class="filters"><input id="questionSearch" placeholder="Search questions..."><select id="filterCategory"><option value="">All Categories</option>${database.categories.map(c=>`<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("")}</select><select id="filterSubcategory"><option value="">All Subcategories</option>${database.subcategories.map(s=>`<option value="${s.id}">${escapeHTML(s.name)}</option>`).join("")}</select></div><div id="questionList" class="admin-list"></div><div id="questionPagination" class="pagination"></div>`;
  const cat=document.getElementById("questionCategory"),subSelect=document.getElementById("questionSubcategory");
  function fillSubs(){const list=database.subcategories.filter(s=>s.categoryId===cat.value);subSelect.innerHTML='<option value="">Select Subcategory</option>'+list.map(s=>`<option value="${s.id}" ${q?.subcategoryId===s.id?"selected":""}>${escapeHTML(s.name)}</option>`).join("");}
  cat.addEventListener("change",fillSubs);fillSubs();
  document.getElementById("questionForm").onsubmit=e=>{e.preventDefault();const subcategoryId=subSelect.value,title=document.getElementById("questionTitle").value.trim(),options=[0,1,2,3].map(i=>document.getElementById("option"+i).value.trim()),correct=Number(document.getElementById("correctAnswer").value),description=document.getElementById("questionExplanation").value.trim();if(!subcategoryId){alert("Select a subcategory.");return;}if(q)Object.assign(q,{subcategoryId,title,options,correct,description});else database.questions.push({id:generateId(),subcategoryId,title,options,correct,description});saveAndRefresh("questions");};
  ["questionSearch","filterCategory","filterSubcategory"].forEach(id=>document.getElementById(id).addEventListener(id==="questionSearch"?"input":"change",()=>{adminQuestionCurrentPage=1;filterAdminQuestions();}));
  filterAdminQuestions();
}
function getFilteredQuestions(){
  const search=(document.getElementById("questionSearch")?.value||"").toLowerCase().trim(),cat=document.getElementById("filterCategory")?.value||"",subId=document.getElementById("filterSubcategory")?.value||"";
  return database.questions.filter(q=>{const s=database.subcategories.find(x=>x.id===q.subcategoryId);return q.title.toLowerCase().includes(search)&&(!cat||s?.categoryId===cat)&&(!subId||q.subcategoryId===subId);});
}
function filterAdminQuestions(){
  const list=document.getElementById("questionList"),pager=document.getElementById("questionPagination");if(!list||!pager)return;
  const filtered=getFilteredQuestions(),pages=Math.ceil(filtered.length/ADMIN_QUESTIONS_PER_PAGE)||1;adminQuestionCurrentPage=Math.min(adminQuestionCurrentPage,pages);
  const start=(adminQuestionCurrentPage-1)*ADMIN_QUESTIONS_PER_PAGE,shown=filtered.slice(start,start+ADMIN_QUESTIONS_PER_PAGE);
  list.innerHTML=shown.map(q=>{const s=database.subcategories.find(x=>x.id===q.subcategoryId);return `<div class="admin-item"><div><b>${escapeHTML(q.title)}</b><p>${escapeHTML(s?.name||"Unknown")}</p></div><button class="small-btn" onclick="renderQuestionManager(document.getElementById('adminContent'),'${q.id}')">Edit</button><button class="small-btn delete" onclick="deleteQuestion('${q.id}')">Delete</button></div>`;}).join("")||'<div class="empty">No matching MCQs found.</div>';
  let buttons=`<button class="page-btn" onclick="changeAdminQuestionPage(${adminQuestionCurrentPage-1})" ${adminQuestionCurrentPage===1?"disabled":""}>Previous</button>`;
  for(let p=1;p<=pages;p++)buttons+=`<button class="page-btn ${p===adminQuestionCurrentPage?"active":""}" onclick="changeAdminQuestionPage(${p})">${p}</button>`;
  buttons+=`<button class="page-btn" onclick="changeAdminQuestionPage(${adminQuestionCurrentPage+1})" ${adminQuestionCurrentPage===pages||!filtered.length?"disabled":""}>Next</button>`;
  pager.innerHTML=`<span>Showing ${filtered.length?start+1:0}–${Math.min(start+ADMIN_QUESTIONS_PER_PAGE,filtered.length)} of ${filtered.length} MCQs</span><div class="pagination-buttons">${buttons}</div>`;
}
function changeAdminQuestionPage(p){const pages=Math.ceil(getFilteredQuestions().length/ADMIN_QUESTIONS_PER_PAGE);if(p<1||p>pages)return;adminQuestionCurrentPage=p;filterAdminQuestions();document.getElementById("questionList")?.scrollIntoView({behavior:"smooth",block:"start"});}
function deleteQuestion(id){if(!confirm("Delete this question?"))return;database.questions=database.questions.filter(q=>q.id!==id);saveAndRefresh("questions");}
function renderBackupManager(content){
  content.innerHTML=`<h2>Backup & JSON Export</h2><p>Download a complete backup or download the three individual JSON files.</p><div class="button-row"><button class="btn btn-primary" onclick="exportDatabase()">Download Full Backup</button><button class="btn btn-soft" onclick="exportSeparateJSON()">Download 3 JSON Files</button></div><hr><h3>Restore Backup</h3><p>Select a previous full PrepMaster backup JSON file.</p><input type="file" id="backupFile" accept=".json,application/json"><button class="btn btn-primary" style="margin-top:12px" onclick="importDatabase()">Import Backup</button><hr><h3>Reset Demo Data</h3><p>This replaces your current data with the original sample categories and questions.</p><button class="btn btn-danger" onclick="resetApplicationData()">Reset Data</button>`;
}
function exportDatabase(){downloadJSON("PrepMaster-Backup.json",database);}
function exportSeparateJSON(){downloadJSON("categories.json",database.categories);setTimeout(()=>downloadJSON("subcategories.json",database.subcategories),350);setTimeout(()=>downloadJSON("questions.json",database.questions),700);}
async function importDatabase(){
  const file=document.getElementById("backupFile")?.files[0];if(!file){alert("Please select a backup file.");return;}
  try{const data=JSON.parse(await file.text());validateDatabase(data);database=data;saveAndRefresh("backup");}catch(e){alert("Invalid backup file: "+e.message);}
}
function resetApplicationData(){if(!confirm("Reset all content to the original demo data?"))return;database=JSON.parse(JSON.stringify(demoData));saveAndRefresh("categories");}
