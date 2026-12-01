(() => {
  const $ = id => document.getElementById(id);
  const screens = ["welcome","game","result","review","scorebook"];
  const show = id => screens.forEach(s => $(s).classList.toggle("hidden", s !== id));
  const config = window.NAAKIE_CONFIG || {};
  const configured = config.SUPABASE_URL && config.SUPABASE_ANON_KEY &&
    !config.SUPABASE_URL.includes("YOUR_") && !config.SUPABASE_ANON_KEY.includes("YOUR_");
  const supabase = configured && window.supabase ? window.supabase.createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY) : null;

  const albums = ["MUSIC FASHION FILM","IGOR","Malcolm Todd","BRAT","Rocket"];
  const acceptedAlbumOrders = [
    ["MUSIC FASHION FILM","IGOR","Malcolm Todd","BRAT","Rocket"],
    ["MUSIC FASHION FILM","BRAT","Malcolm Todd","IGOR","Rocket"],
    ["MUSIC FASHION FILM","Malcolm Todd","BRAT","IGOR","Rocket"]
  ];
  const questions = [
    {text:"I'm hungry as hell BECAUSE I have not eaten the whole day. I'm daydreaming about food. What food am I usually daydreaming of?",type:"choice",options:["Loaded Fries from Sweet Top","Fried Rice from Block B","Bread and Egg","Kenkey with Stew/Pepper & Sausage & Eggs"],correct:"Kenkey with Stew/Pepper & Sausage & Eggs"},
    {text:"I love her. You love her too. I also hope that she will fill up my Wrapped. Oh, and type my favorite song by her too.",type:"text",placeholder:"Type the artist and song...",check:a=>{const n=normal(a);return n.includes("charli xcx") && n.includes("persona")},expected:"Charli XCX — Persona"},
    {text:"I love this show with all my heart, but I’m scared to watch it some more. And that is because BOYYY am I attached to them and their world. What show?",type:"choice",options:["Gossip Girl","Nobody Wants This","Gilmore girls","MSA"],correct:"Nobody Wants This"},
    {text:"Favourite animated show",type:"text",placeholder:"Type answer...",check:a=>similar(normal(a),"rick and morty"),expected:"Rick and Morty"},
    {text:"Preferred jewellery (gold or silver?)",type:"choice",options:["Gold","Silver"],correct:"Gold"},
    {text:"and what (jewelry) do I wanna start wearing?",type:"choice",options:["Rings","Anklets","Bracelets","Earrings"],correct:"Rings"},
    {text:"A book I loved as a child",type:"choice",options:["Horrid Henry","Dork Diaries","Dear Dumb Diary","Mad Scientist"],correct:"Mad Scientist"},
    {text:"Favourite genre of movies",type:"choice",options:["Comedy","Romance","Thriller","Sci Fi"],accepted:["Comedy","Romance","Sci Fi"]},
    {text:"My ideal way to spend an afternoon. Academic free, of course.",type:"text",placeholder:"Type what you think...",check:a=>{const n=normal(a);return ["sims","cai","character ai","sleep","nap","sleeping"].some(k=>n.includes(k))},expected:"Any answer involving Sims, CAI or sleeping"},
    {text:"Something(s) I spent too much money on recently",type:"choice",options:["Skincare and jewelry","Clothes","Food","Outings"],correct:"Skincare and jewelry"},
    {text:"My least favorite app",type:"choice",hint:"THE CORPORATIONS. YOU KNOW HOW I FEEL ABOUT THE CORPORATIONS.",options:["Snap","Instagram","TikTok","YouTube"],multiSelect:true,anyCorrect:true},
    {text:"My favorite app",type:"choice",options:["Cai","Status AI","Screenzen","Telegram"],correct:"Cai"},
    {text:"Favorite colors",type:"choice",options:["Yellow and white","Pink and green","Black and gold","White and pink"],correct:"Pink and green"},
    {text:"What am I trying to improve on lately?",type:"text",placeholder:"Type answer...",check:a=>{const n=normal(a);return ["school","grade","cgpa","university","academ","study","course","gpa","class"].some(k=>n.includes(k))},expected:"Anything about school, grades or CGPA"},
    {text:"my preferred Fanta flavor",type:"choice",options:["Fanta Orange","Fanta lemon","Fanta cocktail","Fanta strawberry"],correct:"Fanta cocktail"},
    {text:"A little habit that's very characteristic of me, hehe. Type it.",type:"text",placeholder:"What do you think? Be honest (˶ᵔ ᵕ ᵔ˶)",unscored:true,expected:"Saved for Naakie's personal judgement"},
    {text:"Arrange these albums i love in the order of how much i love them. Starting from Most liked to Least liked",type:"order",expected:"One of three accepted album orders"},
    {text:"My favorite movie ever",type:"choice",hint:"I’m glad there’s going to be a fifth one, because four was never enough.",options:["Shrek","Shrek 2","Shrek 3","Shrek 4"],multiSelect:true,anyCorrect:true},
    {text:"I have a son with you and what’s his name?",type:"text",placeholder:"Type his name...",check:a=>similar(normal(a),"penguino"),expected:"Penguino"},
    {text:"Does Naakie love sweet shit ?",type:"choice",options:["Yes","YES","OBVIIIIII","YES OBVIIIII DUHHH"],anyCorrect:true}
  ];

  let player="", index=0, score=0, answers=Array(questions.length).fill(null), albumOrder=[...albums], lastVerdict="";
  const normal = s => String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
  function distance(a,b){const d=Array.from({length:b.length+1},(_,i)=>[i]);for(let i=0;i<=a.length;i++)d[0][i]=i;for(let j=1;j<=b.length;j++)for(let i=1;i<=a.length;i++)d[j][i]=Math.min(d[j][i-1]+1,d[j-1][i]+1,d[j-1][i-1]+(a[i-1]===b[j-1]?0:1));return d[b.length][a.length]}
  function similar(a,b){return a===b || (a.length>=Math.max(5,b.length-2) && distance(a,b)<=2)}
  function isCorrect(q,a){
    if(q.unscored)return null;
    if(q.multiSelect)return Array.isArray(a) && a.length>=2;
    if(q.anyCorrect)return true;
    if(q.type==="order")return acceptedAlbumOrders.some(order=>order.every((v,i)=>v===a[i]));
    if(q.check)return q.check(a||"");
    if(q.accepted)return q.accepted.includes(a);
    return a===q.correct;
  }
  function render(){
    const q=questions[index]; const pct=Math.round((index+1)/questions.length*100);
    $("roundLabel").textContent=index<5?"THE BASICS":index<10?"GETTING SPECIFIC":"YOU SHOULD KNOW THIS";
    $("greeting").textContent=`Okay ${player}, let's see what you've got.`;
    $("questionCounter").textContent=`QUESTION ${index+1} OF ${questions.length}`;
    $("progressPercent").textContent=`${pct}%`; $("progressBar").style.width=pct+"%";
    $("questionNumber").textContent=String(index+1).padStart(2,"0");
    $("questionText").textContent=q.text;
    $("questionHint").textContent=q.hint||"";$("questionHint").classList.toggle("hidden",!q.hint);
    $("liveScore").textContent=score;
    const area=$("answerArea");area.innerHTML="";
    if(q.type==="choice"){
      const list=document.createElement("div");list.className="choice-list";
      q.options.forEach(opt=>{
        const selected=q.multiSelect?(answers[index]||[]).includes(opt):answers[index]===opt;
        const b=document.createElement("button");b.className="choice"+(selected?" selected":"");b.innerHTML=`<span class="choice-mark">${selected?"✓":""}</span><span></span>`;b.querySelector("span:last-child").textContent=opt;
        b.onclick=()=>{if(q.multiSelect){const picked=answers[index]||[];answers[index]=picked.includes(opt)?picked.filter(x=>x!==opt):[...picked,opt]}else{answers[index]=opt}renderChoices(list,q);$("nextButton").disabled=q.multiSelect?(answers[index]||[]).length<2:false};list.appendChild(b);
      });area.appendChild(list);
    } else if(q.type==="order"){
      const list=document.createElement("div");list.className="album-list";
      albumOrder.forEach((name,i)=>{
        const row=document.createElement("div");row.className="album-row";
        const label=document.createElement("span");label.className="album-name";label.textContent=`${i+1}. ${name}`;
        const controls=document.createElement("div");controls.className="album-controls";
        const up=document.createElement("button");up.textContent="↑";up.setAttribute("aria-label","Move up");up.disabled=i===0;up.onclick=()=>moveAlbum(i,-1);
        const down=document.createElement("button");down.textContent="↓";down.setAttribute("aria-label","Move down");down.disabled=i===albumOrder.length-1;down.onclick=()=>moveAlbum(i,1);
        controls.append(up,down);row.append(label,controls);list.appendChild(row);
      });area.appendChild(list);answers[index]=[...albumOrder];
    } else {
      const input=document.createElement("input");input.className="text-input answer-input";input.placeholder=q.placeholder||"Type answer...";input.value=answers[index]||"";
      input.addEventListener("input",()=>{answers[index]=input.value;$("nextButton").disabled=!input.value.trim()});area.appendChild(input);
    }
    $("backButton").disabled=index===0;$("backButton").style.opacity=index===0?".35":"1";
    $("nextButton").textContent=index===questions.length-1?"Finish the quiz ♡":"Next question →";
    $("nextButton").disabled=q.multiSelect?(answers[index]||[]).length<2:answers[index]===null || (typeof answers[index]==="string"&&!answers[index].trim());
  }
  function renderChoices(list,q){list.innerHTML="";q.options.forEach(opt=>{const selected=q.multiSelect?(answers[index]||[]).includes(opt):answers[index]===opt;const b=document.createElement("button");b.className="choice"+(selected?" selected":"");b.innerHTML=`<span class="choice-mark">${selected?"✓":""}</span><span></span>`;b.querySelector("span:last-child").textContent=opt;b.onclick=()=>{if(q.multiSelect){const picked=answers[index]||[];answers[index]=picked.includes(opt)?picked.filter(x=>x!==opt):[...picked,opt]}else{answers[index]=opt}renderChoices(list,q);$("nextButton").disabled=q.multiSelect?(answers[index]||[]).length<2:false};list.appendChild(b)})}
  function moveAlbum(i,delta){const j=i+delta;if(j<0||j>=albumOrder.length)return;[albumOrder[i],albumOrder[j]]=[albumOrder[j],albumOrder[i]];answers[index]=[...albumOrder];render()}
  function toast(){const t=$("toast");t.classList.remove("hidden");t.style.animation="none";void t.offsetWidth;t.style.animation="";setTimeout(()=>t.classList.add("hidden"),950);if(navigator.vibrate)navigator.vibrate(35)}
  function advance(){
    const q=questions[index]; if(q.multiSelect && (answers[index]||[]).length<2)return; if(q.unscored){toast()}else if(isCorrect(q,answers[index])){score++;toast()}
    $("liveScore").textContent=score;
    if(index<questions.length-1){index++;if(index===16)albumOrder=[...albums];render()}else finish();
  }
  function verdictFor(s){
    if(s<=5)return `Now, honey.🫩 let’s be serious. Grounds, this is grounds. Getting a score of ${s} means you do NOT know Naakie well enough and you should probably spend more time trying to. Ugh, we can’t even look at you right now😩🤚🏽`;
    if(s<=10)return `Oh………. A……. ${s}, ummm…. Chile anyways so. 😀\nGetting a Score of ${s} STRONGLY HEAVILY STATISTICALLY shows yOU HATE ME😭😭😭😭😭😭😭🏃🏽‍♀️🏃🏽‍♀️🏃🏽‍♀️🏃🏽‍♀️🏃🏽‍♀️🏃🏽‍♀️. Now think about how you’re going to make it up to me cause this ISSSSS a no. Also, it’s grounds.`;
    if(s<=15)return `HMMM I can’t be too mad but I still am, hmph. 😡 Cause a ${s}???? Now, honey…. surely you know your sweet girl better than this. I wonder what you got wrong 🤨 but it’s fine. I think it’s time you start planning a date/quality time and absorbing all the info you’ve seemed to miss. Haha. Anyways, Naakie will see you soon. Make sure of it. YOU NEED IT😋😋😋`;
    if(s<=18)return `OOKKKKAAYYYY I'LL GIVE YOU 4 starssss⭐️⭐️⭐️⭐️ daddy. Not bad at ALL🤚🏽❤️ Room for improvement most def, most def. Buuuuttttt you did pretty amaze and for that I am feeling SEEN. Thank you lovey. Thanks youUU. Now tell me, what did you get wrong?? Andddddd when are you gonna make it up to me for getting them wrong? 💜👀👀 muahhhh`;
    return `UMMMM HOLD THE PHONE??!!! (shrek's voice) 🤨 WHEN, WHAT, HOW, WHO????? They gave whooooo a score of ${s}???? ⭐️⭐️⭐️⭐️⭐️ star Joeyyyyy, I’ll definitely order this ride again 😏😏😏😏. So I guess you do know Naakie pretty well so far, and I guess you have been paying attention too, huh? Well that’s good. That’s real good. I’m so happy about that. Thank you thank you thank to my #1 fan. I love you muah muah muah kisses from your face to your tip❤️`;
  }
  function finish(){
    $("finalScore").textContent=score;$("verdict").textContent=verdictFor(score);$("resultTitle").textContent=score>=16?"Well, look at you!":"Well, well, well...";
    show("result");saveAttempt();
  }
  async function saveAttempt(){
    const payload={player_name:player,score,answers:questions.map((q,i)=>({number:i+1,question:q.text,answer:answers[i],correct:q.unscored?null:isCorrect(q,answers[i]),unscored:!!q.unscored}))};
    if(supabase){const {error}=await supabase.from("quiz_attempts").insert(payload);$("saveStatus").textContent=error?"Could not sync this attempt. Check your database setup.":"Attempt saved to Naakie's scorebook ♡";if(error)console.error(error)}
    else {$("saveStatus").textContent="Preview mode: shared database not connected yet. Set up Supabase to sync across devices.";const local=JSON.parse(localStorage.getItem("naakieAttempts")||"[]");local.unshift({...payload,created_at:new Date().toISOString()});localStorage.setItem("naakieAttempts",JSON.stringify(local))}
  }
  function start(){player=$("playerName").value.trim();if(!player){$("playerName").focus();return}index=0;score=0;answers=Array(questions.length).fill(null);albumOrder=[...albums];show("game");render()}
  function review(){const list=$("reviewList");list.innerHTML="";questions.forEach((q,i)=>{const item=document.createElement("div");item.className="review-item";const title=document.createElement("strong");title.textContent=`${i+1}. ${q.text}`;const ans=document.createElement("p");ans.textContent=`Joel's answer: ${Array.isArray(answers[i])?answers[i].join(" → "):answers[i]||"No answer"}`;item.append(title,ans);if(q.unscored){const note=document.createElement("p");note.className="review-correct";note.textContent="Saved for Naakie's personal judgement (not scored)";item.append(note)}else{const result=document.createElement("p");result.className="review-correct";result.textContent=isCorrect(q,answers[i])?"Correct ♡":"Not quite";item.append(result)}list.append(item)});show("review")}
  async function loadScorebook(){
    $("adminLogin").classList.remove("hidden");$("adminContent").classList.add("hidden");$("adminMessage").textContent="";
    if(!supabase){$("adminMessage").textContent="Connect Supabase in config.js before using the shared scorebook.";return}
    const {data:{session}}=await supabase.auth.getSession();if(session)await showAttempts();
  }
  async function showAttempts(){
    $("adminLogin").classList.add("hidden");$("adminContent").classList.remove("hidden");
    const {data,error}=await supabase.from("quiz_attempts").select("*").order("created_at",{ascending:false});
    if(error){$("attemptList").textContent="Could not load attempts. Check the admin login and database policies.";return}
    $("attemptCount").textContent=`${data.length} ${data.length===1?"attempt":"attempts"}`;
    const list=$("attemptList");list.innerHTML="";
    if(!data.length){list.textContent="No attempts yet. Joel better get playing.";return}
    data.forEach(row=>{
      const card=document.createElement("article");card.className="attempt-card";
      const top=document.createElement("div");top.className="attempt-top";
      const name=document.createElement("strong");name.textContent=row.player_name;
      const sc=document.createElement("span");sc.className="attempt-score";sc.textContent=`${row.score}/20`;
      top.append(name,sc);const date=document.createElement("div");date.className="attempt-date";date.textContent=new Date(row.created_at).toLocaleString();
      const details=document.createElement("details");details.className="attempt-details";const summary=document.createElement("summary");summary.textContent="View all answers";details.append(summary);
      (row.answers||[]).forEach(a=>{const line=document.createElement("div");line.className="attempt-answer";const b=document.createElement("b");b.textContent=`${a.number}. ${a.question}`;const p=document.createElement("span");p.textContent=`Answer: ${Array.isArray(a.answer)?a.answer.join(" → "):a.answer||"No answer"}${a.unscored?" · Not scored":a.correct?" · Correct":" · Incorrect"}`;line.append(b,p);details.append(line)});
      card.append(top,date,details);list.append(card)
    })
  }

  const musicToggle=$("musicToggle"), musicPlayer=$("musicPlayer");
  const soundtrack=$("soundtrack"), playButton=$("musicPlay"), playIcon=$("musicPlayIcon");
  const seek=$("musicSeek"), currentTime=$("musicCurrent"), duration=$("musicDuration"), volume=$("musicVolume");
  function setMusicOpen(open){musicPlayer.classList.toggle("hidden",!open);musicToggle.setAttribute("aria-expanded",String(open));}
  function paintPlayState(){const playing=!soundtrack.paused;playButton.setAttribute("aria-label",playing?"Pause soundtrack":"Play soundtrack");playIcon.textContent=playing?"Ⅱ":"▶";musicToggle.classList.toggle("is-playing",playing);}
  function clock(value){if(!Number.isFinite(value))return "0:00";const m=Math.floor(value/60),s=Math.floor(value%60);return m+":"+String(s).padStart(2,"0")}
  playButton.onclick=async()=>{if(soundtrack.paused){try{await soundtrack.play()}catch(e){console.warn("Soundtrack could not start:",e)}}else soundtrack.pause();paintPlayState()};
  soundtrack.addEventListener("play",paintPlayState);soundtrack.addEventListener("pause",paintPlayState);
  soundtrack.addEventListener("loadedmetadata",()=>{duration.textContent=clock(soundtrack.duration);seek.max=String(Math.floor(soundtrack.duration||0))});
  soundtrack.addEventListener("timeupdate",()=>{currentTime.textContent=clock(soundtrack.currentTime);seek.value=String(Math.floor(soundtrack.currentTime||0));const pct=soundtrack.duration?(soundtrack.currentTime/soundtrack.duration)*100:0;seek.style.setProperty("--played",pct+"%")});
  seek.oninput=()=>{soundtrack.currentTime=Number(seek.value)};
  volume.oninput=()=>{soundtrack.volume=Number(volume.value)};
  $("musicClose").onclick=()=>setMusicOpen(false);
  musicToggle.onclick=()=>setMusicOpen(musicPlayer.classList.contains("hidden"));

  $("startButton").onclick=start;$("playerName").addEventListener("keydown",e=>{if(e.key==="Enter")start()});
  $("nextButton").onclick=advance;$("backButton").onclick=()=>{if(index>0){index--;render()}};
  $("replayButton").onclick=()=>{start()};$("reviewButton").onclick=review;$("reviewDone").onclick=()=>show("result");
  $("scorebookLink").onclick=async()=>{show("scorebook");await loadScorebook()};
  $("backHomeButton").onclick=()=>show("welcome");$("homeLink").onclick=e=>{e.preventDefault();show("welcome")};
  $("adminLoginButton").onclick=async()=>{
    if(!supabase)return;
    $("adminMessage").textContent="Signing in...";
    const {error}=await supabase.auth.signInWithPassword({email:$("adminEmail").value,password:$("adminPassword").value});
    if(error){$("adminMessage").textContent="Couldn't sign in. Check your email and password.";return}
    await showAttempts()
  };
  $("logoutButton").onclick=async()=>{await supabase.auth.signOut();await loadScorebook()};
})();
