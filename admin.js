const BASE_URL = "https://gamefyme-default-rtdb.firebaseio.com/vagas";
const msg = document.getElementById('msg');

async function criarVagas() {
    const qtdInput = document.getElementById('qtd').value;
    const qtd = parseInt(qtdInput);

    if (!qtd || qtd <= 0) return alert("Digite um número válido!");

    if (!confirm(`ATENÇÃO: Isso apagará todas as reservas atuais e criará ${qtd} novas vagas vazias. Continuar?`)) {
        return;
    }

    msg.textContent = "Processando...";
    msg.style.color = "orange";

    // Cria o objeto de vagas
    const novasVagas = {};
    for (let i = 1; i <= qtd; i++) {
        novasVagas[i] = { status: 'livre', ocupante: '' };
    }

    try {
        await fetch(`${BASE_URL}.json`, {
            method: 'PUT', 
            body: JSON.stringify(novasVagas)
        });

        msg.textContent = `Sucesso! ${qtd} vagas criadas.`;
        msg.style.color = "green";
    } catch (error) {
        console.error(error);
        msg.textContent = "Erro ao criar vagas.";
        msg.style.color = "red";
    }
}

async function apagarTudo() {
    if (!confirm("Tem certeza? Isso deleta todas as vagas e o sistema ficará vazio.")) return;

    try {
        await fetch(`${BASE_URL}.json`, { method: 'DELETE' });
        msg.textContent = "Banco de dados limpo.";
        msg.style.color = "red";
    } catch (error) {
        console.error(error);
    }
}