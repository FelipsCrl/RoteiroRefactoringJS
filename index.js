const { readFileSync } = require('fs');

// Classe responsável por acessar os dados das peças
class Repositorio {
    constructor() {
        this.pecas = JSON.parse(readFileSync('./pecas.json'));
    }

    getPeca(apre) {
        return this.pecas[apre.id];
    }
}

// Classe responsável pelos cálculos da fatura
class ServicoCalculoFatura {

    constructor(repo) {
        this.repo = repo;
    }

    // Calcula os créditos de uma apresentação
    calcularCredito(apre) {
        let creditos = 0;

        creditos += Math.max(apre.audiencia - 30, 0);

        if (this.repo.getPeca(apre).tipo === "comedia") {
            creditos += Math.floor(apre.audiencia / 5);
        }

        return creditos;
    }

    // Calcula o total de créditos de todas as apresentações
    calcularTotalCreditos(apresentacoes) {
        let creditos = 0;

        for (let apre of apresentacoes) {
            creditos += this.calcularCredito(apre);
        }

        return creditos;
    }

    // Calcula o valor de uma apresentação
    calcularTotalApresentacao(apre) {
        let total = 0;

        switch (this.repo.getPeca(apre).tipo) {
            case "tragedia":
                total = 40000;
                if (apre.audiencia > 30) {
                    total += 1000 * (apre.audiencia - 30);
                }
                break;

            case "comedia":
                total = 30000;
                if (apre.audiencia > 20) {
                    total += 10000 + 500 * (apre.audiencia - 20);
                }
                total += 300 * apre.audiencia;
                break;

            default:
                throw new Error(`Peça desconhecia: ${this.repo.getPeca(apre).tipo}`);
        }

        return total;
    }

    // Calcula o valor total da fatura
    calcularTotalFatura(apresentacoes) {
        let totalFatura = 0;

        for (let apre of apresentacoes) {
            totalFatura += this.calcularTotalApresentacao(apre);
        }

        return totalFatura;
    }
}

// Formata um valor monetário
function formatarMoeda(valor) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
        minimumFractionDigits: 2
    }).format(valor / 100);
}

// Gera a fatura em formato de texto
function gerarFaturaStr(fatura, calc) {
    let faturaStr = `Fatura ${fatura.cliente}\n`;

    for (let apre of fatura.apresentacoes) {
        faturaStr += `  ${calc.repo.getPeca(apre).nome}: ${formatarMoeda(calc.calcularTotalApresentacao(apre))} (${apre.audiencia} assentos)\n`;
    }

    faturaStr += `Valor total: ${formatarMoeda(calc.calcularTotalFatura(fatura.apresentacoes))}\n`;
    faturaStr += `Créditos acumulados: ${calc.calcularTotalCreditos(fatura.apresentacoes)} \n`;

    return faturaStr;
}

// Programa principal
const faturas = JSON.parse(readFileSync('./faturas.json'));

const calc = new ServicoCalculoFatura(new Repositorio());

const faturaStr = gerarFaturaStr(faturas, calc);

console.log(faturaStr);