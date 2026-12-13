document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // === 0. CONFIGURAÇÃO GITHUB API & MODAL ===
    // =========================================================
    const GITHUB_CONFIG = {
        owner: 'SEU_USUARIO_GITHUB',
        repo: 'NOME_DO_REPOSITORIO',
        path: 'data/esfirras-dados.json',
        branch: 'main',
        token: '' // Insira seu Fine-Grained / Classic PAT com permissão Contents: Read & Write
    };

    const alertaModal = document.getElementById('meuAlerta');
    const modalTitle = document.getElementById('modal-title');
    const modalMessage = document.getElementById('modal-message');
    const modalIcon = document.getElementById('modal-icon');
    const modalActions = document.getElementById('modal-actions');

    let acaoConfirmacao;
    let githubFileSha = null;

    function mostrarAlerta(titulo, mensagem, icone, botoesHTML) {
        modalTitle.textContent = titulo;
        modalIcon.textContent = icone;
        modalMessage.innerHTML = mensagem;

        if (botoesHTML) {
            modalActions.innerHTML = botoesHTML;
        } else {
            modalActions.innerHTML = `<button class="btn primary-btn" onclick="fecharAlerta()">OK</button>`;
        }

        alertaModal.classList.add('active');
    }

    window.fecharAlerta = function () {
        alertaModal.classList.remove('active');

        if (typeof acaoConfirmacao === 'function') {
            const fn = acaoConfirmacao;
            acaoConfirmacao = null;
            fn();
        }
    };

    // =========================================================
    // === 1. DADOS INICIAIS (FAMÍLIAS, MEMBROS E PREÇOS) ===
    // =========================================================
    const membrosIniciaisPorFamilia = {
        'Kelvin': ['Kelvin', 'Elaine', 'Livia', 'Levi'],
        'Matheus': ['Matheus', 'Greice', 'Abner'],
        'Moisés': ['Moisés', 'Ana'],
        'Santos': ['Santos', 'Joselia']
    };

    const initialEstoque = [
        { sabor: '59 - Carne', preco: 4.50 },
        { sabor: '60 - Queijo', preco: 4.80 },
        { sabor: '61 - Atum', preco: 5.80 },
        { sabor: '224 - Atum c/ Cheddar', preco: 6.50 },
        { sabor: '520 - Atum c/ Cream Cheese', preco: 6.90 },
        { sabor: '189 - Atum c/ Mussarela', preco: 6.50 },
        { sabor: '108 - Atum c/ Requeijão Cremoso', preco: 6.20 },
        { sabor: '70 - Bacon c/ Mussarela', preco: 5.10 },
        { sabor: '523 - Bacon c/ Requeijão Cremoso', preco: 5.20 },
        { sabor: '64 - Bauru', preco: 5.10 },
        { sabor: '226 - Brócolis c/ Cheddar', preco: 5.90 },
        { sabor: '227 - Brócolis c/ Mussarela', preco: 5.90 },
        { sabor: '225 - Brócolis c/ Requeijão Cremoso', preco: 5.90 },
        { sabor: '67 - Calabresa', preco: 3.90 },
        { sabor: '229 - Calabresa c/ Cheddar', preco: 5.20 },
        { sabor: '180 - Calabresa c/ Mussarela', preco: 4.80 },
        { sabor: '73 - Calabresa c/ Requeijão Cremoso', preco: 5.30 },
        { sabor: '233 - Carne com Cheddar', preco: 6.20 },
        { sabor: '190 - Carne com Mussarela', preco: 5.90 },
        { sabor: '191 - Carne com Requeijão Cremoso', preco: 5.90 },
        { sabor: '230 - Carne Seca c/ Cheddar', preco: 6.80 },
        { sabor: '521 - Carne Seca c/ Cream Cheese', preco: 6.80 },
        { sabor: '75 - Carne Seca c/ Mussarela', preco: 6.30 },
        { sabor: '74 - Carne Seca c/ Requeijão Cremoso', preco: 6.30 },
        { sabor: '62 - Catupiry (Requeijão Cremoso)', preco: 4.30 },
        { sabor: '234 - Cheddar', preco: 4.70 },
        { sabor: '69 - Dois Queijos', preco: 5.50 },
        { sabor: '65 - Escarola', preco: 4.20 },
        { sabor: '72 - Frango', preco: 4.20 },
        { sabor: '228 - Frango c/ Cheddar', preco: 5.70 },
        { sabor: '522 - Frango c/ Cream Cheese', preco: 6.50 },
        { sabor: '71 - Frango c/ Mussarela', preco: 5.00 },
        { sabor: '63 - Frango c/ Requeijão Cremoso', preco: 5.40 },
        { sabor: '235 - Lombinho com Mussarela', preco: 5.90 },
        { sabor: '68 - Lombinho c/ Requeijão Cremoso', preco: 5.90 },
        { sabor: '76 - Milho c/ Mussarela', preco: 5.00 },
        { sabor: '77 - Milho c/ Requeijão Cremoso', preco: 5.20 },
        { sabor: '78 - Mussarela', preco: 4.80 },
        { sabor: '66 - Palmito', preco: 5.10 },
        { sabor: '519 - Pepperoni c/ Cream Cheese', preco: 7.00 },
        { sabor: '518 - Pepperoni c/ Mussarela', preco: 7.00 },
        { sabor: '90 - Brigadeiro', preco: 6.90 },
        { sabor: '80 - Chocolate Branco', preco: 6.00 },
        { sabor: '79 - Chocolate Preto', preco: 6.50 },
        { sabor: '323 - Chocolate c/ Morango', preco: 7.90 },
        { sabor: '322 - Chocolate c/ Uva', preco: 7.90 },
        { sabor: '576 - Creme de Morango', preco: 9.99 },
        { sabor: '232 - Doce de Leite', preco: 6.90 },
        { sabor: '564 - Doce de Leite c/ Amendoim', preco: 6.90 },
        { sabor: '236 - Doce de Leite c/ Coco', preco: 6.90 },
        { sabor: '237 - Doce de Leite c/ Paçoca', preco: 7.50 },
        { sabor: '231 - Chocolate c/ Disquete', preco: 9.00 },
        { sabor: '595 - Napolitano Esfiha', preco: 8.00 },
        { sabor: '578 - Negresco 1 (Choco/Preto)', preco: 8.00 }
    ];

    let estoque = JSON.parse(localStorage.getItem('esfirrasEstoque')) || structuredClone(initialEstoque);
    let pedidoGeral = JSON.parse(localStorage.getItem('esfirrasPedidoGeral')) || {};
    let membroEmEdicao = null;

    // =========================================================
    // === 2. SELETORES DE ELEMENTOS ===
    // =========================================================
    const navLinks = document.querySelectorAll('.mobile-nav .nav-item');
    const pageSections = document.querySelectorAll('.page-section');

    const selectFamilia = document.getElementById('select-familia');
    const membrosContainer = document.getElementById('membros-container');
    const membrosNoPedidoUl = document.getElementById('clientes-no-pedido');

    const estoqueEditorDiv = document.getElementById('estoque-editor');
    const salvarPrecosBtn = document.getElementById('salvarPrecosBtn');
    const addSaborBtn = document.getElementById('addSaborBtn');

    const pedidoMembroTitle = document.getElementById('pedido-cliente-title');
    const estoqueList = document.getElementById('estoque-list');
    const salvarPedidoBtn = document.getElementById('salvarPedidoBtn');

    const resumoTotalContainer = document.getElementById('resumo-total-container');
    const gerarPdfBtn = document.getElementById('gerarPdfBtn');

    // =========================================================
    // === 3. PERSISTÊNCIA LOCAL & NUVEM (GITHUB JSON) ===
    // =========================================================
    function saveLocalState() {
        localStorage.setItem('esfirrasPedidoGeral', JSON.stringify(pedidoGeral));
        localStorage.setItem('esfirrasEstoque', JSON.stringify(estoque));
    }

    function encodeBase64Utf8(str) {
        const bytes = new TextEncoder().encode(str);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    function decodeBase64Utf8(base64) {
        const clean = base64.replace(/\n/g, '');
        const binary = atob(clean);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return new TextDecoder().decode(bytes);
    }

    function githubApiUrl() {
        return `https://api.github.com/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/contents/${GITHUB_CONFIG.path}`;
    }

    function githubHeaders() {
        const headers = {
            'Accept': 'application/vnd.github+json'
        };
        if (GITHUB_CONFIG.token) {
            headers['Authorization'] = `Bearer ${GITHUB_CONFIG.token}`;
        }
        return headers;
    }

    function buildDatabaseSnapshot() {
        return {
            atualizadoEm: new Date().toISOString(),
            membrosIniciaisPorFamilia,
            estoque,
            pedidoGeral
        };
    }

    async function salvarNoGitHub(mensagemCommit = 'Atualiza dados de esfirras') {
        saveLocalState();

        if (!GITHUB_CONFIG.owner || GITHUB_CONFIG.owner === 'SEU_USUARIO_GITHUB' || !GITHUB_CONFIG.token) {
            return { ok: false, motivo: 'config_pendente' };
        }

        const url = githubApiUrl();
        const contentBase64 = encodeBase64Utf8(JSON.stringify(buildDatabaseSnapshot(), null, 2));

        const enviarPut = async (shaAtual) => {
            const body = {
                message: mensagemCommit,
                content: contentBase64,
                branch: GITHUB_CONFIG.branch
            };
            if (shaAtual) {
                body.sha = shaAtual;
            }

            return fetch(url, {
                method: 'PUT',
                headers: {
                    ...githubHeaders(),
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });
        };

        try {
            let resposta = await enviarPut(githubFileSha);

            // Se deu conflito de SHA (409/422), busca o SHA mais recente antes de tentar novamente
            if (resposta.status === 409 || resposta.status === 422) {
                const check = await fetch(`${url}?ref=${encodeURIComponent(GITHUB_CONFIG.branch)}`, {
                    headers: githubHeaders()
                });
                if (check.ok) {
                    const info = await check.json();
                    githubFileSha = info.sha;
                    resposta = await enviarPut(githubFileSha);
                }
            }

            if (!resposta.ok) {
                const errText = await resposta.text();
                console.error('Erro ao salvar no GitHub:', resposta.status, errText);
                return { ok: false, motivo: 'api_error', status: resposta.status };
            }

            const data = await resposta.json();
            if (data.content && data.content.sha) {
                githubFileSha = data.content.sha;
            }
            return { ok: true };
        } catch (err) {
            console.error('Falha de rede ao salvar no GitHub:', err);
            return { ok: false, motivo: 'network_error' };
        }
    }

    async function carregarOuCriarJsonGitHub() {
        if (!GITHUB_CONFIG.owner || GITHUB_CONFIG.owner === 'SEU_USUARIO_GITHUB' || !GITHUB_CONFIG.token) {
            return;
        }

        const url = `${githubApiUrl()}?ref=${encodeURIComponent(GITHUB_CONFIG.branch)}`;

        try {
            const res = await fetch(url, { headers: githubHeaders() });

            if (res.status === 404) {
                // Arquivo ainda não existe: cria automaticamente no repositório
                await salvarNoGitHub('Cria arquivo inicial de dados de esfirras');
                return;
            }

            if (!res.ok) {
                console.warn('Não foi possível ler JSON do GitHub, usando cache local:', res.status);
                return;
            }

            const fileData = await res.json();
            githubFileSha = fileData.sha;

            if (fileData.content) {
                const parsed = JSON.parse(decodeBase64Utf8(fileData.content));
                if (Array.isArray(parsed.estoque) && parsed.estoque.length > 0) {
                    estoque = parsed.estoque;
                }
                if (parsed.pedidoGeral && typeof parsed.pedidoGeral === 'object') {
                    pedidoGeral = parsed.pedidoGeral;
                }
                saveLocalState();
            }
        } catch (err) {
            console.warn('Erro ao sincronizar JSON inicial do GitHub:', err);
        }
    }

    // =========================================================
    // === 4. NAVEGAÇÃO ===
    // =========================================================
    function goToPage(pageId) {
        pageSections.forEach(section => section.style.display = 'none');
        navLinks.forEach(link => link.classList.remove('active'));

        const targetSection = document.getElementById(pageId);
        if (targetSection) targetSection.style.display = 'block';

        const targetLink = document.querySelector(`.mobile-nav .nav-item[data-page="${pageId}"]`);
        if (targetLink) targetLink.classList.add('active');

        if (pageId === 'clientes-mobile') {
            renderMembrosNoPedido();
            renderMembrosBotoes(selectFamilia.value);
        } else if (pageId === 'estoque-mobile') {
            renderEstoqueEditor();
        } else if (pageId === 'pedido-mobile') {
            salvarPedidoBtn.disabled = !membroEmEdicao;
        } else if (pageId === 'resumo-mobile') {
            renderResumoTotal();
        }
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = link.getAttribute('data-page');
            goToPage(pageId);
        });
    });

    // =========================================================
    // === 5. FAMÍLIAS E MEMBROS ===
    // =========================================================
    selectFamilia.addEventListener('change', (e) => {
        renderMembrosBotoes(e.target.value);
    });

    function renderMembrosBotoes(familia) {
        membrosContainer.innerHTML = '';

        if (!familia) {
            membrosContainer.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">Selecione uma família acima.</p>';
            return;
        }

        const membros = membrosIniciaisPorFamilia[familia];
        if (!membros) return;

        membros.forEach(membro => {
            const button = document.createElement('button');
            button.classList.add('membro-btn');
            button.textContent = membro;
            button.dataset.familia = familia;
            button.dataset.membro = membro;

            button.addEventListener('click', (e) => {
                const f = e.currentTarget.dataset.familia;
                const m = e.currentTarget.dataset.membro;

                if (!pedidoGeral[f]) pedidoGeral[f] = {};
                if (!pedidoGeral[f][m]) {
                    pedidoGeral[f][m] = { itens: {} };
                    saveLocalState();
                }
                startPedido(f, m);
            });

            membrosContainer.appendChild(button);
        });
    }

    function renderMembrosNoPedido() {
        membrosNoPedidoUl.innerHTML = '';
        let hasActiveMembros = false;

        const familiasOrdenadas = Object.keys(pedidoGeral).sort();

        familiasOrdenadas.forEach(familia => {
            const membrosOrdenados = Object.keys(pedidoGeral[familia]).sort();

            membrosOrdenados.forEach(membro => {
                let totalEsfirras = 0;
                const itens = pedidoGeral[familia][membro]?.itens;

                if (itens) {
                    for (const sabor in itens) {
                        totalEsfirras += itens[sabor];
                    }
                }

                if (totalEsfirras > 0) {
                    const li = document.createElement('li');
                    li.innerHTML = `
                        <div>
                            <strong>${membro}</strong> (Família: ${familia})
                            <small>| ${totalEsfirras} Esfirras</small>
                        </div>
                        <div>
                            <button class="btn-edit" data-familia="${familia}" data-membro="${membro}">
                                <span class="material-icons">edit</span>
                            </button>
                            <button class="btn-delete" data-familia="${familia}" data-membro="${membro}">
                                <span class="material-icons">delete</span>
                            </button>
                        </div>
                    `;
                    membrosNoPedidoUl.appendChild(li);
                    hasActiveMembros = true;
                }
            });
        });

        if (!hasActiveMembros) {
            membrosNoPedidoUl.innerHTML = '<li style="color: var(--text-secondary);">Nenhum Membro com pedido ativo.</li>';
            gerarPdfBtn.disabled = true;
        } else {
            gerarPdfBtn.disabled = false;
        }

        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                startPedido(e.currentTarget.dataset.familia, e.currentTarget.dataset.membro);
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                deleteMembroPedidoConfirm(e.currentTarget.dataset.familia, e.currentTarget.dataset.membro);
            });
        });
    }

    function deleteMembroPedidoConfirm(familia, membro) {
        acaoConfirmacao = () => deleteMembroPedido(familia, membro);

        const botoesHTML = `
            <button class="btn danger-btn" onclick="fecharAlerta()">Confirmar Limpeza</button>
            <button class="btn secondary-btn" onclick="acaoConfirmacao = null; fecharAlerta()">Cancelar</button>
        `;

        mostrarAlerta(
            'Limpar Pedido',
            `Tem certeza que deseja <b>LIMPAR (remover todas as esfirras)</b> do pedido de <b>${membro}</b> da Família <b>${familia}</b>?`,
            'delete_forever',
            botoesHTML
        );
    }

    async function deleteMembroPedido(familia, membro) {
        if (pedidoGeral[familia] && pedidoGeral[familia][membro]) {
            pedidoGeral[familia][membro].itens = {};
            const isMembroInicial = membrosIniciaisPorFamilia[familia]?.includes(membro);
            if (!isMembroInicial) {
                delete pedidoGeral[familia][membro];
            }
            if (Object.keys(pedidoGeral[familia]).length === 0) {
                delete pedidoGeral[familia];
            }
        }

        renderMembrosNoPedido();
        await salvarNoGitHub(`Limpa pedido de ${membro} (${familia})`);
        mostrarAlerta('Pedido Limpo!', `O pedido de <b>${membro}</b> foi removido e sincronizado.`, 'check_circle');
    }

    // =========================================================
    // === 6. EDIÇÃO DE PREÇOS E SABORES ===
    // =========================================================
    function renderEstoqueEditor() {
        estoqueEditorDiv.innerHTML = `
            <p>As alterações de sabores e preços são salvas localmente e sincronizadas no arquivo JSON do GitHub.</p>
            <table>
                <thead>
                    <tr><th>Sabor</th><th>Preço (R$)</th><th>Ações</th></tr>
                </thead>
                <tbody id="estoque-table-body"></tbody>
            </table>
        `;
        const tbody = document.getElementById('estoque-table-body');

        estoque.forEach((item, index) => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td><input type="text" class="input-sabor" value="${item.sabor}" data-index="${index}"></td>
                <td><input type="number" step="0.01" class="input-preco" value="${item.preco.toFixed(2)}" data-index="${index}"></td>
                <td><button class="btn-remove-sabor" data-index="${index}"><span class="material-icons">delete</span></button></td>
            `;
        });

        document.querySelectorAll('.btn-remove-sabor').forEach(btn => {
            btn.addEventListener('click', (e) => {
                removeSaborConfirm(parseInt(e.currentTarget.dataset.index, 10));
            });
        });
    }

    function removeSaborConfirm(index) {
        const sabor = estoque[index]?.sabor || '';
        acaoConfirmacao = () => removeSabor(index);

        const botoesHTML = `
            <button class="btn danger-btn" onclick="fecharAlerta()">Confirmar Remoção</button>
            <button class="btn secondary-btn" onclick="acaoConfirmacao = null; fecharAlerta()">Cancelar</button>
        `;

        mostrarAlerta(
            'Remover Sabor',
            `Tem certeza que deseja remover o sabor <b>${sabor}</b>?`,
            'error_outline',
            botoesHTML
        );
    }

    async function removeSabor(index) {
        const saborRemovido = estoque[index]?.sabor || 'Sabor';
        estoque.splice(index, 1);
        renderEstoqueEditor();
        await salvarNoGitHub(`Remove sabor: ${saborRemovido}`);
        mostrarAlerta('Sabor Removido', `O sabor <b>${saborRemovido}</b> foi removido.`, 'check_circle');
    }

    addSaborBtn.addEventListener('click', () => {
        estoque.push({ sabor: 'Novo Sabor', preco: 0.00 });
        renderEstoqueEditor();
        mostrarAlerta('Novo Sabor', "Sabor 'Novo Sabor' adicionado. Edite o nome e o preço e clique em Salvar Preços.", 'info');
    });

    salvarPrecosBtn.addEventListener('click', async () => {
        const newEstoque = [];
        let valid = true;

        document.querySelectorAll('#estoque-table-body tr').forEach(row => {
            const saborInput = row.querySelector('.input-sabor');
            const precoInput = row.querySelector('.input-preco');

            const sabor = saborInput.value.trim();
            const preco = parseFloat(precoInput.value);

            if (!sabor || Number.isNaN(preco) || preco < 0) {
                valid = false;
                saborInput.style.border = '1px solid var(--danger-color)';
                precoInput.style.border = '1px solid var(--danger-color)';
                return;
            }

            saborInput.style.border = '1px solid var(--border-color)';
            precoInput.style.border = '1px solid var(--border-color)';
            newEstoque.push({ sabor, preco });
        });

        if (!valid) {
            mostrarAlerta('Erro de Preenchimento', 'Por favor, preencha todos os campos <b>Sabor</b> e <b>Preço</b> corretamente.', 'warning');
            return;
        }

        estoque = newEstoque;
        const sync = await salvarNoGitHub('Atualiza tabela de sabores e preços');

        if (sync.ok) {
            mostrarAlerta('Preços Salvos!', 'Tabela de preços salva e sincronizada no GitHub.', 'cloud_done');
        } else {
            mostrarAlerta('Salvo Localmente', 'Tabela salva no navegador. Configure o token do GitHub para sincronizar na nuvem.', 'check_circle');
        }
    });

    // =========================================================
    // === 7. MONTAGEM DO PEDIDO POR MEMBRO ===
    // =========================================================
    function startPedido(familia, membro) {
        membroEmEdicao = { familia, membro };
        pedidoMembroTitle.textContent = `Pedido de ${membro} (Família ${familia})`;

        const pedidoMembro = pedidoGeral[familia]?.[membro]?.itens || {};
        estoqueList.innerHTML = '';

        estoque.forEach(item => {
            const currentQty = pedidoMembro[item.sabor] || 0;
            const itemHtml = `
                <div class="esfirra-item" data-sabor="${item.sabor}" data-preco="${item.preco.toFixed(2)}">
                    <div class="item-info">
                        <h4>${item.sabor}</h4>
                        <p>R$ ${item.preco.toFixed(2)}</p>
                    </div>
                    <div class="quantity-controls">
                        <button class="qty-btn minus-btn"><span class="material-icons">remove</span></button>
                        <input type="number" class="qty-input" value="${currentQty}" min="0" readonly>
                        <button class="qty-btn plus-btn"><span class="material-icons">add</span></button>
                    </div>
                </div>
            `;
            estoqueList.insertAdjacentHTML('beforeend', itemHtml);
        });

        salvarPedidoBtn.disabled = false;
        goToPage('pedido-mobile');
    }

    estoqueList.addEventListener('click', (e) => {
        if (!membroEmEdicao) return;

        const itemElement = e.target.closest('.esfirra-item');
        const isButton = e.target.closest('.qty-btn');
        if (!itemElement || !isButton) return;

        const input = itemElement.querySelector('.qty-input');
        let currentQty = parseInt(input.value, 10) || 0;

        if (isButton.classList.contains('plus-btn')) {
            currentQty++;
        } else if (isButton.classList.contains('minus-btn')) {
            currentQty = Math.max(0, currentQty - 1);
        }

        input.value = currentQty;
    });

    salvarPedidoBtn.addEventListener('click', async () => {
        if (!membroEmEdicao) return;

        const { familia, membro } = membroEmEdicao;
        const novoPedidoItens = {};
        let totalEsfirrasSalvas = 0;

        estoqueList.querySelectorAll('.esfirra-item').forEach(item => {
            const sabor = item.getAttribute('data-sabor');
            const qty = parseInt(item.querySelector('.qty-input').value, 10) || 0;
            if (qty > 0) {
                novoPedidoItens[sabor] = qty;
                totalEsfirrasSalvas += qty;
            }
        });

        if (!pedidoGeral[familia]) pedidoGeral[familia] = {};
        pedidoGeral[familia][membro] = { itens: novoPedidoItens };

        await salvarNoGitHub(`Salva pedido de ${membro} (${familia})`);

        const mensagemSucesso = totalEsfirrasSalvas > 0
            ? `O pedido de <b>${membro}</b> com <b>${totalEsfirrasSalvas}</b> esfirras foi salvo e finalizado!`
            : `O pedido de <b>${membro}</b> foi salvo como <b>vazio</b> (0 esfirras).`;

        acaoConfirmacao = () => {
            membroEmEdicao = null;
            salvarPedidoBtn.disabled = true;
            goToPage('clientes-mobile');
        };

        mostrarAlerta(
            'Pedido Finalizado!',
            mensagemSucesso,
            'check_circle',
            `<button class="btn primary-btn" onclick="fecharAlerta()">Voltar p/ Clientes</button>`
        );
    });

    // =========================================================
    // === 8. RESUMO & PDF (jsPDF + AutoTable 3.8.2) ===
    // =========================================================
    function renderResumoTotal() {
        if (Object.keys(pedidoGeral).length === 0) {
            resumoTotalContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Adicione membros e seus pedidos para ver o resumo.</p>';
            return;
        }

        let resumoHtml = '';
        let totalGeralPedido = 0;
        const familiasOrdenadas = Object.keys(pedidoGeral).sort();

        familiasOrdenadas.forEach(familia => {
            let totalFamilia = 0;
            const saboresConsolidados = {};

            for (const membro in pedidoGeral[familia]) {
                const itens = pedidoGeral[familia][membro]?.itens || {};
                for (const sabor in itens) {
                    const quantidade = itens[sabor];
                    if (quantidade > 0) {
                        const itemEstoque = estoque.find(i => i.sabor === sabor);
                        const preco = itemEstoque ? itemEstoque.preco : 0;
                        const total = quantidade * preco;

                        if (!saboresConsolidados[sabor]) {
                            saboresConsolidados[sabor] = { qtd: 0, total: 0 };
                        }
                        saboresConsolidados[sabor].qtd += quantidade;
                        saboresConsolidados[sabor].total += total;
                        totalFamilia += total;
                    }
                }
            }

            totalGeralPedido += totalFamilia;

            if (totalFamilia > 0) {
                resumoHtml += `
                    <div class="resumo-familia">
                        <h3>Família: ${familia}</h3>
                        <table>
                            <thead>
                                <tr><th>Sabor</th><th>Qtd</th><th>Total</th></tr>
                            </thead>
                            <tbody>
                `;

                Object.keys(saboresConsolidados).sort().forEach(sabor => {
                    const { qtd, total } = saboresConsolidados[sabor];
                    resumoHtml += `
                        <tr>
                            <td>${sabor}</td>
                            <td>${qtd}</td>
                            <td>R$ ${total.toFixed(2)}</td>
                        </tr>
                    `;
                });

                resumoHtml += `
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colspan="2">TOTAL FAMÍLIA</td>
                                    <td>R$ ${totalFamilia.toFixed(2)}</td>
                                </tr>
                            </tfoot>
                        </table>
                        <details>
                            <summary>Pedidos Detalhados por Membro</summary>
                            ${generateDetalhesMembros(familia)}
                        </details>
                        <hr>
                    </div>
                `;
            }
        });

        if (totalGeralPedido > 0) {
            resumoTotalContainer.innerHTML = resumoHtml + `
                <h2 style="text-align: center; color: var(--primary-color); margin-top: 20px;">TOTAL GERAL: R$ ${totalGeralPedido.toFixed(2)}</h2>
            `;
        } else {
            resumoTotalContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Nenhum pedido ativo para ver o resumo.</p>';
        }
    }

    function generateDetalhesMembros(familia) {
        let detalhes = '';
        const membrosOrdenados = Object.keys(pedidoGeral[familia]).sort();

        membrosOrdenados.forEach(membro => {
            const itens = pedidoGeral[familia][membro]?.itens || {};
            let totalMembro = 0;
            let listaItens = '';

            for (const sabor in itens) {
                const quantidade = itens[sabor];
                const itemEstoque = estoque.find(i => i.sabor === sabor);
                const preco = itemEstoque ? itemEstoque.preco : 0;
                const total = quantidade * preco;
                totalMembro += total;
                listaItens += `<li>${sabor}: ${quantidade}x (R$ ${total.toFixed(2)})</li>`;
            }

            if (totalMembro > 0) {
                detalhes += `
                    <div class="detalhe-cliente">
                        <h4>${membro}: R$ ${totalMembro.toFixed(2)}</h4>
                        <ul>${listaItens}</ul>
                    </div>
                `;
            }
        });

        return detalhes;
    }

    gerarPdfBtn.addEventListener('click', () => {
        if (!window.jspdf || !window.jspdf.jsPDF) {
            mostrarAlerta('Erro de Dependência', 'A biblioteca <b>jsPDF</b> não foi carregada corretamente.', 'error');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        let y = 20;
        let totalGeralPedido = 0;
        const saboresConsolidadosGeral = {};
        const familiasOrdenadas = Object.keys(pedidoGeral).sort();
        const detalheData = [];
        const resumoFamiliaData = [];

        familiasOrdenadas.forEach(familia => {
            let totalFamilia = 0;
            let membrosComPedido = 0;

            for (const membro in pedidoGeral[familia]) {
                const itens = pedidoGeral[familia][membro]?.itens || {};
                let totalMembro = 0;
                const resumoMembro = [];

                for (const sabor in itens) {
                    const quantidade = itens[sabor];
                    if (quantidade > 0) {
                        const itemEstoque = estoque.find(i => i.sabor === sabor);
                        const preco = itemEstoque ? itemEstoque.preco : 0;
                        const total = quantidade * preco;

                        if (!saboresConsolidadosGeral[sabor]) {
                            saboresConsolidadosGeral[sabor] = { qtd: 0, total: 0 };
                        }
                        saboresConsolidadosGeral[sabor].qtd += quantidade;
                        saboresConsolidadosGeral[sabor].total += total;

                        totalMembro += total;
                        totalFamilia += total;
                        resumoMembro.push(`${sabor} (${quantidade}x)`);
                    }
                }

                if (totalMembro > 0) {
                    detalheData.push([
                        `${membro} (Família ${familia})`,
                        resumoMembro.join(', '),
                        `R$ ${totalMembro.toFixed(2)}`
                    ]);
                    membrosComPedido++;
                }
            }

            totalGeralPedido += totalFamilia;

            if (totalFamilia > 0) {
                resumoFamiliaData.push([
                    `Família ${familia}`,
                    membrosComPedido,
                    `R$ ${totalFamilia.toFixed(2)}`
                ]);
            }
        });

        if (totalGeralPedido === 0) {
            mostrarAlerta('Aviso', 'Não há pedidos ativos para gerar o PDF.', 'info');
            return;
        }

        doc.setFontSize(18);
        doc.text('Resumo do Pedido de Esfirras', 105, y, null, null, 'center');
        y += 10;
        doc.setFontSize(10);
        doc.text(`Data: ${new Date().toLocaleDateString('pt-BR')}`, 105, y, null, null, 'center');
        y += 15;

        doc.setFontSize(14);
        doc.text('1. RESUMO GERAL POR SABOR (Para Produção)', 20, y);
        y += 7;

        const resumoGeralTableData = Object.keys(saboresConsolidadosGeral).sort().map(sabor => {
            const item = saboresConsolidadosGeral[sabor];
            return [sabor, item.qtd, `R$ ${item.total.toFixed(2)}`];
        });

        doc.autoTable({
            startY: y,
            head: [['Sabor', 'Quantidade Total', 'Subtotal']],
            body: resumoGeralTableData,
            foot: [['TOTAL GERAL DO PEDIDO', '', `R$ ${totalGeralPedido.toFixed(2)}`]],
            theme: 'grid',
            styles: { fontSize: 10, font: 'helvetica' },
            columnStyles: { 1: { halign: 'center' }, 2: { halign: 'right' } }
        });
        y = (doc.lastAutoTable?.finalY || y) + 15;

        if (resumoFamiliaData.length > 0) {
            doc.setFontSize(14);
            doc.text('2. RESUMO POR FAMÍLIA (Subtotais)', 20, y);
            y += 7;

            doc.autoTable({
                startY: y,
                head: [['Família', 'Membros (com pedido)', 'Total Família']],
                body: resumoFamiliaData,
                theme: 'grid',
                styles: { fontSize: 10, font: 'helvetica' },
                columnStyles: { 1: { halign: 'center' }, 2: { halign: 'right' } }
            });
            y = (doc.lastAutoTable?.finalY || y) + 15;
        }

        if (detalheData.length > 0) {
            doc.setFontSize(14);
            doc.text('3. DETALHAMENTO POR MEMBRO', 20, y);
            y += 7;

            doc.autoTable({
                startY: y,
                head: [['Membro/Família', 'Itens Pedidos', 'Total']],
                body: detalheData,
                theme: 'grid',
                styles: { fontSize: 9, font: 'helvetica', cellPadding: 2 },
                columnStyles: { 0: { cellWidth: 45 }, 1: { cellWidth: 100 }, 2: { halign: 'right', cellWidth: 35 } }
            });
            y = (doc.lastAutoTable?.finalY || y) + 10;
        }

        doc.setFontSize(16);
        doc.text(`TOTAL GERAL FINAL: R$ ${totalGeralPedido.toFixed(2)}`, 105, y, null, null, 'center');

        doc.save('Pedido_Esfirras_Completo.pdf');
        mostrarAlerta('PDF Gerado!', 'O arquivo <b>Pedido_Esfirras_Completo.pdf</b> foi baixado com sucesso.', 'file_download');
    });

    // =========================================================
    // === 9. INICIALIZAÇÃO ===
    // =========================================================
    (async () => {
        goToPage('clientes-mobile');
        await carregarOuCriarJsonGitHub();
        renderMembrosNoPedido();
    })();
});
