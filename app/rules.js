/* Raízes — triagem de cidadania por descendência, sem IA.
   Regras resumidas e revisadas em dezembro de 2026. É uma triagem, não um parecer jurídico.
   Ao mudar uma lei, atualize RULES_VERSION e a regra do país. */
(function () {
  const RULES_VERSION = 'dezembro de 2026';
  const yr = s => { const m = String(s || '').match(/\d{4}/); return m ? +m[0] : 0; };

  // Linhas de ascendência a partir da raiz: [{id, path:['f','m'], chain:[ids da raiz até o ancestral]}]
  function lines(P, root) {
    const out = [];
    const walk = (id, path, chain, seen) => {
      const p = P[id]; if (!p || seen.has(id) || path.length > 8) return;
      seen = new Set(seen).add(id);
      out.push({ id, path, chain: [...chain, id] });
      for (const k of ['f', 'm']) if (p[k]) walk(p[k], [...path, k], [...chain, id], seen);
    };
    if (root) walk(root, [], [], new Set());
    return out;
  }
  const isFrom = (p, c) => p && (p.bc === c || (p.nat || []).includes(c));
  const bornIn = (p, c) => p && p.bc === c;
  // Linha quebrada: algum ancestral da cadeia se naturalizou antes de o filho (da cadeia) nascer.
  function broken(P, chain) {
    for (let i = chain.length - 1; i > 0; i--) {
      const anc = P[chain[i]], kid = P[chain[i - 1]];
      const nz = yr(anc.nz), kb = yr(kid.bd);
      if (nz && kb && nz < kb) return `${anc.name} se naturalizou (${nz}) antes do nascimento de ${kid.name} (${kb})`;
    }
    return '';
  }
  // Ancestral mais próximo ligado ao país (nascido lá primeiro; depois por nacionalidade).
  function closest(P, L, c, onlyBorn) {
    const c1 = L.filter(l => l.path.length > 0 && bornIn(P[l.id], c));
    const c2 = onlyBorn ? [] : L.filter(l => l.path.length > 0 && isFrom(P[l.id], c));
    const all = c1.length ? c1 : c2;
    return all.sort((a, b) => a.path.length - b.path.length)[0] || null;
  }
  const rel = l => {
    const g = l.path.length, side = l.path.map(k => (k === 'f' ? 'pai' : 'mãe')).join(' › ');
    const w = ['', 'pai/mãe', 'avô/avó', 'bisavô/bisavó', 'trisavô/trisavó'][g] || `ancestral (${g}ª geração)`;
    return `${w} (${side})`;
  };
  const DOCS = {
    base: ['Certidões de nascimento, casamento e óbito de toda a linha, em inteiro teor', 'Apostila de Haia e tradução juramentada'],
    IT: ['Certidão de nascimento italiana do ancestral (estratto/atto di nascita)', 'Certidão Negativa de Naturalização (CNN) no Brasil'],
    PT: ['Assento de nascimento português do ancestral', 'Certificado de português nível A2 (CIPLE) e prova de ligação à comunidade'],
    ES: ['Certidão literal de nascimento espanhola do pai/mãe'],
    DE: ['Prova da cidadania alemã do ancestral (passaporte, certidões, registros de emigração)', 'Formulários do BVA (Bundesverwaltungsamt)'],
    PL: ['Documentos poloneses do ancestral (passaporte, registro militar, certidões)', 'Prova de que não houve perda da cidadania antes de 1951'],
    JP: ['Koseki tohon (registro familiar japonês) do pai/mãe'],
    LB: ['Registro do pai/avô no registro civil libanês (ikhraj qaid)'],
  };
  const SRC = {
    IT: { title: 'Ministério das Relações Exteriores da Itália', url: 'https://www.esteri.it/it/servizi-consolari-e-visti/italiani-all-estero/cittadinanza/' },
    PT: { title: 'Justiça.gov.pt — Nacionalidade', url: 'https://justica.gov.pt/Registos/Nacionalidade' },
    ES: { title: 'Ministério de Assuntos Exteriores da Espanha', url: 'https://www.exteriores.gob.es/es/Comunicacion/Exteriores-explica/Paginas/2026_Articulos/Ley-nietos-memoria-democratica-nacionalidad-espanola.aspx' },
    DE: { title: 'Bundesverwaltungsamt — Cidadania', url: 'https://www.bva.bund.de/EN/Services/Citizens/ID-Documents-Law/Citizenship/citizenship_node.html' },
    PL: { title: 'Governo da Polônia — confirmação de cidadania', url: 'https://www.gov.pl/web/gov/potwierdz-posiadanie-lub-utrate-obywatelstwa-polskiego' },
  };

  function evaluate(P, root) {
    const L = lines(P, root);
    const R = P[root]; if (!R) return { version: RULES_VERSION, items: [] };
    const rb = yr(R.bd);
    const countries = new Set();
    L.forEach(l => { const p = P[l.id]; if (l.path.length) { if (p.bc) countries.add(p.bc); (p.nat || []).forEach(c => countries.add(c)); } });
    countries.delete(R.bc || 'BR');
    const items = [];
    const push = (c, level, title, basis, extra = {}) => items.push({ country: c, level, title, basis, docs: [...(DOCS[c] || []), ...DOCS.base].slice(0, 4), source: SRC[c] || null, ...extra });

    for (const c of countries) {
      const l = closest(P, L, c, false);
      if (!l) continue;
      const g = l.path.length, A = P[l.id], br = broken(P, l.chain), who = `${A.name}, ${rel(l)}`;
      if (c === 'IT') {
        const lb = closest(P, L, 'IT', true);
        if (!lb) { push(c, 'possível', 'Cidadania italiana', `Há ancestral com nacionalidade italiana (${who}), mas nenhum nascido na Itália na árvore. Pela Lei 74/2025, é preciso pai/mãe ou avô/avó nascido na Itália com só a cidadania italiana, ou pai/mãe que morou 2 anos na Itália antes do seu nascimento.`); continue; }
        const g2 = lb.path.length, B = P[lb.id], br2 = broken(P, lb.chain), who2 = `${B.name}, ${rel(lb)}`;
        const other = (B.nat || []).some(x => x !== 'IT') || !!B.nz;
        const pre48 = lb.chain.some((id, i) => i > 0 && lb.path[i - 1] === 'm' && yr(P[lb.chain[i - 1]]?.bd) && yr(P[lb.chain[i - 1]].bd) < 1948);
        if (br2) push(c, 'improvável', 'Cidadania italiana', `A transmissão parece interrompida: ${br2}.`);
        else if (g2 <= 2 && !other) push(c, g2 === 1 ? 'forte' : 'possível', 'Cidadania italiana', `${who2} nasceu na Itália. A Lei 74/2025 aceita pai/mãe ou avô/avó nascido na Itália que tenha (ou tinha ao morrer) só a cidadania italiana. Confirme que ${B.name} nunca se naturalizou.${pre48 ? ' Atenção: transmissão pela mãe antes de 1948 só por via judicial.' : ''}`);
        else if (g2 <= 2) push(c, 'improvável', 'Cidadania italiana', `${who2} nasceu na Itália, mas consta outra nacionalidade ou naturalização. A Lei 74/2025 exige que o ancestral tenha só a cidadania italiana.`);
        else push(c, 'improvável', 'Cidadania italiana', `O ancestral italiano mais próximo é ${who2}. Desde a Lei 74/2025 (confirmada pela Corte Constitucional em 2026), bisnetos e além não têm direito automático, salvo pedidos iniciados até 27/03/2025.`);
        continue;
      }
      if (c === 'PT') {
        if (br && g > 1) { push(c, 'improvável', 'Cidadania portuguesa', `A transmissão parece interrompida: ${br}.`); continue; }
        if (g === 1) push(c, 'forte', 'Cidadania portuguesa', `${who} é português(a). Filhos de portugueses têm nacionalidade de origem, por registro do nascimento.`);
        else if (g === 2) push(c, bornIn(A, 'PT') ? 'possível' : 'improvável', 'Cidadania portuguesa', bornIn(A, 'PT') ? `${who} nasceu em Portugal. Netos de portugueses de origem podem pedir a nacionalidade; desde a Lei Orgânica 1/2026 é preciso provar português (A2) e conhecimento da cultura e história portuguesas.` : `${who} tem nacionalidade portuguesa, mas não consta nascido em Portugal. Netos só têm acesso se o avô/avó for português de origem (não naturalizado).`);
        else push(c, 'improvável', 'Cidadania portuguesa', `O ancestral português mais próximo é ${who}. Bisnetos só podem pedir por naturalização, com 5 anos de residência legal em Portugal (Lei Orgânica 1/2026).`);
        continue;
      }
      if (c === 'ES') {
        if (g === 1) push(c, 'possível', 'Cidadania espanhola', `${who} é espanhol(a). Filhos de espanhóis de origem podem obter a nacionalidade pelo Código Civil.`);
        else push(c, 'improvável', 'Cidadania espanhola', `O ancestral espanhol mais próximo é ${who}. A via para netos (Lei de Memória Democrática) encerrou em outubro de 2025; só seguem os pedidos já feitos.`);
        continue;
      }
      if (c === 'DE') {
        if (br) { push(c, 'improvável', 'Cidadania alemã', `A transmissão parece interrompida: ${br}. Até 2000, quem se naturalizava em outro país perdia a cidadania alemã.`); continue; }
        if (g === 1 && l.path[0] === 'm' && rb && rb < 1975) push(c, 'possível', 'Cidadania alemã', `Sua mãe é alemã e você nasceu antes de 1975: há direito por declaração (§ 5 StAG), com prazo até 19/08/2031.`);
        else if (g === 1) push(c, 'forte', 'Cidadania alemã', `${who} é alemão/alemã. Filhos de alemães normalmente são alemães de nascimento (confirme o casamento dos pais se nasceu antes de 1993 de pai alemão).`);
        else push(c, 'possível', 'Cidadania alemã', `${who} é de origem alemã. A cidadania pode ter passado pelas gerações se ninguém se naturalizou antes do nascimento do filho e se as regras de pai/mãe da época foram atendidas. Exige análise detalhada; perseguidos pelo nazismo e descendentes têm via própria (§ 15 StAG).`);
        continue;
      }
      if (c === 'PL') {
        push(c, br ? 'improvável' : 'possível', 'Cidadania polonesa', br ? `A transmissão parece interrompida: ${br}.` : `${who} é de origem polonesa. É possível confirmar a cidadania se o ancestral saiu da Polônia depois de 1920 e não a perdeu (por exemplo, por naturalização antes de 1951 ou serviço militar estrangeiro). Exige análise detalhada.`);
        continue;
      }
      if (c === 'JP') {
        push(c, g === 1 ? 'possível' : 'improvável', 'Nacionalidade japonesa', g === 1 ? `${who} é japonês(a). A nacionalidade passa se o nascimento foi registrado no koseki dentro de 3 meses; depois disso, só por naturalização.` : `O ancestral japonês mais próximo é ${who}. O Japão não transmite nacionalidade a netos ou bisnetos nascidos no exterior.`);
        continue;
      }
      if (c === 'LB') {
        const paternal = l.path.every(k => k === 'f');
        push(c, paternal ? 'possível' : 'improvável', 'Cidadania libanesa', paternal ? `${who} é libanês e a linha é só paterna. A cidadania libanesa passa pelo pai, e descendentes de emigrantes podem recuperá-la (Lei 41/2015).` : `${who} é libanês(a), mas a linha passa por uma mulher. A cidadania libanesa só é transmitida pelo pai.`);
        continue;
      }
      push(c, 'sem regra', `Origem: ${c}`, `${who} é ligado(a) a este país. Ainda não temos regra cadastrada; consulte o consulado.`);
    }
    const order = { forte: 0, possível: 1, improvável: 2, 'sem regra': 3 };
    items.sort((a, b) => order[a.level] - order[b.level]);
    return { version: RULES_VERSION, items };
  }
  window.RZ_RULES = { evaluate, version: RULES_VERSION, lines };
})();
