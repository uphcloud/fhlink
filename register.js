var API_BASE = ['https', '://', 'f', '.', 'uph', 'cloud', '.', 'com'].join('');
var CAPTCHA_LOADED = false;

function switchContact(type){
    var wc = document.getElementById('wechatField');
    var tg = document.getElementById('telegramField');
    var qq = document.getElementById('qqField');
    var em = document.getElementById('emailField');
    wc.classList.add('hidden');
    tg.classList.add('hidden');
    qq.classList.add('hidden');
    em.classList.add('hidden');
    if (type === 'wechat') wc.classList.remove('hidden');
    else if (type === 'qq') qq.classList.remove('hidden');
    else if (type === 'telegram') tg.classList.remove('hidden');
    else em.classList.remove('hidden');
}

['loginUsernameInput','loginPasswordInput','usernameInput','passwordInput','usageInput','wechatInput','telegramInput','qqInput','emailInput','captcha'].forEach(function(id){
    var el = document.getElementById(id);
    if (el) {
        el.addEventListener('input', function(){
            this.classList.remove('border-brand-500','focus:border-brand-500');
            this.classList.add('border-gray-200','focus:border-transparent');
            var lb = this.parentElement.querySelector('label');
            if (lb) lb.classList.remove('text-brand-500');
        });
    }
});

function showCaptcha(){
    if (!CAPTCHA_LOADED) {
        loadCaptcha();
    }
    document.getElementById('captchaBox').classList.remove('hidden');
}

function loadCaptcha(refresh){
    var url = API_BASE + '/config/register.php?captcha=1&_=' + Date.now();
    if (refresh) url += '&refresh=1';
    fetch(url, {cache:'no-store', credentials:'include'})
    .then(function(r){return r.json();})
    .then(function(d){
        if(d.success){
            var imgEl = document.getElementById('captchaImg');
            if (imgEl && d.captcha_img) imgEl.src = d.captcha_img;
            var tokenEl = document.getElementById('jsToken');
            if (tokenEl && d.js_challenge) tokenEl.value = d.js_challenge;
            var ctEl = document.getElementById('captchaToken');
            if (ctEl && d.captcha_token) ctEl.value = d.captcha_token;
            CAPTCHA_LOADED = true;
        }
    })
    .catch(function(err){
        var box = document.getElementById('captchaBox');
        if (box) { box.classList.remove('hidden'); }
        console.error('验证码加载失败:', err);
    });
}

function switchAuthTab(type){
    var isLogin = (type === 'login');
    var tabLogin = document.getElementById('authTabLogin');
    var tabRegister = document.getElementById('authTabRegister');
    var loginForm = document.getElementById('loginForm');
    var registerForm = document.getElementById('registerForm');
    var successBox = document.getElementById('registerSuccess');
    var activeCls = 'flex-1 py-2 rounded-md text-base font-semibold transition-all text-brand-600';
    var inactiveCls = 'flex-1 py-2 rounded-md text-base font-semibold transition-all text-gray-500 hover:text-gray-700';

    if (isLogin) {
        tabLogin.className = activeCls;
        tabRegister.className = inactiveCls;
        loginForm.style.display = '';
        registerForm.style.display = 'none';
        successBox.classList.add('hidden');
        document.getElementById('loginMsg').className = 'text-sm text-center hidden';
        document.getElementById('loginSupport').classList.add('hidden');
    } else {
        tabLogin.className = inactiveCls;
        tabRegister.className = activeCls;
        loginForm.style.display = 'none';
        registerForm.style.display = '';
        document.getElementById('registerBtn').style.display = '';
        document.getElementById('registerMsg').className = 'text-sm text-center hidden';
        successBox.classList.add('hidden');
    }
}

function openRegister(){
    document.getElementById('registerModal').style.display='flex';
    switchAuthTab('register');
    document.getElementById('agreeTerms').checked = true;
    var checked = document.querySelector('input[name="contact_type"]:checked');
    switchContact(checked ? checked.value : 'qq');
    loadCaptcha();
}
function closeRegister(){document.getElementById('registerModal').style.display='none';}

function supportSwitchContact(type){
    var label = document.getElementById('supportContactLabel');
    var input = document.getElementById('supportContactInput');
    var map = { qq:'QQ', wechat:'微信', telegram:'Telegram', email:'E-mail' };
    if (label) label.textContent = map[type] || '联系方式';
    if (input) {
        input.type = (type === 'email') ? 'email' : 'text';
        input.value = '';
    }
}

function openSupport(){
    var modal = document.getElementById('supportModal');
    var form = document.getElementById('supportForm');
    var msg = document.getElementById('supportMsg');
    if (msg) msg.className = 'text-sm text-center hidden mb-3';
    if (form) {
        form.style.display = '';
        form.reset();
    }
    var radio = document.querySelector('input[name="support_contact_type"]:checked');
    supportSwitchContact(radio ? radio.value : 'qq');
    if (modal) modal.style.display = 'flex';
}

function closeSupport(){
    var modal = document.getElementById('supportModal');
    if (modal) modal.style.display = 'none';
}

function submitSupport(e){
    e.preventDefault();
    var btn = document.getElementById('supportBtn');
    var msg = document.getElementById('supportMsg');
    var message = (document.getElementById('supportMessage').value || '').trim();
    var radio = document.querySelector('input[name="support_contact_type"]:checked');
    var contactType = radio ? radio.value : 'qq';
    var contactValue = (document.getElementById('supportContactInput').value || '').trim();
    if (contactType === 'telegram') contactValue = contactValue.replace(/^@+/, '');
    var typeLabels = { qq:'QQ', wechat:'微信', telegram:'Telegram', email:'E-mail' };

    function showMsg(text){
        msg.textContent = text;
        msg.className = 'text-sm text-center text-red-500 mb-3';
    }
    msg.className = 'text-sm text-center hidden mb-3';

    if (!message) { showMsg('请填写问题描述'); document.getElementById('supportMessage').focus(); return; }
    var cleanedMsg = message.replace(/[\s，。,.!！?？@#~、·_=+*:：;；'"“”‘’（）()\[\]【】《》<>|&%$^]/g, '').toLowerCase();
    var meaninglessWords = ['滴滴','查看qq','查看微信','查看telegram','查看tg'];
    var isRepeatedChar = cleanedMsg.length >= 3 && /^(.)\1*$/.test(cleanedMsg);
    var isAllDigits = /^\d+$/.test(message);
    var isAllEnglish = /^[a-zA-Z]+$/.test(message);
    if (cleanedMsg.length < 4 || isRepeatedChar || meaninglessWords.indexOf(cleanedMsg) !== -1 || isAllDigits || isAllEnglish) {
        showMsg('请填写具体的问题以方便我们高效处理');
        document.getElementById('supportMessage').focus();
        return;
    }
    if (!contactValue) { showMsg('请填写' + (typeLabels[contactType] || '联系方式')); document.getElementById('supportContactInput').focus(); return; }
    if (contactType === 'qq' && !/^\d{5,15}$/.test(contactValue)) { showMsg('QQ 格式不正确'); document.getElementById('supportContactInput').focus(); return; }
    if (contactType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue)) { showMsg('E-mail 格式不正确'); document.getElementById('supportContactInput').focus(); return; }

    btn.disabled = true; btn.textContent = '提交中...';
    var fd = new FormData();
    fd.append('message', message);
    fd.append('contact_type', contactType);
    fd.append('contact_value', contactValue);

    fetch(API_BASE + '/fhadmin/contact_submit.php', {method:'POST', body: fd, credentials:'include'})
    .then(function(r){ return r.json(); })
    .then(function(d){
        if (d.ok) {
            msg.textContent = d.msg || '提交成功，我们会尽快与您联系';
            msg.className = 'text-sm text-center text-green-500 mb-3';
            document.getElementById('supportForm').style.display = 'none';
        } else {
            showMsg(d.msg || '提交失败，请稍后重试');
        }
    })
    .catch(function(){ showMsg('网络错误，请重试'); })
    .finally(function(){ btn.disabled = false; btn.textContent = '提交'; });
}

function refreshCaptcha(){
    loadCaptcha(true);
    document.getElementById('captcha').value = '';
    CAPTCHA_LOADED = true;
    document.getElementById('captchaBox').classList.remove('hidden');
}

function submitLogin(e){
    e.preventDefault();
    var btn = document.getElementById('loginBtn');
    var msg = document.getElementById('loginMsg');
    var uEl = document.getElementById('loginUsernameInput');
    var pEl = document.getElementById('loginPasswordInput');
    var f = new FormData(document.getElementById('loginForm'));
    var username = (f.get('username') || '').trim();
    var password = f.get('password') || '';

    msg.className = 'text-sm text-center hidden';
    [uEl, pEl].forEach(function(el){
        el.classList.remove('border-brand-500','focus:border-brand-500');
        el.classList.add('border-gray-200','focus:border-transparent');
        var lb = el.parentElement.querySelector('label');
        if (lb) lb.classList.remove('text-brand-500');
    });

    function markErr(el, text){
        el.classList.remove('border-gray-200','focus:border-transparent');
        el.classList.add('border-brand-500','focus:ring-brand-500','focus:border-brand-500');
        var lb = el.parentElement.querySelector('label');
        if (lb) lb.classList.add('text-brand-500');
        el.focus();
        if (text) { msg.textContent = text; msg.className = 'text-sm text-center text-red-500'; }
    }

    if (!username) { markErr(uEl); return; }
    if (!password) { markErr(pEl); return; }
    if (!document.getElementById('loginAgreeTerms').checked) {
        msg.textContent = '请先阅读并同意用户须知';
        msg.className = 'text-sm text-center text-red-500';
        document.getElementById('loginSupport').classList.add('hidden');
        return;
    }

    btn.disabled = true; btn.textContent = '登录中...';
    fetch(API_BASE + '/config/login.php', {method:'POST', body: f, credentials:'include'})
    .then(function(r){ return r.json(); })
    .then(function(d){
        if (d.ok && d.auth) {
            window.location.href = API_BASE + '/fhadmin/login.php?auth=' + encodeURIComponent(d.auth);
        } else {
            msg.textContent = d.msg || '帐号或密码错误';
            msg.className = 'text-sm text-center text-red-500';
            document.getElementById('loginSupport').classList.remove('hidden');
        }
    })
    .catch(function(){ msg.textContent = '网络错误，请重试'; msg.className = 'text-sm text-center text-red-500'; document.getElementById('loginSupport').classList.remove('hidden'); })
    .finally(function(){ btn.disabled = false; btn.textContent = '登录'; });
}

function submitRegister(e){
    e.preventDefault();
    var btn=document.getElementById('registerBtn');
    var msg=document.getElementById('registerMsg');
    var f=new FormData(document.getElementById('registerForm'));

    var username = (f.get('username') || '').trim();
    var password = (f.get('password') || '').trim();
    var usage = (f.get('usage') || '').trim();
    var contactType = f.get('contact_type') || 'qq';
    var wechat = contactType === 'wechat' ? (f.get('wechat') || '').trim() : '';
    var telegram = contactType === 'telegram' ? (f.get('telegram') || '').trim().replace(/^@+/, '') : '';
    var qq = contactType === 'qq' ? (f.get('qq') || '').trim() : '';
    var email = contactType === 'email' ? (f.get('email') || '').trim() : '';
    var captchaInput = (f.get('captcha') || '').trim();

    msg.className='text-sm text-center hidden';

    var inputs = ['usernameInput','passwordInput','usageInput','wechatInput','telegramInput','qqInput','emailInput','captcha'];
    inputs.forEach(function(id){
        var el = document.getElementById(id);
        if(!el) return;
        el.classList.remove('border-brand-500','focus:border-brand-500');
        el.classList.add('border-gray-200','focus:border-transparent');
        var lb = el.parentElement.querySelector('label');
        if(lb) lb.classList.remove('text-brand-500');
    });

    function markErr(id, text){
        var el = document.getElementById(id);
        if(!el) return;
        el.classList.remove('border-gray-200','focus:border-transparent');
        el.classList.add('border-brand-500','focus:ring-brand-500','focus:border-brand-500');
        var lb = el.parentElement.querySelector('label');
        if(lb) lb.classList.add('text-brand-500');
        el.focus();
        if (text) {
            msg.textContent=text;msg.className='text-sm text-center text-red-500';
        }
    }

    if (!username) { markErr('usernameInput'); return; }
    if (username.length < 4 || username.length > 50) { markErr('usernameInput','帐号需 4-50 个字符'); return; }
    if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(username)) { markErr('usernameInput','帐号只能包含字母、数字、下划线、中文'); return; }
    var forbiddenNames = ['admin','administrator','root','superadmin','super','manager','test','tester','guest','user','users','system','sys','webmaster','webadmin','server','support','info','official','api','mod','moderator','owner','ops','dev','demo','sample','backup','restore','install','setup','config','default'];
    if (forbiddenNames.indexOf(username.toLowerCase()) !== -1) { markErr('usernameInput','请更换新帐号'); return; }
    if (!password) { markErr('passwordInput'); return; }
    if (password.length < 6) { markErr('passwordInput','密码至少 6 位'); return; }
    if (!usage) { markErr('usageInput','请填写使用需求'); return; }

    if (contactType === 'wechat' && !wechat) { markErr('wechatInput'); return; }
    if (contactType === 'telegram' && !telegram) { markErr('telegramInput'); return; }
    if (contactType === 'qq' && !qq) { markErr('qqInput'); return; }
    if (contactType === 'qq' && !/^\d{5,15}$/.test(qq)) { markErr('qqInput','QQ 格式不正确'); return; }
    if (contactType === 'email' && !email) { markErr('emailInput'); return; }
    if (contactType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { markErr('emailInput','E-mail 格式不正确'); return; }

    if (!captchaInput) { markErr('captcha'); return; }

    if (!document.getElementById('agreeTerms').checked) {
        msg.textContent='请先阅读并同意用户须知';msg.className='text-sm text-center text-red-500';
        return;
    }

    btn.disabled=true;btn.textContent='注册中...';
    fetch(API_BASE + '/config/register.php',{method:'POST',body:f,credentials:'include'})
    .then(function(r){return r.json();})
    .then(function(d){
        if(d.ok){
            document.getElementById('registerForm').style.display='none';
            document.getElementById('registerBtn').style.display='none';
            document.getElementById('registerSuccess').classList.remove('hidden');
            document.getElementById('registerSuccessMsg').innerHTML=d.msg;
            var btn = document.getElementById('goAdminBtn');
            if (d.auth) {
                btn.href = API_BASE + '/fhadmin/login.php?auth=' + encodeURIComponent(d.auth);
            }
        }
        else{msg.textContent=d.msg;msg.className='text-sm text-center text-red-500';refreshCaptcha();}
    })
    .catch(function(){msg.textContent='网络错误，请重试';msg.className='text-sm text-center text-red-500';refreshCaptcha();})
    .finally(function(){btn.disabled=false;btn.textContent='立即注册';});
}
function copyRegContact(el){
    var val = (el && el.getAttribute('data-value')) || '';
    if (!val) return;
    function showTip(text) {
        var tip = document.createElement('div');
        tip.textContent = text;
        tip.style.cssText = 'position:fixed;z-index:99999;background:rgba(0,0,0,.78);color:#fff;padding:4px 9px;border-radius:4px;font-size:12px;line-height:1.5;white-space:nowrap;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.2);left:-9999px;top:-9999px;';
        document.body.appendChild(tip);
        var r = el.getBoundingClientRect();
        var left = r.right + 8;
        var top = r.top + (r.height - tip.offsetHeight) / 2;
        var maxX = window.innerWidth || document.documentElement.clientWidth;
        if (left + tip.offsetWidth > maxX - 4) left = r.left - tip.offsetWidth - 8;
        if (left < 4) left = 4;
        if (top < 4) top = 4;
        tip.style.left = left + 'px';
        tip.style.top = top + 'px';
        setTimeout(function(){ if (tip.parentNode) tip.parentNode.removeChild(tip); }, 2400);
    }
    function done() { showTip('QQ号 ' + val + ' 已复制，请到QQ添加好友联系'); }
    function tryFallback() {
        var ta = document.createElement('textarea');
        ta.value = val;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:-999px;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); }
        catch (e) { showTip('复制失败，请手动复制QQ号：' + val); }
        ta.remove();
    }
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(val).then(done).catch(tryFallback);
    } else {
        tryFallback();
    }
}

(function initGoAdminBtn(){
    var btn = document.getElementById('goAdminBtn');
    if (btn) btn.href = API_BASE + '/fhadmin/login.php';
})();

document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click',function(e){
        e.preventDefault();
        var target=this.getAttribute('href').slice(1);
        var el=document.getElementById(target);
        if(el)el.scrollIntoView({behavior:'instant'});
        if(history.replaceState){
            history.replaceState(null,'',window.location.pathname+window.location.search);
        }
        return false;
    });
});
(function(){
    if (typeof LA === 'undefined') return;
    var s = ['L','I','U','x','v','6','C','q','8','w','Z','7','m','k','B','m'].join('');
    LA.init({id: s, ck: s});
})();