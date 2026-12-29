/* =========================================================
   MONTADOR DE CARGA: TELA
   Liga os botões ao cálculo (encaixe.js) e ao 3D (cena.js), e
   entrega a lista pronta para o formulário de orçamento.
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
    const K = window.KairosCarga;
    const secao = document.getElementById('montar');
    if (!K || !K.calcularCarga || !secao) return;

    const $ = (id) => document.getElementById(id);
    const LIMITE_ITENS = 60;
    const CHAVE = 'kairos-carga'; // a lista fica salva no aparelho do cliente

    // Catálogo em metros, com busca rápida pelo id
    const itens = {};
    K.CATALOGO.forEach((cat) => cat.itens.forEach((i) => {
        itens[i.id] = Object.assign({}, i, { c: i.c / 100, l: i.l / 100, a: i.a / 100 });
        if (i.larguraReal) itens[i.id].larguraReal = i.larguraReal / 100;
    }));

    let quantidades = {};  // { id: quantos }
    let outros = [];       // itens digitados pelo cliente
    let resultado = { viagens: [], naoCabem: [] };
    let viagemAtual = 0;
    let categoriaAtual = K.CATALOGO[0].id;
    let cena = null;

    /* ---------- FORMATAÇÃO ---------- */
    const numero = (v, casas) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas || 0 });
    const plural = (n, um, varios) => `${numero(n)} ${n === 1 ? um : varios}`;
    const medidas = (i) => [i.c, i.larguraReal || i.l, i.a].map((v) => numero(v * 100)).join(' × ') + ' cm';

    function criar(tag, classe, texto) {
        const el = document.createElement(tag);
        if (classe) el.className = classe;
        if (texto !== undefined) el.textContent = texto; // textContent: nunca interpreta HTML digitado
        return el;
    }

    /* ---------- SALVAR E RECUPERAR ---------- */
    function salvar() {
        try { localStorage.setItem(CHAVE, JSON.stringify({ quantidades, outros })); } catch (e) { /* modo privado */ }
    }

    function recuperar() {
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE)) || {};
            (dados.outros || []).forEach((o) => {
                if (![o.c, o.l, o.a, o.kg].every((v) => v > 0)) return;
                outros.push(o);
                itens[o.id] = o;
            });
            Object.entries(dados.quantidades || {}).forEach(([id, n]) => {
                if (itens[id] && n > 0) quantidades[id] = Math.min(Math.floor(n), LIMITE_ITENS);
            });
        } catch (e) { /* dado antigo ou estragado: começa vazio */ }
    }

    const totalItens = () => Object.values(quantidades).reduce((s, n) => s + n, 0);

    /* ---------- MUDAR A CARGA ---------- */
    function mudar(id, diferenca) {
        const espaco = LIMITE_ITENS - totalItens();
        if (diferenca > espaco) {
            avisar(`O montador aceita até ${LIMITE_ITENS} itens. Para mudanças maiores, fale com a gente no WhatsApp.`);
            return false;
        }
        const n = (quantidades[id] || 0) + diferenca;
        if (n > 0) {
            quantidades[id] = n;
        } else {
            delete quantidades[id];
            if (itens[id].outro) {
                outros = outros.filter((o) => o.id !== id);
                delete itens[id];
            }
        }
        recalcular(diferenca > 0);
        return true;
    }

    function recalcular(adicionou) {
        const antes = resultado.viagens.length;
        const lista = Object.entries(quantidades).flatMap(([id, n]) => Array(n).fill(itens[id]));
        resultado = K.calcularCarga(lista);
        // Se abriu uma viagem nova, mostra ela; senão fica onde a pessoa estava
        if (adicionou && resultado.viagens.length > antes && antes > 0) viagemAtual = resultado.viagens.length - 1;
        viagemAtual = Math.max(0, Math.min(viagemAtual, resultado.viagens.length - 1));
        salvar();
        desenharTudo();
    }

    /* ---------- BOTÕES DE MAIS E MENOS ---------- */
    function contador(id) {
        const nome = itens[id].nome;
        const caixa = criar('div', 'montador-contador');
        const menos = criar('button', '', '−');
        const mais = criar('button', '', '+');
        menos.type = mais.type = 'button';
        menos.dataset.menos = mais.dataset.mais = id;
        menos.setAttribute('aria-label', `Tirar 1 ${nome}`);
        mais.setAttribute('aria-label', `Colocar mais 1 ${nome}`);
        caixa.append(menos, criar('span', '', String(quantidades[id] || 0)), mais);
        return caixa;
    }

    /* ---------- CATEGORIAS E CATÁLOGO ---------- */
    const abas = $('montadorAbas'), grade = $('montadorGrade'), formOutro = $('montadorOutro');

    K.CATALOGO.concat({ id: 'outro', nome: 'Outro item' }).forEach((cat) => {
        const b = criar('button', 'montador-aba', cat.nome);
        b.type = 'button';
        b.dataset.categoria = cat.id;
        abas.append(b);
    });

    const miniaturas = {}; // id -> canvas já desenhado

    function desenharCategoria() {
        abas.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.categoria === categoriaAtual));
        const cat = K.CATALOGO.find((c) => c.id === categoriaAtual);
        formOutro.hidden = !!cat;
        secao.classList.toggle('digitando', !cat);
        grade.hidden = !cat;
        grade.textContent = '';
        if (!cat) return;

        cat.itens.forEach(({ id }) => {
            const item = itens[id];
            const cartao = criar('div', 'montador-item');
            cartao.dataset.item = id;

            const botao = criar('button', 'montador-item-add');
            botao.type = 'button';
            botao.dataset.mais = id;
            const foto = criar('span', 'montador-item-foto');
            foto.setAttribute('aria-hidden', 'true');
            if (miniaturas[id]) foto.append(miniaturas[id]);
            const texto = criar('span', 'montador-item-texto');
            texto.append(criar('b', '', item.nome), criar('small', '', medidas(item)), criar('small', '', `${numero(item.kg)} kg`));
            botao.append(foto, texto);
            cartao.append(botao);
            grade.append(cartao);
        });
        desenharMiniaturas();
        marcarQuantidades();
    }

    // Gera só as figuras da categoria aberta, e uma única vez
    function desenharMiniaturas() {
        if (!cena) return;
        const pares = [];
        grade.querySelectorAll('.montador-item').forEach((cartao) => {
            const id = cartao.dataset.item;
            if (miniaturas[id]) return;
            miniaturas[id] = criar('canvas');
            cartao.querySelector('.montador-item-foto').append(miniaturas[id]);
            pares.push([itens[id], miniaturas[id]]);
        });
        if (pares.length) cena.desenharMiniaturas(pares);
    }

    // Mostra o contador só nos itens que já estão na carga
    function marcarQuantidades() {
        grade.querySelectorAll('.montador-item').forEach((cartao) => {
            const id = cartao.dataset.item, n = quantidades[id] || 0;
            let caixa = cartao.querySelector('.montador-contador');
            cartao.classList.toggle('na-carga', n > 0);
            if (n && !caixa) cartao.append(contador(id));
            else if (n) caixa.querySelector('span').textContent = n;
            else if (caixa) caixa.remove();
        });
    }

    /* ---------- RESUMO, VIAGENS E LISTA ---------- */
    function desenharTudo() {
        const { viagens, naoCabem } = resultado;
        const total = totalItens();
        const viagem = viagens[viagemAtual];

        marcarQuantidades();
        if (cena) cena.mostrarViagem(viagem);

        // Frase principal
        let titulo = 'A picape está vazia';
        if (viagens.length === 1) titulo = naoCabem.length ? 'O resto cabe em uma viagem' : 'Cabe em uma viagem';
        if (viagens.length > 1) titulo = `Precisa de ${viagens.length} viagens`;
        if (!viagens.length && naoCabem.length) titulo = 'Precisa de avaliação';
        $('montadorTitulo').textContent = titulo;
        secao.dataset.estado = !total ? 'vazio' : naoCabem.length ? 'atencao' : 'ok';

        // Peso e volume da viagem que está na tela
        const peso = viagem ? viagem.peso : 0;
        const volume = viagem ? viagem.colocados.reduce((s, b) => s + b.item.c * b.item.l * b.item.a, 0) : 0;
        $('montadorPeso').textContent = `${numero(peso)} de ${numero(K.PESO_MAXIMO)} kg`;
        $('montadorVolume').textContent = `${numero(volume, 1)} m³`;
        $('montadorBarra').style.transform = `scaleX(${peso / K.PESO_MAXIMO})`;

        // Botões das viagens (só quando há mais de uma)
        const nav = $('montadorViagens');
        nav.textContent = '';
        nav.hidden = viagens.length < 2;
        if (!nav.hidden) viagens.forEach((v, i) => {
            const b = criar('button', '', `Viagem ${i + 1}`);
            b.type = 'button';
            b.dataset.viagem = i;
            b.setAttribute('aria-pressed', i === viagemAtual);
            nav.append(b);
        });

        // Itens que não vão nesta picape
        const aviso = $('montadorNaoCabe');
        aviso.hidden = !naoCabem.length;
        if (naoCabem.length) {
            const nomes = [...new Set(naoCabem.map((n) => n.item.nome))].join(', ');
            const pesado = naoCabem.every((n) => n.motivo === 'peso');
            aviso.textContent = `${pesado ? 'Passa do peso da picape' : 'Não cabe na caçamba'}: ${nomes}. Pode enviar mesmo assim, a gente avalia.`;
        }

        // Lista completa
        const lista = $('montadorLista');
        lista.textContent = '';
        Object.keys(quantidades).forEach((id) => {
            const li = criar('li');
            const texto = criar('span', 'montador-lista-nome', itens[id].nome);
            texto.append(criar('small', '', `${medidas(itens[id])}, ${numero(itens[id].kg, 1)} kg`));
            li.append(texto, contador(id));
            lista.append(li);
        });
        $('montadorResumo').hidden = !total;
        $('montadorTotal').textContent = `${plural(total, 'item', 'itens')}, ${numero(pesoTotal(), 1)} kg`;

        // Versão curta dentro do formulário de contato
        $('orcamentoCarga').hidden = !total;
        $('orcamentoTipos').hidden = !!total;
        $('orcamentoCargaTexto').textContent = `${plural(total, 'item', 'itens')}, ${numero(pesoTotal(), 1)} kg`
            + (viagens.length ? `, ${plural(viagens.length, 'viagem', 'viagens')}` : '');
    }

    const pesoTotal = () => Object.entries(quantidades).reduce((s, [id, n]) => s + itens[id].kg * n, 0);

    /* ---------- TEXTO PARA O WHATSAPP (usado pelo script.js) ---------- */
    K.linhasDoPedido = function () {
        const total = totalItens();
        if (!total) return [];
        const linhas = ['*Minha carga (montada no site):*'];
        Object.entries(quantidades).forEach(([id, n]) => {
            const i = itens[id];
            const obs = [];
            if (i.outro) obs.push('medidas informadas por mim');
            if (i.outro && i.aguenta <= 0) obs.push('frágil');
            if (i.outro && !i.podeTombar) obs.push('vai em pé');
            linhas.push(`- ${n}x ${i.nome}: ${medidas(i)}, ${numero(i.kg, 1)} kg cada${obs.length ? ` (${obs.join(', ')})` : ''}`);
        });
        linhas.push(`*Total:* ${plural(total, 'item', 'itens')}, ${numero(pesoTotal(), 1)} kg`);
        if (resultado.viagens.length) linhas.push(`*Estimativa do site:* ${plural(resultado.viagens.length, 'viagem', 'viagens')}`);
        if (resultado.naoCabem.length) {
            linhas.push(`*Precisa avaliar:* ${[...new Set(resultado.naoCabem.map((n) => n.item.nome))].join(', ')}`);
        }
        return linhas;
    };

    /* ---------- AVISO RÁPIDO ---------- */
    let relogioAviso;
    function avisar(texto) {
        const el = $('montadorAviso');
        el.textContent = texto;
        el.classList.add('visivel');
        clearTimeout(relogioAviso);
        relogioAviso = setTimeout(() => el.classList.remove('visivel'), 4500);
    }

    /* ---------- CLIQUES ---------- */
    secao.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const { mais, menos, categoria, viagem } = b.dataset;
        if (mais) {
            mudar(mais, 1);
            devolverFoco('mais', mais, b);
        } else if (menos) {
            mudar(menos, -1);
            devolverFoco('menos', menos, b);
        } else if (categoria) {
            categoriaAtual = categoria;
            desenharCategoria();
        } else if (viagem) {
            viagemAtual = Number(viagem);
            desenharTudo();
            const novo = $('montadorViagens').children[viagemAtual];
            if (novo) novo.focus({ preventScroll: true });
        }
    });

    // A lista é refeita a cada toque; quem usa teclado precisa continuar no mesmo botão
    function devolverFoco(tipo, id, botao) {
        if (botao.isConnected) return;
        const novo = $('montadorLista').querySelector(`[data-${tipo}="${id}"]`);
        if (novo) novo.focus({ preventScroll: true });
    }

    $('montadorLimpar').addEventListener('click', () => {
        quantidades = {};
        outros.forEach((o) => delete itens[o.id]);
        outros = [];
        recalcular(false);
    });

    /* ---------- FORMULÁRIO "OUTRO ITEM" ---------- */
    formOutro.addEventListener('submit', (e) => {
        e.preventDefault(); // o navegador já conferiu os campos obrigatórios e os limites
        const d = new FormData(formOutro);
        const cm = (campo) => Number(d.get(campo)) / 100;
        const item = {
            id: 'outro-' + Date.now(),
            nome: d.get('nome').trim() || 'Outro item',
            c: cm('comprimento'), l: cm('largura'), a: cm('altura'),
            kg: Number(d.get('peso')),
            podeTombar: !d.get('empe'),
            forma: 'engradado',
            outro: true
        };
        // Se não é frágil, consideramos que aguenta o próprio peso em cima
        item.aguenta = d.get('fragil') ? 0 : item.kg;
        itens[item.id] = item;
        outros.push(item);
        if (!mudar(item.id, Number(d.get('quantidade')))) {
            outros.pop();
            delete itens[item.id];
            return;
        }
        formOutro.reset();
        avisar(`${item.nome} entrou na sua carga.`);
    });

    /* ---------- INÍCIO ---------- */
    const c = K.PICAPE.cacamba;
    $('montadorMedidas').textContent = `Caçamba em escala real: ${[c.c, c.l, c.a].map((v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })).join(' × ')} m`;

    recuperar();
    desenharCategoria();
    recalcular(false);

    // O 3D só é criado quando a pessoa está chegando perto da seção
    const vigia = new IntersectionObserver((entradas) => {
        if (!entradas[0].isIntersecting) return;
        vigia.disconnect();
        cena = K.criarCena($('montadorCanvas'));
        if (!cena) { secao.classList.add('sem-3d'); return; }
        desenharMiniaturas();
        cena.mostrarViagem(resultado.viagens[viagemAtual]);
    }, { rootMargin: '500px 0px' });
    vigia.observe(secao);

    // No celular o botão flutuante do WhatsApp taparia os botões de "+"; some só nesta seção
    new IntersectionObserver((e) => {
        document.body.classList.toggle('montando-carga', e[0].isIntersecting);
    }, { rootMargin: '-45% 0px -45% 0px' }).observe(secao);

    // A lista muda a altura da página; as animações de rolagem precisam saber
    if (window.ScrollTrigger) {
        let espera, altura = secao.offsetHeight;
        new ResizeObserver(() => {
            if (Math.abs(secao.offsetHeight - altura) < 2) return;
            altura = secao.offsetHeight;
            clearTimeout(espera);
            espera = setTimeout(() => ScrollTrigger.refresh(), 400);
        }).observe(secao);
    }
});
