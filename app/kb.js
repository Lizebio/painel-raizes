/* Raízes — onde procurar registros (sem IA): arquivos por país, links de busca prontos e próximos passos. */
(function () {
  const A = {
    IT: [['Portal Antenati (registros civis italianos)', 'https://antenati.cultura.gov.it'], ['FamilySearch — Itália', 'https://www.familysearch.org/pt/wiki/Italy_Genealogy']],
    PT: [['Digitarq — arquivos distritais de Portugal', 'https://digitarq.arquivos.pt'], ['Tombo.pt — índices paroquiais', 'https://www.tombo.pt']],
    ES: [['PARES — Arquivos Estatais da Espanha', 'https://pares.cultura.gob.es'], ['FamilySearch — Espanha', 'https://www.familysearch.org/pt/wiki/Spain_Genealogy']],
    DE: [['Matricula — livros paroquiais católicos', 'https://data.matricula-online.eu'], ['Archion — livros paroquiais protestantes', 'https://www.archion.de']],
    PL: [['Geneteka — índices de registros poloneses', 'https://geneteka.genealodzy.pl'], ['Szukaj w Archiwach', 'https://www.szukajwarchiwach.gov.pl']],
    JP: [['Museu Histórico da Imigração Japonesa (Bunkyo)', 'https://www.bunkyo.org.br'], ['FamilySearch — Japão', 'https://www.familysearch.org/pt/wiki/Japan_Genealogy']],
    LB: [['FamilySearch — Líbano', 'https://www.familysearch.org/pt/wiki/Lebanon_Genealogy']],
    SY: [['FamilySearch — Síria', 'https://www.familysearch.org/pt/wiki/Syria_Genealogy']],
    BR: [['Registro Civil — pedido de certidões online', 'https://www.registrocivil.org.br'], ['Arquivo Nacional — SIAN (naturalizações, imigração)', 'https://sian.an.gov.br']],
    _arrival: [['Museu da Imigração do Estado de São Paulo', 'https://museudaimigracao.org.br'], ['Arquivo Nacional — SIAN', 'https://sian.an.gov.br']],
    _any: [['FamilySearch (gratuito)', 'https://www.familysearch.org/pt/'], ['WikiTree', 'https://www.wikitree.com']],
  };
  const parts = name => { const t = String(name || '').trim().split(/\s+/); return { g: t[0] || '', s: t.length > 1 ? t[t.length - 1] : '' }; };
  const yr = s => (String(s || '').match(/\d{4}/) || [''])[0];
  const enc = encodeURIComponent;
  function searchLinks(p) {
    const { g, s } = parts(p.name), y = +yr(p.bd), place = (p.bp || '').split(',')[0].trim();
    const L = [];
    let fs = `https://www.familysearch.org/search/record/results?q.givenName=${enc(g)}&q.surname=${enc(s)}`;
    if (y) fs += `&q.birthLikeDate.from=${y - 2}&q.birthLikeDate.to=${y + 2}`;
    if (place) fs += `&q.birthLikePlace=${enc(place)}`;
    L.push({ title: 'FamilySearch', url: fs });
    if (p.bc === 'IT') L.push({ title: 'Antenati', url: `https://antenati.cultura.gov.it/search-nominative/?cognome=${enc(s)}&nome=${enc(g)}` });
    if (p.bc === 'PL') L.push({ title: 'Geneteka', url: `https://geneteka.genealodzy.pl/index.php?op=gt&lang=pol&w=&rid=B&search_lastname=${enc(s)}&search_name=${enc(g)}` });
    L.push({ title: 'WikiTree', url: `https://www.wikitree.com/index.php?title=Special:SearchPerson&wpFirst=${enc(g)}&wpLast=${enc(s)}` });
    L.push({ title: 'Find a Grave', url: `https://www.findagrave.com/memorial/search?firstname=${enc(g)}&lastname=${enc(s)}${y ? '&birthyear=' + y + '&birthyearfilter=5' : ''}` });
    L.push({ title: 'Geni', url: `https://www.geni.com/search?search_type=people&names=${enc(g + ' ' + s)}` });
    return L;
  }
  // Próximos passos automáticos a partir da árvore.
  function nextSteps(P, root, cname) {
    if (!root || !P[root]) return [];
    const out = [], seen = new Set();
    const walk = (id, d) => {
      const p = P[id]; if (!p || seen.has(id) || d > 8) return; seen.add(id);
      const missing = !p.f || !p.m;
      if (p.bc && p.bc !== 'BR' && d > 0) {
        out.push({ d: d + 10, t: `Ache o registro de nascimento ou batismo de ${p.name}${p.bp ? ' em ' + p.bp : ''} (${cname(p.bc)}).`, links: (A[p.bc] || A._any).map(([title, url]) => ({ title, url })) });
        out.push({ d: d + 9, t: `Ache a chegada de ${p.name} ao Brasil (lista de bordo, registro de imigrante) e a naturalização, se houve.`, links: A._arrival.map(([title, url]) => ({ title, url })) });
      } else if (missing) {
        out.push({ d, t: `Peça a certidão de nascimento em inteiro teor de ${p.name}${p.bp ? ' (cartório de ' + p.bp.split(',')[0] + ')' : ''}: ela traz os nomes dos pais e, muitas vezes, dos avós.`, links: A.BR.slice(0, 1).map(([title, url]) => ({ title, url })) });
      }
      if (!p.bd && d > 0) out.push({ d: d - 1, t: `Descubra o ano de nascimento de ${p.name} — sem ele, as buscas erram homônimos.`, links: [] });
      for (const k of ['f', 'm']) if (p[k]) walk(p[k], d + 1);
    };
    walk(root, 0);
    return out.sort((a, b) => b.d - a.d).slice(0, 6);
  }
  // Nomes de países em vários idiomas → ISO2 (para ler lugares do WikiTree, GEDCOM e OCR).
  function countryIndex(codes) {
    const idx = {}, norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    for (const lang of ['pt-BR', 'en', 'it', 'es', 'de', 'fr']) {
      let dn = null; try { dn = new Intl.DisplayNames([lang], { type: 'region' }); } catch (e) {}
      if (dn) for (const c of codes) { try { idx[norm(dn.of(c))] = c; } catch (e) {} }
    }
    Object.assign(idx, { usa: 'US', 'united states of america': 'US', eua: 'US', 'estados unidos da america': 'US', england: 'GB', scotland: 'GB', wales: 'GB', inglaterra: 'GB', escocia: 'GB', prussia: 'DE', 'prussia (germany)': 'DE', baviera: 'DE', bavaria: 'DE', 'kingdom of italy': 'IT', 'regno d\'italia': 'IT', 'reino de portugal': 'PT', 'imperio do brasil': 'BR', 'empire of brazil': 'BR', 'brasil': 'BR', 'brazil': 'BR', galicia: 'ES', 'russian empire': 'RU', 'ottoman empire': 'TR', 'imperio otomano': 'TR', 'mount lebanon': 'LB', 'monte libano': 'LB', 'grande liban': 'LB' });
    return { idx, norm };
  }
  window.RZ_KB = { archives: A, searchLinks, nextSteps, countryIndex };
})();
