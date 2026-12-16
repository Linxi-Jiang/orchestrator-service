const orchestratorService = require("../services/orchestrator.service");

// Comprobar que el servicio está vivo
function health(req, res) {
    res.status(200).json({
        status: "ok",
        service: "orchestrator-service"
    });
}

// Ejecutar el flujo completo
async function createExecution(req, res) {
    try {
        const result = await orchestratorService.runExecution();
        res.status(200).json(result);

    } catch (error) {
        if (error.code === "NOT_IMPLEMENTED") {
            return res.status(501).json({ message: error.message });
        }

        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
}

module.exports = {
    health,
    createExecution
};