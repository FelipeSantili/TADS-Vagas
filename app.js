const BASE_URL = "https://gamefyme-default-rtdb.firebaseio.com/vagas";

let currentUser = localStorage.getItem('usuario_vagas');
let intervaloAtualizacao = null;


function fazerLogin() {
    const nome = document.getElementById('username').value.trim();
    if (!nome) return alert('Digite um nome!');
    localStorage.setItem('usuario_vagas', nome);
    currentUser = nome;
    atualizarInterface();
}

function sair() {
    localStorage.removeItem('usuario_vagas');
    location.reload();
}

function atualizarInterface() {
    if (currentUser) {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('app-screen').classList.remove('hidden');
        document.getElementById('display-name').textContent = currentUser;
        
        carregarVagas();
        if (!intervaloAtualizacao) {
            intervaloAtualizacao = setInterval(carregarVagas, 2000);
        }
    }
}

async function carregarVagas() {
    try {
        const response = await fetch(`${BASE_URL}.json`);
        const data = await response.json();
        renderizarTabela(data);
    } catch (error) {
        console.error("Erro ao carregar:", error);
    }
}

async function reservar(id) {
    try {
        const check = await fetch(`${BASE_URL}/${id}.json`);
        const vagaAtual = await check.json();

        if (vagaAtual && vagaAtual.status === 'ocupada') {
            alert("Ops! Vaga já ocupada por " + vagaAtual.ocupante);
            carregarVagas();
            return;
        }

        const payload = { status: 'ocupada', ocupante: currentUser };
        await fetch(`${BASE_URL}/${id}.json`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        });

        enviarLogPHP('reservou', id);
        
        carregarVagas();

    } catch (error) {
        console.error(error);
    }
}

async function cancelar(id) {
    try {
        const check = await fetch(`${BASE_URL}/${id}.json`);
        const vagaAtual = await check.json();

        if (vagaAtual && vagaAtual.ocupante === currentUser) {
            const payload = { status: 'livre', ocupante: '' };
            await fetch(`${BASE_URL}/${id}.json`, {
                method: 'PUT',
                body: JSON.stringify(payload)
            });
            
            enviarLogPHP('cancelou', id);
            carregarVagas();
        }
    } catch (error) {
        console.error(error);
    }
}

async function enviarLogPHP(acao, vaga) {
    try {
        await fetch('log.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario: currentUser, vaga: vaga, acao: acao })
        });
    } catch (error) {
        console.log('Log não enviado (Servidor PHP não detectado ou erro CORS)');
    }
}


function renderizarTabela(data) {
    const tbody = document.getElementById('tabela-vagas');
    
    if (!data) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:20px;">O professor ainda não criou as vagas.</td></tr>';
        return;
    }

    let html = '';
    
    Object.keys(data).forEach(numero => {
        const vaga = data[numero];

        if (!vaga) return; 

        const isOcupada = vaga.status === 'ocupada';
        const isDono = vaga.ocupante === currentUser;

        let btn = '';
        if (!isOcupada) {
            btn = `<button class="btn-reservar" onclick="reservar('${numero}')">Reservar</button>`;
        } else if (isOcupada && isDono) {
            btn = `<button class="btn-cancelar" onclick="cancelar('${numero}')">Cancelar</button>`;
        } else {
            btn = `<button class="btn-disabled" disabled>Ocupada</button>`;
        }

        html += `
            <tr>
                <td><strong>#${numero}</strong></td>
                <td class="${isOcupada ? 'status-ocupado' : 'status-livre'}">
                    ${isOcupada ? 'OCUPADA' : 'DISPONÍVEL'}
                </td>
                <td>${vaga.ocupante || '—'}</td>
                <td>${btn}</td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
}

atualizarInterface();