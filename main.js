(function(){
  // Elements
  const form = document.getElementById('cadastroForm');
  const email = document.getElementById('email');
  const nome = document.getElementById('nome');
  const sobrenome = document.getElementById('sobrenome');
  const senha = document.getElementById('senha');
  const confirmSenha = document.getElementById('confirmSenha');
  const showPwd = document.getElementById('showPwd');
  const strengthLabelEl = document.getElementById('senhaStrengthLabel');
  const suggestionsList = document.getElementById('pwdSuggestions');
  const serverMessage = document.getElementById('serverMessage');
  const submitBtn = document.getElementById('submitBtn');

  const bars = Array.from(document.querySelectorAll('.strength-bars .bar'));

  let pwdScore = 0;

  /* Theme toggle: persist with localStorage and apply to :root via data-theme */
  const themeToggle = document.getElementById('themeToggle');
  const THEME_KEY = 'pf_theme';

  function applyTheme(theme){
    if(theme === 'dark') document.documentElement.setAttribute('data-theme','dark');
    else document.documentElement.removeAttribute('data-theme');
    if(themeToggle) themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    if(themeToggle) themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function loadTheme(){
    const saved = localStorage.getItem(THEME_KEY);
    if(saved) return saved;
    // respect system preference
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }

  // Init theme
  const initialTheme = loadTheme(); applyTheme(initialTheme);
  if(themeToggle) themeToggle.addEventListener('click', ()=>{ const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; applyTheme(next); localStorage.setItem(THEME_KEY, next); });

  // Helpers
  function $(id){ return document.getElementById(id); }
  function setError(id, msg){ const el = $(id); if(el) el.textContent = msg || ''; }
  function clearErrors(){ setError('nomeError',''); setError('emailError',''); setError('senhaHelp',''); setError('confirmError',''); setError('sobrenomeError',''); }

  function setServerMessage(text, type){ serverMessage.hidden = false; serverMessage.textContent = text; serverMessage.className = 'server-message ' + (type === 'success' ? 'success' : 'error'); }
  function clearServerMessage(){ serverMessage.hidden = true; serverMessage.textContent = ''; serverMessage.className = 'server-message'; }

  function setFieldState(fieldName, valid){
    const wrap = document.querySelector(`.input-wrap[data-field="${fieldName}"]`);
    if(!wrap) return;
    if(valid){ wrap.classList.remove('invalid'); wrap.classList.add('valid'); }
    else{ wrap.classList.remove('valid'); wrap.classList.add('invalid'); }
  }

  function strengthLabel(score){ return ['Muito fraca','Fraca','Média','Boa','Forte'][score] || '—'; }

  function updateStrengthUI(score, feedback){
    pwdScore = score; bars.forEach((b,i)=>{ b.classList.toggle('active', i < score); });
    strengthLabelEl.textContent = `Força: ${strengthLabel(score)}`;
    // suggestions
    suggestionsList.innerHTML = '';
    if(feedback){
      (feedback.suggestions || []).slice(0,3).forEach(s=>{
        const li = document.createElement('li'); li.textContent = s; suggestionsList.appendChild(li);
      });
      if(feedback.warning){ const li = document.createElement('li'); li.textContent = feedback.warning; suggestionsList.appendChild(li); }
    }
  }

  function evaluatePassword(pwd){
    if(window.zxcvbn){
      const res = zxcvbn(pwd);
      updateStrengthUI(res.score, res.feedback);
    }else{
      let score = 0; if(pwd.length >= 6) score++; if(/[A-Z]/.test(pwd)) score++; if(/[0-9]/.test(pwd)) score++; if(/[^A-Za-z0-9]/.test(pwd)) score++; score = Math.min(4, score); updateStrengthUI(score, null);
    }
  }

  // Toggle show password
  showPwd && showPwd.addEventListener('change', ()=>{
    const t = showPwd.checked ? 'text' : 'password'; senha.type = t; confirmSenha.type = t;
  });

  // Input interactions: toggle 'filled' class and live validation
  document.querySelectorAll('.input-wrap input').forEach(inp=>{
    const wrap = inp.closest('.input-wrap');
    const field = wrap && wrap.dataset.field;

    const toggleFilled = ()=>{
      if(inp.value && inp.value.trim() !== '') wrap.classList.add('filled'); else wrap.classList.remove('filled');
    };
    toggleFilled();
    inp.addEventListener('input', ()=>{
      toggleFilled();
      if(field === 'senha'){
        evaluatePassword(inp.value);
        setError('senhaHelp','');
      }
      if(field === 'confirmSenha'){
        setError('confirmError','');
      }
      if(field === 'email') setError('emailError','');
      if(field === 'nome') setError('nomeError','');
    });

    inp.addEventListener('blur', ()=>{
      // Basic validation per field
      if(field === 'email'){
        if(!inp.checkValidity()) { setError('emailError','Informe um e-mail válido.'); setFieldState('email',false); }
        else setFieldState('email',true);
      }
      if(field === 'nome'){
        if(!inp.value.trim()){ setError('nomeError','O nome é obrigatório.'); setFieldState('nome',false); }
        else setFieldState('nome',true);
      }
      if(field === 'confirmSenha'){
        if(inp.value !== senha.value){ setError('confirmError','As senhas não coincidem.'); setFieldState('confirmSenha',false); }
        else setFieldState('confirmSenha',true);
      }
    });
  });

  // Simula validação server-side
  function simulateServerValidation(data){
    return new Promise((resolve,reject)=>{
      setTimeout(()=>{
        const errors = {};
        if(data.email && data.email.endsWith('@taken.com')) errors.email = 'Este e-mail já está em uso.';
        if(data.nome && data.nome.toLowerCase() === 'admin') errors.nome = 'Nome não permitido.';
        if(Object.keys(errors).length) return reject({errors});
        return resolve({ok:true});
      }, 800);
    });
  }

  // Submit handling
  form.addEventListener('submit', async function(e){
    e.preventDefault(); clearErrors(); clearServerMessage();

    // client-side validations
    let valid = true;
    if(!nome.value.trim()){ setError('nomeError','O nome é obrigatório.'); setFieldState('nome',false); valid=false; }
    if(!email.checkValidity()){ setError('emailError','Informe um e-mail válido.'); setFieldState('email',false); valid=false; }
    if(senha.value.length < 6){ setError('senhaHelp','A senha deve ter pelo menos 6 caracteres.'); setFieldState('senha',false); valid=false; }
    if(pwdScore < 2){ setError('senhaHelp','A senha é muito fraca. Escolha uma senha mais forte.'); setFieldState('senha',false); valid=false; }
    if(senha.value !== confirmSenha.value){ setError('confirmError','As senhas não coincidem.'); setFieldState('confirmSenha',false); valid=false; }

    if(!valid){
      const firstErr = document.querySelector('.error:not(:empty)');
      if(firstErr){ const wrap = firstErr.closest('.input-wrap'); wrap && wrap.classList.add('shake'); setTimeout(()=>wrap && wrap.classList.remove('shake'), 400); const focusEl = wrap && wrap.querySelector('input, textarea, select'); focusEl && focusEl.focus(); }
      return;
    }

    // check terms
    const terms = document.getElementById('terms');
    if(!terms || !terms.checked){ setError('termsError', 'Você precisa aceitar os Termos de Uso para continuar.'); const wrap = document.querySelector('.input-wrap[data-field="terms"]'); wrap && wrap.classList.add('shake'); setTimeout(()=>wrap && wrap.classList.remove('shake'), 400); return; }

    // Disable submit, show spinner
    submitBtn.disabled = true; submitBtn.classList.add('btn-loading');

    const data = { nome: nome.value.trim(), sobrenome: sobrenome.value.trim(), email: email.value.trim(), senha: senha.value, genero: (document.querySelector('input[name="genero"]:checked')||{}).value || '' };

    try{
      setServerMessage('Enviando...', '');

      // Tenta submeter ao endpoint real '/submit' em JSON
      const resp = await fetch('/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nome: nome.value.trim(), sobrenome: sobrenome.value.trim(), email: email.value.trim(), senha: senha.value })
      });

      if(resp.ok){
        setServerMessage('Cadastro realizado com sucesso!', 'success');
        form.reset(); document.querySelectorAll('.input-wrap').forEach(w=>w.classList.remove('filled','valid'));
        bars.forEach(b=>b.classList.remove('active'));
        strengthLabelEl.textContent = 'Força: —'; suggestionsList.innerHTML = '';
        return;
      }

      // Se não OK, tenta interpretar erros do servidor
      if(resp.status === 400){
        let payload = await resp.json().catch(()=>null);
        // payload pode ser { errors: [ { msg, param } ] } ou { errors: { email: 'msg' } }
        if(payload && payload.errors){
          if(Array.isArray(payload.errors)){
            payload.errors.forEach(e=>{ if(e.param) setError(e.param + 'Error', e.msg); });
          }else{
            Object.keys(payload.errors).forEach(k=> setError(k + 'Error', payload.errors[k]));
          }
        }else{
          setServerMessage('Erro de validação no servidor.', 'error');
        }
      }else{
        // fallback para quando /submit não está disponível — usar simulação local
        await simulateServerValidation({ nome: nome.value.trim(), email: email.value.trim() });
        setServerMessage('Cadastro realizado (modo simulado).', 'success');
      }

    }catch(err){
      // network or other error: fallback para simulação
      try{
        await simulateServerValidation({ nome: nome.value.trim(), email: email.value.trim() });
        setServerMessage('Cadastro realizado (modo simulado).', 'success');
      }catch(simErr){
        setServerMessage('Erro ao enviar o formulário. Verifique sua conexão.', 'error');
        if(simErr && simErr.errors){ Object.keys(simErr.errors).forEach(k=> setError(k + 'Error', simErr.errors[k])); }
      }
    }finally{
      submitBtn.disabled = false; submitBtn.classList.remove('btn-loading');
    }

  });

  // Make Enter submit from any field (default browser behavior), but ensure validations run on blur first
  Array.from(form.elements).forEach(el=> el.addEventListener('keydown', (ev)=>{ if(ev.key === 'Enter' && el.tagName === 'INPUT') { el.blur(); } }));

})();