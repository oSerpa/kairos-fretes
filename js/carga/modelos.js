/* =========================================================
   MONTADOR DE CARGA: DESENHOS 3D DOS ITENS
   Cada item é montado com formas simples (caixas e cilindros),
   sempre dentro das medidas reais dele. Assim o desenho ocupa
   exatamente o espaço usado na conta do encaixe.

   Todo desenho nasce com o centro da base no ponto (0, 0, 0):
   c = comprimento (eixo x), a = altura (eixo y), l = largura (eixo z).
   A frente do item fica virada para +z.
   ========================================================= */
(function (K) {
    if (typeof THREE === 'undefined') return;

    // Materiais são reaproveitados: criar um por item pesaria à toa
    const guardados = {};
    function mat(cor, extra) {
        const chave = cor + JSON.stringify(extra || '');
        if (!guardados[chave]) {
            guardados[chave] = new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.6, metalness: 0.05 }, extra));
        }
        return guardados[chave];
    }
    K.material = mat;

    const BRANCO = 0xeef1f6, CINZA = 0x9aa4b5, ESCURO = 0x232936, PAPELAO = 0xc99a63,
        FITA = 0xf3dcb4, MADEIRA = 0x9c6b43, MADEIRA_CLARA = 0xc08a5a, TECIDO = 0x5f7fa8, LARANJA = 0xec955f;
    const vidro = () => mat(0x2c3c55, { roughness: 0.15, metalness: 0.4 });
    const metal = () => mat(0xc7ccd6, { roughness: 0.3, metalness: 0.6 });

    // Peças básicas: x, y e z são o CENTRO da peça (y a partir do chão)
    function bloco(g, c, a, l, material, x, y, z) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(c, a, l), material);
        m.position.set(x, y, z);
        g.add(m);
        return m;
    }
    function cilindro(g, r1, r2, altura, material, x, y, z, eixo) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, altura, 24), material);
        m.position.set(x, y, z);
        if (eixo === 'z') m.rotation.x = Math.PI / 2;
        if (eixo === 'x') m.rotation.z = Math.PI / 2;
        g.add(m);
        return m;
    }
    // Tubo ligando dois pontos (quadro da bicicleta, pés de cadeira...)
    function tubo(g, p1, p2, r, material) {
        const de = new THREE.Vector3(...p1), ate = new THREE.Vector3(...p2);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, de.distanceTo(ate), 10), material);
        m.position.copy(de).add(ate).multiplyScalar(0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ate.sub(de).normalize());
        g.add(m);
    }
    function roda(g, r, grossura, x, z, raios) {
        const pneu = new THREE.Mesh(new THREE.TorusGeometry(r - grossura / 2, grossura / 2, 10, 28), mat(0x15181f, { roughness: 0.9 }));
        pneu.position.set(x, r, z);
        g.add(pneu);
        cilindro(g, r * 0.16, r * 0.16, grossura * 1.2, metal(), x, r, z, 'z');
        for (let i = 0; i < raios; i++) {
            const ang = (i / raios) * Math.PI;
            const dx = Math.cos(ang) * (r - grossura), dy = Math.sin(ang) * (r - grossura);
            tubo(g, [x - dx, r - dy, z], [x + dx, r + dy, z], r * 0.025, metal());
        }
    }

    const F = {
        /* ---------- eletrodomésticos ---------- */
        geladeira(g, c, a, l) {
            const porta = l / 2 - 0.04;
            bloco(g, c, a, l - 0.06, mat(0xdfe4ec), 0, a / 2, -0.03);
            bloco(g, c, a * 0.68, 0.05, mat(BRANCO), 0, a * 0.34 + 0.02, porta - 0.005);
            bloco(g, c, a * 0.29, 0.05, mat(BRANCO), 0, a * 0.85, porta - 0.005);
            bloco(g, 0.025, a * 0.22, 0.02, metal(), -c * 0.4, a * 0.54, l / 2 - 0.01);
            bloco(g, 0.025, a * 0.12, 0.02, metal(), -c * 0.4, a * 0.8, l / 2 - 0.01);
        },
        geladeira1(g, c, a, l) {
            bloco(g, c, a, l - 0.06, mat(0xdfe4ec), 0, a / 2, -0.03);
            bloco(g, c, a * 0.95, 0.05, mat(BRANCO), 0, a * 0.52, l / 2 - 0.045);
            bloco(g, 0.025, a * 0.25, 0.02, metal(), -c * 0.4, a * 0.6, l / 2 - 0.01);
        },
        geladeiraDupla(g, c, a, l) {
            const inox = mat(0xb4bcc9, { roughness: 0.35, metalness: 0.5 });
            bloco(g, c, a, l - 0.06, mat(0x6d7687), 0, a / 2, -0.03);
            [-1, 1].forEach((s) => {
                bloco(g, c / 2 - 0.01, a * 0.96, 0.05, inox, s * c / 4, a * 0.51, l / 2 - 0.03);
                bloco(g, 0.025, a * 0.4, 0.025, metal(), s * 0.05, a * 0.58, l / 2 - 0.012);
            });
            bloco(g, c * 0.2, a * 0.18, 0.01, mat(ESCURO), -c / 4, a * 0.62, l / 2 - 0.005);
        },
        freezer(g, c, a, l) {
            bloco(g, c, a * 0.86, l, mat(BRANCO), 0, a * 0.43, 0);
            bloco(g, c, a * 0.12, l, mat(0xd4dae4), 0, a * 0.94, 0);
            bloco(g, c * 0.2, 0.03, 0.02, mat(ESCURO), 0, a * 0.86, l / 2 - 0.005);
        },
        fogao(g, c, a, l) {
            bloco(g, c, a * 0.92, l, mat(BRANCO), 0, a * 0.48, 0);
            bloco(g, c * 0.8, a * 0.4, 0.012, vidro(), 0, a * 0.4, l / 2);
            bloco(g, c * 0.7, 0.02, 0.025, metal(), 0, a * 0.66, l / 2);
            const bocas = c > 0.65 ? 3 : 2;
            for (let i = 0; i < bocas; i++) {
                const x = (i - (bocas - 1) / 2) * (c / bocas) * 0.9;
                cilindro(g, 0.018, 0.018, 0.03, mat(ESCURO), x, a * 0.82, l / 2, 'z');
                [-1, 1].forEach((s) => {
                    cilindro(g, 0.07, 0.07, 0.015, mat(ESCURO), x, a * 0.95, s * l * 0.22);
                    cilindro(g, 0.035, 0.035, 0.025, metal(), x, a * 0.96, s * l * 0.22);
                });
            }
        },
        lavadora(g, c, a, l) {
            bloco(g, c, a * 0.88, l, mat(BRANCO), 0, a * 0.44, 0);
            bloco(g, c, a * 0.05, l * 0.7, vidro(), 0, a * 0.905, l * 0.13);
            bloco(g, c, a * 0.12, l * 0.24, mat(0xd4dae4), 0, a * 0.94, -l * 0.38);
            cilindro(g, 0.035, 0.035, 0.03, metal(), c * 0.3, a * 0.95, -l * 0.255, 'z');
        },
        lavaSeca(g, c, a, l) {
            bloco(g, c, a, l - 0.03, mat(BRANCO), 0, a / 2, -0.015);
            cilindro(g, c * 0.34, c * 0.34, 0.03, metal(), 0, a * 0.45, l / 2 - 0.02, 'z');
            cilindro(g, c * 0.26, c * 0.26, 0.035, vidro(), 0, a * 0.45, l / 2 - 0.018, 'z');
            bloco(g, c * 0.9, a * 0.1, 0.01, mat(ESCURO), 0, a * 0.9, l / 2 - 0.028);
        },
        microondas(g, c, a, l) {
            bloco(g, c, a, l - 0.02, mat(0xd4dae4), 0, a / 2, -0.01);
            bloco(g, c * 0.66, a * 0.75, 0.015, vidro(), -c * 0.13, a / 2, l / 2 - 0.012);
            bloco(g, c * 0.18, a * 0.75, 0.015, mat(ESCURO), c * 0.36, a / 2, l / 2 - 0.012);
        },
        split(g, c, a, l) {
            // condensadora embaixo, evaporadora em cima
            bloco(g, c * 0.9, a * 0.62, l, mat(BRANCO), 0, a * 0.31, 0);
            cilindro(g, a * 0.26, a * 0.26, 0.01, mat(ESCURO), -c * 0.12, a * 0.31, l / 2, 'z');
            cilindro(g, a * 0.07, a * 0.07, 0.015, metal(), -c * 0.12, a * 0.31, l / 2, 'z');
            bloco(g, c, a * 0.36, l * 0.7, mat(0xf7f9fc), 0, a * 0.81, 0);
            bloco(g, c * 0.9, 0.02, 0.01, mat(CINZA), 0, a * 0.69, l * 0.35);
        },
        botijao(g, c, a) {
            const azul = mat(0x3f6fb5, { roughness: 0.4 });
            const r = c / 2;
            cilindro(g, r * 0.8, r * 0.85, a * 0.08, azul, 0, a * 0.04, 0);
            cilindro(g, r, r, a * 0.46, azul, 0, a * 0.38, 0);
            cilindro(g, r * 0.6, r, a * 0.14, azul, 0, a * 0.68, 0);
            cilindro(g, r, r * 0.8, a * 0.08, azul, 0, a * 0.12, 0);
            cilindro(g, r * 0.5, r * 0.5, a * 0.2, mat(0x325a96), 0, a * 0.85, 0);
            cilindro(g, 0.02, 0.02, a * 0.1, metal(), 0, a * 0.95, 0);
        },

        /* ---------- sala e cozinha ---------- */
        sofa(g, c, a, l) {
            const t = mat(TECIDO, { roughness: 0.95 }), claro = mat(0x7394bd, { roughness: 0.95 });
            const braco = Math.min(0.18, c * 0.16), lugares = c > 1.8 ? 3 : c > 1.1 ? 2 : 1;
            bloco(g, c, a * 0.3, l, t, 0, a * 0.21, 0);
            bloco(g, c, a * 0.94, l * 0.24, t, 0, a * 0.53, -l * 0.38);
            [-1, 1].forEach((s) => bloco(g, braco, a * 0.6, l, t, s * (c - braco) / 2, a * 0.36, 0));
            const vao = c - braco * 2;
            for (let i = 0; i < lugares; i++) {
                const x = -vao / 2 + (vao / lugares) * (i + 0.5);
                bloco(g, vao / lugares - 0.015, a * 0.14, l * 0.68, claro, x, a * 0.43, l * 0.12);
                bloco(g, vao / lugares - 0.015, a * 0.42, l * 0.14, claro, x, a * 0.71, -l * 0.2);
            }
            [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => bloco(g, 0.05, a * 0.07, 0.05, mat(ESCURO), sx * c * 0.45, a * 0.035, sz * l * 0.42)));
        },
        tv(g, c, a, l) {
            bloco(g, c, a * 0.9, Math.min(0.06, l), mat(0x14171f, { roughness: 0.4 }), 0, a * 0.55, 0);
            bloco(g, c * 0.97, a * 0.85, 0.005, mat(0x24375e, { roughness: 0.15, metalness: 0.4 }), 0, a * 0.55, 0.032);
            [-1, 1].forEach((s) => bloco(g, 0.04, a * 0.1, l, mat(ESCURO), s * c * 0.3, a * 0.05, 0));
        },
        gavetas(g, c, a, l, item) {
            const cor = item.cor || MADEIRA, frente = item.cor ? 0xa5afc0 : MADEIRA_CLARA;
            const colunas = item.col || 1, linhas = item.lin || 3;
            bloco(g, c, a, l - 0.02, mat(cor), 0, a / 2, -0.01);
            const lc = c / colunas, la = (a - 0.08) / linhas;
            for (let i = 0; i < colunas; i++) for (let j = 0; j < linhas; j++) {
                const x = -c / 2 + lc * (i + 0.5), y = 0.06 + la * (j + 0.5);
                bloco(g, lc - 0.03, la - 0.025, 0.02, mat(frente), x, y, l / 2 - 0.012);
                bloco(g, Math.min(0.14, lc * 0.3), 0.015, 0.015, metal(), x, y, l / 2);
            }
        },
        estante(g, c, a, l) {
            const m = mat(MADEIRA), n = 5;
            bloco(g, c, a, 0.02, mat(0x7d5535), 0, a / 2, -l / 2 + 0.01);
            [-1, 1].forEach((s) => bloco(g, 0.03, a, l, m, s * (c / 2 - 0.015), a / 2, 0));
            for (let i = 0; i <= n; i++) bloco(g, c, 0.03, l, m, 0, 0.015 + (a - 0.03) * (i / n), 0);
        },
        armario(g, c, a, l, item) {
            const n = item.col || 2;
            bloco(g, c, a, l - 0.02, mat(MADEIRA), 0, a / 2, -0.01);
            for (let i = 0; i < n; i++) {
                const x = -c / 2 + (c / n) * (i + 0.5);
                bloco(g, c / n - 0.02, a - 0.1, 0.02, mat(MADEIRA_CLARA), x, a / 2 + 0.03, l / 2 - 0.012);
                bloco(g, 0.015, 0.2, 0.015, metal(), x + (i % 2 ? -1 : 1) * (c / n) * 0.38, a * 0.52, l / 2);
            }
        },
        mesa(g, c, a, l) {
            bloco(g, c, 0.04, l, mat(MADEIRA_CLARA), 0, a - 0.02, 0);
            bloco(g, c * 0.88, 0.08, l * 0.84, mat(MADEIRA), 0, a - 0.08, 0);
            [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => bloco(g, 0.06, a - 0.04, 0.06, mat(MADEIRA), sx * (c / 2 - 0.07), (a - 0.04) / 2, sz * (l / 2 - 0.07))));
        },
        cadeira(g, c, a, l) {
            const m = mat(MADEIRA), h = a * 0.49;
            bloco(g, c, 0.05, l * 0.92, mat(0xd8c3a5), 0, h, l * 0.04);
            [-1, 1].forEach((s) => {
                bloco(g, 0.04, h, 0.04, m, s * (c / 2 - 0.03), h / 2, l / 2 - 0.04);
                bloco(g, 0.04, a, 0.04, m, s * (c / 2 - 0.03), a / 2, -l / 2 + 0.03);
            });
            [0.68, 0.82, 0.95].forEach((y) => bloco(g, c - 0.06, 0.06, 0.02, m, 0, a * y, -l / 2 + 0.03));
        },
        cadeiraGiratoria(g, c, a) {
            const p = mat(ESCURO, { roughness: 0.8 });
            for (let i = 0; i < 5; i++) {
                const t = (i / 5) * Math.PI * 2;
                tubo(g, [0, 0.12, 0], [Math.cos(t) * c * 0.43, 0.06, Math.sin(t) * c * 0.43], 0.018, metal());
                cilindro(g, 0.03, 0.03, 0.03, p, Math.cos(t) * c * 0.43, 0.03, Math.sin(t) * c * 0.43, 'z');
            }
            cilindro(g, 0.025, 0.025, a * 0.32, metal(), 0, a * 0.27, 0);
            bloco(g, c * 0.8, 0.08, c * 0.76, p, 0, a * 0.45, 0);
            bloco(g, c * 0.72, a * 0.48, 0.06, p, 0, a * 0.76, -c * 0.36);
            [-1, 1].forEach((s) => bloco(g, 0.05, 0.03, c * 0.4, p, s * c * 0.45, a * 0.62, 0));
        },

        /* ---------- quarto (colchão e box viajam em pé, de lado) ---------- */
        colchao(g, c, a, l) {
            bloco(g, c, a, l * 0.86, mat(0xf4f1ea, { roughness: 0.95 }), 0, a / 2, 0);
            bloco(g, c * 0.985, a * 0.98, l, mat(0xdfe6f2, { roughness: 0.95 }), 0, a / 2, 0);
            [0.25, 0.5, 0.75].forEach((y) => bloco(g, c * 0.98, 0.012, l + 0.004, mat(0xc3cede), 0, a * y, 0));
        },
        box(g, c, a, l) {
            bloco(g, c, a, l * 0.78, mat(0x4b4f63, { roughness: 0.95 }), 0, a / 2, -l * 0.11);
            [-1, 1].forEach((sx) => [0.12, 0.88].forEach((y) => cilindro(g, 0.03, 0.025, l * 0.22, mat(ESCURO), sx * c * 0.43, a * y, l * 0.39, 'z')));
        },
        paineis(g, c, a, l) {
            const n = 4;
            for (let i = 0; i < n; i++) {
                bloco(g, c * (i % 2 ? 0.94 : 1), a * (1 - i * 0.12), l / n - 0.012, mat(i % 2 ? MADEIRA_CLARA : MADEIRA), 0, a * (1 - i * 0.12) / 2, -l / 2 + (l / n) * (i + 0.5));
            }
            [-1, 1].forEach((s) => bloco(g, 0.04, a * 0.62, l + 0.004, mat(LARANJA), s * c * 0.3, a * 0.31, 0));
        },
        paineisDeitados(g, c, a, l) {
            const n = 6;
            for (let i = 0; i < n; i++) bloco(g, c * (i % 2 ? 0.96 : 1), a / n - 0.008, l * (i % 3 ? 0.96 : 1), mat(i % 2 ? MADEIRA_CLARA : MADEIRA), 0, (a / n) * (i + 0.5), 0);
            [-1, 1].forEach((s) => bloco(g, 0.05, a + 0.004, l + 0.004, mat(LARANJA), s * c * 0.3, a / 2, 0));
        },
        berco(g, c, a, l) {
            const m = mat(0xf1ede6);
            [-1, 1].forEach((s) => {
                bloco(g, 0.04, a, l, m, s * (c / 2 - 0.02), a / 2, 0);
                bloco(g, c, 0.04, 0.03, m, 0, a * 0.88, s * (l / 2 - 0.02));
                bloco(g, c, 0.05, 0.03, m, 0, a * 0.32, s * (l / 2 - 0.02));
                for (let i = 1; i < 11; i++) bloco(g, 0.018, a * 0.56, 0.018, m, -c / 2 + (c / 11) * i, a * 0.6, s * (l / 2 - 0.02));
            });
            bloco(g, c * 0.94, 0.12, l * 0.9, mat(0xbfd0e8), 0, a * 0.4, 0);
        },

        /* ---------- caixas e malas ---------- */
        caixa(g, c, a, l) {
            bloco(g, c, a, l, mat(PAPELAO, { roughness: 0.9 }), 0, a / 2, 0);
            bloco(g, c + 0.003, 0.004, Math.min(0.06, l * 0.2), mat(FITA), 0, a, 0);
            [-1, 1].forEach((s) => bloco(g, 0.004, a * 0.28, Math.min(0.06, l * 0.2), mat(FITA), s * c / 2, a * 0.86, 0));
        },
        organizador(g, c, a, l) {
            bloco(g, c * 0.94, a * 0.86, l * 0.92, mat(0x8fb4dc, { transparent: true, opacity: 0.75, roughness: 0.3 }), 0, a * 0.43, 0);
            bloco(g, c, a * 0.13, l, mat(LARANJA), 0, a * 0.93, 0);
        },
        mala(g, c, a, l) {
            const m = mat(0x2f5d8c, { roughness: 0.45 }), h = a * 0.84;
            bloco(g, c, h, l, m, 0, h / 2 + 0.05, 0);
            for (let i = -2; i <= 2; i++) bloco(g, 0.02, h * 0.9, l + 0.012, mat(0x274e76), i * c * 0.17, h / 2 + 0.05, 0);
            [-1, 1].forEach((s) => {
                bloco(g, 0.02, a * 0.12, 0.02, metal(), s * c * 0.18, a * 0.94, -l * 0.25);
                cilindro(g, 0.028, 0.028, 0.03, mat(ESCURO), s * c * 0.38, 0.028, 0, 'z');
            });
            bloco(g, c * 0.42, 0.025, 0.03, mat(ESCURO), 0, a - 0.0125, -l * 0.25);
        },
        saco(g, c, a, l) {
            const m = mat(0x39415a, { roughness: 0.85 });
            const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), m);
            corpo.scale.set(c, a * 0.84, l);
            corpo.position.y = a * 0.42;
            g.add(corpo);
            cilindro(g, 0.07, 0.035, a * 0.2, m, 0, a * 0.9, 0);
            cilindro(g, 0.042, 0.042, 0.02, mat(LARANJA), 0, a * 0.82, 0);
        },

        /* ---------- motos e lazer (de lado, com a frente para -x) ---------- */
        moto(g, c, a, l) {
            const pint = mat(0xc8372d, { roughness: 0.3, metalness: 0.2 }), pr = mat(ESCURO);
            const r = a * 0.28, xf = -c / 2 + r, xt = c / 2 - r;
            roda(g, r, 0.1, xf, 0, 3);
            roda(g, r, 0.12, xt, 0, 3);
            [-1, 1].forEach((s) => {
                tubo(g, [xf, r, s * 0.08], [xf + c * 0.13, a * 0.84, s * 0.08], 0.02, metal());
                tubo(g, [xt, r, s * 0.09], [0.02, a * 0.3, s * 0.07], 0.022, pr);
                tubo(g, [xf + c * 0.13, a * 0.86, 0], [xf + c * 0.17, a * 0.92, s * l * 0.46], 0.014, pr);
                tubo(g, [xf + c * 0.16, a * 0.9, s * l * 0.3], [xf + c * 0.14, a * 0.98, s * l * 0.36], 0.008, pr);
                tubo(g, [xt, r, s * 0.09], [xt - c * 0.07, a * 0.62, s * 0.09], 0.018, metal());
            });
            bloco(g, c * 0.2, a * 0.24, 0.24, mat(0x59616f, { metalness: 0.5 }), -0.02, a * 0.32, 0);
            tubo(g, [xf + c * 0.13, a * 0.76, 0], [-c * 0.06, a * 0.26, 0], 0.028, pr);
            const tanque = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), pint);
            tanque.scale.set(c * 0.27, a * 0.25, 0.28);
            tanque.position.set(-c * 0.08, a * 0.66, 0);
            g.add(tanque);
            bloco(g, c * 0.32, a * 0.08, 0.24, pr, c * 0.17, a * 0.68, 0);
            bloco(g, c * 0.18, a * 0.09, 0.18, pint, c * 0.33, a * 0.62, 0).rotation.z = 0.2;
            bloco(g, c * 0.05, a * 0.13, 0.17, pint, xf + c * 0.07, a * 0.78, 0);
            cilindro(g, 0.07, 0.07, 0.04, mat(0xfff3c4, { emissive: 0xffe08a, emissiveIntensity: 0.5 }), xf + c * 0.045, a * 0.78, 0, 'x');
            bloco(g, r * 1.3, 0.02, 0.13, pint, xf, r * 2.08, 0);
            tubo(g, [0, a * 0.16, 0.15], [xt + 0.05, a * 0.27, 0.17], 0.04, metal());
        },
        bicicleta(g, c, a, l) {
            const q = mat(LARANJA, { roughness: 0.35 }), r = a * 0.32;
            const xf = -c / 2 + r, xt = c / 2 - r, pedal = [xt - c * 0.25, r * 0.85, 0], selim = [xt - c * 0.32 + 0.06, a * 0.78, 0], guia = [xf + c * 0.1, a * 0.78, 0];
            roda(g, r, 0.05, xf, 0, 6);
            roda(g, r, 0.05, xt, 0, 6);
            [[guia, pedal], [guia, selim], [selim, pedal], [pedal, [xt, r, 0]], [selim, [xt, r, 0]], [[xf, r, 0], [xf + c * 0.12, a * 0.95, 0]]].forEach(([p, s]) => tubo(g, p, s, 0.018, q));
            tubo(g, selim, [selim[0] + 0.02, a * 0.9, 0], 0.013, metal());
            bloco(g, 0.24, 0.04, 0.12, mat(ESCURO), selim[0] + 0.04, a * 0.92, 0);
            tubo(g, [xf + c * 0.12, a * 0.97, -l / 2], [xf + c * 0.12, a * 0.97, l / 2], 0.014, mat(ESCURO));
            cilindro(g, 0.08, 0.08, 0.02, metal(), pedal[0], pedal[1], 0.03, 'z');
        },
        esteira(g, c, a, l) {
            const p = mat(ESCURO);
            bloco(g, c, 0.16, l, mat(CINZA), 0, 0.1, 0);
            bloco(g, c * 0.86, 0.02, l * 0.68, p, c * 0.04, 0.185, 0);
            [-1, 1].forEach((s) => {
                tubo(g, [-c * 0.42, 0.16, s * l * 0.44], [-c * 0.36, a * 0.88, s * l * 0.44], 0.03, p);
                tubo(g, [-c * 0.36, a * 0.75, s * l * 0.44], [-c * 0.12, a * 0.72, s * l * 0.44], 0.02, p);
            });
            bloco(g, 0.08, a * 0.2, l * 0.96, p, -c * 0.37, a * 0.89, 0);
        },
        planta(g, c, a) {
            const verde = mat(0x4f9a63, { roughness: 0.9, flatShading: true });
            cilindro(g, c * 0.42, c * 0.3, a * 0.34, mat(0xb8653a, { roughness: 0.9 }), 0, a * 0.17, 0);
            tubo(g, [0, a * 0.3, 0], [0, a * 0.7, 0], 0.02, mat(MADEIRA));
            [[0, 0.8, 0.48], [0.25, 0.62, 0.34], [-0.24, 0.6, 0.34], [0.02, 0.55, 0.38]].forEach(([x, y, r]) => {
                const f = new THREE.Mesh(new THREE.IcosahedronGeometry(r * c, 1), verde);
                f.position.set(x * c, a * y, x * c * 0.6);
                g.add(f);
            });
        },

        /* ---------- construção ---------- */
        sacoObra(g, c, a, l) {
            const papel = mat(0xc9c2b4, { roughness: 0.95 });
            bloco(g, c * 0.9, a, l * 0.92, papel, 0, a / 2, 0);
            bloco(g, c, a * 0.55, l, papel, 0, a / 2, 0);
            bloco(g, c * 0.5, 0.004, l * 0.5, mat(0x3f6fb5), 0, a, 0);
        },
        tijolos(g, c, a, l) {
            const nx = 5, ny = 3, nz = 3;
            for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) {
                bloco(g, c / nx - 0.01, a / ny - 0.008, l / nz - 0.01, mat((i + j + k) % 2 ? 0xc0603a : 0xaf5330, { roughness: 0.95 }),
                    -c / 2 + (c / nx) * (i + 0.5), (a / ny) * (j + 0.5), -l / 2 + (l / nz) * (k + 0.5));
            }
        },
        lata(g, c, a) {
            cilindro(g, c / 2, c / 2, a * 0.96, metal(), 0, a * 0.48, 0);
            cilindro(g, c / 2 + 0.001, c / 2 + 0.001, a * 0.55, mat(LARANJA), 0, a * 0.45, 0);
            cilindro(g, c * 0.46, c * 0.46, a * 0.04, mat(CINZA), 0, a * 0.98, 0);
        },
        porta(g, c, a, l) {
            bloco(g, c, a, 0.04, mat(MADEIRA_CLARA), 0, a / 2, 0);
            [-1, 1].forEach((s) => bloco(g, c * 0.4, a * 0.68, 0.055, mat(MADEIRA), s * c * 0.23, a / 2, 0));
            cilindro(g, 0.025, 0.025, l, metal(), 0, a * 0.9, 0, 'z');
        },
        vasoSanitario(g, c, a, l) {
            const m = mat(0xf7f9fc, { roughness: 0.25 });
            const base = cilindro(g, l * 0.42, l * 0.32, a * 0.48, m, -c * 0.12, a * 0.24, 0);
            base.scale.x = 1.4;
            const tampa = cilindro(g, l * 0.47, l * 0.47, a * 0.06, mat(0xdfe4ec), -c * 0.16, a * 0.51, 0);
            tampa.scale.x = 1.3;
            bloco(g, c * 0.26, a * 0.5, l, m, c * 0.37, a * 0.73, 0);
            bloco(g, c * 0.27, a * 0.05, l, mat(0xdfe4ec), c * 0.365, a * 0.975, 0);
        },
        caixaDagua(g, c, a) {
            const m = mat(0x3f78c4, { roughness: 0.5 });
            cilindro(g, c * 0.48, c * 0.4, a * 0.84, m, 0, a * 0.42, 0);
            cilindro(g, c * 0.5, c * 0.5, a * 0.07, mat(0x3568ad), 0, a * 0.85, 0);
            cilindro(g, c * 0.2, c * 0.48, a * 0.1, mat(0x3568ad), 0, a * 0.93, 0);
        },

        /* ---------- "outro": engradado de madeira nas medidas digitadas ---------- */
        engradado(g, c, a, l) {
            const f = Math.min(0.06, c * 0.18, a * 0.18, l * 0.18), m = mat(LARANJA, { roughness: 0.8 });
            bloco(g, c - f * 0.6, a - f * 0.6, l - f * 0.6, mat(MADEIRA_CLARA, { roughness: 0.9 }), 0, a / 2, 0);
            // ripas nas 12 arestas
            [-1, 1].forEach((p) => [-1, 1].forEach((q) => {
                bloco(g, c, f, f, m, 0, p < 0 ? f / 2 : a - f / 2, q * (l - f) / 2);
                bloco(g, f, a, f, m, p * (c - f) / 2, a / 2, q * (l - f) / 2);
                bloco(g, f, f, l, m, p * (c - f) / 2, q < 0 ? f / 2 : a - f / 2, 0);
            }));
        }
    };

    // Monta o desenho de um item. As medidas vêm em metros.
    K.criarModelo = function (item) {
        const g = new THREE.Group();
        (F[item.forma] || F.engradado)(g, item.c, item.a, item.larguraReal || item.l, item);
        g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        return g;
    };

    // Libera a memória de vídeo quando o item sai da cena
    K.descartarModelo = function (g) {
        g.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    };
})(window.KairosCarga);
