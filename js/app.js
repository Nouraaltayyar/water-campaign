
const $=i=>document.getElementById(i);
const cfg=window.FIREBASE_CONFIG||{};
let ready=!!cfg.apiKey&&!cfg.apiKey.startsWith("YOUR");
let initializeApp,getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,getDatabase,ref,get,set,push,remove;
const cats=["الكل","مقال","إرشاد","نصيحة","خبر","حقيقة"];
const seed=window.SITE_DATA;
let auth,db,me=null,isAdmin=false,cat="الكل",hero={...seed.hero},posts=[...seed.posts];

function toast(t){const e=$("toast");e.textContent=t;e.style.display="block";setTimeout(()=>e.style.display="none",3500)}
function errMsg(e){const m={"auth/email-already-in-use":"هذا الإيميل مسجّل من قبل","auth/invalid-email":"الإيميل غير صحيح","auth/weak-password":"كلمة المرور ضعيفة (6 خانات على الأقل)","auth/invalid-credential":"الإيميل أو كلمة المرور غير صحيحة","auth/too-many-requests":"محاولات كثيرة، انتظري شوي"};return m[e.code]||"صار خطأ، حاولي مرة ثانية"}

function head(){
  const t=$("hTitle");t.textContent="";
  hero.title.split("الذهب").forEach((p,i,arr)=>{t.append(p);if(i<arr.length-1){const e=document.createElement("em");e.textContent="الذهب";t.append(e)}});
  $("hSub").textContent=hero.sub;
}
function nav(){
  const n=$("navr");
  if(!n)return;
  n.innerHTML="";
  if(!me||!isAdmin)return;
  const s=document.createElement("span");
  s.textContent="أدمن — "+(me.name||"");
  n.appendChild(s);
  const o=document.createElement("button");
  o.className="btn sm ghost";
  o.textContent="خروج";
  o.onclick=()=>signOut(auth);
  n.appendChild(o);
}
function adminPanel(){const on=isAdmin;$("admin").style.display=on?"block":"none";if(on){$("aTitle").value=hero.title;$("aSub").value=hero.sub}}
function chips(){const c=$("chips");c.innerHTML="";cats.forEach(k=>{const b=document.createElement("button");b.className="chip";b.textContent=k;b.setAttribute("aria-pressed",k===cat);b.onclick=()=>{cat=k;chips();render()};c.appendChild(b)})}
function openArticle(p) {
  const dlg = $("articleDlg");
  if (!dlg) return;

  const img = $("aImg");
  if (img) {
    if (p.img && p.img.startsWith("data:image/")) {
      img.src = p.img;
      img.alt = p.title || "";
      img.hidden = false;
    } else {
      img.hidden = true;
      img.removeAttribute("src");
    }
  }

  if ($("aCat")) $("aCat").textContent = p.cat || "مقال";
  if ($("aTitleView")) $("aTitleView").textContent = p.title || "";
  if ($("aBody")) $("aBody").textContent = p.text || "";

  const closeDlg = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      dlg.close();
    } catch (_) {
      dlg.removeAttribute("open");
    }
  };

  const closeBtn = $("aClose");
  if (closeBtn) {
    closeBtn.onpointerup = closeDlg;
    closeBtn.onclick = closeDlg;
  }

  dlg.onclick = (e) => {
    if (e.target === dlg) closeDlg(e);
  };

  if (!dlg.open) {
    if (typeof dlg.showModal === "function") {
      dlg.showModal();
    } else {
      dlg.setAttribute("open", "");
    }
  }
}

function render() {
const g = $("pg");
g.innerHTML = "";
let n = 0;

posts.forEach(p => {
if (cat !== "الكل" && p.cat !== cat) return;
n++;

const isArticle = p.cat === "مقال";
const d = document.createElement("article");
d.className = "post" + (isArticle ? " is-article" : "");

if (p.img && p.img.startsWith("data:image/")) {
  const i = document.createElement("img");
  i.src = p.img;
  i.alt = p.title;
  if (isArticle) {
    i.style.cursor = "pointer";
    i.onclick = () => openArticle(p);
  }
  d.appendChild(i);
}

const b = document.createElement("div");
b.className = "pb";

const t = document.createElement("span");
t.className = "tag";
t.textContent = p.cat;

const h = document.createElement("h3");
h.textContent = p.title;
if (isArticle) {
  h.style.cursor = "pointer";
  h.onclick = () => openArticle(p);
}

const x = document.createElement("p");
if (isArticle && p.text && p.text.length > 150) {
  x.textContent = p.text.slice(0, 150).trim() + "...";
} else {
  x.textContent = p.text;
}

b.append(t, h, x);

if (isArticle) {
  const more = document.createElement("button");
  more.type = "button";
  more.className = "read-more";
  more.textContent = "اقرأ المقال كامل ←";
  more.onclick = () => openArticle(p);
  b.appendChild(more);
}

if (isAdmin && p.id) {
  const r = document.createElement("button");
  r.className = "del";
  r.textContent = "حذف";
  r.onclick = async (e) => {
    e.stopPropagation();
    if (!confirm("حذف هذا المنشور؟")) return;
    try {
      await remove(ref(db, "posts/" + p.id));
      await load();
    } catch (err) {
      toast("تعذّر الحذف");
    }
  };
  b.appendChild(r);
}

d.appendChild(b);
g.appendChild(d);
});

$("empty").hidden = n > 0;
}
async function load(){
  if(!ready){head();render();return}
  try{
    const h=await get(ref(db,"settings/hero"));if(h.exists())hero=h.val();
    const s=await get(ref(db,"posts"));const v=s.val();
    posts=v?Object.entries(v).map(([id,p])=>({id,...p})).sort((x,y)=>(y.createdAt||0)-(x.createdAt||0)):[...seed.posts];
  }catch(e){console.error(e)}
  head();render();
}
function compress(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const s=Math.min(1,800/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext("2d").drawImage(i,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",.7))};i.onerror=rej;i.src=r.result};r.onerror=rej;r.readAsDataURL(f)})}

// ---- login / signup ----
const openLogin = () => {
  const dlg = $("dlg");
  if (!dlg) return;
  if ($("lmsg")) $("lmsg").textContent = "";
  if (typeof dlg.showModal === "function") dlg.showModal();
  else dlg.setAttribute("open", "");
};
if ($("dClose")) {
  $("dClose").onclick = () => {
    const dlg = $("dlg");
    if (!dlg) return;
    if (typeof dlg.close === "function" && dlg.open) dlg.close();
    dlg.removeAttribute("open");
  };
}
if ($("fLogin")) {
  $("fLogin").onsubmit = async (e) => {
    e.preventDefault();
    if (!ready) {
      if ($("lmsg")) $("lmsg").textContent = "اربطي Firebase أول";
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, $("lEmail").value.trim(), $("lPass").value);
      const dlg = $("dlg");
      if (dlg) {
        if (typeof dlg.close === "function" && dlg.open) dlg.close();
        dlg.removeAttribute("open");
      }
    } catch (err) {
      if ($("lmsg")) $("lmsg").textContent = "بيانات الدخول غير صحيحة";
    }
  };
}

// ---- admin actions ----
$("saveHero").onclick=async()=>{try{const v={title:$("aTitle").value.trim()||hero.title,sub:$("aSub").value.trim()||hero.sub};await set(ref(db,"settings/hero"),v);hero=v;head();toast("تم الحفظ")}catch(e){toast("تعذّر الحفظ")}};
$("addPost").onclick=async()=>{
  const t=$("pTitle").value.trim(),x=$("pText").value.trim();if(!t||!x){toast("اكتبي العنوان والنص");return}
  let img="";const f=$("pImg").files[0];
  if(f){try{img=await compress(f)}catch(e){toast("تعذّر قراءة الصورة");return}if(img.length>900000){toast("الصورة كبيرة، اختاري أصغر");return}}
  try{await push(ref(db,"posts"),{cat:$("pCat").value,title:t,text:x,img,createdAt:Date.now()});$("pTitle").value="";$("pText").value="";$("pImg").value="";await load();toast("تم النشر")}catch(e){toast("تعذّر النشر")}
};
function openAdminLogin(){
const dlg=$("dlg");
if(!dlg)return;
if(("lmsg"))("lmsg").textContent="";
if(typeof dlg.showModal==="function")dlg.showModal();
else dlg.setAttribute("open","");
}
if(("dClose"))("dClose").onclick=()=>{
const dlg=$("dlg");
if(!dlg)return;
if(typeof dlg.close==="function"&&dlg.open)dlg.close();
dlg.removeAttribute("open");
};
if(location.hash==="#admin-login")openAdminLogin();
window.addEventListener("hashchange",()=>{if(location.hash==="#admin-login")openAdminLogin();});
let brandClicks=0;
const brandEl=document.querySelector(".brand");
if(brandEl){
brandEl.style.cursor="pointer";
brandEl.addEventListener("click",()=>{
brandClicks++;
if(brandClicks>=5){brandClicks=0;openAdminLogin();}
});
}
async function init(){
  if(!ready)return;
  try{
    const B="https://www.gstatic.com/firebasejs/10.12.2/";
    const A=await import(B+"firebase-app.js"),U=await import(B+"firebase-auth.js"),D=await import(B+"firebase-database.js");
    ({initializeApp}=A);
    ({getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut}=U);
    ({getDatabase,ref,get,set,push,remove}=D);
    const app=initializeApp(cfg);auth=getAuth(app);db=getDatabase(app);
    onAuthStateChanged(auth,async u=>{
      me=u?{uid:u.uid,name:u.email}:null;isAdmin=false;
      if(u){try{isAdmin=(await get(ref(db,"admins/"+u.uid))).exists();const p=await get(ref(db,"users/"+u.uid));if(p.exists())me.name=p.val().name}catch(e){}}
      nav();adminPanel();render();
    });
    await load();
  }catch(e){ready=false;console.error(e);toast("تعذّر الاتصال بـ Firebase، تأكدي من الإنترنت")}
}
head();nav();adminPanel();chips();render();
init();
