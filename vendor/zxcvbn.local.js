/*
  Local lightweight zxcvbn-compatible fallback for development/testing.
  NOT the real zxcvbn implementation; provides a similar interface:
  - zxcvbn(password) => { score: 0..4, feedback: { warning, suggestions: [] } }

  Instructions: If you prefer the real zxcvbn, replace this file with the official minified build
  (download from https://github.com/dropbox/zxcvbn and place it at vendor/zxcvbn.local.js),
  or install via npm and bundle it in your build.
*/
(function(global){
  function simpleFeedback(pwd){
    const suggestions = [];
    if(pwd.length < 8) suggestions.push('Use pelo menos 8 caracteres.');
    if(!/[0-9]/.test(pwd)) suggestions.push('Inclua números.');
    if(!/[A-Z]/.test(pwd)) suggestions.push('Inclua letras maiúsculas.');
    if(!/[^A-Za-z0-9]/.test(pwd)) suggestions.push('Inclua um símbolo, ex: @#$%');
    const warning = pwd.length ? (pwd.length < 6 ? 'Muito curta' : '') : '';
    return {warning, suggestions};
  }

  function zxcvbnMock(password){
    if(!password) return {score:0, feedback:{warning:'', suggestions:[]}};
    let score=0;
    if(password.length >= 8) score++;
    if(/[A-Z]/.test(password)) score++;
    if(/[0-9]/.test(password)) score++;
    if(/[^A-Za-z0-9]/.test(password)) score++;
    score = Math.min(4, score);
    return {score, feedback: simpleFeedback(password)};
  }

  if(!global.zxcvbn){
    global.zxcvbn = zxcvbnMock;
  }
})(window);
