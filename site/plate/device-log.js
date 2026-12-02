(() => {
  'use strict';
  const key = 'registry-device-log-v1';
  let data = {round:0, scores:[], slips:[], sequence:0};
  try { const saved = JSON.parse(localStorage.getItem(key)); if (saved && Array.isArray(saved.scores) && Array.isArray(saved.slips)) data = saved; } catch {}
  function save() { try { localStorage.setItem(key, JSON.stringify(data)); } catch {} }
  const reply = (result, status = 200) => Promise.resolve({ok:status === 200, status, json:() => Promise.resolve(result)});
  window.deskFetch = (path, options = {}) => {
    const url = new URL(path, 'https://desk.invalid');
    const query = url.searchParams;
    const body = options.body ? JSON.parse(options.body) : {};
    if (url.pathname === '/api/qc') {
      const me = body.dev || query.get('me');
      if (query.has('round')) data.round++;
      if (options.method === 'POST') {
        const old = data.scores.find(row => row.dev === me);
        if (!old || old.score <= body.score) {
          data.scores = data.scores.filter(row => row.dev !== me);
          data.scores.push({dev:me, tag:body.tag, score:body.score, acc:body.shots ? Math.round(body.hits / body.shots * 100) : 0});
          data.scores.sort((a,b) => b.score - a.score);
        }
      }
      save();
      const top = data.scores.slice(0,20).map((row,i) => ({...row, rank:i + 1, me:row.dev === me}));
      return reply({top, mine:top.find(r => r.me), round:data.round});
    }
    if (options.method === 'DELETE') {
      data.slips = data.slips.filter(s => String(s.id) !== query.get('id') || s.tok !== query.get('tok')); save(); return reply({});
    }
    if (body.attach) {
      const old = data.slips.find(s => s.id === body.attach && s.tok === body.tok);
      if (!old) return reply({}, 404);
      old.ticket = body.img; save(); return reply({id:old.id, tok:old.tok});
    }
    if (options.method === 'POST') {
      const id = ++data.sequence, tok = String(id) + '-' + Date.now();
      data.slips.unshift({id, tok, img:body.img, name:body.name}); data.slips = data.slips.slice(0,5); save(); return reply({id, tok});
    }
    return reply({count:data.slips.length, items:data.slips.map(({id,img,name}) => ({id,img,name}))});
  };
})();
