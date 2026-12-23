/* =========================================================
   MONTADOR DE CARGA: CÁLCULO DO ENCAIXE
   Recebe a lista de itens e decide onde cada um vai na caçamba.
   Não mexe na tela, só faz conta.

   Como funciona: para cada item testamos os cantos livres da caçamba
   e "soltamos" o item de cima, como na vida real. Ele para em cima do
   que encontrar. A posição só vale se:
     - não passar das laterais, da altura máxima nem da traseira
     - estiver bem apoiado
     - o que está embaixo aguentar o peso
   O que não couber vai para a próxima viagem.

   Eixos: x = da cabine para a traseira, z = da esquerda para a direita,
   y = altura a partir do piso. Tudo em metros.
   ========================================================= */
(function (K) {
    const P = K.PICAPE;
    const FOLGA = 0.005; // tolerância para erros de arredondamento

    K.PESO_MAXIMO = P.cargaUtil - P.pesoMotorista;
    // Com a tampa aberta, o piso cresce o tanto da altura dela
    const PISO_ABERTO = P.cacamba.c + P.cacamba.a;
    const LIMITE_X = PISO_ABERTO + P.sobraTraseira;

    // Jeitos de colocar o item: girado no chão ou, se for permitido, tombado
    function posicoesPossiveis(item) {
        const { c, l, a } = item;
        const jeitos = [[c, l, a, false], [l, c, a, true]];
        if (item.podeTombar) jeitos.push([c, a, l, false], [a, c, l, true], [l, a, c, false], [a, l, c, true]);
        const vistos = new Set();
        return jeitos.filter((j) => {
            const chave = j.slice(0, 3).map((v) => v.toFixed(3)).join();
            return !vistos.has(chave) && vistos.add(chave);
        });
    }

    const semRepetir = (lista) => [...new Set(lista.map((v) => Math.round(v * 1000) / 1000))];

    // Quanto dois intervalos se sobrepõem
    const sobreposicao = (a1, a2, b1, b2) => Math.min(a2, b2) - Math.max(a1, b1);

    // Soma o peso em tudo que está embaixo, até o piso (peso negativo desfaz)
    function distribuirPeso(apoios, peso) {
        const parte = peso / (apoios.length || 1);
        apoios.forEach((b) => {
            if (b.fixo) return;
            b.emCima += parte;
            distribuirPeso(b.apoios, parte);
        });
    }

    // Coloca o peso, confere se alguém passou do limite e tira de novo
    function aguentaOPeso(apoios, peso, blocos) {
        distribuirPeso(apoios, peso);
        const ok = blocos.every((b) => b.fixo || b.emCima <= b.item.aguenta + 0.01);
        distribuirPeso(apoios, -peso);
        return ok;
    }

    // Procura a melhor posição para um item no meio do que já foi colocado
    function acharLugar(item, blocos, evitarTampa) {
        const xs = semRepetir([0].concat(blocos.map((b) => b.x + b.c)));
        let melhor = null;

        posicoesPossiveis(item).forEach(([c, l, a, girado]) => {
            if (l > P.cacamba.l + FOLGA || c > LIMITE_X + FOLGA || a > P.alturaMaxima + FOLGA) return;

            const zs = semRepetir([0, P.cacamba.l - l]
                .concat(blocos.map((b) => b.z + b.l), blocos.map((b) => b.z - l)));

            xs.forEach((x) => {
                if (x + c > LIMITE_X + FOLGA) return;
                // O centro do item precisa ficar dentro da caçamba, não na tampa
                if (x + c / 2 > P.cacamba.c + 0.05) return;

                zs.forEach((z) => {
                    if (z < -FOLGA || z + l > P.cacamba.l + FOLGA) return;

                    // Altura em que o item para ao ser solto de cima
                    let y = 0;
                    const embaixo = [];
                    blocos.forEach((b) => {
                        if (sobreposicao(x, x + c, b.x, b.x + b.c) > FOLGA && sobreposicao(z, z + l, b.z, b.z + b.l) > FOLGA) {
                            embaixo.push(b);
                            y = Math.max(y, b.y + b.a);
                        }
                    });
                    if (y + a > P.alturaMaxima + FOLGA) return;

                    let apoios = [];
                    if (y > 0) {
                        apoios = embaixo.filter((b) => Math.abs(b.y + b.a - y) < 0.011);
                        if (apoios.some((b) => (b.fixo ? !b.apoia : b.item.aguenta <= 0))) return;

                        // Área apoiada e "contorno" dos apoios
                        let area = 0, x1 = 9, x2 = -9, z1 = 9, z2 = -9;
                        apoios.forEach((b) => {
                            const ix1 = Math.max(x, b.x), ix2 = Math.min(x + c, b.x + b.c);
                            const iz1 = Math.max(z, b.z), iz2 = Math.min(z + l, b.z + b.l);
                            area += (ix2 - ix1) * (iz2 - iz1);
                            x1 = Math.min(x1, ix1); x2 = Math.max(x2, ix2);
                            z1 = Math.min(z1, iz1); z2 = Math.max(z2, iz2);
                        });
                        const meioX = x + c / 2, meioZ = z + l / 2;
                        // Vale estar quase todo apoiado, ou atravessado sobre dois apoios
                        const firme = area >= c * l * 0.6;
                        const atravessado = meioX > x1 && meioX < x2 && meioZ > z1 && meioZ < z2
                            && x2 - x1 >= c * 0.3 && z2 - z1 >= l * 0.6;
                        if (!firme && !atravessado) return;
                    } else if (Math.min(x + c, PISO_ABERTO) - x < c * 0.6) {
                        return;
                    }

                    // Nota da posição: quanto menor, melhor. Preferimos tampa
                    // fechada, item baixo e encostado na cabine.
                    const passou = Math.max(0, x + c - P.cacamba.c);
                    const nota = passou * evitarTampa + (y + a) * 2 + y * 2 + (x + c) + z * 0.05;
                    if (melhor && nota >= melhor.nota - 1e-6) return;
                    if (apoios.length && !aguentaOPeso(apoios, item.kg, blocos)) return;
                    melhor = { nota, x, y, z, c, l, a, girado, apoios };
                });
            });
        });
        return melhor;
    }

    const obstaculos = () => P.obstaculos.map((o) => Object.assign({ fixo: true }, o));

    // Enche uma picape na ordem dada e devolve o que sobrou
    function encherPicape(itens, evitarTampa) {
        const blocos = obstaculos();
        const colocados = [], sobra = [];
        let peso = 0;
        itens.forEach((item) => {
            const lugar = peso + item.kg <= K.PESO_MAXIMO ? acharLugar(item, blocos, evitarTampa) : null;
            if (!lugar) { sobra.push(item); return; }
            distribuirPeso(lugar.apoios, item.kg);
            const bloco = Object.assign(lugar, { item, emCima: 0 });
            blocos.push(bloco);
            colocados.push(bloco);
            peso += item.kg;
        });
        return {
            colocados, sobra, peso,
            tampaAberta: colocados.some((b) => b.x + b.c > P.cacamba.c + FOLGA)
        };
    }

    // O resultado depende da ordem de carregar; testamos algumas e ficamos com a melhor
    const volume = (i) => i.c * i.l * i.a;
    const fragil = (i) => (i.aguenta <= 0 && i.kg < 20 ? 1 : 0); // leves e frágeis por último
    const ORDENS = [
        (p, q) => fragil(p) - fragil(q) || volume(q) - volume(p),
        (p, q) => fragil(p) - fragil(q) || q.kg - p.kg,
        (p, q) => fragil(p) - fragil(q) || q.c * q.l - p.c * p.l,
        (p, q) => q.a - p.a || volume(q) - volume(p)
    ];

    // Sorteio com semente fixa: parece aleatório, mas repete sempre igual
    function sorteador(semente) {
        return () => (semente = (semente * 16807) % 2147483647) / 2147483647;
    }

    function melhorCarga(itens) {
        let melhor = null;
        function testar(lista, evitarTampa) {
            const carga = encherPicape(lista, evitarTampa);
            const topo = carga.colocados.reduce((m, b) => Math.max(m, b.y + b.a), 0);
            const volumeDentro = carga.colocados.reduce((s, b) => s + volume(b.item), 0);
            // Primeiro importa caber tudo; depois, tampa fechada e pilha baixa
            carga.nota = carga.sobra.length ? -volumeDentro * 100 : -1e6 + (carga.tampaAberta ? 10 : 0) + topo;
            if (!melhor || carga.nota < melhor.nota - 1e-6) melhor = carga;
        }

        // Desempate pelo id: a mesma carga dá sempre o mesmo desenho
        const listas = ORDENS.map((ordem) => itens.slice().sort((p, q) => ordem(p, q) || (p.id < q.id ? -1 : p.id > q.id ? 1 : 0)));
        listas.forEach((lista) => { testar(lista, 6); testar(lista, 0.5); });

        // Sobrou coisa? Troca alguns itens de lugar na fila e tenta de novo.
        // Cargas grandes têm menos tentativas para não travar o celular.
        const tentativas = Math.min(120, Math.round(800 / itens.length));
        const sorte = sorteador(7);
        for (let t = 0; t < tentativas && melhor.sobra.length; t++) {
            const lista = listas[t % listas.length].slice();
            for (let k = 0; k < 1 + t % 4; k++) {
                const i = Math.floor(sorte() * lista.length), j = Math.floor(sorte() * lista.length);
                [lista[i], lista[j]] = [lista[j], lista[i]];
            }
            testar(lista, t % 2 ? 6 : 0.5);
        }
        return melhor;
    }

    /* Função principal.
       itens: [{ id, nome, c, l, a (metros), kg, aguenta, podeTombar }]
       devolve { viagens: [...], naoCabem: [{ item, motivo }] } */
    K.calcularCarga = function (itens) {
        const naoCabem = [], cabem = [];
        const testados = {}; // itens iguais só precisam ser testados uma vez
        itens.forEach((item) => {
            if (!(item.id in testados)) {
                testados[item.id] = item.kg > K.PESO_MAXIMO ? 'peso'
                    : acharLugar(item, obstaculos(), 6) ? '' : 'tamanho';
            }
            if (testados[item.id]) naoCabem.push({ item, motivo: testados[item.id] });
            else cabem.push(item);
        });

        const viagens = [];
        let resto = cabem;
        while (resto.length) {
            const carga = melhorCarga(resto);
            viagens.push(carga);
            resto = carga.sobra;
        }
        return { viagens, naoCabem };
    };
})(window.KairosCarga);
