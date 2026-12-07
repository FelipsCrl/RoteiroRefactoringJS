module.exports = class ServicoCalculoFatura {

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
};