let quizQuestions=[],currentQuestion=0,userAnswers={},activeSubcategoryId=null;
function startQuiz(id){
  activeSubcategoryId=id;quizQuestions=database.questions.filter(q=>q.subcategoryId===id);
  if(!quizQuestions.length){alert("No MCQs available in this subcategory.");return;}
  currentQuestion=0;userAnswers={};
  const sub=database.subcategories.find(s=>s.id===id);
  document.getElementById("quizHeading").textContent=sub?sub.name:"MCQs Practice";
  document.getElementById("quizResult").classList.add("hidden");
  showPage("quizPage");renderQuestion();
}
function renderQuestion(){
  const q=quizQuestions[currentQuestion];if(!q)return;
  const total=quizQuestions.length,answered=Object.keys(userAnswers).length;
  document.getElementById("questionNumber").textContent="QUESTION "+(currentQuestion+1);
  document.getElementById("questionCounter").textContent=`Answered ${answered}/${total}`;
  document.getElementById("questionTitle").textContent=q.title;
  document.getElementById("progressBar").style.width=((currentQuestion+1)/total*100)+"%";
  document.getElementById("answerOptions").innerHTML=q.options.map((option,i)=>{
    let cls="",disabled="";
    if(userAnswers[q.id]!==undefined){disabled="disabled";if(i===q.correct)cls="correct";else if(i===userAnswers[q.id])cls="wrong";}
    return `<button class="answer-option ${cls}" ${disabled} onclick="selectAnswer(${i})"><span class="answer-letter">${String.fromCharCode(65+i)}</span><span>${escapeHTML(option)}</span></button>`;
  }).join("");
  const exp=document.getElementById("answerExplanation");
  if(userAnswers[q.id]!==undefined){
    const ok=userAnswers[q.id]===q.correct;
    exp.innerHTML=`<strong>${ok?"✓ Correct Answer!":"✕ Incorrect Answer"}</strong><p><b>Explanation:</b> ${escapeHTML(q.description||"No explanation provided.")}</p>`;
    exp.classList.remove("hidden");
  }else{exp.innerHTML="";exp.classList.add("hidden");}
  document.getElementById("nextButton").textContent=currentQuestion===total-1?"Finish Quiz":"Next →";
}
function selectAnswer(i){const q=quizQuestions[currentQuestion];if(userAnswers[q.id]!==undefined)return;if(!Number.isInteger(i)||i<0||i>=q.options.length)return;userAnswers[q.id]=i;renderQuestion();}
function previousQuestion(){if(currentQuestion>0){currentQuestion--;renderQuestion();}}
function nextQuestion(){if(currentQuestion<quizQuestions.length-1){currentQuestion++;renderQuestion();}else showQuizResult();}
function showQuizResult(){
  const total=quizQuestions.length,score=quizQuestions.filter(q=>userAnswers[q.id]===q.correct).length;
  const attempted=Object.keys(userAnswers).length,pct=Math.round(score/total*100);
  const result=document.getElementById("quizResult");
  result.innerHTML=`<h2>Quiz Completed!</h2><div class="result-score">${score} / ${total}</div><p>Correct: ${score} · Incorrect: ${attempted-score} · Unanswered: ${total-attempted}</p><h3>Result: ${pct}%</h3><div class="button-row" style="justify-content:center"><button class="btn btn-primary" onclick="resetQuiz()">Try Again</button><button class="btn btn-soft" onclick="showSubcategories(currentCategoryId)">Back to Subjects</button></div>`;
  result.classList.remove("hidden");result.scrollIntoView({behavior:"smooth"});
}
function resetQuiz(){currentQuestion=0;userAnswers={};document.getElementById("quizResult").classList.add("hidden");renderQuestion();}
