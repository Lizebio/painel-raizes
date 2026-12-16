# Checklist de lançamento

O que já está pronto (feito sem precisar de você) e o que só você pode fazer.

## Pronto

- [x] Site próprio estático: página de vendas (`index.html`) + aplicativo (`app/`).
- [x] Funciona sem IA: pesquisa no WikiTree, leitura de documentos por OCR, triagem de cidadania por regras, próximos passos com links.
- [x] Mapa de rotas, linha do tempo, relatório em PDF, backup e restauração, GEDCOM.
- [x] Instalável no celular e funciona offline (PWA).
- [x] Rascunhos de Política de Privacidade e Termos de Uso.
- [x] Versão com IA continua no claude.ai (mesmo código).

## Só você pode fazer

1. **Ativar o site (1 minuto, pelo celular):** GitHub → repositório `painel-raizes` → Settings → Pages → *Deploy from a branch* → `main` / `/ (root)` → Save. Endereço: `https://lizebio.github.io/painel-raizes/`.
2. **Testar com famílias reais** (10–20 pessoas): anotar quantos ancestrais a pesquisa achou e se a triagem bateu com a opinião de uma assessoria.
3. **Empresa:** abrir MEI ou ME (CNAE de serviços de informação/software) para emitir nota.
4. **Advogado:** revisar `privacidade.html` e `termos.html`, preencher razão social, CNPJ, contato do encarregado (LGPD) e foro.
5. **Marca:** consultar “Raízes” no INPI (busca de marcas). Se estiver ocupada, escolher outro nome antes de investir em divulgação.
6. **Domínio:** registrar um `.com.br` no Registro.br e apontar para o GitHub Pages (Settings → Pages → Custom domain).
7. **Pagamento (quando lançar o Pro):** conta no Mercado Pago ou Stripe (Pix + cartão). Precisa de backend para liberar o plano — próximo passo técnico.
8. **WikiTree:** ler a política de apps (wikitree.com/wiki/Help:App_Policies) e registrar o app, se for exigido para uso comercial.
9. **FamilySearch:** cadastrar-se no programa de desenvolvedores para integrar a maior base gratuita (exige aprovação).

## Próximos passos técnicos (quando você quiser)

- Contas e sincronização entre aparelhos (Supabase): necessário para cobrar o plano Pro e para árvores compartilhadas.
- Integração FamilySearch (depois da aprovação).
- Revisar as regras de cidadania a cada mudança de lei (Itália e Portugal mudaram em 2025–2026).

## Ideias de receita

- Plano Pro mensal ou anual (sincronização, IA, compartilhamento).
- Relatório de cidadania revisado por especialista (pagamento único).
- Parceria com assessorias de cidadania: indicar clientes com triagem “forte”, com consentimento do usuário.
