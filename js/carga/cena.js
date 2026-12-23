/* =========================================================
   MONTADOR DE CARGA: CENA 3D
   Desenha a picape em escala real (1 unidade = 1 metro) e coloca
   os itens nas posições calculadas pelo encaixe.js.

   Para não pesar: a cena só é redesenhada quando algo muda
   (item caindo, giro com o dedo). Parada, não gasta nada.
   ========================================================= */
(function (K) {
    K.criarCena = function (canvas) {
        if (typeof THREE === 'undefined' || !K.criarModelo) return null;

        const P = K.PICAPE;
        const area = canvas.parentElement;
        const ehCelular = window.matchMedia('(max-width: 860px)').matches;
        const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
        } catch (erro) {
            return null; // navegador sem WebGL: a lista e as contas continuam funcionando
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, ehCelular ? 1.5 : 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        const mat = K.material;

        // As mesmas luzes servem para a cena e para as miniaturas
        function iluminar(cena, comSombra) {
            cena.add(new THREE.HemisphereLight(0xe6edff, 0x1a2340, 0.8));
            const sol = new THREE.DirectionalLight(0xfff0e0, 0.85);
            sol.position.set(-2.5, 5, 6);
            if (comSombra) {
                sol.castShadow = true;
                sol.shadow.mapSize.set(1024, 1024);
                sol.shadow.bias = -0.0006;
                sol.shadow.normalBias = 0.02;
                Object.assign(sol.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 14 });
            }
            cena.add(sol);
        }

        const cena = new THREE.Scene();
        iluminar(cena, true);
        const contraluz = new THREE.PointLight(0xec955f, 0.35, 14);
        contraluz.position.set(4, 2, -5);
        cena.add(contraluz);

        const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
        const maquete = new THREE.Group(); // girar este grupo gira tudo
        cena.add(maquete);

        /* ---------- POSIÇÕES DA PICAPE ----------
           x cresce para a frente do carro e zero é o meio dele */
        const TRASEIRA = -P.comprimento / 2;
        const FIM_CACAMBA = TRASEIRA + 0.12;              // tampa e para-choque
        const CABINE = FIM_CACAMBA + P.cacamba.c;         // parede entre cabine e caçamba
        const PISO = 0.56;                                // altura do piso até o chão (estimado)
        const BORDA = PISO + P.cacamba.a;
        const MEIA = P.largura / 2;
        // Eixo traseiro alinhado com as caixas de roda da caçamba
        const EIXO_T = CABINE - (P.obstaculos[0].x + P.obstaculos[0].c / 2);
        const EIXO_D = EIXO_T + P.entreEixos;
        const RAIO = 0.29;                                // pneu 185/60 R14

        const pintura = mat(0xec955f, { roughness: 0.55, metalness: 0.05 });
        const pinturaEscura = mat(0xc96f38, { roughness: 0.5 });
        const preto = mat(0x1b202c, { roughness: 0.8 });
        const vidro = mat(0x223556, { roughness: 0.12, metalness: 0.5 });
        const borracha = mat(0x15181f, { roughness: 0.95 });
        const cromado = mat(0xc7ccd6, { roughness: 0.3, metalness: 0.6 });

        function bloco(pai, c, a, l, material, x, y, z) {
            const m = new THREE.Mesh(new THREE.BoxGeometry(c, a, l), material);
            m.position.set(x, y, z);
            pai.add(m);
            return m;
        }

        // Recorta um perfil visto de lado e dá a ele uma largura (extrusão)
        function perfil(pai, desenhar, largura, material, z) {
            const forma = new THREE.Shape();
            desenhar(forma);
            const m = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: largura, bevelEnabled: false, curveSegments: 16 }), material);
            m.position.z = z - largura / 2;
            pai.add(m);
            return m;
        }

        const picape = new THREE.Group();
        maquete.add(picape);

        // Frente e portas: um perfil só, com o recorte da roda dianteira
        const BAIXO = 0.27, VAO = 0.36;
        perfil(picape, (s) => {
            const frente = P.comprimento / 2 - 0.06;
            s.moveTo(CABINE, BAIXO);
            s.lineTo(EIXO_D - VAO, BAIXO);
            s.absarc(EIXO_D, RAIO, VAO, Math.PI, 0, true);
            s.lineTo(frente, BAIXO);
            s.lineTo(frente + 0.02, 0.62);
            s.quadraticCurveTo(frente, 0.78, frente - 0.12, 0.8);
            s.quadraticCurveTo(1.6, 0.92, 1.02, 0.97);
            s.lineTo(CABINE, BORDA - 0.03);
        }, P.largura - 0.02, pintura, 0);

        // Vidros da cabine: volume escuro único; colunas e teto vão por cima
        const TETO = P.altura;
        const cabine = [[CABINE + 0.01, 0.96], [CABINE + 0.05, TETO - 0.05], [0.36, TETO - 0.04], [0.98, 0.96]];
        const poligono = (pontos) => (s) => { s.moveTo(...pontos[0]); pontos.slice(1).forEach((p) => s.lineTo(...p)); };
        perfil(picape, poligono(cabine), 1.36, vidro, 0);
        perfil(picape, poligono([[CABINE + 0.03, TETO - 0.06], [CABINE + 0.08, TETO], [0.3, TETO], [0.42, TETO - 0.07]]), 1.38, pintura, 0);
        [-1, 1].forEach((lado) => {
            const z = lado * 0.68;
            perfil(picape, poligono([[0.34, TETO - 0.05], [0.42, TETO - 0.05], [1.03, 0.95], [0.93, 0.95]]), 0.05, pintura, z);              // coluna do para-brisa
            perfil(picape, poligono([[CABINE, 0.95], [CABINE + 0.04, TETO - 0.04], [CABINE + 0.13, TETO - 0.04], [CABINE + 0.1, 0.95]]), 0.05, pintura, z); // coluna de trás
            perfil(picape, poligono([[CABINE + 0.36, 0.95], [CABINE + 0.36, TETO - 0.04], [CABINE + 0.42, TETO - 0.04], [CABINE + 0.42, 0.95]]), 0.05, pintura, z); // coluna da porta
            bloco(picape, 0.006, 0.6, 0.006, preto, CABINE + 0.4, 0.64, lado * (MEIA - 0.008));   // vão da porta
            bloco(picape, 0.13, 0.03, 0.02, preto, CABINE + 0.55, 0.86, lado * (MEIA - 0.005));   // maçaneta
            bloco(picape, 0.09, 0.12, 0.17, preto, 0.78, 1.02, lado * (MEIA + 0.02));             // retrovisor
            bloco(picape, CABINE * -1 + EIXO_D - VAO, 0.07, 0.02, preto, (CABINE + EIXO_D - VAO) / 2, 0.52, lado * (MEIA - 0.003)); // friso
            bloco(picape, 0.06, 0.15, 0.36, mat(0xfff3c4, { emissive: 0xffe08a, emissiveIntensity: 0.6 }), P.comprimento / 2 - 0.09, 0.66, lado * 0.58); // farol
            bloco(picape, 0.05, 0.32, 0.15, mat(0xe0342c, { emissive: 0xa51410, emissiveIntensity: 0.5 }), TRASEIRA + 0.085, 0.83, lado * (MEIA - 0.085)); // lanterna

            // Laterais da caçamba, com o recorte da roda traseira
            const parede = (P.largura - P.cacamba.l) / 2;
            perfil(picape, (s) => {
                s.moveTo(FIM_CACAMBA - 0.03, 0.4);
                s.lineTo(EIXO_T - VAO, 0.36);
                s.absarc(EIXO_T, RAIO, VAO, Math.PI - 0.2, 0.2, true);
                s.lineTo(CABINE, 0.36);
                s.lineTo(CABINE, BORDA);
                s.lineTo(FIM_CACAMBA - 0.03, BORDA);
            }, parede, pintura, lado * (MEIA - parede / 2));
            bloco(picape, P.cacamba.c, 0.02, parede * 0.7, preto, CABINE - P.cacamba.c / 2, BORDA + 0.005, lado * (MEIA - parede / 2)); // capa da borda
        });
        bloco(picape, 0.12, 0.2, P.largura, preto, P.comprimento / 2 - 0.05, 0.4, 0);   // para-choque dianteiro
        bloco(picape, 0.1, 0.18, P.largura, preto, TRASEIRA + 0.05, 0.44, 0);           // para-choque traseiro
        bloco(picape, P.comprimento - 0.4, 0.14, 1.0, preto, 0, 0.32, 0);               // assoalho

        // Caçamba por dentro: piso com frisos, parede da cabine e caixas de roda
        const forro = mat(0x2a3040, { roughness: 0.9 });
        bloco(picape, P.cacamba.c, 0.05, P.cacamba.l, forro, CABINE - P.cacamba.c / 2, PISO - 0.025, 0);
        for (let i = 0; i < 13; i++) bloco(picape, P.cacamba.c, 0.004, 0.03, preto, CABINE - P.cacamba.c / 2, PISO + 0.001, -0.57 + i * 0.095);
        bloco(picape, 0.03, P.cacamba.a, P.cacamba.l, forro, CABINE + 0.015, PISO + P.cacamba.a / 2, 0);

        // Converte a posição do cálculo (a partir da cabine) para a cena
        const paraCena = (b) => new THREE.Vector3(CABINE - (b.x + b.c / 2), PISO + b.y, b.z + b.l / 2 - P.cacamba.l / 2);

        P.obstaculos.filter((o) => o.apoia).forEach((o) => {
            const p = paraCena(o);
            bloco(picape, o.c, o.a, o.l, forro, p.x, p.y + o.a / 2, p.z);
        });

        // Grade protetora atrás do vidro, como na picape real
        [1.12, 1.24, 1.36].forEach((y) => bloco(picape, 0.025, 0.025, 1.2, preto, CABINE - 0.005, y, 0));
        [-0.6, 0.6].forEach((z) => bloco(picape, 0.03, 0.42, 0.03, preto, CABINE - 0.005, BORDA + 0.2, z));

        // Rodas e estepe
        function rodaCarro(x, y, z, largura) {
            const g = new THREE.Group();
            const pneu = new THREE.Mesh(new THREE.CylinderGeometry(RAIO, RAIO, largura, 32), borracha);
            const calota = new THREE.Mesh(new THREE.CylinderGeometry(RAIO * 0.64, RAIO * 0.64, largura + 0.012, 24), cromado);
            const miolo = new THREE.Mesh(new THREE.CylinderGeometry(RAIO * 0.2, RAIO * 0.2, largura + 0.024, 12), preto);
            g.add(pneu, calota, miolo);
            g.rotation.x = Math.PI / 2;
            g.position.set(x, y, z);
            picape.add(g);
        }
        [EIXO_D, EIXO_T].forEach((x) => [-1, 1].forEach((s) => rodaCarro(x, RAIO, s * (MEIA - 0.1), 0.185)));
        P.obstaculos.filter((o) => !o.apoia).forEach((o) => {
            const p = paraCena(o);
            rodaCarro(p.x, p.y + RAIO, p.z, o.l - 0.02);
        });

        // Tampa traseira: gira pela base, abre quando a carga é comprida
        const tampa = new THREE.Group();
        tampa.position.set(FIM_CACAMBA, PISO, 0);
        bloco(tampa, 0.05, P.cacamba.a, P.cacamba.l, pintura, -0.03, P.cacamba.a / 2, 0);
        bloco(tampa, 0.01, P.cacamba.a * 0.9, P.cacamba.l * 0.94, forro, 0, P.cacamba.a / 2, 0);
        bloco(tampa, 0.02, 0.04, 0.16, preto, -0.06, P.cacamba.a * 0.78, 0);
        picape.add(tampa);

        // Chão e sombra
        const chao = new THREE.Mesh(new THREE.CircleGeometry(3.1, 56), mat(0x1c2a4f, { roughness: 0.95 }));
        chao.rotation.x = -Math.PI / 2;
        maquete.add(chao);
        const aro = new THREE.Mesh(new THREE.RingGeometry(3.06, 3.1, 72), new THREE.MeshBasicMaterial({ color: 0xec955f, transparent: true, opacity: 0.55 }));
        aro.rotation.x = -Math.PI / 2;
        aro.position.y = 0.003;
        maquete.add(aro);

        maquete.traverse((o) => { if (o.isMesh) { o.castShadow = o !== chao && o !== aro; o.receiveShadow = true; } });

        /* ---------- ITENS ---------- */
        const naCena = new Map(); // chave do item -> { grupo, de, para, inicio... }
        let anguloTampa = 0, alvoTampa = 0;

        // Recebe uma viagem e anima cada item até o lugar dele
        function mostrarViagem(viagem) {
            const agora = performance.now();
            const contagem = {}, usadas = new Set();
            let novos = 0;

            (viagem ? viagem.colocados : []).slice().sort((p, q) => p.y - q.y).forEach((b) => {
                const n = contagem[b.item.id] = (contagem[b.item.id] || 0) + 1;
                const chave = b.item.id + '#' + n;
                usadas.add(chave);

                const destino = paraCena(b);
                const novo = naCena.has(chave) ? null : K.criarModelo(b.item);
                const reg = naCena.get(chave) || { grupo: new THREE.Group() };
                if (novo) {
                    reg.grupo.add(novo);
                    maquete.add(reg.grupo);
                    naCena.set(chave, reg);
                }
                orientar(reg.grupo.children[0], b);

                reg.para = destino;
                if (novo) {
                    // Item novo cai de cima, um logo depois do outro
                    reg.de = destino.clone().setY(destino.y + 1.1);
                    reg.inicio = agora + novos * 55;
                    reg.duracao = 520;
                    reg.caindo = true;
                    reg.grupo.position.copy(reg.de);
                    reg.grupo.visible = false;
                    novos++;
                } else if (reg.grupo.position.distanceTo(destino) > 0.001) {
                    reg.de = reg.grupo.position.clone();
                    reg.inicio = agora;
                    reg.duracao = 380;
                    reg.caindo = false;
                }
            });

            naCena.forEach((reg, chave) => {
                if (usadas.has(chave)) return;
                maquete.remove(reg.grupo);
                K.descartarModelo(reg.grupo);
                naCena.delete(chave);
            });

            alvoTampa = viagem && viagem.tampaAberta ? Math.PI / 2 : 0;
            acordar();
        }

        // Gira ou tomba o desenho para ficar como o cálculo mandou
        function orientar(modelo, b) {
            const i = b.item;
            const igual = (p, q) => Math.abs(p - q) < 0.002;
            modelo.rotation.set(0, 0, 0);
            modelo.position.set(0, 0, 0);
            const emPe = igual(b.a, i.a) && (igual(b.c, i.c) || igual(b.c, i.l));
            if (emPe) {
                if (!igual(b.c, i.c)) modelo.rotation.y = Math.PI / 2;
                // Moto e bicicleta entram de frente para a cabine
                if (i.forma === 'moto' || i.forma === 'bicicleta') modelo.rotation.y += Math.PI;
            } else {
                // Só o item "outro" tomba, e ele é um engradado: basta esticar para as novas medidas
                modelo.scale.set(b.c / i.c, b.a / i.a, b.l / i.l);
                return;
            }
            modelo.scale.set(1, 1, 1);
        }

        /* ---------- GIRO COM MOUSE OU DEDO ---------- */
        let giro = 0, alvoGiro = 0, ultimoX = null;
        canvas.addEventListener('pointerdown', (e) => {
            ultimoX = e.clientX;
            canvas.setPointerCapture(e.pointerId);
        });
        canvas.addEventListener('pointermove', (e) => {
            if (ultimoX === null) return;
            alvoGiro += (e.clientX - ultimoX) * 0.01;
            ultimoX = e.clientX;
            acordar();
        });
        ['pointerup', 'pointercancel'].forEach((ev) => canvas.addEventListener(ev, () => { ultimoX = null; }));

        /* ---------- TAMANHO ---------- */
        function ajustarTamanho() {
            const w = area.clientWidth, h = area.clientHeight;
            if (!w || !h) return;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            // Distância para caber a picape na largura e a pilha na altura
            const meiaTan = Math.tan((camera.fov * Math.PI) / 360);
            const distancia = Math.max(1.72 / meiaTan, 2.75 / (meiaTan * camera.aspect));
            camera.position.set(-0.62, 0.42, 0.72).normalize().multiplyScalar(distancia);
            camera.position.y += 1.0;
            camera.lookAt(-0.3, 0.98, 0);
            camera.updateProjectionMatrix();
            acordar();
        }

        /* ---------- LOOP (dorme quando nada se mexe) ---------- */
        let rodando = false, visivel = true;
        const saida = (t) => 1 - Math.pow(1 - t, 3);

        function quadro(agora) {
            let mexendo = false;

            naCena.forEach((reg) => {
                if (!reg.de) return;
                const t = menosMovimento ? 1 : Math.min((agora - reg.inicio) / reg.duracao, 1);
                if (t < 0) { mexendo = true; return; }
                reg.grupo.visible = true;
                if (reg.caindo) {
                    // Queda acelera; ao tocar no piso dá uma leve amassada
                    const queda = Math.min(t / 0.62, 1);
                    reg.grupo.position.y = reg.de.y + (reg.para.y - reg.de.y) * queda * queda;
                    const batida = t > 0.62 ? Math.sin(((t - 0.62) / 0.38) * Math.PI) * 0.045 : 0;
                    reg.grupo.scale.set(1 + batida * 0.5, 1 - batida, 1 + batida * 0.5);
                } else {
                    reg.grupo.position.lerpVectors(reg.de, reg.para, saida(t));
                }
                if (t >= 1) {
                    reg.grupo.position.copy(reg.para);
                    reg.grupo.scale.set(1, 1, 1);
                    reg.de = null;
                } else {
                    mexendo = true;
                }
            });

            const passo = menosMovimento ? 1 : 0.16;
            anguloTampa += (alvoTampa - anguloTampa) * passo;
            giro += (alvoGiro - giro) * passo;
            if (Math.abs(alvoTampa - anguloTampa) > 0.002 || Math.abs(alvoGiro - giro) > 0.001) mexendo = true;
            tampa.rotation.z = anguloTampa;
            maquete.rotation.y = giro;

            renderer.render(cena, camera);
            rodando = mexendo && visivel;
            if (rodando) requestAnimationFrame(quadro);
        }

        function acordar() {
            if (rodando || !visivel) return;
            rodando = true;
            requestAnimationFrame(quadro);
        }

        new IntersectionObserver((e) => {
            visivel = e[0].isIntersecting;
            if (visivel) acordar();
        }).observe(area);

        /* ---------- MINIATURAS DO CATÁLOGO ----------
           Usa o mesmo desenho 3D para gerar a figura de cada item.
           Fotografamos num cantinho do canvas e copiamos para uma imagem. */
        const cenaMini = new THREE.Scene();
        iluminar(cenaMini, false);
        const cameraMini = new THREE.PerspectiveCamera(24, 1, 0.1, 40);

        function miniatura(item, destino) {
            const lado = 80; // px de tela; vezes a densidade do aparelho
            const modelo = K.criarModelo(item);
            cenaMini.add(modelo);
            const raio = Math.hypot(item.c, item.l, item.a) / 2;
            const dist = (raio / Math.sin((12 * Math.PI) / 180)) * 0.92;
            cameraMini.position.set(0.55, 0.42, 0.95).normalize().multiplyScalar(dist);
            cameraMini.position.y += item.a / 2;
            cameraMini.lookAt(0, item.a / 2, 0);

            renderer.setScissorTest(true);
            renderer.setViewport(0, 0, lado, lado);
            renderer.setScissor(0, 0, lado, lado);
            renderer.render(cenaMini, cameraMini);

            const px = Math.floor(lado * renderer.getPixelRatio());
            destino.width = destino.height = px;
            destino.getContext('2d').drawImage(canvas, 0, canvas.height - px, px, px, 0, 0, px, px);

            renderer.setScissorTest(false);
            renderer.setViewport(0, 0, area.clientWidth, area.clientHeight);
            cenaMini.remove(modelo);
            K.descartarModelo(modelo);
        }

        // Desenha várias miniaturas de uma vez e devolve a cena normal ao canvas
        function desenharMiniaturas(pares) {
            pares.forEach(([item, destino]) => miniatura(item, destino));
            renderer.render(cena, camera);
        }

        ajustarTamanho();
        new ResizeObserver(ajustarTamanho).observe(area);

        return { mostrarViagem, desenharMiniaturas };
    };
})(window.KairosCarga);
