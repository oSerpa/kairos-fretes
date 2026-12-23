/* =========================================================
   MONTADOR DE CARGA: DADOS
   Tudo que é número fica aqui: medidas da picape e catálogo.
   Para mudar um tamanho ou peso, basta editar este arquivo.
   ========================================================= */
window.KairosCarga = window.KairosCarga || {};

/* ---------- PICAPE (medidas em metros e quilos) ----------
   Volkswagen Saveiro da geração 1997 a 2009, identificada pelas fotos do site.
   - caçamba: catálogo oficial da VW de 2005 (a Saveiro era vendida no México
     como Pointer Pickup): 1.642 x 1.260 x 469 mm, 864 mm entre as caixas de roda.
   - medidas externas e carga útil: ficha técnica da Saveiro 1.6 2008.
   Os campos marcados com (estimado) não têm fonte oficial: vieram das fotos. */
KairosCarga.PICAPE = {
    comprimento: 4.451,
    largura: 1.651,
    altura: 1.439,
    entreEixos: 2.598,
    cacamba: { c: 1.642, l: 1.26, a: 0.469 },
    entreCaixasDeRoda: 0.864,

    cargaUtil: 700,        // pelo Código de Trânsito, já inclui o motorista
    pesoMotorista: 80,     // descontado da carga útil (estimado)

    alturaMaxima: 2.1,     // altura da pilha a partir do piso (estimado)
    sobraTraseira: 0.2,    // quanto pode passar da tampa aberta (estimado)

    // Partes da caçamba que ocupam espaço. x = distância da cabine, z = da lateral esquerda
    obstaculos: [
        { x: 0.37, z: 0, y: 0, c: 0.69, l: 0.198, a: 0.22, apoia: true },      // caixa de roda esquerda (estimado: comprimento e altura)
        { x: 0.37, z: 1.062, y: 0, c: 0.69, l: 0.198, a: 0.22, apoia: true },  // caixa de roda direita
        { x: 0, z: 0, y: 0, c: 0.58, l: 0.18, a: 0.58, apoia: false }          // estepe em pé, como nas fotos
    ]
};

/* ---------- CATÁLOGO ----------
   Medidas em centímetros, na posição em que o item viaja:
     c = comprimento, l = largura, a = altura
   kg      = peso médio de uma unidade
   aguenta = quantos quilos podem ir em cima (0 = nada em cima)
   larguraReal = largura total, quando só uma parte alta é larga (guidão da moto);
             aí o l é o que o item ocupa no piso, e cabe coisa ao lado
   forma   = desenho usado no 3D (ver modelos.js)
   São médias de mercado. O tamanho exato é confirmado no WhatsApp. */
KairosCarga.CATALOGO = [
    {
        id: 'eletro', nome: 'Eletrodomésticos', itens: [
            { id: 'geladeira', nome: 'Geladeira duplex', c: 62, l: 72, a: 183, kg: 60, aguenta: 0, forma: 'geladeira' },
            { id: 'geladeira-1p', nome: 'Geladeira 1 porta', c: 55, l: 63, a: 145, kg: 45, aguenta: 0, forma: 'geladeira1' },
            { id: 'geladeira-sbs', nome: 'Geladeira side by side', c: 91, l: 74, a: 179, kg: 115, aguenta: 0, forma: 'geladeiraDupla' },
            { id: 'freezer', nome: 'Freezer horizontal', c: 95, l: 69, a: 94, kg: 45, aguenta: 40, forma: 'freezer' },
            { id: 'fogao-4', nome: 'Fogão 4 bocas', c: 49, l: 55, a: 89, kg: 20, aguenta: 15, forma: 'fogao' },
            { id: 'fogao-5', nome: 'Fogão 5 ou 6 bocas', c: 76, l: 62, a: 92, kg: 35, aguenta: 15, forma: 'fogao' },
            { id: 'lavadora', nome: 'Máquina de lavar', c: 58, l: 60, a: 101, kg: 35, aguenta: 20, forma: 'lavadora' },
            { id: 'lava-seca', nome: 'Lava e seca', c: 60, l: 60, a: 85, kg: 65, aguenta: 40, forma: 'lavaSeca' },
            { id: 'microondas', nome: 'Micro-ondas', c: 49, l: 39, a: 29, kg: 13, aguenta: 15, forma: 'microondas' },
            { id: 'ar', nome: 'Ar-condicionado split', c: 85, l: 35, a: 60, kg: 38, aguenta: 20, forma: 'split' },
            { id: 'botijao', nome: 'Botijão de gás', c: 36, l: 36, a: 48, kg: 28, aguenta: 0, forma: 'botijao' }
        ]
    },
    {
        id: 'sala', nome: 'Sala e cozinha', itens: [
            { id: 'sofa-3', nome: 'Sofá 3 lugares', c: 200, l: 90, a: 90, kg: 70, aguenta: 30, forma: 'sofa' },
            { id: 'sofa-2', nome: 'Sofá 2 lugares', c: 150, l: 86, a: 88, kg: 45, aguenta: 30, forma: 'sofa' },
            { id: 'poltrona', nome: 'Poltrona', c: 80, l: 80, a: 95, kg: 25, aguenta: 10, forma: 'sofa' },
            { id: 'tv', nome: 'TV até 55"', c: 125, l: 16, a: 75, kg: 16, aguenta: 0, forma: 'tv' },
            { id: 'rack', nome: 'Rack de TV', c: 160, l: 40, a: 55, kg: 35, aguenta: 50, forma: 'gavetas', col: 3, lin: 1 },
            { id: 'estante', nome: 'Estante', c: 120, l: 35, a: 180, kg: 45, aguenta: 0, forma: 'estante' },
            { id: 'mesa', nome: 'Mesa de jantar', c: 120, l: 75, a: 76, kg: 30, aguenta: 35, forma: 'mesa' },
            { id: 'cadeira', nome: 'Cadeira', c: 45, l: 50, a: 92, kg: 5, aguenta: 0, forma: 'cadeira' },
            { id: 'mesa-centro', nome: 'Mesa de centro', c: 90, l: 55, a: 40, kg: 15, aguenta: 20, forma: 'mesa' },
            { id: 'armario-cozinha', nome: 'Armário de cozinha', c: 105, l: 40, a: 180, kg: 60, aguenta: 0, forma: 'armario', col: 3 }
        ]
    },
    {
        id: 'quarto', nome: 'Quarto', itens: [
            { id: 'colchao-solteiro', nome: 'Colchão solteiro', c: 188, l: 20, a: 88, kg: 14, aguenta: 0, forma: 'colchao' },
            { id: 'colchao-casal', nome: 'Colchão casal', c: 188, l: 22, a: 138, kg: 25, aguenta: 0, forma: 'colchao' },
            { id: 'colchao-queen', nome: 'Colchão queen', c: 198, l: 30, a: 158, kg: 38, aguenta: 0, forma: 'colchao' },
            { id: 'box-solteiro', nome: 'Cama box solteiro', c: 188, l: 33, a: 88, kg: 25, aguenta: 10, forma: 'box' },
            { id: 'box-casal', nome: 'Cama box casal', c: 188, l: 33, a: 138, kg: 35, aguenta: 10, forma: 'box' },
            { id: 'cama-desmontada', nome: 'Cama de madeira desmontada', c: 195, l: 25, a: 100, kg: 45, aguenta: 0, forma: 'paineis' },
            { id: 'guarda-roupa', nome: 'Guarda-roupa pequeno montado', c: 110, l: 50, a: 185, kg: 65, aguenta: 0, forma: 'armario', col: 2 },
            { id: 'guarda-roupa-grande', nome: 'Guarda-roupa casal desmontado', c: 210, l: 60, a: 35, kg: 110, aguenta: 80, forma: 'paineisDeitados' },
            { id: 'comoda', nome: 'Cômoda', c: 100, l: 45, a: 90, kg: 40, aguenta: 40, forma: 'gavetas', col: 1, lin: 4 },
            { id: 'criado', nome: 'Criado-mudo', c: 45, l: 38, a: 50, kg: 12, aguenta: 20, forma: 'gavetas', col: 1, lin: 2 },
            { id: 'berco', nome: 'Berço', c: 130, l: 65, a: 95, kg: 28, aguenta: 0, forma: 'berco' }
        ]
    },
    {
        id: 'caixas', nome: 'Caixas e malas', itens: [
            { id: 'caixa-p', nome: 'Caixa pequena', c: 40, l: 30, a: 30, kg: 10, aguenta: 50, forma: 'caixa' },
            { id: 'caixa-m', nome: 'Caixa média', c: 50, l: 40, a: 40, kg: 15, aguenta: 60, forma: 'caixa' },
            { id: 'caixa-g', nome: 'Caixa grande', c: 60, l: 50, a: 50, kg: 22, aguenta: 66, forma: 'caixa' },
            { id: 'organizador', nome: 'Caixa organizadora', c: 60, l: 40, a: 35, kg: 12, aguenta: 40, forma: 'organizador' },
            { id: 'mala', nome: 'Mala grande', c: 50, l: 30, a: 75, kg: 23, aguenta: 10, forma: 'mala' },
            { id: 'saco-roupa', nome: 'Saco de roupas', c: 60, l: 50, a: 45, kg: 8, aguenta: 8, forma: 'saco' }
        ]
    },
    {
        id: 'motos', nome: 'Motos e lazer', itens: [
            { id: 'moto', nome: 'Moto até 160 cc', c: 204, l: 48, larguraReal: 75, a: 109, kg: 122, aguenta: 0, forma: 'moto' },
            { id: 'moto-grande', nome: 'Moto de 250 a 500 cc', c: 216, l: 52, larguraReal: 80, a: 130, kg: 185, aguenta: 0, forma: 'moto' },
            // largura com o guidão virado de lado
            { id: 'bicicleta', nome: 'Bicicleta', c: 175, l: 30, a: 105, kg: 14, aguenta: 0, forma: 'bicicleta' },
            { id: 'esteira', nome: 'Esteira ergométrica', c: 165, l: 75, a: 130, kg: 65, aguenta: 0, forma: 'esteira' },
            { id: 'planta', nome: 'Vaso de planta', c: 40, l: 40, a: 100, kg: 15, aguenta: 0, forma: 'planta' }
        ]
    },
    {
        id: 'escritorio', nome: 'Escritório', itens: [
            { id: 'escrivaninha', nome: 'Escrivaninha', c: 120, l: 60, a: 75, kg: 28, aguenta: 35, forma: 'mesa' },
            { id: 'cadeira-esc', nome: 'Cadeira de escritório', c: 62, l: 62, a: 105, kg: 14, aguenta: 0, forma: 'cadeiraGiratoria' },
            { id: 'computador', nome: 'Computador na caixa', c: 55, l: 45, a: 50, kg: 13, aguenta: 10, forma: 'caixa' },
            { id: 'impressora', nome: 'Impressora', c: 45, l: 40, a: 30, kg: 8, aguenta: 5, forma: 'microondas' },
            { id: 'arquivo', nome: 'Arquivo de aço', c: 47, l: 60, a: 133, kg: 38, aguenta: 40, forma: 'gavetas', col: 1, lin: 4, cor: 0x8e99ab }
        ]
    },
    {
        id: 'obra', nome: 'Construção', itens: [
            { id: 'cimento', nome: 'Saco de cimento 50 kg', c: 65, l: 42, a: 15, kg: 50, aguenta: 300, forma: 'sacoObra' },
            { id: 'argamassa', nome: 'Saco de argamassa 20 kg', c: 45, l: 30, a: 12, kg: 20, aguenta: 200, forma: 'sacoObra' },
            { id: 'piso', nome: 'Caixa de piso (2 m²)', c: 61, l: 61, a: 8, kg: 32, aguenta: 320, forma: 'caixa' },
            { id: 'tijolos', nome: '100 tijolos', c: 95, l: 60, a: 57, kg: 230, aguenta: 100, forma: 'tijolos' },
            { id: 'tinta', nome: 'Lata de tinta 18 L', c: 25, l: 25, a: 36, kg: 26, aguenta: 52, forma: 'lata' },
            { id: 'porta', nome: 'Porta', c: 210, l: 12, a: 80, kg: 25, aguenta: 0, forma: 'porta' },
            { id: 'vaso-sanitario', nome: 'Vaso sanitário', c: 66, l: 38, a: 78, kg: 30, aguenta: 0, forma: 'vasoSanitario' },
            { id: 'caixa-dagua', nome: 'Caixa d\'água 500 L', c: 122, l: 122, a: 72, kg: 15, aguenta: 0, forma: 'caixaDagua' }
        ]
    }
];
