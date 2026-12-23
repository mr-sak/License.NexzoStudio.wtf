
const API = window.NEXZO_API_BASE;
const $ = (s, r=document) => r.querySelector(s);
const token = () => localStorage.getItem("nexzo_token") || "";
const user = () => { try { return JSON.parse(localStorage.getItem("nexzo_user") || "null"); } catch { return null; } };
const setSession = (data) => {
  if (data.token) localStorage.setItem("nexzo_token", data.token);
  if (data.user) localStorage.setItem("nexzo_user", JSON.stringify(data.user));
};
async function api(path, opts={}) {
  const headers = {"Content-Type":"application/json", ...(opts.headers||{})};
  if (token()) headers.Authorization = `Bearer ${token()}`;
  let res;
  try { res = await fetch(API + path, {...opts, headers}); }
  catch { throw new Error("Can't reach the server. Check your connection, the API address and ALLOWED_ORIGINS."); }
  const raw = await res.text();
  let data = {}; try { data = raw ? JSON.parse(raw) : {}; } catch { data = {detail:raw}; }
  if (res.status === 401 && token() && !path.startsWith("/api/auth/")) logout();
  if (!res.ok) {
    const d = data.detail || data.error;
    const msg = Array.isArray(d) ? d.map(x => x.msg || x).join(", ") : d;
    throw new Error(typeof msg === "string" ? msg : `Request failed (${res.status})`);
  }
  return data;
}
function notice(message, type="info") {
  const el = $("#notice"); if (!el) { alert(message); return; }
  el.textContent = message; el.className = `notice show ${type}`;
}
function requireLogin() {
  if (!token()) { location.href = "login.html"; return false; }
  return true;
}
function escapeHtml(v="") { return String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function logout() { localStorage.removeItem("nexzo_token"); localStorage.removeItem("nexzo_user"); location.href="login.html"; }
window.Nexzo = {API,api,token,user,setSession,notice,requireLogin,escapeHtml,logout};

document.addEventListener("DOMContentLoaded", () => {
  const login = $("#login-form");
  if (login) login.addEventListener("submit", async e => {
    e.preventDefault(); const btn = $("button[type=submit]", login); btn.disabled=true; btn.textContent="Signing in…";
    try {
      const data = await api("/api/auth/login",{method:"POST",body:JSON.stringify({email:$("#email").value.trim(),password:$("#password").value})});
      if (!data.token) throw new Error("Sign in failed: the server returned no token.");
      localStorage.removeItem("nexzo_user"); setSession(data); location.href="index.html";
    } catch(err) { notice(err.message,"error"); }
    finally { btn.disabled=false; btn.textContent="Sign in"; }
  });
  const reg = $("#register-form");
  if (reg) reg.addEventListener("submit", async e => {
    e.preventDefault(); const btn=$("button[type=submit]",reg); btn.disabled=true; btn.textContent="Creating account…";
    try {
      await api("/api/auth/register",{method:"POST",body:JSON.stringify({email:$("#email").value.trim(),username:$("#username").value.trim(),password:$("#password").value,firstName:$("#firstName").value.trim(),lastName:$("#lastName").value.trim()})});
      notice("Account created. Please sign in with your new account.","success");
      setTimeout(()=>location.href="login.html",1300);
    } catch(err) { notice(err.message,"error"); }
    finally { btn.disabled=false; btn.textContent="Create account"; }
  });
  const google=$("#google-login");
  if(google) google.addEventListener("click",()=>location.href=window.NEXZO_GOOGLE_START);
  if ($("#dashboard")) loadDashboard();
  if ($("#profile-page")) loadProfile();
  if ($("#admin-page")) loadAdmin();
});

async function loadDashboard(){
  if(!requireLogin()) return;
  let u=user()||{};
  try { u={...u,...await api("/api/user/profile")}; setSession({user:u}); } catch(e) { notice(e.message,"error"); }
  $("#welcome").textContent=`Welcome back, ${u.firstName||u.username||"there"}`;
  $("#user-email").textContent=u.email||"";
  try{
    const [settings,plugins]=await Promise.all([api("/api/settings"),api("/api/plugins")]);
    $("#site-name").textContent=settings.siteName||"NexzoStudio License";
    $("#plugin-count").textContent=(plugins.plugins||[]).length;
    $("#role").textContent=(u.role||"user").toUpperCase();
    $("#plugin-list").innerHTML=(plugins.plugins||[]).map(p=>`<article class="plugin-card"><div class="plugin-icon">N</div><div class="grow"><b>${escapeHtml(p.name)}</b><p>${escapeHtml(p.description||"No description")}</p><small>v${escapeHtml(p.version||"1.0")} · ${escapeHtml(p.type||"free")}</small></div></article>`).join("") || `<p class="muted">No plugins published yet.</p>`;
    if(u.role==="admin") $("#admin-link").hidden=false;
  }catch(e){notice(e.message,"error");}
}
async function loadProfile(){
 if(!requireLogin())return;
 try{const p=await api("/api/user/profile"); $("#profile-email").textContent=p.email; $("#profile-username").value=p.username||""; $("#profile-first").value=p.firstName||""; $("#profile-last").value=p.lastName||""; $("#profile-role").textContent=(p.role||"user").toUpperCase(); $("#admin-link").hidden=p.role!=="admin";}
 catch(e){notice(e.message,"error");}
 $("#profile-form").addEventListener("submit",async e=>{e.preventDefault();try{const p=await api("/api/user/profile",{method:"PUT",body:JSON.stringify({username:$("#profile-username").value,firstName:$("#profile-first").value,lastName:$("#profile-last").value})});localStorage.setItem("nexzo_user",JSON.stringify({...user(),...p}));notice("Profile updated.","success");}catch(err){notice(err.message,"error");}});
}
async function loadAdmin(){
  if(!requireLogin()) return;
  const page=$("#admin-page"), sections=[...page.querySelectorAll("section.grid, section.panel")];
  sections.forEach(s=>s.hidden=true);
  let me;
  try { me=await api("/api/user/profile"); } catch(e) { return notice(e.message,"error"); }
  if(me.role!=="admin") return notice("Admin access required.","error");
  sections.forEach(s=>s.hidden=false);
  const send=(path,method,body)=>api(path,{method,body:body&&JSON.stringify(body)});

  async function refresh(){
    const [pluginData,userData]=await Promise.all([api("/api/plugins"),api("/api/admin/users")]);
    const plugins=pluginData.plugins||[], users=Array.isArray(userData)?userData:userData.users||[];
    $("#admin-plugin-count").textContent=plugins.length;
    $("#admin-user-count").textContent=users.length;
    $("#users-table").innerHTML=users.map(u=>{
      const self=u.email===me.email?"disabled":"";
      return `<tr><td>${escapeHtml(u.username)}</td><td>${escapeHtml(u.email)}</td><td><select data-role="${escapeHtml(u.id)}" ${self}><option value="user" ${u.role==="user"?"selected":""}>User</option><option value="admin" ${u.role==="admin"?"selected":""}>Admin</option></select></td><td><button class="tiny ${u.banned?"":"danger"}" data-ban="${escapeHtml(u.id)}" data-state="${!!u.banned}" ${self}>${u.banned?"Unban":"Ban"}</button></td></tr>`;
    }).join("");
    $("#admin-plugins").innerHTML=plugins.map(p=>`<div class="manage-row"><div class="grow"><b>${escapeHtml(p.name)}</b><small>${escapeHtml(p.id)}</small></div><button class="tiny danger" data-delete-plugin="${escapeHtml(p.id)}">Delete</button></div>`).join("")||`<p class="muted">No plugins yet.</p>`;
    const options=plugins.map(p=>`<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`).join("");
    $("#plugin-select").innerHTML=options;
  }
  async function run(action,done,control){
    if(control) control.disabled=true;
    try { await action(); await refresh(); notice(done,"success"); }
    catch(e) { notice(e.message,"error"); await refresh().catch(()=>{}); }
    finally { if(control) control.disabled=false; }
  }
  const onSubmit=(id,action,done)=>$(id).addEventListener("submit",e=>{
    e.preventDefault(); const form=e.target;
    run(async()=>{await action(); form.reset();},done,$("button[type=submit]",form));
  });

  onSubmit("#create-plugin",()=>send("/api/plugins","POST",{name:$("#p-name").value.trim(),description:$("#p-desc").value.trim(),version:$("#p-version").value.trim(),type:$("#p-type").value,price:$("#p-type").value==="free"?0:Number($("#p-price").value||0),file:""}),"Plugin published.");
  onSubmit("#create-license",async()=>{
    const pluginId=$("#plugin-select").value, expires=$("#expires").value.trim();
    if(!pluginId) throw new Error("Publish a plugin first.");
    if(expires && isNaN(Date.parse(expires))) throw new Error("Expiry date is not valid. Example: 2027-12-31T23:59:59+00:00");
    await send("/api/plugin/premium/register","POST",{pluginId,licenseKey:$("#license-key").value.trim(),serverIp:$("#server-ip").value.trim(),expiresAt:expires||null});
  },"License registered.");
  onSubmit("#revoke-license",()=>send("/api/plugin/premium/revoke","POST",{pluginId:$("#revoke-plugin").value.trim(),licenseKey:$("#revoke-key").value.trim()}),"License revoked.");

  $("#users-table").addEventListener("change",e=>{
    const id=e.target.dataset.role;
    if(id) run(()=>send(`/api/admin/user/${id}/role`,"PUT",{role:e.target.value}),"User role updated.",e.target);
  });
  $("#users-table").addEventListener("click",e=>{
    const id=e.target.dataset.ban;
    if(id) run(()=>send(`/api/admin/user/${id}/ban`,"PUT",{banned:e.target.dataset.state!=="true"}),"User status updated.",e.target);
  });
  $("#admin-plugins").addEventListener("click",e=>{
    const id=e.target.dataset.deletePlugin;
    if(id && confirm("Delete this plugin?")) run(()=>send(`/api/plugin/${id}`,"DELETE"),"Plugin deleted.",e.target);
  });
  refresh().catch(e=>notice(e.message,"error"));
}
